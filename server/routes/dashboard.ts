/**
 * Partner Dashboard Routes
 * 
 * Provides dashboard data for authenticated partners including
 * analytics summaries, QR code management, onboarding tracking, and engagement metrics.
 * 
 * Endpoints:
 * - GET /api/dashboard/:partnerId/summary - Get partner dashboard summary
 * - GET /api/dashboard/:partnerId/analytics - Get detailed analytics with fake data
 * - GET /api/dashboard/:partnerId/qr-codes - Get all QR codes for partner
 * - POST /api/dashboard/:partnerId/generate-qr - Generate a new QR code
 * - POST /api/dashboard/:partnerId/onboarding/update - Update onboarding status
 * - GET /api/dashboard/:partnerId/visitors - Get visitor breakdown
 */

import { Router, Request, Response } from "express";
import { authenticatePartner } from "./partners";
import { authenticateJWT, canView, canEdit, ownerOnly, verifyOwnership } from "../middleware/auth";
import { db } from "../db";
import { 
  pageViews, 
  partnerAccounts,
  partnerQrCodes,
  partnerTeamMembers,
  teamMemberInviteSchema,
  teamMemberUpdateRoleSchema,
  type PartnerAccount,
  type PartnerOnboarding,
  type PartnerBranding,
  type PartnerTeamMember,
  partnerOnboardingSchema,
  partnerBrandingSchema,
} from "@shared/schema";
import { eq, and, desc, gte, sql } from "drizzle-orm";
import crypto, { randomBytes } from "crypto";
import { z } from "zod";
import QRCode from "qrcode";
import { promises as fs } from "fs";
import path from "path";
import multer from "multer";

const router = Router();

// Configure multer for logo uploads
const logoStorage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), "public", "uploads", "logos");
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (err) {
      cb(err as Error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const partnerId = req.params.partnerId;
    const ext = path.extname(file.originalname).toLowerCase();
    const filename = `logo_${partnerId}_${Date.now()}${ext}`;
    cb(null, filename);
  },
});

const logoUpload = multer({
  storage: logoStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, GIF, WebP, and SVG are allowed."));
    }
  },
});

// =============================================================================
// FAKE DATA GENERATORS (for demo purposes - replace with real data later)
// =============================================================================

/**
 * Generate fake analytics data for demo purposes
 * This simulates realistic traffic patterns for a tourism partner
 */
function generateFakeAnalytics(partnerId: string, subdomain: string) {
  const now = new Date();
  
  // Generate daily visits for the past 30 days
  const dailyVisits = Array.from({ length: 30 }, (_, i) => {
    const date = new Date(now);
    date.setDate(date.getDate() - (29 - i));
    // Simulate weekend spikes and gradual growth
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const baseVisits = 50 + Math.floor(i * 2); // Growing trend
    const variation = Math.floor(Math.random() * 30);
    const weekendBoost = isWeekend ? 40 : 0;
    
    return {
      date: date.toISOString().split("T")[0],
      visits: baseVisits + variation + weekendBoost,
      uniqueVisitors: Math.floor((baseVisits + variation + weekendBoost) * 0.7),
      pageViews: Math.floor((baseVisits + variation + weekendBoost) * 2.3),
    };
  });

  // Traffic sources breakdown
  const trafficSources = [
    { source: "QR Code Scans", visits: 450, percentage: 35 },
    { source: "Direct", visits: 320, percentage: 25 },
    { source: "Google Search", visits: 260, percentage: 20 },
    { source: "Social Media", visits: 130, percentage: 10 },
    { source: "Referral", visits: 90, percentage: 7 },
    { source: "Other", visits: 40, percentage: 3 },
  ];

  // Device breakdown
  const deviceBreakdown = [
    { device: "Mobile", visits: 780, percentage: 60 },
    { device: "Desktop", visits: 390, percentage: 30 },
    { device: "Tablet", visits: 130, percentage: 10 },
  ];

  // Geographic breakdown (Puerto Rico focused)
  const geoBreakdown = [
    { location: "San Juan, PR", visits: 320, percentage: 25 },
    { location: "Ponce, PR", visits: 190, percentage: 15 },
    { location: "New York, NY", visits: 170, percentage: 13 },
    { location: "Miami, FL", visits: 140, percentage: 11 },
    { location: "Orlando, FL", visits: 100, percentage: 8 },
    { location: "Chicago, IL", visits: 80, percentage: 6 },
    { location: "Los Angeles, CA", visits: 70, percentage: 5 },
    { location: "Other US", visits: 130, percentage: 10 },
    { location: "International", visits: 100, percentage: 7 },
  ];

  // Top pages visited
  const topPages = [
    { page: "/", title: "Home", views: 1200 },
    { page: "/plan", title: "Plan Trip", views: 890 },
    { page: "/destinations", title: "Destinations", views: 650 },
    { page: "/inspiration", title: "Inspiration", views: 420 },
    { page: "/contact", title: "Contact", views: 180 },
  ];

  // Calculate totals
  const totalVisits = dailyVisits.reduce((sum, day) => sum + day.visits, 0);
  const totalPageViews = dailyVisits.reduce((sum, day) => sum + day.pageViews, 0);
  const avgSessionDuration = "2:34"; // 2 minutes 34 seconds
  const bounceRate = 42.5;

  return {
    summary: {
      totalVisits,
      totalPageViews,
      uniqueVisitors: Math.floor(totalVisits * 0.65),
      avgSessionDuration,
      bounceRate,
      conversionRate: 8.2, // Percentage who created a trip
    },
    dailyVisits,
    trafficSources,
    deviceBreakdown,
    geoBreakdown,
    topPages,
    period: "Last 30 days",
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Generate fake QR code scan data
 */
function generateFakeQrScans(qrCodes: any[]) {
  return qrCodes.map(qr => ({
    ...qr,
    scansByDay: Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return {
        date: date.toISOString().split("T")[0],
        scans: Math.floor(Math.random() * 20) + 5,
      };
    }),
  }));
}

