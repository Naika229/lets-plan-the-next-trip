/**
 * File Upload Safety Middleware
 * 
 * Provides secure file upload handling with MIME type validation,
 * size limits, and malicious content detection.
 * 
 * =============================================================================
 * SECURITY FEATURES
 * =============================================================================
 * 
 * - MIME type validation (magic bytes, not just extension)
 * - File size limits per type
 * - Filename sanitization
 * - Path traversal prevention
 * - Malicious content scanning
 * 
 * =============================================================================
 */

import { Request, Response, NextFunction } from "express";
import { appConfig, securityLog } from "../config/appConfig";

/**
 * Magic bytes for common file types
 * Used to validate actual file content, not just extensions
 */
const MAGIC_BYTES: Record<string, number[][]> = {
  "image/jpeg": [[0xFF, 0xD8, 0xFF]],
  "image/png": [[0x89, 0x50, 0x4E, 0x47]],
  "image/gif": [[0x47, 0x49, 0x46, 0x38]],
  "image/webp": [[0x52, 0x49, 0x46, 0x46]], // RIFF header
  "application/pdf": [[0x25, 0x50, 0x44, 0x46]], // %PDF
};

/**
 * File type configurations with size limits
 */
const FILE_TYPE_CONFIG: Record<string, { maxSize: number; extensions: string[] }> = {
  "image/jpeg": { maxSize: 10 * 1024 * 1024, extensions: [".jpg", ".jpeg"] },
  "image/png": { maxSize: 10 * 1024 * 1024, extensions: [".png"] },
  "image/gif": { maxSize: 5 * 1024 * 1024, extensions: [".gif"] },
  "image/webp": { maxSize: 10 * 1024 * 1024, extensions: [".webp"] },
  "image/svg+xml": { maxSize: 1 * 1024 * 1024, extensions: [".svg"] },
  "application/pdf": { maxSize: 20 * 1024 * 1024, extensions: [".pdf"] },
};

/**
 * Dangerous patterns that should not appear in SVG files
 */
const SVG_DANGEROUS_PATTERNS = [
  /<script/i,
  /javascript:/i,
  /on\w+=/i,
  /<iframe/i,
  /<embed/i,
  /<object/i,
  /data:/i,
  /xlink:href.*javascript/i,
];

/**
 * Validate file magic bytes
 */
function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  const signatures = MAGIC_BYTES[mimeType];
  if (!signatures) {
    // No magic bytes defined for this type
    return true;
  }
  
  for (const signature of signatures) {
    let matches = true;
    for (let i = 0; i < signature.length; i++) {
      if (buffer[i] !== signature[i]) {
        matches = false;
        break;
      }
    }
    if (matches) return true;
  }
  
  return false;
}

/**
 * Sanitize filename to prevent path traversal
 */
export function sanitizeFilename(filename: string): string {
  // Remove path components
  const basename = filename.split(/[/\\]/).pop() || filename;
  
  // Remove special characters
  let sanitized = basename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, ".") // Remove multiple dots
    .replace(/^[._-]+/, "") // Remove leading special chars
    .toLowerCase();
  
  // Ensure reasonable length
  if (sanitized.length > 200) {
    const ext = sanitized.slice(sanitized.lastIndexOf("."));
    sanitized = sanitized.slice(0, 200 - ext.length) + ext;
  }
  
  // Ensure it has a name
  if (!sanitized || sanitized === "") {
    sanitized = `file_${Date.now()}`;
  }
  
  return sanitized;
}

/**
 * Get file extension from filename
 */
function getExtension(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  if (lastDot === -1) return "";
  return filename.slice(lastDot).toLowerCase();
}

/**
 * Validate SVG content for malicious patterns
 */
function validateSvgContent(content: string): { valid: boolean; reason?: string } {
  for (const pattern of SVG_DANGEROUS_PATTERNS) {
    if (pattern.test(content)) {
      return { valid: false, reason: "SVG contains potentially dangerous content" };
    }
  }
  return { valid: true };
}

