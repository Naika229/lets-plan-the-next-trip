// Shared Partner Configuration
// This is the single source of truth for partner data
// Used by both server (partner-middleware.ts) and client (PartnerContext.tsx)

export interface PartnerBranding {
  primaryColor: string;      // HSL format: "210 100% 50%"
  accentColor: string;       // HSL format for accent
  logoUrl: string;           // Path to logo image
  faviconUrl?: string;       // Optional custom favicon
  heroImageUrl?: string;     // Optional custom hero background
  municipalityFlagUrl?: string; // Municipality flag/coat of arms
  
  // Bilingual text fields (English and Spanish)
  // HOW TO ADD MORE LANGUAGES: Add _fr, _pt fields following the same pattern
  tagline_en?: string;       // Tagline in English
  tagline_es?: string;       // Tagline in Spanish
  welcomeText_en?: string;   // Welcome message in English
  welcomeText_es?: string;   // Welcome message in Spanish
  
  // Legacy field for backward compatibility
  tagline?: string;          // Custom tagline (legacy - use _en/_es instead)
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
    id: "airbnb",
    name: "Airbnb Puerto Rico",
    subdomain: "airbnb",
    websiteUrl: "https://www.airbnb.com",
    description: "Find unique places to stay in Puerto Rico",
    branding: {
      ...defaultBranding,
      primaryColor: "350 100% 56%",
      accentColor: "350 80% 46%",
      logoUrl: "/partners/airbnb/logo.png",
      tagline_en: "Book Your Puerto Rico Stay",
      tagline_es: "Reserva Tu Estancia en Puerto Rico",
    },
    defaultDestination: "San Juan",
    featuredTowns: ["San Juan", "Rincon", "Vieques", "Fajardo"],
  },
  {
    id: "airport",
    name: "SJU Airport",
    subdomain: "airport",
    websiteUrl: "https://www.sanjuanairport.com",
    description: "Luis Munoz Marin International Airport visitor services",
    branding: {
      ...defaultBranding,
      primaryColor: prFlagBlue,
      accentColor: "220 80% 35%",
      logoUrl: "/partners/airport/logo.png",
      tagline_en: "Welcome to Puerto Rico",
      tagline_es: "Bienvenidos a Puerto Rico",
    },
    defaultDestination: "San Juan",
    featuredTowns: ["San Juan", "Carolina", "Condado", "Old San Juan"],
  },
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
  },
  {
    id: "oterovillage",
    name: "Otero Village",
    subdomain: "oterovillage",
    websiteUrl: "",
    description: "Experience authentic Puerto Rican hospitality in the southern coastal region.",
    branding: {
      ...defaultBranding,
      primaryColor: prFlagBlue,
      accentColor: "220 90% 38%",
      logoUrl: "/partners/oterovillage/logo.png",
      tagline: "Visitor Trip Planner",
      tagline_en: "Your Southern Puerto Rico Gateway",
      tagline_es: "Tu Puerta al Sur de Puerto Rico",
    },
    defaultDestination: "Salinas",
    featuredTowns: ["Ponce", "Santa Isabel", "Coamo", "Salinas"],
  },
  {
    id: "santaisabel",
    name: "Santa Isabel Tourism Board",
    subdomain: "santaisabel",
    websiteUrl: "",
    description: "Discover Santa Isabel — the Land of Champions. A vibrant coastal municipality known for agriculture, culture, and authentic Puerto Rican experiences.",
    branding: {
      ...defaultBranding,
      primaryColor: "50 100% 50%",
      accentColor: "40 100% 50%",
      logoUrl: "/partners/santaisabel/logo.png",
      heroImageUrl: "/partners/santaisabel/hero.jpg",
      tagline_en: "Land of Champions",
      tagline_es: "Tierra de Campeones",
    },
    contactEmail: "turismo@santaisabel.pr.gov",
    defaultDestination: "Santa Isabel",
    featuredTowns: ["Santa Isabel", "Coamo", "Juana Diaz", "Salinas"],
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
