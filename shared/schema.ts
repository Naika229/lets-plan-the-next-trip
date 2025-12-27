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
  travelStyle: z.array(z.enum(["adventure", "relaxation", "cultural", "family", "romantic", "solo", "foodie", "nature", "nightlife", "photography"])).min(1).max(2),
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

// Claimed trips table for cross-device access via magic link
export const claimedTrips = pgTable("claimed_trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  accessToken: text("access_token").notNull(), // Random token for secure access
  tripData: jsonb("trip_data").notNull(),
  destination: text("destination").notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  lastAccessedAt: timestamp("last_accessed_at").defaultNow(),
});

export const insertClaimedTripSchema = createInsertSchema(claimedTrips).omit({
  id: true,
  createdAt: true,
  lastAccessedAt: true,
});

export type ClaimedTrip = typeof claimedTrips.$inferSelect;
export type InsertClaimedTrip = z.infer<typeof insertClaimedTripSchema>;

// Collaborative trips table for real-time planning
export const collabTrips = pgTable("collab_trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id"), // Tenant isolation: trip belongs to a partner (null = platform-wide)
  title: text("title").notNull(),
  destination: text("destination"),
  startDate: text("start_date"),
  endDate: text("end_date"),
  ownerId: varchar("owner_id"),
  partnerCode: text("partner_code"), // For subdomain/QR code partners
  isPublic: boolean("is_public").default(false),
  embedEnabled: boolean("embed_enabled").default(false), // For read-only hotel/resort embeds
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertCollabTripSchema = createInsertSchema(collabTrips).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CollabTrip = typeof collabTrips.$inferSelect;
export type InsertCollabTrip = z.infer<typeof insertCollabTripSchema>;

// Trip items table for lodging, activities, notes, tasks
export const tripItems = pgTable("trip_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => collabTrips.id).notNull(),
  type: text("type").notNull(), // "lodging", "activity", "note", "task"
  content: jsonb("content").notNull(), // Flexible JSON for different item types
  position: integer("position").notNull().default(0),
  dayIndex: integer("day_index"), // Which day this belongs to (0-based)
  createdById: varchar("created_by_id"),
  createdByName: text("created_by_name"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertTripItemSchema = createInsertSchema(tripItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type TripItem = typeof tripItems.$inferSelect;
export type InsertTripItem = z.infer<typeof insertTripItemSchema>;

// Item content validation schemas
export const lodgingContentSchema = z.object({
  name: z.string(),
  address: z.string().optional(),
  checkIn: z.string().optional(),
  checkOut: z.string().optional(),
  confirmationNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const activityContentSchema = z.object({
  title: z.string(),
  location: z.string().optional(),
  time: z.string().optional(),
  duration: z.string().optional(),
  description: z.string().optional(),
  category: z.string().optional(),
});

export const noteContentSchema = z.object({
  text: z.string(),
  color: z.string().optional(),
});

export const taskContentSchema = z.object({
  title: z.string(),
  completed: z.boolean().default(false),
  assignedTo: z.string().optional(),
  dueDate: z.string().optional(),
});

export const tripItemContentSchema = z.union([
  lodgingContentSchema,
  activityContentSchema,
  noteContentSchema,
  taskContentSchema,
]);

// Trip edits audit log table
export const tripEdits = pgTable("trip_edits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id"), // Tenant isolation: denormalized for query efficiency
  itemId: varchar("item_id").references(() => tripItems.id),
  tripId: varchar("trip_id").references(() => collabTrips.id).notNull(),
  userId: varchar("user_id"),
  userName: text("user_name"),
  action: text("action").notNull(), // "create", "update", "delete", "reorder"
  payload: jsonb("payload"), // The change data
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTripEditSchema = createInsertSchema(tripEdits).omit({
  id: true,
  createdAt: true,
});

export type TripEdit = typeof tripEdits.$inferSelect;
export type InsertTripEdit = z.infer<typeof insertTripEditSchema>;

// Collaborative trip members with roles
export const collabTripMembers = pgTable("collab_trip_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id"), // Tenant isolation: denormalized for query efficiency
  tripId: varchar("trip_id").references(() => collabTrips.id).notNull(),
  userId: varchar("user_id"),
  email: text("email"),
  displayName: text("display_name"),
  role: text("role").notNull().default("traveler"), // "admin", "traveler", "viewer"
  joinedAt: timestamp("joined_at").defaultNow(),
  lastSeenAt: timestamp("last_seen_at"),
});

export const insertCollabTripMemberSchema = createInsertSchema(collabTripMembers).omit({
  id: true,
  joinedAt: true,
  lastSeenAt: true,
});

export type CollabTripMember = typeof collabTripMembers.$inferSelect;
export type InsertCollabTripMember = z.infer<typeof insertCollabTripMemberSchema>;

// Invite tokens for secure role-based sharing
export const tripInviteTokens = pgTable("trip_invite_tokens", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id"), // Tenant isolation: denormalized for query efficiency
  tripId: varchar("trip_id").references(() => collabTrips.id).notNull(),
  token: text("token").notNull().unique(), // Unique invite code
  role: text("role").notNull().default("traveler"), // Role granted when used: "admin", "traveler", "viewer"
  createdById: varchar("created_by_id"),
  createdByName: text("created_by_name"),
  maxUses: integer("max_uses"), // null = unlimited
  usedCount: integer("used_count").default(0),
  expiresAt: timestamp("expires_at"), // null = never expires
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTripInviteTokenSchema = createInsertSchema(tripInviteTokens).omit({
  id: true,
  usedCount: true,
  createdAt: true,
});

export type TripInviteToken = typeof tripInviteTokens.$inferSelect;
export type InsertTripInviteToken = z.infer<typeof insertTripInviteTokenSchema>;

// Re-export auth models
export * from "./models/auth";

// Import users from auth for foreign key reference
import { users } from "./models/auth";

// Partner users table for tenant-scoped authentication
export const partnerUsers = pgTable("partner_users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").notNull(), // Tenant isolation: user belongs to partner
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull(),
  role: text("role").notNull().default("member"), // "owner", "admin", "member", "viewer"
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
}, (table) => ({
  // Tenant-scoped email uniqueness: same email can exist across different partners
  uniquePartnerEmail: sql`CREATE UNIQUE INDEX IF NOT EXISTS partner_users_partner_email_idx ON partner_users(partner_id, email)`,
}));

export const insertPartnerUserSchema = createInsertSchema(partnerUsers).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export type PartnerUser = typeof partnerUsers.$inferSelect;
export type InsertPartnerUser = z.infer<typeof insertPartnerUserSchema>;

// Saved trips table
export const savedTrips = pgTable("saved_trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id"), // Tenant isolation: trip belongs to a partner (null = platform-wide)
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

// Trip travelers table for collaborative trips with roles
export const tripTravelers = pgTable("trip_travelers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => savedTrips.id).notNull(),
  userId: varchar("user_id").references(() => users.id),
  email: text("email").notNull(),
  role: text("role").notNull().default("viewer"), // "owner", "editor", "viewer"
  invitedAt: timestamp("invited_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
});

export const insertTripTravelerSchema = createInsertSchema(tripTravelers).omit({
  id: true,
  invitedAt: true,
  acceptedAt: true,
});

export type TripTraveler = typeof tripTravelers.$inferSelect;
export type InsertTripTraveler = z.infer<typeof insertTripTravelerSchema>;

// Trip invites table for pending invitations with role
export const tripInvites = pgTable("trip_invites", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => savedTrips.id).notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("editor"), // "editor" or "viewer"
  token: text("token").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
  acceptedAt: timestamp("accepted_at"),
});

