import { pgTable, text, varchar, integer, timestamp, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { sql } from "drizzle-orm";

// Trip preferences schema for user input
export const tripPreferencesSchema = z.object({
  destination: z.string().min(1, "Destination is required"),
  departureCity: z.string().min(1, "Departure city is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  budget: z.enum(["budget", "moderate", "luxury"]),
  travelStyle: z.enum(["adventure", "relaxation", "cultural", "family", "romantic", "solo"]),
  interests: z.array(z.string()).min(1, "Select at least one interest"),
  travelers: z.number().min(1).max(20),
});

export type TripPreferences = z.infer<typeof tripPreferencesSchema>;

// Flight data types
export const flightSchema = z.object({
  id: z.string(),
  airline: z.string(),
  airlineLogo: z.string().optional(),
  departureTime: z.string(),
  arrivalTime: z.string(),
  departureAirport: z.string(),
  arrivalAirport: z.string(),
  duration: z.string(),
  stops: z.number(),
  price: z.number(),
  currency: z.string(),
  cabinClass: z.string(),
});

export type Flight = z.infer<typeof flightSchema>;

// Hotel/Accommodation data types
export const hotelSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string(),
  rating: z.number(),
  reviewCount: z.number(),
  pricePerNight: z.number(),
  currency: z.string(),
  distanceFromCenter: z.string(),
  amenities: z.array(z.string()),
  address: z.string(),
  type: z.enum(["hotel", "vacation_rental"]).default("hotel"),
  propertyType: z.string().optional(),
});

export type Hotel = z.infer<typeof hotelSchema>;

// Weather data types
export const weatherDaySchema = z.object({
  date: z.string(),
  dayName: z.string(),
  tempHigh: z.number(),
  tempLow: z.number(),
  condition: z.string(),
  icon: z.string(),
  precipitation: z.number(),
  humidity: z.number(),
  windSpeed: z.number(),
});

export type WeatherDay = z.infer<typeof weatherDaySchema>;

// Currency data types
export const currencyRateSchema = z.object({
  code: z.string(),
  name: z.string(),
  rate: z.number(),
  symbol: z.string(),
});

export type CurrencyRate = z.infer<typeof currencyRateSchema>;

// YouTube video types
export const youtubeVideoSchema = z.object({
  id: z.string(),
  title: z.string(),
  thumbnail: z.string(),
  channelName: z.string(),
  duration: z.string(),
  viewCount: z.string(),
  publishedAt: z.string(),
});

export type YouTubeVideo = z.infer<typeof youtubeVideoSchema>;

// Itinerary types
export const activitySchema = z.object({
  id: z.string(),
  time: z.string(),
  title: z.string(),
  description: z.string(),
  location: z.string(),
  duration: z.string(),
  type: z.enum(["transport", "food", "activity", "accommodation", "sightseeing", "shopping"]),
  estimatedCost: z.number().optional(),
});

export type Activity = z.infer<typeof activitySchema>;

export const itineraryDaySchema = z.object({
  day: z.number(),
  date: z.string(),
  title: z.string(),
  activities: z.array(activitySchema),
  dailyBudget: z.number(),
});

export type ItineraryDay = z.infer<typeof itineraryDaySchema>;

// Safety and travel info types
export const safetyInfoSchema = z.object({
  overallRisk: z.enum(["low", "moderate", "high"]),
  healthAdvice: z.array(z.string()),
  travelAdvisories: z.array(z.string()),
  emergencyNumbers: z.object({
    police: z.string(),
    ambulance: z.string(),
    fire: z.string(),
  }),
  localCustoms: z.array(z.string()),
  visaRequirements: z.string(),
});

export type SafetyInfo = z.infer<typeof safetyInfoSchema>;

// Complete trip plan types
export const tripPlanSchema = z.object({
  id: z.string(),
  preferences: tripPreferencesSchema,
  flights: z.array(flightSchema),
  hotels: z.array(hotelSchema),
  weather: z.array(weatherDaySchema),
  currency: currencyRateSchema,
  videos: z.array(youtubeVideoSchema),
  itinerary: z.array(itineraryDaySchema),
  safety: safetyInfoSchema,
  totalEstimatedCost: z.number(),
  createdAt: z.string(),
});

export type TripPlan = z.infer<typeof tripPlanSchema>;

// Re-export auth models
export * from "./models/auth";

// Import users from auth for foreign key reference
import { users } from "./models/auth";

// Saved trips table
export const savedTrips = pgTable("saved_trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  destination: text("destination").notNull(),
  departureCity: text("departure_city").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  tripData: jsonb("trip_data").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSavedTripSchema = createInsertSchema(savedTrips).omit({
  id: true,
  createdAt: true,
});

export type SavedTrip = typeof savedTrips.$inferSelect;
export type InsertSavedTrip = z.infer<typeof insertSavedTripSchema>;

// Popular destinations for autocomplete
export const popularDestinations = [
  { city: "San Juan", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Vieques", country: "Puerto Rico", code: "VQS", featured: true },
  { city: "Rincon", country: "Puerto Rico", code: "RIN", featured: true },
  { city: "Culebra", country: "Puerto Rico", code: "CPX", featured: true },
  { city: "Ponce", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Paris", country: "France", code: "PAR" },
  { city: "Tokyo", country: "Japan", code: "TYO" },
  { city: "New York", country: "USA", code: "NYC" },
  { city: "London", country: "United Kingdom", code: "LON" },
  { city: "Rome", country: "Italy", code: "ROM" },
  { city: "Barcelona", country: "Spain", code: "BCN" },
  { city: "Dubai", country: "UAE", code: "DXB" },
  { city: "Cancun", country: "Mexico", code: "CUN" },
  { city: "Miami", country: "USA", code: "MIA" },
  { city: "Bali", country: "Indonesia", code: "DPS" },
  { city: "Sydney", country: "Australia", code: "SYD" },
  { city: "Amsterdam", country: "Netherlands", code: "AMS" },
  { city: "Bangkok", country: "Thailand", code: "BKK" },
];

// Travel interests options
export const travelInterests = [
  "Beaches",
  "Mountains",
  "History",
  "Food & Dining",
  "Nightlife",
  "Museums",
  "Shopping",
  "Nature",
  "Adventure Sports",
  "Photography",
  "Local Culture",
  "Wellness & Spa",
];
