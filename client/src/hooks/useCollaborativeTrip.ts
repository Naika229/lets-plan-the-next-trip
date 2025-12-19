import { useEffect, useRef, useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface CollaborativeTripState {
  tripPlan: any;
  travelers: any[];
  dayNotes: Record<number, string>;
  tripNotes: string;
  ownerName: string;
}

interface UseCollaborativeTripOptions {
  roomId: string | null;
  enabled: boolean;
  onUpdate?: (state: CollaborativeTripState) => void;
}

export function useCollaborativeTrip({ roomId, enabled, onUpdate }: UseCollaborativeTripOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectedTravelers, setConnectedTravelers] = useState(1);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const connect = useCallback(() => {
    if (!enabled || !roomId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const ws = new WebSocket(`${protocol}//${host}/ws/trip-sync`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(JSON.stringify({ type: "joinTrip", roomId }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        switch (message.type) {
          case "tripJoined":
            setConnectedTravelers(message.travelerCount || 1);
            if (message.tripState && onUpdate) {
              onUpdate(message.tripState);
            }
            break;
          case "tripUpdated":
            if (message.tripState && onUpdate) {
              onUpdate(message.tripState);
              toast({
                title: "Trip updated",
                description: "A collaborator made changes to the trip",
              });
            }
            break;
          case "travelerJoined":
            setConnectedTravelers(message.travelerCount || 1);
            toast({
              title: "Collaborator joined",
              description: "Someone is now viewing this trip",
            });
            break;
          case "travelerLeft":
            setConnectedTravelers(message.travelerCount || 1);
            break;
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      if (enabled && roomId) {
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      }
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [enabled, roomId, onUpdate, toast]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const broadcastUpdate = useCallback((tripState: CollaborativeTripState) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "updateTrip",
        tripState,
      }));
    }
  }, []);

  return {
    isConnected,
    connectedTravelers,
    broadcastUpdate,
  };
}
