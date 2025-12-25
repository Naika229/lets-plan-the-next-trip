import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useToast } from "@/hooks/use-toast";

export interface TripItem {
  id: string;
  tripId: string;
  type: "lodging" | "activity" | "note" | "task";
  dayIndex: number;
  position: number;
  content: Record<string, unknown>;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface TripMember {
  id: string;
  tripId: string;
  userId: string;
  email?: string;
  displayName?: string;
  role: "admin" | "traveler" | "viewer";
  joinedAt: string;
}

export interface ConnectedUser {
  id: string;
  name: string;
  role: "admin" | "traveler" | "viewer";
}

interface UseCollaborativeTripOptions {
  tripId: string | null;
  userId: string;
  userName: string;
  enabled: boolean;
}

export function useCollaborativeTrip({
  tripId,
  userId,
  userName,
  enabled,
}: UseCollaborativeTripOptions) {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [items, setItems] = useState<TripItem[]>([]);
  const [members, setMembers] = useState<TripMember[]>([]);
  const [connectedUsers, setConnectedUsers] = useState<ConnectedUser[]>([]);
  const [myRole, setMyRole] = useState<"admin" | "traveler" | "viewer">("viewer");
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const connect = useCallback(() => {
    if (!enabled || !tripId) return;

    const socket = io({
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      setError(null);
      // User must first join via authenticated REST endpoint to get proper role
      socket.emit("join-trip", {
        tripId,
        userId,
        userName,
      });
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("error", (data: { message: string }) => {
      setError(data.message);
      toast({
        variant: "destructive",
        title: "Error",
        description: data.message,
      });
    });

    socket.on("trip-joined", (data: {
      tripId: string;
      items: TripItem[];
      members: TripMember[];
      connectedUsers: ConnectedUser[];
      yourRole: "admin" | "traveler" | "viewer";
    }) => {
      setItems(data.items);
      setMembers(data.members);
      setConnectedUsers(data.connectedUsers);
      setMyRole(data.yourRole);
    });

    socket.on("user-joined", (data: {
      userId: string;
      userName: string;
      role: string;
      connectedUsers: ConnectedUser[];
    }) => {
      setConnectedUsers(data.connectedUsers);
      toast({
        title: "Traveler joined",
        description: `${data.userName} is now viewing this trip`,
      });
    });

    socket.on("user-left", (data: {
      userId: string;
      userName: string;
      connectedUsers: ConnectedUser[];
    }) => {
      setConnectedUsers(data.connectedUsers);
    });

    socket.on("item-created", (data: { item: TripItem; userName: string }) => {
      setItems((prev) => [...prev, data.item].sort((a, b) => {
        if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
        return a.position - b.position;
      }));
      toast({
        title: "Item added",
        description: `${data.userName} added a new ${data.item.type}`,
      });
    });

    socket.on("item-updated", (data: { item: TripItem; userName: string }) => {
      setItems((prev) =>
        prev.map((item) => (item.id === data.item.id ? data.item : item))
      );
    });

    socket.on("item-deleted", (data: { itemId: string; userName: string }) => {
      setItems((prev) => prev.filter((item) => item.id !== data.itemId));
      toast({
        title: "Item removed",
        description: `${data.userName} removed an item`,
      });
    });

    socket.on("item-reordered", (data: { itemId: string; dayIndex: number; position: number }) => {
      setItems((prev) =>
        prev.map((item) =>
          item.id === data.itemId
            ? { ...item, dayIndex: data.dayIndex, position: data.position }
            : item
        ).sort((a, b) => {
          if (a.dayIndex !== b.dayIndex) return a.dayIndex - b.dayIndex;
          return a.position - b.position;
        })
      );
    });

    socket.on("connect_error", () => {
      setError("Connection failed");
    });

    return () => {
      socket.disconnect();
    };
  }, [enabled, tripId, userId, userName, toast]);

  useEffect(() => {
    const cleanup = connect();
    return () => {
      cleanup?.();
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [connect]);

  const createItem = useCallback(
    (type: TripItem["type"], content: Record<string, unknown>, dayIndex: number, position?: number) => {
      if (!socketRef.current || !tripId) return;
      
      socketRef.current.emit("create-item", {
        tripId,
        type,
        content,
        dayIndex,
        position,
      });
    },
    [tripId]
  );

  const updateItem = useCallback(
    (itemId: string, content: Record<string, unknown>) => {
      if (!socketRef.current || !tripId) return;
      
      socketRef.current.emit("update-item", {
        tripId,
        itemId,
        content,
      });
    },
    [tripId]
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      if (!socketRef.current || !tripId) return;
      
      // Optimistic update - remove item immediately from UI
      setItems((prev) => prev.filter((item) => item.id !== itemId));
      
      socketRef.current.emit("delete-item", {
        tripId,
        itemId,
      });
    },
    [tripId]
  );

  const reorderItem = useCallback(
    (itemId: string, dayIndex: number, position: number) => {
      if (!socketRef.current || !tripId) return;
      
      socketRef.current.emit("reorder-item", {
        tripId,
        itemId,
        dayIndex,
        position,
      });
    },
    [tripId]
  );

  const canEdit = myRole === "admin" || myRole === "traveler";
  const canDelete = myRole === "admin" || myRole === "traveler";
  const isAdmin = myRole === "admin";

  return {
    isConnected,
    items,
    members,
    connectedUsers,
    myRole,
    error,
    createItem,
    updateItem,
    deleteItem,
    reorderItem,
    canEdit,
    canDelete,
    isAdmin,
  };
}
