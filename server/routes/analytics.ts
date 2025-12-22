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
