/**
 * Partner Authentication Routes
 * 
 * Handles partner registration, login, and session management using JWT tokens.
 * These routes are separate from end-user auth and are specifically
 * for partner businesses who have their own branded subdomain.
 * 
 * Endpoints:
 * - POST /api/partners/register - Create new partner account
 * - POST /api/partners/login - Authenticate partner and get JWT token
 * - GET /api/partners/me - Get current authenticated partner
 * - POST /api/partners/logout - End session (invalidates on client side)
 */

import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { 
  partnerAccounts, 
  partnerRegisterSchema,
  partnerLoginSchema,
  type PartnerAccount,
  type PartnerRole,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { generateToken, authenticateJWT, verifyToken } from "../middleware/auth";

const router = Router();

// Secure password hashing with bcrypt (10 salt rounds)
const SALT_ROUNDS = 10;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Legacy middleware for backward compatibility with existing dashboard routes
// This wrapper makes authenticateJWT work with the old (req as any).partner pattern
export async function authenticatePartner(
  req: Request, 
  res: Response, 
  next: NextFunction
) {
  return authenticateJWT(req, res, next);
}

/**
 * POST /api/partners/register
 * Create a new partner account
 * Returns JWT token on successful registration
 */
router.post("/register", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = partnerRegisterSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { name, email, password, subdomain } = parseResult.data;
    
    // Check if email already exists
    const [existingEmail] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.email, email));
    
    if (existingEmail) {
      return res.status(409).json({ error: "Email already registered" });
    }
    
    // Check if subdomain already exists
    const [existingSubdomain] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.subdomain, subdomain));
    
    if (existingSubdomain) {
      return res.status(409).json({ error: "Subdomain already taken" });
    }
    
    // Create partner account with hashed password
    const hashedPassword = await hashPassword(password);
    const [partner] = await db.insert(partnerAccounts).values({
      name,
      email,
      passwordHash: hashedPassword,
      subdomain: subdomain.toLowerCase(),
      role: "owner", // New registrations are owners by default
      branding: {},
      isActive: true,
    }).returning();
    
    // Generate JWT token
    const token = generateToken(partner);
    
    // Calculate expiry time (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    // Return partner data (excluding password hash) and token
    const { passwordHash, ...safePartner } = partner;
    
    res.status(201).json({
      partner: safePartner,
      token,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Failed to register partner" });
  }
});

/**
 * POST /api/partners/login
 * Authenticate partner and return JWT token
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = partnerLoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { email, password } = parseResult.data;
    
    // Find partner by email
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.email, email));
    
    if (!partner) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    // Verify password using bcrypt
    const passwordValid = await verifyPassword(password, partner.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    // Check if account is active
    if (!partner.isActive) {
      return res.status(403).json({ error: "Account is inactive" });
    }
    
    // Generate JWT token
    const token = generateToken(partner);
    
    // Calculate expiry time (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    // Update last login
    await db.update(partnerAccounts)
      .set({ lastLoginAt: new Date() })
      .where(eq(partnerAccounts.id, partner.id));
    
    // Return partner data (excluding password hash) and token
    const { passwordHash, ...safePartner } = partner;
    
    res.json({
      partner: {
        ...safePartner,
        role: partner.role || "owner",
      },
      token,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Failed to login" });
  }
});

/**
 * GET /api/partners/me
 * Get current authenticated partner info
 * Requires valid JWT token
 */
router.get("/me", authenticateJWT, async (req: Request, res: Response) => {
  const partner = (req as any).partner as PartnerAccount;
  const { passwordHash, ...safePartner } = partner;
  res.json({ 
    partner: {
      ...safePartner,
      role: partner.role || "owner",
    },
  });
});

/**
 * POST /api/partners/logout
 * End current session
 * With JWT, logout is handled client-side by removing the token
 * This endpoint is kept for API consistency
 */
router.post("/logout", async (req: Request, res: Response) => {
  // With JWT, logout is handled client-side by removing the token
  // This endpoint just returns success for API consistency
  res.json({ message: "Logged out successfully" });
});

/**
 * POST /api/partners/verify-token
 * Verify if a JWT token is still valid
 * Useful for checking token validity before making requests
 */
router.post("/verify-token", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ valid: false, error: "No token provided" });
  }
  
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  
  if (!payload) {
    return res.status(401).json({ valid: false, error: "Invalid or expired token" });
  }
  
  // Check if partner still exists and is active
  const [partner] = await db
    .select()
    .from(partnerAccounts)
    .where(eq(partnerAccounts.id, payload.partnerId));
  
  if (!partner || !partner.isActive) {
    return res.status(401).json({ valid: false, error: "Account not found or inactive" });
  }
  
  res.json({ 
    valid: true, 
    partnerId: payload.partnerId,
    role: payload.role,
    subdomain: payload.subdomain,
  });
});

/**
 * GET /api/partner/by-domain/:domain
 * Look up partner by custom domain for white-label routing
 * 
 * This endpoint is used by middleware to route custom domain requests
 * to the appropriate partner's branded experience.
 * 
 * =============================================================================
 * CDN-LEVEL DOMAIN ROUTING
 * =============================================================================
 * To implement production-grade custom domain routing:
 * 
 * 1. Cloudflare Workers:
 *    - Create a Worker that intercepts requests
 *    - Check the Host header against your database
 *    - Proxy to the appropriate partner subdomain or origin
 *    
 *    Example:
 *    ```
 *    addEventListener('fetch', event => {
 *      const host = event.request.headers.get('Host');
 *      // Look up partner by custom domain
 *      // Rewrite request to partner's origin
 *    });
 *    ```
 * 
 * 2. Vercel (vercel.json):
 *    ```
 *    {
 *      "rewrites": [
 *        { "source": "/:path*", "destination": "/api/partner-proxy/:path*" }
 *      ]
 *    }
 *    ```
 * 
 * 3. AWS CloudFront + Lambda@Edge:
 *    - Create a Lambda@Edge function for viewer-request
 *    - Look up partner and modify the request origin
 * 
 * 4. Nginx (self-hosted):
 *    ```
 *    server {
 *      server_name ~^(?<subdomain>.+)\.customdomain\.com$;
 *      location / {
 *        proxy_pass http://localhost:5000/partner/$subdomain;
 *      }
 *    }
 *    ```
 * =============================================================================
 */
router.get("/by-domain/:domain", async (req: Request, res: Response) => {
  const { domain } = req.params;
  
  try {
    // Look up partner by custom domain
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.customDomain, domain));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found for this domain" });
    }
    
    // Only return if domain is verified
    if (!partner.customDomainVerified) {
      return res.status(403).json({ 
        error: "Domain not verified",
        message: "This domain has not been verified yet",
      });
    }
    
    // Return partner data for routing (excluding sensitive fields)
    const { passwordHash, stripeCustomerId, stripeSubscriptionId, ...safePartner } = partner;
    
    res.json({
      partner: safePartner,
      subdomain: partner.subdomain,
      redirectUrl: `/partner/${partner.subdomain}`,
    });
  } catch (error) {
    console.error("Domain lookup error:", error);
    res.status(500).json({ error: "Failed to look up partner" });
  }
});

export default router;