export const insertTripInviteSchema = createInsertSchema(tripInvites).omit({
  id: true,
  token: true,
  createdAt: true,
  expiresAt: true,
  acceptedAt: true,
});

export type TripInvite = typeof tripInvites.$inferSelect;
export type InsertTripInvite = z.infer<typeof insertTripInviteSchema>;

// Trip days table for collaborative day planning with dates
export const tripDays = pgTable("trip_days", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => savedTrips.id).notNull(),
  dayIndex: integer("day_index").notNull(), // 0-based
  date: text("date").notNull(), // calculated from trip start_date + dayIndex
  towns: jsonb("towns").default([]), // array of towns with notes
});

export const insertTripDaySchema = createInsertSchema(tripDays).omit({
  id: true,
});

export type TripDay = typeof tripDays.$inferSelect;
export type InsertTripDay = z.infer<typeof insertTripDaySchema>;

// Municipality suggestion types with tags
export const municipalitySuggestionSchema = z.object({
  name: z.string(),
  region: z.string(),
  tags: z.array(z.enum(["beach", "hike", "history", "nature", "culture", "food", "adventure"])),
  attractions: z.array(z.object({
    name: z.string(),
    type: z.string(),
    description: z.string(),
  })),
});

export type MunicipalitySuggestion = z.infer<typeof municipalitySuggestionSchema>;

