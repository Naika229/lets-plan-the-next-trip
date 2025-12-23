import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Plane, 
  UtensilsCrossed, 
  Camera, 
  Bed, 
  ShoppingBag, 
  MapPin, 
  Clock, 
  Calendar,
  Play,
  Eye,
  Plus,
  X,
  Star,
  Pencil,
  Search,
  Mountain,
  Landmark,
  Palmtree,
  ExternalLink
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useState, useMemo, useCallback } from "react";
import { type ItineraryDay, type Activity } from "@shared/schema";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { puertoRicoTowns } from "@/data/puertoRicoTowns";
import { formatTime12Hour } from "@/lib/formatTime";
import { RouteOptimizer } from "./RouteOptimizer";

// Flatten attractions for search
const getSearchableAttractions = () => {
  const attractions: Array<{
    id: string;
    name: string;
    town: string;
    type: string;
    description: string;
  }> = [];
  
  puertoRicoTowns.forEach(town => {
    town.attractions.forEach((attr, idx) => {
      attractions.push({
        id: `${town.name.replace(/\s+/g, '-')}-${idx}`,
        name: attr.name,
        town: town.name,
        type: attr.type,
        description: attr.description,
      });
    });
  });
  
  return attractions;
};

const searchableAttractions = getSearchableAttractions();

interface ExternalPlace {
  title: string;
  description: string;
  location: string;
  time: string;
  duration: string;
  type: string;
  dayNumber: number;
}

interface ItineraryBuilderProps {
  itinerary: ItineraryDay[];
  externalPlaces?: ExternalPlace[];
  onAddPlace?: (place: ExternalPlace) => void;
  onUpdateExternalPlaceTime?: (place: ExternalPlace, newTime: string) => void;
}

interface CustomStop {
  id: string;
  title: string;
  description: string;
  location: string;
  time: string;
  duration: string;
  type: string;
  isCustom: true;
}

const activityIcons: Record<string, typeof Plane> = {
  transport: Plane,
  food: UtensilsCrossed,
  activity: Camera,
  accommodation: Bed,
  sightseeing: Camera,
  shopping: ShoppingBag,
  custom: Star,
};

const activityColors: Record<string, string> = {
  transport: "bg-blue-500",
  food: "bg-orange-500",
  activity: "bg-green-500",
  accommodation: "bg-purple-500",
  sightseeing: "bg-pink-500",
  shopping: "bg-yellow-500",
  custom: "bg-teal-500",
};

const activityTypes = [
  { value: "sightseeing", label: "Sightseeing" },
  { value: "food", label: "Food & Dining" },
  { value: "activity", label: "Activity" },
  { value: "shopping", label: "Shopping" },
  { value: "transport", label: "Transport" },
  { value: "custom", label: "Other" },
];