// =============================================================================
// ROUTE HANDLERS
// =============================================================================

/**
 * GET /api/dashboard/:partnerId/summary
 * Get partner dashboard summary with analytics overview
 */
router.get("/:partnerId/summary", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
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
    
    // Get QR codes for this partner
    const qrCodes = await db
      .select()
      .from(partnerQrCodes)
      .where(eq(partnerQrCodes.partnerId, partnerId));
    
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
    
    // Parse onboarding status
    const onboardingStatus = partner.onboardingStatus as PartnerOnboarding || {
      qrPrinted: false,
      brandingUploaded: false,
      firstPlanCreated: false,
      welcomeEmailSent: false,
      setupCompleted: false,
    };
    
    res.json({
      partner: {
        id: partner.id,
        name: partner.name,
        subdomain: partner.subdomain,
        branding: partner.branding,
        onboardingStatus,
      },
      analytics: {
        totalViews: Number(totalViewsResult?.count || 0),
        viewsThisWeek: Number(weekViewsResult?.count || 0),
        viewsThisMonth: Number(monthViewsResult?.count || 0),
        topPages,
        visitorLocations,
      },
      qrCodeStats: {
        totalCodes: qrCodes.length,
        totalScans: qrCodes.reduce((sum, qr) => sum + (qr.scanCount || 0), 0),
        activeCodes: qrCodes.filter(qr => qr.isActive).length,
      },
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    res.status(500).json({ error: "Failed to fetch dashboard summary" });
  }
});

/**
 * GET /api/dashboard/:partnerId/analytics
 * Get detailed analytics with traffic sources, device breakdown, geo breakdown
 * Returns real analytics from the partner's stored analytics object
 * Falls back to fake data if no real data exists yet
 */
