import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { TripPlannerForm } from "@/components/TripPlannerForm";
import { SuggestedActivities, type Activity } from "@/components/SuggestedActivities";
import { PlaceSearch } from "@/components/PlaceSearch";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  ChevronLeft,
  Sparkles,
  Plus,
  Share2,
  Download,
  MapPin,
  Search,
  Trash2,
  Clock,
  ChevronDown,
  ChevronUp,
  Users,
  Edit,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { type TripPreferences, type TripPlan, type ItineraryDay, type Activity as SchemaActivity } from "@shared/schema";

type PlanningStep = "preferences" | "results";

const TRIP_STORAGE_KEY = "tripplanner_current_trip";

// Helper to generate empty days from date range
function generateEmptyDays(startDate: string, endDate: string): ItineraryDay[] {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const days: ItineraryDay[] = [];
  
  let currentDate = new Date(start);
  let dayNumber = 1;
  
  while (currentDate <= end) {
    const dateStr = currentDate.toLocaleDateString("en-US", { 
      weekday: "short", 
      month: "short", 
      day: "numeric" 
    });
    
    days.push({
      day: dayNumber,
      date: dateStr,
      title: `Day ${dayNumber}`,
      activities: [],
      dailyBudget: 0,
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
    dayNumber++;
  }
  
  return days;
}

// Create empty trip plan from preferences
function createEmptyTripPlan(preferences: TripPreferences): TripPlan {
  return {
    id: `trip-${Date.now()}`,
    preferences,
    flights: [],
    hotels: [],
    weather: [],
    currency: { code: "USD", rate: 1, symbol: "$", name: "US Dollar" },
    videos: [],
    itinerary: generateEmptyDays(preferences.startDate, preferences.endDate),
    safety: {
      overallRisk: "low",
      healthAdvice: [],
      travelAdvisories: [],
      emergencyNumbers: { police: "911", ambulance: "911", fire: "911" },
      localCustoms: [],
      visaRequirements: "Puerto Rico is a U.S. territory - no visa required for U.S. citizens.",
    },
    totalEstimatedCost: 0,
    createdAt: new Date().toISOString(),
  };
}

export function Plan() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const { toast } = useToast();
  
  const [step, setStep] = useState<PlanningStep>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.tripPlan ? "results" : "preferences";
      }
    } catch {}
    return "preferences";
  });
  
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.tripPlan || null;
      }
    } catch {}
    return null;
  });

  const [travelers, setTravelers] = useState<Array<{ id: string; name: string }>>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.travelers || [];
      }
    } catch {}
    return [];
  });

  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [showSuggestionsDialog, setShowSuggestionsDialog] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([1]));

  // Custom activity form
  const [customActivity, setCustomActivity] = useState({
    title: "",
    location: "",
    time: "09:00",
    duration: "1 hour",
    description: "",
    type: "activity" as SchemaActivity["type"],
  });

  // Save to localStorage
  useEffect(() => {
    if (tripPlan) {
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify({ 
        tripPlan, 
        travelers,
        savedAt: Date.now() 
      }));
    }
  }, [tripPlan, travelers]);

  const urlParams = new URLSearchParams(searchParams);
  const destinationFromUrl = urlParams.get("destination") || "";

  const handleSubmit = (preferences: TripPreferences) => {
    const emptyPlan = createEmptyTripPlan(preferences);
    setTripPlan(emptyPlan);
    setStep("results");
    setExpandedDays(new Set([1]));
    toast({
      title: "Trip created!",
      description: `Start adding activities to your ${emptyPlan.itinerary.length}-day trip.`,
    });
  };

  const handleStartOver = () => {
    localStorage.removeItem(TRIP_STORAGE_KEY);
    setTripPlan(null);
    setTravelers([]);
    setStep("preferences");
  };

  const handleUpdateTravelers = (updatedTravelers: Array<{ id: string; name: string }>) => {
    setTravelers(updatedTravelers);
    toast({
      title: "Travelers updated",
      description: `Your trip now has ${updatedTravelers.length} traveler${updatedTravelers.length === 1 ? "" : "s"}.`,
    });
  };

  const toggleDay = (dayNum: number) => {
    setExpandedDays(prev => {
      const next = new Set(prev);
      if (next.has(dayNum)) {
        next.delete(dayNum);
      } else {
        next.add(dayNum);
      }
      return next;
    });
  };

  const openAddDialog = (dayNum: number) => {
    setSelectedDay(dayNum);
    setCustomActivity({
      title: "",
      location: "",
      time: "09:00",
      duration: "1 hour",
      description: "",
      type: "activity",
    });
    setShowAddDialog(true);
  };

  const openSearchDialog = (dayNum: number) => {
    setSelectedDay(dayNum);
    setShowSearchDialog(true);
  };

  const openSuggestionsDialog = (dayNum: number) => {
    setSelectedDay(dayNum);
    setShowSuggestionsDialog(true);
  };

  const handleAddCustomActivity = () => {
    if (!tripPlan || !customActivity.title.trim()) return;

    const newActivity: SchemaActivity = {
      id: `custom-${Date.now()}`,
      time: customActivity.time,
      title: customActivity.title.trim(),
      description: customActivity.description.trim() || `Visit ${customActivity.title}`,
      location: customActivity.location.trim() || tripPlan.preferences.destination,
      duration: customActivity.duration,
      type: customActivity.type,
    };

    const updatedItinerary = tripPlan.itinerary.map(day => {
      if (day.day === selectedDay) {
        const activities = [...day.activities, newActivity].sort((a, b) => 
          a.time.localeCompare(b.time)
        );
        return { ...day, activities };
      }
      return day;
    });

    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    setShowAddDialog(false);
    toast({ title: "Activity added!", description: `${newActivity.title} added to Day ${selectedDay}` });
  };

  const handleAddFromSearch = (place: {
    title: string;
    description: string;
    location: string;
    time: string;
    duration: string;
    type: string;
    dayNumber: number;
  }) => {
    if (!tripPlan) return;

    const newActivity: SchemaActivity = {
      id: `search-${Date.now()}`,
      time: place.time,
      title: place.title,
      description: place.description,
      location: place.location,
      duration: place.duration,
      type: place.type as SchemaActivity["type"],
    };

    const updatedItinerary = tripPlan.itinerary.map(day => {
      if (day.day === place.dayNumber) {
        const activities = [...day.activities, newActivity].sort((a, b) => 
          a.time.localeCompare(b.time)
        );
        return { ...day, activities };
      }
      return day;
    });

    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    toast({ title: "Place added!", description: `${place.title} added to Day ${place.dayNumber}` });
  };

  const handleAddSuggestedActivity = (activity: Activity) => {
    if (!tripPlan) return;

    const activityTypeMap: Record<string, SchemaActivity["type"]> = {
      beach: "sightseeing",
      nature: "sightseeing",
      culture: "activity",
      historic: "sightseeing",
      food: "food",
      adventure: "activity",
    };

    const newActivity: SchemaActivity = {
      id: `suggested-${Date.now()}`,
      time: "10:00",
      title: activity.name,
      description: activity.description,
      location: tripPlan.preferences.destination,
      duration: "2 hours",
      type: activityTypeMap[activity.type] || "activity",
    };

    const updatedItinerary = tripPlan.itinerary.map(day => {
      if (day.day === selectedDay) {
        const activities = [...day.activities, newActivity].sort((a, b) => 
          a.time.localeCompare(b.time)
        );
        return { ...day, activities };
      }
      return day;
    });

    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    setShowSuggestionsDialog(false);
    toast({ title: "Activity added!", description: `${activity.name} added to Day ${selectedDay}` });
  };

  const handleRemoveActivity = (dayNum: number, activityId: string) => {
    if (!tripPlan) return;

    const updatedItinerary = tripPlan.itinerary.map(day => {
      if (day.day === dayNum) {
        return { ...day, activities: day.activities.filter(a => a.id !== activityId) };
      }
      return day;
    });

    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    toast({ title: "Activity removed" });
  };

  const handleDownload = () => {
    if (!tripPlan) return;
    
    let text = `My Trip to ${tripPlan.preferences.destination}\n`;
    text += `${tripPlan.preferences.startDate} to ${tripPlan.preferences.endDate}\n`;
    text += `Travelers: ${tripPlan.preferences.travelers}\n\n`;
    
    tripPlan.itinerary.forEach((day) => {
      text += `=== Day ${day.day}: ${day.date} ===\n`;
      if (day.activities.length === 0) {
        text += "  No activities planned yet\n";
      } else {
        day.activities.forEach((activity) => {
          text += `  ${activity.time} - ${activity.title}\n`;
          text += `    Location: ${activity.location}\n`;
          text += `    Duration: ${activity.duration}\n`;
        });
      }
      text += "\n";
    });
    
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `trip-to-${tripPlan.preferences.destination.replace(/[^a-zA-Z0-9]/g, "-")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast({ title: "Trip plan downloaded!" });
  };

  const handleShare = async () => {
    if (!tripPlan) return;
    
    let text = `My Trip to ${tripPlan.preferences.destination}\n`;
    text += `${tripPlan.preferences.startDate} - ${tripPlan.preferences.endDate}\n\n`;
    
    tripPlan.itinerary.forEach((day) => {
      if (day.activities.length > 0) {
        text += `Day ${day.day}:\n`;
        day.activities.forEach((a) => text += `- ${a.time}: ${a.title}\n`);
        text += "\n";
      }
    });

    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied to clipboard!" });
    } catch {
      toast({ title: "Could not copy", variant: "destructive" });
    }
  };

  // Results view
  if (step === "results" && tripPlan) {
    const totalActivities = tripPlan.itinerary.reduce((sum, day) => sum + day.activities.length, 0);

    return (
      <div className="mx-auto max-w-3xl px-4 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-6">
          <Button variant="ghost" size="sm" onClick={handleStartOver} className="mb-4" data-testid="button-start-over">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Start New Trip
          </Button>
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-serif text-2xl font-bold">
                {tripPlan.preferences.destination}
              </h1>
              <p className="text-muted-foreground flex items-center gap-4 mt-1 flex-wrap">
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {tripPlan.itinerary.length} days
                </span>
                <span className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  {tripPlan.preferences.travelers} travelers
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {totalActivities} activities
                </span>
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleShare} data-testid="button-share">
                <Share2 className="h-4 w-4 mr-1" />
                Share
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload} data-testid="button-download">
                <Download className="h-4 w-4 mr-1" />
                Download
              </Button>
            </div>
          </div>
        </div>

        {/* Days */}
        <div className="space-y-4">
          {tripPlan.itinerary.map((day) => (
            <Card key={day.day} className="overflow-hidden" data-testid={`day-card-${day.day}`}>
              {/* Day Header */}
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover-elevate"
                onClick={() => toggleDay(day.day)}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                    {day.day}
                  </div>
                  <div>
                    <h3 className="font-medium">{day.date}</h3>
                    <p className="text-sm text-muted-foreground">
                      {day.activities.length === 0 
                        ? "No activities yet" 
                        : `${day.activities.length} ${day.activities.length === 1 ? "activity" : "activities"}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {expandedDays.has(day.day) ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </div>

              {/* Day Content */}
              {expandedDays.has(day.day) && (
                <CardContent className="border-t pt-4 pb-4">
                  {/* Activities */}
                  {day.activities.length > 0 && (
                    <div className="space-y-3 mb-4">
                      {day.activities.map((activity) => (
                        <div 
                          key={activity.id} 
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 group"
                          data-testid={`activity-${activity.id}`}
                        >
                          <div className="flex flex-col items-center">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground mt-1">{activity.time}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{activity.title}</p>
                            <p className="text-sm text-muted-foreground">{activity.location}</p>
                            <p className="text-xs text-muted-foreground">{activity.duration}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleRemoveActivity(day.day, activity.id)}
                            data-testid={`remove-activity-${activity.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {day.activities.length === 0 && (
                    <div className="text-center py-6 text-muted-foreground">
                      <MapPin className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No activities planned for this day</p>
                      <p className="text-sm">Add activities below to build your itinerary</p>
                    </div>
                  )}

                  {/* Quick Add Bar */}
                  <div className="border-t pt-4 mt-4">
                    <p className="text-xs text-muted-foreground mb-2">Quick add:</p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: "Beach", icon: "🏖️", type: "activity" },
                        { label: "Restaurant", icon: "🍽️", type: "food" },
                        { label: "Hiking", icon: "🥾", type: "sightseeing" },
                        { label: "Attraction", icon: "📍", type: "sightseeing" },
                        { label: "Shopping", icon: "🛍️", type: "activity" },
                        { label: "Nightlife", icon: "🌙", type: "activity" },
                      ].map((item) => (
                        <Badge
                          key={item.label}
                          variant="outline"
                          className="cursor-pointer px-3 py-1.5"
                          onClick={() => {
                            setSelectedDay(day.day);
                            setCustomActivity({
                              title: "",
                              location: tripPlan.preferences.destination,
                              time: "10:00",
                              duration: "1-2 hours",
                              type: item.type as SchemaActivity["type"],
                              description: "",
                            });
                            setShowAddDialog(true);
                          }}
                          data-testid={`quick-add-${item.label.toLowerCase()}-day-${day.day}`}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          {item.label}
                        </Badge>
                      ))}
                    </div>
                    
                    <div className="flex flex-wrap gap-2 mt-3">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openSearchDialog(day.day)}
                        data-testid={`search-places-day-${day.day}`}
                      >
                        <Search className="h-4 w-4 mr-1" />
                        Search Places
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openSuggestionsDialog(day.day)}
                        data-testid={`browse-suggestions-day-${day.day}`}
                      >
                        <Sparkles className="h-4 w-4 mr-1" />
                        Browse All
                      </Button>
                    </div>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {/* Add Custom Activity Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Add Activity to Day {selectedDay}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Activity Name *</Label>
                <Input
                  id="title"
                  placeholder="e.g., Visit El Morro"
                  value={customActivity.title}
                  onChange={(e) => setCustomActivity({ ...customActivity, title: e.target.value })}
                  data-testid="input-activity-title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Old San Juan"
                  value={customActivity.location}
                  onChange={(e) => setCustomActivity({ ...customActivity, location: e.target.value })}
                  data-testid="input-activity-location"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={customActivity.time}
                    onChange={(e) => setCustomActivity({ ...customActivity, time: e.target.value })}
                    data-testid="input-activity-time"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duration</Label>
                  <Select 
                    value={customActivity.duration} 
                    onValueChange={(v) => setCustomActivity({ ...customActivity, duration: v })}
                  >
                    <SelectTrigger data-testid="select-activity-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30 minutes">30 min</SelectItem>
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
                <Label htmlFor="type">Category</Label>
                <Select 
                  value={customActivity.type} 
                  onValueChange={(v) => setCustomActivity({ ...customActivity, type: v as SchemaActivity["type"] })}
                >
                  <SelectTrigger data-testid="select-activity-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sightseeing">Sightseeing</SelectItem>
                    <SelectItem value="activity">Activity</SelectItem>
                    <SelectItem value="food">Food & Dining</SelectItem>
                    <SelectItem value="transport">Transport</SelectItem>
                    <SelectItem value="accommodation">Accommodation</SelectItem>
                    <SelectItem value="shopping">Shopping</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Notes (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="Any additional notes..."
                  value={customActivity.description}
                  onChange={(e) => setCustomActivity({ ...customActivity, description: e.target.value })}
                  data-testid="input-activity-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
              <Button onClick={handleAddCustomActivity} disabled={!customActivity.title.trim()} data-testid="button-save-activity">
                Add Activity
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Search Places Dialog */}
        <Dialog open={showSearchDialog} onOpenChange={setShowSearchDialog}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Search Places to Add</DialogTitle>
            </DialogHeader>
            <PlaceSearch
              onAddPlace={(place) => {
                handleAddFromSearch(place);
                setShowSearchDialog(false);
              }}
              availableDays={tripPlan.itinerary.map(d => d.day)}
            />
          </DialogContent>
        </Dialog>

        {/* Suggestions Dialog */}
        <Dialog open={showSuggestionsDialog} onOpenChange={setShowSuggestionsDialog}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Suggested Activities for Day {selectedDay}</DialogTitle>
            </DialogHeader>
            <SuggestedActivities
              destination={tripPlan.preferences.destination}
              onAddActivity={handleAddSuggestedActivity}
              addedActivities={tripPlan.itinerary.flatMap(d => d.activities.map(a => a.title))}
            />
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Preferences form
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 lg:py-16">
      <div className="mb-8 text-center">
        <Badge variant="outline" className="mb-4">
          <Sparkles className="mr-1 h-3 w-3" />
          Build Your Trip
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Plan Your Puerto Rico Adventure
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Tell us your dates and we'll create a day-by-day planner for you to fill with activities, 
          restaurants, and attractions across all 78 municipalities.
        </p>
      </div>

      <TripPlannerForm 
        onSubmit={handleSubmit} 
        isLoading={false}
      />
    </div>
  );
}
