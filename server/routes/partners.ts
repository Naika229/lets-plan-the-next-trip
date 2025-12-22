/**
 * Partner Authentication Routes
 * 
 * Handles partner registration, login, and session management.
 * These routes are separate from end-user auth and are specifically
 * for partner businesses who have their own branded subdomain.
 * 
 * Endpoints:
 * - POST /api/partners/register - Create new partner account
 * - POST /api/partners/login - Authenticate partner
 * - GET /api/partners/me - Get current authenticated partner
 * - POST /api/partners/logout - End session
 */

import { Router, Request, Response, NextFunction } from "express";
import { randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { 
  partnerAccounts, 
  partnerSessions,
  partnerRegisterSchema,
  partnerLoginSchema,
  type PartnerAccount 
} from "@shared/schema";
import { eq, and } from "drizzle-orm";

const router = Router();

// Secure password hashing with bcrypt (10 salt rounds)
const SALT_ROUNDS = 10;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

// Middleware to authenticate partner from session token
export async function authenticatePartner(
  req: Request, 
  res: Response, 
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No authorization token provided" });
  }
  
  const token = authHeader.slice(7);
  
  try {
    const [session] = await db
      .select()
      .from(partnerSessions)
      .where(eq(partnerSessions.token, token));
    
    if (!session || session.expiresAt < new Date()) {
      return res.status(401).json({ error: "Invalid or expired session" });
    }
    
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, session.partnerId));
    
    if (!partner || !partner.isActive) {
      return res.status(401).json({ error: "Partner account not found or inactive" });
    }
    
    // Attach partner to request for downstream use
    (req as any).partner = partner;
    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
}

/**
 * POST /api/partners/register
 * Create a new partner account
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
      branding: {},
      isActive: true,
    }).returning();
    
    // Create session token
    const token = generateSessionToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    
    await db.insert(partnerSessions).values({
      partnerId: partner.id,
      token,
      expiresAt,
    });
    
    // Return partner data (excluding password hash) and token
    const { passwordHash, ...safePartner } = partner;
    
    res.status(201).json({
      partner: safePartner,
      token,
      expiresAt,
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Failed to register partner" });
  }
});

/**
 * POST /api/partners/login
 * Authenticate partner and create session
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
    
    // Create session token
    const token = generateSessionToken();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days
    
    await db.insert(partnerSessions).values({
      partnerId: partner.id,
      token,
      expiresAt,
    });
    
    // Update last login
    await db.update(partnerAccounts)
      .set({ lastLoginAt: new Date() })
      .where(eq(partnerAccounts.id, partner.id));
    
    // Return partner data (excluding password hash) and token
    const { passwordHash, ...safePartner } = partner;
    
    res.json({
      partner: safePartner,
      token,
      expiresAt,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Failed to login" });
  }
});

/**
 * GET /api/partners/me
 * Get current authenticated partner info
 */
router.get("/me", authenticatePartner, async (req: Request, res: Response) => {
  const partner = (req as any).partner as PartnerAccount;
  const { passwordHash, ...safePartner } = partner;
  res.json({ partner: safePartner });
});

/**
 * POST /api/partners/logout
 * End current session
 */
router.post("/logout", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(200).json({ message: "Logged out" });
  }
  
  const token = authHeader.slice(7);
  
  try {
    await db.delete(partnerSessions).where(eq(partnerSessions.token, token));
    res.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Failed to logout" });
  }
});

export default router;
