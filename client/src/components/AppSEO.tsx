/**
 * AppSEO Component
 * 
 * Global SEO component that automatically updates meta tags
 * based on the current partner and language context.
 */

import { useEffect } from "react";
import { usePartner } from "@/contexts/PartnerContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useLocation } from "wouter";

const BASE_URL = "https://planthenexttrip.com";
const SITE_NAME = "PlanTheNextTrip";
const DEFAULT_IMAGE = "/og-image.png";

interface PageSEO {
  title: string;
  titleEs: string;
  description: string;
  descriptionEs: string;
}

const pageSEO: Record<string, PageSEO> = {
  "/": {
    title: "PlanTheNextTrip - Plan Your Trip to Puerto Rico",
    titleEs: "PlanTheNextTrip - Planifica tu Viaje a Puerto Rico",
    description: "Discover Puerto Rico with AI-powered itineraries, real-time weather, and local guides. Plan your perfect adventure.",
    descriptionEs: "Descubre Puerto Rico con itinerarios de IA, clima en tiempo real y guias locales. Planifica tu aventura perfecta.",
  },
  "/solutions/cities": {
    title: "Cities & Tourism - Destination Solutions",
    titleEs: "Ciudades y Turismo - Soluciones para Destinos",
    description: "White-label trip planning for cities, DMOs, and tourism programs. Engage visitors with AI-powered itineraries.",
    descriptionEs: "Planificacion de viajes de marca blanca para ciudades, DMOs y programas turisticos. Involucra a los visitantes con itinerarios impulsados por IA.",
  },
  "/plan": {
    title: "Plan Your Trip - AI Itinerary Builder",
    titleEs: "Planifica tu Viaje - Generador de Itinerarios con IA",
    description: "Create personalized Puerto Rico itineraries powered by AI. Get recommendations for activities, restaurants, and hidden gems.",
    descriptionEs: "Crea itinerarios personalizados para Puerto Rico con IA. Obtén recomendaciones de actividades, restaurantes y lugares secretos.",
  },
  "/inspiration": {
    title: "Travel Inspiration - Puerto Rico Videos",
    titleEs: "Inspiracion de Viaje - Videos de Puerto Rico",
    description: "Watch curated videos showcasing the best of Puerto Rico. Get inspired for your next adventure.",
    descriptionEs: "Mira videos seleccionados mostrando lo mejor de Puerto Rico. Inspirate para tu proxima aventura.",
  },
  "/my-trips": {
    title: "My Saved Trips",
    titleEs: "Mis Viajes Guardados",
    description: "View and manage your saved Puerto Rico trip itineraries.",
    descriptionEs: "Ve y administra tus itinerarios de viaje guardados de Puerto Rico.",
  },
  "/faqs": {
    title: "FAQs - Frequently Asked Questions",
    titleEs: "Preguntas Frecuentes",
    description: "Get answers to common questions about traveling to Puerto Rico.",
    descriptionEs: "Obtén respuestas a preguntas comunes sobre viajar a Puerto Rico.",
  },
  "/contact": {
    title: "Contact Us",
    titleEs: "Contactanos",
    description: "Get in touch with the PlanTheNextTrip team for support or partnership inquiries.",
    descriptionEs: "Comunicate con el equipo de PlanTheNextTrip para soporte o consultas de asociacion.",
  },
};

function setMetaTag(property: string, content: string, isProperty = true) {
  const attr = isProperty ? "property" : "name";
  let tag = document.querySelector(`meta[${attr}="${property}"]`);
  
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, property);
    document.head.appendChild(tag);
  }
  
  tag.setAttribute("content", content);
}

function setLinkTag(rel: string, href: string, hreflang?: string) {
  let selector = `link[rel="${rel}"]`;
  if (hreflang) {
    selector += `[hreflang="${hreflang}"]`;
  }
  
  let existing = document.querySelector(selector) as HTMLLinkElement;
  
  if (!existing) {
    existing = document.createElement("link");
    existing.setAttribute("rel", rel);
    if (hreflang) existing.setAttribute("hreflang", hreflang);
    document.head.appendChild(existing);
  }
  
  existing.href = href;
}

function setStructuredData(data: object) {
  const id = "app-structured-data";
  let script = document.getElementById(id) as HTMLScriptElement | null;
  
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  
  script.textContent = JSON.stringify(data);
}