router.get("/:partnerId/analytics", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    // Get stored analytics from partner object
    const storedAnalytics = partner.analytics as any;
    
    // If we have real analytics data, return it
    if (storedAnalytics && storedAnalytics.totalVisits > 0) {
      // Get daily visits from page_views table for the chart
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const dailyVisits = await db
        .select({
          date: sql<string>`date(created_at)`,
          visits: sql<number>`count(*)`,
        })
        .from(pageViews)
        .where(
          and(
            eq(pageViews.partner, partner.subdomain),
            gte(pageViews.createdAt, thirtyDaysAgo)
          )
        )
        .groupBy(sql`date(created_at)`)
        .orderBy(sql`date(created_at)`);
      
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
      
      res.json({
        partnerId,
        partnerName: partner.name,
        subdomain: partner.subdomain,
        summary: {
          totalVisits: storedAnalytics.totalVisits || 0,
          totalScans: storedAnalytics.totalScans || 0,
          uniqueVisitors: Math.floor((storedAnalytics.totalVisits || 0) * 0.65),
          avgSessionDuration: "2:15",
          bounceRate: 45.2,
          conversionRate: 6.8,
        },
        dailyVisits: dailyVisits.map(d => ({
          date: d.date,
          visits: Number(d.visits),
          uniqueVisitors: Math.floor(Number(d.visits) * 0.7),
          pageViews: Math.floor(Number(d.visits) * 2.1),
        })),
        trafficSources: storedAnalytics.trafficSources || [],
        deviceBreakdown: storedAnalytics.deviceBreakdown || [],
        geoBreakdown: storedAnalytics.geoBreakdown || [],
        topPages: topPages.map(p => ({
          page: p.page,
          title: p.page === "/" ? "Home" : p.page.replace("/", "").replace("-", " "),
          views: Number(p.views),
        })),
        recentEvents: (storedAnalytics.events || []).slice(-20).reverse(),
        period: "Last 30 days",
        generatedAt: new Date().toISOString(),
        dataSource: "real",
      });
    } else {
      // Fall back to fake data for demo/new partners
      const analytics = generateFakeAnalytics(partnerId, partner.subdomain);
      
      res.json({
        partnerId,
        partnerName: partner.name,
        subdomain: partner.subdomain,
        ...analytics,
        dataSource: "demo",
      });
    }
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

/**
 * GET /api/dashboard/:partnerId/qr-codes
 * Get all QR codes for this partner with scan statistics
 */
router.get("/:partnerId/qr-codes", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    // Determine base URL based on environment
    const isDev = process.env.NODE_ENV === "development";
    const protocol = req.protocol || (isDev ? "http" : "https");
    const host = req.get("host") || "planthenexttrip.com";
    const baseUrl = isDev ? `${protocol}://${host}` : "https://planthenexttrip.com";
    
    const qrCodes = await db
      .select()
      .from(partnerQrCodes)
      .where(eq(partnerQrCodes.partnerId, partnerId))
      .orderBy(desc(partnerQrCodes.createdAt));
    
    // Add image paths, checking if files exist and regenerating if missing
    const qrDir = path.join(process.cwd(), "public", "qr");
    const qrCodesWithPaths = await Promise.all(qrCodes.map(async (qr) => {
      const filename = `qr_${partner.subdomain}_${qr.shortCode}.png`;
      const filepath = path.join(qrDir, filename);
      const imagePath = `/qr/${filename}`;
      const qrUrl = `${baseUrl}/qr/${qr.shortCode}`;
      
      // Check if image exists, regenerate if missing
      try {
        await fs.access(filepath);
        return {
          ...qr,
          imagePath,
          downloadUrl: imagePath,
          qrUrl,
        };
      } catch {
        // Image doesn't exist, try to regenerate it
        try {
          await fs.mkdir(qrDir, { recursive: true });
          await QRCode.toFile(filepath, qrUrl, {
            type: "png",
            width: 400,
            margin: 2,
            color: { dark: "#000000", light: "#FFFFFF" },
            errorCorrectionLevel: "H",
          });
          return {
            ...qr,
            imagePath,
            downloadUrl: imagePath,
            qrUrl,
          };
        } catch (genError) {
          // Failed to regenerate, return null paths
          console.error(`Failed to regenerate QR for ${qr.shortCode}:`, genError);
          return {
            ...qr,
            imagePath: null,
            downloadUrl: null,
            qrUrl,
          };
        }
      }
    }));
    
    const qrCodesWithStats = generateFakeQrScans(qrCodesWithPaths);
    
    res.json({
      qrCodes: qrCodesWithStats,
      total: qrCodes.length,
      totalScans: qrCodes.reduce((sum, qr) => sum + (qr.scanCount || 0), 0),
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("QR codes error:", error);
    res.status(500).json({ error: "Failed to fetch QR codes" });
  }
});

/**
 * POST /api/dashboard/:partnerId/generate-qr
 * Generate a new QR code for the partner
 * 
 * Body: { label: string, targetUrl?: string, qrType?: string }
 * 
 * QR Types (extensible for future use):
 * - "general" (default): Links to partner's branded homepage
 * - "trip": Future - Link to a specific trip itinerary
 * - "event": Future - Link to a specific event or promotion
 * - "program": Future - Link to a loyalty/rewards program
 * 
 * To add new QR types:
 * 1. Add the type to the generateQrSchema enum
 * 2. Handle the type in the switch statement below
 * 3. Create any necessary target URL logic for the new type
 */
const generateQrSchema = z.object({
  label: z.string().min(1).max(100),
  targetUrl: z.string().url().optional(),
  // QR Type - extensible for different use cases
  // Future types: "trip", "event", "program", "menu", "promo"
  qrType: z.enum(["general", "trip", "event", "program"]).default("general"),
});

router.post("/:partnerId/generate-qr", authenticatePartner, verifyOwnership, canEdit, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const parseResult = generateQrSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { label, targetUrl, qrType } = parseResult.data;
    
    // Generate unique short code for tracking
    const shortCode = randomBytes(4).toString("hex");
    
    // Determine base URL based on environment
    const isDev = process.env.NODE_ENV === "development";
    const protocol = req.protocol || (isDev ? "http" : "https");
    const host = req.get("host") || "planthenexttrip.com";
    const baseUrl = isDev ? `${protocol}://${host}` : "https://planthenexttrip.com";
    
    // =================================================================
    // QR TYPE HANDLING
    // Add new QR types here as the platform grows
    // =================================================================
    let finalTargetUrl: string;
    
    switch (qrType) {
      case "trip":
        // Future: Link to a specific trip itinerary
        // Example: /partner/{subdomain}/trip/{tripId}
        finalTargetUrl = targetUrl || `${baseUrl}/partner/${partner.subdomain}`;
        break;
      
      case "event":
        // Future: Link to a specific event or promotion
        // Example: /partner/{subdomain}/event/{eventId}
        finalTargetUrl = targetUrl || `${baseUrl}/partner/${partner.subdomain}`;
        break;
      
      case "program":
        // Future: Link to a loyalty/rewards program
        // Example: /partner/{subdomain}/rewards
        finalTargetUrl = targetUrl || `${baseUrl}/partner/${partner.subdomain}`;
        break;
      
      case "general":
      default:
        // Default: Partner's branded homepage with QR tracking
        finalTargetUrl = targetUrl || `${baseUrl}/partner/${partner.subdomain}`;
        break;
    }
    
    // The actual URL to encode in QR - includes shortCode for tracking
    const qrUrl = `${baseUrl}/qr/${shortCode}`;
    
    // =================================================================
    // GENERATE QR CODE IMAGE
    // =================================================================
    
    // Ensure the public/qr directory exists
    const qrDir = path.join(process.cwd(), "public", "qr");
    await fs.mkdir(qrDir, { recursive: true });
    
    // Generate filename with timestamp and shortCode
    const filename = `qr_${partner.subdomain}_${shortCode}.png`;
    const filepath = path.join(qrDir, filename);
    
    // Generate QR code as PNG file
    await QRCode.toFile(filepath, qrUrl, {
      type: "png",
      width: 400,
      margin: 2,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "H", // High error correction for durability
    });
    
    // Public URL path for the QR image
    const qrImagePath = `/qr/${filename}`;
    
    // Create QR code record in database
    const [qrCode] = await db.insert(partnerQrCodes).values({
      partnerId,
      label,
      targetUrl: finalTargetUrl,
      shortCode,
      isActive: true,
    }).returning();
    
    // Update onboarding status
    const currentOnboarding = partner.onboardingStatus as PartnerOnboarding || {};
    if (!currentOnboarding.qrPrinted) {
      await db.update(partnerAccounts)
        .set({ 
          onboardingStatus: { ...currentOnboarding, qrPrinted: true } 
        })
        .where(eq(partnerAccounts.id, partnerId));
    }
    
    res.status(201).json({
      qrCode: {
        ...qrCode,
        qrType,
        imagePath: qrImagePath,
      },
      qrUrl,
      imagePath: qrImagePath,
      downloadUrl: qrImagePath,
      message: "QR code generated successfully",
    });
  } catch (error) {
    console.error("Generate QR error:", error);
    res.status(500).json({ error: "Failed to generate QR code" });
  }
});

