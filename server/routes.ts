import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { tripPreferencesSchema, insertInquirySchema } from "@shared/schema";
import { generateItinerary } from "./openai-helper";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

// Destination email for inquiries (stored in environment variable)
const INQUIRY_EMAIL = process.env.INQUIRY_EMAIL || "contact@tripplanner.com";

// Mock data generators for demo purposes
function generateMockFlights(origin: string, destination: string, date: string, travelers: number) {
  const airlines = [
    { name: "United Airlines", logo: "" },
    { name: "Delta Air Lines", logo: "" },
    { name: "American Airlines", logo: "" },
    { name: "British Airways", logo: "" },
    { name: "Lufthansa", logo: "" },
    { name: "Emirates", logo: "" },
  ];

  const cabinClasses = ["Economy", "Premium Economy", "Business", "First Class"];
  
  return Array.from({ length: 6 }, (_, i) => {
    const airline = airlines[i % airlines.length];
    const basePrice = 300 + Math.random() * 700;
    const departureHour = 6 + Math.floor(Math.random() * 14);
    const flightDuration = 2 + Math.floor(Math.random() * 12);
    const stops = Math.random() > 0.6 ? 0 : Math.random() > 0.5 ? 1 : 2;
    
    const departureTime = new Date(date);
    departureTime.setHours(departureHour, Math.floor(Math.random() * 60));
    
    const arrivalTime = new Date(departureTime);
    arrivalTime.setHours(arrivalTime.getHours() + flightDuration);

    return {
      id: `flight-${i + 1}`,
      airline: airline.name,
      airlineLogo: airline.logo,
      departureTime: departureTime.toISOString(),
      arrivalTime: arrivalTime.toISOString(),
      departureAirport: origin.substring(0, 3).toUpperCase(),
      arrivalAirport: destination.substring(0, 3).toUpperCase(),
      duration: `${flightDuration}h ${Math.floor(Math.random() * 60)}m`,
      stops,
      price: Math.round(basePrice * (stops === 0 ? 1.3 : stops === 1 ? 1.1 : 1)),
      currency: "USD",
      cabinClass: cabinClasses[Math.floor(Math.random() * 2)],
    };
  }).sort((a, b) => a.price - b.price);
}

