/**
 * Admin Panel Routes
 * 
 * Provides administrative access for the platform founder to:
 * - View global metrics across all partners
 * - Monitor partner activity and performance
 * - Track system health
 * - View activation funnels
 * 
 * Endpoints:
 * - POST /api/admin/login - Authenticate admin
 * - GET /api/admin/metrics/global - Global platform metrics
 * - GET /api/admin/partners - List all partners with summary stats
 * - GET /api/admin/metrics/partner/:partnerId - Detailed partner analytics
 * - GET /api/admin/metrics/system - System health metrics
 * 
 * SECURITY NOTE: Admin credentials are stored as environment variables.
 * Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env or Replit Secrets.
 */

import { Router, Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { 
  partnerAccounts,
  partnerQrCodes,
  partnerTeamMembers,
  pageViews,
} from "@shared/schema";
import { eq, sql, desc, count, sum } from "drizzle-orm";

const router = Router();

// JWT secret - same as partner auth
const JWT_SECRET = process.env.SESSION_SECRET || "dev-secret-change-in-production";
const JWT_EXPIRES_IN = "24h";

// Admin credentials from environment - NO DEFAULTS for security
// ADMIN_EMAIL: The admin email address (required)
// ADMIN_PASSWORD_HASH: A bcrypt hash of the admin password (required)
// To generate a password hash: node -e "require('bcryptjs').hash('your-password', 10).then(console.log)"
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH;

// Track login attempts for rate limiting
const loginAttempts = new Map<string, { count: number; lastAttempt: number }>();
const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

function isLoginLocked(ip: string): boolean {
  const attempts = loginAttempts.get(ip);
  if (!attempts) return false;
  if (attempts.count >= MAX_LOGIN_ATTEMPTS) {
    if (Date.now() - attempts.lastAttempt < LOCKOUT_DURATION) {
      return true;
    }
    loginAttempts.delete(ip);
  }
  return false;
}

function recordLoginAttempt(ip: string, success: boolean): void {
  if (success) {
    loginAttempts.delete(ip);
    return;
  }
  const attempts = loginAttempts.get(ip) || { count: 0, lastAttempt: 0 };
  attempts.count += 1;
  attempts.lastAttempt = Date.now();
  loginAttempts.set(ip, attempts);
}

interface AdminJWTPayload {
  email: string;
  role: "admin";
  iat?: number;
  exp?: number;
}

/**
 * Generate JWT token for admin
 */
function generateAdminToken(email: string): string {
  const payload: Omit<AdminJWTPayload, "iat" | "exp"> = {
    email,
    role: "admin",
  };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Verify admin JWT token
 */
function verifyAdminToken(token: string): AdminJWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AdminJWTPayload;
    if (decoded.role !== "admin") return null;
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Admin authentication middleware
 * Protects all admin routes - verifies admin JWT token
 */
export async function authenticateAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No authorization token provided" });
  }
  
  const token = authHeader.slice(7);
  const payload = verifyAdminToken(token);
  
  if (!payload) {
    return res.status(401).json({ error: "Invalid or expired admin token" });
  }
  
  (req as any).admin = payload;
  next();
}

// =============================================================================
// ADMIN LOGIN
// =============================================================================

/**
 * POST /api/admin/login
 * Authenticate admin user and return JWT token
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    
    // Check for lockout
    if (isLoginLocked(clientIp)) {
      return res.status(429).json({ 
        error: "Too many failed attempts. Please try again later." 
      });
    }
    
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    
    // Method 1: Check if user is a partner with role: "admin"
    const [partnerAdmin] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.email, email))
      .limit(1);
    
    if (partnerAdmin && partnerAdmin.role === "admin") {
      const passwordValid = await bcrypt.compare(password, partnerAdmin.passwordHash);
      if (passwordValid) {
        recordLoginAttempt(clientIp, true);
        const token = generateAdminToken(email);
        
        return res.json({
          success: true,
          token,
          admin: {
            email,
            role: "admin",
            name: partnerAdmin.name,
          },
        });
      }
    }
    
    // Method 2: Check env-based admin credentials (fallback)
    if (ADMIN_EMAIL && ADMIN_PASSWORD_HASH) {
      if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        const passwordValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
        if (passwordValid) {
          recordLoginAttempt(clientIp, true);
          const token = generateAdminToken(email);
          
          return res.json({
            success: true,
            token,
            admin: {
              email,
              role: "admin",
            },
          });
        }
      }
    }
    
    // Neither method succeeded
    recordLoginAttempt(clientIp, false);
    return res.status(401).json({ error: "Invalid credentials" });
  } catch (error) {
    console.error("Admin login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

// =============================================================================
// GLOBAL METRICS
// =============================================================================

/**
 * GET /api/admin/metrics/global
 * Returns platform-wide metrics
 */