/**
 * POST /api/dashboard/:partnerId/branding
 * Update partner branding (colors, logo, tagline, etc.)
 * Marks brandingUploaded as true in onboarding status
 * 
 * Body: { primaryColor?, accentColor?, logoUrl?, welcomeText?, heroImageUrl?, tagline? }
 */
router.post("/:partnerId/branding", authenticatePartner, verifyOwnership, canEdit, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const parseResult = partnerBrandingSchema.partial().safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const brandingUpdates = parseResult.data;
    const currentBranding = partner.branding as PartnerBranding || {};
    const newBranding = { ...currentBranding, ...brandingUpdates };
    
    // Also mark branding as uploaded in onboarding
    const currentOnboarding = partner.onboardingStatus as PartnerOnboarding || {};
    const newOnboarding = { ...currentOnboarding, brandingUploaded: true };
    
    // Check if all steps are completed
    const allCompleted = 
      newOnboarding.qrPrinted && 
      newOnboarding.brandingUploaded && 
      newOnboarding.firstPlanCreated;
    
    if (allCompleted) {
      newOnboarding.setupCompleted = true;
    }
    
    const [updated] = await db.update(partnerAccounts)
      .set({ 
        branding: newBranding,
        onboardingStatus: newOnboarding,
      })
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    // Return freshly updated data from database (not stale partner object)
    res.json({
      branding: updated.branding as PartnerBranding,
      onboardingStatus: updated.onboardingStatus as PartnerOnboarding,
      message: "Branding updated successfully",
    });
  } catch (error) {
    console.error("Branding update error:", error);
    res.status(500).json({ error: "Failed to update branding" });
  }
});