function generateMockHotels(destination: string, budget: string) {
  const hotelTypes = budget === "luxury" 
    ? ["Grand Hotel", "Palace Resort", "Luxury Suites", "Premium Inn", "Royal Hotel", "Elite Resort"]
    : budget === "moderate"
    ? ["City Hotel", "Comfort Inn", "Central Lodge", "Urban Stay", "Metro Hotel", "Plaza Inn"]
    : ["Budget Inn", "Hostel Central", "Economy Stay", "Backpacker Lodge", "Simple Rooms", "Basic Hotel"];

  const vacationRentalTypes = budget === "luxury"
    ? ["Beachfront Villa", "Luxury Penthouse", "Private Estate", "Ocean View Mansion"]
    : budget === "moderate"
    ? ["Cozy Apartment", "Beach Condo", "Garden Cottage", "Modern Loft"]
    : ["Studio Apartment", "Guest House", "Private Room", "Shared Space"];

  const propertyTypes = budget === "luxury"
    ? ["Villa", "Penthouse", "Estate", "Mansion"]
    : budget === "moderate"
    ? ["Apartment", "Condo", "Cottage", "Loft"]
    : ["Studio", "Guest house", "Private room", "Shared room"];

  const priceMultiplier = budget === "luxury" ? 3 : budget === "moderate" ? 1.5 : 1;
  const basePrice = 80 * priceMultiplier;
  const rentalBasePrice = 70 * priceMultiplier;

  const hotelAmenities = ["WiFi", "Breakfast", "Pool", "Gym", "Spa", "Parking", "Restaurant", "Bar", "Room Service", "Concierge"];
  const rentalAmenities = ["WiFi", "Kitchen", "Pool", "Washer", "Beach Access", "Parking", "AC", "Patio", "BBQ Grill", "Ocean View"];

  const hotelImages = [
    "https://images.unsplash.com/photo-1566073771259-6a6bd1d59d54?w=800&q=80",
    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800&q=80",
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80",
    "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80",
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&q=80",
    "https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&q=80",
  ];

  const rentalImages = [
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
  ];

  const hotels = hotelTypes.slice(0, 3).map((name, i) => ({
    id: `hotel-${i + 1}`,
    name: `${name} ${destination.split(",")[0]}`,
    image: hotelImages[i % hotelImages.length],
    rating: 3.5 + Math.random() * 1.5,
    reviewCount: Math.floor(100 + Math.random() * 2000),
    pricePerNight: Math.round(basePrice + Math.random() * basePrice),
    currency: "USD",
    distanceFromCenter: `${(0.5 + Math.random() * 3).toFixed(1)} km`,
    amenities: hotelAmenities.slice(0, 3 + Math.floor(Math.random() * 4)),
    address: `${Math.floor(Math.random() * 200) + 1} ${destination.split(",")[0]} Street`,
    type: "hotel" as const,
    propertyType: "Hotel",
  }));

  const rentals = vacationRentalTypes.map((name, i) => ({
    id: `rental-${i + 1}`,
    name: `${name} in ${destination.split(",")[0]}`,
    image: rentalImages[i % rentalImages.length],
    rating: 4 + Math.random() * 1,
    reviewCount: Math.floor(20 + Math.random() * 500),
    pricePerNight: Math.round(rentalBasePrice + Math.random() * rentalBasePrice),
    currency: "USD",
    distanceFromCenter: `${(0.3 + Math.random() * 5).toFixed(1)} km`,
    amenities: rentalAmenities.slice(0, 4 + Math.floor(Math.random() * 4)),
    address: `${destination.split(",")[0]}`,
    type: "vacation_rental" as const,
    propertyType: propertyTypes[i % propertyTypes.length],
  }));

  return [...hotels, ...rentals].sort((a, b) => b.rating - a.rating);
}

