/**
 * JWT Authentication Middleware
 * 
 * Provides secure authentication for partner dashboard routes using JWT tokens.
 * Supports role-based access control (owners, editors, viewers).
 * 
 * Roles:
 * - owner: Full access to all features
 * - editor: Can modify categories + content, no access to sensitive settings
 * - viewer: Read-only access
 */

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { db } from "../db";
import { partnerAccounts, type PartnerAccount, type PartnerRole } from "@shared/schema";
import { eq } from "drizzle-orm";

// JWT secret from environment (uses SESSION_SECRET which is already configured)
if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required for JWT authentication");
}
const JWT_SECRET: string = process.env.SESSION_SECRET;
const JWT_EXPIRES_IN = "7d"; // Token expires in 7 days

// JWT payload structure
export interface JWTPayload {
  partnerId: string;
  role: PartnerRole;
  email: string;
  subdomain: string;
  iat?: number;
  exp?: number;
}

/**
 * Generate a JWT token for a partner
 */
export function generateToken(partner: PartnerAccount): string {
  const payload: Omit<JWTPayload, "iat" | "exp"> = {
    partnerId: partner.id,
    role: (partner.role as PartnerRole) || "owner",
    email: partner.email,
    subdomain: partner.subdomain,
  };
  
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

/**
 * Verify and decode a JWT token
 */
export function verifyToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded as JWTPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Authentication middleware - verifies JWT token
 * Attaches partner info to request for downstream use
 */
export async function authenticateJWT(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No authorization token provided" });
  }
  
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  
  if (!payload) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
  
  try {
    // Fetch fresh partner data from database
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, payload.partnerId));
    
    if (!partner || !partner.isActive) {
      return res.status(401).json({ error: "Partner account not found or inactive" });
    }
    
    // Attach partner info to request (use 'as any' to avoid type conflicts with existing declarations)
    (req as any).partner = partner;
    (req as any).partnerId = partner.id;
    (req as any).role = (partner.role as PartnerRole) || "owner";
    
    next();
  } catch (error) {
    console.error("JWT auth error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
}

/**
 * Role-based authorization middleware factory
 * Creates middleware that checks if user has required role
 * 
 * Permission hierarchy:
 * - owner: Full access (can do everything)
 * - editor: Can modify content (categories, content, some settings)
 * - viewer: Read-only access (analytics, viewing)
 */
const roleHierarchy: Record<PartnerRole, number> = {
  owner: 4,
  admin: 3,
  editor: 2,
  viewer: 1,
};

export function requireRole(...allowedRoles: PartnerRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).role as PartnerRole | undefined;
    
    if (!role) {
      return res.status(401).json({ error: "Not authenticated" });
    }
    
    // Check if user's role is in the allowed roles
    if (allowedRoles.includes(role)) {
      return next();
    }
    
    return res.status(403).json({ 
      error: "Insufficient permissions",
      required: allowedRoles,
      current: role,
    });
  };
}

/**
 * Convenience middleware for common permission checks
 */

// Only owners can access (full admin access)
export const ownerOnly = requireRole("owner");

// Owners and editors can modify content
export const canEdit = requireRole("owner", "editor");

// All authenticated users can view (owner, editor, viewer)
export const canView = requireRole("owner", "editor", "viewer");

/**
 * Check if a user has at least the minimum required role
 */
export function hasMinimumRole(userRole: PartnerRole, minimumRole: PartnerRole): boolean {
  return roleHierarchy[userRole] >= roleHierarchy[minimumRole];
}

/**
 * Ownership verification middleware
 * Ensures the authenticated partner can only access their own data
 * Must be used after authenticateJWT middleware
 * 
 * Checks if req.params.partnerId matches the authenticated partner's ID
 */
export function verifyOwnership(req: Request, res: Response, next: NextFunction) {
  const partnerId = req.params.partnerId;
  const authenticatedPartnerId = (req as any).partnerId;
  
  if (!partnerId || !authenticatedPartnerId) {
    return res.status(400).json({ error: "Missing partner ID" });
  }
  
  if (partnerId !== authenticatedPartnerId) {
    return res.status(403).json({ error: "Access denied - you can only access your own data" });
  }
  
  next();
}