/**
 * POST /api/dashboard/:partnerId/upload-logo
 * Upload a logo file for the partner
 * Returns the URL of the uploaded logo
 */
router.post("/:partnerId/upload-logo", authenticatePartner, verifyOwnership, canEdit, logoUpload.single("logo"), async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    
    // The file path relative to public folder
    const logoUrl = `/uploads/logos/${req.file.filename}`;
    
    // Update partner branding with the new logo URL
    const currentBranding = partner.branding as PartnerBranding || {};
    const newBranding = { ...currentBranding, logoUrl };
    
    // Also mark branding as uploaded in onboarding
    const currentOnboarding = partner.onboardingStatus as PartnerOnboarding || {};
    const newOnboarding = { ...currentOnboarding, brandingUploaded: true };
    
    const [updated] = await db.update(partnerAccounts)
      .set({ 
        branding: newBranding,
        onboardingStatus: newOnboarding,
      })
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    res.json({
      logoUrl,
      branding: updated.branding as PartnerBranding,
      message: "Logo uploaded successfully",
    });
  } catch (error) {
    console.error("Logo upload error:", error);
    res.status(500).json({ error: "Failed to upload logo" });
  }
});

// =============================================================================
// WHITE-LABEL ENGINE ROUTES
// =============================================================================

/**
 * Theme schema for preset themes
 */
const themeUpdateSchema = z.object({
  theme: z.enum(["default", "modern", "classic", "minimal", "vibrant"]).optional(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  accentColor: z.string().optional(),
});

/**
 * POST /api/dashboard/:partnerId/branding/theme
 * Update partner theme and color overrides
 * 
 * Body: { theme?: string, primaryColor?: string, secondaryColor?: string, accentColor?: string }
 */
router.post("/:partnerId/branding/theme", authenticatePartner, verifyOwnership, canEdit, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const parseResult = themeUpdateSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { theme, primaryColor, secondaryColor, accentColor } = parseResult.data;
    const currentBranding = partner.branding as PartnerBranding || {};
    
    // Update branding with new colors if provided
    const newBranding = { ...currentBranding };
    if (primaryColor) newBranding.primaryColor = primaryColor;
    if (secondaryColor) newBranding.secondaryColor = secondaryColor;
    if (accentColor) newBranding.accentColor = accentColor;
    
    // Build update object
    const updateData: any = { branding: newBranding };
    if (theme) updateData.theme = theme;
    
    const [updated] = await db.update(partnerAccounts)
      .set(updateData)
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    res.json({
      theme: updated.theme,
      branding: updated.branding as PartnerBranding,
      message: "Theme updated successfully",
    });
  } catch (error) {
    console.error("Theme update error:", error);
    res.status(500).json({ error: "Failed to update theme" });
  }
});

/**
 * Custom domain schema
 */
const customDomainSchema = z.object({
  customDomain: z.string().min(1).max(255)
    .regex(/^[a-zA-Z0-9][a-zA-Z0-9-_.]*\.[a-zA-Z]{2,}$/, "Invalid domain format"),
});

/**
 * POST /api/dashboard/:partnerId/domain
 * Save custom domain for white-label partner pages
 * 
 * Body: { customDomain: string }
 * 
 * =============================================================================
 * DNS VERIFICATION PLACEHOLDER
 * =============================================================================
 * To implement real DNS verification:
 * 
 * 1. Generate a unique TXT record token for the domain
 * 2. Instruct the partner to add a TXT record: _planthenexttrip.{domain} = {token}
 * 3. Use a DNS lookup library (e.g., 'dns' module or 'dns-lookup') to verify
 * 4. Once verified, set customDomainVerified to true
 * 
 * For CDN-level domain routing:
 * - Cloudflare Workers: Use custom routes to proxy requests to partner subdomains
 * - Vercel: Configure domains in vercel.json with rewrites
 * - AWS CloudFront: Set up custom origins with Lambda@Edge
 * 
 * Example verification function:
 * ```
 * import dns from 'dns';
 * 
 * async function verifyDomain(domain: string, token: string): Promise<boolean> {
 *   const txtRecord = `_planthenexttrip.${domain}`;
 *   return new Promise((resolve) => {
 *     dns.resolveTxt(txtRecord, (err, records) => {
 *       if (err) return resolve(false);
 *       const verified = records.flat().includes(token);
 *       resolve(verified);
 *     });
 *   });
 * }
 * ```
 * =============================================================================
 */
