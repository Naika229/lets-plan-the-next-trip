import { Server as SocketIOServer, Socket } from "socket.io";
import { Server as HTTPServer } from "http";
import { db } from "./db";
import { 
  collabTrips, tripItems, tripEdits, collabTripMembers, tripInviteTokens,
  insertTripItemSchema, tripItemContentSchema,
  type TripItem, type CollabTripMember
} from "@shared/schema";
import { eq, and, asc, desc } from "drizzle-orm";
import { z } from "zod";

interface ConnectedUser {
  id: string;
  name: string;
  role: "admin" | "traveler" | "viewer";
  tripId: string;
  socketId: string;
  lastActivity: number;
}

interface TripRoom {
  tripId: string;
  users: Map<string, ConnectedUser>;
}

const rooms = new Map<string, TripRoom>();
const userRateLimits = new Map<string, { count: number; resetAt: number }>();
// Module-level storage for sync room states (persists across socket connections)
const syncRoomStates = new Map<string, { tripState: any; userName: string; updatedAt: number; version: number }>();

const RATE_LIMIT_WINDOW = 60000;
const RATE_LIMIT_MAX = 100;

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const limit = userRateLimits.get(userId);
  
  if (!limit || now > limit.resetAt) {
    userRateLimits.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }
  
  if (limit.count >= RATE_LIMIT_MAX) {
    return false;
  }
  
  limit.count++;
  return true;
}

function hasPermission(role: string, action: string): boolean {
  const permissions: Record<string, string[]> = {
    admin: ["create", "update", "delete", "reorder", "view", "manage"],
    traveler: ["create", "update", "delete", "reorder", "view"],
    viewer: ["view"],
  };
  
  return permissions[role]?.includes(action) || false;
}

async function logEdit(
  tripId: string,
  itemId: string | null,
  userId: string,
  userName: string,
  action: string,
  payload: any
) {
  await db.insert(tripEdits).values({
    tripId,
    itemId,
    userId,
    userName,
    action,
    payload,
  });
}

async function getTripItems(tripId: string): Promise<TripItem[]> {
  return await db
    .select()
    .from(tripItems)
    .where(eq(tripItems.tripId, tripId))
    .orderBy(asc(tripItems.dayIndex), asc(tripItems.position));
}

async function getTripMembers(tripId: string): Promise<CollabTripMember[]> {
  return await db
    .select()
    .from(collabTripMembers)
    .where(eq(collabTripMembers.tripId, tripId));
}

