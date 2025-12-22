/**
 * Analytics Routes
 * 
 * Public and partner-specific analytics endpoints.
 * Handles page view tracking, event logging, and analytics retrieval.
 * 
 * Endpoints:
 * - POST /api/analytics/track - Track a page view (public)
 * - GET /api/analytics/partner/:subdomain - Get partner-specific analytics
 * - GET /api/analytics/overview - Get overall site analytics (admin only)
 */

import { Router, Request, Response } from "express";
import { createHash } from "crypto";
import { db } from "../db";
import { pageViews, insertPageViewSchema } from "@shared/schema";
import { eq, desc, gte, sql, and } from "drizzle-orm";
import { z } from "zod";

const router = Router();

// Validation schema for tracking requests
const trackPageViewSchema = insertPageViewSchema.extend({
  page: z.string().min(1).max(500),
  referrer: z.string().max(2000).optional().nullable(),
  sessionId: z.string().max(100).optional().nullable(),
  partner: z.string().max(100).optional().nullable(),
});

/**
 * Hash IP address for privacy
 */
function hashIP(ip: string): string {
  return createHash("sha256").update(ip + "salt").digest("hex").slice(0, 16);
}

/**
 * POST /api/analytics/track
 * Track a page view event
 * 
 * This is called from the frontend to record page visits.
 * Location data is derived from IP (requires external service in production).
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
    const ip = req.headers["x-forwarded-for"] as string || req.socket.remoteAddress || "";
    const ipHash = hashIP(ip);
    
    // Get user agent
    const userAgent = req.headers["user-agent"] || "";
    
    // In production, you would use a geolocation service here
    // For now, we'll leave location fields null
    await db.insert(pageViews).values({
      page,
      referrer: referrer || null,
      userAgent,
      ipHash,
      sessionId: sessionId || null,
      partner: partner || null,
      country: null, // Would be populated by geolocation service
      city: null,
      region: null,
    });
    
    res.status(201).json({ success: true });
  } catch (error) {
    console.error("Track error:", error);
    res.status(500).json({ error: "Failed to track page view" });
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