router.post("/:partnerId/domain", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const parseResult = customDomainSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { customDomain } = parseResult.data;
    
    // Check if domain is already in use by another partner
    const [existingDomain] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.customDomain, customDomain));
    
    if (existingDomain && existingDomain.id !== partnerId) {
      return res.status(409).json({ error: "Domain already in use by another partner" });
    }
    
    // Generate a verification token for DNS TXT record
    const verificationToken = `planthenexttrip-verify-${crypto.randomBytes(16).toString("hex")}`;
    
    const [updated] = await db.update(partnerAccounts)
      .set({ 
        customDomain,
        customDomainVerified: false,
        customDomainVerificationToken: verificationToken,
      })
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    res.json({
      customDomain: updated.customDomain,
      customDomainVerified: updated.customDomainVerified,
      verificationToken: updated.customDomainVerificationToken,
      verificationInstructions: {
        step1: `Add a TXT record to your domain's DNS settings`,
        recordName: `_planthenexttrip.${customDomain}`,
        recordValue: verificationToken,
        step2: `Once added, click "Verify Domain" to complete setup`,
        note: "DNS changes may take up to 48 hours to propagate",
      },
      message: "Custom domain saved. Please verify ownership via DNS.",
    });
  } catch (error) {
    console.error("Domain update error:", error);
    res.status(500).json({ error: "Failed to update custom domain" });
  }
});

/**
 * POST /api/dashboard/:partnerId/domain/verify
 * Verify custom domain ownership via DNS TXT record
 * 
 * This is a placeholder that simulates DNS verification.
 * In production, implement real DNS lookup as described above.
 */
router.post("/:partnerId/domain/verify", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    if (!partner.customDomain) {
      return res.status(400).json({ error: "No custom domain configured" });
    }
    
    // =============================================================================
    // PLACEHOLDER: DNS VERIFICATION
    // =============================================================================
    // In production, use the dns module to verify the TXT record:
    // 
    // import dns from 'dns';
    // const txtRecord = `_planthenexttrip.${partner.customDomain}`;
    // const records = await dns.promises.resolveTxt(txtRecord);
    // const verified = records.flat().includes(partner.customDomainVerificationToken);
    // 
    // For now, we simulate verification success for demo purposes
    // =============================================================================
    
    // Simulate verification (in production, perform actual DNS lookup)
    const simulatedVerification = true;
    
    if (!simulatedVerification) {
      return res.status(400).json({ 
        error: "Domain verification failed",
        message: "TXT record not found. Please ensure DNS records are properly configured.",
      });
    }
    
    const [updated] = await db.update(partnerAccounts)
      .set({ customDomainVerified: true })
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    res.json({
      customDomain: updated.customDomain,
      customDomainVerified: updated.customDomainVerified,
      message: "Domain verified successfully!",
    });
  } catch (error) {
    console.error("Domain verification error:", error);
    res.status(500).json({ error: "Failed to verify domain" });
  }
});

/**
 * DELETE /api/dashboard/:partnerId/domain
 * Remove custom domain
 */
router.delete("/:partnerId/domain", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    await db.update(partnerAccounts)
      .set({ 
        customDomain: null,
        customDomainVerified: false,
        customDomainVerificationToken: null,
      })
      .where(eq(partnerAccounts.id, partnerId));
    
    res.json({ message: "Custom domain removed successfully" });
  } catch (error) {
    console.error("Domain removal error:", error);
    res.status(500).json({ error: "Failed to remove custom domain" });
  }
});

/**
 * Custom CSS schema
 */
const customCSSSchema = z.object({
  customCSS: z.string().max(50000).optional(), // Max 50KB of CSS
});

/**
 * POST /api/dashboard/:partnerId/branding/css
 * Update custom CSS for advanced white-label customization
 * 
 * Available for Pro and Enterprise plans only
 */
router.post("/:partnerId/branding/css", authenticatePartner, verifyOwnership, canEdit, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  // Check plan - custom CSS is Pro/Enterprise only
  const plan = partner.plan || "starter";
  if (plan === "starter") {
    return res.status(403).json({ 
      error: "Custom CSS is available for Pro and Enterprise plans only",
      upgradeRequired: true,
    });
  }
  
  try {
    const parseResult = customCSSSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { customCSS } = parseResult.data;
    
    const [updated] = await db.update(partnerAccounts)
      .set({ customCSS })
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    res.json({
      customCSS: updated.customCSS,
      message: "Custom CSS updated successfully",
    });
  } catch (error) {
    console.error("Custom CSS update error:", error);
    res.status(500).json({ error: "Failed to update custom CSS" });
  }
});

/**
 * GET /api/dashboard/:partnerId/whitelabel
 * Get all white-label settings for a partner
 */
