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

// Detect partner from current hostname, URL params, or session storage
export function detectPartner(): PartnerConfig | null {
  if (typeof window === "undefined") return null;
  
  const hostname = window.location.hostname;
  
  // First, check URL query param ?partner=atm (highest priority - for QR codes and shared links)
  const urlParams = new URLSearchParams(window.location.search);
  const partnerParam = urlParams.get("partner");
  if (partnerParam) {
    const partner = partners.find(p => p.subdomain === partnerParam) || null;
    if (partner) {
      // Store in sessionStorage so it persists during navigation
      sessionStorage.setItem("activePartner", partner.subdomain);
      console.log("[Partner] Detected from URL:", partner.name);
      return partner;
    }
  }
  
  // Second, check sessionStorage (for navigation within same session)
  const storedPartner = sessionStorage.getItem("activePartner");
  if (storedPartner) {
    const partner = partners.find(p => p.subdomain === storedPartner) || null;
    if (partner) {
      console.log("[Partner] Restored from session:", partner.name);
      return partner;
    }
  }
  
  // Third, check for subdomain pattern: subdomain.domain.com or subdomain.domain.replit.app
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

// Check if current site is a partner site
export function isPartnerSite(): boolean {
  return detectPartner() !== null;
}
