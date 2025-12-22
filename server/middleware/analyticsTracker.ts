/**
 * Analytics Tracker Middleware
 * 
 * Tracks visitor analytics for partners including:
 * - Timestamp of visit
 * - Device type (mobile/desktop/tablet)
 * - Traffic source (referrer)
 * - IP address (stored for future geo lookup)
 * - Page visited
 * 
 * Updates the partner's analytics object with:
 * - Incremented totalVisits
 * - Updated deviceBreakdown
 * - Updated trafficSources
 * - New event pushed to analytics.events
 * 
 * Usage: Import and call trackAnalytics() after validating the partner
 */

import { Request } from "express";
import { db } from "../db";
import { partnerAccounts, partnerQrCodes, type PartnerAnalytics, type AnalyticsEvent } from "@shared/schema";
import { eq, sql } from "drizzle-orm";
import { createHash } from "crypto";

// =============================================================================
// DEVICE DETECTION
// =============================================================================

type DeviceType = "Mobile" | "Desktop" | "Tablet";

/**
 * Detect device type from user agent string
 * Returns: "Mobile", "Desktop", or "Tablet"
 */
export function detectDeviceType(userAgent: string): DeviceType {
  const ua = userAgent.toLowerCase();
  
  // Check for tablets first (some tablets have "mobile" in UA)
  if (
    ua.includes("ipad") ||
    ua.includes("tablet") ||
    (ua.includes("android") && !ua.includes("mobile"))
  ) {
    return "Tablet";
  }
  
  // Check for mobile devices
  if (
    ua.includes("mobile") ||
    ua.includes("iphone") ||
    ua.includes("ipod") ||
    ua.includes("android") ||
    ua.includes("blackberry") ||
    ua.includes("windows phone")
  ) {
    return "Mobile";
  }
  
  // Default to desktop
  return "Desktop";
}

// =============================================================================
// TRAFFIC SOURCE DETECTION
// =============================================================================

type TrafficSource = "QR Code" | "Direct" | "Google Search" | "Social Media" | "Referral" | "Other";

/**
 * Categorize traffic source from referrer URL
 * Returns: Traffic source category
 */
export function detectTrafficSource(referrer: string | null | undefined, isQrScan: boolean = false): TrafficSource {
  // QR code scans are identified by a special flag
  if (isQrScan) {
    return "QR Code";
  }
  
  if (!referrer || referrer === "" || referrer === "null") {
    return "Direct";
  }
  
  const ref = referrer.toLowerCase();
  
  // Search engines
  if (
    ref.includes("google.") ||
    ref.includes("bing.") ||
    ref.includes("yahoo.") ||
    ref.includes("duckduckgo.")
  ) {
    return "Google Search";
  }
  
  // Social media
  if (
    ref.includes("facebook.") ||
    ref.includes("instagram.") ||
    ref.includes("twitter.") ||
    ref.includes("x.com") ||
    ref.includes("tiktok.") ||
    ref.includes("linkedin.") ||
    ref.includes("pinterest.") ||
    ref.includes("youtube.")
  ) {
    return "Social Media";
  }
  
  // If there's a referrer but it's not a known source, it's a referral
  return "Referral";
}

// =============================================================================
// IP HANDLING
// =============================================================================

/**
 * Hash IP address for privacy while still allowing unique visitor tracking
 */
export function hashIP(ip: string): string {
  const salt = process.env.SESSION_SECRET ?? "analytics-salt";
  return createHash("sha256")
    .update(`${ip}${salt}`)
    .digest("hex")
    .slice(0, 16);
}

/**
 * Extract IP address from request
 */
