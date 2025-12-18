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
  inspirationVideo: youtubeVideoSchema.optional(),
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
  // Puerto Rico - All Major Cities & Municipalities (Featured)
  { city: "San Juan", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Aguadilla", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Ponce", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Vieques", country: "Puerto Rico", code: "VQS", featured: true },
  { city: "Culebra", country: "Puerto Rico", code: "CPX", featured: true },
  { city: "Rincon", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Fajardo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Mayaguez", country: "Puerto Rico", code: "MAZ", featured: true },
  { city: "Arecibo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Cabo Rojo", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Guanica", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Humacao", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Luquillo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Carolina", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Bayamon", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Caguas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Dorado", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Isabela", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Lajas", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Rio Grande", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Guayama", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Yauco", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "San German", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Utuado", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Jayuya", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Adjuntas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Salinas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Coamo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Hormigueros", country: "Puerto Rico", code: "MAZ", featured: true },
  { city: "Moca", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Manati", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Vega Baja", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Vega Alta", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Toa Baja", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Toa Alta", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Catano", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Guaynabo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Trujillo Alto", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Juncos", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Las Piedras", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Naguabo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Ceiba", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Loiza", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Canovanas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Gurabo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "San Lorenzo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Patillas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Maunabo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Yabucoa", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Arroyo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Santa Isabel", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Juana Diaz", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Villalba", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Orocovis", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Barranquitas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Comerio", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Cidra", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Aguas Buenas", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Aibonito", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Cayey", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Ciales", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Morovis", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Corozal", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Naranjito", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Barceloneta", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Florida", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Hatillo", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Camuy", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "Quebradillas", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Lares", country: "Puerto Rico", code: "SJU", featured: true },
  { city: "San Sebastian", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Las Marias", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Maricao", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Sabana Grande", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Guayanilla", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Penuelas", country: "Puerto Rico", code: "PSE", featured: true },
  { city: "Anasco", country: "Puerto Rico", code: "BQN", featured: true },
  { city: "Aguada", country: "Puerto Rico", code: "BQN", featured: true },
  
  // USA - All 50 States (alphabetical by state)
  // Alabama
  { city: "Birmingham", country: "Alabama, USA", code: "BHM" },
  { city: "Mobile", country: "Alabama, USA", code: "MOB" },
  { city: "Montgomery", country: "Alabama, USA", code: "MGM" },
  // Alaska
  { city: "Anchorage", country: "Alaska, USA", code: "ANC" },
  { city: "Fairbanks", country: "Alaska, USA", code: "FAI" },
  { city: "Juneau", country: "Alaska, USA", code: "JNU" },
  // Arizona
  { city: "Phoenix", country: "Arizona, USA", code: "PHX" },
  { city: "Tucson", country: "Arizona, USA", code: "TUS" },
  { city: "Scottsdale", country: "Arizona, USA", code: "PHX" },
  { city: "Sedona", country: "Arizona, USA", code: "FLG" },
  // Arkansas
  { city: "Little Rock", country: "Arkansas, USA", code: "LIT" },
  { city: "Fayetteville", country: "Arkansas, USA", code: "XNA" },
  // California
  { city: "Los Angeles", country: "California, USA", code: "LAX" },
  { city: "San Francisco", country: "California, USA", code: "SFO" },
  { city: "San Diego", country: "California, USA", code: "SAN" },
  { city: "San Jose", country: "California, USA", code: "SJC" },
  { city: "Sacramento", country: "California, USA", code: "SMF" },
  { city: "Fresno", country: "California, USA", code: "FAT" },
  { city: "Oakland", country: "California, USA", code: "OAK" },
  { city: "Palm Springs", country: "California, USA", code: "PSP" },
  { city: "Santa Barbara", country: "California, USA", code: "SBA" },
  { city: "Napa Valley", country: "California, USA", code: "SFO" },
  // Colorado
  { city: "Denver", country: "Colorado, USA", code: "DEN" },
  { city: "Colorado Springs", country: "Colorado, USA", code: "COS" },
  { city: "Aspen", country: "Colorado, USA", code: "ASE" },
  { city: "Vail", country: "Colorado, USA", code: "EGE" },
  // Connecticut
  { city: "Hartford", country: "Connecticut, USA", code: "BDL" },
  { city: "New Haven", country: "Connecticut, USA", code: "HVN" },
  { city: "Stamford", country: "Connecticut, USA", code: "BDL" },
  // Delaware
  { city: "Wilmington", country: "Delaware, USA", code: "PHL" },
  { city: "Dover", country: "Delaware, USA", code: "PHL" },
  // Florida
  { city: "Miami", country: "Florida, USA", code: "MIA" },
  { city: "Orlando", country: "Florida, USA", code: "MCO" },
  { city: "Tampa", country: "Florida, USA", code: "TPA" },
  { city: "Fort Lauderdale", country: "Florida, USA", code: "FLL" },
  { city: "Jacksonville", country: "Florida, USA", code: "JAX" },
  { city: "Key West", country: "Florida, USA", code: "EYW" },
  { city: "Palm Beach", country: "Florida, USA", code: "PBI" },
  { city: "Naples", country: "Florida, USA", code: "RSW" },
  { city: "Sarasota", country: "Florida, USA", code: "SRQ" },
  // Georgia
  { city: "Atlanta", country: "Georgia, USA", code: "ATL" },
  { city: "Savannah", country: "Georgia, USA", code: "SAV" },
  { city: "Augusta", country: "Georgia, USA", code: "AGS" },
  // Hawaii
  { city: "Honolulu", country: "Hawaii, USA", code: "HNL" },
  { city: "Maui", country: "Hawaii, USA", code: "OGG" },
  { city: "Kauai", country: "Hawaii, USA", code: "LIH" },
  { city: "Kona", country: "Hawaii, USA", code: "KOA" },
  // Idaho
  { city: "Boise", country: "Idaho, USA", code: "BOI" },
  { city: "Sun Valley", country: "Idaho, USA", code: "SUN" },
  // Illinois
  { city: "Chicago", country: "Illinois, USA", code: "ORD" },
  { city: "Springfield", country: "Illinois, USA", code: "SPI" },
  // Indiana
  { city: "Indianapolis", country: "Indiana, USA", code: "IND" },
  { city: "Fort Wayne", country: "Indiana, USA", code: "FWA" },
  // Iowa
  { city: "Des Moines", country: "Iowa, USA", code: "DSM" },
  { city: "Cedar Rapids", country: "Iowa, USA", code: "CID" },
  // Kansas
  { city: "Wichita", country: "Kansas, USA", code: "ICT" },
  { city: "Kansas City", country: "Kansas, USA", code: "MCI" },
  // Kentucky
  { city: "Louisville", country: "Kentucky, USA", code: "SDF" },
  { city: "Lexington", country: "Kentucky, USA", code: "LEX" },
  // Louisiana
  { city: "New Orleans", country: "Louisiana, USA", code: "MSY" },
  { city: "Baton Rouge", country: "Louisiana, USA", code: "BTR" },
  // Maine
  { city: "Portland", country: "Maine, USA", code: "PWM" },
  { city: "Bangor", country: "Maine, USA", code: "BGR" },
  { city: "Bar Harbor", country: "Maine, USA", code: "BHB" },
  // Maryland
  { city: "Baltimore", country: "Maryland, USA", code: "BWI" },
  { city: "Annapolis", country: "Maryland, USA", code: "BWI" },
  // Massachusetts
  { city: "Boston", country: "Massachusetts, USA", code: "BOS" },
  { city: "Cape Cod", country: "Massachusetts, USA", code: "HYA" },
  { city: "Martha's Vineyard", country: "Massachusetts, USA", code: "MVY" },
  { city: "Nantucket", country: "Massachusetts, USA", code: "ACK" },
  // Michigan
  { city: "Detroit", country: "Michigan, USA", code: "DTW" },
  { city: "Grand Rapids", country: "Michigan, USA", code: "GRR" },
  { city: "Traverse City", country: "Michigan, USA", code: "TVC" },
  // Minnesota
  { city: "Minneapolis", country: "Minnesota, USA", code: "MSP" },
  { city: "St. Paul", country: "Minnesota, USA", code: "MSP" },
  { city: "Duluth", country: "Minnesota, USA", code: "DLH" },
  // Mississippi
  { city: "Jackson", country: "Mississippi, USA", code: "JAN" },
  { city: "Biloxi", country: "Mississippi, USA", code: "GPT" },
  // Missouri
  { city: "St. Louis", country: "Missouri, USA", code: "STL" },
  { city: "Kansas City", country: "Missouri, USA", code: "MCI" },
  { city: "Branson", country: "Missouri, USA", code: "BKG" },
  // Montana
  { city: "Billings", country: "Montana, USA", code: "BIL" },
  { city: "Bozeman", country: "Montana, USA", code: "BZN" },
  { city: "Missoula", country: "Montana, USA", code: "MSO" },
  // Nebraska
  { city: "Omaha", country: "Nebraska, USA", code: "OMA" },
  { city: "Lincoln", country: "Nebraska, USA", code: "LNK" },
  // Nevada
  { city: "Las Vegas", country: "Nevada, USA", code: "LAS" },
  { city: "Reno", country: "Nevada, USA", code: "RNO" },
  { city: "Lake Tahoe", country: "Nevada, USA", code: "RNO" },
  // New Hampshire
  { city: "Manchester", country: "New Hampshire, USA", code: "MHT" },
  { city: "Portsmouth", country: "New Hampshire, USA", code: "PSM" },
  // New Jersey
  { city: "Newark", country: "New Jersey, USA", code: "EWR" },
  { city: "Atlantic City", country: "New Jersey, USA", code: "ACY" },
  { city: "Jersey City", country: "New Jersey, USA", code: "EWR" },
  // New Mexico
  { city: "Albuquerque", country: "New Mexico, USA", code: "ABQ" },
  { city: "Santa Fe", country: "New Mexico, USA", code: "SAF" },
  // New York
  { city: "New York City", country: "New York, USA", code: "JFK" },
  { city: "Buffalo", country: "New York, USA", code: "BUF" },
  { city: "Albany", country: "New York, USA", code: "ALB" },
  { city: "Syracuse", country: "New York, USA", code: "SYR" },
  { city: "Long Island", country: "New York, USA", code: "ISP" },
  // North Carolina
  { city: "Charlotte", country: "North Carolina, USA", code: "CLT" },
  { city: "Raleigh", country: "North Carolina, USA", code: "RDU" },
  { city: "Asheville", country: "North Carolina, USA", code: "AVL" },
  { city: "Wilmington", country: "North Carolina, USA", code: "ILM" },
  // North Dakota
  { city: "Fargo", country: "North Dakota, USA", code: "FAR" },
  { city: "Bismarck", country: "North Dakota, USA", code: "BIS" },
  // Ohio
  { city: "Columbus", country: "Ohio, USA", code: "CMH" },
  { city: "Cleveland", country: "Ohio, USA", code: "CLE" },
  { city: "Cincinnati", country: "Ohio, USA", code: "CVG" },
  { city: "Dayton", country: "Ohio, USA", code: "DAY" },
  // Oklahoma
  { city: "Oklahoma City", country: "Oklahoma, USA", code: "OKC" },
  { city: "Tulsa", country: "Oklahoma, USA", code: "TUL" },
  // Oregon
  { city: "Portland", country: "Oregon, USA", code: "PDX" },
  { city: "Eugene", country: "Oregon, USA", code: "EUG" },
  { city: "Bend", country: "Oregon, USA", code: "RDM" },
  // Pennsylvania
  { city: "Philadelphia", country: "Pennsylvania, USA", code: "PHL" },
  { city: "Pittsburgh", country: "Pennsylvania, USA", code: "PIT" },
  { city: "Harrisburg", country: "Pennsylvania, USA", code: "MDT" },
  // Rhode Island
  { city: "Providence", country: "Rhode Island, USA", code: "PVD" },
  { city: "Newport", country: "Rhode Island, USA", code: "PVD" },
  // South Carolina
  { city: "Charleston", country: "South Carolina, USA", code: "CHS" },
  { city: "Myrtle Beach", country: "South Carolina, USA", code: "MYR" },
  { city: "Columbia", country: "South Carolina, USA", code: "CAE" },
  // South Dakota
  { city: "Sioux Falls", country: "South Dakota, USA", code: "FSD" },
  { city: "Rapid City", country: "South Dakota, USA", code: "RAP" },
  // Tennessee
  { city: "Nashville", country: "Tennessee, USA", code: "BNA" },
  { city: "Memphis", country: "Tennessee, USA", code: "MEM" },
  { city: "Knoxville", country: "Tennessee, USA", code: "TYS" },
  { city: "Gatlinburg", country: "Tennessee, USA", code: "TYS" },
  // Texas
  { city: "Houston", country: "Texas, USA", code: "IAH" },
  { city: "Dallas", country: "Texas, USA", code: "DFW" },
  { city: "Austin", country: "Texas, USA", code: "AUS" },
  { city: "San Antonio", country: "Texas, USA", code: "SAT" },
  { city: "Fort Worth", country: "Texas, USA", code: "DFW" },
  { city: "El Paso", country: "Texas, USA", code: "ELP" },
  // Utah
  { city: "Salt Lake City", country: "Utah, USA", code: "SLC" },
  { city: "Park City", country: "Utah, USA", code: "SLC" },
  { city: "St. George", country: "Utah, USA", code: "SGU" },
  // Vermont
  { city: "Burlington", country: "Vermont, USA", code: "BTV" },
  { city: "Stowe", country: "Vermont, USA", code: "BTV" },
  // Virginia
  { city: "Richmond", country: "Virginia, USA", code: "RIC" },
  { city: "Virginia Beach", country: "Virginia, USA", code: "ORF" },
  { city: "Norfolk", country: "Virginia, USA", code: "ORF" },
  { city: "Charlottesville", country: "Virginia, USA", code: "CHO" },
  // Washington
  { city: "Seattle", country: "Washington, USA", code: "SEA" },
  { city: "Spokane", country: "Washington, USA", code: "GEG" },
  { city: "Tacoma", country: "Washington, USA", code: "SEA" },
  // Washington DC
  { city: "Washington DC", country: "District of Columbia, USA", code: "DCA" },
  // West Virginia
  { city: "Charleston", country: "West Virginia, USA", code: "CRW" },
  { city: "Morgantown", country: "West Virginia, USA", code: "MGW" },
  // Wisconsin
  { city: "Milwaukee", country: "Wisconsin, USA", code: "MKE" },
  { city: "Madison", country: "Wisconsin, USA", code: "MSN" },
  { city: "Green Bay", country: "Wisconsin, USA", code: "GRB" },
  // Wyoming
  { city: "Jackson Hole", country: "Wyoming, USA", code: "JAC" },
  { city: "Cheyenne", country: "Wyoming, USA", code: "CYS" },
  { city: "Yellowstone", country: "Wyoming, USA", code: "JAC" },
  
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