// Popular destinations for autocomplete - Puerto Rico municipalities only
export const popularDestinations = [
  // GLOBAL DESTINATIONS - Major Cities Worldwide
  // North America
  { city: "New York", country: "United States", code: "NYC", featured: true },
  { city: "Los Angeles", country: "United States", code: "LAX", featured: true },
  { city: "Miami", country: "United States", code: "MIA", featured: true },
  { city: "Chicago", country: "United States", code: "ORD", featured: true },
  { city: "San Francisco", country: "United States", code: "SFO", featured: true },
  { city: "Las Vegas", country: "United States", code: "LAS", featured: true },
  { city: "Orlando", country: "United States", code: "MCO", featured: true },
  { city: "Seattle", country: "United States", code: "SEA", featured: true },
  { city: "Boston", country: "United States", code: "BOS", featured: true },
  { city: "Washington D.C.", country: "United States", code: "DCA", featured: true },
  { city: "New Orleans", country: "United States", code: "MSY", featured: true },
  { city: "Denver", country: "United States", code: "DEN", featured: true },
  { city: "Austin", country: "United States", code: "AUS", featured: true },
  { city: "Nashville", country: "United States", code: "BNA", featured: true },
  { city: "San Diego", country: "United States", code: "SAN", featured: true },
  { city: "Honolulu", country: "United States", code: "HNL", featured: true },
  { city: "Toronto", country: "Canada", code: "YYZ", featured: true },
  { city: "Vancouver", country: "Canada", code: "YVR", featured: true },
  { city: "Montreal", country: "Canada", code: "YUL", featured: true },
  { city: "Mexico City", country: "Mexico", code: "MEX", featured: true },
  { city: "Cancun", country: "Mexico", code: "CUN", featured: true },
  { city: "Cabo San Lucas", country: "Mexico", code: "SJD", featured: true },
  { city: "Tulum", country: "Mexico", code: "TUL", featured: true },
  
  // Caribbean
  { city: "Punta Cana", country: "Dominican Republic", code: "PUJ", featured: true },
  { city: "Santo Domingo", country: "Dominican Republic", code: "SDQ", featured: true },
  { city: "Nassau", country: "Bahamas", code: "NAS", featured: true },
  { city: "Kingston", country: "Jamaica", code: "KIN", featured: true },
  { city: "Montego Bay", country: "Jamaica", code: "MBJ", featured: true },
  { city: "Aruba", country: "Aruba", code: "AUA", featured: true },
  { city: "Barbados", country: "Barbados", code: "BGI", featured: true },
  { city: "St. Thomas", country: "US Virgin Islands", code: "STT", featured: true },
  { city: "Turks and Caicos", country: "Turks and Caicos", code: "PLS", featured: true },
  
  // Europe
  { city: "London", country: "United Kingdom", code: "LHR", featured: true },
  { city: "Paris", country: "France", code: "CDG", featured: true },
  { city: "Rome", country: "Italy", code: "FCO", featured: true },
  { city: "Barcelona", country: "Spain", code: "BCN", featured: true },
  { city: "Madrid", country: "Spain", code: "MAD", featured: true },
  { city: "Amsterdam", country: "Netherlands", code: "AMS", featured: true },
  { city: "Berlin", country: "Germany", code: "BER", featured: true },
  { city: "Munich", country: "Germany", code: "MUC", featured: true },
  { city: "Vienna", country: "Austria", code: "VIE", featured: true },
  { city: "Prague", country: "Czech Republic", code: "PRG", featured: true },
  { city: "Lisbon", country: "Portugal", code: "LIS", featured: true },
  { city: "Dublin", country: "Ireland", code: "DUB", featured: true },
  { city: "Athens", country: "Greece", code: "ATH", featured: true },
  { city: "Santorini", country: "Greece", code: "JTR", featured: true },
  { city: "Venice", country: "Italy", code: "VCE", featured: true },
  { city: "Florence", country: "Italy", code: "FLR", featured: true },
  { city: "Milan", country: "Italy", code: "MXP", featured: true },
  { city: "Zurich", country: "Switzerland", code: "ZRH", featured: true },
  { city: "Copenhagen", country: "Denmark", code: "CPH", featured: true },
  { city: "Stockholm", country: "Sweden", code: "ARN", featured: true },
  { city: "Oslo", country: "Norway", code: "OSL", featured: true },
  { city: "Edinburgh", country: "Scotland", code: "EDI", featured: true },
  { city: "Brussels", country: "Belgium", code: "BRU", featured: true },
  { city: "Budapest", country: "Hungary", code: "BUD", featured: true },
  { city: "Warsaw", country: "Poland", code: "WAW", featured: true },
  { city: "Krakow", country: "Poland", code: "KRK", featured: true },
  { city: "Istanbul", country: "Turkey", code: "IST", featured: true },
  { city: "Reykjavik", country: "Iceland", code: "KEF", featured: true },
  
  // Asia
  { city: "Tokyo", country: "Japan", code: "TYO", featured: true },
  { city: "Kyoto", country: "Japan", code: "UKY", featured: true },
  { city: "Osaka", country: "Japan", code: "KIX", featured: true },
  { city: "Seoul", country: "South Korea", code: "ICN", featured: true },
  { city: "Bangkok", country: "Thailand", code: "BKK", featured: true },
  { city: "Phuket", country: "Thailand", code: "HKT", featured: true },
  { city: "Singapore", country: "Singapore", code: "SIN", featured: true },
  { city: "Hong Kong", country: "Hong Kong", code: "HKG", featured: true },
  { city: "Bali", country: "Indonesia", code: "DPS", featured: true },
  { city: "Dubai", country: "UAE", code: "DXB", featured: true },
  { city: "Abu Dhabi", country: "UAE", code: "AUH", featured: true },
  { city: "Delhi", country: "India", code: "DEL", featured: true },
  { city: "Mumbai", country: "India", code: "BOM", featured: true },
  { city: "Hanoi", country: "Vietnam", code: "HAN", featured: true },
  { city: "Ho Chi Minh City", country: "Vietnam", code: "SGN", featured: true },
  { city: "Kuala Lumpur", country: "Malaysia", code: "KUL", featured: true },
  { city: "Manila", country: "Philippines", code: "MNL", featured: true },
  { city: "Taipei", country: "Taiwan", code: "TPE", featured: true },
  { city: "Beijing", country: "China", code: "PEK", featured: true },
  { city: "Shanghai", country: "China", code: "PVG", featured: true },
  { city: "Maldives", country: "Maldives", code: "MLE", featured: true },
  
  // South America
  { city: "Rio de Janeiro", country: "Brazil", code: "GIG", featured: true },
  { city: "Sao Paulo", country: "Brazil", code: "GRU", featured: true },
  { city: "Buenos Aires", country: "Argentina", code: "EZE", featured: true },
  { city: "Lima", country: "Peru", code: "LIM", featured: true },
  { city: "Cusco", country: "Peru", code: "CUZ", featured: true },
  { city: "Bogota", country: "Colombia", code: "BOG", featured: true },
  { city: "Cartagena", country: "Colombia", code: "CTG", featured: true },
  { city: "Santiago", country: "Chile", code: "SCL", featured: true },
  { city: "Medellin", country: "Colombia", code: "MDE", featured: true },
  
  // Oceania
  { city: "Sydney", country: "Australia", code: "SYD", featured: true },
  { city: "Melbourne", country: "Australia", code: "MEL", featured: true },
  { city: "Auckland", country: "New Zealand", code: "AKL", featured: true },
  { city: "Queenstown", country: "New Zealand", code: "ZQN", featured: true },
  { city: "Fiji", country: "Fiji", code: "NAN", featured: true },
  { city: "Bora Bora", country: "French Polynesia", code: "BOB", featured: true },
  
  // Africa
  { city: "Cape Town", country: "South Africa", code: "CPT", featured: true },
  { city: "Johannesburg", country: "South Africa", code: "JNB", featured: true },
  { city: "Cairo", country: "Egypt", code: "CAI", featured: true },
  { city: "Marrakech", country: "Morocco", code: "RAK", featured: true },
  { city: "Nairobi", country: "Kenya", code: "NBO", featured: true },
  { city: "Zanzibar", country: "Tanzania", code: "ZNZ", featured: true },
  { city: "Casablanca", country: "Morocco", code: "CMN", featured: true },
  
  // Puerto Rico - All Major Cities & Municipalities
  { city: "San Juan", country: "Puerto Rico", code: "PR-SJU", featured: true },
  { city: "Aguadilla", country: "Puerto Rico", code: "PR-AGU", featured: true },
  { city: "Ponce", country: "Puerto Rico", code: "PR-PON", featured: true },
  { city: "Vieques", country: "Puerto Rico", code: "PR-VIE", featured: true },
  { city: "Culebra", country: "Puerto Rico", code: "PR-CUL", featured: true },
  { city: "Rincon", country: "Puerto Rico", code: "PR-RIN", featured: true },
  { city: "Fajardo", country: "Puerto Rico", code: "PR-FAJ", featured: true },
  { city: "Mayaguez", country: "Puerto Rico", code: "PR-MAY", featured: true },
  { city: "Arecibo", country: "Puerto Rico", code: "PR-ARE", featured: true },
  { city: "Cabo Rojo", country: "Puerto Rico", code: "PR-CAB", featured: true },
  { city: "Guanica", country: "Puerto Rico", code: "PR-GUA", featured: true },
  { city: "Humacao", country: "Puerto Rico", code: "PR-HUM", featured: true },
  { city: "Luquillo", country: "Puerto Rico", code: "PR-LUQ", featured: true },
  { city: "Carolina", country: "Puerto Rico", code: "PR-CAR", featured: true },
  { city: "Bayamon", country: "Puerto Rico", code: "PR-BAY", featured: true },
  { city: "Caguas", country: "Puerto Rico", code: "PR-CAG", featured: true },
  { city: "Dorado", country: "Puerto Rico", code: "PR-DOR", featured: true },
  { city: "Isabela", country: "Puerto Rico", code: "PR-ISA", featured: true },
  { city: "Lajas", country: "Puerto Rico", code: "PR-LAJ", featured: true },
  { city: "Rio Grande", country: "Puerto Rico", code: "PR-RIO", featured: true },
  { city: "Guayama", country: "Puerto Rico", code: "PR-GAY", featured: true },
  { city: "Yauco", country: "Puerto Rico", code: "PR-YAU", featured: true },
  { city: "San German", country: "Puerto Rico", code: "PR-SGE", featured: true },
  { city: "Utuado", country: "Puerto Rico", code: "PR-UTU", featured: true },
  { city: "Jayuya", country: "Puerto Rico", code: "PR-JAY", featured: true },
  { city: "Adjuntas", country: "Puerto Rico", code: "PR-ADJ", featured: true },
  { city: "Salinas", country: "Puerto Rico", code: "PR-SAL", featured: true },
  { city: "Coamo", country: "Puerto Rico", code: "PR-COA", featured: true },
  { city: "Hormigueros", country: "Puerto Rico", code: "PR-HOR", featured: true },
  { city: "Moca", country: "Puerto Rico", code: "PR-MOC", featured: true },
  { city: "Manati", country: "Puerto Rico", code: "PR-MAN", featured: true },
  { city: "Vega Baja", country: "Puerto Rico", code: "PR-VBA", featured: true },
  { city: "Vega Alta", country: "Puerto Rico", code: "PR-VAL", featured: true },
  { city: "Toa Baja", country: "Puerto Rico", code: "PR-TBA", featured: true },
  { city: "Toa Alta", country: "Puerto Rico", code: "PR-TAL", featured: true },
  { city: "Catano", country: "Puerto Rico", code: "PR-CAT", featured: true },
  { city: "Guaynabo", country: "Puerto Rico", code: "PR-GNB", featured: true },
  { city: "Trujillo Alto", country: "Puerto Rico", code: "PR-TRU", featured: true },
  { city: "Juncos", country: "Puerto Rico", code: "PR-JUN", featured: true },
  { city: "Las Piedras", country: "Puerto Rico", code: "PR-LPI", featured: true },
  { city: "Naguabo", country: "Puerto Rico", code: "PR-NAG", featured: true },
  { city: "Ceiba", country: "Puerto Rico", code: "PR-CEI", featured: true },
  { city: "Loiza", country: "Puerto Rico", code: "PR-LOI", featured: true },
  { city: "Canovanas", country: "Puerto Rico", code: "PR-CAN", featured: true },
  { city: "Gurabo", country: "Puerto Rico", code: "PR-GUR", featured: true },
  { city: "San Lorenzo", country: "Puerto Rico", code: "PR-SLO", featured: true },
  { city: "Patillas", country: "Puerto Rico", code: "PR-PAT", featured: true },
  { city: "Maunabo", country: "Puerto Rico", code: "PR-MAU", featured: true },
  { city: "Yabucoa", country: "Puerto Rico", code: "PR-YAB", featured: true },
  { city: "Arroyo", country: "Puerto Rico", code: "PR-ARR", featured: true },
  { city: "Santa Isabel", country: "Puerto Rico", code: "PR-SIS", featured: true },
  { city: "Juana Diaz", country: "Puerto Rico", code: "PR-JDI", featured: true },
  { city: "Villalba", country: "Puerto Rico", code: "PR-VIL", featured: true },
  { city: "Orocovis", country: "Puerto Rico", code: "PR-ORO", featured: true },
  { city: "Barranquitas", country: "Puerto Rico", code: "PR-BAR", featured: true },
  { city: "Comerio", country: "Puerto Rico", code: "PR-COM", featured: true },
  { city: "Cidra", country: "Puerto Rico", code: "PR-CID", featured: true },
  { city: "Aguas Buenas", country: "Puerto Rico", code: "PR-ABU", featured: true },
  { city: "Aibonito", country: "Puerto Rico", code: "PR-AIB", featured: true },
  { city: "Cayey", country: "Puerto Rico", code: "PR-CAY", featured: true },
  { city: "Ciales", country: "Puerto Rico", code: "PR-CIA", featured: true },
  { city: "Morovis", country: "Puerto Rico", code: "PR-MOR", featured: true },
  { city: "Corozal", country: "Puerto Rico", code: "PR-COR", featured: true },
  { city: "Naranjito", country: "Puerto Rico", code: "PR-NAR", featured: true },
  { city: "Barceloneta", country: "Puerto Rico", code: "PR-BRC", featured: true },
  { city: "Florida", country: "Puerto Rico", code: "PR-FLO", featured: true },
  { city: "Hatillo", country: "Puerto Rico", code: "PR-HAT", featured: true },
  { city: "Camuy", country: "Puerto Rico", code: "PR-CMY", featured: true },
  { city: "Quebradillas", country: "Puerto Rico", code: "PR-QUE", featured: true },
  { city: "Lares", country: "Puerto Rico", code: "PR-LAR", featured: true },
  { city: "San Sebastian", country: "Puerto Rico", code: "PR-SSB", featured: true },
  { city: "Las Marias", country: "Puerto Rico", code: "PR-LMA", featured: true },
  { city: "Maricao", country: "Puerto Rico", code: "PR-MRC", featured: true },
  { city: "Sabana Grande", country: "Puerto Rico", code: "PR-SBG", featured: true },
  { city: "Guayanilla", country: "Puerto Rico", code: "PR-GYN", featured: true },
  { city: "Penuelas", country: "Puerto Rico", code: "PR-PEN", featured: true },
  { city: "Anasco", country: "Puerto Rico", code: "PR-ANS", featured: true },
  { city: "Aguada", country: "Puerto Rico", code: "PR-AGD", featured: true },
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

// Analytics - Page views tracking
export const pageViews = pgTable("page_views", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  page: text("page").notNull(),
  referrer: text("referrer"),
  userAgent: text("user_agent"),
  ipHash: text("ip_hash"), // Hashed for privacy
  sessionId: text("session_id"),
  partner: text("partner"), // Partner subdomain if applicable
  country: text("country"), // Visitor country
  city: text("city"), // Visitor city
  region: text("region"), // Visitor state/region
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPageViewSchema = createInsertSchema(pageViews).omit({
  id: true,
  createdAt: true,
});

export type PageView = typeof pageViews.$inferSelect;
export type InsertPageView = z.infer<typeof insertPageViewSchema>;

// =============================================================================
// PARTNER ACCOUNTS - Authentication & Dashboard System
// =============================================================================

// =============================================================================
// BILINGUAL CONTENT SUPPORT
// =============================================================================
// All text fields follow the _en / _es pattern for bilingual support.
// 
// HOW TO ADD MORE LANGUAGES (e.g., French, Portuguese):
// 1. Add new fields with _fr, _pt suffixes to each schema
// 2. Update the languageEngine.ts file with new language codes
// 3. Add language options to the LanguageToggle component
// Example: tagline_fr: z.string().optional(), tagline_pt: z.string().optional()
// =============================================================================

// Partner branding schema for type safety - with bilingual support
export const partnerBrandingSchema = z.object({
  // Colors (not translated) - HSL format: "220 80% 50%"
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(), // Added for white-label theming
  accentColor: z.string().optional(),
  colorPalette: z.enum(["ocean", "sunset", "forest", "lavender", "coral", "midnight", "custom"]).optional(),
  
  // Typography
  fontFamily: z.enum(["inter", "roboto", "poppins", "open-sans", "lato", "montserrat"]).optional(),
  headingFont: z.enum(["playfair", "merriweather", "lora", "crimson", "source-serif", "same"]).optional(),
  
  // Button styles
  buttonShape: z.enum(["rounded", "pill", "square"]).optional(),
  buttonVariant: z.enum(["solid", "outline", "ghost"]).optional(),
  
  // Assets (not translated)
  logoUrl: z.string().optional(),
  faviconUrl: z.string().optional(), // Custom favicon for white-label
  heroImageUrl: z.string().optional(),
  backgroundImageUrl: z.string().optional(), // Custom background for white-label
  
  // Bilingual text fields - English
  tagline_en: z.string().optional(),
  welcomeText_en: z.string().optional(),
  
  // Bilingual text fields - Spanish
  tagline_es: z.string().optional(),
  welcomeText_es: z.string().optional(),
  
  // HOW TO ADD MORE LANGUAGES:
  // tagline_fr: z.string().optional(),
  // welcomeText_fr: z.string().optional(),
  // tagline_pt: z.string().optional(),
  // welcomeText_pt: z.string().optional(),
  
  // Legacy fields for backward compatibility (will be deprecated)
  welcomeText: z.string().optional(),
  tagline: z.string().optional(),
});

// Partner content category schema for dashboard categories
export const partnerCategorySchema = z.object({
  id: z.string(),
  
  // Bilingual title
  title_en: z.string(),
  title_es: z.string().optional(),
  // HOW TO ADD: title_fr: z.string().optional(), title_pt: z.string().optional()
  
  // Bilingual description
  description_en: z.string().optional(),
  description_es: z.string().optional(),
  // HOW TO ADD: description_fr: z.string().optional(), description_pt: z.string().optional()
  
  icon: z.string().optional(), // Lucide icon name
  order: z.number().default(0),
  isActive: z.boolean().default(true),
});

export type PartnerCategory = z.infer<typeof partnerCategorySchema>;

// Partner content block schema for flexible content sections
export const partnerContentBlockSchema = z.object({
  id: z.string(),
  categoryId: z.string().optional(), // Links to a category if applicable
  type: z.enum(["text", "image", "video", "link", "custom"]),
  
  // Bilingual content
  title_en: z.string().optional(),
  title_es: z.string().optional(),
  content_en: z.string().optional(), // Main content/body text
  content_es: z.string().optional(),
  // HOW TO ADD: title_fr, content_fr, title_pt, content_pt
  
  // Non-translated fields
  imageUrl: z.string().optional(),
  linkUrl: z.string().optional(),
  order: z.number().default(0),
  isActive: z.boolean().default(true),
});

export type PartnerContentBlock = z.infer<typeof partnerContentBlockSchema>;

export type PartnerBranding = z.infer<typeof partnerBrandingSchema>;

// Partner onboarding status schema
export const partnerOnboardingSchema = z.object({
  qrPrinted: z.boolean().default(false),
  brandingUploaded: z.boolean().default(false),
  firstPlanCreated: z.boolean().default(false),
  welcomeEmailSent: z.boolean().default(false),
  setupCompleted: z.boolean().default(false),
});

export type PartnerOnboarding = z.infer<typeof partnerOnboardingSchema>;

// Analytics event schema
export const analyticsEventSchema = z.object({
  timestamp: z.string(),
  page: z.string(),
  device: z.string(),
  source: z.string(),
  ipHash: z.string(),
  sessionId: z.string().optional(),
  qrCode: z.string().optional(),
});

export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;

// Partner analytics schema (for cached/stored analytics)
export const partnerAnalyticsSchema = z.object({
  totalScans: z.number().default(0),
  totalVisits: z.number().default(0),
  trafficSources: z.array(z.object({
    source: z.string(),
    visits: z.number(),
    percentage: z.number(),
  })).default([]),
  deviceBreakdown: z.array(z.object({
    device: z.string(),
    visits: z.number(),
    percentage: z.number(),
  })).default([]),
  geoBreakdown: z.array(z.object({
    location: z.string(),
    visits: z.number(),
    percentage: z.number(),
  })).default([]),
  events: z.array(analyticsEventSchema).default([]),
  lastUpdated: z.string().optional(),
});

export type PartnerAnalytics = z.infer<typeof partnerAnalyticsSchema>;

// =============================================================================
// ENGAGEMENT ANALYTICS 2.0
// =============================================================================
// Enhanced engagement tracking for categories, content blocks, scroll depth,
// time on page, and user interactions. Used for heatmaps and funnel analysis.
//
// FUTURE CHART LIBRARY INTEGRATION:
// - Chart.js: npm install chart.js - Simple, responsive charts
// - D3.js: npm install d3 - Complex, customizable visualizations
// - Recharts: npm install recharts - React-specific charts
// - ApexCharts: npm install apexcharts - Modern, interactive charts
// 
// FUTURE HEATMAP INTEGRATION:
// - heatmap.js: npm install heatmap.js - Canvas-based heatmaps
// - react-heatmap-grid: For React-based grid heatmaps
// - Custom SVG overlay for click/scroll visualization
// =============================================================================

// Category engagement tracking
export const categoryEngagementSchema = z.object({
  categoryId: z.string(),
  categoryName: z.string().optional(),
  views: z.number().default(0),
  clicks: z.number().default(0),
  avgTimeSpent: z.number().default(0), // in seconds
  lastViewed: z.string().optional(),
});

export type CategoryEngagement = z.infer<typeof categoryEngagementSchema>;

// Content block engagement tracking
export const blockEngagementSchema = z.object({
  blockId: z.string(),
  blockTitle: z.string().optional(),
  type: z.string().optional(), // "text", "image", "video", "link"
  views: z.number().default(0),
  clicks: z.number().default(0),
  avgTimeSpent: z.number().default(0),
  lastInteracted: z.string().optional(),
});

export type BlockEngagement = z.infer<typeof blockEngagementSchema>;

// Scroll depth tracking (percentage ranges)
export const scrollDepthSchema = z.object({
  depth: z.number(), // 0, 25, 50, 75, 100
  count: z.number().default(0),
  percentage: z.number().default(0), // of total sessions
});

export type ScrollDepth = z.infer<typeof scrollDepthSchema>;

// Time on page tracking (buckets in seconds)
export const timeOnPageSchema = z.object({
  bucket: z.string(), // "0-15s", "15-30s", "30-60s", "1-3min", "3-5min", "5min+"
  count: z.number().default(0),
  percentage: z.number().default(0),
});

export type TimeOnPage = z.infer<typeof timeOnPageSchema>;

// Full engagement analytics schema
export const engagementAnalyticsSchema = z.object({
  // Category-level engagement
  categories: z.record(z.string(), categoryEngagementSchema).default({}),
  
  // Content block-level engagement
  blocks: z.record(z.string(), blockEngagementSchema).default({}),
  
  // Scroll depth distribution
  scrollDepth: z.array(scrollDepthSchema).default([
    { depth: 0, count: 0, percentage: 0 },
    { depth: 25, count: 0, percentage: 0 },
    { depth: 50, count: 0, percentage: 0 },
    { depth: 75, count: 0, percentage: 0 },
    { depth: 100, count: 0, percentage: 0 },
  ]),
  
  // Time on page distribution
  timeOnPage: z.array(timeOnPageSchema).default([
    { bucket: "0-15s", count: 0, percentage: 0 },
    { bucket: "15-30s", count: 0, percentage: 0 },
    { bucket: "30-60s", count: 0, percentage: 0 },
    { bucket: "1-3min", count: 0, percentage: 0 },
    { bucket: "3-5min", count: 0, percentage: 0 },
    { bucket: "5min+", count: 0, percentage: 0 },
  ]),
  
  // Device breakdown for engagement (more detailed than basic analytics)
  deviceBreakdown: z.record(z.string(), z.object({
    sessions: z.number().default(0),
    avgScrollDepth: z.number().default(0),
    avgTimeOnPage: z.number().default(0),
    bounceRate: z.number().default(0),
  })).default({}),
  
  // Geographic breakdown for engagement
  geoBreakdown: z.record(z.string(), z.object({
    sessions: z.number().default(0),
    avgScrollDepth: z.number().default(0),
    avgTimeOnPage: z.number().default(0),
  })).default({}),
  
  // QR to engagement funnel metrics
  funnel: z.object({
    qrScans: z.number().default(0),
    pageViews: z.number().default(0),
    categoryViews: z.number().default(0),
    blockClicks: z.number().default(0),
    deepEngagement: z.number().default(0), // scroll > 75% or time > 3min
  }).default({
    qrScans: 0,
    pageViews: 0,
    categoryViews: 0,
    blockClicks: 0,
    deepEngagement: 0,
  }),
  
  // Aggregated stats
  totalSessions: z.number().default(0),
  avgScrollDepth: z.number().default(0),
  avgTimeOnPage: z.number().default(0),
  bounceRate: z.number().default(0), // % of sessions with <15s engagement
  lastUpdated: z.string().optional(),
});

export type EngagementAnalytics = z.infer<typeof engagementAnalyticsSchema>;

// Engagement tracking request schema (for API validation)
export const trackEngagementSchema = z.object({
  partnerId: z.string().uuid(),
  sessionId: z.string().optional(),
  categoryId: z.string().optional(),
  categoryName: z.string().optional(),
  blockId: z.string().optional(),
  blockTitle: z.string().optional(),
  blockType: z.string().optional(),
  scrollDepth: z.number().min(0).max(100).optional(),
  timeOnPage: z.number().min(0).optional(), // in seconds
  device: z.string().optional(),
  geo: z.string().optional(),
  eventType: z.enum(["pageview", "category_view", "block_click", "scroll", "time_update", "session_end"]).optional(),
});

export type TrackEngagement = z.infer<typeof trackEngagementSchema>;

// Partner role type for access control
export type PartnerRole = "admin" | "owner" | "editor" | "viewer";

// Partner accounts table for multi-partner SaaS
export const partnerAccounts = pgTable("partner_accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  subdomain: text("subdomain").notNull().unique(), // e.g., "oterovillage", "tweed"
  role: text("role").notNull().default("owner"), // "admin", "owner", "editor", "viewer"
  branding: jsonb("branding").default({}), // { primaryColor, secondaryColor, accentColor, logoUrl, faviconUrl, backgroundImageUrl, welcomeText }
  onboardingStatus: jsonb("onboarding_status").default({}), // { qrPrinted, brandingUploaded, firstPlanCreated }
  analytics: jsonb("analytics").default({}), // { totalScans, totalVisits, trafficSources, deviceBreakdown, geoBreakdown }
  engagement: jsonb("engagement").default({}), // Analytics 2.0: { categories, blocks, scrollDepth, timeOnPage, deviceBreakdown, geoBreakdown, funnel }
  isActive: boolean("is_active").default(true),
  approvalStatus: text("approval_status").default("pending"), // "pending", "approved", "rejected"
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
  
  // =============================================================================
  // WHITE-LABEL ENGINE FIELDS
  // =============================================================================
  // Custom domain for white-labeled partner pages (e.g., "travel.myhotel.com")
  // FUTURE: Integrate with DNS verification service (Cloudflare, AWS Route53)
  // and CDN-level domain routing (Vercel, Cloudflare Workers)
  customDomain: text("custom_domain"), // e.g., "travel.myhotel.com"
  customDomainVerified: boolean("custom_domain_verified").default(false),
  customDomainVerificationToken: text("custom_domain_verification_token"), // TXT record token for DNS verification
  
  // Theme selection for preset themes
  theme: text("theme").default("default"), // "default", "modern", "classic", "minimal", "vibrant"
  
  // Custom CSS injection for advanced customization (Pro/Enterprise only)
  customCSS: text("custom_css"), // Raw CSS to inject into partner pages
  
  // Billing & Subscription fields
  // FUTURE: Integrate with Stripe for real payment processing
  plan: text("plan").default("starter"), // "starter", "pro", "enterprise"
  subscriptionStatus: text("subscription_status").default("trial"), // "trial", "active", "past_due", "canceled", "expired"
  subscriptionStartDate: timestamp("subscription_start_date"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  
  // Trial management fields
  trialStartDate: timestamp("trial_start_date").defaultNow(),
  trialEndsAt: timestamp("trial_ends_at"),
  trialActive: boolean("trial_active").default(true),
  trialConvertedAt: timestamp("trial_converted_at"), // When trial converted to paid
  
  stripeCustomerId: text("stripe_customer_id"), // FUTURE: Stripe customer ID
  stripeSubscriptionId: text("stripe_subscription_id"), // FUTURE: Stripe subscription ID
  billingHistory: jsonb("billing_history").default([]), // Array of past invoices/payments
});

// Partner QR codes table for tracking individual QR codes
export const partnerQrCodes = pgTable("partner_qr_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").references(() => partnerAccounts.id).notNull(),
  label: text("label").notNull(), // e.g., "Front Desk", "Room Card", "Menu"
  targetUrl: text("target_url").notNull(), // The URL the QR code points to
  shortCode: text("short_code").notNull().unique(), // Short identifier for tracking
  scanCount: integer("scan_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  lastScannedAt: timestamp("last_scanned_at"),
});

export type PartnerQrCode = typeof partnerQrCodes.$inferSelect;

export const insertPartnerQrCodeSchema = createInsertSchema(partnerQrCodes).omit({
  id: true,
  scanCount: true,
  createdAt: true,
  lastScannedAt: true,
});

export type InsertPartnerQrCode = z.infer<typeof insertPartnerQrCodeSchema>;

export const insertPartnerAccountSchema = createInsertSchema(partnerAccounts).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export const partnerLoginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const partnerRegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  subdomain: z.string().min(3, "Subdomain must be at least 3 characters")
    .regex(/^[a-z0-9-]+$/, "Subdomain can only contain lowercase letters, numbers, and hyphens"),
});

