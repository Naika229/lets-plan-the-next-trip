/**
 * Demo Mode Routes
 * 
 * Provides fake data for demonstration and testing purposes.
 * Enables partners and admins to preview the platform without real data.
 * 
 * =============================================================================
 * DEMO MODE FEATURES
 * =============================================================================
 * 
 * - Fake partner data with realistic branding
 * - Fake analytics with randomized metrics
 * - Fake marketplace installations
 * - Fake billing and subscription data
 * 
 * Toggle demo mode via the dashboard or API.
 * 
 * =============================================================================
 */

import { Router, Request, Response } from "express";
import { appConfig } from "../config/appConfig";

const router = Router();

/**
 * Demo partner data
 */
const DEMO_PARTNERS = [
  {
    id: "demo-partner-1",
    name: "Paradise Beach Resort",
    email: "demo@paradisebeach.com",
    subdomain: "paradisebeach",
    customDomain: "paradisebeach.com",
    role: "owner",
    branding: {
      primaryColor: "#00CED1",
      secondaryColor: "#20B2AA",
      accentColor: "#FFD700",
      logoUrl: "/images/demo/paradise-logo.png",
      welcomeText: "Welcome to Paradise",
      welcomeTextEs: "Bienvenidos al Paraiso",
    },
    isActive: true,
    subscriptionTier: "pro",
    createdAt: new Date("2024-01-15"),
    lastLoginAt: new Date(),
  },
  {
    id: "demo-partner-2",
    name: "Mountain View Lodge",
    email: "demo@mountainview.com",
    subdomain: "mountainview",
    role: "owner",
    branding: {
      primaryColor: "#2E8B57",
      secondaryColor: "#3CB371",
      welcomeText: "Escape to the Mountains",
      welcomeTextEs: "Escapa a las Montanas",
    },
    isActive: true,
    subscriptionTier: "starter",
    createdAt: new Date("2024-02-20"),
  },
  {
    id: "demo-partner-3",
    name: "Urban Boutique Hotel",
    email: "demo@urbanboutique.com",
    subdomain: "urbanboutique",
    role: "owner",
    branding: {
      primaryColor: "#4A4A4A",
      secondaryColor: "#8B8B8B",
      accentColor: "#D4AF37",
      welcomeText: "Luxury in the City",
      welcomeTextEs: "Lujo en la Ciudad",
    },
    isActive: true,
    subscriptionTier: "enterprise",
    createdAt: new Date("2024-03-10"),
  },
];

/**
 * Generate random analytics data
 */
function generateRandomAnalytics(days: number = 30) {
  const data = [];
  const today = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split("T")[0],
      pageViews: Math.floor(Math.random() * 500) + 100,
      uniqueVisitors: Math.floor(Math.random() * 200) + 50,
      qrScans: Math.floor(Math.random() * 100) + 10,
      avgSessionDuration: Math.floor(Math.random() * 300) + 60,
      bounceRate: Math.floor(Math.random() * 40) + 20,
    });
  }
  
  return data;
}

/**
 * Generate demo engagement metrics
 */
function generateEngagementMetrics() {
  return {
    totalVisits: Math.floor(Math.random() * 10000) + 5000,
    totalQrScans: Math.floor(Math.random() * 2000) + 500,
    avgTimeOnSite: `${Math.floor(Math.random() * 5) + 2}m ${Math.floor(Math.random() * 60)}s`,
    returnVisitorRate: `${Math.floor(Math.random() * 30) + 20}%`,
    topReferrers: [
      { source: "Google", visits: Math.floor(Math.random() * 1000) + 500 },
      { source: "Direct", visits: Math.floor(Math.random() * 800) + 300 },
      { source: "Facebook", visits: Math.floor(Math.random() * 500) + 100 },
      { source: "Instagram", visits: Math.floor(Math.random() * 400) + 50 },
      { source: "TripAdvisor", visits: Math.floor(Math.random() * 300) + 50 },
    ],
    deviceBreakdown: {
      mobile: Math.floor(Math.random() * 20) + 50,
      desktop: Math.floor(Math.random() * 20) + 25,
      tablet: Math.floor(Math.random() * 10) + 5,
    },
    peakHours: [
      { hour: "10:00", visits: Math.floor(Math.random() * 100) + 50 },
      { hour: "14:00", visits: Math.floor(Math.random() * 150) + 80 },
      { hour: "19:00", visits: Math.floor(Math.random() * 120) + 60 },
    ],
  };
}

/**
 * Generate demo marketplace installations
 */
function generateMarketplaceInstalls() {
  return [
    {
      id: "install-1",
      itemId: "theme-tropical",
      itemName: "Tropical Paradise Theme",
      category: "themes",
      installedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      status: "active",
    },
    {
      id: "install-2",
      itemId: "template-beach-hero",
      itemName: "Beach Hero Template",
      category: "templates",
      installedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      status: "active",
    },
    {
      id: "install-3",
      itemId: "addon-weather-widget",
      itemName: "Weather Widget Pro",
      category: "add-ons",
      installedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      status: "active",
    },
    {
      id: "install-4",
      itemId: "media-pack-beach",
      itemName: "Beach Photography Pack",
      category: "media-packs",
      installedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
      status: "active",
    },
  ];
}

