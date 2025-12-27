/**
 * Tenant Resolver Middleware
 * 
 * Determines the current tenant/partner from multiple sources:
 * 1. JWT token (for authenticated dashboard/admin routes)
 * 2. Hostname (for public partner pages via subdomains or custom domains)
 * 3. Route params (:partnerId) as a fallback
 * 
 * Sets req.tenantId and req.partnerId consistently across all routes.
 * 
 * =============================================================================
 * MULTI-TENANT ARCHITECTURE
 * =============================================================================
 * 
 * This middleware is the core of our multi-tenant system. It ensures that:
 * - Every request is associated with a specific tenant (partner)
 * - Data isolation is enforced at the middleware level
 * - All downstream services receive consistent tenant context
 * 
 * SCALING CONSIDERATIONS:
 * - This middleware is stateless - no in-memory tenant state
 * - Partner lookups can be cached (see cacheService)
 * - Custom domain mappings should be cached for performance
 * - JWT validation is stateless and horizontally scalable
 * 
 * FUTURE ENHANCEMENTS:
 * - Redis-based domain cache for distributed deployments
 * - Tenant rate limiting per request
 * - Tenant-specific feature flags
 * - Multi-region tenant routing
 * 
 * =============================================================================
 */

import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getPartnerById, getPartnerBySubdomain, getPartnerByCustomDomain } from "../services/partnerService";
import { getCachedValue, setCachedValue } from "../services/cacheService";

// Extend Express Request type to include tenant info
declare global {
  namespace Express {
    interface Request {
      tenantId?: string;
      partnerId?: string;
      partnerData?: any;
      tenantSource?: "jwt" | "hostname" | "subdomain" | "custom_domain" | "route_param" | "query";
    }
  }
}

// SECURITY: JWT_SECRET must be set via environment variable
// Never use a fallback in production - fail loudly if not configured
const JWT_SECRET = process.env.SESSION_SECRET;
if (!JWT_SECRET) {
  console.warn("[SECURITY WARNING] SESSION_SECRET not set. JWT validation will fail.");
}

// Known platform domains (not partner subdomains)
const PLATFORM_DOMAINS = [
  "localhost",
  "127.0.0.1",
  "replit.dev",
  "repl.co",
  "planthenexttrip.com",
  "www.planthenexttrip.com",
];

/**
 * Extract subdomain from hostname
 * e.g., "oterovillage.planthenexttrip.com" -> "oterovillage"
 */
function extractSubdomain(hostname: string): string | null {
  // Remove port if present
  const host = hostname.split(":")[0];
  
  // Check if it's a known platform domain
  for (const platformDomain of PLATFORM_DOMAINS) {
    if (host === platformDomain || host.endsWith(`.${platformDomain}`)) {
      // Extract subdomain from platform domain
      const parts = host.split(".");
      if (parts.length > 2 && !parts[0].match(/^(www|api|admin)$/)) {
        return parts[0];
      }
      return null;
    }
  }
  
  // For custom domains, return null (handled separately)
  return null;
}

/**
 * Check if hostname is a custom domain (not a platform subdomain)
 */
function isCustomDomain(hostname: string): boolean {
  const host = normalizeHostname(hostname);
  
  for (const platformDomain of PLATFORM_DOMAINS) {
    if (host === platformDomain || host.endsWith(`.${platformDomain}`)) {
      return false;
    }
  }
  
  return true;
}

// Move normalizeHostname before isCustomDomain uses it
function normalizeHostname(hostname: string): string {
  return hostname.split(":")[0].toLowerCase().trim();
}

/**
 * Validate host header against known patterns
 * Prevents host header injection attacks
 */
function isValidHostHeader(hostname: string): boolean {
  const normalized = normalizeHostname(hostname);
  
  // Reject empty or suspicious hostnames
  if (!normalized || normalized.length > 253) {
    return false;
  }
  
  // Only allow valid hostname characters
  const validHostPattern = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/;
  if (!validHostPattern.test(normalized)) {
    return false;
  }
  
  // Check if it's a platform domain or registered custom domain
  for (const platformDomain of PLATFORM_DOMAINS) {
    if (normalized === platformDomain || normalized.endsWith(`.${platformDomain}`)) {
      return true;
    }
  }
  
  // For custom domains, we validate during lookup
  return true;
}

/**
 * Resolve tenant from JWT token
 */
async function resolveFromJWT(req: Request): Promise<string | null> {
  if (!JWT_SECRET) {
    return null; // Cannot validate without secret
  }
  
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  
  const token = authHeader.split(" ")[1];
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    if (decoded.partnerId) {
      return decoded.partnerId;
    }
  } catch (error) {
    // Invalid token, continue to other methods
  }
  
  return null;
}

/**
 * Resolve tenant from hostname (subdomain or custom domain)
 */
async function resolveFromHostname(req: Request): Promise<{ partnerId: string | null; source: "subdomain" | "custom_domain" | null }> {
  const hostname = req.hostname || req.headers.host || "";
  
  // SECURITY: Validate host header before processing
  if (!isValidHostHeader(hostname)) {
    console.warn(`[SECURITY] Invalid host header rejected: ${hostname}`);
    return { partnerId: null, source: null };
  }
  
  // Try subdomain first
  const subdomain = extractSubdomain(hostname);
  if (subdomain) {
    // Check cache first
    const cacheKey = `subdomain:${subdomain}`;
    const cached = getCachedValue(cacheKey);
    if (cached) {
      return { partnerId: cached, source: "subdomain" };
    }
    
    // Look up partner by subdomain
    const partner = await getPartnerBySubdomain(subdomain);
    if (partner) {
      setCachedValue(cacheKey, partner.id, 300); // Cache for 5 minutes
      return { partnerId: partner.id, source: "subdomain" };
    }
  }
  
  // Try custom domain
  if (isCustomDomain(hostname)) {
    const host = hostname.split(":")[0];
    
    // Check cache first
    const cacheKey = `domain:${host}`;
    const cached = getCachedValue(cacheKey);
    if (cached) {
      return { partnerId: cached, source: "custom_domain" };
    }
    
    // Look up partner by custom domain
    const partner = await getPartnerByCustomDomain(host);
    if (partner) {
      setCachedValue(cacheKey, partner.id, 300); // Cache for 5 minutes
      return { partnerId: partner.id, source: "custom_domain" };
    }
  }
  
  return { partnerId: null, source: null };
}

