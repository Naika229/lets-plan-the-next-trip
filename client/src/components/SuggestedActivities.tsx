import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  Mountain, 
  Camera, 
  Compass, 
  Utensils, 
  Building,
  Plus,
  ExternalLink,
  Check,
  Waves,
  TreePine,
  Landmark,
  AlertCircle
} from "lucide-react";
import { puertoRicoTowns, getTownByName, type TownInfo } from "@/data/puertoRicoTowns";

interface Activity {
  name: string;
  description: string;
  type: "beach" | "nature" | "culture" | "historic" | "food" | "adventure";
  url?: string;
}

interface SuggestedActivitiesProps {
  destination: string;
  onAddActivity?: (activity: Activity) => void;
  addedActivities?: string[];
}

const getTypeIcon = (type: string) => {
  switch (type) {
    case "beach": return <Waves className="h-4 w-4 text-cyan-500" />;
    case "nature": return <TreePine className="h-4 w-4 text-green-500" />;
    case "culture": return <Building className="h-4 w-4 text-purple-500" />;
    case "historic": return <Landmark className="h-4 w-4 text-amber-500" />;
    case "food": return <Utensils className="h-4 w-4 text-orange-500" />;
    case "adventure": return <Mountain className="h-4 w-4 text-red-500" />;
    default: return <Camera className="h-4 w-4 text-primary" />;
  }
};

const getTypeBadgeColor = (type: string) => {
  switch (type) {
    case "beach": return "bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-200";
    case "nature": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "culture": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    case "historic": return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";
    case "food": return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    case "adventure": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};

export function SuggestedActivities({ destination, onAddActivity, addedActivities = [] }: SuggestedActivitiesProps) {
  const cityName = destination.split(",")[0].trim();
  const town = getTownByName(cityName);

  const isAdded = (activityName: string) => addedActivities.includes(activityName);

  if (!town) {
    return (
      <Card data-testid="suggested-activities">
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Compass className="h-5 w-5 text-primary" />
            Things to Do in Puerto Rico
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Select a Puerto Rico destination to see recommended activities
          </p>
          <Accordion type="multiple" className="w-full">
            {puertoRicoTowns.slice(0, 10).map((t) => (
              <TownAccordionItem 
                key={t.name} 
                town={t} 
                onAddActivity={onAddActivity}
                addedActivities={addedActivities}
              />
            ))}
          </Accordion>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="suggested-activities">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Compass className="h-5 w-5 text-primary" />
          Things to Do in {town.name}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {town.description}
        </p>
        {town.website && (
          <a 
            href={town.website} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm text-primary hover:underline inline-flex items-center gap-1"
          >
            Watch Travel Videos <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </CardHeader>
      <CardContent>
        <Alert className="mb-4 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
            Please verify that places are still in business before visiting. Hours and availability may change.
          </AlertDescription>
        </Alert>
        <div className="space-y-3">
          {town.attractions.map((activity, i) => (
            <div 
              key={i} 
              className="flex items-start gap-3 rounded-lg bg-muted/50 p-3 group" 
              data-testid={`activity-${activity.type}-${i}`}
            >
              {getTypeIcon(activity.type)}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {activity.url ? (
                    <a 
                      href={activity.url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="font-medium hover:text-primary hover:underline inline-flex items-center gap-1"
                      data-testid={`link-activity-${i}`}
                    >
                      {activity.name}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <p className="font-medium">{activity.name}</p>
                  )}
                  <Badge variant="outline" className={`text-xs ${getTypeBadgeColor(activity.type)}`}>
                    {activity.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{activity.description}</p>
              </div>
              {onAddActivity && (
                <Button
                  size="icon"
                  variant={isAdded(activity.name) ? "secondary" : "ghost"}
                  className="shrink-0"
                  onClick={() => onAddActivity(activity as Activity)}
                  disabled={isAdded(activity.name)}
                  data-testid={`button-add-activity-${i}`}
                >
                  {isAdded(activity.name) ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 pt-4 border-t border-border">
          <h4 className="text-sm font-medium mb-3">Explore Other Puerto Rico Towns</h4>
          <Accordion type="multiple" className="w-full">
            {puertoRicoTowns
              .filter(t => t.name !== town.name)
              .slice(0, 5)
              .map((t) => (
                <TownAccordionItem 
                  key={t.name} 
                  town={t} 
                  onAddActivity={onAddActivity}
                  addedActivities={addedActivities}
                />
              ))}
          </Accordion>
        </div>
      </CardContent>
    </Card>
  );
}

function TownAccordionItem({ 
  town, 
  onAddActivity, 
  addedActivities = [] 
}: { 
  town: TownInfo; 
  onAddActivity?: (activity: Activity) => void;
  addedActivities?: string[];
}) {
  const isAdded = (activityName: string) => addedActivities.includes(activityName);

  return (
    <AccordionItem value={town.name} className="border-b-0">
      <AccordionTrigger className="hover:no-underline py-2">
        <div className="flex items-center gap-2 text-left">
          <span className="font-medium">{town.name}</span>
          <Badge variant="outline" className="text-xs">{town.region}</Badge>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <div className="pl-2 space-y-2">
          <p className="text-xs text-muted-foreground mb-2">{town.description}</p>
          {town.website && (
            <a 
              href={town.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-xs text-primary hover:underline inline-flex items-center gap-1 mb-2"
            >
              Watch {town.name} Videos <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {town.attractions.map((activity, i) => (
            <div 
              key={i} 
              className="flex items-center gap-2 text-sm py-1"
            >
              {getTypeIcon(activity.type)}
              <div className="flex-1 min-w-0">
                {activity.url ? (
                  <a 
                    href={activity.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="hover:text-primary hover:underline inline-flex items-center gap-1"
                  >
                    {activity.name}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span>{activity.name}</span>
                )}
              </div>
              {onAddActivity && (
                <Button
                  size="icon"
                  variant={isAdded(activity.name) ? "secondary" : "ghost"}
                  className="h-6 w-6"
                  onClick={() => onAddActivity(activity as Activity)}
                  disabled={isAdded(activity.name)}
                >
                  {isAdded(activity.name) ? (
                    <Check className="h-3 w-3 text-green-600" />
                  ) : (
                    <Plus className="h-3 w-3" />
                  )}
                </Button>
              )}
            </div>
          ))}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export function SuggestedActivitiesSkeleton() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="h-6 w-48 animate-pulse rounded bg-muted" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-start gap-3 rounded-lg bg-muted/50 p-3">
              <div className="h-5 w-5 animate-pulse rounded bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export type { Activity };
