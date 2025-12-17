import { type User, type InsertUser, type SavedTrip, type InsertSavedTrip } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getSavedTrip(id: string): Promise<SavedTrip | undefined>;
  getSavedTripsByUser(userId: string): Promise<SavedTrip[]>;
  createSavedTrip(trip: InsertSavedTrip): Promise<SavedTrip>;
  deleteSavedTrip(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private savedTrips: Map<string, SavedTrip>;

  constructor() {
    this.users = new Map();
    this.savedTrips = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getSavedTrip(id: string): Promise<SavedTrip | undefined> {
    return this.savedTrips.get(id);
  }

  async getSavedTripsByUser(userId: string): Promise<SavedTrip[]> {
    return Array.from(this.savedTrips.values()).filter(
      (trip) => trip.userId === userId
    );
  }

  async createSavedTrip(insertTrip: InsertSavedTrip): Promise<SavedTrip> {
    const id = randomUUID();
    const trip: SavedTrip = {
      ...insertTrip,
      id,
      createdAt: new Date(),
    };
    this.savedTrips.set(id, trip);
    return trip;
  }

  async deleteSavedTrip(id: string): Promise<void> {
    this.savedTrips.delete(id);
  }
}

export const storage = new MemStorage();
