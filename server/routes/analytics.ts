/**
 * Analytics Routes
 * 
 * Public and partner-specific analytics endpoints.
 * Handles page view tracking, event logging, and analytics retrieval.
 * 
 * Endpoints:
 * - POST /api/analytics/track - Track a page view (public)
 * - POST /api/analytics/track-partner - Track partner-specific visit with full analytics
 * - GET /api/analytics/partner/:subdomain - Get partner-specific analytics
 * - GET /api/analytics/overview - Get overall site analytics (admin only)
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import { pageViews, partnerAccounts, insertPageViewSchema } from "@shared/schema";
import { eq, desc, gte, sql, and } from "drizzle-orm";
import { z } from "zod";
import { 
  trackAnalytics, 
  extractIP, 
  hashIP,
  detectDeviceType,
  detectTrafficSource 
} from "../middleware/analyticsTracker";

const router = Router();

// Validation schema for tracking requests
const trackPageViewSchema = insertPageViewSchema.extend({
  page: z.string().min(1).max(500),
  referrer: z.string().max(2000).optional().nullable(),
  sessionId: z.string().max(100).optional().nullable(),
  partner: z.string().max(100).optional().nullable(),
});

// Validation schema for partner analytics tracking
const trackPartnerAnalyticsSchema = z.object({
  partnerId: z.string().uuid("Invalid partner ID"),
  page: z.string().min(1).max(500),
  referrer: z.string().max(2000).optional().nullable(),
  sessionId: z.string().max(100).optional().nullable(),
  isQrScan: z.boolean().optional().default(false),
  qrShortCode: z.string().max(50).optional().nullable(),
});

/**
 * POST /api/analytics/track
 * Track a page view event (general tracking)
 * 
 * This is called from the frontend to record page visits.
 * Also updates partner analytics if a partner subdomain is provided.
 */
router.post("/track", async (req: Request, res: Response) => {
  try {
    // Validate request body with Zod
    const parseResult = trackPageViewSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { page, referrer, sessionId, partner } = parseResult.data;
    
    // Get IP and hash it for privacy
    const ip = extractIP(req);
    const ipHash = hashIP(ip);
    
    // Get user agent
    const userAgent = req.headers["user-agent"] || "";
    
    // Insert into page_views table (for aggregate analytics)
    await db.insert(pageViews).values({
      page,
      referrer: referrer || null,
      userAgent,
      ipHash,
      sessionId: sessionId || null,
      partner: partner || null,
      country: null,
      city: null,
      region: null,
    });
    
    // If this is a partner page, also update the partner's analytics object
    if (partner) {
      // Find partner by subdomain
      const [partnerAccount] = await db
        .select()
        .from(partnerAccounts)
        .where(eq(partnerAccounts.subdomain, partner));
      
      if (partnerAccount) {
        await trackAnalytics({
          partnerId: partnerAccount.id,
          page,
          referrer,
          userAgent,
          ip,
          sessionId: sessionId || undefined,
          isQrScan: false,
        });
      }
    }
    
    res.status(201).json({ success: true });
  } catch (error) {
    console.error("Track error:", error);
    res.status(500).json({ error: "Failed to track page view" });
  }
});

/**
 * POST /api/analytics/track-partner
 * Track a partner-specific visit with full analytics updates
 * 
 * Body:
 * - partnerId: UUID of the partner
 * - page: Page being visited
 * - referrer: Optional referrer URL
 * - sessionId: Optional session identifier
 * - isQrScan: Whether this came from a QR code scan
 * - qrShortCode: The QR code's short code if applicable
 */
