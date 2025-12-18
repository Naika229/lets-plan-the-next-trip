import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  Sparkles
} from "lucide-react";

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
}

export function ActivitySelector({ onActivitiesChange }: ActivitySelectorProps) {
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);

  const addActivity = (activityId: string) => {
    if (!selectedActivities.includes(activityId)) {
      const newActivities = [...selectedActivities, activityId];
      setSelectedActivities(newActivities);
      onActivitiesChange?.(newActivities);
    }
  };

  const removeActivity = (activityId: string) => {
    const newActivities = selectedActivities.filter((id) => id !== activityId);
    setSelectedActivities(newActivities);
    onActivitiesChange?.(newActivities);
  };

  const selectedActivityDetails = selectedActivities
    .map((id) => availableActivities.find((a) => a.id === id))
    .filter(Boolean) as Activity[];

  return (
    <Card data-testid="activity-selector">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sparkles className="h-5 w-5 text-primary" />
          Build Your Trip Plan
        </CardTitle>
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
              {selectedActivityDetails.map((activity, index) => (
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
