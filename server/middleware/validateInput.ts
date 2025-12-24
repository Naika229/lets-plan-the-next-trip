/**
 * Input Validation Middleware
 * 
 * Provides input sanitization and validation for all incoming requests.
 * Protects against XSS, SQL injection, and other input-based attacks.
 * 
 * =============================================================================
 * SECURITY FEATURES
 * =============================================================================
 * 
 * - HTML/Script tag stripping
 * - SQL injection pattern detection
 * - Input length limits
 * - Type coercion prevention
 * - Prototype pollution prevention
 * 
 * =============================================================================
 */

import { Request, Response, NextFunction } from "express";
import { securityLog } from "../config/appConfig";

/**
 * Suspicious patterns that may indicate attack attempts
 */
const SUSPICIOUS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, // Script tags
  /javascript:/gi, // JavaScript protocol
  /on\w+\s*=/gi, // Event handlers (onclick, onload, etc.)
  /data:/gi, // Data URIs (potential XSS)
  /vbscript:/gi, // VBScript protocol
  /expression\s*\(/gi, // CSS expressions
];

/**
 * SQL injection patterns
 * Note: Avoid matching common JSON characters like quotes and semicolons
 */
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION|FETCH|DECLARE|TRUNCATE)\b)/gi,
  /(--|\/\*|\*\/)/g, // SQL comments only
  /(\b(OR|AND)\b\s+\d+\s*=\s*\d+)/gi, // OR 1=1 patterns
  /('\s*(OR|AND)\s*'?\s*\d*\s*=)/gi, // ' OR '1'= patterns
];

/**
 * Maximum lengths for different input types
 */
const MAX_LENGTHS = {
  default: 10000,
  email: 254,
  password: 128,
  name: 200,
  description: 5000,
  url: 2048,
  query: 500,
  id: 100,
};

/**
 * Sanitize a string value
 */
function sanitizeString(value: string, fieldName: string = "default"): string {
  if (typeof value !== "string") {
    return String(value);
  }
  
  // Trim whitespace
  let sanitized = value.trim();
  
  // Apply length limit based on field type
  const maxLength = getMaxLength(fieldName);
  if (sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }
  
  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, "");
  
  // Encode HTML entities for display safety
  sanitized = sanitized
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;");
  
  return sanitized;
}

/**
 * Get max length for a field type
 */
function getMaxLength(fieldName: string): number {
  const lowerName = fieldName.toLowerCase();
  
  if (lowerName.includes("email")) return MAX_LENGTHS.email;
  if (lowerName.includes("password")) return MAX_LENGTHS.password;
  if (lowerName.includes("name")) return MAX_LENGTHS.name;
  if (lowerName.includes("description") || lowerName.includes("content")) return MAX_LENGTHS.description;
  if (lowerName.includes("url") || lowerName.includes("link")) return MAX_LENGTHS.url;
  if (lowerName.includes("query") || lowerName.includes("search")) return MAX_LENGTHS.query;
  if (lowerName.includes("id")) return MAX_LENGTHS.id;
  
  return MAX_LENGTHS.default;
}

/**
 * Check for suspicious patterns in input
 */
function containsSuspiciousPattern(value: string): boolean {
  for (const pattern of SUSPICIOUS_PATTERNS) {
    if (pattern.test(value)) {
      return true;
    }
  }
  return false;
}

/**
 * Check for SQL injection patterns
 */
function containsSqlInjection(value: string): boolean {
  for (const pattern of SQL_INJECTION_PATTERNS) {
    if (pattern.test(value)) {
      return true;
    }
  }
  return false;
}

/**
 * Recursively sanitize an object
 */
function sanitizeObject(obj: any, depth: number = 0): any {
  // Prevent deep nesting attacks
  if (depth > 10) {
    return {};
  }
  
  // Prevent prototype pollution
  if (obj === null || obj === undefined) {
    return obj;
  }
  
  if (typeof obj === "string") {
    return sanitizeString(obj);
  }
  
  if (typeof obj === "number" || typeof obj === "boolean") {
    return obj;
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item, depth + 1));
  }
  
  if (typeof obj === "object") {
    const sanitized: any = {};
    
    for (const [key, value] of Object.entries(obj)) {
      // Prevent prototype pollution
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        continue;
      }
      
      // Sanitize the key as well
      const sanitizedKey = sanitizeString(key, "key");
      sanitized[sanitizedKey] = sanitizeObject(value, depth + 1);
    }
    
    return sanitized;
  }
  
  return obj;
}

/**
 * Input validation middleware
 * Sanitizes request body, query params, and URL params
 */
export function validateInput(req: Request, res: Response, next: NextFunction) {
  try {
    // Check for suspicious patterns in raw body
    const rawBody = JSON.stringify(req.body);
    if (rawBody && containsSuspiciousPattern(rawBody)) {
      securityLog(`Suspicious pattern detected in request from ${req.ip}`, {
        path: req.path,
        method: req.method,
      });
      
      // Don't block, but flag the request
      (req as any).suspiciousInput = true;
    }
    
    // Check for SQL injection attempts
    if (rawBody && containsSqlInjection(rawBody)) {
      securityLog(`Potential SQL injection attempt from ${req.ip}`, {
        path: req.path,
        method: req.method,
      });
      
      // For sensitive routes, you might want to block
      // return res.status(400).json({ error: "Invalid input detected" });
    }
    
    // Sanitize request body
    if (req.body && typeof req.body === "object") {
      req.body = sanitizeObject(req.body);
    }
    
    // Sanitize query parameters
    if (req.query && typeof req.query === "object") {
      req.query = sanitizeObject(req.query);
    }
    
    // Sanitize URL parameters
    if (req.params && typeof req.params === "object") {
      req.params = sanitizeObject(req.params);
    }
    
    next();
  } catch (error) {
    securityLog(`Input validation error from ${req.ip}:`, error);
    return res.status(400).json({
      error: "Invalid input",
      message: "Request contains invalid or malformed data",
    });
  }
}

/**
 * Strict validation for sensitive routes (login, payments, etc.)
 */
export function validateInputStrict(req: Request, res: Response, next: NextFunction) {
  try {
    const rawBody = JSON.stringify(req.body);
    
    // Block requests with suspicious patterns on sensitive routes
    if (rawBody && (containsSuspiciousPattern(rawBody) || containsSqlInjection(rawBody))) {
      securityLog(`Blocked suspicious request to sensitive route from ${req.ip}`, {
        path: req.path,
        method: req.method,
      });
      
      return res.status(400).json({
        error: "Invalid input",
        message: "Request contains potentially harmful content",
      });
    }
    
    // Apply standard sanitization
    validateInput(req, res, next);
  } catch (error) {
    return res.status(400).json({
      error: "Validation error",
      message: "Unable to validate request",
    });
  }
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= MAX_LENGTHS.email;
}

/**
 * Validate URL format
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return url.length <= MAX_LENGTHS.url;
  } catch {
    return false;
  }
}

/**
 * Validate subdomain format
 */
export function isValidSubdomain(subdomain: string): boolean {
  const subdomainRegex = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
  return subdomainRegex.test(subdomain) && subdomain.length >= 3 && subdomain.length <= 63;
}

export default validateInput;
