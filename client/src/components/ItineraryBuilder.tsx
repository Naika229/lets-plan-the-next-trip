import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  Plane, 
  UtensilsCrossed, 
  Camera, 
  Bed, 
  ShoppingBag, 
  MapPin, 
  Clock, 
  DollarSign,
  Calendar,
  ChevronDown
} from "lucide-react";
import { type ItineraryDay, type Activity } from "@shared/schema";
import { cn } from "@/lib/utils";

interface ItineraryBuilderProps {
  itinerary: ItineraryDay[];
  currency?: string;
}

const activityIcons: Record<string, typeof Plane> = {
  transport: Plane,
  food: UtensilsCrossed,
  activity: Camera,
  accommodation: Bed,
  sightseeing: Camera,
  shopping: ShoppingBag,
};

const activityColors: Record<string, string> = {
  transport: "bg-blue-500",
  food: "bg-orange-500",
  activity: "bg-green-500",
  accommodation: "bg-purple-500",
  sightseeing: "bg-pink-500",
  shopping: "bg-yellow-500",
};

function ActivityItem({ activity, currency = "USD" }: { activity: Activity; currency?: string }) {
  const Icon = activityIcons[activity.type] || Camera;
  const colorClass = activityColors[activity.type] || "bg-gray-500";

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div 
      className="group relative flex gap-4 pb-6 last:pb-0"
      data-testid={`activity-${activity.id}`}
    >
      <div className="relative flex flex-col items-center">
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white", colorClass)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="absolute top-10 h-[calc(100%-10px)] w-0.5 bg-border group-last:hidden" />
      </div>

      <div className="flex-1 space-y-1 pt-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-medium">{activity.title}</p>
            <p className="text-sm text-muted-foreground">{activity.description}</p>
          </div>
          {activity.estimatedCost && activity.estimatedCost > 0 && (
            <Badge variant="outline" className="shrink-0">
              {formatPrice(activity.estimatedCost)}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {activity.time}
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {activity.location}
          </span>
          <span className="flex items-center gap-1">
            <span className="text-xs">Duration:</span>
            {activity.duration}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ItineraryBuilder({ itinerary, currency = "USD" }: ItineraryBuilderProps) {
  if (!itinerary || itinerary.length === 0) {
    return null;
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  const totalBudget = itinerary.reduce((sum, day) => sum + day.dailyBudget, 0);

  return (
    <Card data-testid="itinerary-builder">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="h-5 w-5 text-primary" />
            Must-See Attractions & Itinerary
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1">
              <DollarSign className="h-3 w-3" />
              Est. Total: {formatPrice(totalBudget)}
            </Badge>
            <Badge variant="outline">
              {itinerary.length} days
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" defaultValue={["day-1"]} className="space-y-2">
          {itinerary.map((day) => (
            <AccordionItem
              key={day.day}
              value={`day-${day.day}`}
              className="rounded-lg border border-border px-4"
              data-testid={`itinerary-day-${day.day}`}
            >
              <AccordionTrigger className="py-4 hover:no-underline">
                <div className="flex flex-1 items-center justify-between gap-4 pr-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                      {day.day}
                    </div>
                    <div className="text-left">
                      <p className="font-medium">{day.title}</p>
                      <p className="text-sm text-muted-foreground">{day.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="hidden sm:flex">
                      {day.activities.length} activities
                    </Badge>
                    <Badge variant="secondary">
                      {formatPrice(day.dailyBudget)}
                    </Badge>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="mt-2 space-y-0 pl-2">
                  {day.activities.map((activity) => (
                    <ActivityItem
                      key={activity.id}
                      activity={activity}
                      currency={currency}
                    />
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}

export function ItineraryBuilderSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="h-6 w-32 animate-pulse rounded bg-muted" />
          <div className="flex gap-2">
            <div className="h-5 w-24 animate-pulse rounded bg-muted" />
            <div className="h-5 w-16 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-border p-4">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 animate-pulse rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-24 animate-pulse rounded bg-muted" />
              </div>
              <div className="h-5 w-16 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
