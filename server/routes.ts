import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { tripPreferencesSchema, insertInquirySchema } from "@shared/schema";
import { generateItinerary } from "./openai-helper";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

// Collaborative trip planning rooms
interface TripRoom {
  id: string;
  activities: string[];
  travelers: Set<WebSocket>;
}

const tripRooms = new Map<string, TripRoom>();

// Destination email for inquiries (stored in environment variable)
const INQUIRY_EMAIL = process.env.INQUIRY_EMAIL || "contact@tripplanner.com";

// Mock data generators for demo purposes
// Geographic climate data for realistic weather (temperatures in Fahrenheit)
const climateData: Record<string, { baseHigh: number; baseLow: number; conditions: string[] }> = {
  // Tropical destinations
  "San Juan": { baseHigh: 84, baseLow: 74, conditions: ["Sunny", "Partly Cloudy", "Light Rain"] },
  "Ponce": { baseHigh: 86, baseLow: 72, conditions: ["Sunny", "Partly Cloudy", "Clear"] },
  "Rincon": { baseHigh: 85, baseLow: 73, conditions: ["Sunny", "Partly Cloudy", "Clear"] },
  "Fajardo": { baseHigh: 84, baseLow: 74, conditions: ["Sunny", "Partly Cloudy", "Light Rain"] },
  "Miami": { baseHigh: 77, baseLow: 65, conditions: ["Sunny", "Partly Cloudy", "Clear"] },
  "Honolulu": { baseHigh: 82, baseLow: 70, conditions: ["Sunny", "Partly Cloudy", "Light Rain"] },
  "Cancun": { baseHigh: 84, baseLow: 72, conditions: ["Sunny", "Partly Cloudy", "Clear"] },
  "Bangkok": { baseHigh: 90, baseLow: 75, conditions: ["Sunny", "Partly Cloudy", "Cloudy"] },
  "Bali": { baseHigh: 88, baseLow: 76, conditions: ["Sunny", "Partly Cloudy", "Light Rain"] },
  // Mediterranean/Warm destinations
  "Barcelona": { baseHigh: 58, baseLow: 45, conditions: ["Partly Cloudy", "Clear", "Cloudy"] },
  "Rome": { baseHigh: 55, baseLow: 42, conditions: ["Partly Cloudy", "Cloudy", "Light Rain"] },
  "Athens": { baseHigh: 58, baseLow: 46, conditions: ["Partly Cloudy", "Clear", "Sunny"] },
  "Dubai": { baseHigh: 78, baseLow: 62, conditions: ["Sunny", "Clear", "Partly Cloudy"] },
  // Cold/Temperate winter destinations
  "Paris": { baseHigh: 45, baseLow: 36, conditions: ["Cloudy", "Light Rain", "Partly Cloudy"] },
  "London": { baseHigh: 46, baseLow: 38, conditions: ["Cloudy", "Light Rain", "Partly Cloudy"] },
  "New York": { baseHigh: 42, baseLow: 32, conditions: ["Partly Cloudy", "Cloudy", "Clear"] },
  "Tokyo": { baseHigh: 52, baseLow: 40, conditions: ["Clear", "Partly Cloudy", "Sunny"] },
  "Chicago": { baseHigh: 36, baseLow: 24, conditions: ["Cloudy", "Partly Cloudy", "Clear"] },
  "Boston": { baseHigh: 40, baseLow: 28, conditions: ["Partly Cloudy", "Cloudy", "Clear"] },
  // Default for unknown destinations (moderate climate)
  "default": { baseHigh: 68, baseLow: 52, conditions: ["Partly Cloudy", "Clear", "Sunny"] },
};

function generateMockWeather(destination: string, startDate: string) {
  const icons: Record<string, string> = {
    "Sunny": "sun",
    "Clear": "sun", 
    "Partly Cloudy": "cloud-sun",
    "Cloudy": "cloud",
    "Light Rain": "cloud-rain",
  };
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  // Get city name and find matching climate data
  const city = destination.split(",")[0].trim();
  const climate = climateData[city] || climateData["default"];

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const condition = climate.conditions[Math.floor(Math.random() * climate.conditions.length)];
    // Add some daily variation (+/- 4 degrees)
    const variation = Math.round((Math.random() - 0.5) * 8);

    return {
      date: date.toISOString().split("T")[0],
      dayName: dayNames[date.getDay()],
      tempHigh: climate.baseHigh + variation,
      tempLow: climate.baseLow + variation,
      condition,
      icon: icons[condition] || "sun",
      precipitation: condition === "Light Rain" ? Math.round(30 + Math.random() * 40) : Math.round(Math.random() * 20),
      humidity: Math.round(50 + Math.random() * 30),
      windSpeed: Math.round(5 + Math.random() * 15),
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
      
      // Generate all data in parallel (no flights or hotels - focus on attractions only)
      const [weather, currency, videos, itineraryData] = await Promise.all([
        Promise.resolve(generateMockWeather(preferences.destination, preferences.startDate)),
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

  // WebSocket server for collaborative trip planning
  const wss = new WebSocketServer({ server: httpServer, path: "/ws/collaborate" });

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

  return httpServer;
}
