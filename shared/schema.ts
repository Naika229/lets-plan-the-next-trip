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
  travelStyle: z.array(z.enum(["adventure", "relaxation", "cultural", "family", "romantic", "solo"])).min(1).max(2),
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
  category: z.enum(["travel", "food", "places"]).optional(),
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

// Inquiries table for contact forms
export const inquiries = pgTable("inquiries", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // "general" or "advertising"
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject"),
  message: text("message").notNull(),
  status: text("status").default("pending"), // "pending", "read", "replied"
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertInquirySchema = createInsertSchema(inquiries).omit({
  id: true,
  status: true,
  createdAt: true,
});

export type Inquiry = typeof inquiries.$inferSelect;
export type InsertInquiry = z.infer<typeof insertInquirySchema>;

// Popular destinations for autocomplete - comprehensive list of cities with airports
export const popularDestinations = [
  // Puerto Rico (Featured)
  { city: "San Juan", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Aguadilla", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Ponce", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Vieques", country: "Puerto Rico", code: "VQS", featured: true },
  { city: "Culebra", country: "Puerto Rico", code: "CPX", featured: true },
  
  // USA - Major Cities
  { city: "New York", country: "USA", code: "JFK" },
  { city: "Los Angeles", country: "USA", code: "LAX" },
  { city: "Chicago", country: "USA", code: "ORD" },
  { city: "Houston", country: "USA", code: "IAH" },
  { city: "Phoenix", country: "USA", code: "PHX" },
  { city: "Philadelphia", country: "USA", code: "PHL" },
  { city: "San Antonio", country: "USA", code: "SAT" },
  { city: "San Diego", country: "USA", code: "SAN" },
  { city: "Dallas", country: "USA", code: "DFW" },
  { city: "San Jose", country: "USA", code: "SJC" },
  { city: "Austin", country: "USA", code: "AUS" },
  { city: "Jacksonville", country: "USA", code: "JAX" },
  { city: "Fort Worth", country: "USA", code: "DFW" },
  { city: "Columbus", country: "USA", code: "CMH" },
  { city: "Charlotte", country: "USA", code: "CLT" },
  { city: "San Francisco", country: "USA", code: "SFO" },
  { city: "Indianapolis", country: "USA", code: "IND" },
  { city: "Seattle", country: "USA", code: "SEA" },
  { city: "Denver", country: "USA", code: "DEN" },
  { city: "Washington DC", country: "USA", code: "DCA" },
  { city: "Boston", country: "USA", code: "BOS" },
  { city: "Nashville", country: "USA", code: "BNA" },
  { city: "Detroit", country: "USA", code: "DTW" },
  { city: "Portland", country: "USA", code: "PDX" },
  { city: "Las Vegas", country: "USA", code: "LAS" },
  { city: "Memphis", country: "USA", code: "MEM" },
  { city: "Louisville", country: "USA", code: "SDF" },
  { city: "Baltimore", country: "USA", code: "BWI" },
  { city: "Milwaukee", country: "USA", code: "MKE" },
  { city: "Albuquerque", country: "USA", code: "ABQ" },
  { city: "Tucson", country: "USA", code: "TUS" },
  { city: "Fresno", country: "USA", code: "FAT" },
  { city: "Sacramento", country: "USA", code: "SMF" },
  { city: "Atlanta", country: "USA", code: "ATL" },
  { city: "Miami", country: "USA", code: "MIA" },
  { city: "Orlando", country: "USA", code: "MCO" },
  { city: "Tampa", country: "USA", code: "TPA" },
  { city: "Fort Lauderdale", country: "USA", code: "FLL" },
  { city: "Minneapolis", country: "USA", code: "MSP" },
  { city: "Cleveland", country: "USA", code: "CLE" },
  { city: "New Orleans", country: "USA", code: "MSY" },
  { city: "Pittsburgh", country: "USA", code: "PIT" },
  { city: "St. Louis", country: "USA", code: "STL" },
  { city: "Kansas City", country: "USA", code: "MCI" },
  { city: "Salt Lake City", country: "USA", code: "SLC" },
  { city: "Raleigh", country: "USA", code: "RDU" },
  { city: "Cincinnati", country: "USA", code: "CVG" },
  { city: "Buffalo", country: "USA", code: "BUF" },
  { city: "Honolulu", country: "USA", code: "HNL" },
  { city: "Maui", country: "USA", code: "OGG" },
  { city: "Anchorage", country: "USA", code: "ANC" },
  { city: "Palm Beach", country: "USA", code: "PBI" },
  { city: "Savannah", country: "USA", code: "SAV" },
  { city: "Charleston", country: "USA", code: "CHS" },
  { city: "Myrtle Beach", country: "USA", code: "MYR" },
  { city: "Key West", country: "USA", code: "EYW" },
  { city: "Hartford", country: "USA", code: "BDL" },
  { city: "New Haven", country: "USA", code: "HVN" },
  
  // Canada
  { city: "Toronto", country: "Canada", code: "YYZ" },
  { city: "Vancouver", country: "Canada", code: "YVR" },
  { city: "Montreal", country: "Canada", code: "YUL" },
  { city: "Calgary", country: "Canada", code: "YYC" },
  { city: "Ottawa", country: "Canada", code: "YOW" },
  { city: "Edmonton", country: "Canada", code: "YEG" },
  { city: "Quebec City", country: "Canada", code: "YQB" },
  
  // Mexico & Caribbean
  { city: "Mexico City", country: "Mexico", code: "MEX" },
  { city: "Cancun", country: "Mexico", code: "CUN" },
  { city: "Cabo San Lucas", country: "Mexico", code: "SJD" },
  { city: "Puerto Vallarta", country: "Mexico", code: "PVR" },
  { city: "Guadalajara", country: "Mexico", code: "GDL" },
  { city: "Monterrey", country: "Mexico", code: "MTY" },
  { city: "Cozumel", country: "Mexico", code: "CZM" },
  { city: "Playa del Carmen", country: "Mexico", code: "CUN" },
  { city: "Nassau", country: "Bahamas", code: "NAS" },
  { city: "Punta Cana", country: "Dominican Republic", code: "PUJ" },
  { city: "Santo Domingo", country: "Dominican Republic", code: "SDQ" },
  { city: "Montego Bay", country: "Jamaica", code: "MBJ" },
  { city: "Kingston", country: "Jamaica", code: "KIN" },
  { city: "Aruba", country: "Aruba", code: "AUA" },
  { city: "Curacao", country: "Curacao", code: "CUR" },
  { city: "St. Thomas", country: "US Virgin Islands", code: "STT" },
  { city: "St. Croix", country: "US Virgin Islands", code: "STX" },
  { city: "Barbados", country: "Barbados", code: "BGI" },
  { city: "Grand Cayman", country: "Cayman Islands", code: "GCM" },
  { city: "Turks and Caicos", country: "Turks and Caicos", code: "PLS" },
  { city: "St. Maarten", country: "St. Maarten", code: "SXM" },
  { city: "Bermuda", country: "Bermuda", code: "BDA" },
  
  // Central & South America
  { city: "San Jose", country: "Costa Rica", code: "SJO" },
  { city: "Panama City", country: "Panama", code: "PTY" },
  { city: "Bogota", country: "Colombia", code: "BOG" },
  { city: "Cartagena", country: "Colombia", code: "CTG" },
  { city: "Medellin", country: "Colombia", code: "MDE" },
  { city: "Lima", country: "Peru", code: "LIM" },
  { city: "Cusco", country: "Peru", code: "CUZ" },
  { city: "Buenos Aires", country: "Argentina", code: "EZE" },
  { city: "Rio de Janeiro", country: "Brazil", code: "GIG" },
  { city: "Sao Paulo", country: "Brazil", code: "GRU" },
  { city: "Santiago", country: "Chile", code: "SCL" },
  { city: "Quito", country: "Ecuador", code: "UIO" },
  { city: "Belize City", country: "Belize", code: "BZE" },
  
  // Europe
  { city: "London", country: "United Kingdom", code: "LHR" },
  { city: "Manchester", country: "United Kingdom", code: "MAN" },
  { city: "Edinburgh", country: "United Kingdom", code: "EDI" },
  { city: "Dublin", country: "Ireland", code: "DUB" },
  { city: "Paris", country: "France", code: "CDG" },
  { city: "Nice", country: "France", code: "NCE" },
  { city: "Lyon", country: "France", code: "LYS" },
  { city: "Amsterdam", country: "Netherlands", code: "AMS" },
  { city: "Brussels", country: "Belgium", code: "BRU" },
  { city: "Frankfurt", country: "Germany", code: "FRA" },
  { city: "Munich", country: "Germany", code: "MUC" },
  { city: "Berlin", country: "Germany", code: "BER" },
  { city: "Zurich", country: "Switzerland", code: "ZRH" },
  { city: "Geneva", country: "Switzerland", code: "GVA" },
  { city: "Vienna", country: "Austria", code: "VIE" },
  { city: "Rome", country: "Italy", code: "FCO" },
  { city: "Milan", country: "Italy", code: "MXP" },
  { city: "Venice", country: "Italy", code: "VCE" },
  { city: "Florence", country: "Italy", code: "FLR" },
  { city: "Naples", country: "Italy", code: "NAP" },
  { city: "Madrid", country: "Spain", code: "MAD" },
  { city: "Barcelona", country: "Spain", code: "BCN" },
  { city: "Malaga", country: "Spain", code: "AGP" },
  { city: "Seville", country: "Spain", code: "SVQ" },
  { city: "Ibiza", country: "Spain", code: "IBZ" },
  { city: "Lisbon", country: "Portugal", code: "LIS" },
  { city: "Porto", country: "Portugal", code: "OPO" },
  { city: "Athens", country: "Greece", code: "ATH" },
  { city: "Santorini", country: "Greece", code: "JTR" },
  { city: "Mykonos", country: "Greece", code: "JMK" },
  { city: "Prague", country: "Czech Republic", code: "PRG" },
  { city: "Budapest", country: "Hungary", code: "BUD" },
  { city: "Warsaw", country: "Poland", code: "WAW" },
  { city: "Krakow", country: "Poland", code: "KRK" },
  { city: "Copenhagen", country: "Denmark", code: "CPH" },
  { city: "Stockholm", country: "Sweden", code: "ARN" },
  { city: "Oslo", country: "Norway", code: "OSL" },
  { city: "Helsinki", country: "Finland", code: "HEL" },
  { city: "Reykjavik", country: "Iceland", code: "KEF" },
  { city: "Moscow", country: "Russia", code: "SVO" },
  { city: "Istanbul", country: "Turkey", code: "IST" },
  
  // Middle East
  { city: "Dubai", country: "UAE", code: "DXB" },
  { city: "Abu Dhabi", country: "UAE", code: "AUH" },
  { city: "Doha", country: "Qatar", code: "DOH" },
  { city: "Tel Aviv", country: "Israel", code: "TLV" },
  { city: "Amman", country: "Jordan", code: "AMM" },
  { city: "Cairo", country: "Egypt", code: "CAI" },
  { city: "Marrakech", country: "Morocco", code: "RAK" },
  { city: "Casablanca", country: "Morocco", code: "CMN" },
  
  // Asia
  { city: "Tokyo", country: "Japan", code: "NRT" },
  { city: "Osaka", country: "Japan", code: "KIX" },
  { city: "Kyoto", country: "Japan", code: "KIX" },
  { city: "Seoul", country: "South Korea", code: "ICN" },
  { city: "Beijing", country: "China", code: "PEK" },
  { city: "Shanghai", country: "China", code: "PVG" },
  { city: "Hong Kong", country: "Hong Kong", code: "HKG" },
  { city: "Taipei", country: "Taiwan", code: "TPE" },
  { city: "Singapore", country: "Singapore", code: "SIN" },
  { city: "Bangkok", country: "Thailand", code: "BKK" },
  { city: "Phuket", country: "Thailand", code: "HKT" },
  { city: "Chiang Mai", country: "Thailand", code: "CNX" },
  { city: "Kuala Lumpur", country: "Malaysia", code: "KUL" },
  { city: "Bali", country: "Indonesia", code: "DPS" },
  { city: "Jakarta", country: "Indonesia", code: "CGK" },
  { city: "Manila", country: "Philippines", code: "MNL" },
  { city: "Cebu", country: "Philippines", code: "CEB" },
  { city: "Ho Chi Minh City", country: "Vietnam", code: "SGN" },
  { city: "Hanoi", country: "Vietnam", code: "HAN" },
  { city: "Mumbai", country: "India", code: "BOM" },
  { city: "New Delhi", country: "India", code: "DEL" },
  { city: "Goa", country: "India", code: "GOI" },
  { city: "Kathmandu", country: "Nepal", code: "KTM" },
  { city: "Maldives", country: "Maldives", code: "MLE" },
  { city: "Sri Lanka", country: "Sri Lanka", code: "CMB" },
  
  // Australia & Pacific
  { city: "Sydney", country: "Australia", code: "SYD" },
  { city: "Melbourne", country: "Australia", code: "MEL" },
  { city: "Brisbane", country: "Australia", code: "BNE" },
  { city: "Perth", country: "Australia", code: "PER" },
  { city: "Auckland", country: "New Zealand", code: "AKL" },
  { city: "Queenstown", country: "New Zealand", code: "ZQN" },
  { city: "Fiji", country: "Fiji", code: "NAN" },
  { city: "Tahiti", country: "French Polynesia", code: "PPT" },
  
  // Africa
  { city: "Cape Town", country: "South Africa", code: "CPT" },
  { city: "Johannesburg", country: "South Africa", code: "JNB" },
  { city: "Nairobi", country: "Kenya", code: "NBO" },
  { city: "Zanzibar", country: "Tanzania", code: "ZNZ" },
  { city: "Victoria Falls", country: "Zimbabwe", code: "VFA" },
  { city: "Mauritius", country: "Mauritius", code: "MRU" },
  { city: "Seychelles", country: "Seychelles", code: "SEZ" },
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