export function extractIP(req: Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

// =============================================================================
// ANALYTICS TRACKING
// =============================================================================

export interface TrackingData {
  partnerId: string;
  page: string;
  referrer?: string | null;
  userAgent: string;
  ip: string;
  sessionId?: string;
  isQrScan?: boolean;
  qrShortCode?: string;
}

/**
 * Track a visit and update the partner's analytics object
 * 
 * This function:
 * 1. Detects device type and traffic source
 * 2. Hashes the IP for privacy
 * 3. Increments totalVisits
 * 4. Updates deviceBreakdown percentages
 * 5. Updates trafficSources percentages
 * 6. Pushes event to analytics.events array
 * 7. If QR scan, increments the QR code's scan count
 */
export async function trackAnalytics(data: TrackingData): Promise<{ success: boolean; error?: string }> {
  try {
    const { partnerId, page, referrer, userAgent, ip, sessionId, isQrScan, qrShortCode } = data;
    
    // Fetch current partner data
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return { success: false, error: "Partner not found" };
    }
    
    // Detect device and traffic source
    const device = detectDeviceType(userAgent);
    const source = detectTrafficSource(referrer, isQrScan);
    const ipHash = hashIP(ip);
    
    // Get current analytics or initialize empty
    const currentAnalytics = (partner.analytics as PartnerAnalytics) || {
      totalScans: 0,
      totalVisits: 0,
      trafficSources: [],
      deviceBreakdown: [],
      geoBreakdown: [],
    };
    
    // Increment total visits
    const newTotalVisits = (currentAnalytics.totalVisits || 0) + 1;
    
    // Increment total scans if this is a QR scan
    const newTotalScans = isQrScan 
      ? (currentAnalytics.totalScans || 0) + 1 
      : (currentAnalytics.totalScans || 0);
    
    // Update device breakdown
    const deviceBreakdown = updateDeviceBreakdown(
      currentAnalytics.deviceBreakdown || [],
      device,
      newTotalVisits
    );
    
    // Update traffic sources
    const trafficSources = updateSourceBreakdown(
      currentAnalytics.trafficSources || [],
      source,
      newTotalVisits
    );
    
    // Create event object
    const event: AnalyticsEvent = {
      timestamp: new Date().toISOString(),
      page,
      device,
      source,
      ipHash,
      sessionId,
      qrCode: qrShortCode,
    };
    
    // Keep only last 1000 events to prevent unbounded growth
    const events = [...((currentAnalytics as any).events || []), event].slice(-1000);
    
    // Build updated analytics object
    const updatedAnalytics: PartnerAnalytics & { events: AnalyticsEvent[] } = {
      totalScans: newTotalScans,
      totalVisits: newTotalVisits,
      trafficSources,
      deviceBreakdown,
      geoBreakdown: currentAnalytics.geoBreakdown || [],
      lastUpdated: new Date().toISOString(),
      events,
    };
    
    // Update partner's analytics in database
    await db
      .update(partnerAccounts)
      .set({ analytics: updatedAnalytics })
      .where(eq(partnerAccounts.id, partnerId));
    
    // If this is a QR scan, update the QR code's scan count using SQL increment
    if (isQrScan && qrShortCode) {
      await db
        .update(partnerQrCodes)
        .set({ 
          scanCount: sql`COALESCE(${partnerQrCodes.scanCount}, 0) + 1`,
          lastScannedAt: new Date(),
        })
        .where(eq(partnerQrCodes.shortCode, qrShortCode));
    }
    
    return { success: true };
  } catch (error) {
    console.error("Analytics tracking error:", error);
    return { success: false, error: "Failed to track analytics" };
  }
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

interface DeviceBreakdownItem {
  device: string;
  visits: number;
  percentage: number;
}

interface SourceBreakdownItem {
  source: string;
  visits: number;
  percentage: number;
}

/**
 * Update device breakdown with new visit
 */
function updateDeviceBreakdown(
  current: DeviceBreakdownItem[],
  newDevice: string,
  totalVisits: number
): DeviceBreakdownItem[] {
  const existingIndex = current.findIndex(item => item.device === newDevice);
  
  let updated: DeviceBreakdownItem[];
  
  if (existingIndex >= 0) {
    updated = current.map((item, index) => {
      if (index === existingIndex) {
        return { ...item, visits: item.visits + 1 };
      }
      return item;
    });
  } else {
    updated = [...current, { device: newDevice, visits: 1, percentage: 0 }];
  }
  
  return updated.map(item => ({
    ...item,
    percentage: Math.round((item.visits / totalVisits) * 100),
  }));
}

/**
 * Update traffic source breakdown with new visit
 */
function updateSourceBreakdown(
  current: SourceBreakdownItem[],
  newSource: string,
  totalVisits: number
): SourceBreakdownItem[] {
  const existingIndex = current.findIndex(item => item.source === newSource);
  
  let updated: SourceBreakdownItem[];
  
  if (existingIndex >= 0) {
    updated = current.map((item, index) => {
      if (index === existingIndex) {
        return { ...item, visits: item.visits + 1 };
      }
      return item;
    });
  } else {
    updated = [...current, { source: newSource, visits: 1, percentage: 0 }];
  }
  
  return updated.map(item => ({
    ...item,
    percentage: Math.round((item.visits / totalVisits) * 100),
  }));
}

/**
 * Get analytics summary for a partner
 * Returns formatted analytics data ready for dashboard
 */
export async function getPartnerAnalytics(partnerId: string): Promise<PartnerAnalytics | null> {
  try {
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return null;
    }
    
    return (partner.analytics as PartnerAnalytics) || {
      totalScans: 0,
      totalVisits: 0,
      trafficSources: [],
      deviceBreakdown: [],
      geoBreakdown: [],
    };
  } catch (error) {
    console.error("Get analytics error:", error);
    return null;
  }
}