export type PartnerAccount = typeof partnerAccounts.$inferSelect;
export type InsertPartnerAccount = z.infer<typeof insertPartnerAccountSchema>;
export type PartnerLogin = z.infer<typeof partnerLoginSchema>;
export type PartnerRegister = z.infer<typeof partnerRegisterSchema>;

// Partner session tokens (for JWT-less auth)
export const partnerSessions = pgTable("partner_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").references(() => partnerAccounts.id).notNull(),
  token: text("token").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type PartnerSession = typeof partnerSessions.$inferSelect;

// =============================================================================
// PARTNER TEAM MEMBERS
// =============================================================================
// Allows partners to invite and manage team members with role-based access.
// Team members can be owners (full control), editors (can modify), or viewers (read-only).
//
// FUTURE ENHANCEMENTS:
// - Real email invites: Integrate with SendGrid/Mailgun to send invitation emails
// - Password setup: Add a passwordHash field and registration flow for team members
// - Two-factor auth: Add 2FA fields for enhanced security
// =============================================================================

export const partnerTeamMembers = pgTable("partner_team_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").references(() => partnerAccounts.id).notNull(),
  userId: varchar("user_id").default(sql`gen_random_uuid()`), // Unique ID for this team member
  name: text("name").notNull(),
  email: text("email").notNull(),
  role: text("role").notNull().default("viewer"), // "owner", "editor", "viewer"
  
  // Invite tracking
  inviteToken: text("invite_token"), // Token for email invite link (placeholder for future email integration)
  inviteStatus: text("invite_status").default("pending"), // "pending", "accepted", "expired"
  invitedAt: timestamp("invited_at").defaultNow(),
  acceptedAt: timestamp("accepted_at"),
  
  // Auth fields (for future password setup)
  // FUTURE: Add passwordHash for team member login
  // passwordHash: text("password_hash"),
  
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
});

