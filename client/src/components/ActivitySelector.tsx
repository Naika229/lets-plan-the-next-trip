import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Mountain, 
  UtensilsCrossed, 
  Building2, 
  Palmtree, 
  Camera, 
  ShoppingBag,
  Music,
  Waves,
  Plus,
  X,
  Users,
  Share2,
  Copy,
  Check
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Activity {
  id: string;
  name: string;
  icon: typeof Mountain;
  category: string;
}

const availableActivities: Activity[] = [
  { id: "hiking", name: "Hiking", icon: Mountain, category: "Adventure" },
  { id: "food-tour", name: "Food Tour", icon: UtensilsCrossed, category: "Culinary" },
  { id: "museum", name: "Museum Visit", icon: Building2, category: "Culture" },
  { id: "beach", name: "Beach Day", icon: Palmtree, category: "Relaxation" },
  { id: "photography", name: "Photography", icon: Camera, category: "Adventure" },
  { id: "shopping", name: "Shopping", icon: ShoppingBag, category: "Leisure" },
  { id: "nightlife", name: "Nightlife", icon: Music, category: "Entertainment" },
  { id: "water-sports", name: "Water Sports", icon: Waves, category: "Adventure" },
];

interface ActivitySelectorProps {
  onActivitiesChange?: (activities: string[]) => void;
  collaborative?: boolean;
  roomId?: string;
}

export function ActivitySelector({ onActivitiesChange, collaborative = true, roomId: initialRoomId }: ActivitySelectorProps) {
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [travelerCount, setTravelerCount] = useState(1);
  const [isConnected, setIsConnected] = useState(false);
  const [currentRoomId, setCurrentRoomId] = useState(initialRoomId || "");
  const [copied, setCopied] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!collaborative) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host || `${window.location.hostname}:5000`;
    const ws = new WebSocket(`${protocol}//${host}/ws/collaborate`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      const roomToJoin = initialRoomId || `trip-${Date.now()}`;
      ws.send(JSON.stringify({ type: "joinRoom", roomId: roomToJoin }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        
        switch (message.type) {
          case "roomJoined":
            setCurrentRoomId(message.roomId);
            setSelectedActivities(message.activities || []);
            setTravelerCount(message.travelerCount);
            break;
          case "updatePlan":
            setSelectedActivities(message.activities || []);
            onActivitiesChange?.(message.activities || []);
            break;
          case "travelerJoined":
            setTravelerCount(message.travelerCount);
            toast({
              title: "New traveler joined!",
              description: "Someone joined your trip planning session.",
            });
            break;
          case "travelerLeft":
            setTravelerCount(message.travelerCount);
            break;
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [collaborative, initialRoomId]);

  const addActivity = (activityId: string) => {
    if (collaborative && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "addActivity", activity: activityId }));
    } else {
      if (!selectedActivities.includes(activityId)) {
        const newActivities = [...selectedActivities, activityId];
        setSelectedActivities(newActivities);
        onActivitiesChange?.(newActivities);
      }
    }
  };

  const removeActivity = (activityId: string) => {
    if (collaborative && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "removeActivity", activity: activityId }));
    } else {
      const newActivities = selectedActivities.filter((id) => id !== activityId);
      setSelectedActivities(newActivities);
      onActivitiesChange?.(newActivities);
    }
  };

  const copyShareLink = () => {
    const shareUrl = `${window.location.origin}/plan?collaborate=${currentRoomId}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({
      title: "Link copied!",
      description: "Share this link with friends to plan together.",
    });
  };

  const selectedActivityDetails = selectedActivities
    .map((id) => availableActivities.find((a) => a.id === id))
    .filter(Boolean) as Activity[];

  return (
    <Card data-testid="activity-selector">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-primary" />
            Build Your Trip Plan
          </CardTitle>
          {collaborative && isConnected && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="gap-1">
                <Users className="h-3 w-3" />
                {travelerCount} {travelerCount === 1 ? "adventurer" : "adventurers"}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={copyShareLink}
                className="gap-1"
                data-testid="button-share-room"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Copied" : "Invite"}
              </Button>
            </div>
          )}
        </div>
        {collaborative && (
          <p className="text-xs text-muted-foreground mt-2">
            Plan together in real-time! Share the link to invite friends.
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <p className="text-sm text-muted-foreground mb-4">
            Select activities to add to your custom plan:
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {availableActivities.map((activity) => {
              const isSelected = selectedActivities.includes(activity.id);
              return (
                <Button
                  key={activity.id}
                  variant={isSelected ? "secondary" : "outline"}
                  className="h-auto flex-col gap-2 py-4"
                  onClick={() => isSelected ? removeActivity(activity.id) : addActivity(activity.id)}
                  data-testid={`activity-${activity.id}`}
                >
                  <activity.icon className="h-5 w-5" />
                  <span className="text-xs">{activity.name}</span>
                  {isSelected && (
                    <Badge variant="default" className="text-xs px-1 py-0">
                      Added
                    </Badge>
                  )}
                </Button>
              );
            })}
          </div>
        </div>

        {selectedActivities.length > 0 && (
          <div>
            <h3 className="font-medium mb-3">Your Trip Plan</h3>
            <div className="space-y-2">
              {selectedActivityDetails.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                  data-testid={`selected-activity-${activity.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                      <activity.icon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{activity.name}</p>
                      <p className="text-xs text-muted-foreground">{activity.category}</p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeActivity(activity.id)}
                    data-testid={`remove-activity-${activity.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              {selectedActivities.length} {selectedActivities.length === 1 ? "activity" : "activities"} selected
            </p>
          </div>
        )}

        {selectedActivities.length === 0 && (
          <div className="rounded-lg border border-dashed p-6 text-center">
            <Plus className="mx-auto h-8 w-8 text-muted-foreground/50" />
            <p className="mt-2 text-sm text-muted-foreground">
              Click on activities above to build your trip plan
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
