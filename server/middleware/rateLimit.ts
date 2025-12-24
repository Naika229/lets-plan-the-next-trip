/**
 * Rate Limiting Middleware
 * 
 * Provides configurable rate limiting to protect against abuse and DoS attacks.
 * Uses sliding window algorithm for accurate rate tracking.
 * 
 * =============================================================================
 * RATE LIMITING TIERS
 * =============================================================================
 * 
 * 1. Global Rate Limit: Applied to all requests
 * 2. API Rate Limit: Applied to /api/* routes
 * 3. Auth Rate Limit: Strict limits for login/register
 * 4. Partner Rate Limit: Per-tenant rate limiting
 * 
 * REDIS INTEGRATION (Production):
 * Replace in-memory storage with Redis for distributed rate limiting:
 * 
 * ```typescript
 * import Redis from 'ioredis';
 * const redis = new Redis(process.env.REDIS_URL);
 * 
 * async function checkRateLimit(key: string, limit: number, windowMs: number) {
 *   const multi = redis.multi();
 *   const now = Date.now();
 *   const windowStart = now - windowMs;
 *   
 *   multi.zremrangebyscore(key, 0, windowStart);
 *   multi.zadd(key, now, `${now}`);
 *   multi.zcard(key);
 *   multi.expire(key, Math.ceil(windowMs / 1000));
 *   
 *   const results = await multi.exec();
 *   const count = results[2][1] as number;
 *   return count <= limit;
 * }
 * ```
 * 
 * =============================================================================
 */

import { Request, Response, NextFunction } from "express";
import { appConfig, securityLog } from "../config/appConfig";

// In-memory rate limit storage
interface RateLimitEntry {
  count: number;
  resetTime: number;
  blocked: boolean;
}

const rateLimitStore: Map<string, RateLimitEntry> = new Map();

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  const entries = Array.from(rateLimitStore.entries());
  for (const [key, entry] of entries) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }
}, 60000); // Cleanup every minute

/**
 * Get client identifier for rate limiting
 */
function getClientId(req: Request): string {
  // Use tenant ID if available for per-tenant rate limiting
  const tenantId = (req as any).tenantId;
  if (tenantId) {
    return `tenant:${tenantId}:${req.ip}`;
  }
  
  // Use IP address as fallback
  const forwardedFor = req.headers["x-forwarded-for"];
  const ip = Array.isArray(forwardedFor) 
    ? forwardedFor[0] 
    : forwardedFor?.split(",")[0] || req.ip || "unknown";
  
  return `ip:${ip}`;
}

/**
 * Check rate limit for a key
 */
function checkLimit(key: string, maxRequests: number, windowMs: number): { 
  allowed: boolean; 
  remaining: number; 
  resetTime: number;
} {
  const now = Date.now();
  const entry = rateLimitStore.get(key);
  
  // No existing entry - create new one
  if (!entry || entry.resetTime < now) {
    rateLimitStore.set(key, {
      count: 1,
      resetTime: now + windowMs,
      blocked: false,
    });
    return { allowed: true, remaining: maxRequests - 1, resetTime: now + windowMs };
  }
  
  // Entry exists and window is still active
  entry.count++;
  
  if (entry.count > maxRequests) {
    entry.blocked = true;
    return { allowed: false, remaining: 0, resetTime: entry.resetTime };
  }
  
  return { 
    allowed: true, 
    remaining: maxRequests - entry.count, 
    resetTime: entry.resetTime 
  };
}

/**
 * Create rate limit middleware with custom options
 */
