/**
 * SEOHead Component
 * 
 * Dynamic SEO metadata component for partner pages.
 * Handles:
 * - Title and description meta tags
 * - Open Graph tags for Facebook/LinkedIn
 * - Twitter Card tags
 * - Canonical URLs
 * - Structured data (schema.org)
 */

import { useEffect } from "react";
import type { PartnerConfig } from "@shared/partners";

export interface SEOProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: "website" | "article" | "product";
  twitterCard?: "summary" | "summary_large_image";
  partner?: PartnerConfig | null;
  locale?: "en" | "es";
  noIndex?: boolean;
  structuredData?: object;
}

const BASE_URL = "https://planthenexttrip.com";
const DEFAULT_IMAGE = "/og-image.png";
const SITE_NAME = "PlanTheNextTrip";

function getPartnerSEO(partner: PartnerConfig | null, locale: "en" | "es") {
  if (!partner) {
    return {
      title: locale === "es" 
        ? "PlanTheNextTrip - Planifica tu viaje a Puerto Rico"
        : "PlanTheNextTrip - Plan Your Trip to Puerto Rico",
      description: locale === "es"
        ? "Descubre Puerto Rico con itinerarios personalizados por IA, clima en tiempo real, y guias locales. Planifica tu aventura perfecta."
        : "Discover Puerto Rico with AI-powered itineraries, real-time weather, and local guides. Plan your perfect adventure.",
      image: DEFAULT_IMAGE,
    };
  }

  const tagline = locale === "es" 
    ? (partner.branding.tagline_es || partner.branding.tagline || partner.name)
    : (partner.branding.tagline_en || partner.branding.tagline || partner.name);

  return {
    title: `${partner.name} | ${SITE_NAME}`,
    description: locale === "es"
      ? `${tagline}. Explora ${partner.featuredTowns?.join(", ") || "Puerto Rico"} con nuestra guia interactiva.`
      : `${tagline}. Explore ${partner.featuredTowns?.join(", ") || "Puerto Rico"} with our interactive guide.`,
    image: partner.branding.heroImageUrl || partner.branding.logoUrl || DEFAULT_IMAGE,
  };
}

function generateStructuredData(partner: PartnerConfig | null, locale: "en" | "es") {
  const seo = getPartnerSEO(partner, locale);
  
  const baseData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: BASE_URL,
    description: seo.description,
    inLanguage: locale === "es" ? "es-PR" : "en-US",
    potentialAction: {
      "@type": "SearchAction",
      target: `${BASE_URL}/solutions/cities?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  if (partner) {
    return {
      "@context": "https://schema.org",
      "@type": "TouristDestination",
      name: partner.name,
      description: seo.description,
      url: `${BASE_URL}/partner/${partner.subdomain}`,
      image: seo.image.startsWith("http") ? seo.image : `${BASE_URL}${seo.image}`,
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
      isPartOf: baseData,
    };
  }

  return baseData;
}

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
  
  let tag = document.querySelector(selector);
  
  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", rel);
    if (hreflang) tag.setAttribute("hreflang", hreflang);
    document.head.appendChild(tag);
  }
  
  tag.setAttribute("href", href);
}

function setStructuredData(data: object) {
  const id = "structured-data-script";
  let script = document.getElementById(id) as HTMLScriptElement | null;
  
  if (!script) {
    script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    document.head.appendChild(script);
  }
  
  script.textContent = JSON.stringify(data);
}

export function SEOHead({
  title,
  description,
  canonicalUrl,
  ogImage,
  ogType = "website",
  twitterCard = "summary_large_image",
  partner,
  locale = "en",
  noIndex = false,
  structuredData,
}: SEOProps) {
  useEffect(() => {
    const seo = getPartnerSEO(partner || null, locale);
    
    const finalTitle = title || seo.title;
    const finalDescription = description || seo.description;
    const finalImage = ogImage || seo.image;
    const fullImageUrl = finalImage.startsWith("http") ? finalImage : `${BASE_URL}${finalImage}`;
    const fullCanonicalUrl = canonicalUrl 
      ? (canonicalUrl.startsWith("http") ? canonicalUrl : `${BASE_URL}${canonicalUrl}`)
      : (partner ? `${BASE_URL}/partner/${partner.subdomain}` : BASE_URL);
    
    // Set document title
    document.title = finalTitle;
    
    // Basic meta tags
    setMetaTag("description", finalDescription, false);
    setMetaTag("author", SITE_NAME, false);
    
    // Robots
    if (noIndex) {
      setMetaTag("robots", "noindex, nofollow", false);
    } else {
      setMetaTag("robots", "index, follow, max-image-preview:large", false);
    }
    
    // Canonical URL
    setLinkTag("canonical", fullCanonicalUrl);
    
    // Alternate language links
    const baseUrl = partner ? `${BASE_URL}/partner/${partner.subdomain}` : BASE_URL;
    setLinkTag("alternate", `${baseUrl}?lang=en`, "en");
    setLinkTag("alternate", `${baseUrl}?lang=es`, "es");
    setLinkTag("alternate", baseUrl, "x-default");
    
    // Open Graph tags
    setMetaTag("og:title", finalTitle);
    setMetaTag("og:description", finalDescription);
    setMetaTag("og:image", fullImageUrl);
    setMetaTag("og:url", fullCanonicalUrl);
    setMetaTag("og:type", ogType);
    setMetaTag("og:site_name", SITE_NAME);
    setMetaTag("og:locale", locale === "es" ? "es_PR" : "en_US");
    setMetaTag("og:locale:alternate", locale === "es" ? "en_US" : "es_PR");
    
    // Twitter Card tags
    setMetaTag("twitter:card", twitterCard, false);
    setMetaTag("twitter:title", finalTitle, false);
    setMetaTag("twitter:description", finalDescription, false);
    setMetaTag("twitter:image", fullImageUrl, false);
    setMetaTag("twitter:site", "@planthenexttrip", false);
    
    // Partner-specific meta
    if (partner) {
      setMetaTag("theme-color", `hsl(${partner.branding.primaryColor})`, false);
    }
    
    // Structured data
    const schemaData = structuredData || generateStructuredData(partner || null, locale);
    setStructuredData(schemaData);
    
  }, [title, description, canonicalUrl, ogImage, ogType, twitterCard, partner, locale, noIndex, structuredData]);
  
  // This component doesn't render anything visible
  return null;
}

export function PartnerSEO({ partner, locale = "en" }: { partner: PartnerConfig | null; locale?: "en" | "es" }) {
  return <SEOHead partner={partner} locale={locale} />;
}

export default SEOHead;
