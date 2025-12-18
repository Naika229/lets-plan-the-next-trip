import { savedTrips, type SavedTrip, type InsertSavedTrip, inquiries, type Inquiry, type InsertInquiry } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getSavedTrip(id: string): Promise<SavedTrip | undefined>;
  getSavedTripsByUser(userId: string): Promise<SavedTrip[]>;
  createSavedTrip(trip: InsertSavedTrip): Promise<SavedTrip>;
  deleteSavedTrip(id: string): Promise<void>;
  createInquiry(inquiry: InsertInquiry): Promise<Inquiry>;
  getAllInquiries(): Promise<Inquiry[]>;
  updateInquiryStatus(id: string, status: string): Promise<Inquiry | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getSavedTrip(id: string): Promise<SavedTrip | undefined> {
    const [trip] = await db.select().from(savedTrips).where(eq(savedTrips.id, id));
    return trip || undefined;
  }

  async getSavedTripsByUser(userId: string): Promise<SavedTrip[]> {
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

  async deleteSavedTrip(id: string): Promise<void> {
    await db.delete(savedTrips).where(eq(savedTrips.id, id));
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
}

export const storage = new DatabaseStorage();
