import { 
  savedTrips, type SavedTrip, type InsertSavedTrip, 
  inquiries, type Inquiry, type InsertInquiry,
  tripInvites, type TripInvite, type InsertTripInvite,
  tripTravelers, type TripTraveler, type InsertTripTraveler,
  tripDays, type TripDay, type InsertTripDay,
  claimedTrips, type ClaimedTrip, type InsertClaimedTrip
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";
import { randomBytes } from "crypto";

export interface IStorage {
  // Tenant-scoped trip operations
  getSavedTrip(id: string, partnerId?: string): Promise<SavedTrip | undefined>;
  getSavedTripsByUser(userId: string, partnerId?: string): Promise<SavedTrip[]>;
  createSavedTrip(trip: InsertSavedTrip): Promise<SavedTrip>;
  deleteSavedTrip(id: string, partnerId?: string): Promise<void>;
  // Inquiries (platform-wide, not tenant-scoped)
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getAllInquiries(): Promise<Inquiry[]>;
  updateInquiryStatus(id: string, status: string): Promise<Inquiry | undefined>;
  // Trip invites with role (tenant-scoped via trip relationship)
  createTripInvite(tripId: string, email: string, role: string, partnerId?: string): Promise<TripInvite | null>;
  getTripInviteByToken(token: string, partnerId?: string): Promise<TripInvite | undefined>;
  acceptTripInvite(token: string, userId: string, partnerId?: string): Promise<TripTraveler | undefined>;
  getTripInvitesByTrip(tripId: string, partnerId?: string): Promise<TripInvite[]>;
  // Trip travelers (tenant-scoped via trip relationship)
  getTripTravelers(tripId: string, partnerId?: string): Promise<TripTraveler[]>;
  addTripTraveler(traveler: InsertTripTraveler, partnerId?: string): Promise<TripTraveler | null>;
  updateTravelerRole(tripId: string, travelerId: string, role: string, partnerId?: string): Promise<TripTraveler | undefined>;
  // Trip days with dates (tenant-scoped via trip relationship)
  createTripDay(day: InsertTripDay, partnerId?: string): Promise<TripDay | null>;
  getTripDays(tripId: string, partnerId?: string): Promise<TripDay[]>;
  getTripDayById(dayId: string, partnerId?: string): Promise<TripDay | undefined>;
  updateTripDayTowns(dayId: string, towns: any[], partnerId?: string): Promise<TripDay | undefined>;
  calculateTripLength(startDate: string, endDate: string): number;
  generateTripDays(tripId: string, startDate: string, endDate: string, partnerId?: string): Promise<TripDay[]>;
  // Authorization helpers (tenant-aware)
  canViewTrip(tripId: string, userId: string, partnerId?: string): Promise<boolean>;
  canEditTrip(tripId: string, userId: string, partnerId?: string): Promise<boolean>;
  // Claimed trips for cross-device access
  createClaimedTrip(email: string, tripData: any, destination: string, startDate: string, endDate: string): Promise<{ id: string; accessToken: string }>;
  getClaimedTrip(id: string, accessToken: string): Promise<ClaimedTrip | undefined>;
  updateClaimedTrip(id: string, accessToken: string, tripData: any): Promise<ClaimedTrip | undefined>;
  // Tenant validation helper
  validateTripTenant(tripId: string, partnerId?: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Tenant validation helper - checks if trip belongs to the specified tenant
  async validateTripTenant(tripId: string, partnerId?: string): Promise<boolean> {
    if (!partnerId) return true; // No tenant context = allow (platform-wide access)
    const trip = await this.getSavedTrip(tripId, partnerId);
    return trip !== undefined;
  }

  // Tenant-scoped trip retrieval
  async getSavedTrip(id: string, partnerId?: string): Promise<SavedTrip | undefined> {
    if (partnerId) {
      // Tenant-scoped query: must match both id and partnerId
      const [trip] = await db.select().from(savedTrips)
        .where(and(eq(savedTrips.id, id), eq(savedTrips.partnerId, partnerId)));
      return trip || undefined;
    }
    // Platform-wide query (admin access or no tenant context)
    const [trip] = await db.select().from(savedTrips).where(eq(savedTrips.id, id));
    return trip || undefined;
  }

  async getSavedTripsByUser(userId: string, partnerId?: string): Promise<SavedTrip[]> {
    if (partnerId) {
      // Tenant-scoped query
      return await db
        .select()
        .from(savedTrips)
        .where(and(eq(savedTrips.userId, userId), eq(savedTrips.partnerId, partnerId)))
        .orderBy(desc(savedTrips.createdAt));
    }
    // Platform-wide query
    return await db
      .select()
      .from(savedTrips)
      .where(eq(savedTrips.userId, userId))
      .orderBy(desc(savedTrips.createdAt));
  }

  async createSavedTrip(insertTrip: InsertSavedTrip): Promise<SavedTrip> {
    const [trip] = await db.insert(savedTrips).values(insertTrip).returning();
    return trip;
  }

  async deleteSavedTrip(id: string, partnerId?: string): Promise<void> {
    if (partnerId) {
      // Tenant-scoped delete: must match both id and partnerId
      await db.delete(savedTrips).where(and(eq(savedTrips.id, id), eq(savedTrips.partnerId, partnerId)));
    } else {
      await db.delete(savedTrips).where(eq(savedTrips.id, id));
    }
  }

  async createInquiry(insertInquiry: InsertInquiry): Promise<Inquiry> {
    const [inquiry] = await db.insert(inquiries).values(insertInquiry).returning();
    return inquiry;
  }

  async getAllInquiries(): Promise<Inquiry[]> {
    return await db
      .select()
      .from(inquiries)
      .orderBy(desc(inquiries.createdAt));
  }

  async updateInquiryStatus(id: string, status: string): Promise<Inquiry | undefined> {
    const [inquiry] = await db
      .update(inquiries)
      .set({ status })
      .where(eq(inquiries.id, id))
      .returning();
    return inquiry || undefined;
  }

  // Trip invite methods with role persistence (tenant-scoped via trip relationship)
  async createTripInvite(tripId: string, email: string, role: string, partnerId?: string): Promise<TripInvite | null> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(tripId, partnerId))) {
      return null; // Trip doesn't belong to this tenant
    }
    
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry
    
    const [invite] = await db.insert(tripInvites).values({
      tripId,
      email,
      role,
      token,
      expiresAt,
    }).returning();
    return invite;
  }

  async getTripInviteByToken(token: string, partnerId?: string): Promise<TripInvite | undefined> {
    const [invite] = await db.select().from(tripInvites).where(eq(tripInvites.token, token));
    if (!invite) return undefined;
    
    // Validate tenant access to the trip this invite belongs to
    if (partnerId && !(await this.validateTripTenant(invite.tripId, partnerId))) {
      return undefined; // Trip doesn't belong to this tenant
    }
    return invite;
  }

  async acceptTripInvite(token: string, userId: string, partnerId?: string): Promise<TripTraveler | undefined> {
    const invite = await this.getTripInviteByToken(token, partnerId);
    if (!invite || invite.acceptedAt) return undefined;
    
    // Mark invite as accepted
    await db.update(tripInvites)
      .set({ acceptedAt: new Date() })
      .where(eq(tripInvites.token, token));
    
    // Create traveler with the role from the invite
    const [traveler] = await db.insert(tripTravelers).values({
      tripId: invite.tripId,
      userId,
      email: invite.email,
      role: invite.role,
      acceptedAt: new Date(),
    }).returning();
    
    return traveler;
  }

  async getTripInvitesByTrip(tripId: string, partnerId?: string): Promise<TripInvite[]> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(tripId, partnerId))) {
      return []; // Trip doesn't belong to this tenant
    }
    
    return await db.select().from(tripInvites)
      .where(eq(tripInvites.tripId, tripId))
      .orderBy(desc(tripInvites.createdAt));
  }

  // Trip traveler methods (tenant-scoped via trip relationship)
  async getTripTravelers(tripId: string, partnerId?: string): Promise<TripTraveler[]> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(tripId, partnerId))) {
      return []; // Trip doesn't belong to this tenant
    }
    
    return await db.select().from(tripTravelers)
      .where(eq(tripTravelers.tripId, tripId))
      .orderBy(tripTravelers.invitedAt);
  }

  async addTripTraveler(traveler: InsertTripTraveler, partnerId?: string): Promise<TripTraveler | null> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(traveler.tripId, partnerId))) {
      return null; // Trip doesn't belong to this tenant
    }
    
    const [newTraveler] = await db.insert(tripTravelers).values(traveler).returning();
    return newTraveler;
  }

  async updateTravelerRole(tripId: string, travelerId: string, role: string, partnerId?: string): Promise<TripTraveler | undefined> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(tripId, partnerId))) {
      return undefined; // Trip doesn't belong to this tenant
    }
    
    const [traveler] = await db.update(tripTravelers)
      .set({ role })
      .where(and(eq(tripTravelers.tripId, tripId), eq(tripTravelers.id, travelerId)))
      .returning();
    return traveler || undefined;
  }

  // Trip day methods with date calculation (tenant-scoped via trip relationship)
  async createTripDay(day: InsertTripDay, partnerId?: string): Promise<TripDay | null> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(day.tripId, partnerId))) {
      return null; // Trip doesn't belong to this tenant
    }
    
    const [newDay] = await db.insert(tripDays).values(day).returning();
    return newDay;
  }

  async getTripDays(tripId: string, partnerId?: string): Promise<TripDay[]> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(tripId, partnerId))) {
      return []; // Trip doesn't belong to this tenant
    }
    
    return await db.select().from(tripDays)
      .where(eq(tripDays.tripId, tripId))
      .orderBy(tripDays.dayIndex);
  }

  async updateTripDayTowns(dayId: string, towns: any[], partnerId?: string): Promise<TripDay | undefined> {
    // First get the day to find its tripId for tenant validation
    const day = await this.getTripDayById(dayId);
    if (!day) return undefined;
    
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(day.tripId, partnerId))) {
      return undefined; // Trip doesn't belong to this tenant
    }
    
    const [updatedDay] = await db.update(tripDays)
      .set({ towns })
      .where(eq(tripDays.id, dayId))
      .returning();
    return updatedDay || undefined;
  }

  calculateTripLength(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1; // Include both start and end days
  }

  async generateTripDays(tripId: string, startDate: string, endDate: string, partnerId?: string): Promise<TripDay[]> {
    // Validate tenant access to trip
    if (partnerId && !(await this.validateTripTenant(tripId, partnerId))) {
      return []; // Trip doesn't belong to this tenant
    }
    
    // Check if days already exist for this trip (idempotent)
    const existingDays = await this.getTripDays(tripId, partnerId);
    if (existingDays.length > 0) {
      return existingDays;
    }
    
    const tripLength = this.calculateTripLength(startDate, endDate);
    const start = new Date(startDate);
    const days: TripDay[] = [];

    for (let i = 0; i < tripLength; i++) {
      const dayDate = new Date(start);
      dayDate.setDate(dayDate.getDate() + i);
      const dateStr = dayDate.toISOString().split('T')[0];
      
      const day = await this.createTripDay({
        tripId,
        dayIndex: i,
        date: dateStr,
        towns: [],
      }, partnerId);
      if (day) days.push(day);
    }
    
    return days;
  }
  
  // Check if user can view trip (tenant-aware)
  async canViewTrip(tripId: string, userId: string, partnerId?: string): Promise<boolean> {
    const trip = await this.getSavedTrip(tripId, partnerId);
    if (!trip) return false;
    if (trip.userId === userId) return true;
    
    // Check if user is a traveler
    const travelers = await this.getTripTravelers(tripId, partnerId);
    return travelers.some(t => t.userId === userId);
  }
  
  // Check if user can edit trip (tenant-aware)
  async canEditTrip(tripId: string, userId: string, partnerId?: string): Promise<boolean> {
    const trip = await this.getSavedTrip(tripId, partnerId);
    if (!trip) return false;
    if (trip.userId === userId) return true;
    
    // Check if user is an editor or owner
    const travelers = await this.getTripTravelers(tripId, partnerId);
    return travelers.some(t => t.userId === userId && (t.role === 'editor' || t.role === 'owner'));
  }
  
  // Get trip day by ID with tenant validation
  async getTripDayById(dayId: string, partnerId?: string): Promise<TripDay | undefined> {
    const [day] = await db.select().from(tripDays).where(eq(tripDays.id, dayId));
    if (!day) return undefined;
    
    // Validate tenant access to the trip this day belongs to
    if (partnerId && !(await this.validateTripTenant(day.tripId, partnerId))) {
      return undefined; // Trip doesn't belong to this tenant
    }
    return day;
  }

  // Claimed trips for cross-device access
  async createClaimedTrip(
    email: string, 
    tripData: any, 
    destination: string, 
    startDate: string, 
    endDate: string
  ): Promise<{ id: string; accessToken: string }> {
    const accessToken = randomBytes(32).toString('hex');
    
    const [trip] = await db.insert(claimedTrips).values({
      email,
      accessToken,
      tripData,
      destination,
      startDate,
      endDate,
    }).returning();
    
    return { id: trip.id, accessToken };
  }

  async getClaimedTrip(id: string, accessToken: string): Promise<ClaimedTrip | undefined> {
    const [trip] = await db
      .select()
      .from(claimedTrips)
      .where(and(eq(claimedTrips.id, id), eq(claimedTrips.accessToken, accessToken)));
    
    if (trip) {
      // Update last accessed time
      await db.update(claimedTrips)
        .set({ lastAccessedAt: new Date() })
        .where(eq(claimedTrips.id, id));
    }
    
    return trip || undefined;
  }

  async updateClaimedTrip(id: string, accessToken: string, tripData: any): Promise<ClaimedTrip | undefined> {
    const [trip] = await db
      .update(claimedTrips)
      .set({ tripData, lastAccessedAt: new Date() })
      .where(and(eq(claimedTrips.id, id), eq(claimedTrips.accessToken, accessToken)))
      .returning();
    
    return trip || undefined;
  }
}

export const storage = new DatabaseStorage();
