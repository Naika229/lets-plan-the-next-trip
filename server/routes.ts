import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { 
  tripPreferencesSchema, insertInquirySchema,
  collabTrips, tripItems, tripEdits, collabTripMembers, tripInviteTokens, pageViews,
  insertTripItemSchema, tripItemContentSchema, partnerQrCodes, partnerTripTemplates,
  insertPartnerTripTemplateSchema,
  type CollabTrip, type TripItem, type TripEdit, type TripInviteToken, type PartnerTripTemplate
} from "@shared/schema";
import { generateItinerary } from "./openai-helper";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { setupSocketIO, getAuditLogs, exportAuditLogs } from "./socket";
import { db } from "./db";
import { eq, and, asc, desc, sql, count, countDistinct } from "drizzle-orm";
import crypto from "crypto";
import { getAllPartners, getPartnerBySubdomain } from "@shared/partners";

// Partner authentication and dashboard route modules
import partnerRoutes from "./routes/partners";
import dashboardRoutes from "./routes/dashboard";
import analyticsRoutes from "./routes/analytics";
import adminRoutes from "./routes/admin";
import billingRoutes from "./routes/billing";
import notificationsRoutes from "./routes/notifications";
import seoRoutes from "./routes/seo";
import aiRoutes from "./routes/ai";
import marketplaceRoutes from "./routes/marketplace";
import scalingRoutes from "./routes/scaling";
import demoRoutes from "./routes/demo";
import { tenantResolver, requireTenant } from "./middleware/tenantResolver";
import { validateInput, validateInputStrict } from "./middleware/validateInput";
import { globalRateLimit, apiRateLimit, authRateLimit, publicRateLimit } from "./middleware/rateLimit";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import { appConfig, debugLog } from "./config/appConfig";

// Collaborative trip planning rooms
interface TripRoom {
  id: string;
  activities: string[];
  travelers: Set<WebSocket>;
}

const tripRooms = new Map<string, TripRoom>();

// Destination email for inquiries (stored in environment variable)
const INQUIRY_EMAIL = process.env.INQUIRY_EMAIL || "contact@tripplanner.com";

// Real weather data from Open-Meteo API (free, no API key required)
async function getCoordinates(cityName: string): Promise<{ lat: number; lon: number; name: string } | null> {
  try {
    const searchQuery = encodeURIComponent(cityName);
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${searchQuery}&count=1&language=en&format=json`
    );
    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      return {
        lat: result.latitude,
        lon: result.longitude,
        name: result.name
      };
    }
    return null;
  } catch (error) {
    console.error("Geocoding error:", error);
    return null;
  }
}

function getWeatherCondition(weatherCode: number): string {
  // WMO Weather interpretation codes
  const codes: Record<number, string> = {
    0: "Clear",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Foggy",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Light Rain",
    63: "Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Snow",
    75: "Heavy Snow",
    77: "Snow Grains",
    80: "Light Showers",
    81: "Showers",
    82: "Heavy Showers",
    85: "Light Snow Showers",
    86: "Snow Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Thunderstorm with Heavy Hail"
  };
  return codes[weatherCode] || "Clear";
}

// Extract the primary location from complex destination strings
function extractPrimaryLocation(destination: string): string {
  // Split on common separators: →, ->, -, to, and
  let primary = destination.split(/\s*[→\->\|]\s*/)[0].trim();
  
  // Clean up "to" separators
  primary = primary.split(/\s+to\s+/i)[0].trim();
  
  // If still complex, take just the first part before comma if it's a city name
  // But keep "City, Country" or "City, State" format
  const parts = primary.split(",");
  if (parts.length > 2) {
    primary = parts.slice(0, 2).join(",").trim();
  }
  
  return primary || destination;
}

// Puerto Rico specific coordinates for accurate weather
const puertoRicoCoords: Record<string, { lat: number; lon: number }> = {
  "san juan": { lat: 18.4655, lon: -66.1057 },
  "ponce": { lat: 18.0111, lon: -66.6141 },
  "mayaguez": { lat: 18.2013, lon: -67.1397 },
  "caguas": { lat: 18.2341, lon: -66.0485 },
  "arecibo": { lat: 18.4725, lon: -66.7156 },
  "bayamon": { lat: 18.3994, lon: -66.1553 },
  "carolina": { lat: 18.3811, lon: -65.9572 },
  "guaynabo": { lat: 18.3577, lon: -66.1106 },
  "santa isabel": { lat: 17.9664, lon: -66.4050 },
  "salinas": { lat: 17.9753, lon: -66.2977 },
  "san german": { lat: 18.0830, lon: -67.0352 },
  "rincon": { lat: 18.3402, lon: -67.2500 },
  "fajardo": { lat: 18.3258, lon: -65.6525 },
  "humacao": { lat: 18.1497, lon: -65.8278 },
  "vieques": { lat: 18.1263, lon: -65.4400 },
  "culebra": { lat: 18.3108, lon: -65.3028 },
  "aguadilla": { lat: 18.4277, lon: -67.1542 },
  "isabela": { lat: 18.5000, lon: -67.0244 },
  "cabo rojo": { lat: 18.0866, lon: -67.1457 },
  "lajas": { lat: 18.0497, lon: -67.0594 },
  "puerto rico": { lat: 18.2208, lon: -66.5901 },
};

function getPuertoRicoCoords(destination: string): { lat: number; lon: number; name: string } | null {
  const lower = destination.toLowerCase();
  
  for (const [city, coords] of Object.entries(puertoRicoCoords)) {
    if (lower.includes(city)) {
      return { ...coords, name: city.charAt(0).toUpperCase() + city.slice(1) };
    }
  }
  
  // Default to San Juan for any Puerto Rico destination
  if (lower.includes("puerto rico") || lower.includes("pr")) {
    return { ...puertoRicoCoords["san juan"], name: "San Juan" };
  }
  
  return null;
}

async function fetchRealWeather(destination: string, startDate: string) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  try {
    // Extract the primary location from complex strings
    const primaryLocation = extractPrimaryLocation(destination);
    
    // Check for Puerto Rico locations first (more accurate than geocoding)
    let coords = getPuertoRicoCoords(destination);
    
    // If not PR, try geocoding the primary location
    if (!coords) {
      coords = await getCoordinates(primaryLocation);
    }
    
    if (!coords) {
      console.log(`Could not geocode "${primaryLocation}" (from "${destination}"), using fallback`);
      return generateFallbackWeather(destination, startDate);
    }
    
    console.log(`Weather for "${destination}" -> using coords for "${coords.name}" (${coords.lat}, ${coords.lon})`);
    
    // Fetch weather from Open-Meteo
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,relative_humidity_2m_mean,wind_speed_10m_max,weather_code&temperature_unit=fahrenheit&wind_speed_unit=kmh&timezone=auto&forecast_days=7`;
    
    const response = await fetch(weatherUrl);
    const data = await response.json();
    
    if (!data.daily) {
      return generateFallbackWeather(destination, startDate);
    }
    
    return data.daily.time.map((date: string, i: number) => {
      const dateObj = new Date(date);
      const condition = getWeatherCondition(data.daily.weather_code[i]);
      
      return {
        date,
        dayName: dayNames[dateObj.getDay()],
        tempHigh: Math.round(data.daily.temperature_2m_max[i]),
        tempLow: Math.round(data.daily.temperature_2m_min[i]),
        condition,
        icon: condition.toLowerCase().includes("rain") || condition.toLowerCase().includes("shower") ? "cloud-rain" : 
              condition.toLowerCase().includes("cloud") || condition.toLowerCase().includes("overcast") ? "cloud" :
              condition.toLowerCase().includes("snow") ? "snowflake" :
              condition.toLowerCase().includes("thunder") ? "cloud-lightning" : "sun",
        precipitation: data.daily.precipitation_probability_max[i] || 0,
        humidity: Math.round(data.daily.relative_humidity_2m_mean[i]) || 65,
        windSpeed: Math.round(data.daily.wind_speed_10m_max[i]) || 10,
      };
    });
  } catch (error) {
    console.error("Weather API error:", error);
    return generateFallbackWeather(destination, startDate);
  }
}

function generateFallbackWeather(destination: string, startDate: string) {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  // Default tropical weather for Puerto Rico destinations
  const isTropical = destination.toLowerCase().includes("puerto rico") || 
                     destination.toLowerCase().includes("santa isabel") ||
                     destination.toLowerCase().includes("san juan");
  
  const baseHigh = isTropical ? 85 : 70;
  const baseLow = isTropical ? 75 : 55;
  
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate || new Date().toISOString());
    date.setDate(date.getDate() + i);
    const variation = Math.round((Math.random() - 0.5) * 6);
    
    return {
      date: date.toISOString().split("T")[0],
      dayName: dayNames[date.getDay()],
      tempHigh: baseHigh + variation,
      tempLow: baseLow + variation,
      condition: isTropical ? "Partly Cloudy" : "Clear",
      icon: "sun",
      precipitation: Math.round(Math.random() * 30),
      humidity: isTropical ? 75 : 55,
      windSpeed: Math.round(10 + Math.random() * 10),
    };
  });
}

function generateMockCurrency(destination: string) {
  const currencyMap: Record<string, { code: string; name: string; rate: number; symbol: string }> = {
    "France": { code: "EUR", name: "Euro", rate: 0.92, symbol: "€" },
    "Japan": { code: "JPY", name: "Japanese Yen", rate: 149.50, symbol: "¥" },
    "United Kingdom": { code: "GBP", name: "British Pound", rate: 0.79, symbol: "£" },
    "Thailand": { code: "THB", name: "Thai Baht", rate: 35.50, symbol: "฿" },
    "Indonesia": { code: "IDR", name: "Indonesian Rupiah", rate: 15600, symbol: "Rp" },
    "UAE": { code: "AED", name: "UAE Dirham", rate: 3.67, symbol: "د.إ" },
    "Australia": { code: "AUD", name: "Australian Dollar", rate: 1.53, symbol: "A$" },
    "Mexico": { code: "MXN", name: "Mexican Peso", rate: 17.20, symbol: "$" },
    "default": { code: "EUR", name: "Euro", rate: 0.92, symbol: "€" },
  };

  const country = destination.split(",")[1]?.trim() || "default";
  return currencyMap[country] || currencyMap["default"];
}