export function createRateLimiter(options: {
  windowMs?: number;
  maxRequests?: number;
  message?: string;
  keyPrefix?: string;
  skipFailedRequests?: boolean;
  enabled?: boolean;
}) {
  const {
    windowMs = appConfig.security.rateLimit.windowMs,
    maxRequests = appConfig.security.rateLimit.maxRequests,
    message = "Too many requests, please try again later",
    keyPrefix = "global",
    skipFailedRequests = false,
    enabled = appConfig.security.rateLimit.enabled,
  } = options;
  
  return (req: Request, res: Response, next: NextFunction) => {
    // Skip rate limiting if disabled
    if (!enabled) {
      return next();
    }
    
    const clientId = getClientId(req);
    const key = `${keyPrefix}:${clientId}`;
    
    const result = checkLimit(key, maxRequests, windowMs);
    
    // Set rate limit headers
    res.setHeader("X-RateLimit-Limit", maxRequests);
    res.setHeader("X-RateLimit-Remaining", result.remaining);
    res.setHeader("X-RateLimit-Reset", Math.ceil(result.resetTime / 1000));
    
    if (!result.allowed) {
      securityLog(`Rate limit exceeded for ${clientId}`, {
        path: req.path,
        method: req.method,
        limit: maxRequests,
        window: windowMs,
      });
      
      res.setHeader("Retry-After", Math.ceil((result.resetTime - Date.now()) / 1000));
      
      return res.status(429).json({
        error: "Rate limit exceeded",
        message,
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000),
      });
    }
    
    next();
  };
}

/**
 * Global rate limiter - applied to all requests
 */
export const globalRateLimit = createRateLimiter({
  keyPrefix: "global",
  maxRequests: appConfig.security.rateLimit.maxRequests,
  windowMs: appConfig.security.rateLimit.windowMs,
});

/**
 * API rate limiter - stricter limits for API routes
 */
export const apiRateLimit = createRateLimiter({
  keyPrefix: "api",
  maxRequests: appConfig.security.rateLimit.maxApiRequests,
  windowMs: appConfig.security.rateLimit.windowMs,
  message: "API rate limit exceeded, please slow down your requests",
});

/**
 * Auth rate limiter - very strict for login/register
 */
export const authRateLimit = createRateLimiter({
  keyPrefix: "auth",
  maxRequests: appConfig.security.rateLimit.maxAuthRequests,
  windowMs: 15 * 60 * 1000, // 15 minutes
  message: "Too many authentication attempts, please try again in 15 minutes",
});

/**
 * Public/shared content rate limiter - unlimited for shared links
 * Used for invite links, shared trips, and public viewing
 */
export const publicRateLimit = createRateLimiter({
  keyPrefix: "public",
  maxRequests: 999999, // Effectively unlimited for shared content
  windowMs: 15 * 60 * 1000, // 15 minutes
  enabled: false, // Disabled for public/shared content
  message: "Too many requests, please try again later",
});

/**
 * Partner-specific rate limiter
 * Applies different limits based on subscription tier
 */
export function partnerRateLimit(req: Request, res: Response, next: NextFunction) {
  if (!appConfig.security.rateLimit.enabled) {
    return next();
  }
  
  const tenantId = (req as any).tenantId;
  if (!tenantId) {
    return apiRateLimit(req, res, next);
  }
  
  // In production, fetch partner subscription tier and apply appropriate limits
  // For now, use a generous limit for partners
  const partnerLimiter = createRateLimiter({
    keyPrefix: `partner:${tenantId}`,
    maxRequests: 500, // Higher limit for partners
    windowMs: 15 * 60 * 1000,
  });
  
  return partnerLimiter(req, res, next);
}

/**
 * Get rate limit stats for monitoring
 */
export function getRateLimitStats(): {
  totalEntries: number;
  blockedEntries: number;
} {
  let blockedCount = 0;
  
  const values = Array.from(rateLimitStore.values());
  for (const entry of values) {
    if (entry.blocked) {
      blockedCount++;
    }
  }
  
  return {
    totalEntries: rateLimitStore.size,
    blockedEntries: blockedCount,
  };
}

/**
 * Clear rate limit for a specific key (admin use)
 */
export function clearRateLimit(clientId: string): boolean {
  const keysToDelete: string[] = [];
  
  const keys = Array.from(rateLimitStore.keys());
  for (const key of keys) {
    if (key.includes(clientId)) {
      keysToDelete.push(key);
    }
  }
  
  for (const key of keysToDelete) {
    rateLimitStore.delete(key);
  }
  
  return keysToDelete.length > 0;
}

export default {
  globalRateLimit,
  apiRateLimit,
  authRateLimit,
  publicRateLimit,
  partnerRateLimit,
  createRateLimiter,
  getRateLimitStats,
  clearRateLimit,
};
