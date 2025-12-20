// Shared Partner Configuration
// This is the single source of truth for partner data
// Used by both server (partner-middleware.ts) and client (PartnerContext.tsx)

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
  funFact?: string;          // Fun fact about Puerto Rico to display
}

// Puerto Rican flag colors (used for consistent branding)
// Red: 355 92% 49%, Blue: 220 100% 47%, White for accents
const prFlagRed = "355 92% 49%";
const prFlagBlue = "220 100% 47%";

// Default branding (used when partner doesn't specify custom values)
const defaultBranding: PartnerBranding = {
  primaryColor: prFlagBlue,
  accentColor: prFlagRed,
  logoUrl: "/logo.png",
};

// All partner configurations
export const partners: PartnerConfig[] = [
  {
    id: "atm",
    name: "A Transparent Marriage",
    subdomain: "atm",
    websiteUrl: "https://www.atransparentmarriage.com",
    description: "Honeymoon & couples travel planning",
    branding: {
      ...defaultBranding,
      primaryColor: prFlagRed,
      accentColor: "355 80% 40%",
      logoUrl: "/partners/atm/logo.png",
      tagline: "Plan Your Dream Honeymoon in Puerto Rico",
    },
    defaultDestination: "San Juan",
    featuredTowns: ["San Juan", "Rincon", "Vieques", "Culebra"],
    funFact: "Fun Fact: Puerto Rico is also known as Isla del Cordero!",
  },
  {
    id: "oterovillage",
    name: "Otero Village",
    subdomain: "oterovillage",
    websiteUrl: "",
    description: "",
    branding: {
      ...defaultBranding,
      primaryColor: prFlagBlue,
      accentColor: "220 90% 38%",
      logoUrl: "/partners/oterovillage/logo.png",
      tagline: "Otero Village Trip Planner",
    },
    featuredTowns: ["Ponce", "Santa Isabel", "Coamo", "Salinas"],
    funFact: "Fun Fact: Puerto Rico is also known as Isla del Cordero!",
  },
  {
    id: "santaisabel",
    name: "Municipio de Santa Isabel",
    subdomain: "santaisabel",
    websiteUrl: "",
    description: "Official municipality travel partner",
    branding: {
      ...defaultBranding,
      primaryColor: prFlagBlue,
      accentColor: prFlagRed,
      logoUrl: "/partners/santaisabel/logo.png",
      heroImageUrl: "/partners/santaisabel/hero.jpg",
      tagline: "Discover Santa Isabel\nIsla del Cordero",
    },
    contactEmail: "turismo@santaisabel.pr.gov",
    defaultDestination: "Santa Isabel",
    featuredTowns: ["Santa Isabel", "Coamo", "Juana Diaz", "Salinas"],
    funFact: "Fun Fact: Puerto Rico is also known as Isla del Cordero!",
  },
  {
    id: "tweed",
    name: "Tweed New Haven Airport",
    subdomain: "tweed",
    websiteUrl: "https://flytweed.com/travel/",
    description: "Fly from New Haven to Puerto Rico",
    branding: {
      ...defaultBranding,
      primaryColor: prFlagBlue,
      accentColor: "220 80% 35%",
      logoUrl: "/partners/tweed/logo.png",
      tagline: "Fly Tweed to Puerto Rico",
    },
    defaultDestination: "San Juan",
    featuredTowns: ["San Juan", "Condado", "Old San Juan", "Isla Verde"],
    funFact: "Fun Fact: Puerto Rico is also known as Isla del Cordero!",
  },
];

// Get partner by subdomain
export function getPartnerBySubdomain(subdomain: string): PartnerConfig | null {
  return partners.find(p => p.subdomain === subdomain) || null;
}

// Get partner by ID
export function getPartnerById(id: string): PartnerConfig | null {
  return partners.find(p => p.id === id) || null;
}

// Get all partners
export function getAllPartners(): PartnerConfig[] {
  return partners;
}
