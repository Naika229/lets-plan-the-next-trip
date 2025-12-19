// Partner configuration for multi-tenant subdomain branding
// Add new partners here - they will be detected by subdomain

export interface PartnerConfig {
  id: string;
  name: string;
  subdomain: string; // e.g., "atm" for atm.yourdomain.com
  websiteUrl: string;
  logoUrl?: string; // Optional custom logo
  primaryColor?: string; // Optional brand color override
  description?: string;
}

export const partners: PartnerConfig[] = [
  {
    id: "atm",
    name: "A Transparent Marriage",
    subdomain: "atm",
    websiteUrl: "https://www.atransparentmarriage.com",
    description: "Honeymoon & couples travel planning",
  },
  {
    id: "oterovillage",
    name: "Otero Village",
    subdomain: "oterovillage",
    websiteUrl: "",
    description: "Community vacation planning",
  },
  {
    id: "santaisabel",
    name: "Municipio de Santa Isabel",
    subdomain: "santaisabel",
    websiteUrl: "https://santaisabel.pr.gov/",
    description: "Official municipality travel partner",
  },
];

// Detect partner from current hostname
export function detectPartner(): PartnerConfig | null {
  if (typeof window === "undefined") return null;
  
  const hostname = window.location.hostname;
  
  // Check for subdomain pattern: subdomain.domain.com or subdomain.domain.replit.app
  const parts = hostname.split(".");
  
  // For local development, check query param ?partner=atm
  const urlParams = new URLSearchParams(window.location.search);
  const partnerParam = urlParams.get("partner");
  if (partnerParam) {
    return partners.find(p => p.subdomain === partnerParam) || null;
  }
  
  // For production subdomains
  if (parts.length >= 3) {
    const subdomain = parts[0];
    return partners.find(p => p.subdomain === subdomain) || null;
  }
  
  return null;
}

// Get partner by ID
export function getPartnerById(id: string): PartnerConfig | null {
  return partners.find(p => p.id === id) || null;
}

// Check if current site is a partner site
export function isPartnerSite(): boolean {
  return detectPartner() !== null;
}