export function AppSEO() {
  const { partner, isPartnerSite } = usePartner();
  const { language } = useLanguage();
  const [location] = useLocation();
  
  useEffect(() => {
    const isSpanish = language === "es";
    const basePath = location.split("?")[0].replace(/^\/partner\/[^/]+/, "") || "/";
    
    // Get page-specific SEO or use defaults
    const page = pageSEO[basePath] || pageSEO["/"];
    
    let title: string;
    let description: string;
    let image = DEFAULT_IMAGE;
    let canonicalUrl = `${BASE_URL}${location}`;
    
    // Partner-specific overrides
    if (partner && isPartnerSite) {
      const tagline = isSpanish
        ? (partner.branding.tagline_es || partner.branding.tagline || partner.name)
        : (partner.branding.tagline_en || partner.branding.tagline || partner.name);
      
      title = `${partner.name} | ${SITE_NAME}`;
      description = isSpanish
        ? `${tagline}. Explora ${partner.featuredTowns?.join(", ") || "Puerto Rico"} con nuestra guia interactiva.`
        : `${tagline}. Explore ${partner.featuredTowns?.join(", ") || "Puerto Rico"} with our interactive guide.`;
      
      image = partner.branding.heroImageUrl || partner.branding.logoUrl || DEFAULT_IMAGE;
      canonicalUrl = `${BASE_URL}/partner/${partner.subdomain}${basePath === "/" ? "" : basePath}`;
    } else {
      title = isSpanish ? page.titleEs : page.title;
      description = isSpanish ? page.descriptionEs : page.description;
    }
    
    const fullImageUrl = image.startsWith("http") ? image : `${BASE_URL}${image}`;
    
    // Set document title
    document.title = title;
    
    // Basic meta tags
    setMetaTag("description", description, false);
    setMetaTag("author", SITE_NAME, false);
    setMetaTag("robots", "index, follow, max-image-preview:large", false);
    
    // Canonical URL
    setLinkTag("canonical", canonicalUrl);
    
    // Alternate language links
    const baseUrl = partner ? `${BASE_URL}/partner/${partner.subdomain}${basePath}` : `${BASE_URL}${basePath}`;
    setLinkTag("alternate", `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}lang=en`, "en");
    setLinkTag("alternate", `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}lang=es`, "es");
    setLinkTag("alternate", baseUrl, "x-default");
    
    // Open Graph tags
    setMetaTag("og:title", title);
    setMetaTag("og:description", description);
    setMetaTag("og:image", fullImageUrl);
    setMetaTag("og:url", canonicalUrl);
    setMetaTag("og:type", "website");
    setMetaTag("og:site_name", SITE_NAME);
    setMetaTag("og:locale", isSpanish ? "es_PR" : "en_US");
    setMetaTag("og:locale:alternate", isSpanish ? "en_US" : "es_PR");
    
    // Twitter Card tags
    setMetaTag("twitter:card", "summary_large_image", false);
    setMetaTag("twitter:title", title, false);
    setMetaTag("twitter:description", description, false);
    setMetaTag("twitter:image", fullImageUrl, false);
    setMetaTag("twitter:site", "@planthenexttrip", false);
    
    // Theme color
    if (partner) {
      setMetaTag("theme-color", `hsl(${partner.branding.primaryColor})`, false);
    } else {
      setMetaTag("theme-color", "hsl(210 100% 50%)", false);
    }
    
    // Structured data
    const structuredData = partner ? {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      name: partner.name,
      description,
      url: canonicalUrl,
      image: fullImageUrl,
      touristType: ["Adventure seekers", "Beach lovers", "Culture enthusiasts"],
      geo: {
        "@type": "GeoCoordinates",
        latitude: 18.2208,
        longitude: -66.5901,
      },
      containedInPlace: {
        "@type": "Country",
        name: "Puerto Rico",
      },
    } : {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: BASE_URL,
      description,
      inLanguage: isSpanish ? "es-PR" : "en-US",
      potentialAction: {
        "@type": "SearchAction",
        target: `${BASE_URL}/solutions/cities?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    };
    
    setStructuredData(structuredData);
    
  }, [partner, isPartnerSite, language, location]);
  
  return null;
}

export default AppSEO;