router.post("/track-partner", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = trackPartnerAnalyticsSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { partnerId, page, referrer, sessionId, isQrScan, qrShortCode } = parseResult.data;
    
    // Get request metadata
    const ip = extractIP(req);
    const userAgent = req.headers["user-agent"] || "";
    
    // Verify partner exists
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    // Track the analytics
    const result = await trackAnalytics({
      partnerId,
      page,
      referrer,
      userAgent,
      ip,
      sessionId: sessionId || undefined,
      isQrScan: isQrScan || false,
      qrShortCode: qrShortCode || undefined,
    });
    
    if (!result.success) {
      return res.status(500).json({ error: result.error });
    }
    
    // Also insert into page_views for aggregate queries
    await db.insert(pageViews).values({
      page,
      referrer: referrer || null,
      userAgent,
      ipHash: hashIP(ip),
      sessionId: sessionId || null,
      partner: partner.subdomain,
      country: null,
      city: null,
      region: null,
    });
    
    res.status(201).json({ 
      success: true,
      device: detectDeviceType(userAgent),
      source: detectTrafficSource(referrer, isQrScan),
    });
  } catch (error) {
    console.error("Track partner error:", error);
    res.status(500).json({ error: "Failed to track partner analytics" });
  }
});

/**
 * GET /api/analytics/partner/:subdomain
 * Get analytics for a specific partner subdomain
 * 
 * This is a public endpoint that returns aggregated analytics.
 * Sensitive data like IP hashes are not exposed.
 */