export const insertPartnerTeamMemberSchema = createInsertSchema(partnerTeamMembers).omit({
  id: true,
  userId: true,
  inviteToken: true,
  inviteStatus: true,
  invitedAt: true,
  acceptedAt: true,
  createdAt: true,
  lastLoginAt: true,
});

export const teamMemberInviteSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
  role: z.enum(["owner", "editor", "viewer"]),
});

export const teamMemberUpdateRoleSchema = z.object({
  userId: z.string(),
  role: z.enum(["owner", "editor", "viewer"]),
});

export type PartnerTeamMember = typeof partnerTeamMembers.$inferSelect;
export type InsertPartnerTeamMember = z.infer<typeof insertPartnerTeamMemberSchema>;
export type TeamMemberInvite = z.infer<typeof teamMemberInviteSchema>;
export type TeamMemberUpdateRole = z.infer<typeof teamMemberUpdateRoleSchema>;

// =============================================================================
// PARTNER TRIP TEMPLATES
// =============================================================================
// Allows partners to create pre-made trip itineraries that guests can browse
// and use as starting points for their own customized trips.

export const partnerTripTemplates = pgTable("partner_trip_templates", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  partnerId: varchar("partner_id").references(() => partnerAccounts.id).notNull(),
  
  title: text("title").notNull(),
  description: text("description"),
  duration: integer("duration").notNull(), // Number of days
  coverImage: text("cover_image"), // URL to cover image
  
  // The actual itinerary data - array of days with activities
  itinerary: jsonb("itinerary").default([]),
  
  // Template metadata
  category: text("category").default("general"), // "adventure", "relaxation", "cultural", "family", "romantic", "general"
  tags: text("tags").array().default([]),
  
  // Publishing status
  isPublished: boolean("is_published").default(false),
  isFeatured: boolean("is_featured").default(false),
  
  // Analytics
  viewCount: integer("view_count").default(0),
  useCount: integer("use_count").default(0), // How many times guests used this template
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertPartnerTripTemplateSchema = createInsertSchema(partnerTripTemplates).omit({
  id: true,
  viewCount: true,
  useCount: true,
  createdAt: true,
  updatedAt: true,
});

export type PartnerTripTemplate = typeof partnerTripTemplates.$inferSelect;
export type InsertPartnerTripTemplate = z.infer<typeof insertPartnerTripTemplateSchema>;