/**
 * File upload validation result
 */
export interface FileValidationResult {
  valid: boolean;
  error?: string;
  sanitizedFilename?: string;
  mimeType?: string;
}

/**
 * Validate a file upload
 */
export function validateFileUpload(
  file: {
    originalname: string;
    mimetype: string;
    size: number;
    buffer?: Buffer;
  },
  options: {
    allowedMimeTypes?: string[];
    maxFileSize?: number;
    validateMagicBytes?: boolean;
  } = {}
): FileValidationResult {
  const {
    allowedMimeTypes = appConfig.security.upload.allowedMimeTypes,
    maxFileSize = appConfig.security.upload.maxFileSize,
    validateMagicBytes: shouldValidateMagic = true,
  } = options;
  
  // Check MIME type
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return {
      valid: false,
      error: `File type ${file.mimetype} is not allowed`,
    };
  }
  
  // Check file extension matches MIME type
  const extension = getExtension(file.originalname);
  const typeConfig = FILE_TYPE_CONFIG[file.mimetype];
  
  if (typeConfig && !typeConfig.extensions.includes(extension)) {
    return {
      valid: false,
      error: `File extension ${extension} does not match MIME type ${file.mimetype}`,
    };
  }
  
  // Check file size
  const effectiveMaxSize = typeConfig?.maxSize || maxFileSize;
  if (file.size > effectiveMaxSize) {
    return {
      valid: false,
      error: `File size ${formatBytes(file.size)} exceeds limit of ${formatBytes(effectiveMaxSize)}`,
    };
  }
  
  // Validate magic bytes if buffer is available
  if (shouldValidateMagic && file.buffer && !validateMagicBytes(file.buffer, file.mimetype)) {
    securityLog("File magic bytes do not match declared MIME type", {
      filename: file.originalname,
      declaredType: file.mimetype,
    });
    return {
      valid: false,
      error: "File content does not match declared type",
    };
  }
  
  // Special validation for SVG files
  if (file.mimetype === "image/svg+xml" && file.buffer) {
    const svgContent = file.buffer.toString("utf-8");
    const svgValidation = validateSvgContent(svgContent);
    if (!svgValidation.valid) {
      securityLog("SVG file contains dangerous content", {
        filename: file.originalname,
        reason: svgValidation.reason,
      });
      return {
        valid: false,
        error: svgValidation.reason,
      };
    }
  }
  
  // Sanitize filename
  const sanitizedFilename = sanitizeFilename(file.originalname);
  
  return {
    valid: true,
    sanitizedFilename,
    mimeType: file.mimetype,
  };
}

/**
 * Middleware to validate file uploads
 */
export function fileUploadMiddleware(
  options: {
    fieldName?: string;
    allowedMimeTypes?: string[];
    maxFileSize?: number;
    required?: boolean;
  } = {}
) {
  const {
    fieldName = "file",
    allowedMimeTypes = appConfig.security.upload.allowedMimeTypes,
    maxFileSize = appConfig.security.upload.maxFileSize,
    required = false,
  } = options;
  
  return (req: Request, res: Response, next: NextFunction) => {
    // Check if files are present
    const files = (req as any).files || [];
    const file = (req as any).file;
    
    const filesToValidate = file ? [file] : files;
    
    if (required && filesToValidate.length === 0) {
      return res.status(400).json({
        error: "File required",
        message: `Please upload a ${fieldName}`,
      });
    }
    
    // Validate each file
    for (const f of filesToValidate) {
      const validation = validateFileUpload(f, { allowedMimeTypes, maxFileSize });
      
      if (!validation.valid) {
        return res.status(400).json({
          error: "Invalid file",
          message: validation.error,
        });
      }
      
      // Attach sanitized filename
      f.sanitizedFilename = validation.sanitizedFilename;
    }
    
    next();
  };
}

/**
 * Format bytes to human readable string
 */
function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export default {
  validateFileUpload,
  fileUploadMiddleware,
  sanitizeFilename,
};