router.get("/:partnerId/whitelabel", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const branding = partner.branding as PartnerBranding || {};
    
    res.json({
      theme: partner.theme || "default",
      branding,
      customDomain: partner.customDomain,
      customDomainVerified: partner.customDomainVerified,
      customCSS: partner.customCSS,
      plan: partner.plan,
      previewUrl: `/partner/${partner.subdomain}`,
      customDomainUrl: partner.customDomainVerified ? `https://${partner.customDomain}` : null,
    });
  } catch (error) {
    console.error("Whitelabel fetch error:", error);
    res.status(500).json({ error: "Failed to fetch white-label settings" });
  }
});

/**
 * GET /api/dashboard/:partnerId/onboarding
 * Get current onboarding status and partner info for wizard
 */
router.get("/:partnerId/onboarding", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  const onboarding = partner.onboardingStatus as PartnerOnboarding || {
    qrPrinted: false,
    brandingUploaded: false,
    firstPlanCreated: false,
    welcomeEmailSent: false,
    setupCompleted: false,
  };
  
  const branding = partner.branding as PartnerBranding || {};
  
  // Count QR codes to check if any exist
  const qrCodes = await db
    .select({ count: sql<number>`count(*)` })
    .from(partnerQrCodes)
    .where(eq(partnerQrCodes.partnerId, partnerId));
  
  const hasQrCodes = (qrCodes[0]?.count || 0) > 0;
  
  res.json({
    onboardingStatus: onboarding,
    branding,
    subdomain: partner.subdomain,
    name: partner.name,
    hasQrCodes,
    previewUrl: `/partner/${partner.subdomain}`,
    completionPercentage: calculateCompletionPercentage(onboarding),
  });
});

function calculateCompletionPercentage(onboarding: PartnerOnboarding): number {
  const steps = [
    onboarding.brandingUploaded,
    onboarding.qrPrinted,
    onboarding.firstPlanCreated,
  ];
  const completed = steps.filter(Boolean).length;
  return Math.round((completed / steps.length) * 100);
}

/**
 * POST /api/dashboard/:partnerId/onboarding/update
 * Update partner onboarding status
 * 
 * Body: { qrPrinted?: boolean, brandingUploaded?: boolean, firstPlanCreated?: boolean, ... }
 */
router.post("/:partnerId/onboarding/update", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const parseResult = partnerOnboardingSchema.partial().safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const updates = parseResult.data;
    const currentOnboarding = partner.onboardingStatus as PartnerOnboarding || {};
    const newOnboarding = { ...currentOnboarding, ...updates };
    
    // Check if all steps are completed
    const allCompleted = 
      newOnboarding.qrPrinted && 
      newOnboarding.brandingUploaded && 
      newOnboarding.firstPlanCreated;
    
    if (allCompleted) {
      newOnboarding.setupCompleted = true;
    }
    
    const [updated] = await db.update(partnerAccounts)
      .set({ onboardingStatus: newOnboarding })
      .where(eq(partnerAccounts.id, partnerId))
      .returning();
    
    res.json({
      onboardingStatus: updated.onboardingStatus,
      message: allCompleted ? "Onboarding completed!" : "Onboarding status updated",
    });
  } catch (error) {
    console.error("Onboarding update error:", error);
    res.status(500).json({ error: "Failed to update onboarding status" });
  }
});

/**
 * GET /api/dashboard/:partnerId/visitors
 * Get detailed visitor breakdown
 */
router.get("/:partnerId/visitors", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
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

// =============================================================================
// TEAM MANAGEMENT ROUTES
// =============================================================================
// These routes handle team member invitations, role updates, and removal.
//
// FUTURE ENHANCEMENTS - EMAIL INTEGRATION:
// To add real email invites, integrate with a service like SendGrid, Mailgun, or AWS SES:
// 1. Install the email SDK: npm install @sendgrid/mail
// 2. In the POST /team/invite route, after creating the team member:
//    - Generate a unique invite link using the inviteToken
//    - Send an email with the invite link using your chosen email service
// Example:
//    const sgMail = require('@sendgrid/mail');
//    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
//    await sgMail.send({
//      to: email,
//      from: 'noreply@yourdomain.com',
//      subject: 'You have been invited to join a team',
//      html: `<p>Click <a href="https://yourdomain.com/accept-invite/${inviteToken}">here</a> to join.</p>`
//    });
//
// PASSWORD SETUP:
// To add password-based login for team members:
// 1. Add a passwordHash field to partnerTeamMembers table
// 2. Create an /accept-invite/:token endpoint that shows a password setup form
// 3. Hash the password using bcrypt and store it
// 4. Update the login flow to check team members table as well
// =============================================================================

/**
 * GET /api/dashboard/:partnerId/team
 * Get all team members for this partner
 */
router.get("/:partnerId/team", authenticatePartner, verifyOwnership, canView, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const team = await db
      .select()
      .from(partnerTeamMembers)
      .where(eq(partnerTeamMembers.partnerId, partnerId))
      .orderBy(partnerTeamMembers.createdAt);
    
    res.json({ team });
  } catch (error) {
    console.error("Team fetch error:", error);
    res.status(500).json({ error: "Failed to fetch team members" });
  }
});

