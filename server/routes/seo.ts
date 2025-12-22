/**
 * SEO Routes
 * 
 * API endpoints for SEO metadata and sitemap generation.
 */

import { Router, Request, Response } from "express";
import { getAllPartners, getPartnerBySubdomain } from "@shared/partners";

const router = Router();

const BASE_URL = "https://planthenexttrip.com";
const SITE_NAME = "PlanTheNextTrip";

// =============================================================================
// GET /api/seo/meta/:subdomain
// Returns SEO metadata for a specific partner
// =============================================================================
router.get("/meta/:subdomain", async (req: Request, res: Response) => {
  try {
    const { subdomain } = req.params;
    const locale = (req.query.locale as string) || "en";
    
    const partner = getPartnerBySubdomain(subdomain);
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    
    const tagline = locale === "es"
      ? (partner.branding.tagline_es || partner.branding.tagline || partner.name)
      : (partner.branding.tagline_en || partner.branding.tagline || partner.name);
    
    const description = locale === "es"
      ? `${tagline}. Explora ${partner.featuredTowns?.join(", ") || "Puerto Rico"} con nuestra guia interactiva.`
      : `${tagline}. Explore ${partner.featuredTowns?.join(", ") || "Puerto Rico"} with our interactive guide.`;
    
    const canonicalUrl = `${BASE_URL}/partner/${partner.subdomain}`;
    const image = partner.branding.heroImageUrl || partner.branding.logoUrl || "/og-image.png";
    const fullImageUrl = image.startsWith("http") ? image : `${BASE_URL}${image}`;
    
    res.json({
      title: `${partner.name} | ${SITE_NAME}`,
      description,
      canonicalUrl,
      ogImage: fullImageUrl,
      ogType: "website",
      twitterCard: "summary_large_image",
      locale: locale === "es" ? "es_PR" : "en_US",
      themeColor: `hsl(${partner.branding.primaryColor})`,
      structuredData: {
        "@context": "https://schema.org",
        "@type": "TouristDestination",
        name: partner.name,
        description,
        url: `${BASE_URL}/partner/${partner.subdomain}`,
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
      },
    });
  } catch (error) {
    console.error("Error fetching SEO metadata:", error);
    res.status(500).json({ error: "Failed to generate SEO metadata" });
  }
});

// =============================================================================
// GET /api/seo/sitemap.xml
// Generates XML sitemap for all pages
// =============================================================================
router.get("/sitemap.xml", async (req: Request, res: Response) => {
  try {
    const partners = getAllPartners();
    const now = new Date().toISOString().split("T")[0];
    
    // Static pages
    const staticPages = [
      { url: "/", priority: "1.0", changefreq: "daily" },
      { url: "/destinations", priority: "0.9", changefreq: "weekly" },
      { url: "/plan", priority: "0.8", changefreq: "monthly" },
    ];
    
    // Partner pages
    const partnerPages = partners.map(p => ({
      url: `/partner/${p.subdomain}`,
      priority: "0.8",
      changefreq: "weekly",
    }));
    
    const allPages = [...staticPages, ...partnerPages];
    
    const urls = allPages.map(page => `
    <url>
      <loc>${BASE_URL}${page.url}</loc>
      <lastmod>${now}</lastmod>
      <changefreq>${page.changefreq}</changefreq>
      <priority>${page.priority}</priority>
      <xhtml:link rel="alternate" hreflang="en" href="${BASE_URL}${page.url}?lang=en"/>
      <xhtml:link rel="alternate" hreflang="es" href="${BASE_URL}${page.url}?lang=es"/>
    </url>`).join("");
    
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`;
    
    res.header("Content-Type", "application/xml");
    res.send(sitemap);
  } catch (error) {
    console.error("Error generating sitemap:", error);
    res.status(500).send("Error generating sitemap");
  }
});

// =============================================================================
// GET /api/seo/robots.txt
// Generates robots.txt
// =============================================================================
router.get("/robots.txt", async (req: Request, res: Response) => {
  const robotsTxt = `# PlanTheNextTrip Robots.txt
User-agent: *
Allow: /

# Sitemap
Sitemap: ${BASE_URL}/api/seo/sitemap.xml

# Disallow admin/dashboard areas
Disallow: /admin/
Disallow: /dashboard/
Disallow: /api/

# Allow specific API endpoints for SEO
Allow: /api/seo/sitemap.xml
Allow: /api/seo/robots.txt
`;

  res.header("Content-Type", "text/plain");
  res.send(robotsTxt);
});

// =============================================================================
// GET /api/seo/og-image/:subdomain
// Placeholder for dynamic OG image generation
// =============================================================================
router.get("/og-image/:subdomain", async (req: Request, res: Response) => {
  const { subdomain } = req.params;
  const partner = getPartnerBySubdomain(subdomain);
  
  if (!partner) {
    return res.redirect("/og-image.png");
  }
  
  // Check if partner has a custom hero image
  if (partner.branding.heroImageUrl) {
    return res.redirect(partner.branding.heroImageUrl);
  }
  
  // Fall back to partner logo or default
  if (partner.branding.logoUrl) {
    return res.redirect(partner.branding.logoUrl);
  }
  
  res.redirect("/og-image.png");
  
  /*
   * DYNAMIC OG IMAGE GENERATION (Future):
   * 
   * For fully dynamic OG images, integrate a service like:
   * - Vercel OG (@vercel/og)
   * - Cloudinary
   * - Satori + resvg-js
   * 
   * Example with @vercel/og:
   * ```typescript
   * import { ImageResponse } from '@vercel/og';
   * 
   * return new ImageResponse(
   *   <div style={{ display: 'flex', background: partner.branding.primaryColor }}>
   *     <img src={partner.branding.logoUrl} />
   *     <h1>{partner.name}</h1>
   *   </div>,
   *   { width: 1200, height: 630 }
   * );
   * ```
   */
});

export default router;
