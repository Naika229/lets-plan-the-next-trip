/**
 * Partner Dashboard Routes
 * 
 * Provides dashboard data for authenticated partners including
 * analytics summaries, QR code stats, and engagement metrics.
 * 
 * Endpoints:
 * - GET /api/dashboard/:partnerId/summary - Get partner dashboard summary
 * - GET /api/dashboard/:partnerId/qr-stats - Get QR code scan statistics
 * - GET /api/dashboard/:partnerId/visitors - Get visitor breakdown
 */

import { Router, Request, Response } from "express";
import { authenticatePartner } from "./partners";
import { db } from "../db";
import { pageViews, type PartnerAccount } from "@shared/schema";
import { eq, and, desc, gte, sql } from "drizzle-orm";

const router = Router();

/**
 * GET /api/dashboard/:partnerId/summary
 * Get partner dashboard summary with analytics overview
 * 
 * Returns:
 * - Total page views
 * - Views this week/month
 * - Top pages
 * - QR code scans (placeholder for now)
 * - Visitor locations
 */
router.get("/:partnerId/summary", authenticatePartner, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  // Verify partner owns this dashboard
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneMonthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    // Get total views for this partner
    const [totalViewsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews)
      .where(eq(pageViews.partner, partner.subdomain));
    
    // Get views this week
    const [weekViewsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews)
      .where(
        and(
          eq(pageViews.partner, partner.subdomain),
          gte(pageViews.createdAt, oneWeekAgo)
        )
      );
    
    // Get views this month
    const [monthViewsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(pageViews)
      .where(
        and(
          eq(pageViews.partner, partner.subdomain),
          gte(pageViews.createdAt, oneMonthAgo)
        )
      );
    
    // Get top pages
    const topPages = await db
      .select({
        page: pageViews.page,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(eq(pageViews.partner, partner.subdomain))
      .groupBy(pageViews.page)
      .orderBy(desc(sql`count(*)`))
      .limit(5);
    
    // Get visitor locations
    const visitorLocations = await db
      .select({
        country: pageViews.country,
        city: pageViews.city,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(eq(pageViews.partner, partner.subdomain))
      .groupBy(pageViews.country, pageViews.city)
      .orderBy(desc(sql`count(*)`))
      .limit(10);
    
    res.json({
      partner: {
        id: partner.id,
        name: partner.name,
        subdomain: partner.subdomain,
      },
      analytics: {
        totalViews: Number(totalViewsResult?.count || 0),
        viewsThisWeek: Number(weekViewsResult?.count || 0),
        viewsThisMonth: Number(monthViewsResult?.count || 0),
        topPages,
        visitorLocations,
      },
      qrCodeStats: {
        totalScans: 0, // Placeholder - will be implemented with QR tracking
        scansThisWeek: 0,
        scansThisMonth: 0,
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard summary" });
  }
});

/**
 * GET /api/dashboard/:partnerId/qr-stats
 * Get QR code scan statistics (placeholder for future implementation)
 */
router.get("/:partnerId/qr-stats", authenticatePartner, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  // Placeholder response - ready for QR tracking implementation
  res.json({
    message: "QR tracking coming soon",
    qrCodes: [],
    totalScans: 0,
    scansByDay: [],
  });
});

/**
 * GET /api/dashboard/:partnerId/visitors
 * Get detailed visitor breakdown
 */
router.get("/:partnerId/visitors", authenticatePartner, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    // Get visitors by referrer
    const referrerBreakdown = await db
      .select({
        referrer: pageViews.referrer,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(eq(pageViews.partner, partner.subdomain))
      .groupBy(pageViews.referrer)
      .orderBy(desc(sql`count(*)`))
      .limit(10);
    
    // Get daily views for the past 30 days
    const dailyViews = await db
      .select({
        date: sql<string>`date(created_at)`,
        views: sql<number>`count(*)`,
      })
      .from(pageViews)
      .where(
        and(
          eq(pageViews.partner, partner.subdomain),
          gte(pageViews.createdAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
        )
      )
      .groupBy(sql`date(created_at)`)
      .orderBy(sql`date(created_at)`);
    
    res.json({
      referrerBreakdown,
      dailyViews,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Visitors error:", error);
    res.status(500).json({ error: "Failed to fetch visitor data" });
  }
});

export default router;