function ActivityItem({ 
  activity, 
  isCustom, 
  onRemove,
  onEdit 
}: { 
  activity: Activity | CustomStop; 
  isCustom?: boolean; 
  onRemove?: () => void;
  onEdit?: () => void;
}) {
  const Icon = activityIcons[activity.type] || Camera;
  const colorClass = activityColors[activity.type] || "bg-gray-500";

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

      <div className="flex-1 space-y-1 pt-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="font-medium text-sm sm:text-base">{activity.title}</p>
              {isCustom && (
                <Badge variant="secondary" className="text-xs">Custom</Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{activity.description}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            {onEdit && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 opacity-60 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={onEdit}
                data-testid={`edit-activity-${activity.id}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {isCustom && onRemove && (
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-6 w-6 opacity-60 sm:opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={onRemove}
                data-testid={`remove-custom-${activity.id}`}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatTime12Hour(activity.time)}
          </span>
          <span className="flex items-center gap-1 truncate max-w-[120px] sm:max-w-none">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{activity.location}</span>
          </span>
          <span className="flex items-center gap-1">
            {activity.duration}
          </span>
        </div>
      </div>
    </div>
  );
}

interface EditableActivity {
  dayNumber: number;
  activityId: string;
  isCustom: boolean;
  title: string;
  description: string;
  location: string;
  time: string;
  duration: string;
  type: string;
}

export function ItineraryBuilder({ itinerary, externalPlaces = [], onAddPlace, onUpdateExternalPlaceTime }: ItineraryBuilderProps) {
  const { toast } = useToast();
  const [selectedVideo, setSelectedVideo] = useState<{ id: string; title: string } | null>(null);
  const [customStops, setCustomStops] = useState<Record<number, CustomStop[]>>({});
  const [addStopDialog, setAddStopDialog] = useState<{ dayNumber: number } | null>(null);
  const [editDialog, setEditDialog] = useState<EditableActivity | null>(null);
  const [editedActivities, setEditedActivities] = useState<Record<string, Partial<Activity>>>({});
  const [newStop, setNewStop] = useState({
    title: "",
    description: "",
    location: "",
    time: "12:00",
    duration: "1 hour",
    type: "sightseeing",
  });
  const [placeSearchDialog, setPlaceSearchDialog] = useState<{ dayNumber: number } | null>(null);
  const [placeSearchQuery, setPlaceSearchQuery] = useState("");
  const [selectedPlaceTime, setSelectedPlaceTime] = useState("10:00");

  const getAllStopsForOptimization = useCallback(() => {
    const allStops: Array<{
      id: string;
      title: string;
      location: string;
      description?: string;
      duration: string;
      type: string;
      time?: string;
    }> = [];

    itinerary.forEach(day => {
      const dayCustomStops = customStops[day.day] || [];
      const dayExternalStops = externalPlaces.filter(p => p.dayNumber === day.day);
      
      day.activities.forEach(activity => {
        const edits = editedActivities[activity.id] || {};
        allStops.push({
          id: activity.id,
          title: edits.title ?? activity.title,
          location: edits.location ?? activity.location,
          description: edits.description ?? activity.description,
          duration: edits.duration ?? activity.duration,
          type: edits.type ?? activity.type,
          time: edits.time ?? activity.time,
        });
      });
      
      dayCustomStops.forEach(stop => {
        allStops.push({
          id: stop.id,
          title: stop.title,
          location: stop.location,
          description: stop.description,
          duration: stop.duration,
          type: stop.type,
          time: stop.time,
        });
      });
      
      dayExternalStops.forEach(place => {
        const stableId = `external-${place.title.replace(/\s+/g, '-').toLowerCase()}-${place.dayNumber}-${place.time.replace(/\s+/g, '')}`;
        allStops.push({
          id: stableId,
          title: place.title,
          location: place.location,
          description: place.description,
          duration: place.duration,
          type: place.type,
          time: place.time,
        });
      });
    });

    return allStops;
  }, [itinerary, customStops, externalPlaces, editedActivities]);

  const handleApplyOptimization = useCallback((optimizedStops: Array<{
    id: string;
    title: string;
    location: string;
    description?: string;
    duration: string;
    type: string;
    order: number;
    estimatedArrival: string;
    travelTimeFromPrevious?: string;
  }>) => {
    setEditedActivities(prev => {
      const updatedEdits = { ...prev };
      optimizedStops.forEach(stop => {
        if (!stop.id.startsWith('custom-') && !stop.id.startsWith('external-')) {
          updatedEdits[stop.id] = {
            ...updatedEdits[stop.id],
            time: stop.estimatedArrival,
          };
        }
      });
      return updatedEdits;
    });
    
    setCustomStops(prev => {
      const updated = { ...prev };
      Object.keys(updated).forEach(dayKey => {
        const dayNum = parseInt(dayKey);
        updated[dayNum] = updated[dayNum].map(stop => {
          const optimized = optimizedStops.find(o => o.id === stop.id);
          if (optimized) {
            return { ...stop, time: optimized.estimatedArrival };
          }
          return stop;
        });
      });
      return updated;
    });
    
    if (onUpdateExternalPlaceTime) {
      optimizedStops.forEach(stop => {
        if (stop.id.startsWith('external-')) {
          const matchingPlace = externalPlaces.find(p => {
            const stableId = `external-${p.title.replace(/\s+/g, '-').toLowerCase()}-${p.dayNumber}-${p.time.replace(/\s+/g, '')}`;
            return stableId === stop.id;
          });
          if (matchingPlace) {
            onUpdateExternalPlaceTime(matchingPlace, stop.estimatedArrival);
          }
        }
      });
    }
    
    toast({
      title: "Route optimized!",
      description: "Your stops have been reordered for the most efficient route.",
    });
  }, [toast, onUpdateExternalPlaceTime, externalPlaces]);

  // Filter attractions based on search
  const filteredPlaces = useMemo(() => {
    if (!placeSearchQuery.trim()) return searchableAttractions.slice(0, 20);
    return searchableAttractions.filter(attr =>
      attr.name.toLowerCase().includes(placeSearchQuery.toLowerCase()) ||
      attr.town.toLowerCase().includes(placeSearchQuery.toLowerCase()) ||
      attr.type.toLowerCase().includes(placeSearchQuery.toLowerCase())
    ).slice(0, 30);
  }, [placeSearchQuery]);

  const getPlaceIcon = (type: string) => {
    switch (type) {
      case 'beach': return <Palmtree className="h-4 w-4" />;
      case 'nature': return <Mountain className="h-4 w-4" />;
      case 'culture':
      case 'historic': return <Landmark className="h-4 w-4" />;
      case 'food': return <UtensilsCrossed className="h-4 w-4" />;
      default: return <Star className="h-4 w-4" />;
    }
  };

  const handleAddPlace = (attraction: typeof searchableAttractions[0]) => {
    if (!placeSearchDialog || !onAddPlace) return;
    
    onAddPlace({
      title: attraction.name,
      description: attraction.description,
      location: attraction.town,
      time: selectedPlaceTime,
      duration: "1-2 hours",
      type: attraction.type,
      dayNumber: placeSearchDialog.dayNumber,
    });

    toast({
      title: "Place added!",
      description: `"${attraction.name}" has been added to Day ${placeSearchDialog.dayNumber}.`,
    });
  };

  const externalStopsById = useMemo(() => {
    return externalPlaces.reduce((acc, place) => {
      const dayNum = place.dayNumber;
      if (!acc[dayNum]) acc[dayNum] = [];
      const stableId = `external-${place.title.replace(/\s+/g, '-').toLowerCase()}-${place.dayNumber}-${place.time.replace(/\s+/g, '')}`;
      acc[dayNum].push({
        id: stableId,
        title: place.title,
        description: place.description,
        location: place.location,
        time: place.time,
        duration: place.duration,
        type: place.type,
        isCustom: true as const,
      });
      return acc;
    }, {} as Record<number, CustomStop[]>);
  }, [externalPlaces]);

  if (!itinerary || itinerary.length === 0) {
    return null;
  }

  const handleAddStop = () => {
    if (!addStopDialog) return;
    
    if (!newStop.title.trim() || !newStop.location.trim()) {
      toast({
        title: "Missing information",
        description: "Please enter at least a title and location for your stop.",
        variant: "destructive",
      });
      return;
    }

    const stop: CustomStop = {
      id: `custom-${Date.now()}`,
      title: newStop.title,
      description: newStop.description || `Custom stop at ${newStop.location}`,
      location: newStop.location,
      time: newStop.time,
      duration: newStop.duration,
      type: newStop.type,
      isCustom: true,
    };

    setCustomStops((prev) => ({
      ...prev,
      [addStopDialog.dayNumber]: [...(prev[addStopDialog.dayNumber] || []), stop],
    }));

    toast({
      title: "Stop added!",
      description: `"${stop.title}" has been added to Day ${addStopDialog.dayNumber}.`,
    });

    setNewStop({
      title: "",
      description: "",
      location: "",
      time: "12:00",
      duration: "1 hour",
      type: "sightseeing",
    });
    setAddStopDialog(null);
  };

  const handleRemoveStop = (dayNumber: number, stopId: string) => {
    setCustomStops((prev) => ({
      ...prev,
      [dayNumber]: (prev[dayNumber] || []).filter((s) => s.id !== stopId),
    }));
    toast({
      title: "Stop removed",
      description: "The custom stop has been removed from your itinerary.",
    });
  };

  const handleEditActivity = (dayNumber: number, activity: Activity | CustomStop, isCustom: boolean) => {
    setEditDialog({
      dayNumber,
      activityId: activity.id,
      isCustom,
      title: activity.title,
      description: activity.description,
      location: activity.location,
      time: activity.time,
      duration: activity.duration,
      type: activity.type,
    });
  };

  const handleSaveEdit = () => {
    if (!editDialog) return;

    if (editDialog.isCustom) {
      setCustomStops((prev) => ({
        ...prev,
        [editDialog.dayNumber]: (prev[editDialog.dayNumber] || []).map((s) =>
          s.id === editDialog.activityId
            ? {
                ...s,
                title: editDialog.title,
                description: editDialog.description,
                location: editDialog.location,
                time: editDialog.time,
                duration: editDialog.duration,
                type: editDialog.type,
              }
            : s
        ),
      }));
    } else {
      setEditedActivities((prev) => ({
        ...prev,
        [editDialog.activityId]: {
          title: editDialog.title,
          description: editDialog.description,
          location: editDialog.location,
          time: editDialog.time,
          duration: editDialog.duration,
          type: editDialog.type as Activity["type"],
        },
      }));
    }

    toast({
      title: "Activity updated!",
      description: `"${editDialog.title}" has been saved.`,
    });
    setEditDialog(null);
  };

  const getActivityWithEdits = (activity: Activity): Activity => {
    const edits = editedActivities[activity.id];
    if (!edits) return activity;
    return { ...activity, ...edits } as Activity;
  };

  const parseTimeToMinutes = (timeStr: string): number => {
    const cleaned = timeStr.replace(/[^0-9:apmAPM]/g, '');
    const match = cleaned.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)?/i);
    if (!match) return 0;
    
    let hours = parseInt(match[1], 10);
    const minutes = match[2] ? parseInt(match[2], 10) : 0;
    const period = match[3]?.toLowerCase();
    
    if (period === 'pm' && hours !== 12) hours += 12;
    if (period === 'am' && hours === 12) hours = 0;
    
    return hours * 60 + minutes;
  };

  const getAllActivities = (day: ItineraryDay) => {
    const dayCustomStops = customStops[day.day] || [];
    const dayExternalStops = externalStopsById[day.day] || [];
    const editedDayActivities = day.activities.map(getActivityWithEdits);
    const allActivities = [...editedDayActivities, ...dayCustomStops, ...dayExternalStops];
    return allActivities.sort((a, b) => {
      return parseTimeToMinutes(a.time) - parseTimeToMinutes(b.time);
    });
  };

  return (
    <>
      <Card data-testid="itinerary-builder">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-primary" />
              Must-See Attractions & Itinerary
            </CardTitle>
            <div className="flex items-center gap-2">
              <RouteOptimizer
                stops={getAllStopsForOptimization()}
                onApplyOptimization={handleApplyOptimization}
              />
              <Badge variant="outline">
                {itinerary.length} days
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" defaultValue={["day-1"]} className="space-y-2">
            {itinerary.map((day) => {
              const dayCustomStops = customStops[day.day] || [];
              const allActivities = getAllActivities(day);
              
              return (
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
                        {dayCustomStops.length > 0 && (
                          <Badge variant="default" className="hidden sm:flex gap-1">
                            <Star className="h-3 w-3" />
                            {dayCustomStops.length} custom
                          </Badge>
                        )}
                        {day.inspirationVideo && (
                          <Badge variant="secondary" className="hidden sm:flex gap-1">
                            <Play className="h-3 w-3" />
                            Video
                          </Badge>
                        )}
                        <Badge variant="outline" className="hidden sm:flex">
                          {allActivities.length} activities
                        </Badge>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pb-4">
                    <div className="mt-2 space-y-4">
                      <div className="space-y-0 pl-2">
                        {allActivities.map((activity) => {
                          const isCustom = 'isCustom' in activity && activity.isCustom;
                          return (
                            <ActivityItem
                              key={activity.id}
                              activity={activity}
                              isCustom={isCustom}
                              onEdit={() => handleEditActivity(day.day, activity, isCustom)}
                              onRemove={isCustom ? () => handleRemoveStop(day.day, activity.id) : undefined}
                            />
                          );
                        })}
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setPlaceSearchDialog({ dayNumber: day.day });
                            setPlaceSearchQuery("");
                          }}
                          data-testid={`search-places-day-${day.day}`}
                        >
                          <Search className="mr-2 h-4 w-4" />
                          Search Places
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setAddStopDialog({ dayNumber: day.day })}
                          data-testid={`add-stop-day-${day.day}`}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          Custom Stop
                        </Button>
                      </div>
                      
                      {day.inspirationVideo && (
                        <div className="mt-4 pt-4 border-t border-border">
                          <p className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
                            <Play className="h-4 w-4" />
                            Inspiration for Day {day.day}
                          </p>
                          <div 
                            className="group cursor-pointer overflow-hidden rounded-lg border border-border hover-elevate"
                            onClick={() => setSelectedVideo({ id: day.inspirationVideo!.id, title: day.inspirationVideo!.title })}
                            data-testid={`video-day-${day.day}`}
                          >
                            <div className="flex gap-3 p-3">
                              <div className="relative w-32 h-20 shrink-0 overflow-hidden rounded-md">
                                <img
                                  src={day.inspirationVideo.thumbnail}
                                  alt={day.inspirationVideo.title}
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <Play className="h-4 w-4 fill-current" />
                                  </div>
                                </div>
                                <Badge className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1 py-0">
                                  {day.inspirationVideo.duration}
                                </Badge>
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="line-clamp-2 text-sm font-medium leading-snug">
                                  {day.inspirationVideo.title}
                                </h4>
                                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                                  <span className="truncate">{day.inspirationVideo.channelName}</span>
                                  <span className="flex items-center gap-1 shrink-0">
                                    <Eye className="h-3 w-3" />
                                    {day.inspirationVideo.viewCount}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </CardContent>
      </Card>

      <Dialog open={!!addStopDialog} onOpenChange={(open) => {
        if (!open) {
          setAddStopDialog(null);
          setNewStop({
            title: "",
            description: "",
            location: "",
            time: "12:00",
            duration: "1 hour",
            type: "sightseeing",
          });
        }
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Add Custom Stop - Day {addStopDialog?.dayNumber}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="stop-title">Stop Name *</Label>
              <Input
                id="stop-title"
                placeholder="e.g., Grandma's Restaurant, Secret Beach..."
                value={newStop.title}
                onChange={(e) => setNewStop({ ...newStop, title: e.target.value })}
                data-testid="input-stop-title"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="stop-location">Location *</Label>
              <Input
                id="stop-location"
                placeholder="e.g., Calle Sol, Old San Juan"
                value={newStop.location}
                onChange={(e) => setNewStop({ ...newStop, location: e.target.value })}
                data-testid="input-stop-location"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stop-time">Time</Label>
                <Input
                  id="stop-time"
                  type="time"
                  value={newStop.time}
                  onChange={(e) => setNewStop({ ...newStop, time: e.target.value })}
                  data-testid="input-stop-time"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="stop-duration">Duration</Label>
                <Select
                  value={newStop.duration}
                  onValueChange={(value) => setNewStop({ ...newStop, duration: value })}
                >
                  <SelectTrigger data-testid="select-stop-duration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30 mins">30 mins</SelectItem>
                    <SelectItem value="1 hour">1 hour</SelectItem>
                    <SelectItem value="1.5 hours">1.5 hours</SelectItem>
                    <SelectItem value="2 hours">2 hours</SelectItem>
                    <SelectItem value="3 hours">3 hours</SelectItem>
                    <SelectItem value="Half day">Half day</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stop-type">Category</Label>
              <Select
                value={newStop.type}
                onValueChange={(value) => setNewStop({ ...newStop, type: value })}
              >
                <SelectTrigger data-testid="select-stop-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {activityTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="stop-description">Notes (optional)</Label>
              <Textarea
                id="stop-description"
                placeholder="Any additional details about this stop..."
                value={newStop.description}
                onChange={(e) => setNewStop({ ...newStop, description: e.target.value })}
                className="resize-none"
                rows={2}
                data-testid="input-stop-description"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddStopDialog(null)}>
              Cancel
            </Button>
            <Button onClick={handleAddStop} data-testid="button-save-stop">
              <Plus className="mr-2 h-4 w-4" />
              Add Stop
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editDialog} onOpenChange={(open) => {
        if (!open) setEditDialog(null);
      }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Pencil className="h-5 w-5 text-primary" />
              Edit Activity
            </DialogTitle>
          </DialogHeader>
          {editDialog && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Activity Name</Label>
                <Input
                  id="edit-title"
                  value={editDialog.title}
                  onChange={(e) => setEditDialog({ ...editDialog, title: e.target.value })}
                  data-testid="input-edit-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={editDialog.location}
                  onChange={(e) => setEditDialog({ ...editDialog, location: e.target.value })}
                  data-testid="input-edit-location"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-time">Time</Label>
                  <Input
                    id="edit-time"
                    type="time"
                    value={editDialog.time}
                    onChange={(e) => setEditDialog({ ...editDialog, time: e.target.value })}
                    data-testid="input-edit-time"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-duration">Duration</Label>
                  <Select
                    value={editDialog.duration}
                    onValueChange={(value) => setEditDialog({ ...editDialog, duration: value })}
                  >
                    <SelectTrigger id="edit-duration" data-testid="select-edit-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30 mins">30 mins</SelectItem>
                      <SelectItem value="1 hour">1 hour</SelectItem>
                      <SelectItem value="1.5 hours">1.5 hours</SelectItem>
                      <SelectItem value="2 hours">2 hours</SelectItem>
                      <SelectItem value="3 hours">3 hours</SelectItem>
                      <SelectItem value="Half day">Half day</SelectItem>
                      <SelectItem value="Full day">Full day</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={editDialog.type}
                  onValueChange={(value) => setEditDialog({ ...editDialog, type: value })}
                >
                  <SelectTrigger data-testid="select-edit-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {activityTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editDialog.description}
                  onChange={(e) => setEditDialog({ ...editDialog, description: e.target.value })}
                  className="resize-none"
                  rows={2}
                  data-testid="input-edit-description"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialog(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} data-testid="button-save-edit">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="max-w-4xl p-0">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle className="line-clamp-2 pr-8 text-lg">
              {selectedVideo?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="p-4">
            <div className="aspect-video w-full overflow-hidden rounded-lg bg-gradient-to-br from-gray-900 to-gray-800 flex flex-col items-center justify-center p-6 text-center">
              {selectedVideo && (
                <div className="space-y-4">
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-600">
                    <Play className="h-10 w-10 text-white fill-white" />
                  </div>
                  <p className="text-white/80 text-sm">Click below to watch on YouTube</p>
                  <Button
                    size="lg"
                    className="bg-red-600 hover:bg-red-700 text-white"
                    asChild
                  >
                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedVideo.title + ' Puerto Rico')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="mr-2 h-5 w-5" />
                      Watch on YouTube
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Place Search Dialog */}
      <Dialog open={!!placeSearchDialog} onOpenChange={(open) => {
        if (!open) {
          setPlaceSearchDialog(null);
          setPlaceSearchQuery("");
        }
      }}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              Search Places - Day {placeSearchDialog?.dayNumber}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search beaches, restaurants, attractions..."
                className="pl-10"
                value={placeSearchQuery}
                onChange={(e) => setPlaceSearchQuery(e.target.value)}
                autoFocus
                data-testid="input-place-search"
              />
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm">Time:</Label>
              <Select value={selectedPlaceTime} onValueChange={setSelectedPlaceTime}>
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="08:00">8:00 AM</SelectItem>
                  <SelectItem value="09:00">9:00 AM</SelectItem>
                  <SelectItem value="10:00">10:00 AM</SelectItem>
                  <SelectItem value="11:00">11:00 AM</SelectItem>
                  <SelectItem value="12:00">12:00 PM</SelectItem>
                  <SelectItem value="13:00">1:00 PM</SelectItem>
                  <SelectItem value="14:00">2:00 PM</SelectItem>
                  <SelectItem value="15:00">3:00 PM</SelectItem>
                  <SelectItem value="16:00">4:00 PM</SelectItem>
                  <SelectItem value="17:00">5:00 PM</SelectItem>
                  <SelectItem value="18:00">6:00 PM</SelectItem>
                  <SelectItem value="19:00">7:00 PM</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <ScrollArea className="flex-1 border rounded-md">
              <div className="p-2 space-y-1">
                {filteredPlaces.map((place) => (
                  <div
                    key={place.id}
                    className="flex items-start gap-3 p-3 rounded-md hover-elevate cursor-pointer"
                    onClick={() => handleAddPlace(place)}
                    data-testid={`place-result-${place.id}`}
                  >
                    <div className={cn(
                      "p-2 rounded-md shrink-0",
                      place.type === 'beach' && "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300",
                      place.type === 'nature' && "bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300",
                      (place.type === 'culture' || place.type === 'historic') && "bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-300",
                      place.type === 'food' && "bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-300",
                      place.type === 'adventure' && "bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-300",
                      !['beach', 'nature', 'culture', 'historic', 'food', 'adventure'].includes(place.type) && "bg-muted"
                    )}>
                      {getPlaceIcon(place.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{place.name}</span>
                        <Badge variant="outline" className="text-xs">{place.type}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <MapPin className="h-3 w-3" />
                        {place.town}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {place.description}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" className="shrink-0">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {filteredPlaces.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No places found for "{placeSearchQuery}"
                  </p>
                )}
              </div>
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>
    </>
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
