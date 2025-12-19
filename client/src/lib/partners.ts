// Partner configuration for multi-tenant subdomain branding
// Add new partners here - they will be detected by subdomain
// 
// HOW TO ADD A NEW PARTNER:
// 1. Add a new entry to the partners array below
// 2. Create a folder: public/partners/{partner-id}/ with logo.png and any custom assets
// 3. Set up DNS CNAME: {subdomain}.planthenexttrip.com -> planthenexttrip.com
// 4. Add the subdomain to Replit Deployments > Custom Domains
// 5. Test with ?partner={subdomain} query parameter first

export interface PartnerBranding {
  primaryColor: string;      // HSL format: "210 100% 50%"
  accentColor: string;       // HSL format for accent
  logoUrl: string;           // Path to logo image
  faviconUrl?: string;       // Optional custom favicon
  heroImageUrl?: string;     // Optional custom hero background
  tagline?: string;          // Custom tagline for hero section
}

export interface PartnerConfig {
  id: string;
  name: string;
  subdomain: string;         // e.g., "atm" for atm.planthenexttrip.com
  websiteUrl: string;        // Partner's external website (empty if none)
  description: string;       // Short description of partner
  branding: PartnerBranding; // Visual customization
  contactEmail?: string;     // Partner contact email
  defaultDestination?: string; // Pre-selected destination for this partner
  featuredTowns?: string[];  // Towns to highlight for this partner
}

// Default branding (used when partner doesn't specify custom values)
const defaultBranding: PartnerBranding = {
  primaryColor: "199 89% 48%",
  accentColor: "199 89% 40%",
  logoUrl: "/logo.png",
};

export const partners: PartnerConfig[] = [
  {
    id: "atm",
    name: "A Transparent Marriage",
    subdomain: "atm",
    websiteUrl: "https://www.atransparentmarriage.com",
    description: "Honeymoon & couples travel planning",
    branding: {
      ...defaultBranding,
      primaryColor: "340 82% 52%",
      accentColor: "340 82% 45%",
      logoUrl: "/partners/atm/logo.png",
      tagline: "Plan Your Dream Honeymoon in Puerto Rico",
    },
    defaultDestination: "San Juan",
    featuredTowns: ["San Juan", "Rincon", "Vieques", "Culebra"],
  },
  {
    id: "oterovillage",
    name: "Otero Village",
    subdomain: "oterovillage",
    websiteUrl: "",
    description: "Community vacation planning",
    branding: {
      ...defaultBranding,
      primaryColor: "142 71% 45%",
      accentColor: "142 71% 38%",
      logoUrl: "/partners/oterovillage/logo.png",
      tagline: "Otero Village Community Trip Planner",
    },
    featuredTowns: ["Ponce", "Santa Isabel", "Coamo", "Salinas"],
  },
  {
    id: "santaisabel",
    name: "Municipio de Santa Isabel",
    subdomain: "santaisabel",
    websiteUrl: "",
    description: "Official municipality travel partner",
    branding: {
      ...defaultBranding,
      primaryColor: "210 100% 45%",
      accentColor: "210 100% 38%",
      logoUrl: "/partners/santaisabel/logo.png",
      heroImageUrl: "/partners/santaisabel/hero.jpg",
      tagline: "Discover Santa Isabel - Isla del Cordero",
    },
    contactEmail: "turismo@santaisabel.pr.gov",
    defaultDestination: "Santa Isabel",
    featuredTowns: ["Santa Isabel", "Coamo", "Juana Diaz", "Salinas"],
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
