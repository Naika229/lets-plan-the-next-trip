/**
 * Error Handling Middleware
 * 
 * Provides consistent error handling across the application.
 * Includes error logging, formatting, and appropriate status codes.
 * 
 * =============================================================================
 * ERROR TYPES
 * =============================================================================
 * 
 * - ValidationError: 400 Bad Request
 * - AuthenticationError: 401 Unauthorized
 * - ForbiddenError: 403 Forbidden
 * - NotFoundError: 404 Not Found
 * - RateLimitError: 429 Too Many Requests
 * - InternalError: 500 Internal Server Error
 * 
 * =============================================================================
 */

import { Request, Response, NextFunction } from "express";
import { appConfig, debugLog, securityLog } from "../config/appConfig";

/**
 * Custom application error class
 */
export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;
  code?: string;
  
  constructor(message: string, statusCode: number = 500, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.code = code;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Specific error types
 */
export class ValidationError extends AppError {
  fields?: Record<string, string>;
  
  constructor(message: string, fields?: Record<string, string>) {
    super(message, 400, "VALIDATION_ERROR");
    this.fields = fields;
  }
}

export class AuthenticationError extends AppError {
  constructor(message: string = "Authentication required") {
    super(message, 401, "AUTHENTICATION_ERROR");
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = "Access denied") {
    super(message, 403, "FORBIDDEN_ERROR");
  }
}

export class NotFoundError extends AppError {
  resource?: string;
  
  constructor(message: string = "Resource not found", resource?: string) {
    super(message, 404, "NOT_FOUND_ERROR");
    this.resource = resource;
  }
}

export class RateLimitError extends AppError {
  retryAfter?: number;
  
  constructor(message: string = "Rate limit exceeded", retryAfter?: number) {
    super(message, 429, "RATE_LIMIT_ERROR");
    this.retryAfter = retryAfter;
  }
}

export class ConflictError extends AppError {
  constructor(message: string = "Resource already exists") {
    super(message, 409, "CONFLICT_ERROR");
  }
}

/**
 * Format error for response
 */
function formatError(err: Error | AppError, includeStack: boolean = false) {
  const isAppError = err instanceof AppError;
  
  const response: any = {
    error: isAppError ? err.code || "ERROR" : "INTERNAL_ERROR",
    message: err.message || "An unexpected error occurred",
  };
  
  // Add validation fields if present
  if (err instanceof ValidationError && err.fields) {
    response.fields = err.fields;
  }
  
  // Add retry-after for rate limit errors
  if (err instanceof RateLimitError && err.retryAfter) {
    response.retryAfter = err.retryAfter;
  }
  
  // Add resource info for not found errors
  if (err instanceof NotFoundError && err.resource) {
    response.resource = err.resource;
  }
  
  // Include stack trace in development
  if (includeStack && err.stack) {
    response.stack = err.stack.split("\n");
  }
  
  return response;
}

/**
 * Log error with appropriate level
 */
function logError(err: Error | AppError, req: Request) {
  const isAppError = err instanceof AppError;
  const statusCode = isAppError ? (err as AppError).statusCode : 500;
  
  const logData = {
    message: err.message,
    statusCode,
    path: req.path,
    method: req.method,
    ip: req.ip,
    tenantId: (req as any).tenantId,
    userId: (req as any).userId,
  };
  
  // Log based on severity
  if (statusCode >= 500) {
    console.error("[ERROR]", logData, err.stack);
  } else if (statusCode === 401 || statusCode === 403) {
    securityLog("Auth error", logData);
  } else if (appConfig.logging.debug) {
    debugLog("Request error", logData);
  }
}

/**
 * Main error handling middleware
 */
export function errorHandler(
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log the error
  logError(err, req);
  
  // Determine status code
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  
  // Format response
  const includeStack = appConfig.logging.debug && !appConfig.launchMode;
  const response = formatError(err, includeStack);
  
  // Send response
  res.status(statusCode).json(response);
}

/**
 * 404 handler for unmatched API routes only
 * Note: This should only catch /api/* routes - frontend routes are handled by Vite
 */
export function notFoundHandler(req: Request, res: Response, next: NextFunction) {
  // Only handle API routes - let frontend routes pass through to Vite
  if (req.path.startsWith("/api/")) {
    const err = new NotFoundError(`Route ${req.method} ${req.path} not found`);
    return next(err);
  }
  // For non-API routes, let Vite handle them
  next();
}

/**
 * Async handler wrapper to catch async errors
 */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Create a validation error from field errors
 */
export function createValidationError(fields: Record<string, string>): ValidationError {
  const firstError = Object.values(fields)[0] || "Validation failed";
  return new ValidationError(firstError, fields);
}

/**
 * Assert condition or throw error
 */
export function assertOrThrow(
  condition: boolean,
  ErrorClass: new (message: string) => AppError,
  message: string
) {
  if (!condition) {
    throw new ErrorClass(message);
  }
}

export default {
  AppError,
  ValidationError,
  AuthenticationError,
  ForbiddenError,
  NotFoundError,
  RateLimitError,
  ConflictError,
  errorHandler,
  notFoundHandler,
  asyncHandler,
  createValidationError,
  assertOrThrow,
};