// Town-specific video content for Puerto Rico municipalities
const townVideoContent: Record<string, { attractions: string[]; food: string[]; activities: string[] }> = {
  "San Juan": {
    attractions: ["Old San Juan Walking Tour", "El Morro Fort History", "La Fortaleza Governor's Mansion"],
    food: ["Mofongo in Old San Juan", "Best Piraguas Spots", "Local Lechon Experience"],
    activities: ["Condado Beach Guide", "Santurce Art District", "Bioluminescent Bay Night Tour"]
  },
  "Ponce": {
    attractions: ["Ponce Historic District", "Parque de Bombas Visit", "Ponce Museum of Art"],
    food: ["Ponce Plaza Food Tour", "King's Cream Ice Cream", "Local Seafood Restaurants"],
    activities: ["Hacienda Buena Vista Tour", "Caja de Muertos Island", "La Guancha Boardwalk"]
  },
  "Rincon": {
    attractions: ["Rincon Lighthouse", "Domes Beach Surfing", "Steps Beach Snorkeling"],
    food: ["Sunset Dining Rincon", "Fresh Seafood Shacks", "Beachfront Restaurant Guide"],
    activities: ["Whale Watching Season", "Surf Lessons Rincon", "Tres Palmas Reserve"]
  },
  "Vieques": {
    attractions: ["Mosquito Bay Bioluminescence", "Black Sand Beach", "Sun Bay Beach"],
    food: ["Vieques Local Cuisine", "Fresh Fish Restaurants", "Island Food Tour"],
    activities: ["Wild Horse Encounters", "Snorkeling Blue Beach", "Fort Conde de Mirasol"]
  },
  "Culebra": {
    attractions: ["Flamenco Beach Paradise", "Culebrita Island Day Trip", "Tamarindo Beach"],
    food: ["Culebra Seafood Spots", "Local Kiosk Food", "Island Dining Guide"],
    activities: ["Snorkeling Carlos Rosario", "Kayaking Culebra", "Sea Turtle Watching"]
  },
  "Fajardo": {
    attractions: ["Las Cabezas de San Juan", "Laguna Grande Bio Bay", "Seven Seas Beach"],
    food: ["Fajardo Seafood Restaurants", "La Estacion Food Court", "Local Frituras"],
    activities: ["Kayaking Bio Bay", "Icacos Island Trip", "El Yunque Access"]
  },
  "Santa Isabel": {
    attractions: ["Malecon Santa Isabel", "Plaza de Santa Isabel Tour", "Iglesia Catolica Visit"],
    food: ["Bahia de Rincon Seafood", "Local Lechoneras", "Traditional PR Cuisine"],
    activities: ["Playa Jauca Beach Day", "Fishing in Santa Isabel", "Historic Town Walk"]
  },
  "Cabo Rojo": {
    attractions: ["Los Morrillos Lighthouse", "Salt Flats Pink Lakes", "Playa Sucia Beach"],
    food: ["Joyuda Restaurant Row", "Fresh Oysters Cabo Rojo", "Seafood by the Coast"],
    activities: ["Boqueron Beach", "Wildlife Refuge Hiking", "Sunset at Faro"]
  },
  "Mayaguez": {
    attractions: ["Mayaguez Zoo", "Plaza Colon Downtown", "Tropical Agriculture Station"],
    food: ["Brazo Gitano Bakeries", "Mayaguez Food Scene", "University Area Eats"],
    activities: ["Mona Island Expedition", "Tres Hermanos Beach", "Coffee Hacienda Tour"]
  },
  "Arecibo": {
    attractions: ["Arecibo Lighthouse Park", "Cueva del Indio", "Former Observatory Site"],
    food: ["Arecibo Dining Guide", "Local Bakeries", "Coastal Restaurants"],
    activities: ["Cave Exploration", "Rio Camuy Caves", "Surfing Arecibo"]
  }
};