/**
 * Main Tenant Resolver Middleware
 * 
 * Resolution order:
 * 1. JWT token (highest priority for authenticated routes)
 * 2. Hostname (subdomain or custom domain)
 * 3. Route params (:partnerId)
 * 4. Query params (?partnerId=xxx)
 */
export async function tenantResolver(req: Request, res: Response, next: NextFunction) {
  try {
    let tenantId: string | null = null;
    let tenantSource: Request["tenantSource"] = undefined;
    
    // 1. Try JWT token first (for authenticated dashboard routes)
    tenantId = await resolveFromJWT(req);
    if (tenantId) {
      tenantSource = "jwt";
    }
    
    // 2. Try hostname resolution (subdomain or custom domain)
    if (!tenantId) {
      const hostnameResult = await resolveFromHostname(req);
      if (hostnameResult.partnerId) {
        tenantId = hostnameResult.partnerId;
        tenantSource = hostnameResult.source || undefined;
      }
    }
    
    // 3. Try route params
    if (!tenantId && req.params.partnerId) {
      tenantId = req.params.partnerId;
      tenantSource = "route_param";
    }
    
    // 4. Try query params (fallback for development/testing)
    if (!tenantId && req.query.partnerId) {
      tenantId = req.query.partnerId as string;
      tenantSource = "query";
    }
    
    // Set tenant context on request
    if (tenantId) {
      req.tenantId = tenantId;
      req.partnerId = tenantId;
      req.tenantSource = tenantSource;
      
      // Optionally load partner data (can be disabled for performance)
      // const partnerData = await getPartnerById(tenantId);
      // req.partnerData = partnerData;
    }
    
    next();
  } catch (error) {
    console.error("Tenant resolver error:", error);
    // Don't continue on error - fail safely
    return res.status(500).json({
      error: "Tenant resolution failed",
      message: "Unable to determine tenant context",
    });
  }
}

/**
 * Require Tenant Middleware
 * 
 * Use this on routes that require a valid tenant context.
 * Returns 401 if no tenant is resolved.
 */
export function requireTenant(req: Request, res: Response, next: NextFunction) {
  if (!req.tenantId) {
    return res.status(401).json({
      error: "Tenant context required",
      message: "Could not determine partner from request",
    });
  }
  next();
}

/**
 * Require Specific Tenant Role
 * 
 * Validates that the authenticated user has access to the requested tenant.
 * Use for routes where tenantId in URL must match authenticated partner.
 */
export function requireTenantMatch(req: Request, res: Response, next: NextFunction) {
  const routePartnerId = req.params.partnerId;
  
  if (routePartnerId && req.tenantId !== routePartnerId) {
    return res.status(403).json({
      error: "Access denied",
      message: "You do not have access to this partner's data",
    });
  }
  
  next();
}

/**
 * Tenant Context Helper
 * 
 * Get the current tenant ID from request, with fallback.
 * Use in route handlers when you need the tenant ID.
 */
export function getTenantId(req: Request): string | null {
  return req.tenantId || req.partnerId || null;
}

/**
 * Tenant Scoping Helper for Storage Operations
 * 
 * Validates that a resource's partnerId matches the request's tenant context.
 * Use this when reading/updating resources to enforce tenant isolation.
 * 
 * @param req - Express request with tenant context
 * @param resourcePartnerId - The partnerId of the resource being accessed
 * @returns true if access is allowed, false if denied
 */
export function validateTenantAccess(req: Request, resourcePartnerId: string | null | undefined): boolean {
  // If no tenant context required (platform-wide access), allow
  if (!req.tenantId) {
    return true;
  }
  
  // If resource has no partnerId (platform-wide resource), allow
  if (!resourcePartnerId) {
    return true;
  }
  
  // Strict tenant match required
  return req.tenantId === resourcePartnerId;
}

/**
 * Build Tenant-Scoped Query Filter
 * 
 * Returns a partnerId filter object for use in storage queries.
 * Ensures all queries are scoped to the current tenant.
 * 
 * @param req - Express request with tenant context
 * @returns Object with partnerId filter, or empty object if no tenant context
 */
export function getTenantFilter(req: Request): { partnerId?: string } {
  if (req.tenantId) {
    return { partnerId: req.tenantId };
  }
  return {};
}

/**
 * Enforce Tenant Scoping on Resource
 * 
 * Middleware that validates a resource's partnerId against request tenant.
 * Use as middleware after loading a resource to check access.
 */
export function enforceTenantScope(getResourcePartnerId: (req: Request) => string | null | undefined) {
  return (req: Request, res: Response, next: NextFunction) => {
    const resourcePartnerId = getResourcePartnerId(req);
    
    if (!validateTenantAccess(req, resourcePartnerId)) {
      return res.status(403).json({
        error: "Access denied",
        message: "This resource belongs to a different partner",
      });
    }
    
    next();
  };
}

export default tenantResolver;