/**
 * Generate demo billing data
 */
function generateBillingData() {
  return {
    currentPlan: {
      id: "pro",
      name: "Pro",
      price: 79,
      billingCycle: "monthly",
      features: [
        "10 categories",
        "25 QR codes",
        "10 team members",
        "90-day analytics",
        "Priority support",
      ],
    },
    usage: {
      categories: { used: 7, limit: 10 },
      qrCodes: { used: 18, limit: 25 },
      teamMembers: { used: 5, limit: 10 },
    },
    invoices: [
      {
        id: "inv-001",
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 79,
        status: "paid",
      },
      {
        id: "inv-002",
        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 79,
        status: "paid",
      },
      {
        id: "inv-003",
        date: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        amount: 79,
        status: "paid",
      },
    ],
    nextBillingDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

/**
 * GET /api/demo/status
 * Get demo mode status
 */
router.get("/status", (req: Request, res: Response) => {
  res.json({
    demoMode: appConfig.demo.enabled,
    partnerId: appConfig.demo.partnerId,
    partnerName: appConfig.demo.partnerName,
  });
});

/**
 * POST /api/demo/toggle
 * Toggle demo mode on/off
 */
router.post("/toggle", (req: Request, res: Response) => {
  appConfig.demo.enabled = !appConfig.demo.enabled;
  
  res.json({
    success: true,
    demoMode: appConfig.demo.enabled,
    message: appConfig.demo.enabled ? "Demo mode enabled" : "Demo mode disabled",
  });
});

/**
 * GET /api/demo/partner
 * Get demo partner data
 */
router.get("/partner", (req: Request, res: Response) => {
  const partnerId = req.query.id as string || "demo-partner-1";
  const partner = DEMO_PARTNERS.find(p => p.id === partnerId) || DEMO_PARTNERS[0];
  
  res.json({
    success: true,
    partner,
    isDemo: true,
  });
});

/**
 * GET /api/demo/partners
 * Get all demo partners
 */
router.get("/partners", (req: Request, res: Response) => {
  res.json({
    success: true,
    partners: DEMO_PARTNERS,
    total: DEMO_PARTNERS.length,
    isDemo: true,
  });
});

/**
 * GET /api/demo/analytics
 * Get demo analytics data
 */
router.get("/analytics", (req: Request, res: Response) => {
  const days = parseInt(req.query.days as string) || 30;
  
  res.json({
    success: true,
    analytics: {
      daily: generateRandomAnalytics(days),
      engagement: generateEngagementMetrics(),
      summary: {
        totalPageViews: Math.floor(Math.random() * 50000) + 10000,
        totalUniqueVisitors: Math.floor(Math.random() * 20000) + 5000,
        avgDailyVisitors: Math.floor(Math.random() * 500) + 200,
        conversionRate: `${(Math.random() * 5 + 1).toFixed(2)}%`,
      },
    },
    isDemo: true,
  });
});

/**
 * GET /api/demo/marketplace
 * Get demo marketplace installations
 */
router.get("/marketplace", (req: Request, res: Response) => {
  res.json({
    success: true,
    installations: generateMarketplaceInstalls(),
    availableCredits: Math.floor(Math.random() * 50) + 10,
    isDemo: true,
  });
});

/**
 * GET /api/demo/billing
 * Get demo billing data
 */
router.get("/billing", (req: Request, res: Response) => {
  res.json({
    success: true,
    billing: generateBillingData(),
    isDemo: true,
  });
});

/**
 * GET /api/demo/qr-codes
 * Get demo QR codes
 */
router.get("/qr-codes", (req: Request, res: Response) => {
  res.json({
    success: true,
    qrCodes: [
      {
        id: "qr-1",
        label: "Lobby Display",
        scans: Math.floor(Math.random() * 500) + 100,
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        lastScanned: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "qr-2",
        label: "Restaurant Menu",
        scans: Math.floor(Math.random() * 300) + 50,
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        lastScanned: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      },
      {
        id: "qr-3",
        label: "Pool Area",
        scans: Math.floor(Math.random() * 200) + 25,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        lastScanned: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
    ],
    isDemo: true,
  });
});

/**
 * GET /api/demo/team
 * Get demo team members
 */
router.get("/team", (req: Request, res: Response) => {
  res.json({
    success: true,
    team: [
      {
        id: "member-1",
        name: "Maria Rodriguez",
        email: "maria@paradisebeach.com",
        role: "owner",
        lastActive: new Date().toISOString(),
      },
      {
        id: "member-2",
        name: "Carlos Mendez",
        email: "carlos@paradisebeach.com",
        role: "admin",
        lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "member-3",
        name: "Ana Santos",
        email: "ana@paradisebeach.com",
        role: "editor",
        lastActive: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
    ],
    isDemo: true,
  });
});

export default router;