router.get("/partner/:subdomain", async (req: Request, res: Response) => {
  const { subdomain } = req.params;
  const { days = "30" } = req.query;
  
  try {
    const daysAgo = new Date(Date.now() - parseInt(days as string) * 24 * 60 * 60 * 1000);
    
    // Get total views
    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews)
      .where(
        and(
          eq(pageViews.partner, subdomain),
          gte(pageViews.createdAt, daysAgo)
        )
      );
    
    // Get views by page
    const pageBreakdown = await db
      .select({
        page: pageViews.page,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(
        and(
          eq(pageViews.partner, subdomain),
          gte(pageViews.createdAt, daysAgo)
        )
      )
      .groupBy(pageViews.page)
      .orderBy(desc(sql`count(*)`))
      .limit(10);
    
    // Get views by day
    const dailyViews = await db
      .select({
        date: sql<string>`date(created_at)`,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(
        and(
          eq(pageViews.partner, subdomain),
          gte(pageViews.createdAt, daysAgo)
        )
      )
      .groupBy(sql`date(created_at)`)
      .orderBy(sql`date(created_at)`);
    
    res.json({
      subdomain,
      period: `${days} days`,
      totalViews: Number(totalResult?.count || 0),
      pageBreakdown,
      dailyViews,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Partner analytics error:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

// =============================================================================
// ENGAGEMENT ANALYTICS 2.0 ROUTES
// =============================================================================
// These routes handle advanced engagement tracking: category views, block clicks,
// scroll depth, time on page, and funnel analytics.
//
// FUTURE ENHANCEMENTS:
// - Real-time WebSocket updates for live dashboard
// - Batch processing for high-volume tracking
// - Redis caching for frequently accessed metrics
// - Integration with external analytics (Google Analytics, Mixpanel)
// =============================================================================

import { trackEngagementSchema, engagementAnalyticsSchema, type EngagementAnalytics } from "@shared/schema";

/**
 * POST /api/analytics/track-engagement
 * Track engagement events: category views, block clicks, scroll depth, time on page
 * 
 * Body:
 * - partnerId: UUID of the partner
 * - categoryId: ID of category being viewed (optional)
 * - categoryName: Display name of category (optional)
 * - blockId: ID of content block clicked (optional)
 * - blockTitle: Title of block (optional)
 * - blockType: Type of block (text, image, video, link) (optional)
 * - scrollDepth: Current scroll depth 0-100 (optional)
 * - timeOnPage: Time spent on page in seconds (optional)
 * - device: Device type (optional)
 * - geo: Geographic location (optional)
 * - eventType: Type of event (pageview, category_view, block_click, scroll, time_update, session_end)
 */
router.post("/track-engagement", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = trackEngagementSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const {
      partnerId,
      sessionId,
      categoryId,
      categoryName,
      blockId,
      blockTitle,
      blockType,
      scrollDepth,
      timeOnPage,
      device,
      geo,
      eventType,
    } = parseResult.data;
    
    // Get the partner account
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    // Get or initialize engagement data
    const engagement: EngagementAnalytics = partner.engagement && typeof partner.engagement === 'object' 
      ? { ...engagementAnalyticsSchema.parse(partner.engagement) }
      : engagementAnalyticsSchema.parse({});
    
    const now = new Date().toISOString();
    
    // Update based on event type
    if (eventType === "pageview") {
      engagement.totalSessions = (engagement.totalSessions || 0) + 1;
      engagement.funnel.pageViews = (engagement.funnel.pageViews || 0) + 1;
    }
    
    // Track category view
    if (categoryId && (eventType === "category_view" || eventType === "pageview")) {
      if (!engagement.categories) engagement.categories = {};
      if (!engagement.categories[categoryId]) {
        engagement.categories[categoryId] = {
          categoryId,
          categoryName: categoryName || categoryId,
          views: 0,
          clicks: 0,
          avgTimeSpent: 0,
        };
      }
      engagement.categories[categoryId].views += 1;
      engagement.categories[categoryId].lastViewed = now;
      if (categoryName) engagement.categories[categoryId].categoryName = categoryName;
      
      engagement.funnel.categoryViews = (engagement.funnel.categoryViews || 0) + 1;
    }
    
    // Track block click
    if (blockId && eventType === "block_click") {
      if (!engagement.blocks) engagement.blocks = {};
      if (!engagement.blocks[blockId]) {
        engagement.blocks[blockId] = {
          blockId,
          blockTitle: blockTitle || blockId,
          type: blockType,
          views: 0,
          clicks: 0,
          avgTimeSpent: 0,
        };
      }
      engagement.blocks[blockId].clicks += 1;
      engagement.blocks[blockId].lastInteracted = now;
      if (blockTitle) engagement.blocks[blockId].blockTitle = blockTitle;
      if (blockType) engagement.blocks[blockId].type = blockType;
      
      engagement.funnel.blockClicks = (engagement.funnel.blockClicks || 0) + 1;
    }
    
    // Track scroll depth
    if (scrollDepth !== undefined && (eventType === "scroll" || eventType === "session_end")) {
      if (!engagement.scrollDepth || engagement.scrollDepth.length === 0) {
        engagement.scrollDepth = [
          { depth: 0, count: 0, percentage: 0 },
          { depth: 25, count: 0, percentage: 0 },
          { depth: 50, count: 0, percentage: 0 },
          { depth: 75, count: 0, percentage: 0 },
          { depth: 100, count: 0, percentage: 0 },
        ];
      }
      
      // Find the appropriate bucket
      const depthBucket = scrollDepth >= 100 ? 100 : 
                          scrollDepth >= 75 ? 75 : 
                          scrollDepth >= 50 ? 50 : 
                          scrollDepth >= 25 ? 25 : 0;
      
      const bucketIndex = engagement.scrollDepth.findIndex(d => d.depth === depthBucket);
      if (bucketIndex !== -1) {
        engagement.scrollDepth[bucketIndex].count += 1;
      }
      
      // Update average scroll depth
      const totalScrollEvents = engagement.scrollDepth.reduce((sum, d) => sum + d.count, 0);
      engagement.avgScrollDepth = totalScrollEvents > 0 
        ? engagement.scrollDepth.reduce((sum, d) => sum + (d.depth * d.count), 0) / totalScrollEvents
        : 0;
      
      // Recalculate percentages
      engagement.scrollDepth.forEach(d => {
        d.percentage = totalScrollEvents > 0 ? (d.count / totalScrollEvents) * 100 : 0;
      });
      
      // Deep engagement: scroll > 75%
      if (scrollDepth >= 75) {
        engagement.funnel.deepEngagement = (engagement.funnel.deepEngagement || 0) + 1;
      }
    }
    
    // Track time on page
    if (timeOnPage !== undefined && (eventType === "time_update" || eventType === "session_end")) {
      if (!engagement.timeOnPage || engagement.timeOnPage.length === 0) {
        engagement.timeOnPage = [
          { bucket: "0-15s", count: 0, percentage: 0 },
          { bucket: "15-30s", count: 0, percentage: 0 },
          { bucket: "30-60s", count: 0, percentage: 0 },
          { bucket: "1-3min", count: 0, percentage: 0 },
          { bucket: "3-5min", count: 0, percentage: 0 },
          { bucket: "5min+", count: 0, percentage: 0 },
        ];
      }
      
      // Find the appropriate time bucket
      let bucketName: string;
      if (timeOnPage < 15) bucketName = "0-15s";
      else if (timeOnPage < 30) bucketName = "15-30s";
      else if (timeOnPage < 60) bucketName = "30-60s";
      else if (timeOnPage < 180) bucketName = "1-3min";
      else if (timeOnPage < 300) bucketName = "3-5min";
      else bucketName = "5min+";
      
      const bucketIndex = engagement.timeOnPage.findIndex(t => t.bucket === bucketName);
      if (bucketIndex !== -1) {
        engagement.timeOnPage[bucketIndex].count += 1;
      }
      
      // Update average time on page
      const totalTimeEvents = engagement.timeOnPage.reduce((sum, t) => sum + t.count, 0);
      const avgTimeMap: Record<string, number> = {
        "0-15s": 7.5, "15-30s": 22.5, "30-60s": 45, 
        "1-3min": 120, "3-5min": 240, "5min+": 360
      };
      engagement.avgTimeOnPage = totalTimeEvents > 0
        ? engagement.timeOnPage.reduce((sum, t) => sum + (avgTimeMap[t.bucket] * t.count), 0) / totalTimeEvents
        : 0;
      
      // Recalculate percentages
      engagement.timeOnPage.forEach(t => {
        t.percentage = totalTimeEvents > 0 ? (t.count / totalTimeEvents) * 100 : 0;
      });
      
      // Update bounce rate (sessions with <15s engagement)
      const bounceBucket = engagement.timeOnPage.find(t => t.bucket === "0-15s");
      engagement.bounceRate = totalTimeEvents > 0 && bounceBucket
        ? (bounceBucket.count / totalTimeEvents) * 100
        : 0;
      
      // Deep engagement: time > 3 min
      if (timeOnPage >= 180) {
        engagement.funnel.deepEngagement = (engagement.funnel.deepEngagement || 0) + 1;
      }
    }
    
    // Track device breakdown
    if (device && eventType === "session_end") {
      if (!engagement.deviceBreakdown) engagement.deviceBreakdown = {};
      if (!engagement.deviceBreakdown[device]) {
        engagement.deviceBreakdown[device] = {
          sessions: 0,
          avgScrollDepth: 0,
          avgTimeOnPage: 0,
          bounceRate: 0,
        };
      }
      engagement.deviceBreakdown[device].sessions += 1;
      if (scrollDepth !== undefined) {
        const prevTotal = engagement.deviceBreakdown[device].sessions - 1;
        engagement.deviceBreakdown[device].avgScrollDepth = prevTotal > 0
          ? ((engagement.deviceBreakdown[device].avgScrollDepth * prevTotal) + scrollDepth) / engagement.deviceBreakdown[device].sessions
          : scrollDepth;
      }
      if (timeOnPage !== undefined) {
        const prevTotal = engagement.deviceBreakdown[device].sessions - 1;
        engagement.deviceBreakdown[device].avgTimeOnPage = prevTotal > 0
          ? ((engagement.deviceBreakdown[device].avgTimeOnPage * prevTotal) + timeOnPage) / engagement.deviceBreakdown[device].sessions
          : timeOnPage;
        engagement.deviceBreakdown[device].bounceRate = timeOnPage < 15 
          ? ((engagement.deviceBreakdown[device].bounceRate * prevTotal) + 1) / engagement.deviceBreakdown[device].sessions * 100
          : engagement.deviceBreakdown[device].bounceRate;
      }
    }
    
    // Track geo breakdown
    if (geo && eventType === "session_end") {
      if (!engagement.geoBreakdown) engagement.geoBreakdown = {};
      if (!engagement.geoBreakdown[geo]) {
        engagement.geoBreakdown[geo] = {
          sessions: 0,
          avgScrollDepth: 0,
          avgTimeOnPage: 0,
        };
      }
      engagement.geoBreakdown[geo].sessions += 1;
      if (scrollDepth !== undefined) {
        const prevTotal = engagement.geoBreakdown[geo].sessions - 1;
        engagement.geoBreakdown[geo].avgScrollDepth = prevTotal > 0
          ? ((engagement.geoBreakdown[geo].avgScrollDepth * prevTotal) + scrollDepth) / engagement.geoBreakdown[geo].sessions
          : scrollDepth;
      }
      if (timeOnPage !== undefined) {
        const prevTotal = engagement.geoBreakdown[geo].sessions - 1;
        engagement.geoBreakdown[geo].avgTimeOnPage = prevTotal > 0
          ? ((engagement.geoBreakdown[geo].avgTimeOnPage * prevTotal) + timeOnPage) / engagement.geoBreakdown[geo].sessions
          : timeOnPage;
      }
    }
    
    engagement.lastUpdated = now;
    
    // Save updated engagement data
    await db
      .update(partnerAccounts)
      .set({ engagement })
      .where(eq(partnerAccounts.id, partnerId));
    
    res.status(201).json({ success: true, engagement });
  } catch (error) {
    console.error("Track engagement error:", error);
    res.status(500).json({ error: "Failed to track engagement" });
  }
});

/**
 * GET /api/analytics/engagement/:partnerId
 * Get full engagement analytics for a partner
 * 
 * Returns: categories, blocks, scrollDepth, timeOnPage, deviceBreakdown, geoBreakdown, funnel
 */
router.get("/engagement/:partnerId", async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    
    // Get the partner account
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    // Get or initialize engagement data
    const engagement: EngagementAnalytics = partner.engagement && typeof partner.engagement === 'object' 
      ? engagementAnalyticsSchema.parse(partner.engagement)
      : engagementAnalyticsSchema.parse({});
    
    // Calculate top categories
    const topCategories = Object.values(engagement.categories || {})
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 10);
    
    // Calculate top blocks
    const topBlocks = Object.values(engagement.blocks || {})
      .sort((a, b) => (b.clicks || 0) - (a.clicks || 0))
      .slice(0, 10);
    
    // Calculate drop-off points (where users tend to leave)
    const scrollDropoff = engagement.scrollDepth?.map((d, i, arr) => {
      const nextDepth = arr[i + 1];
      return {
        depth: d.depth,
        dropoffRate: nextDepth ? ((d.count - nextDepth.count) / (d.count || 1)) * 100 : 0,
      };
    }) || [];
    
    res.json({
      partnerId,
      partnerName: partner.name,
      subdomain: partner.subdomain,
      engagement,
      insights: {
        topCategories,
        topBlocks,
        scrollDropoff,
        avgScrollDepth: engagement.avgScrollDepth || 0,
        avgTimeOnPage: engagement.avgTimeOnPage || 0,
        bounceRate: engagement.bounceRate || 0,
        funnel: engagement.funnel,
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Get engagement error:", error);
    res.status(500).json({ error: "Failed to fetch engagement analytics" });
  }
});

/**
 * GET /api/analytics/engagement-leaderboard
 * Get engagement leaderboard for admin panel
 * 
 * Returns: Top partners by engagement metrics
 */
router.get("/engagement-leaderboard", async (req: Request, res: Response) => {
  try {
    // Get all partners with engagement data
    const partners = await db
      .select({
        id: partnerAccounts.id,
        name: partnerAccounts.name,
        subdomain: partnerAccounts.subdomain,
        engagement: partnerAccounts.engagement,
      })
      .from(partnerAccounts)
      .where(eq(partnerAccounts.isActive, true));
    
    // Calculate engagement scores and rank partners
    const leaderboard = partners.map(p => {
      const engagement: EngagementAnalytics = p.engagement && typeof p.engagement === 'object'
        ? engagementAnalyticsSchema.parse(p.engagement)
        : engagementAnalyticsSchema.parse({});
      
      // Engagement score: weighted combination of metrics
      const score = (
        (engagement.totalSessions || 0) * 1 +
        (engagement.avgScrollDepth || 0) * 0.5 +
        (engagement.avgTimeOnPage || 0) * 0.1 +
        (100 - (engagement.bounceRate || 100)) * 0.3
      );
      
      return {
        id: p.id,
        name: p.name,
        subdomain: p.subdomain,
        sessions: engagement.totalSessions || 0,
        avgScrollDepth: Math.round(engagement.avgScrollDepth || 0),
        avgTimeOnPage: Math.round(engagement.avgTimeOnPage || 0),
        bounceRate: Math.round(engagement.bounceRate || 0),
        categoryViews: engagement.funnel?.categoryViews || 0,
        blockClicks: engagement.funnel?.blockClicks || 0,
        deepEngagement: engagement.funnel?.deepEngagement || 0,
        score: Math.round(score),
      };
    }).sort((a, b) => b.score - a.score);
    
    res.json({
      leaderboard: leaderboard.slice(0, 20),
      totalPartners: partners.length,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Engagement leaderboard error:", error);
    res.status(500).json({ error: "Failed to fetch engagement leaderboard" });
  }
});

/**
 * GET /api/analytics/global-categories
 * Get global category performance across all partners
 */
router.get("/global-categories", async (req: Request, res: Response) => {
  try {
    // Get all partners with engagement data
    const partners = await db
      .select({
        engagement: partnerAccounts.engagement,
      })
      .from(partnerAccounts)
      .where(eq(partnerAccounts.isActive, true));
    
    // Aggregate category data across all partners
    const categoryMap: Record<string, { name: string; views: number; clicks: number; partners: number }> = {};
    
    partners.forEach(p => {
      const engagement: EngagementAnalytics = p.engagement && typeof p.engagement === 'object'
        ? engagementAnalyticsSchema.parse(p.engagement)
        : engagementAnalyticsSchema.parse({});
      
      Object.values(engagement.categories || {}).forEach(cat => {
        const key = cat.categoryName || cat.categoryId;
        if (!categoryMap[key]) {
          categoryMap[key] = { name: key, views: 0, clicks: 0, partners: 0 };
        }
        categoryMap[key].views += cat.views || 0;
        categoryMap[key].clicks += cat.clicks || 0;
        categoryMap[key].partners += 1;
      });
    });
    
    const globalCategories = Object.values(categoryMap)
      .sort((a, b) => b.views - a.views)
      .slice(0, 20);
    
    res.json({
      globalCategories,
      totalPartners: partners.length,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Global categories error:", error);
    res.status(500).json({ error: "Failed to fetch global categories" });
  }
});

/**
 * GET /api/analytics/overview
 * Get overall site analytics (would require admin auth in production)
 */
router.get("/overview", async (req: Request, res: Response) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // Get total views
    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews);
    
    // Get views last 30 days
    const [recentResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews)
      .where(gte(pageViews.createdAt, thirtyDaysAgo));
    
    // Get top partners
    const topPartners = await db
      .select({
        partner: pageViews.partner,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(gte(pageViews.createdAt, thirtyDaysAgo))
      .groupBy(pageViews.partner)
      .orderBy(desc(sql`count(*)`))
      .limit(10);
    
    res.json({
      totalViews: Number(totalResult?.count || 0),
      viewsLast30Days: Number(recentResult?.count || 0),
      topPartners,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Overview analytics error:", error);
    res.status(500).json({ error: "Failed to fetch overview analytics" });
  }
});

export default router;