router.get("/metrics/global", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    // Count total partners
    const [partnerCount] = await db
      .select({ count: count() })
      .from(partnerAccounts);
    
    // Count active partners (logged in within last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const [activePartnerCount] = await db
      .select({ count: count() })
      .from(partnerAccounts)
      .where(sql`${partnerAccounts.lastLoginAt} >= ${thirtyDaysAgo}`);
    
    // Total QR scans across all partners
    const [scanStats] = await db
      .select({ 
        totalScans: sum(partnerQrCodes.scanCount),
        totalQrCodes: count(),
      })
      .from(partnerQrCodes);
    
    // Total page views (if tracking is enabled)
    const [visitStats] = await db
      .select({ count: count() })
      .from(pageViews);
    
    // FUTURE: Add category and block counts when those tables are implemented
    // let categoryCount = { count: 0 };
    // let blockCount = { count: 0 };
    
    res.json({
      success: true,
      metrics: {
        totalPartners: partnerCount?.count || 0,
        activePartners: activePartnerCount?.count || 0,
        totalScans: Number(scanStats?.totalScans) || 0,
        totalQrCodes: scanStats?.totalQrCodes || 0,
        totalVisits: visitStats?.count || 0,
        // FUTURE: Enable when category/block tables exist
        totalCategories: 0,
        totalBlocks: 0,
      },
      // FUTURE: Add time-series data for charts
      // chartData: { ... }
    });
  } catch (error) {
    console.error("Global metrics error:", error);
    res.status(500).json({ error: "Failed to fetch global metrics" });
  }
});

// =============================================================================
// PARTNER LIST
// =============================================================================

/**
 * GET /api/admin/partners
 * Returns list of all partners with summary statistics
 */
router.get("/partners", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    // Fetch all partners with their QR code stats
    const partners = await db
      .select({
        id: partnerAccounts.id,
        name: partnerAccounts.name,
        email: partnerAccounts.email,
        subdomain: partnerAccounts.subdomain,
        isActive: partnerAccounts.isActive,
        createdAt: partnerAccounts.createdAt,
        lastLoginAt: partnerAccounts.lastLoginAt,
        onboardingStatus: partnerAccounts.onboardingStatus,
      })
      .from(partnerAccounts)
      .orderBy(desc(partnerAccounts.createdAt));
    
    // Fetch QR stats for each partner
    const partnersWithStats = await Promise.all(
      partners.map(async (partner) => {
        const [qrStats] = await db
          .select({
            qrCount: count(),
            totalScans: sum(partnerQrCodes.scanCount),
          })
          .from(partnerQrCodes)
          .where(eq(partnerQrCodes.partnerId, partner.id));
        
        const [teamCount] = await db
          .select({ count: count() })
          .from(partnerTeamMembers)
          .where(eq(partnerTeamMembers.partnerId, partner.id));
        
        return {
          ...partner,
          qrCodeCount: qrStats?.qrCount || 0,
          totalScans: Number(qrStats?.totalScans) || 0,
          teamMemberCount: teamCount?.count || 0,
        };
      })
    );
    
    res.json({
      success: true,
      partners: partnersWithStats,
      total: partners.length,
    });
  } catch (error) {
    console.error("Partners list error:", error);
    res.status(500).json({ error: "Failed to fetch partners" });
  }
});

// =============================================================================
// PARTNER DETAILS
// =============================================================================

/**
 * GET /api/admin/metrics/partner/:partnerId
 * Returns detailed analytics for a specific partner
 */