function generateMockVideos(destination: string) {
  const city = destination.split(",")[0].trim();
  
  // Get town-specific content or use generic content
  const townContent = townVideoContent[city] || {
    attractions: [`${city} Travel Guide`, `${city} Hidden Gems`, `${city} Must-See Places`],
    food: [`${city} Food Tour`, `${city} Local Cuisine`, `${city} Best Restaurants`],
    activities: [`${city} Walking Tour`, `${city} Day Trip`, `${city} Adventure Guide`]
  };

  const thumbnails = {
    travel: [
      "https://images.unsplash.com/photo-1579687196544-08ae57ab5966?w=640&q=80",
      "https://images.unsplash.com/photo-1580974928064-f0aeef70895a?w=640&q=80",
      "https://images.unsplash.com/photo-1548444461-bbff8c1c0400?w=640&q=80",
    ],
    food: [
      "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=640&q=80",
      "https://images.unsplash.com/photo-1551218808-94e220e084d2?w=640&q=80",
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=640&q=80",
    ],
    places: [
      "https://images.unsplash.com/photo-1570368294018-47bb089e8e88?w=640&q=80",
      "https://images.unsplash.com/photo-1578469550956-0e16b69c6a3d?w=640&q=80",
      "https://images.unsplash.com/photo-1586180369037-6c21e4fdb2f0?w=640&q=80",
    ]
  };

  const videos: any[] = [];
  
  // Add attraction videos
  townContent.attractions.forEach((title, i) => {
    videos.push({
      id: `${city.toLowerCase().replace(/\s+/g, '-')}-travel-${i + 1}`,
      title: `${title} - ${city}, Puerto Rico ${new Date().getFullYear()}`,
      thumbnail: thumbnails.travel[i % thumbnails.travel.length],
      channelName: "Puerto Rico Travel Guide",
      duration: `${10 + Math.floor(Math.random() * 15)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      viewCount: `${Math.floor(50 + Math.random() * 500)}K`,
      publishedAt: `${Math.floor(1 + Math.random() * 11)} months ago`,
      category: "travel",
    });
  });
  
  // Add food videos
  townContent.food.forEach((title, i) => {
    videos.push({
      id: `${city.toLowerCase().replace(/\s+/g, '-')}-food-${i + 1}`,
      title: `${title} - ${city}, Puerto Rico`,
      thumbnail: thumbnails.food[i % thumbnails.food.length],
      channelName: "Puerto Rico Food Explorer",
      duration: `${8 + Math.floor(Math.random() * 12)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      viewCount: `${Math.floor(30 + Math.random() * 300)}K`,
      publishedAt: `${Math.floor(1 + Math.random() * 11)} months ago`,
      category: "food",
    });
  });
  
  // Add activity videos
  townContent.activities.forEach((title, i) => {
    videos.push({
      id: `${city.toLowerCase().replace(/\s+/g, '-')}-places-${i + 1}`,
      title: `${title} - ${city}, Puerto Rico`,
      thumbnail: thumbnails.places[i % thumbnails.places.length],
      channelName: "Explore Puerto Rico",
      duration: `${12 + Math.floor(Math.random() * 18)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      viewCount: `${Math.floor(40 + Math.random() * 400)}K`,
      publishedAt: `${Math.floor(1 + Math.random() * 11)} months ago`,
      category: "places",
    });
  });

  return videos;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Set up Socket.IO for real-time collaboration
  const io = setupSocketIO(httpServer);
  
  // ========== SECURITY MIDDLEWARE (MUST BE FIRST) ==========
  // Apply global rate limiting in launch mode
  if (appConfig.launchMode) {
    debugLog("Launch mode enabled - applying production security middleware");
    app.use(globalRateLimit);
  }
  
  // Apply input validation to all API routes BEFORE route handlers
  app.use("/api", validateInput);
  
  // Apply API rate limiting
  app.use("/api", apiRateLimit);
  
  // Apply stricter rate limiting and validation to auth routes
  app.use("/api/admin/login", authRateLimit, validateInputStrict);
  app.use("/api/partners/login", authRateLimit, validateInputStrict);
  app.use("/api/billing", validateInputStrict);
  
  // Apply tenant resolver to partner-scoped routes
  app.use("/api/partner", tenantResolver);
  app.use("/api/dashboard", tenantResolver);
  app.use("/api/analytics", tenantResolver);
  app.use("/api/billing", tenantResolver);
  
  // ========== AUTHENTICATION SETUP ==========
  // Set up authentication
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // ========== MODULAR ROUTE MODULES ==========
  // Partner authentication (register, login, me, logout)
  app.use("/api/partners", partnerRoutes);
  // Partner dashboard (summary, QR stats, visitors)
  app.use("/api/dashboard", dashboardRoutes);
  // Analytics tracking and retrieval
  app.use("/api/analytics", analyticsRoutes);
  // Admin panel (founder-only access)
  app.use("/api/admin", adminRoutes);
  // Billing and subscription management
  app.use("/api/billing", billingRoutes);
  
  // Notifications routes (email/SMS placeholder system)
  app.use("/api/notifications", notificationsRoutes);
  
  // SEO routes (sitemap, robots.txt, meta API)
  app.use("/api/seo", seoRoutes);
  app.use("/api/ai", aiRoutes);
  // Alias for partner AI template endpoint
  app.use("/api/partner", aiRoutes);
  app.use("/api/marketplace", marketplaceRoutes);
  app.use("/api/scaling", scalingRoutes);
  app.use("/api/demo", demoRoutes);
  
  // ========== PARTNER API ROUTES ==========
  
  // Get current partner from subdomain/query param
  app.get("/api/partner", (req, res) => {
    res.json({
      partner: req.partner || null,
      isPartnerSite: req.isPartnerSite || false,
    });
  });
  
  // Get all partners (for admin)
  app.get("/api/partners", (req, res) => {
    res.json(getAllPartners());
  });
  
  // Get partner by subdomain
  app.get("/api/partners/:subdomain", (req, res) => {
    const partner = getPartnerBySubdomain(req.params.subdomain);
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }
    res.json(partner);
  });
  
  // ========== QR CODE REDIRECT ==========
  // Handle QR code scans - redirect to target URL and increment scan count
  app.get("/qr/:code", async (req, res) => {
    try {
      const { code } = req.params;
      
      // Look up the QR code by short code
      const [qrCode] = await db
        .select()
        .from(partnerQrCodes)
        .where(eq(partnerQrCodes.shortCode, code))
        .limit(1);
      
      if (!qrCode) {
        // QR code not found - redirect to home page
        return res.redirect("/");
      }
      
      // Increment scan count and update last scanned timestamp
      await db
        .update(partnerQrCodes)
        .set({
          scanCount: sql`${partnerQrCodes.scanCount} + 1`,
          lastScannedAt: new Date(),
        })
        .where(eq(partnerQrCodes.id, qrCode.id));
      
      // Extract path from targetUrl for relative redirect
      // This ensures QR scans work in both dev and production
      let redirectPath = qrCode.targetUrl;
      try {
        const url = new URL(qrCode.targetUrl);
        redirectPath = url.pathname + url.search + url.hash;
      } catch {
        // If URL parsing fails, use as-is (might already be a path)
      }
      
      // Redirect to the target path
      res.redirect(redirectPath);
    } catch (error) {
      console.error("QR redirect error:", error);
      // On error, redirect to home
      res.redirect("/");
    }
  });
  
  // ========== PARTNER TRIP TEMPLATES API ==========
  
  // Get all templates for a partner (public - for guest browsing)
  app.get("/api/partner-templates/partner/:partnerId", async (req, res) => {
    try {
      const { partnerId } = req.params;
      const { published } = req.query;
      
      let query = db.select().from(partnerTripTemplates)
        .where(eq(partnerTripTemplates.partnerId, partnerId));
      
      // If published=true, only return published templates (for guest view)
      if (published === "true") {
        query = db.select().from(partnerTripTemplates)
          .where(and(
            eq(partnerTripTemplates.partnerId, partnerId),
            eq(partnerTripTemplates.isPublished, true)
          ));
      }
      
      const templates = await query.orderBy(desc(partnerTripTemplates.createdAt));
      res.json(templates);
    } catch (error) {
      console.error("Error fetching partner templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });
  
  // Get a single template by ID
  app.get("/api/partner-templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      const [template] = await db.select().from(partnerTripTemplates)
        .where(eq(partnerTripTemplates.id, id));
      
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      // Increment view count
      await db.update(partnerTripTemplates)
        .set({ viewCount: sql`${partnerTripTemplates.viewCount} + 1` })
        .where(eq(partnerTripTemplates.id, id));
      
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ error: "Failed to fetch template" });
    }
  });
  
  // Create a new template
  app.post("/api/partner-templates", async (req, res) => {
    try {
      const parseResult = insertPartnerTripTemplateSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid template data", details: parseResult.error.errors });
      }
      
      const [template] = await db.insert(partnerTripTemplates)
        .values(parseResult.data)
        .returning();
      
      res.json(template);
    } catch (error) {
      console.error("Error creating template:", error);
      res.status(500).json({ error: "Failed to create template" });
    }
  });
  
  // Update a template
  app.put("/api/partner-templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const [template] = await db.update(partnerTripTemplates)
        .set({ ...updateData, updatedAt: new Date() })
        .where(eq(partnerTripTemplates.id, id))
        .returning();
      
      if (!template) {
        return res.status(404).json({ error: "Template not found" });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error updating template:", error);
      res.status(500).json({ error: "Failed to update template" });
    }
  });
  
  // Delete a template
  app.delete("/api/partner-templates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      
      await db.delete(partnerTripTemplates)
        .where(eq(partnerTripTemplates.id, id));
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting template:", error);
      res.status(500).json({ error: "Failed to delete template" });
    }
  });
  
  // Track when a guest uses a template
  app.post("/api/partner-templates/:id/use", async (req, res) => {
    try {
      const { id } = req.params;
      
      // Increment use count
      await db.update(partnerTripTemplates)
        .set({ useCount: sql`${partnerTripTemplates.useCount} + 1` })
        .where(eq(partnerTripTemplates.id, id));
      
      // Get the template data to return
      const [template] = await db.select().from(partnerTripTemplates)
        .where(eq(partnerTripTemplates.id, id));
      
      res.json(template);
    } catch (error) {
      console.error("Error using template:", error);
      res.status(500).json({ error: "Failed to use template" });
    }
  });
  
  // AI-generate a trip template
  app.post("/api/partner-templates/ai-generate", async (req, res) => {
    try {
      const { destination, duration, category, partnerId } = req.body;
      
      if (!destination || !duration || !partnerId) {
        return res.status(400).json({ error: "Missing required fields: destination, duration, partnerId" });
      }
      
      const { generateItinerary } = await import("./openai-helper");
      
      // Generate itinerary using AI
      const today = new Date();
      const startDate = today.toISOString().split("T")[0];
      const endDate = new Date(today.getTime() + (duration - 1) * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      
      const categoryToStyle: Record<string, string[]> = {
        adventure: ["adventure", "nature"],
        relaxation: ["relaxation"],
        cultural: ["cultural"],
        family: ["family"],
        romantic: ["romantic"],
        general: ["relaxation"],
      };
      
      const itineraryResult = await generateItinerary({
        destination,
        departureCity: "Local",
        startDate,
        endDate,
        budget: "moderate",
        travelStyle: categoryToStyle[category] || ["relaxation"],
        interests: ["sightseeing", "local experiences"],
        travelers: 2,
      });
      
      // Transform AI result to template format
      const templateItinerary = itineraryResult.days.map(day => ({
        day: day.day,
        title: day.title,
        activities: day.activities.map(act => ({
          id: act.id,
          time: act.time,
          title: act.title,
          description: act.description,
          location: act.location,
          duration: act.duration,
          type: act.type,
          estimatedCost: act.estimatedCost,
        })),
      }));
      
      res.json({
        success: true,
        itinerary: templateItinerary,
        title: `${destination} ${duration}-Day ${category.charAt(0).toUpperCase() + category.slice(1)} Escape`,
        description: `AI-generated ${duration}-day itinerary for ${destination} featuring ${category} experiences.`,
      });
    } catch (error) {
      console.error("Error generating AI template:", error);
      res.status(500).json({ error: "Failed to generate template with AI" });
    }
  });
  
  // ========== COLLABORATIVE TRIP API ROUTES ==========
  
  // Validation schemas for collaborative trips
  const createCollabTripSchema = z.object({
    title: z.string().min(1).max(200).optional(),
    destination: z.string().min(1).max(200).optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    ownerId: z.string().min(1),
    partnerCode: z.string().optional(),
  });
  
  const addMemberSchema = z.object({
    userId: z.string().optional(),
    email: z.string().email().optional(),
    displayName: z.string().optional(),
    role: z.enum(["admin", "traveler", "viewer"]).default("traveler"),
  });
  
  const updateMemberRoleSchema = z.object({
    role: z.enum(["admin", "traveler", "viewer"]),
  });
  
  // Create a new collaborative trip
  app.post("/api/collab-trips", async (req, res) => {
    try {
      const parseResult = createCollabTripSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid request data", details: parseResult.error.errors });
      }
      
      const { title, destination, startDate, endDate, ownerId, partnerCode } = parseResult.data;
      
      const [trip] = await db.insert(collabTrips).values({
        title: title || "New Trip",
        destination,
        startDate,
        endDate,
        ownerId,
        partnerCode,
      }).returning();
      
      // Add owner as admin member
      if (ownerId) {
        await db.insert(collabTripMembers).values({
          tripId: trip.id,
          userId: ownerId,
          role: "admin",
        });
      }
      
      res.json(trip);
    } catch (error) {
      console.error("Error creating collab trip:", error);
      res.status(500).json({ error: "Failed to create trip" });
    }
  });
  
  // Get collaborative trip by ID - PUBLIC ACCESS, no rate limit for shared viewing
  app.get("/api/collab-trips/:tripId", publicRateLimit, async (req, res) => {
    try {
      const { tripId } = req.params;
      
      const [trip] = await db.select().from(collabTrips).where(eq(collabTrips.id, tripId));
      
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      const items = await db
        .select()
        .from(tripItems)
        .where(eq(tripItems.tripId, tripId))
        .orderBy(asc(tripItems.dayIndex), asc(tripItems.position));
      
      const members = await db
        .select()
        .from(collabTripMembers)
        .where(eq(collabTripMembers.tripId, tripId));
      
      res.json({ trip, items, members });
    } catch (error) {
      console.error("Error fetching collab trip:", error);
      res.status(500).json({ error: "Failed to fetch trip" });
    }
  });
  
  // Get trip by partner code (for QR codes / subdomains) - PUBLIC ACCESS, no rate limit
  app.get("/api/collab-trips/partner/:partnerCode", publicRateLimit, async (req, res) => {
    try {
      const { partnerCode } = req.params;
      
      const [trip] = await db
        .select()
        .from(collabTrips)
        .where(eq(collabTrips.partnerCode, partnerCode));
      
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      const items = await db
        .select()
        .from(tripItems)
        .where(eq(tripItems.tripId, trip.id))
        .orderBy(asc(tripItems.dayIndex), asc(tripItems.position));
      
      res.json({ trip, items, embedEnabled: trip.embedEnabled });
    } catch (error) {
      console.error("Error fetching partner trip:", error);
      res.status(500).json({ error: "Failed to fetch trip" });
    }
  });
  
  // Get read-only embed view for hotels/resorts - PUBLIC ACCESS, no rate limit
  app.get("/api/embed/:tripId", publicRateLimit, async (req, res) => {
    try {
      const { tripId } = req.params;
      
      const [trip] = await db
        .select()
        .from(collabTrips)
        .where(and(
          eq(collabTrips.id, tripId),
          eq(collabTrips.embedEnabled, true)
        ));
      
      if (!trip) {
        return res.status(404).json({ error: "Embed not available" });
      }
      
      const items = await db
        .select()
        .from(tripItems)
        .where(eq(tripItems.tripId, tripId))
        .orderBy(asc(tripItems.dayIndex), asc(tripItems.position));
      
      res.json({ trip, items, readOnly: true });
    } catch (error) {
      console.error("Error fetching embed:", error);
      res.status(500).json({ error: "Failed to fetch embed" });
    }
  });
  
  // Export audit logs for compliance
  app.get("/api/collab-trips/:tripId/audit-logs", async (req, res) => {
    try {
      const { tripId } = req.params;
      const limit = parseInt(req.query.limit as string) || 100;
      
      const logs = await getAuditLogs(tripId, limit);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      res.status(500).json({ error: "Failed to fetch audit logs" });
    }
  });
  
  // Export audit logs as downloadable JSON
  app.get("/api/collab-trips/:tripId/audit-logs/export", async (req, res) => {
    try {
      const { tripId } = req.params;
      
      const logsJson = await exportAuditLogs(tripId);
      
      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", `attachment; filename=audit-logs-${tripId}.json`);
      res.send(logsJson);
    } catch (error) {
      console.error("Error exporting audit logs:", error);
      res.status(500).json({ error: "Failed to export audit logs" });
    }
  });
  
  // Add member to collaborative trip
  app.post("/api/collab-trips/:tripId/members", async (req, res) => {
    try {
      const { tripId } = req.params;
      
      const parseResult = addMemberSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid request data", details: parseResult.error.errors });
      }
      
      const { userId, email, displayName, role } = parseResult.data;
      
      const [member] = await db.insert(collabTripMembers).values({
        tripId,
        userId,
        email,
        displayName,
        role,
      }).returning();
      
      res.json(member);
    } catch (error) {
      console.error("Error adding member:", error);
      res.status(500).json({ error: "Failed to add member" });
    }
  });
  
  // Update member role
  app.patch("/api/collab-trips/:tripId/members/:memberId", async (req, res) => {
    try {
      const { tripId, memberId } = req.params;
      
      const parseResult = updateMemberRoleSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid role value", details: parseResult.error.errors });
      }
      
      const { role } = parseResult.data;
      
      const [member] = await db
        .update(collabTripMembers)
        .set({ role })
        .where(and(
          eq(collabTripMembers.id, memberId),
          eq(collabTripMembers.tripId, tripId)
        ))
        .returning();
      
      if (!member) {
        return res.status(404).json({ error: "Member not found" });
      }
      
      res.json(member);
    } catch (error) {
      console.error("Error updating member:", error);
      res.status(500).json({ error: "Failed to update member" });
    }
  });
  
  // Generate QR code join link
  app.post("/api/collab-trips/:tripId/generate-qr", async (req, res) => {
    try {
      const { tripId } = req.params;
      
      // Generate a unique partner code for QR access
      const partnerCode = `qr-${tripId.substring(0, 8)}-${Date.now().toString(36)}`;
      
      await db
        .update(collabTrips)
        .set({ partnerCode })
        .where(eq(collabTrips.id, tripId));
      
      const baseUrl = process.env.REPLIT_DOMAINS?.split(",")[0] || req.get("host") || "localhost:5000";
      const joinUrl = `https://${baseUrl}/join/${partnerCode}`;
      
      res.json({ partnerCode, joinUrl });
    } catch (error) {
      console.error("Error generating QR code:", error);
      res.status(500).json({ error: "Failed to generate QR code" });
    }
  });

  // ========== INVITE TOKEN ENDPOINTS ==========
  
  // Create invite link with specific role (REQUIRES AUTHENTICATION)
  const createInviteSchema = z.object({
    role: z.enum(["admin", "traveler", "viewer"]).default("traveler"),
    maxUses: z.number().min(1).optional(),
    expiresInHours: z.number().min(1).optional(),
  });
  
  app.post("/api/collab-trips/:tripId/invites", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId } = req.params;
      
      // SECURITY: Get user from session, not from client
      const createdById = req.user?.claims?.sub;
      const createdByName = req.user?.claims?.first_name || req.user?.claims?.username;
      
      if (!createdById) {
        return res.status(401).json({ error: "Authentication required" });
      }
      
      const parseResult = createInviteSchema.safeParse(req.body);
      if (!parseResult.success) {
        return res.status(400).json({ error: "Invalid request data", details: parseResult.error.errors });
      }
      
      const { role, maxUses, expiresInHours } = parseResult.data;
      
      // Verify trip exists
      const [trip] = await db.select().from(collabTrips).where(eq(collabTrips.id, tripId));
      if (!trip) {
        return res.status(404).json({ error: "Trip not found" });
      }
      
      // SECURITY: Only admins can create invite links
      const [creatorMember] = await db
        .select()
        .from(collabTripMembers)
        .where(and(
          eq(collabTripMembers.tripId, tripId),
          eq(collabTripMembers.userId, createdById)
        ));
      
      if (!creatorMember || creatorMember.role !== "admin") {
        return res.status(403).json({ error: "Only trip admins can create invite links" });
      }
      
      // Generate unique token
      const token = `inv-${tripId.substring(0, 8)}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 8)}`;
      
      // Calculate expiration if provided
      const expiresAt = expiresInHours 
        ? new Date(Date.now() + expiresInHours * 60 * 60 * 1000)
        : null;
      
      const [invite] = await db.insert(tripInviteTokens).values({
        tripId,
        token,
        role,
        maxUses: maxUses ?? null,
        expiresAt,
        createdById,
        createdByName: createdByName || null,
      }).returning();
      
      const baseUrl = process.env.REPLIT_DOMAINS?.split(",")[0] || req.get("host") || "localhost:5000";
      const inviteUrl = `https://${baseUrl}/join/invite/${token}`;
      
      res.json({ 
        invite,
        inviteUrl,
        role,
      });
    } catch (error) {
      console.error("Error creating invite:", error);
      res.status(500).json({ error: "Failed to create invite" });
    }
  });
  
  // Get all active invites for a trip
  app.get("/api/collab-trips/:tripId/invites", async (req, res) => {
    try {
      const { tripId } = req.params;
      
      const invites = await db
        .select()
        .from(tripInviteTokens)
        .where(and(
          eq(tripInviteTokens.tripId, tripId),
          eq(tripInviteTokens.isActive, true)
        ))
        .orderBy(desc(tripInviteTokens.createdAt));
      
      res.json(invites);
    } catch (error) {
      console.error("Error fetching invites:", error);
      res.status(500).json({ error: "Failed to fetch invites" });
    }
  });
  
  // Validate and use invite token (returns role to assign) - PUBLIC ACCESS, no rate limit
  app.get("/api/invites/:token", publicRateLimit, async (req, res) => {
    try {
      const { token } = req.params;
      
      const [invite] = await db
        .select()
        .from(tripInviteTokens)
        .where(eq(tripInviteTokens.token, token));
      
      if (!invite) {
        return res.status(404).json({ error: "Invite not found", valid: false });
      }
      
      // Check if active
      if (!invite.isActive) {
        return res.status(410).json({ error: "Invite has been revoked", valid: false });
      }
      
      // Check expiration
      if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
        return res.status(410).json({ error: "Invite has expired", valid: false });
      }
      
      // Check max uses
      if (invite.maxUses !== null && (invite.usedCount ?? 0) >= invite.maxUses) {
        return res.status(410).json({ error: "Invite has reached maximum uses", valid: false });
      }
      
      // Get trip info
      const [trip] = await db.select().from(collabTrips).where(eq(collabTrips.id, invite.tripId));
      
      res.json({
        valid: true,
        tripId: invite.tripId,
        tripTitle: trip?.title || "Trip",
        role: invite.role,
        token: invite.token,
      });
    } catch (error) {
      console.error("Error validating invite:", error);
      res.status(500).json({ error: "Failed to validate invite", valid: false });
    }
  });
  
  // Use invite token (increment usage count) - REQUIRES AUTHENTICATION
  app.post("/api/invites/:token/use", isAuthenticated, async (req: any, res) => {
    try {
      const { token } = req.params;
      
      // SECURITY: Get user from session, not from client
      const userId = req.user?.claims?.sub;
      const userName = req.user?.claims?.first_name || req.user?.claims?.username;
      
      if (!userId) {
        return res.status(401).json({ error: "Authentication required", success: false });
      }
      
      const [invite] = await db
        .select()
        .from(tripInviteTokens)
        .where(eq(tripInviteTokens.token, token));
      
      if (!invite || !invite.isActive) {
        return res.status(404).json({ error: "Invalid invite", success: false });
      }
      
      // Check expiration
      if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
        return res.status(410).json({ error: "Invite has expired", success: false });
      }
      
      // Check max uses
      if (invite.maxUses !== null && (invite.usedCount ?? 0) >= invite.maxUses) {
        return res.status(410).json({ error: "Invite has reached maximum uses", success: false });
      }
      
      // Check if user is already a member
      const [existingMember] = await db
        .select()
        .from(collabTripMembers)
        .where(and(
          eq(collabTripMembers.tripId, invite.tripId),
          eq(collabTripMembers.userId, userId)
        ));
      
      if (existingMember) {
        // SECURITY: Only upgrade once per invite per user - check if already at or above invite level
        const roleHierarchy = { admin: 3, traveler: 2, viewer: 1 };
        const currentLevel = roleHierarchy[existingMember.role as keyof typeof roleHierarchy] || 1;
        const inviteLevel = roleHierarchy[invite.role as keyof typeof roleHierarchy] || 1;
        
        if (inviteLevel > currentLevel) {
          await db
            .update(collabTripMembers)
            .set({ role: invite.role })
            .where(eq(collabTripMembers.id, existingMember.id));
          
          // Increment usage count only when role is actually upgraded
          await db
            .update(tripInviteTokens)
            .set({ usedCount: (invite.usedCount ?? 0) + 1 })
            .where(eq(tripInviteTokens.id, invite.id));
        }
        
        return res.json({
          success: true,
          tripId: invite.tripId,
          role: inviteLevel > currentLevel ? invite.role : existingMember.role,
          upgraded: inviteLevel > currentLevel,
        });
      }
      
      // Create new member with invite role
      const [member] = await db.insert(collabTripMembers).values({
        tripId: invite.tripId,
        userId,
        displayName: userName || null,
        role: invite.role,
      }).returning();
      
      // Increment usage count for new member
      await db
        .update(tripInviteTokens)
        .set({ usedCount: (invite.usedCount ?? 0) + 1 })
        .where(eq(tripInviteTokens.id, invite.id));
      
      res.json({
        success: true,
        tripId: invite.tripId,
        role: invite.role,
        member,
      });
    } catch (error) {
      console.error("Error using invite:", error);
      res.status(500).json({ error: "Failed to use invite", success: false });
    }
  });
  
  // Revoke invite - REQUIRES AUTHENTICATION, only admins can revoke
  app.delete("/api/collab-trips/:tripId/invites/:inviteId", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId, inviteId } = req.params;
      
      // SECURITY: Get user from session
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "Authentication required" });
      }
      
      // SECURITY: Only admins can revoke invites
      const [member] = await db
        .select()
        .from(collabTripMembers)
        .where(and(
          eq(collabTripMembers.tripId, tripId),
          eq(collabTripMembers.userId, userId)
        ));
      
      if (!member || member.role !== "admin") {
        return res.status(403).json({ error: "Only trip admins can revoke invites" });
      }
      
      const [invite] = await db
        .update(tripInviteTokens)
        .set({ isActive: false })
        .where(and(
          eq(tripInviteTokens.id, inviteId),
          eq(tripInviteTokens.tripId, tripId)
        ))
        .returning();
      
      if (!invite) {
        return res.status(404).json({ error: "Invite not found" });
      }
      
      res.json({ success: true, invite });
    } catch (error) {
      console.error("Error revoking invite:", error);
      res.status(500).json({ error: "Failed to revoke invite" });
    }
  });
  
  // Main trip planning endpoint
  app.post("/api/plan-trip", async (req, res) => {
    try {
      const preferences = tripPreferencesSchema.parse(req.body);
      
      // Generate all data in parallel (no flights or hotels - focus on attractions only)
      const [weather, currency, videos, itineraryData] = await Promise.all([
        fetchRealWeather(preferences.destination, preferences.startDate),
        Promise.resolve(generateMockCurrency(preferences.destination)),
        Promise.resolve(generateMockVideos(preferences.destination)),
        generateItinerary(preferences),
      ]);

      // Assign inspiration videos to each itinerary day
      const itineraryWithVideos = itineraryData.days.map((day: any, index: number) => ({
        ...day,
        inspirationVideo: videos[index % videos.length] || null,
      }));

      const tripPlan = {
        id: `trip-${Date.now()}`,
        preferences,
        flights: [],
        hotels: [],
        weather,
        currency,
        videos,
        itinerary: itineraryWithVideos,
        safety: itineraryData.safetyInfo,
        totalEstimatedCost: 0,
        createdAt: new Date().toISOString(),
      };

      res.json(tripPlan);
    } catch (error) {
      console.error("Error planning trip:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid request data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to plan trip" });
      }
    }
  });

  // Get weather for a city
  app.get("/api/weather/:city", async (req, res) => {
    try {
      const { city } = req.params;
      const weather = await fetchRealWeather(city, new Date().toISOString());
      
      // Get coordinates for Weather.com link
      let coords = getPuertoRicoCoords(city);
      if (!coords) {
        coords = await getCoordinates(extractPrimaryLocation(city));
      }
      
      res.json({
        forecast: weather,
        coordinates: coords ? { lat: coords.lat, lon: coords.lon } : null
      });
    } catch (error) {
      console.error("Weather fetch error:", error);
      res.status(500).json({ error: "Failed to fetch weather" });
    }
  });

  // Get currency rates
  app.get("/api/currency/:destination", async (req, res) => {
    try {
      const { destination } = req.params;
      const currency = generateMockCurrency(destination);
      res.json(currency);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch currency" });
    }
  });

  // Get YouTube videos for destination
  app.get("/api/videos/:destination", async (req, res) => {
    try {
      const { destination } = req.params;
      const videos = generateMockVideos(destination);
      res.json(videos);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch videos" });
    }
  });

  // Export trip as PDF (stub - would use pdfkit in production)
  app.post("/api/export/pdf", async (req, res) => {
    try {
      const { tripPlan } = req.body;
      
      // Generate a nicely formatted text file
      const destination = tripPlan.preferences.destination.replace(/[^a-zA-Z0-9]/g, "-");
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="trip-to-${destination}.txt"`);
      
      const content = `
===============================================
   MY TRIP TO ${tripPlan.preferences.destination.toUpperCase()}
===============================================

TRIP DETAILS
------------
Dates: ${tripPlan.preferences.startDate} to ${tripPlan.preferences.endDate}
Travelers: ${tripPlan.preferences.travelers}
Travel Style: ${tripPlan.preferences.budget}
From: ${tripPlan.preferences.departureCity || "Not specified"}

DAILY ITINERARY
---------------
${tripPlan.itinerary.map((day: any) => `
DAY ${day.day}: ${day.title}
Date: ${day.date}
${day.activities.map((a: any) => `  ${a.time} - ${a.title}
           ${a.description}
           Location: ${a.location}
           Duration: ${a.duration}`).join("\n\n")}
`).join("\n")}

===============================================
   Planned with TripPlanner
===============================================
      `.trim();
      
      res.send(content);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  // Save trip (protected route)
  app.post("/api/trips/save", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const tripData = req.body;
      const savedTrip = await storage.createSavedTrip({
        userId,
        destination: tripData.preferences.destination,
        departureCity: tripData.preferences.departureCity,
        startDate: tripData.preferences.startDate,
        endDate: tripData.preferences.endDate,
        tripData,
      });
      res.json(savedTrip);
    } catch (error) {
      res.status(500).json({ error: "Failed to save trip" });
    }
  });

  // Get user's saved trips (protected route)
  app.get("/api/trips", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const trips = await storage.getSavedTripsByUser(userId);
      res.json(trips);
    } catch (error) {
      res.status(500).json({ error: "Failed to get trips" });
    }
  });

  // Get saved trip by ID
  app.get("/api/trips/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const trip = await storage.getSavedTrip(id);
      if (!trip) {
        res.status(404).json({ error: "Trip not found" });
        return;
      }
      res.json(trip);
    } catch (error) {
      res.status(500).json({ error: "Failed to get trip" });
    }
  });

  // Delete saved trip (protected route)
  app.delete("/api/trips/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user?.claims?.sub;
      const { id } = req.params;
      const trip = await storage.getSavedTrip(id);
      if (!trip) {
        res.status(404).json({ error: "Trip not found" });
        return;
      }
      if (trip.userId !== userId) {
        res.status(403).json({ error: "Not authorized to delete this trip" });
        return;
      }
      await storage.deleteSavedTrip(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete trip" });
    }
  });

  // Submit inquiry (general or advertising)
  app.post("/api/inquiries", async (req, res) => {
    try {
      const validatedData = insertInquirySchema.parse(req.body);
      const inquiry = await storage.createInquiry(validatedData);
      
      // Log for backend visibility (email stored securely, not exposed to client)
      console.log(`New ${validatedData.type} inquiry received from ${validatedData.email}. Destination: ${INQUIRY_EMAIL}`);
      
      res.json({ success: true, id: inquiry.id });
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid inquiry data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to submit inquiry" });
      }
    }
  });

  // Partner signup/onboarding
  app.post("/api/partner-signup", async (req, res) => {
    try {
      const { name, type, location, email, description } = req.body;
      
      if (!name || !type || !location || !email || !description) {
        return res.status(400).json({ error: "All fields are required" });
      }
      
      // Log the partner application
      console.log(`New partner application received: ${name} (${type}) from ${location}. Email: ${email}`);
      
      // Store the application (in production, save to database)
      const application = {
        id: crypto.randomUUID(),
        name,
        type,
        location,
        email,
        description,
        submittedAt: new Date().toISOString(),
        status: "pending"
      };
      
      res.json({ success: true, id: application.id });
    } catch (error) {
      console.error("Partner signup error:", error);
      res.status(500).json({ error: "Failed to submit partner application" });
    }
  });

  // Admin: Get all inquiries
  app.get("/api/admin/inquiries", async (req, res) => {
    try {
      const allInquiries = await storage.getAllInquiries();
      res.json(allInquiries);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch inquiries" });
    }
  });

  // Admin: Update inquiry status
  app.patch("/api/admin/inquiries/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!status || !["pending", "reviewed", "responded"].includes(status)) {
        res.status(400).json({ error: "Invalid status" });
        return;
      }
      
      const inquiry = await storage.updateInquiryStatus(id, status);
      if (!inquiry) {
        res.status(404).json({ error: "Inquiry not found" });
        return;
      }
      
      res.json(inquiry);
    } catch (error) {
      res.status(500).json({ error: "Failed to update inquiry" });
    }
  });

  // ==============================================
  // ANALYTICS TRACKING
  // ==============================================

  // Track page view with location
  app.post("/api/track", async (req, res) => {
    try {
      const { page, referrer, partner, sessionId } = req.body;
      
      // Get real IP from various headers
      const forwardedFor = req.headers['x-forwarded-for'];
      const realIp = req.headers['x-real-ip'];
      let ip = (typeof forwardedFor === 'string' ? forwardedFor.split(',')[0].trim() : null) 
        || (typeof realIp === 'string' ? realIp : null)
        || req.ip 
        || 'unknown';
      
      // Hash IP for privacy
      const ipHash = crypto.createHash('sha256').update(String(ip)).digest('hex').substring(0, 16);
      
      // Try to get location from IP (non-blocking, don't fail if it doesn't work)
      let country = null;
      let city = null;
      let region = null;
      
      try {
        // Use ipapi.co which supports HTTPS for privacy
        if (ip !== 'unknown' && ip !== '127.0.0.1' && !ip.startsWith('::')) {
          const geoResponse = await fetch(`https://ipapi.co/${ip}/json/`);
          if (geoResponse.ok) {
            const geoData = await geoResponse.json();
            if (!geoData.error) {
              country = geoData.country_name || null;
              city = geoData.city || null;
              region = geoData.region || null;
            }
          }
        }
      } catch (geoError) {
        // Silently fail - location is optional
      }
      
      await db.insert(pageViews).values({
        page: page || '/',
        referrer: referrer || null,
        userAgent: req.headers['user-agent'] || null,
        ipHash,
        sessionId: sessionId || null,
        partner: partner || null,
        country,
        city,
        region,
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to track page view:", error);
      res.status(500).json({ error: "Failed to track" });
    }
  });

  // Get analytics data
  app.get("/api/analytics", async (req, res) => {
    try {
      // Total page views
      const totalResult = await db.select({ count: count() }).from(pageViews);
      const totalPageViews = totalResult[0]?.count || 0;
      
      // Unique visitors (by ipHash)
      const uniqueResult = await db.select({ count: countDistinct(pageViews.ipHash) }).from(pageViews);
      const uniqueVisitors = uniqueResult[0]?.count || 0;
      
      // Page breakdown
      const pageBreakdown = await db
        .select({
          page: pageViews.page,
          count: count(),
        })
        .from(pageViews)
        .groupBy(pageViews.page)
        .orderBy(desc(count()))
        .limit(20);
      
      // Partner breakdown
      const partnerBreakdown = await db
        .select({
          partner: sql<string>`COALESCE(${pageViews.partner}, 'direct')`,
          count: count(),
        })
        .from(pageViews)
        .groupBy(sql`COALESCE(${pageViews.partner}, 'direct')`)
        .orderBy(desc(count()))
        .limit(10);
      
      // Daily views (last 7 days)
      const dailyViews = await db
        .select({
          date: sql<string>`DATE(${pageViews.createdAt})`,
          count: count(),
        })
        .from(pageViews)
        .where(sql`${pageViews.createdAt} >= NOW() - INTERVAL '7 days'`)
        .groupBy(sql`DATE(${pageViews.createdAt})`)
        .orderBy(desc(sql`DATE(${pageViews.createdAt})`));
      
      // Top referrers
      const topReferrers = await db
        .select({
          referrer: sql<string>`COALESCE(${pageViews.referrer}, 'Direct')`,
          count: count(),
        })
        .from(pageViews)
        .groupBy(sql`COALESCE(${pageViews.referrer}, 'Direct')`)
        .orderBy(desc(count()))
        .limit(10);
      
      // Location breakdown by country
      const countryBreakdown = await db
        .select({
          country: sql<string>`COALESCE(${pageViews.country}, 'Unknown')`,
          count: count(),
        })
        .from(pageViews)
        .groupBy(sql`COALESCE(${pageViews.country}, 'Unknown')`)
        .orderBy(desc(count()))
        .limit(15);
      
      // Location breakdown by city
      const cityBreakdown = await db
        .select({
          city: sql<string>`COALESCE(${pageViews.city}, 'Unknown')`,
          region: sql<string>`COALESCE(${pageViews.region}, '')`,
          country: sql<string>`COALESCE(${pageViews.country}, '')`,
          count: count(),
        })
        .from(pageViews)
        .groupBy(
          sql`COALESCE(${pageViews.city}, 'Unknown')`,
          sql`COALESCE(${pageViews.region}, '')`,
          sql`COALESCE(${pageViews.country}, '')`
        )
        .orderBy(desc(count()))
        .limit(20);
      
      res.json({
        totalPageViews,
        uniqueVisitors,
        pageBreakdown,
        partnerBreakdown,
        dailyViews,
        topReferrers,
        countryBreakdown,
        cityBreakdown,
      });
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  // ==============================================
  // TRIP INVITES WITH ROLE PERSISTENCE
  // ==============================================
  
  // Invite traveler to trip (owner only)
  app.post("/api/trips/:tripId/invite", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId } = req.params;
      const { email, role = "editor" } = req.body;
      
      if (!email) {
        res.status(400).json({ error: "Email is required" });
        return;
      }
      
      if (!["editor", "viewer"].includes(role)) {
        res.status(400).json({ error: "Role must be 'editor' or 'viewer'" });
        return;
      }
      
      // Verify trip exists and user is owner
      const trip = await storage.getSavedTrip(tripId);
      if (!trip) {
        res.status(404).json({ error: "Trip not found" });
        return;
      }
      
      if (trip.userId !== req.user?.claims?.sub) {
        res.status(403).json({ error: "Only trip owner can invite travelers" });
        return;
      }
      
      const invite = await storage.createTripInvite(tripId, email, role);
      res.json({ 
        success: true, 
        inviteId: invite.id,
        token: invite.token,
        role: invite.role,
        acceptUrl: `/api/invites/accept?token=${invite.token}` 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create invite" });
    }
  });

  // Accept trip invite
  app.post("/api/invites/accept", isAuthenticated, async (req: any, res) => {
    try {
      const { token } = req.body;
      
      if (!token) {
        res.status(400).json({ error: "Token is required" });
        return;
      }
      
      const userId = req.user?.claims?.sub;
      const traveler = await storage.acceptTripInvite(token, userId);
      
      if (!traveler) {
        res.status(404).json({ error: "Invite not found or already accepted" });
        return;
      }
      
      res.json({ 
        success: true, 
        tripId: traveler.tripId,
        role: traveler.role 
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to accept invite" });
    }
  });

  // Get trip travelers (only for trip owner or travelers)
  app.get("/api/trips/:tripId/travelers", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify user can view this trip
      const canView = await storage.canViewTrip(tripId, userId);
      if (!canView) {
        res.status(403).json({ error: "No access to this trip" });
        return;
      }
      
      const travelers = await storage.getTripTravelers(tripId);
      res.json(travelers);
    } catch (error) {
      res.status(500).json({ error: "Failed to get travelers" });
    }
  });

  // Update traveler role
  app.patch("/api/trips/:tripId/travelers/:travelerId", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId, travelerId } = req.params;
      const { role } = req.body;
      
      if (!role || !["owner", "editor", "viewer"].includes(role)) {
        res.status(400).json({ error: "Invalid role" });
        return;
      }
      
      // Verify user is trip owner
      const trip = await storage.getSavedTrip(tripId);
      if (!trip || trip.userId !== req.user?.claims?.sub) {
        res.status(403).json({ error: "Only trip owner can update roles" });
        return;
      }
      
      const traveler = await storage.updateTravelerRole(tripId, travelerId, role);
      if (!traveler) {
        res.status(404).json({ error: "Traveler not found" });
        return;
      }
      
      res.json(traveler);
    } catch (error) {
      res.status(500).json({ error: "Failed to update traveler role" });
    }
  });

  // ==============================================
  // CROSS-DEVICE TRIP ACCESS (MAGIC LINKS)
  // ==============================================
  
  // Create a claimed trip for cross-device access
  app.post("/api/trips/claim", async (req, res) => {
    try {
      const { email, tripData, destination, startDate, endDate } = req.body;
      
      if (!email || !tripData || !destination || !startDate || !endDate) {
        res.status(400).json({ error: "Missing required fields" });
        return;
      }
      
      const { id, accessToken } = await storage.createClaimedTrip(
        email, tripData, destination, startDate, endDate
      );
      
      const retrieveUrl = `/retrieve?id=${id}&token=${accessToken}`;
      
      res.json({ 
        success: true, 
        id,
        retrieveUrl,
        fullUrl: `${req.protocol}://${req.get('host')}${retrieveUrl}`
      });
    } catch (error) {
      console.error("Error claiming trip:", error);
      res.status(500).json({ error: "Failed to save trip for mobile access" });
    }
  });
  
  // Retrieve a claimed trip
  app.get("/api/trips/claim/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { token } = req.query;
      
      if (!token || typeof token !== 'string') {
        res.status(400).json({ error: "Access token required" });
        return;
      }
      
      const trip = await storage.getClaimedTrip(id, token);
      
      if (!trip) {
        res.status(404).json({ error: "Trip not found or invalid token" });
        return;
      }
      
      res.json({ 
        success: true,
        tripData: trip.tripData,
        destination: trip.destination,
        startDate: trip.startDate,
        endDate: trip.endDate
      });
    } catch (error) {
      console.error("Error retrieving trip:", error);
      res.status(500).json({ error: "Failed to retrieve trip" });
    }
  });
  
  // Update a claimed trip
  app.put("/api/trips/claim/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const { token, tripData } = req.body;
      
      if (!token || !tripData) {
        res.status(400).json({ error: "Token and trip data required" });
        return;
      }
      
      const trip = await storage.updateClaimedTrip(id, token, tripData);
      
      if (!trip) {
        res.status(404).json({ error: "Trip not found or invalid token" });
        return;
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating trip:", error);
      res.status(500).json({ error: "Failed to update trip" });
    }
  });

  // ==============================================
  // SUGGESTIONS WITH MUNICIPALITY CATALOG + TAGS
  // ==============================================
  
  // Get municipality suggestions with filtering by tags (beach/hike/history)
  app.get("/api/suggestions", async (req, res) => {
    try {
      const q = (req.query.q || "").toString().toLowerCase();
      const tags = req.query.tags ? (req.query.tags as string).split(",") : [];
      
      // Full Puerto Rico municipality catalog with attraction tags
      const municipalities = [
        { name: "San Juan", region: "Metro", tags: ["beach", "history", "culture"], attractions: [
          { name: "El Morro Fortress", type: "historic", description: "16th-century Spanish fortress" },
          { name: "Old San Juan", type: "culture", description: "Colorful colonial streets" },
          { name: "Condado Beach", type: "beach", description: "Popular urban beach" }
        ]},
        { name: "Santa Isabel", region: "South", tags: ["beach", "nature", "culture"], attractions: [
          { name: "Playa Jauca", type: "beach", description: "Tranquil beach with calm waters" },
          { name: "Central Aguirre", type: "historic", description: "Historic sugar mill complex" },
          { name: "Bahia de Rincon", type: "nature", description: "Protected bay with mangroves" }
        ]},
        { name: "Ponce", region: "South", tags: ["history", "culture", "beach"], attractions: [
          { name: "Parque de Bombas", type: "historic", description: "Iconic red and black firehouse" },
          { name: "Museo de Arte de Ponce", type: "culture", description: "World-class art museum" },
          { name: "La Guancha", type: "culture", description: "Waterfront boardwalk" }
        ]},
        { name: "Rincon", region: "West", tags: ["beach", "adventure", "nature"], attractions: [
          { name: "Domes Beach", type: "beach", description: "World-famous surf spot" },
          { name: "Steps Beach", type: "beach", description: "Snorkeling with sea turtles" },
          { name: "Whale Watching", type: "nature", description: "Humpback whales Jan-Mar" }
        ]},
        { name: "Fajardo", region: "East", tags: ["beach", "nature", "adventure"], attractions: [
          { name: "Seven Seas Beach", type: "beach", description: "Calm family beach" },
          { name: "Laguna Grande Bio Bay", type: "nature", description: "Bioluminescent bay" },
          { name: "Las Cabezas de San Juan", type: "nature", description: "Nature reserve" }
        ]},
        { name: "Vieques", region: "Islands", tags: ["beach", "nature", "adventure"], attractions: [
          { name: "Mosquito Bay", type: "nature", description: "Brightest bio bay in world" },
          { name: "Sun Bay Beach", type: "beach", description: "Half-moon public beach" },
          { name: "Wild Horses", type: "nature", description: "Free-roaming horses" }
        ]},
        { name: "Culebra", region: "Islands", tags: ["beach", "nature", "adventure"], attractions: [
          { name: "Flamenco Beach", type: "beach", description: "World's best beach" },
          { name: "Carlos Rosario Beach", type: "beach", description: "Best snorkeling" },
          { name: "Culebrita Island", type: "nature", description: "Uninhabited paradise" }
        ]},
        { name: "Rio Grande", region: "East", tags: ["hike", "nature", "adventure"], attractions: [
          { name: "El Yunque Rainforest", type: "nature", description: "Only US tropical rainforest" },
          { name: "La Mina Falls", type: "hike", description: "Iconic waterfall hike" },
          { name: "Yokahu Tower", type: "nature", description: "Observation tower" }
        ]},
        { name: "Arecibo", region: "North", tags: ["hike", "nature", "history"], attractions: [
          { name: "Cueva Ventana", type: "hike", description: "Cave with valley view" },
          { name: "Rio Camuy Caves", type: "nature", description: "Underground river caves" },
          { name: "Arecibo Lighthouse", type: "historic", description: "Lighthouse park" }
        ]},
        { name: "Cabo Rojo", region: "Southwest", tags: ["beach", "nature", "history"], attractions: [
          { name: "Los Morrillos Lighthouse", type: "historic", description: "Clifftop lighthouse" },
          { name: "Playa Sucia", type: "beach", description: "Pristine hidden beach" },
          { name: "Salt Flats", type: "nature", description: "Pink salt harvesting pools" }
        ]},
        { name: "Guanica", region: "South", tags: ["hike", "nature", "beach", "history"], attractions: [
          { name: "Guanica Dry Forest", type: "hike", description: "UNESCO Biosphere Reserve" },
          { name: "Gilligan's Island", type: "beach", description: "Mangrove cay paradise" },
          { name: "US Landing Site", type: "historic", description: "1898 Spanish-American War" }
        ]},
        { name: "Utuado", region: "Central Mountains", tags: ["hike", "history", "adventure"], attractions: [
          { name: "Caguana Ceremonial Park", type: "historic", description: "Taino sacred site" },
          { name: "Tanama River", type: "adventure", description: "Cave tubing and rappelling" },
          { name: "Lake Dos Bocas", type: "nature", description: "Scenic boat ride" }
        ]},
        { name: "Jayuya", region: "Central Mountains", tags: ["hike", "history", "nature"], attractions: [
          { name: "Cerro Punta", type: "hike", description: "Highest peak in PR" },
          { name: "La Piedra Escrita", type: "historic", description: "Taino rock art" },
          { name: "Taino Petroglyphs", type: "historic", description: "Ancient rock carvings" }
        ]},
        { name: "Adjuntas", region: "Central Mountains", tags: ["hike", "nature", "culture"], attractions: [
          { name: "Casa Pueblo", type: "culture", description: "Environmental center" },
          { name: "Guilarte Forest", type: "hike", description: "Mountain hiking" },
          { name: "Sleeping Giant", type: "nature", description: "Mountain formation" }
        ]},
        { name: "San German", region: "Southwest", tags: ["history", "culture"], attractions: [
          { name: "Porta Coeli Church", type: "historic", description: "Oldest church US territory" },
          { name: "Historic District", type: "historic", description: "Colonial architecture" },
          { name: "San German de Auxerre", type: "historic", description: "Parish church" }
        ]},
        { name: "Lajas", region: "Southwest", tags: ["nature", "beach", "food"], attractions: [
          { name: "La Parguera", type: "nature", description: "Bio bay and mangroves" },
          { name: "Mata de la Gata", type: "beach", description: "Offshore cay beach" },
          { name: "Seafood Restaurants", type: "food", description: "Fresh local catches" }
        ]},
        { name: "Isabela", region: "Northwest", tags: ["beach", "hike", "nature"], attractions: [
          { name: "Jobos Beach", type: "beach", description: "Surfing and sunset spot" },
          { name: "Guajataca Forest", type: "hike", description: "Hiking trails" },
          { name: "Blue Hole", type: "nature", description: "Natural swimming pool" }
        ]},
        { name: "Aguadilla", region: "Northwest", tags: ["beach", "adventure", "history"], attractions: [
          { name: "Crash Boat Beach", type: "beach", description: "Famous beach with colorful boats" },
          { name: "Survival Beach", type: "beach", description: "Secluded hiking beach" },
          { name: "Punta Borinquen Lighthouse", type: "historic", description: "Historic lighthouse" }
        ]},
        { name: "Mayaguez", region: "West", tags: ["nature", "culture", "history"], attractions: [
          { name: "Mayaguez Zoo", type: "nature", description: "Caribbean's second largest zoo" },
          { name: "Tropical Agriculture Station", type: "nature", description: "Botanical gardens" },
          { name: "Yaguez Theater", type: "culture", description: "Art Deco theater" }
        ]},
        { name: "Luquillo", region: "East", tags: ["beach", "food", "nature"], attractions: [
          { name: "Luquillo Beach", type: "beach", description: "Palm-lined public beach" },
          { name: "Luquillo Kiosks", type: "food", description: "Famous food stalls" },
          { name: "La Pared Beach", type: "beach", description: "Surfing beach" }
        ]},
        { name: "Manati", region: "North", tags: ["beach", "nature", "culture"], attractions: [
          { name: "Mar Chiquita", type: "beach", description: "Natural rock pool beach" },
          { name: "Hacienda La Esperanza", type: "nature", description: "Nature reserve" },
          { name: "Historic Downtown", type: "culture", description: "Colonial architecture" }
        ]},
        { name: "Camuy", region: "North", tags: ["nature", "hike", "adventure"], attractions: [
          { name: "Rio Camuy Cave Park", type: "nature", description: "Underground river caves" },
          { name: "Cave Trails", type: "hike", description: "Cave exploration" },
          { name: "Cueva de Camuy", type: "adventure", description: "Cave adventures" }
        ]},
        { name: "Coamo", region: "South-Central", tags: ["nature", "history", "culture"], attractions: [
          { name: "Coamo Hot Springs", type: "nature", description: "Natural thermal baths" },
          { name: "San Blas Church", type: "historic", description: "One of oldest churches" },
          { name: "Coamo Marathon", type: "culture", description: "Famous half-marathon" }
        ]},
        { name: "Yauco", region: "South", tags: ["food", "culture", "nature"], attractions: [
          { name: "Yauco Coffee", type: "food", description: "Famous PR coffee region" },
          { name: "Painted Stairs", type: "culture", description: "Colorful street art" },
          { name: "Coffee Haciendas", type: "culture", description: "Historic plantations" }
        ]},
        { name: "Guayama", region: "Southeast", tags: ["history", "beach", "culture"], attractions: [
          { name: "Casa Cautino", type: "historic", description: "19th-century mansion" },
          { name: "Pozuelo Beach", type: "beach", description: "Calm southern beach" },
          { name: "Bomba y Plena", type: "culture", description: "Afro-PR music heritage" }
        ]},
        { name: "Humacao", region: "East", tags: ["nature", "beach", "culture"], attractions: [
          { name: "Humacao Nature Reserve", type: "nature", description: "Coastal wetlands" },
          { name: "Punta Santiago", type: "beach", description: "Calm bay beach" },
          { name: "Casa Roig Museum", type: "culture", description: "Historic home museum" }
        ]},
        { name: "Salinas", region: "South", tags: ["beach", "food", "nature"], attractions: [
          { name: "Playa Salinas", type: "beach", description: "Southern coast beach" },
          { name: "Mojo Isleno", type: "food", description: "Famous local sauce" },
          { name: "Mangrove Kayaking", type: "nature", description: "Coastal exploration" }
        ]},
        { name: "Caguas", region: "Central", tags: ["nature", "culture", "history"], attractions: [
          { name: "Botanical Garden", type: "nature", description: "Tropical gardens" },
          { name: "Tobacco Museum", type: "culture", description: "Cigar history" },
          { name: "Plaza Palmer", type: "culture", description: "Historic town center" }
        ]},
        { name: "Bayamon", region: "Metro", tags: ["culture", "nature", "history"], attractions: [
          { name: "Parque de las Ciencias", type: "culture", description: "Science museum" },
          { name: "Central Park", type: "nature", description: "Urban park" },
          { name: "Old Sugar Train", type: "historic", description: "Historic railway" }
        ]},
        { name: "Carolina", region: "Metro", tags: ["beach", "food", "culture"], attractions: [
          { name: "Isla Verde Beach", type: "beach", description: "Resort beach" },
          { name: "Pinones", type: "food", description: "Beachside food kiosks" },
          { name: "Julia de Burgos Park", type: "nature", description: "Linear park" }
        ]},
        { name: "Dorado", region: "North", tags: ["beach", "nature", "culture"], attractions: [
          { name: "Dorado Beach", type: "beach", description: "Pristine golden sand" },
          { name: "El Ojo del Buey", type: "nature", description: "Natural pool" },
          { name: "Playa Sardinera", type: "beach", description: "Public beach" }
        ]},
        { name: "Catano", region: "Metro", tags: ["culture", "history", "adventure"], attractions: [
          { name: "Casa Bacardi", type: "culture", description: "Rum distillery tour" },
          { name: "Ferry to Old San Juan", type: "adventure", description: "Bay crossing" },
          { name: "Bay Views", type: "nature", description: "San Juan Bay vistas" }
        ]},
        { name: "Guaynabo", region: "Metro", tags: ["history", "culture", "nature"], attractions: [
          { name: "Caparra Ruins", type: "historic", description: "First Spanish settlement" },
          { name: "Caparra Museum", type: "culture", description: "Colonial history" },
          { name: "Parque Luis Munoz Marin", type: "nature", description: "Urban park" }
        ]},
        { name: "Loiza", region: "Northeast", tags: ["beach", "culture", "food"], attractions: [
          { name: "La Posita Beach", type: "beach", description: "Local beach" },
          { name: "Afro-Caribbean Culture", type: "culture", description: "Bomba heritage" },
          { name: "Coconut Cuisine", type: "food", description: "Traditional dishes" }
        ]},
        { name: "Naguabo", region: "East", tags: ["beach", "nature", "food"], attractions: [
          { name: "Playa Hucares", type: "beach", description: "Quiet eastern beach" },
          { name: "Monkey Island View", type: "nature", description: "Cayo Santiago views" },
          { name: "Malecón de Naguabo", type: "food", description: "Waterfront dining" }
        ]},
        { name: "Ceiba", region: "East", tags: ["nature", "adventure", "beach"], attractions: [
          { name: "Roosevelt Roads", type: "nature", description: "Former naval base" },
          { name: "Ceiba Ferry Terminal", type: "adventure", description: "Gateway to islands" },
          { name: "Playa Sardinas", type: "beach", description: "Quiet beach" }
        ]},
      ];

      // Filter by search query
      let filtered = municipalities;
      if (q) {
        filtered = filtered.filter(m => 
          m.name.toLowerCase().includes(q) || 
          m.region.toLowerCase().includes(q) ||
          m.attractions.some(a => a.name.toLowerCase().includes(q))
        );
      }

      // Filter by tags if provided
      if (tags.length > 0) {
        filtered = filtered.filter(m => 
          tags.some(tag => m.tags.includes(tag as any))
        );
      }

      // Also extract individual attractions that match
      const attractions = municipalities
        .flatMap(m => m.attractions.map(a => ({ 
          ...a, 
          town: m.name, 
          region: m.region 
        })))
        .filter(a => {
          if (q && !a.name.toLowerCase().includes(q) && !a.town.toLowerCase().includes(q)) {
            return false;
          }
          if (tags.length > 0 && !tags.includes(a.type)) {
            return false;
          }
          return true;
        })
        .slice(0, 20);

      res.json({ 
        municipalities: filtered,
        attractions,
        totalMunicipalities: municipalities.length,
        filters: { query: q, tags }
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  // ==============================================
  // TRIP DAYS WITH DATE CALCULATION
  // ==============================================

  // Create trip days with auto-calculated dates (only for trip owner or editors)
  app.post("/api/trips/:tripId/days", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId } = req.params;
      const userId = req.user?.claims?.sub;
      
      const trip = await storage.getSavedTrip(tripId);
      if (!trip) {
        res.status(404).json({ error: "Trip not found" });
        return;
      }
      
      // Verify user can edit this trip
      const canEdit = await storage.canEditTrip(tripId, userId);
      if (!canEdit) {
        res.status(403).json({ error: "No permission to modify this trip" });
        return;
      }
      
      // Generate days based on trip start and end dates (idempotent)
      const days = await storage.generateTripDays(tripId, trip.startDate, trip.endDate);
      const tripLength = storage.calculateTripLength(trip.startDate, trip.endDate);
      
      res.json({ 
        days,
        tripLength,
        startDate: trip.startDate,
        endDate: trip.endDate
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create trip days" });
    }
  });

  // Get trip days (only for trip owner or travelers)
  app.get("/api/trips/:tripId/days", isAuthenticated, async (req: any, res) => {
    try {
      const { tripId } = req.params;
      const userId = req.user?.claims?.sub;
      
      // Verify user can view this trip
      const canView = await storage.canViewTrip(tripId, userId);
      if (!canView) {
        res.status(403).json({ error: "No access to this trip" });
        return;
      }
      
      const days = await storage.getTripDays(tripId);
      
      const trip = await storage.getSavedTrip(tripId);
      const tripLength = trip ? storage.calculateTripLength(trip.startDate, trip.endDate) : 0;
      
      res.json({ 
        days,
        tripLength,
        startDate: trip?.startDate,
        endDate: trip?.endDate
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get trip days" });
    }
  });

  // Add/update towns for a day (max 5) - only for editors
  app.put("/api/days/:dayId/towns", isAuthenticated, async (req: any, res) => {
    try {
      const { dayId } = req.params;
      const { towns } = req.body;
      const userId = req.user?.claims?.sub;
      
      if (!Array.isArray(towns)) {
        res.status(400).json({ error: "Towns must be an array" });
        return;
      }
      
      if (towns.length > 5) {
        res.status(400).json({ error: "Maximum 5 towns per day" });
        return;
      }
      
      // Get the day to find the trip
      const dayInfo = await storage.getTripDayById(dayId);
      if (!dayInfo) {
        res.status(404).json({ error: "Day not found" });
        return;
      }
      
      // Verify user can edit this trip
      const canEdit = await storage.canEditTrip(dayInfo.tripId, userId);
      if (!canEdit) {
        res.status(403).json({ error: "No permission to modify this trip" });
        return;
      }
      
      const day = await storage.updateTripDayTowns(dayId, towns);
      if (!day) {
        res.status(404).json({ error: "Day not found" });
        return;
      }
      
      res.json(day);
    } catch (error) {
      res.status(500).json({ error: "Failed to update day towns" });
    }
  });

  // Calculate trip length utility endpoint
  app.get("/api/trips/calculate-length", async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
      
      if (!startDate || !endDate) {
        res.status(400).json({ error: "Start and end dates required" });
        return;
      }
      
      const tripLength = storage.calculateTripLength(startDate as string, endDate as string);
      res.json({ tripLength, startDate, endDate });
    } catch (error) {
      res.status(500).json({ error: "Failed to calculate trip length" });
    }
  });

  // WebSocket server for collaborative trip planning (activity selector)
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/collaborate" });

  // WebSocket server for full trip sync
  interface TripSyncRoom {
    id: string;
    tripState: any;
    travelers: Set<WebSocket>;
  }
  const tripSyncRooms = new Map<string, TripSyncRoom>();

  const wssTripSync = new WebSocketServer({ server: httpServer, path: "/ws/trip-sync" });

  wssTripSync.on("connection", (socket) => {
    console.log("Traveler connected for trip sync");
    let currentRoomId: string | null = null;

    socket.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "joinTrip": {
            const roomId = message.roomId;
            if (!roomId) return;
            
            currentRoomId = roomId;
            
            if (!tripSyncRooms.has(roomId)) {
              tripSyncRooms.set(roomId, {
                id: roomId,
                tripState: null,
                travelers: new Set(),
              });
            }
            
            const room = tripSyncRooms.get(roomId)!;
            room.travelers.add(socket);
            
            socket.send(JSON.stringify({
              type: "tripJoined",
              roomId,
              tripState: room.tripState,
              travelerCount: room.travelers.size,
            }));
            
            room.travelers.forEach((traveler) => {
              if (traveler !== socket && traveler.readyState === WebSocket.OPEN) {
                traveler.send(JSON.stringify({
                  type: "travelerJoined",
                  travelerCount: room.travelers.size,
                }));
              }
            });
            break;
          }

          case "updateTrip": {
            if (!currentRoomId || !tripSyncRooms.has(currentRoomId)) return;
            const room = tripSyncRooms.get(currentRoomId)!;
            
            room.tripState = message.tripState;
            
            room.travelers.forEach((traveler) => {
              if (traveler !== socket && traveler.readyState === WebSocket.OPEN) {
                traveler.send(JSON.stringify({
                  type: "tripUpdated",
                  tripState: room.tripState,
                }));
              }
            });
            break;
          }
        }
      } catch (error) {
        console.error("Trip sync WebSocket error:", error);
      }
    });

    socket.on("close", () => {
      if (currentRoomId && tripSyncRooms.has(currentRoomId)) {
        const room = tripSyncRooms.get(currentRoomId)!;
        room.travelers.delete(socket);
        
        room.travelers.forEach((traveler) => {
          if (traveler.readyState === WebSocket.OPEN) {
            traveler.send(JSON.stringify({
              type: "travelerLeft",
              travelerCount: room.travelers.size,
            }));
          }
        });
        
        if (room.travelers.size === 0) {
          tripSyncRooms.delete(currentRoomId);
        }
      }
      console.log("Trip sync traveler disconnected");
    });
  });

  wss.on("connection", (socket) => {
    console.log("Traveler connected for collaborative planning");
    let currentRoomId: string | null = null;

    socket.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "joinRoom": {
            const roomId = message.roomId || `room-${Date.now()}`;
            currentRoomId = roomId;
            
            if (!tripRooms.has(roomId)) {
              tripRooms.set(roomId, {
                id: roomId,
                activities: [],
                travelers: new Set(),
              });
            }
            
            const room = tripRooms.get(roomId)!;
            room.travelers.add(socket);
            
            socket.send(JSON.stringify({
              type: "roomJoined",
              roomId,
              activities: room.activities,
              travelerCount: room.travelers.size,
            }));
            
            // Notify others
            room.travelers.forEach((traveler) => {
              if (traveler !== socket && traveler.readyState === WebSocket.OPEN) {
                traveler.send(JSON.stringify({
                  type: "travelerJoined",
                  travelerCount: room.travelers.size,
                }));
              }
            });
            break;
          }

          case "addActivity": {
            if (!currentRoomId || !tripRooms.has(currentRoomId)) return;
            const room = tripRooms.get(currentRoomId)!;
            
            if (!room.activities.includes(message.activity)) {
              room.activities.push(message.activity);
              
              // Broadcast to all travelers in the room
              room.travelers.forEach((traveler) => {
                if (traveler.readyState === WebSocket.OPEN) {
                  traveler.send(JSON.stringify({
                    type: "updatePlan",
                    activities: room.activities,
                  }));
                }
              });
            }
            break;
          }

          case "removeActivity": {
            if (!currentRoomId || !tripRooms.has(currentRoomId)) return;
            const room = tripRooms.get(currentRoomId)!;
            
            const index = room.activities.indexOf(message.activity);
            if (index > -1) {
              room.activities.splice(index, 1);
              
              // Broadcast to all travelers in the room
              room.travelers.forEach((traveler) => {
                if (traveler.readyState === WebSocket.OPEN) {
                  traveler.send(JSON.stringify({
                    type: "updatePlan",
                    activities: room.activities,
                  }));
                }
              });
            }
            break;
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    socket.on("close", () => {
      if (currentRoomId && tripRooms.has(currentRoomId)) {
        const room = tripRooms.get(currentRoomId)!;
        room.travelers.delete(socket);
        
        // Notify remaining travelers
        room.travelers.forEach((traveler) => {
          if (traveler.readyState === WebSocket.OPEN) {
            traveler.send(JSON.stringify({
              type: "travelerLeft",
              travelerCount: room.travelers.size,
            }));
          }
        });
        
        // Clean up empty rooms
        if (room.travelers.size === 0) {
          tripRooms.delete(currentRoomId);
        }
      }
      console.log("Traveler disconnected");
    });
  });

  // Error handling middleware (must be last)
  app.use(notFoundHandler);
  app.use(errorHandler);
  
  return httpServer;
}
