// Re-export all partner types and data from shared source of truth
import { 
  partners, 
  getPartnerBySubdomain, 
  getPartnerById,
  getAllPartners
} from "@shared/partners";

// Re-export types separately
export type { PartnerConfig, PartnerBranding } from "@shared/partners";

// Re-export values
export { partners, getPartnerBySubdomain, getPartnerById, getAllPartners };

import type { PartnerConfig } from "@shared/partners";

// Detect partner from current hostname, URL params, path, or session storage
export function detectPartner(): PartnerConfig | null {
  if (typeof window === "undefined") return null;
  
  const hostname = window.location.hostname;
  const pathname = window.location.pathname;
  const fullUrl = window.location.href;
  
  console.log("[Partner] Detecting partner...");
  console.log("[Partner] Full URL:", fullUrl);
  console.log("[Partner] Pathname:", pathname);
  console.log("[Partner] Hostname:", hostname);
  
  // First, check URL path /partner/[partnerName] (highest priority - for shared links)
  const partnerPathMatch = pathname.match(/^\/partner\/([^\/]+)/);
  console.log("[Partner] Path match result:", partnerPathMatch);
  
  if (partnerPathMatch) {
    const partnerSlug = partnerPathMatch[1];
    console.log("[Partner] Partner slug from path:", partnerSlug);
    const partner = partners.find(p => p.subdomain === partnerSlug) || null;
    console.log("[Partner] Found partner:", partner?.name || "none");
    if (partner) {
      sessionStorage.setItem("activePartner", partner.subdomain);
      console.log("[Partner] Detected from path:", partner.name);
      return partner;
    }
  }
  
  // Second, check URL query param ?partner=atm (for QR codes and shared links)
  const urlParams = new URLSearchParams(window.location.search);
  const partnerParam = urlParams.get("partner");
  if (partnerParam) {
    const partner = partners.find(p => p.subdomain === partnerParam) || null;
    if (partner) {
      sessionStorage.setItem("activePartner", partner.subdomain);
      console.log("[Partner] Detected from URL param:", partner.name);
      return partner;
    }
  }
  
  // Third, check sessionStorage (for navigation within same session)
  const storedPartner = sessionStorage.getItem("activePartner");
  if (storedPartner) {
    const partner = partners.find(p => p.subdomain === storedPartner) || null;
    if (partner) {
      console.log("[Partner] Restored from session:", partner.name);
      return partner;
    }
  }
  
  // Fourth, check for subdomain pattern: subdomain.domain.com or subdomain.domain.replit.app
  const parts = hostname.split(".");
  if (parts.length >= 3) {
    const subdomain = parts[0];
    const partner = partners.find(p => p.subdomain === subdomain) || null;
    if (partner) {
      sessionStorage.setItem("activePartner", partner.subdomain);
      console.log("[Partner] Detected from subdomain:", partner.name);
      return partner;
    }
  }
  
  return null;
}

// Extract the actual page path from a partner URL (e.g., /partner/airport/plan -> /plan)
export function getPartnerPagePath(pathname: string): string {
  const match = pathname.match(/^\/partner\/[^\/]+(\/.*)?$/);
  if (match) {
    return match[1] || "/";
  }
  return pathname;
}

// Check if current site is a partner site
export function isPartnerSite(): boolean {
  return detectPartner() !== null;
}