router.get("/metrics/partner/:partnerId", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    
    // Fetch partner details
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    // Fetch QR codes for this partner
    const qrCodes = await db
      .select()
      .from(partnerQrCodes)
      .where(eq(partnerQrCodes.partnerId, partnerId))
      .orderBy(desc(partnerQrCodes.createdAt));
    
    // Fetch team members
    const teamMembers = await db
      .select()
      .from(partnerTeamMembers)
      .where(eq(partnerTeamMembers.partnerId, partnerId));
    
    // Calculate stats
    const totalScans = qrCodes.reduce((sum, qr) => sum + (qr.scanCount || 0), 0);
    
    // Parse onboarding status
    const onboarding = partner.onboardingStatus as Record<string, boolean> || {};
    const onboardingSteps = {
      accountCreated: true,
      brandingUploaded: onboarding.brandingUploaded || false,
      qrPrinted: onboarding.qrPrinted || false,
      firstPlanCreated: onboarding.firstPlanCreated || false,
    };
    const completedSteps = Object.values(onboardingSteps).filter(Boolean).length;
    const totalSteps = Object.keys(onboardingSteps).length;
    
    res.json({
      success: true,
      partner: {
        id: partner.id,
        name: partner.name,
        email: partner.email,
        subdomain: partner.subdomain,
        isActive: partner.isActive,
        createdAt: partner.createdAt,
        lastLoginAt: partner.lastLoginAt,
      },
      analytics: {
        totalQrCodes: qrCodes.length,
        totalScans,
        teamMemberCount: teamMembers.length,
        // FUTURE: Add real visit tracking from pageViews table
        estimatedVisits: totalScans * 3, // Placeholder estimate
      },
      onboarding: {
        status: onboardingSteps,
        completedSteps,
        totalSteps,
        percentComplete: Math.round((completedSteps / totalSteps) * 100),
      },
      qrCodes: qrCodes.map(qr => ({
        id: qr.id,
        label: qr.label,
        shortCode: qr.shortCode,
        scanCount: qr.scanCount,
        isActive: qr.isActive,
        createdAt: qr.createdAt,
      })),
      teamMembers: teamMembers.map(tm => ({
        id: tm.id,
        name: tm.name,
        email: tm.email,
        role: tm.role,
        inviteStatus: tm.inviteStatus,
      })),
      // FUTURE: Add category usage stats when category tracking is implemented
      // categoryUsage: [ ... ]
    });
  } catch (error) {
    console.error("Partner metrics error:", error);
    res.status(500).json({ error: "Failed to fetch partner metrics" });
  }
});

// =============================================================================
// SYSTEM HEALTH
// =============================================================================

/**
 * GET /api/admin/metrics/system
 * Returns system health metrics (placeholder for future monitoring)
 */
router.get("/metrics/system", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    // FUTURE: Integrate with real monitoring services
    // - AWS CloudWatch
    // - Datadog
    // - New Relic
    // - Prometheus
    
    const systemHealth = {
      status: "healthy",
      uptime: process.uptime(), // Server uptime in seconds
      memoryUsage: process.memoryUsage(),
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
      
      // Placeholder metrics - replace with real monitoring
      services: [
        { name: "Database", status: "operational", latency: "12ms" },
        { name: "API Server", status: "operational", latency: "5ms" },
        { name: "QR Generation", status: "operational", latency: "45ms" },
        { name: "File Storage", status: "operational", latency: "8ms" },
      ],
      
      // FUTURE: Add these when monitoring is set up
      // - Error rates
      // - Request latency percentiles
      // - Database connection pool status
      // - Cache hit rates
      // - Queue depths
    };
    
    res.json({
      success: true,
      system: systemHealth,
      // FUTURE: Add historical data for charts
      // history: [ ... ]
    });
  } catch (error) {
    console.error("System metrics error:", error);
    res.status(500).json({ error: "Failed to fetch system metrics" });
  }
});

// =============================================================================
// ACTIVATION FUNNEL
// =============================================================================

/**
 * GET /api/admin/metrics/funnel
 * Returns activation funnel data showing partner progression
 */