export function setupSocketIO(httpServer: HTTPServer): SocketIOServer {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    path: "/socket.io",
  });

  io.on("connection", (socket: Socket) => {
    console.log(`Socket connected: ${socket.id}`);
    
    let currentUser: ConnectedUser | null = null;

    socket.on("join-trip", async (data: {
      tripId: string;
      userId: string;
      userName: string;
    }) => {
      try {
        const { tripId, userId, userName } = data;
        
        if (!checkRateLimit(userId)) {
          socket.emit("error", { message: "Rate limit exceeded. Please slow down." });
          return;
        }

        let [trip] = await db.select().from(collabTrips).where(eq(collabTrips.id, tripId));
        let userRole: "admin" | "traveler" | "viewer" = "traveler";
        
        if (!trip) {
          // Create new trip with user as admin
          [trip] = await db.insert(collabTrips).values({
            id: tripId,
            title: "New Trip",
            ownerId: userId,
          }).returning();
          
          await db.insert(collabTripMembers).values({
            tripId,
            userId,
            displayName: userName,
            role: "admin",
          });
          userRole = "admin";
        } else {
          // Check if user is already a member
          const [existingMember] = await db
            .select()
            .from(collabTripMembers)
            .where(and(
              eq(collabTripMembers.tripId, tripId),
              eq(collabTripMembers.userId, userId)
            ));
          
          if (existingMember) {
            // Use the role from the database
            userRole = existingMember.role as "admin" | "traveler" | "viewer";
          } else {
            // New member joining - default to "traveler" so they can edit
            // (Use invite links to set different roles, or admin can change role later)
            await db.insert(collabTripMembers).values({
              tripId,
              userId,
              displayName: userName,
              role: "traveler", // Default to traveler so new joiners can edit
            });
            userRole = "traveler";
          }
        }

        let room = rooms.get(tripId);
        if (!room) {
          room = { tripId, users: new Map() };
          rooms.set(tripId, room);
        }

        currentUser = {
          id: userId,
          name: userName,
          role: userRole,
          tripId,
          socketId: socket.id,
          lastActivity: Date.now(),
        };
        
        room.users.set(socket.id, currentUser);
        socket.join(tripId);

        const items = await getTripItems(tripId);
        const members = await getTripMembers(tripId);
        const connectedUsers = Array.from(room.users.values()).map(u => ({
          id: u.id,
          name: u.name,
          role: u.role,
        }));

        socket.emit("trip-joined", {
          tripId,
          items,
          members,
          connectedUsers,
          yourRole: currentUser.role,
        });

        socket.to(tripId).emit("user-joined", {
          userId,
          userName,
          role: currentUser.role,
          connectedUsers,
        });

        await logEdit(tripId, null, userId, userName, "join", { joined: true });
        
      } catch (error) {
        console.error("Error joining trip:", error);
        socket.emit("error", { message: "Failed to join trip" });
      }
    });

    socket.on("create-item", async (data: {
      tripId: string;
      type: string;
      content: any;
      dayIndex?: number;
      position?: number;
    }) => {
      try {
        if (!currentUser) {
          socket.emit("error", { message: "Not authenticated" });
          return;
        }

        if (!checkRateLimit(currentUser.id)) {
          socket.emit("error", { message: "Rate limit exceeded" });
          return;
        }

        if (!hasPermission(currentUser.role, "create")) {
          socket.emit("error", { message: "Permission denied" });
          return;
        }

        const contentValidation = tripItemContentSchema.safeParse(data.content);
        if (!contentValidation.success) {
          socket.emit("error", { message: "Invalid item content", errors: contentValidation.error.errors });
          return;
        }

        const existingItems = await db
          .select()
          .from(tripItems)
          .where(and(
            eq(tripItems.tripId, data.tripId),
            eq(tripItems.dayIndex, data.dayIndex ?? 0)
          ));
        
        const maxPosition = existingItems.reduce((max, item) => 
          Math.max(max, item.position), -1);

        const [newItem] = await db.insert(tripItems).values({
          tripId: data.tripId,
          type: data.type,
          content: data.content,
          dayIndex: data.dayIndex ?? 0,
          position: data.position ?? maxPosition + 1,
          createdById: currentUser.id,
          createdByName: currentUser.name,
        }).returning();

        await logEdit(data.tripId, newItem.id, currentUser.id, currentUser.name, "create", {
          type: data.type,
          content: data.content,
        });

        io.to(data.tripId).emit("item-created", {
          item: newItem,
          userName: currentUser.name,
        });

      } catch (error) {
        console.error("Error creating item:", error);
        socket.emit("error", { message: "Failed to create item" });
      }
    });

    socket.on("update-item", async (data: {
      tripId: string;
      itemId: string;
      content?: any;
      dayIndex?: number;
      type?: string;
    }) => {
      try {
        if (!currentUser) {
          socket.emit("error", { message: "Not authenticated" });
          return;
        }

        if (!checkRateLimit(currentUser.id)) {
          socket.emit("error", { message: "Rate limit exceeded" });
          return;
        }

        if (!hasPermission(currentUser.role, "update")) {
          socket.emit("error", { message: "Permission denied" });
          return;
        }

        if (data.content) {
          const contentValidation = tripItemContentSchema.safeParse(data.content);
          if (!contentValidation.success) {
            socket.emit("error", { message: "Invalid item content" });
            return;
          }
        }

        const updateData: any = { updatedAt: new Date() };
        if (data.content) updateData.content = data.content;
        if (data.dayIndex !== undefined) updateData.dayIndex = data.dayIndex;
        if (data.type) updateData.type = data.type;

        const [updatedItem] = await db
          .update(tripItems)
          .set(updateData)
          .where(and(
            eq(tripItems.id, data.itemId),
            eq(tripItems.tripId, data.tripId)
          ))
          .returning();

        if (!updatedItem) {
          socket.emit("error", { message: "Item not found" });
          return;
        }

        await logEdit(data.tripId, data.itemId, currentUser.id, currentUser.name, "update", {
          changes: updateData,
        });

        io.to(data.tripId).emit("item-updated", {
          item: updatedItem,
          userName: currentUser.name,
        });

      } catch (error) {
        console.error("Error updating item:", error);
        socket.emit("error", { message: "Failed to update item" });
      }
    });

    socket.on("delete-item", async (data: {
      tripId: string;
      itemId: string;
    }) => {
      try {
        if (!currentUser) {
          socket.emit("error", { message: "Not authenticated" });
          return;
        }

        if (!checkRateLimit(currentUser.id)) {
          socket.emit("error", { message: "Rate limit exceeded" });
          return;
        }

        if (!hasPermission(currentUser.role, "delete")) {
          socket.emit("error", { message: "Permission denied" });
          return;
        }

        const [deletedItem] = await db
          .delete(tripItems)
          .where(and(
            eq(tripItems.id, data.itemId),
            eq(tripItems.tripId, data.tripId)
          ))
          .returning();

        if (!deletedItem) {
          socket.emit("error", { message: "Item not found" });
          return;
        }

        await logEdit(data.tripId, data.itemId, currentUser.id, currentUser.name, "delete", {
          deletedItem,
        });

        io.to(data.tripId).emit("item-deleted", {
          itemId: data.itemId,
          userName: currentUser.name,
        });

      } catch (error) {
        console.error("Error deleting item:", error);
        socket.emit("error", { message: "Failed to delete item" });
      }
    });

    socket.on("reorder-item", async (data: {
      tripId: string;
      itemId: string;
      newPosition: number;
      newDayIndex?: number;
    }) => {
      try {
        if (!currentUser) {
          socket.emit("error", { message: "Not authenticated" });
          return;
        }

        if (!checkRateLimit(currentUser.id)) {
          socket.emit("error", { message: "Rate limit exceeded" });
          return;
        }

        if (!hasPermission(currentUser.role, "reorder")) {
          socket.emit("error", { message: "Permission denied" });
          return;
        }

        const updateData: any = { 
          position: data.newPosition,
          updatedAt: new Date(),
        };
        
        if (data.newDayIndex !== undefined) {
          updateData.dayIndex = data.newDayIndex;
        }

        const [reorderedItem] = await db
          .update(tripItems)
          .set(updateData)
          .where(and(
            eq(tripItems.id, data.itemId),
            eq(tripItems.tripId, data.tripId)
          ))
          .returning();

        if (!reorderedItem) {
          socket.emit("error", { message: "Item not found" });
          return;
        }

        await logEdit(data.tripId, data.itemId, currentUser.id, currentUser.name, "reorder", {
          newPosition: data.newPosition,
          newDayIndex: data.newDayIndex,
        });

        io.to(data.tripId).emit("item-reordered", {
          item: reorderedItem,
          reorderedBy: { id: currentUser.id, name: currentUser.name },
        });

      } catch (error) {
        console.error("Error reordering item:", error);
        socket.emit("error", { message: "Failed to reorder item" });
      }
    });

    socket.on("typing", (data: { tripId: string }) => {
      if (!currentUser) return;
      
      socket.to(data.tripId).emit("user-typing", {
        userId: currentUser.id,
        userName: currentUser.name,
      });
    });

    socket.on("cursor-move", (data: { tripId: string; position: { x: number; y: number } }) => {
      if (!currentUser) return;
      
      socket.to(data.tripId).emit("cursor-moved", {
        userId: currentUser.id,
        userName: currentUser.name,
        position: data.position,
      });
    });

    // Simple sync room for shareable links (no auth required, just broadcasting)
    // Uses module-level syncRoomStates for persistence across socket connections
    socket.on("join-sync-room", (data: { roomId: string; userName?: string; currentState?: any; version?: number }) => {
      const { roomId, userName, currentState, version = 0 } = data;
      if (!roomId) return;
      
      socket.join(`sync-${roomId}`);
      console.log(`Socket ${socket.id} joined sync room: ${roomId}, version: ${version}`);
      
      // Check for existing cached state
      const existingState = syncRoomStates.get(roomId);
      
      // Only accept joiner's state if:
      // 1. No existing cached state, OR
      // 2. Joiner's version is newer than cached version
      if (currentState) {
        if (!existingState || version > existingState.version) {
          console.log(`[Sync] Accepting state from ${userName}, version ${version} > ${existingState?.version || 0}`);
          syncRoomStates.set(roomId, { 
            tripState: currentState, 
            userName: userName || "A traveler",
            updatedAt: Date.now(),
            version: version,
          });
          // Broadcast to others so everyone syncs to this newer state
          socket.to(`sync-${roomId}`).emit("sync-state-update", {
            tripState: currentState,
            updatedBy: userName || "A traveler",
            isInitialSync: true,
            version: version,
          });
        } else {
          // Joiner has stale state - send them the current cached state instead
          console.log(`[Sync] Rejecting stale state from ${userName}, version ${version} <= ${existingState.version}`);
          socket.emit("sync-state-update", {
            tripState: existingState.tripState,
            updatedBy: existingState.userName,
            isInitialSync: true,
            version: existingState.version,
          });
        }
      } else if (existingState) {
        // Send cached state to the new joiner
        socket.emit("sync-state-update", {
          tripState: existingState.tripState,
          updatedBy: existingState.userName,
          isInitialSync: true,
          version: existingState.version,
        });
      } else {
        // No cached state and joiner has none - request from peers
        socket.to(`sync-${roomId}`).emit("sync-request-state", {
          requestedBy: userName || "A traveler",
        });
      }
      
      // Notify others in the room
      socket.to(`sync-${roomId}`).emit("sync-user-joined", {
        userName: userName || "A traveler",
      });
    });

    // Respond to state request from new joiner
    socket.on("sync-provide-state", (data: { roomId: string; tripState: any; userName?: string }) => {
      const { roomId, tripState, userName } = data;
      if (!roomId || !tripState) return;
      
      // Save state to module-level cache
      syncRoomStates.set(roomId, { 
        tripState, 
        userName: userName || "A traveler",
        updatedAt: Date.now()
      });
      
      // Broadcast to all in room (including the requester)
      io.to(`sync-${roomId}`).emit("sync-state-update", {
        tripState,
        updatedBy: userName || "A traveler",
        isInitialSync: true,
      });
    });

    // Broadcast trip state changes to all users in sync room
    socket.on("sync-trip-state", (data: { roomId: string; tripState: any; userName?: string; version?: number }) => {
      const { roomId, tripState, userName, version = 0 } = data;
      if (!roomId || !tripState) return;
      
      const roomName = `sync-${roomId}`;
      const socketsInRoom = io.sockets.adapter.rooms.get(roomName);
      const roomSize = socketsInRoom ? socketsInRoom.size : 0;
      
      console.log(`[Sync] Received state update for room ${roomId} from ${userName}, version ${version}`);
      console.log(`[Sync] Room ${roomName} has ${roomSize} sockets`);
      console.log(`[Sync] Activities in state: ${tripState.tripPlan?.itinerary?.reduce((s: number, d: any) => s + (d.activities?.length || 0), 0) || 0}`);
      
      // Merge with existing cached state to preserve activities from all users
      const existingState = syncRoomStates.get(roomId);
      
      // Calculate new version (increment from max of existing and incoming)
      const newVersion = Math.max(existingState?.version || 0, version) + 1;
      
      let mergedTripState = tripState;
      
      if (existingState?.tripState?.tripPlan && tripState.tripPlan) {
        // Merge itineraries to combine activities from all users
        const mergedItinerary = tripState.tripPlan.itinerary.map((incomingDay: any, dayIndex: number) => {
          const existingDay = existingState.tripState.tripPlan.itinerary?.[dayIndex];
          if (!existingDay) return incomingDay;
          
          // Create a map of all activities by ID
          const activityMap = new Map<string, any>();
          
          // Add existing cached activities first
          existingDay.activities?.forEach((act: any) => {
            activityMap.set(act.id, act);
          });
          
          // Add/update with incoming activities
          incomingDay.activities?.forEach((act: any) => {
            activityMap.set(act.id, act);
          });
          
          // Convert back to array and sort by time
          const mergedActivities = Array.from(activityMap.values()).sort((a: any, b: any) => 
            (a.time || "00:00").localeCompare(b.time || "00:00")
          );
          
          return {
            ...incomingDay,
            activities: mergedActivities,
          };
        });
        
        mergedTripState = {
          ...tripState,
          tripPlan: {
            ...tripState.tripPlan,
            itinerary: mergedItinerary,
          },
        };
        
        console.log(`[Sync] Merged activities. Total now: ${mergedItinerary.reduce((s: number, d: any) => s + (d.activities?.length || 0), 0)}`);
      }
      
      // Update module-level cached state with merged data and incremented version
      syncRoomStates.set(roomId, { 
        tripState: mergedTripState,
        version: newVersion, 
        userName: userName || "A traveler",
        updatedAt: Date.now()
      });
      
      // Broadcast merged state to everyone in the room (including sender for version sync)
      io.to(roomName).emit("sync-state-update", {
        tripState: mergedTripState,
        updatedBy: userName || "A traveler",
        version: newVersion,
      });
      console.log(`[Sync] Broadcasted version ${newVersion} to ${roomSize} sockets in room`);
    });

    socket.on("disconnect", () => {
      if (currentUser) {
        const room = rooms.get(currentUser.tripId);
        if (room) {
          room.users.delete(socket.id);
          
          const connectedUsers = Array.from(room.users.values()).map(u => ({
            id: u.id,
            name: u.name,
            role: u.role,
          }));
          
          io.to(currentUser.tripId).emit("user-left", {
            userId: currentUser.id,
            userName: currentUser.name,
            connectedUsers,
          });

          if (room.users.size === 0) {
            rooms.delete(currentUser.tripId);
          }
        }
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export async function getAuditLogs(tripId: string, limit = 100): Promise<any[]> {
  return await db
    .select()
    .from(tripEdits)
    .where(eq(tripEdits.tripId, tripId))
    .orderBy(desc(tripEdits.createdAt))
    .limit(limit);
}

export async function exportAuditLogs(tripId: string): Promise<string> {
  const logs = await getAuditLogs(tripId, 1000);
  return JSON.stringify(logs, null, 2);
}