function generateMockWeather(destination: string, startDate: string) {
  const conditions = ["Clear", "Partly Cloudy", "Cloudy", "Light Rain", "Sunny"];
  const icons = ["sun", "cloud-sun", "cloud", "cloud-rain", "sun"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const conditionIndex = Math.floor(Math.random() * conditions.length);
    const baseTemp = 15 + Math.random() * 15;

    return {
      date: date.toISOString().split("T")[0],
      dayName: dayNames[date.getDay()],
      tempHigh: Math.round(baseTemp + 5),
      tempLow: Math.round(baseTemp - 5),
      condition: conditions[conditionIndex],
      icon: icons[conditionIndex],
      precipitation: Math.round(Math.random() * 40),
      humidity: Math.round(50 + Math.random() * 30),
      windSpeed: Math.round(5 + Math.random() * 20),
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

function generateMockVideos(destination: string) {
  const city = destination.split(",")[0];
  
  const travelVideos = [
    { type: "Travel Guide", category: "travel" },
    { type: "Hidden Gems", category: "travel" },
    { type: "Budget Tips", category: "travel" },
    { type: "Top Attractions", category: "places" },
    { type: "Must-See Places", category: "places" },
    { type: "Local Landmarks", category: "places" },
  ];

  const foodVideos = [
    { type: "Food Tour", category: "food" },
    { type: "Street Food Guide", category: "food" },
    { type: "Best Restaurants", category: "food" },
    { type: "Local Cuisine", category: "food" },
  ];

  const placesVideos = [
    { type: "Walking Tour", category: "places" },
    { type: "Day Trip Ideas", category: "places" },
  ];

  const allVideos = [...travelVideos, ...foodVideos, ...placesVideos];

  const travelThumbnails = [
    "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=640&q=80",
    "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=640&q=80",
    "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=640&q=80",
  ];

  const foodThumbnails = [
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=640&q=80",
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=640&q=80",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=640&q=80",
    "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=640&q=80",
  ];

  const placesThumbnails = [
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=640&q=80",
    "https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=640&q=80",
    "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=640&q=80",
  ];

  return allVideos.map((video, i) => {
    const thumbnails = video.category === "food" 
      ? foodThumbnails 
      : video.category === "places" 
        ? placesThumbnails 
        : travelThumbnails;
    
    return {
      id: `video-${video.category}-${i + 1}`,
      title: `${city} ${video.type} - Must-See ${new Date().getFullYear()}`,
      thumbnail: thumbnails[i % thumbnails.length],
      channelName: video.category === "food" 
        ? "Travel Foodie Channel" 
        : video.category === "places" 
          ? "Explore Places" 
          : "Travel Explorer Channel",
      duration: `${10 + Math.floor(Math.random() * 20)}:${String(Math.floor(Math.random() * 60)).padStart(2, "0")}`,
      viewCount: `${Math.floor(100 + Math.random() * 900)}K`,
      publishedAt: `${Math.floor(1 + Math.random() * 11)} months ago`,
      category: video.category,
    };
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Set up authentication FIRST
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Main trip planning endpoint
  app.post("/api/plan-trip", async (req, res) => {
    try {
      const preferences = tripPreferencesSchema.parse(req.body);
      
      // Generate all data in parallel
      const [flights, hotels, weather, currency, videos, itineraryData] = await Promise.all([
        Promise.resolve(generateMockFlights(
          preferences.departureCity,
          preferences.destination,
          preferences.startDate,
          preferences.travelers
        )),
        Promise.resolve(generateMockHotels(preferences.destination, preferences.budget)),
        Promise.resolve(generateMockWeather(preferences.destination, preferences.startDate)),
        Promise.resolve(generateMockCurrency(preferences.destination)),
        Promise.resolve(generateMockVideos(preferences.destination)),
        generateItinerary(preferences),
      ]);

      // Calculate total estimated cost
      const flightCost = (flights[0]?.price || 0) * preferences.travelers * 2; // Round trip
      const hotelCost = (hotels[0]?.pricePerNight || 0) * itineraryData.days.length;
      const activitiesCost = itineraryData.days.reduce((sum, day) => sum + day.dailyBudget, 0);
      const totalEstimatedCost = flightCost + hotelCost + activitiesCost;

      const tripPlan = {
        id: `trip-${Date.now()}`,
        preferences,
        flights,
        hotels,
        weather,
        currency,
        videos,
        itinerary: itineraryData.days,
        safety: itineraryData.safetyInfo,
        totalEstimatedCost,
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
      const weather = generateMockWeather(city, new Date().toISOString());
      res.json(weather);
    } catch (error) {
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

  // Search flights
  app.post("/api/flights/search", async (req, res) => {
    try {
      const { origin, destination, date, travelers } = req.body;
      const flights = generateMockFlights(origin, destination, date, travelers);
      res.json(flights);
    } catch (error) {
      res.status(500).json({ error: "Failed to search flights" });
    }
  });

  // Search hotels
  app.post("/api/hotels/search", async (req, res) => {
    try {
      const { destination, budget } = req.body;
      const hotels = generateMockHotels(destination, budget);
      res.json(hotels);
    } catch (error) {
      res.status(500).json({ error: "Failed to search hotels" });
    }
  });

  // Export trip as PDF (stub - would use pdfkit in production)
  app.post("/api/export/pdf", async (req, res) => {
    try {
      const { tripPlan } = req.body;
      
      // For now, return a simple text response
      // In production, you would use PDFKit to generate a proper PDF
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="trip-plan.pdf"`);
      
      // Simple PDF-like text output for demo
      const content = `
Trip to ${tripPlan.preferences.destination}
============================================

Dates: ${tripPlan.preferences.startDate} to ${tripPlan.preferences.endDate}
Travelers: ${tripPlan.preferences.travelers}
Budget: ${tripPlan.preferences.budget}

Estimated Total: $${tripPlan.totalEstimatedCost}

Itinerary:
${tripPlan.itinerary.map((day: any) => `
Day ${day.day}: ${day.title}
${day.activities.map((a: any) => `  - ${a.time}: ${a.title}`).join("\n")}
`).join("\n")}
      `;
      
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

  return httpServer;
}