router.get("/metrics/funnel", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    // Fetch all partners with onboarding status
    const partners = await db
      .select({
        id: partnerAccounts.id,
        onboardingStatus: partnerAccounts.onboardingStatus,
        createdAt: partnerAccounts.createdAt,
      })
      .from(partnerAccounts);
    
    // Calculate funnel stages
    let signedUp = partners.length;
    let brandingComplete = 0;
    let qrGenerated = 0;
    let qrPrinted = 0;
    let firstPlanCreated = 0;
    
    partners.forEach(partner => {
      const status = partner.onboardingStatus as Record<string, boolean> || {};
      if (status.brandingUploaded) brandingComplete++;
      if (status.qrPrinted) qrPrinted++;
      if (status.firstPlanCreated) firstPlanCreated++;
    });
    
    // Count partners with at least one QR code
    const [qrPartnerCount] = await db
      .select({ count: sql<number>`count(distinct ${partnerQrCodes.partnerId})` })
      .from(partnerQrCodes);
    qrGenerated = Number(qrPartnerCount?.count) || 0;
    
    res.json({
      success: true,
      funnel: [
        { stage: "Signed Up", count: signedUp, percentage: 100 },
        { stage: "Branding Complete", count: brandingComplete, percentage: Math.round((brandingComplete / signedUp) * 100) || 0 },
        { stage: "QR Code Generated", count: qrGenerated, percentage: Math.round((qrGenerated / signedUp) * 100) || 0 },
        { stage: "QR Code Printed", count: qrPrinted, percentage: Math.round((qrPrinted / signedUp) * 100) || 0 },
        { stage: "First Plan Created", count: firstPlanCreated, percentage: Math.round((firstPlanCreated / signedUp) * 100) || 0 },
      ],
      // FUTURE: Add cohort analysis
      // cohorts: [ ... ]
    });
  } catch (error) {
    console.error("Funnel metrics error:", error);
    res.status(500).json({ error: "Failed to fetch funnel metrics" });
  }
});

// =============================================================================
// USER APPROVAL MANAGEMENT
// =============================================================================

/**
 * GET /api/admin/users
 * Returns all users grouped by approval status
 */
router.get("/users", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const users = await db
      .select({
        id: partnerAccounts.id,
        name: partnerAccounts.name,
        email: partnerAccounts.email,
        subdomain: partnerAccounts.subdomain,
        approvalStatus: partnerAccounts.approvalStatus,
        createdAt: partnerAccounts.createdAt,
        lastLoginAt: partnerAccounts.lastLoginAt,
      })
      .from(partnerAccounts)
      .orderBy(desc(partnerAccounts.createdAt));
    
    const pending = users.filter(u => u.approvalStatus === "pending" || !u.approvalStatus);
    const approved = users.filter(u => u.approvalStatus === "approved");
    const rejected = users.filter(u => u.approvalStatus === "rejected");
    
    res.json({
      success: true,
      pending,
      approved,
      rejected,
      total: users.length,
    });
  } catch (error) {
    console.error("Users list error:", error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

/**
 * POST /api/admin/update-user-status
 * Update a user's approval status
 */
router.post("/update-user-status", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { userId, status } = req.body;
    
    if (!userId || !status) {
      return res.status(400).json({ error: "userId and status are required" });
    }
    
    if (!["pending", "approved", "rejected"].includes(status)) {
      return res.status(400).json({ error: "Invalid status. Must be 'pending', 'approved', or 'rejected'" });
    }
    
    // Update the user's approval status
    const [updated] = await db
      .update(partnerAccounts)
      .set({ approvalStatus: status })
      .where(eq(partnerAccounts.id, userId))
      .returning({ id: partnerAccounts.id, approvalStatus: partnerAccounts.approvalStatus });
    
    if (!updated) {
      return res.status(404).json({ error: "User not found" });
    }
    
    res.json({
      success: true,
      user: updated,
      message: `User ${status === "approved" ? "approved" : status === "rejected" ? "rejected" : "set to pending"} successfully`,
    });
  } catch (error) {
    console.error("Update user status error:", error);
    res.status(500).json({ error: "Failed to update user status" });
  }
});

/**
 * DELETE /api/admin/delete-partner/:partnerId
 * Permanently delete a partner account and all associated data
 */
router.delete("/delete-partner/:partnerId", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    
    if (!partnerId) {
      return res.status(400).json({ error: "partnerId is required" });
    }
    
    // First check if partner exists
    const [partner] = await db
      .select({ id: partnerAccounts.id, name: partnerAccounts.name })
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId))
      .limit(1);
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    // Delete associated QR codes first
    await db
      .delete(partnerQrCodes)
      .where(eq(partnerQrCodes.partnerId, partnerId));
    
    // Delete associated team members
    await db
      .delete(partnerTeamMembers)
      .where(eq(partnerTeamMembers.partnerId, partnerId));
    
    // Delete the partner account
    await db
      .delete(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    res.json({
      success: true,
      message: `Partner "${partner.name}" and all associated data deleted successfully`,
    });
  } catch (error) {
    console.error("Delete partner error:", error);
    res.status(500).json({ error: "Failed to delete partner" });
  }
});

export default router;