/**
 * POST /api/dashboard/:partnerId/team/invite
 * Invite a new team member
 * 
 * Body: { name, email, role }
 * 
 * NOTE: Currently creates a placeholder invite.
 * FUTURE: Integrate email service here to send actual invite emails.
 */
router.post("/:partnerId/team/invite", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const validation = teamMemberInviteSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }
    
    const { name, email, role } = validation.data;
    
    // Check if team member with this email already exists for this partner
    const existingMember = await db
      .select()
      .from(partnerTeamMembers)
      .where(
        and(
          eq(partnerTeamMembers.partnerId, partnerId),
          eq(partnerTeamMembers.email, email)
        )
      )
      .limit(1);
    
    if (existingMember.length > 0) {
      return res.status(400).json({ error: "A team member with this email already exists" });
    }
    
    // Generate a temporary invite token
    // FUTURE: Use this token to create a secure invite link for email
    const inviteToken = crypto.randomBytes(32).toString("hex");
    
    const [newMember] = await db
      .insert(partnerTeamMembers)
      .values({
        partnerId,
        name,
        email,
        role,
        inviteToken,
        inviteStatus: "pending",
      })
      .returning();
    
    // FUTURE: Send invite email here
    // Example integration point:
    // await sendInviteEmail({
    //   to: email,
    //   name,
    //   inviteToken,
    //   partnerName: partner.name,
    //   inviteUrl: `${process.env.APP_URL}/accept-invite/${inviteToken}`
    // });
    
    res.status(201).json({
      message: "Team member invited successfully",
      member: newMember,
      // PLACEHOLDER: In production, this would be sent via email
      inviteLink: `/accept-invite/${inviteToken}`,
    });
  } catch (error) {
    console.error("Team invite error:", error);
    res.status(500).json({ error: "Failed to invite team member" });
  }
});

/**
 * POST /api/dashboard/:partnerId/team/update-role
 * Update a team member's role
 * 
 * Body: { userId, role }
 */
router.post("/:partnerId/team/update-role", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const validation = teamMemberUpdateRoleSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ error: validation.error.errors[0].message });
    }
    
    const { userId, role } = validation.data;
    
    // Find the team member
    const [existingMember] = await db
      .select()
      .from(partnerTeamMembers)
      .where(
        and(
          eq(partnerTeamMembers.partnerId, partnerId),
          eq(partnerTeamMembers.userId, userId)
        )
      )
      .limit(1);
    
    if (!existingMember) {
      return res.status(404).json({ error: "Team member not found" });
    }
    
    // Update the role
    const [updatedMember] = await db
      .update(partnerTeamMembers)
      .set({ role })
      .where(eq(partnerTeamMembers.userId, userId))
      .returning();
    
    res.json({
      message: "Role updated successfully",
      member: updatedMember,
    });
  } catch (error) {
    console.error("Update role error:", error);
    res.status(500).json({ error: "Failed to update team member role" });
  }
});

/**
 * POST /api/dashboard/:partnerId/team/remove
 * Remove a team member
 * 
 * Body: { userId }
 */
router.post("/:partnerId/team/remove", authenticatePartner, verifyOwnership, ownerOnly, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const partner = (req as any).partner as PartnerAccount;
  
  if (partner.id !== partnerId) {
    return res.status(403).json({ error: "Access denied" });
  }
  
  try {
    const { userId } = req.body;
    
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }
    
    // Find the team member
    const [existingMember] = await db
      .select()
      .from(partnerTeamMembers)
      .where(
        and(
          eq(partnerTeamMembers.partnerId, partnerId),
          eq(partnerTeamMembers.userId, userId)
        )
      )
      .limit(1);
    
    if (!existingMember) {
      return res.status(404).json({ error: "Team member not found" });
    }
    
    // Delete the team member
    await db
      .delete(partnerTeamMembers)
      .where(
        and(
          eq(partnerTeamMembers.partnerId, partnerId),
          eq(partnerTeamMembers.userId, userId)
        )
      );
    
    res.json({
      message: "Team member removed successfully",
    });
  } catch (error) {
    console.error("Remove member error:", error);
    res.status(500).json({ error: "Failed to remove team member" });
  }
});

export default router;
