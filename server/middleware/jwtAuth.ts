/**
 * JWT Authentication Middleware
 * 
 * Provides JWT token validation with scope-based access control.
 * Distinguishes between admin, partner, and user scopes.
 * 
 * =============================================================================
 * TOKEN SCOPES
 * =============================================================================
 * 
 * - admin: Full platform access (admin panel, metrics, all partners)
 * - partner: Partner dashboard access (own data only)
 * - user: End-user access (limited public features)
 * - guest: No authentication (public routes only)
 * 
 * =============================================================================
 */

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { appConfig, securityLog } from "../config/appConfig";
import { AuthenticationError, ForbiddenError } from "./errorHandler";

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      userEmail?: string;
      userRole?: "admin" | "partner" | "user" | "guest";
      tokenScope?: string[];
      tokenExp?: number;
    }
  }
}

/**
 * Token payload interface
 */
export interface TokenPayload {
  sub?: string; // Subject (user/partner ID)
  userId?: string;
  partnerId?: string;
  email?: string;
  role?: "admin" | "partner" | "user";
  scope?: string[];
  iat?: number;
  exp?: number;
}

/**
 * Verify JWT token
 */
function verifyToken(token: string): TokenPayload {
  const secret = appConfig.security.jwt.secret;
  
  if (!secret) {
    securityLog("JWT secret not configured");
    throw new AuthenticationError("Authentication service unavailable");
  }
  
  try {
    const decoded = jwt.verify(token, secret) as TokenPayload;
    return decoded;
  } catch (error: any) {
    if (error.name === "TokenExpiredError") {
      throw new AuthenticationError("Token has expired");
    }
    if (error.name === "JsonWebTokenError") {
      throw new AuthenticationError("Invalid token");
    }
    throw new AuthenticationError("Token verification failed");
  }
}

/**
 * Extract token from request
 */
function extractToken(req: Request): string | null {
  // Check Authorization header
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  
  // Check cookie (for web clients)
  const cookieToken = (req.cookies as any)?.token;
  if (cookieToken) {
    return cookieToken;
  }
  
  // Check query param (for special cases like WebSocket auth)
  const queryToken = req.query.token as string;
  if (queryToken) {
    return queryToken;
  }
  
  return null;
}

/**
 * Authenticate JWT token middleware
 * Attaches user info to request but doesn't require it
 */
export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);
  
  if (!token) {
    req.userRole = "guest";
    return next();
  }
  
  try {
    const payload = verifyToken(token);
    
    // Attach user info to request
    req.userId = payload.sub || payload.userId || payload.partnerId;
    req.userEmail = payload.email;
    req.userRole = payload.role || "user";
    req.tokenScope = payload.scope || [];
    req.tokenExp = payload.exp;
    
    // Also set tenant info if this is a partner token
    if (payload.partnerId) {
      (req as any).tenantId = payload.partnerId;
      (req as any).partnerId = payload.partnerId;
    }
    
    next();
  } catch (error) {
    // Token is invalid but we allow guest access
    req.userRole = "guest";
    next();
  }
}

/**
 * Require authentication middleware
 * Returns 401 if no valid token
 */
export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);
  
  if (!token) {
    securityLog(`Unauthenticated access attempt to ${req.path}`, { ip: req.ip });
    return res.status(401).json({
      error: "AUTHENTICATION_REQUIRED",
      message: "Please log in to access this resource",
    });
  }
  
  try {
    const payload = verifyToken(token);
    
    req.userId = payload.sub || payload.userId || payload.partnerId;
    req.userEmail = payload.email;
    req.userRole = payload.role || "user";
    req.tokenScope = payload.scope || [];
    req.tokenExp = payload.exp;
    
    if (payload.partnerId) {
      (req as any).tenantId = payload.partnerId;
      (req as any).partnerId = payload.partnerId;
    }
    
    next();
  } catch (error: any) {
    return res.status(401).json({
      error: "AUTHENTICATION_FAILED",
      message: error.message || "Invalid token",
    });
  }
}

/**
 * Require admin role middleware
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.userRole !== "admin") {
      securityLog(`Non-admin access attempt to ${req.path}`, {
        userId: req.userId,
        role: req.userRole,
        ip: req.ip,
      });
      return res.status(403).json({
        error: "ADMIN_REQUIRED",
        message: "This resource requires admin access",
      });
    }
    next();
  });
}

/**
 * Require partner role middleware
 */
export function requirePartner(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.userRole !== "partner" && req.userRole !== "admin") {
      return res.status(403).json({
        error: "PARTNER_REQUIRED",
        message: "This resource requires partner access",
      });
    }
    next();
  });
}

/**
 * Require specific scope middleware
 */
export function requireScope(scope: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    requireAuth(req, res, () => {
      // Admins have all scopes
      if (req.userRole === "admin") {
        return next();
      }
      
      if (!req.tokenScope?.includes(scope)) {
        return res.status(403).json({
          error: "INSUFFICIENT_SCOPE",
          message: `This action requires the '${scope}' permission`,
        });
      }
      
      next();
    });
  };
}

/**
 * Require tenant match middleware
 * Ensures the authenticated user can only access their own tenant data
 */
export function requireTenantMatch(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    // Admins can access any tenant
    if (req.userRole === "admin") {
      return next();
    }
    
    const requestedTenantId = req.params.partnerId || req.params.tenantId || (req as any).tenantId;
    const userTenantId = (req as any).partnerId || req.userId;
    
    if (requestedTenantId && requestedTenantId !== userTenantId) {
      securityLog(`Cross-tenant access attempt`, {
        userId: req.userId,
        userTenant: userTenantId,
        requestedTenant: requestedTenantId,
        ip: req.ip,
      });
      return res.status(403).json({
        error: "ACCESS_DENIED",
        message: "You do not have access to this partner's data",
      });
    }
    
    next();
  });
}

/**
 * Generate JWT token
 */
export function generateToken(
  payload: Omit<TokenPayload, "iat" | "exp">,
  options: { expiresIn?: string } = {}
): string {
  const secret = appConfig.security.jwt.secret;
  
  if (!secret) {
    throw new Error("JWT secret not configured");
  }
  
  let expiresIn = options.expiresIn || appConfig.security.jwt.expiresIn;
  
  // Use role-specific expiration if not specified
  if (!options.expiresIn && payload.role) {
    if (payload.role === "admin") {
      expiresIn = appConfig.security.jwt.adminExpiresIn;
    } else if (payload.role === "partner") {
      expiresIn = appConfig.security.jwt.partnerExpiresIn;
    }
  }
  
  return jwt.sign(payload, secret, { expiresIn } as jwt.SignOptions);
}

/**
 * Refresh token if close to expiration
 */
export function refreshTokenIfNeeded(req: Request): string | null {
  if (!req.tokenExp || !req.userId) {
    return null;
  }
  
  const now = Math.floor(Date.now() / 1000);
  const timeToExpiry = req.tokenExp - now;
  
  // Refresh if less than 1 hour until expiry
  if (timeToExpiry < 3600) {
    return generateToken({
      sub: req.userId,
      email: req.userEmail,
      role: req.userRole === "guest" ? undefined : req.userRole,
      scope: req.tokenScope,
      partnerId: (req as any).partnerId,
    });
  }
  
  return null;
}

export default {
  authenticateToken,
  requireAuth,
  requireAdmin,
  requirePartner,
  requireScope,
  requireTenantMatch,
  generateToken,
  refreshTokenIfNeeded,
};
