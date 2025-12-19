import { Request, Response, NextFunction } from "express";

// Partner configuration - matches client-side config
export interface PartnerConfig {
  id: string;
  name: string;
  subdomain: string;
  websiteUrl: string;
  description: string;
  defaultDestination?: string;
  featuredTowns?: string[];
}

// Partner configurations - keep in sync with client/src/lib/partners.ts
export const partners: PartnerConfig[] = [
  {
    id: "atm",
    name: "A Transparent Marriage",
    subdomain: "atm",
    websiteUrl: "https://www.atransparentmarriage.com",
    description: "Honeymoon & couples travel planning",
    defaultDestination: "San Juan",
    featuredTowns: ["San Juan", "Rincon", "Vieques", "Culebra"],
  },
  {
    id: "oterovillage",
    name: "Otero Village",
    subdomain: "oterovillage",
    websiteUrl: "",
    description: "Community vacation planning",
    featuredTowns: ["Ponce", "Santa Isabel", "Coamo", "Salinas"],
  },
  {
    id: "santaisabel",
    name: "Municipio de Santa Isabel",
    subdomain: "santaisabel",
    websiteUrl: "",
    description: "Official municipality travel partner",
    defaultDestination: "Santa Isabel",
    featuredTowns: ["Santa Isabel", "Coamo", "Juana Diaz", "Salinas"],
  },
];

// Extend Express Request to include partner info
declare global {
  namespace Express {
    interface Request {
      partner?: PartnerConfig | null;
      isPartnerSite?: boolean;
    }
  }
}

/**
 * Middleware to detect partner from subdomain or query parameter
 * 
 * Detection order:
 * 1. Query parameter ?partner=subdomain (for testing)
 * 2. Hostname subdomain (production)
 * 
 * Examples:
 * - santaisabel.planthenexttrip.com -> Santa Isabel partner
 * - planthenexttrip.com?partner=santaisabel -> Santa Isabel partner (testing)
 * - planthenexttrip.com -> No partner (main site)
 */
export function partnerMiddleware(req: Request, res: Response, next: NextFunction) {
  let partner: PartnerConfig | null = null;
  
  // Check query parameter first (for testing)
  const partnerParam = req.query.partner as string;
  if (partnerParam) {
    partner = partners.find(p => p.subdomain === partnerParam) || null;
  }
  
  // Check hostname subdomain
  if (!partner) {
    const hostname = req.hostname || req.headers.host?.split(":")[0] || "";
    const parts = hostname.split(".");
    
    // For subdomains like santaisabel.planthenexttrip.com
    // parts would be ["santaisabel", "planthenexttrip", "com"]
    if (parts.length >= 3) {
      const subdomain = parts[0];
      // Skip common subdomains that aren't partners
      if (subdomain !== "www" && subdomain !== "api") {
        partner = partners.find(p => p.subdomain === subdomain) || null;
      }
    }
    
    // Also handle Replit dev domains like subdomain.username.replit.dev
    if (parts.length >= 4 && parts[parts.length - 1] === "dev") {
      const subdomain = parts[0];
      if (subdomain !== "www" && subdomain !== "api") {
        partner = partners.find(p => p.subdomain === subdomain) || null;
      }
    }
  }
  
  req.partner = partner;
  req.isPartnerSite = partner !== null;
  
  // Log partner detection for debugging
  if (partner) {
    console.log(`[Partner] Detected: ${partner.name} (${partner.subdomain})`);
  }
  
  next();
}

/**
 * Get partner by subdomain
 */
export function getPartnerBySubdomain(subdomain: string): PartnerConfig | null {
  return partners.find(p => p.subdomain === subdomain) || null;
}

/**
 * Get partner by ID
 */
export function getPartnerById(id: string): PartnerConfig | null {
  return partners.find(p => p.id === id) || null;
}

/**
 * Get all partners
 */
export function getAllPartners(): PartnerConfig[] {
  return partners;
}
