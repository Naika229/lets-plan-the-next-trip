/**
 * Application Configuration
 * 
 * Centralized configuration for the entire application.
 * Controls launch mode, feature flags, and environment-specific settings.
 * 
 * =============================================================================
 * LAUNCH MODE
 * =============================================================================
 * 
 * When LAUNCH_MODE is true:
 * - Caching is enabled for performance
 * - Rate limiting is enforced
 * - Unfinished features are hidden
 * - Debug logs are disabled
 * - Security headers are strict
 * 
 * When LAUNCH_MODE is false (development):
 * - Caching may be disabled for debugging
 * - Rate limiting is relaxed
 * - All features are visible for testing
 * - Debug logs are enabled
 * - Security headers are relaxed for local dev
 * 
 * =============================================================================
 */

// Environment detection
const NODE_ENV = process.env.NODE_ENV || "development";
const IS_PRODUCTION = NODE_ENV === "production";

/**
 * LAUNCH_MODE flag
 * Set to true when deploying to production
 * Can be overridden via environment variable
 */
export const LAUNCH_MODE = process.env.LAUNCH_MODE === "true" || IS_PRODUCTION;

/**
 * Application configuration object
 */
export const appConfig = {
  // Environment
  env: NODE_ENV,
  isProduction: IS_PRODUCTION,
  launchMode: LAUNCH_MODE,
  
  // Server settings
  server: {
    port: parseInt(process.env.PORT || "5000", 10),
    host: process.env.HOST || "0.0.0.0",
    trustProxy: IS_PRODUCTION,
  },
  
  // Security settings
  security: {
    // JWT configuration
    jwt: {
      secret: process.env.SESSION_SECRET || "",
      expiresIn: "24h",
      adminExpiresIn: "8h",
      partnerExpiresIn: "7d",
    },
    
    // Rate limiting (requests per window)
    rateLimit: {
      enabled: LAUNCH_MODE,
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: LAUNCH_MODE ? 100 : 1000, // Stricter in launch mode
      maxAuthRequests: 5, // Login attempts per window
      maxApiRequests: LAUNCH_MODE ? 300 : 3000,
    },
    
    // CORS settings
    cors: {
      enabled: true,
      origins: LAUNCH_MODE 
        ? [
            "https://planthenexttrip.com",
            "https://www.planthenexttrip.com",
            /\.planthenexttrip\.com$/,
          ]
        : ["*"], // Allow all in development
      credentials: true,
    },
    
    // File upload limits
    upload: {
      maxFileSize: 5 * 1024 * 1024, // 5MB
      maxFiles: 10,
      allowedMimeTypes: [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
        "image/svg+xml",
        "application/pdf",
      ],
      allowedExtensions: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".pdf"],
    },
  },
  
  // Caching settings
  cache: {
    enabled: LAUNCH_MODE,
    defaultTTL: 300, // 5 minutes
    partnerTTL: 600, // 10 minutes
    staticTTL: 3600, // 1 hour
  },
  
  // Logging settings
  logging: {
    debug: !LAUNCH_MODE,
    verbose: !LAUNCH_MODE,
    logRequests: true,
    logErrors: true,
    logSecurity: true,
  },
  
  // Feature flags
  features: {
    // Hide unfinished features in launch mode
    showBetaFeatures: !LAUNCH_MODE,
    showDemoMode: true, // Demo mode toggle always available
    enableCollaboration: true,
    enableAiItinerary: true,
    enableMarketplace: true,
    enableBilling: true,
    enableAnalytics: true,
    enableNotifications: true,
  },
  
  // Demo mode settings
  demo: {
    enabled: false, // Toggled at runtime
    partnerId: "demo-partner",
    partnerName: "Demo Resort & Spa",
  },
  
  // External services (placeholders for production)
  services: {
    database: {
      url: process.env.DATABASE_URL || "",
      poolSize: IS_PRODUCTION ? 20 : 5,
    },
    redis: {
      url: process.env.REDIS_URL || "",
      enabled: !!process.env.REDIS_URL,
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY || "",
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
      enabled: !!process.env.STRIPE_SECRET_KEY,
    },
    sendgrid: {
      apiKey: process.env.SENDGRID_API_KEY || "",
      enabled: !!process.env.SENDGRID_API_KEY,
    },
    openai: {
      apiKey: process.env.OPENAI_API_KEY || "",
      enabled: !!process.env.OPENAI_API_KEY,
    },
  },
};

/**
 * Debug logger - only logs in development mode
 */
export function debugLog(message: string, ...args: any[]) {
  if (appConfig.logging.debug) {
    console.log(`[DEBUG] ${message}`, ...args);
  }
}

/**
 * Security logger - always logs security events
 */
export function securityLog(message: string, ...args: any[]) {
  if (appConfig.logging.logSecurity) {
    console.warn(`[SECURITY] ${message}`, ...args);
  }
}

/**
 * Check if a feature is enabled
 */
export function isFeatureEnabled(feature: keyof typeof appConfig.features): boolean {
  return appConfig.features[feature] ?? false;
}

/**
 * Get launch mode status with details
 */
export function getLaunchModeStatus() {
  return {
    launchMode: LAUNCH_MODE,
    environment: NODE_ENV,
    rateLimitingEnabled: appConfig.security.rateLimit.enabled,
    cachingEnabled: appConfig.cache.enabled,
    debugLogsEnabled: appConfig.logging.debug,
    betaFeaturesVisible: appConfig.features.showBetaFeatures,
  };
}

export default appConfig;
