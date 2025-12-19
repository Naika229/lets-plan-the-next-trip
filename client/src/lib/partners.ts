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

// Detect partner from current hostname
export function detectPartner(): PartnerConfig | null {
  if (typeof window === "undefined") return null;
  
  const hostname = window.location.hostname;
  
  // For local development, check query param ?partner=atm
  const urlParams = new URLSearchParams(window.location.search);
  const partnerParam = urlParams.get("partner");
  if (partnerParam) {
    return partners.find(p => p.subdomain === partnerParam) || null;
  }
  
  // Check for subdomain pattern: subdomain.domain.com or subdomain.domain.replit.app
  const parts = hostname.split(".");
  
  // For production subdomains
  if (parts.length >= 3) {
    const subdomain = parts[0];
    return partners.find(p => p.subdomain === subdomain) || null;
  }
  
  return null;
}

// Check if current site is a partner site
export function isPartnerSite(): boolean {
  return detectPartner() !== null;
}
