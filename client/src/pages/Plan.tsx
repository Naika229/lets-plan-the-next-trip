import { useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { io, Socket } from "socket.io-client";
import { TripPlannerForm } from "@/components/TripPlannerForm";
import { SuggestedActivities, type Activity } from "@/components/SuggestedActivities";
import { PlaceSearch } from "@/components/PlaceSearch";
import { WeatherWidget, WeatherWidgetSkeleton } from "@/components/WeatherWidget";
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
  Mail,
  MessageSquare,
  Copy,
  Check,
  Pencil,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type TripPreferences, type TripPlan, type ItineraryDay, type Activity as SchemaActivity, type WeatherDay } from "@shared/schema";
import { puertoRicoTowns } from "@/data/puertoRicoTowns";
import { formatTime12Hour } from "@/lib/formatTime";

// Haversine formula to calculate distance in miles between two coordinates
function getDistanceMiles(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959; // Earth's radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Build flat list of all attractions with coordinates for distance filtering
const allAttractions = [
  ...puertoRicoTowns.flatMap(town => 
    town.attractions.map(attr => ({
      name: attr.name,
      town: town.name,
      type: attr.type,
      description: attr.description,
      coordinates: town.coordinates,
      category: "attraction" as const,
    }))
  ),
  ...puertoRicoTowns.flatMap(town => 
    (town.restaurants || []).map(rest => ({
      name: rest.name,
      town: town.name,
      type: "food" as const,
      description: `${rest.cuisine} - ${rest.priceRange} - ${rest.description}`,
      coordinates: town.coordinates,
      category: "restaurant" as const,
    }))
  ),
  ...puertoRicoTowns.flatMap(town => 
    (town.businesses || []).map(biz => ({
      name: biz.name,
      town: town.name,
      type: biz.category as any,
      description: biz.description,
      coordinates: town.coordinates,
      category: "business" as const,
    }))
  ),
];

// Get coordinates for a town name
function getTownCoordinates(townName: string): [number, number] | null {
  const town = puertoRicoTowns.find(t => t.name.toLowerCase() === townName.toLowerCase());
  return town ? town.coordinates : null;
}

type PlanningStep = "preferences" | "results";

const TRIP_STORAGE_KEY = "tripplanner_current_trip";
const getCollabStorageKey = (roomId: string) => `tripplanner_collab_${roomId}`;
const SHARED_TRIPS_KEY = "tripplanner_shared_trips";

// Helper to parse YYYY-MM-DD string as local date (avoids UTC shift)
function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// Helper to recalculate dates for all days based on start date
function recalculateDayDates(itinerary: ItineraryDay[], startDate: string): ItineraryDay[] {
  const start = parseLocalDate(startDate);
  
  return itinerary.map((day, index) => {
    const dayDate = new Date(start);
    dayDate.setDate(start.getDate() + index);
    
    const formattedDate = dayDate.toLocaleDateString("en-US", { 
      weekday: "short", 
      month: "short", 
      day: "numeric" 
    });
    
    let title = day.title;
    if (index === 0) {
      title = "Arrival";
    } else if (index === itinerary.length - 1) {
      title = "Departure";
    } else if (title === "Arrival" || title === "Departure") {
      title = `Day ${index + 1}`;
    }
    
    return {
      ...day,
      day: index + 1,
      date: formattedDate,
      title,
    };
  });
}

// Helper to generate all days between start and end dates
function generateInitialDays(startDate: string, endDate: string): ItineraryDay[] {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  
  const days: ItineraryDay[] = [];
  const totalDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  for (let i = 0; i < totalDays; i++) {
    const dayDate = new Date(start);
    dayDate.setDate(start.getDate() + i);
    
    const formattedDate = dayDate.toLocaleDateString("en-US", { 
      weekday: "short", 
      month: "short", 
      day: "numeric" 
    });
    
    let title = `Day ${i + 1}`;
    if (i === 0) {
      title = "Arrival";
    } else if (i === totalDays - 1) {
      title = "Departure";
    }
    
    days.push({
      day: i + 1,
      date: formattedDate,
      title,
      activities: [],
      dailyBudget: 0,
    });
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
    itinerary: generateInitialDays(preferences.startDate, preferences.endDate),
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
  const { t, language } = useLanguage();
  
  const formatLocalizedDate = (dateStr: string) => {
    const dayMatch = dateStr.match(/^Day (\d+)$/);
    if (dayMatch) {
      return language === "es" ? `Día ${dayMatch[1]}` : dateStr;
    }
    const parts = dateStr.match(/(\w+), (\w+) (\d+)/);
    if (!parts) return dateStr;
    const [, weekday, month, dayNum] = parts;
    if (language === "es") {
      const weekdayMap: Record<string, string> = {
        "Sun": "Dom", "Mon": "Lun", "Tue": "Mar", "Wed": "Mie", "Thu": "Jue", "Fri": "Vie", "Sat": "Sab"
      };
      const monthMap: Record<string, string> = {
        "Jan": "Ene", "Feb": "Feb", "Mar": "Mar", "Apr": "Abr", "May": "May", "Jun": "Jun",
        "Jul": "Jul", "Aug": "Ago", "Sep": "Sep", "Oct": "Oct", "Nov": "Nov", "Dec": "Dic"
      };
      return `${weekdayMap[weekday] || weekday}, ${monthMap[month] || month} ${dayNum}`;
    }
    return dateStr;
  };

  const getLocalizedDayTitle = (title: string, dayIndex: number, totalDays: number) => {
    if (title === "Arrival" || dayIndex === 0) return t.plan.arrival;
    if (title === "Departure" || dayIndex === totalDays - 1) return t.plan.departure;
    return `${t.plan.dayLabel} ${dayIndex + 1}`;
  };
  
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

  // Trip owner name (editable)
  const [ownerName, setOwnerName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.ownerName || "";
      }
    } catch {}
    return "";
  });
  const [isEditingOwnerName, setIsEditingOwnerName] = useState(false);
  const [tempOwnerName, setTempOwnerName] = useState("");

  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [showSuggestionsDialog, setShowSuggestionsDialog] = useState(false);
  const [showDateDialog, setShowDateDialog] = useState(false);
  const [editingDateType, setEditingDateType] = useState<"start" | "end">("start");
  const [editingDate, setEditingDate] = useState("");
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([1]));
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showTravelersDialog, setShowTravelersDialog] = useState(false);
  const [newTravelerName, setNewTravelerName] = useState("");
  const [shareableLink, setShareableLink] = useState("");
  const [isGeneratingLink, setIsGeneratingLink] = useState(false);
  const [daySearchQuery, setDaySearchQuery] = useState<{ [key: number]: string }>({});
  const [daySearchFilter, setDaySearchFilter] = useState<{ [key: number]: string }>({});
  const [dayNotes, setDayNotes] = useState<{ [key: number]: string }>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.dayNotes || {};
      }
    } catch {}
    return {};
  });
  const [editingActivity, setEditingActivity] = useState<SchemaActivity | null>(null);
  const [editingActivityDay, setEditingActivityDay] = useState<number>(1);
  const [showEditActivityDialog, setShowEditActivityDialog] = useState(false);

  // Get all unique regions from towns
  const allRegions = Array.from(new Set(puertoRicoTowns.map(t => t.region))).sort();
  const [tripNotes, setTripNotes] = useState(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.notes || "";
      }
    } catch {}
    return "";
  });

  // Custom activity form
  const [customActivity, setCustomActivity] = useState({
    title: "",
    location: "",
    time: "09:00",
    duration: "1 hour",
    description: "",
    type: "activity" as SchemaActivity["type"],
  });

  // Real-time collaboration sync
  const [collaborationRoomId, setCollaborationRoomId] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.collaborationRoomId || null;
      }
    } catch {}
    return null;
  });
  const [isCollabConnected, setIsCollabConnected] = useState(false);
  const [connectedTravelers, setConnectedTravelers] = useState<Array<{ id: string; name: string }>>([]);
  const [syncVersion, setSyncVersion] = useState(0);
  const syncVersionRef = useRef(0);
  const socketRef = useRef<Socket | null>(null);
  const isReceivingUpdate = useRef(false);

  // Weather data
  const [weatherData, setWeatherData] = useState<WeatherDay[]>([]);
  const [isLoadingWeather, setIsLoadingWeather] = useState(false);

  // Fetch weather data when trip plan exists
  useEffect(() => {
    if (tripPlan && tripPlan.preferences?.destination && weatherData.length === 0 && !isLoadingWeather) {
      setIsLoadingWeather(true);
      fetch(`/api/weather/${encodeURIComponent(tripPlan.preferences.destination)}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setWeatherData(data);
          }
        })
        .catch(err => console.error("Failed to fetch weather:", err))
        .finally(() => setIsLoadingWeather(false));
    }
  }, [tripPlan?.preferences?.destination]);

  // Read collaborate param from URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const collaborateRoom = params.get("collaborate");
    if (collaborateRoom) {
      setCollaborationRoomId(collaborateRoom);
      
      // Try to load from collab-specific storage
      try {
        const collabSaved = localStorage.getItem(getCollabStorageKey(collaborateRoom));
        if (collabSaved) {
          const parsed = JSON.parse(collabSaved);
          console.log("[Load] Found collab-specific storage for room:", collaborateRoom, "version:", parsed.syncVersion);
          if (parsed.tripPlan) {
            setTripPlan(parsed.tripPlan);
            setStep("results");
          }
          if (parsed.travelers) setTravelers(parsed.travelers);
          if (parsed.ownerName) setOwnerName(parsed.ownerName);
          if (parsed.notes) setTripNotes(parsed.notes);
          if (parsed.dayNotes) setDayNotes(parsed.dayNotes);
          if (parsed.syncVersion) {
            syncVersionRef.current = parsed.syncVersion;
            setSyncVersion(parsed.syncVersion);
          }
        }
      } catch (e) {
        console.error("[Load] Error loading collab storage:", e);
      }
    }
    
    // Also check localStorage for collaboration room from retrieved trips
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.collaborationRoomId && !collaborateRoom) {
          setCollaborationRoomId(parsed.collaborationRoomId);
        }
      }
    } catch {}
  }, [searchParams]);

  // Use refs for current state to avoid reconnection on every change
  const tripStateRef = useRef({ tripPlan, travelers, dayNotes, tripNotes, ownerName });
  useEffect(() => {
    tripStateRef.current = { tripPlan, travelers, dayNotes, tripNotes, ownerName };
  }, [tripPlan, travelers, dayNotes, tripNotes, ownerName]);

  // Connect to sync room for real-time collaboration
  // Connect regardless of step so late joiners can receive trip state
  useEffect(() => {
    if (!collaborationRoomId) return;

    console.log("[Sync] Initializing socket connection for room:", collaborationRoomId);
    
    // Get the base URL for socket connection
    const socketUrl = window.location.origin;
    console.log("[Sync] Connecting to:", socketUrl);
    
    const socket = io(socketUrl, {
      path: "/socket.io",
      transports: ["polling", "websocket"], // Start with polling for reliability
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      timeout: 20000,
    });
    socketRef.current = socket;

    socket.on("connect_error", (error) => {
      console.error("[Sync] Connection error:", error.message);
      toast({
        title: t.plan.connectionIssue,
        description: t.plan.tryingReconnect,
        variant: "destructive",
      });
    });

    socket.on("reconnect", (attemptNumber) => {
      console.log("[Sync] Reconnected after", attemptNumber, "attempts");
      setIsCollabConnected(true);
    });

    socket.on("reconnect_error", (error) => {
      console.error("[Sync] Reconnection error:", error.message);
    });

    socket.on("connect", () => {
      console.log("[Sync] Socket connected, joining room:", collaborationRoomId);
      setIsCollabConnected(true);
      const state = tripStateRef.current;
      console.log("[Sync] Current state has tripPlan:", !!state.tripPlan);
      console.log("[Sync] Activities:", state.tripPlan?.itinerary?.reduce((s: number, d: any) => s + d.activities.length, 0) || 0);
      
      // Join with current state and version so server can compare
      socket.emit("join-sync-room", {
        roomId: collaborationRoomId,
        userName: state.ownerName || "Traveler",
        version: syncVersionRef.current,
        currentState: state.tripPlan ? {
          tripPlan: state.tripPlan,
          travelers: state.travelers,
          dayNotes: state.dayNotes,
          tripNotes: state.tripNotes,
          ownerName: state.ownerName,
        } : undefined,
      });
      
      // Also broadcast immediately to ensure all peers get the latest state
      if (state.tripPlan) {
        setTimeout(() => {
          socket.emit("sync-trip-state", {
            roomId: collaborationRoomId,
            tripState: {
              tripPlan: state.tripPlan,
              travelers: state.travelers,
              dayNotes: state.dayNotes,
              tripNotes: state.tripNotes,
              ownerName: state.ownerName,
            },
            userName: state.ownerName || "Traveler",
          });
        }, 100);
      }
    });

    socket.on("disconnect", () => {
      setIsCollabConnected(false);
    });

    socket.on("sync-user-joined", (data: { userName: string }) => {
      // Only add if not already in the list (avoid duplicates)
      setConnectedTravelers(prev => {
        if (prev.some(tr => tr.name === data.userName)) return prev;
        return [...prev, { id: Date.now().toString(), name: data.userName }];
      });
      toast({
        title: t.plan.travelerJoined,
        description: `${data.userName} is now viewing this trip`,
      });
    });

    // Respond to state requests from new joiners
    socket.on("sync-request-state", () => {
      const state = tripStateRef.current;
      if (state.tripPlan) {
        socket.emit("sync-provide-state", {
          roomId: collaborationRoomId,
          tripState: {
            tripPlan: state.tripPlan,
            travelers: state.travelers,
            dayNotes: state.dayNotes,
            tripNotes: state.tripNotes,
            ownerName: state.ownerName,
          },
          userName: state.ownerName || "Traveler",
        });
      }
    });

    socket.on("sync-state-update", (data: { tripState: any; updatedBy: string; isInitialSync?: boolean; version?: number }) => {
      console.log("[Sync] Received state update from:", data.updatedBy, "isInitial:", data.isInitialSync, "version:", data.version);
      isReceivingUpdate.current = true;
      
      // Update version tracking
      if (data.version !== undefined && data.version > syncVersionRef.current) {
        syncVersionRef.current = data.version;
        setSyncVersion(data.version);
      }
      
      if (data.tripState.tripPlan) {
        console.log("[Sync] Updating tripPlan with", data.tripState.tripPlan.itinerary?.length, "days");
        
        // Merge activities instead of replacing - combine activities by unique ID
        setTripPlan(prevPlan => {
          if (!prevPlan) {
            // No local plan, just use incoming
            return data.tripState.tripPlan;
          }
          
          const incomingPlan = data.tripState.tripPlan;
          
          // If initial sync and we have no activities, accept the incoming state
          if (data.isInitialSync) {
            const localActivities = prevPlan.itinerary?.reduce((sum: number, d: any) => sum + (d.activities?.length || 0), 0) || 0;
            if (localActivities === 0) {
              return incomingPlan;
            }
          }
          
          // Merge itineraries - combine activities from both sources
          const mergedItinerary = incomingPlan.itinerary.map((incomingDay: any, dayIndex: number) => {
            const localDay = prevPlan.itinerary[dayIndex];
            if (!localDay) return incomingDay;
            
            // Create a map of all activities by ID
            const activityMap = new Map<string, any>();
            
            // Add local activities first
            localDay.activities?.forEach((act: any) => {
              activityMap.set(act.id, act);
            });
            
            // Add/update with incoming activities
            incomingDay.activities?.forEach((act: any) => {
              activityMap.set(act.id, act);
            });
            
            // Convert back to array and sort by time
            const mergedActivities = Array.from(activityMap.values()).sort((a, b) => 
              (a.time || "00:00").localeCompare(b.time || "00:00")
            );
            
            return {
              ...incomingDay,
              activities: mergedActivities,
            };
          });
          
          return {
            ...incomingPlan,
            itinerary: mergedItinerary,
          };
        });
        
        // Auto-switch to results step when trip data is received
        setStep("results");
      }
      if (data.tripState.travelers) setTravelers(data.tripState.travelers);
      if (data.tripState.dayNotes) {
        // Merge day notes
        setDayNotes(prev => ({ ...prev, ...data.tripState.dayNotes }));
      }
      if (data.tripState.tripNotes !== undefined) setTripNotes(data.tripState.tripNotes);
      if (data.tripState.ownerName !== undefined) setOwnerName(data.tripState.ownerName);
      
      if (!data.isInitialSync) {
        toast({
          title: t.plan.tripUpdated,
          description: t.plan.madeChanges.replace("{name}", data.updatedBy),
        });
      }
      
      setTimeout(() => {
        isReceivingUpdate.current = false;
      }, 200);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [collaborationRoomId, toast]);

  // Broadcast changes to other collaborators
  useEffect(() => {
    // Skip if not in a collaboration room or if we're receiving an update
    if (!collaborationRoomId || !tripPlan || isReceivingUpdate.current) {
      return;
    }
    
    // Skip if socket not ready yet - will broadcast when it connects
    if (!socketRef.current?.connected) {
      console.log("[Sync] Socket not connected, will sync when connected");
      return;
    }
    
    const debounceTimer = setTimeout(() => {
      if (socketRef.current?.connected) {
        // Increment version when we make changes
        const newVersion = syncVersionRef.current + 1;
        syncVersionRef.current = newVersion;
        setSyncVersion(newVersion);
        
        console.log("[Sync] Broadcasting trip update to room:", collaborationRoomId, "version:", newVersion);
        console.log("[Sync] Activities count:", tripPlan.itinerary.reduce((sum, d) => sum + d.activities.length, 0));
        socketRef.current.emit("sync-trip-state", {
          roomId: collaborationRoomId,
          tripState: {
            tripPlan,
            travelers,
            dayNotes,
            tripNotes,
            ownerName,
          },
          userName: ownerName || "Traveler",
          version: newVersion,
        });
      } else {
        console.log("[Sync] Socket disconnected during debounce, skipping broadcast");
      }
    }, 300); // Reduced debounce for faster sync

    return () => clearTimeout(debounceTimer);
  }, [tripPlan, travelers, dayNotes, tripNotes, collaborationRoomId, ownerName]);

  // Save to localStorage
  useEffect(() => {
    if (tripPlan) {
      const data = { 
        tripPlan, 
        travelers,
        ownerName,
        notes: tripNotes,
        dayNotes,
        collaborationRoomId,
        syncVersion: syncVersionRef.current,
        savedAt: Date.now() 
      };
      
      // Always save to main storage
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify(data));
      
      // Also save to collab-specific storage if in a collaboration room
      if (collaborationRoomId) {
        localStorage.setItem(getCollabStorageKey(collaborationRoomId), JSON.stringify(data));
      }
    }
  }, [tripPlan, travelers, ownerName, tripNotes, dayNotes, collaborationRoomId, syncVersion]);

  // Handle editing an activity
  const handleEditActivity = (dayNum: number, activity: SchemaActivity) => {
    setEditingActivityDay(dayNum);
    setEditingActivity({ ...activity });
    setShowEditActivityDialog(true);
  };

  const handleSaveEditedActivity = () => {
    if (!tripPlan || !editingActivity) return;
    
    const updatedItinerary = tripPlan.itinerary.map(day => {
      if (day.day === editingActivityDay) {
        const updatedActivities = day.activities.map(a => 
          a.id === editingActivity.id ? editingActivity : a
        ).sort((a, b) => a.time.localeCompare(b.time));
        return { ...day, activities: updatedActivities };
      }
      return day;
    });
    
    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    setShowEditActivityDialog(false);
    setEditingActivity(null);
    toast({ title: t.plan.activityUpdated });
  };

  // Save completed plan to saved itineraries list
  const handleCompletePlan = () => {
    if (!tripPlan) return;
    
    const SAVED_TRIPS_KEY = "tripplanner_saved_trips";
    const savedTrips = JSON.parse(localStorage.getItem(SAVED_TRIPS_KEY) || "[]");
    
    const tripToSave = {
      id: tripPlan.id,
      name: tripPlan.preferences.destination,
      destination: tripPlan.preferences.destination,
      startDate: tripPlan.preferences.startDate,
      endDate: tripPlan.preferences.endDate,
      days: tripPlan.itinerary.length,
      activities: tripPlan.itinerary.reduce((sum, d) => sum + d.activities.length, 0),
      tripPlan,
      travelers,
      tripNotes,
      dayNotes,
      savedAt: Date.now(),
    };
    
    // Keep only last 10 trips
    const updatedTrips = [tripToSave, ...savedTrips.filter((t: any) => t.id !== tripPlan.id)].slice(0, 10);
    localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(updatedTrips));
    
    toast({ 
      title: t.plan.planSaved, 
      description: t.plan.planSavedDesc 
    });
  };

  const urlParams = new URLSearchParams(searchParams);
  const destinationFromUrl = urlParams.get("destination") || "";
  const isNewTrip = urlParams.get("new") === "true";
  const collaborateFromUrl = urlParams.get("collaborate");

  // Enable collaboration if coming from a shared link
  useEffect(() => {
    if (collaborateFromUrl && !collaborationRoomId) {
      setCollaborationRoomId(collaborateFromUrl);
    }
  }, [collaborateFromUrl, collaborationRoomId]);

  // Also check localStorage for collaboration room ID
  useEffect(() => {
    if (!collaborationRoomId) {
      try {
        const saved = localStorage.getItem(TRIP_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.collaborationRoomId) {
            setCollaborationRoomId(parsed.collaborationRoomId);
          }
        }
      } catch {}
    }
  }, [collaborationRoomId]);

  // If user clicked "Start Planning" with new=true, clear saved state and show form
  useEffect(() => {
    if (isNewTrip && step === "results") {
      localStorage.removeItem(TRIP_STORAGE_KEY);
      setTripPlan(null);
      setTravelers([]);
      setStep("preferences");
      // Clear the URL param
      navigate("/plan" + (destinationFromUrl ? `?destination=${encodeURIComponent(destinationFromUrl)}` : ""), { replace: true });
    }
  }, [isNewTrip]);

  const handleSubmit = (preferences: TripPreferences) => {
    const emptyPlan = createEmptyTripPlan(preferences);
    setTripPlan(emptyPlan);
    setStep("results");
    setExpandedDays(new Set([1]));
    toast({
      title: t.plan.tripCreated,
      description: t.plan.startAddingActivities.replace("{count}", String(emptyPlan.itinerary.length)),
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
      title: t.plan.travelersUpdated,
      description: t.plan.yourTripNowHas.replace("{count}", String(updatedTravelers.length)),
    });
  };

  const handleAddTraveler = () => {
    if (!newTravelerName.trim()) return;
    const newTraveler = {
      id: `traveler-${Date.now()}`,
      name: newTravelerName.trim(),
    };
    setTravelers([...travelers, newTraveler]);
    setNewTravelerName("");
    toast({ title: t.plan.travelerAdded, description: `${newTraveler.name} ${t.plan.canNowEditTrip}` });
  };

  const handleRemoveTraveler = (id: string) => {
    setTravelers(travelers.filter(t => t.id !== id));
    toast({ title: t.plan.travelerRemoved });
  };

  const generateShareableLink = async () => {
    if (!tripPlan) return;
    
    setIsGeneratingLink(true);
    try {
      const fullTripData = {
        tripPlan,
        travelers,
        ownerName,
        notes: tripNotes,
        dayNotes,
      };
      
      const response = await fetch("/api/trips/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: ownerName || "trip-owner",
          tripData: fullTripData,
          destination: tripPlan.preferences.destination,
          startDate: tripPlan.preferences.startDate,
          endDate: tripPlan.preferences.endDate,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        const link = `${window.location.origin}${data.retrieveUrl}`;
        setShareableLink(link);
        // Enable real-time collaboration using the trip ID as room
        setCollaborationRoomId(`trip-${data.id}`);
        toast({ title: t.plan.shareableLinkCreated, description: t.plan.realtimeSyncEnabled });
      } else {
        toast({ title: t.plan.errorCreatingLink, variant: "destructive" });
      }
    } catch (error) {
      toast({ title: t.plan.failedCreateLink, variant: "destructive" });
    } finally {
      setIsGeneratingLink(false);
    }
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

  const handleEditDate = (type: "start" | "end") => {
    if (!tripPlan) return;
    setEditingDateType(type);
    setEditingDate(type === "start" ? tripPlan.preferences.startDate : tripPlan.preferences.endDate);
    setShowDateDialog(true);
  };

  const handleSaveDate = () => {
    if (!tripPlan || !editingDate) return;
    
    const newDate = parseLocalDate(editingDate);
    const formattedDate = newDate.toLocaleDateString("en-US", { 
      weekday: "short", 
      month: "short", 
      day: "numeric" 
    });

    const updatedPreferences = {
      ...tripPlan.preferences,
      [editingDateType === "start" ? "startDate" : "endDate"]: editingDate,
    };

    const updatedItinerary = tripPlan.itinerary.map((day, index) => {
      if (editingDateType === "start" && index === 0) {
        return { ...day, date: formattedDate };
      }
      if (editingDateType === "end" && index === tripPlan.itinerary.length - 1) {
        return { ...day, date: formattedDate };
      }
      return day;
    });

    setTripPlan({ 
      ...tripPlan, 
      preferences: updatedPreferences,
      itinerary: updatedItinerary 
    });
    setShowDateDialog(false);
    toast({ 
      title: t.plan.dateUpdated, 
      description: t.plan.dateChangedTo.replace("{type}", editingDateType === "start" ? t.plan.startType : t.plan.endType).replace("{date}", formattedDate)
    });
  };

  const handleAddDayBefore = (dayNum: number) => {
    if (!tripPlan) return;
    
    const insertIndex = dayNum - 1;
    const newDay: ItineraryDay = {
      day: dayNum,
      date: "",
      title: `Day ${dayNum}`,
      activities: [],
      dailyBudget: 0,
    };
    
    const newItinerary = [
      ...tripPlan.itinerary.slice(0, insertIndex),
      newDay,
      ...tripPlan.itinerary.slice(insertIndex),
    ];
    
    const updatedItinerary = recalculateDayDates(newItinerary, tripPlan.preferences.startDate);
    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    setExpandedDays(prev => new Set([...Array.from(prev), dayNum]));
    toast({ title: t.plan.dayAdded, description: `${t.plan.dayInsertedBefore} ${dayNum}` });
  };

  const handleAddDayAfter = (dayNum: number) => {
    if (!tripPlan) return;
    
    const insertIndex = dayNum;
    const newDay: ItineraryDay = {
      day: dayNum + 1,
      date: "",
      title: `Day ${dayNum + 1}`,
      activities: [],
      dailyBudget: 0,
    };
    
    const newItinerary = [
      ...tripPlan.itinerary.slice(0, insertIndex),
      newDay,
      ...tripPlan.itinerary.slice(insertIndex),
    ];
    
    const updatedItinerary = recalculateDayDates(newItinerary, tripPlan.preferences.startDate);
    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    setExpandedDays(prev => new Set([...Array.from(prev), dayNum + 1]));
    toast({ title: t.plan.dayAdded, description: `${t.plan.dayInsertedAfter} ${dayNum}` });
  };

  const handleDeleteDay = (dayNum: number) => {
    if (!tripPlan || tripPlan.itinerary.length <= 2) return;
    
    const filteredItinerary = tripPlan.itinerary.filter(day => day.day !== dayNum);
    const updatedItinerary = recalculateDayDates(filteredItinerary, tripPlan.preferences.startDate);
    setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
    toast({ title: t.plan.dayRemoved, description: `${t.plan.day} ${dayNum} ${t.plan.dayDeleted}` });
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
    toast({ title: t.plan.activityAdded, description: `${newActivity.title} ${t.plan.activityAddedDesc} ${selectedDay}` });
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
    toast({ title: t.plan.placeAdded, description: `${place.title} ${t.plan.activityAddedDesc} ${place.dayNumber}` });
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
    toast({ title: t.plan.activityAdded, description: `${activity.name} ${t.plan.activityAddedDesc} ${selectedDay}` });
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
    toast({ title: t.plan.activityRemoved });
  };

  const handleDownload = () => {
    if (!tripPlan) return;
    
    let text = t.plan.myTripTo.replace("{destination}", tripPlan.preferences.destination) + "\n";
    text += t.plan.toDateRange.replace("{start}", tripPlan.preferences.startDate).replace("{end}", tripPlan.preferences.endDate) + "\n";
    text += t.plan.travelersCount.replace("{count}", String(tripPlan.preferences.travelers)) + "\n\n";
    
    tripPlan.itinerary.forEach((day) => {
      text += `=== ${t.plan.dayLabel} ${day.day}: ${day.date} ===\n`;
      if (day.activities.length === 0) {
        text += `  ${t.plan.noActivitiesPlanned}\n`;
      } else {
        day.activities.forEach((activity) => {
          text += `  ${formatTime12Hour(activity.time)} - ${activity.title}\n`;
          text += `    ${t.plan.locationLabel}: ${activity.location}\n`;
          text += `    ${t.plan.durationLabel}: ${activity.duration}\n`;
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
    toast({ title: t.plan.tripDownloaded });
  };

  const getTripText = () => {
    if (!tripPlan) return "";
    
    let text = t.plan.myTripTo.replace("{destination}", tripPlan.preferences.destination) + "\n";
    text += `${tripPlan.preferences.startDate} - ${tripPlan.preferences.endDate}\n\n`;
    
    tripPlan.itinerary.forEach((day) => {
      if (day.activities.length > 0) {
        text += `${t.plan.dayLabel} ${day.day}:\n`;
        day.activities.forEach((a) => text += `- ${formatTime12Hour(a.time)}: ${a.title}\n`);
        text += "\n";
      }
    });
    return text;
  };

  const handleShareEmail = async () => {
    let linkToShare = shareableLink;
    
    // Auto-generate link if not already generated
    if (!linkToShare && tripPlan) {
      setIsGeneratingLink(true);
      try {
        const fullTripData = { tripPlan, travelers, ownerName, notes: tripNotes, dayNotes };
        const response = await fetch("/api/trips/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: ownerName || "trip-owner",
            tripData: fullTripData,
            destination: tripPlan.preferences.destination,
            startDate: tripPlan.preferences.startDate,
            endDate: tripPlan.preferences.endDate,
          }),
        });
        const data = await response.json();
        if (data.success) {
          linkToShare = `${window.location.origin}${data.retrieveUrl}`;
          setShareableLink(linkToShare);
          setCollaborationRoomId(`trip-${data.id}`);
        }
      } catch (error) {
        console.error("Failed to generate link:", error);
      } finally {
        setIsGeneratingLink(false);
      }
    }
    
    const text = getTripText();
    const linkSection = linkToShare ? `\n\nView and collaborate on this trip:\n${linkToShare}` : "";
    const subject = encodeURIComponent(`My Trip to ${tripPlan?.preferences.destination || "Puerto Rico"}`);
    const body = encodeURIComponent(text + linkSection);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
    toast({ title: t.plan.openingEmail, description: linkToShare ? t.plan.collabLinkIncluded : undefined });
  };

  const handleShareText = async () => {
    let linkToShare = shareableLink;
    
    // Auto-generate link if not already generated
    if (!linkToShare && tripPlan) {
      setIsGeneratingLink(true);
      try {
        const fullTripData = { tripPlan, travelers, ownerName, notes: tripNotes, dayNotes };
        const response = await fetch("/api/trips/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: ownerName || "trip-owner",
            tripData: fullTripData,
            destination: tripPlan.preferences.destination,
            startDate: tripPlan.preferences.startDate,
            endDate: tripPlan.preferences.endDate,
          }),
        });
        const data = await response.json();
        if (data.success) {
          linkToShare = `${window.location.origin}${data.retrieveUrl}`;
          setShareableLink(linkToShare);
          setCollaborationRoomId(`trip-${data.id}`);
        }
      } catch (error) {
        console.error("Failed to generate link:", error);
      } finally {
        setIsGeneratingLink(false);
      }
    }
    
    const text = getTripText();
    const linkSection = linkToShare ? `\n\nView trip: ${linkToShare}` : "";
    const encoded = encodeURIComponent(text + linkSection);
    window.open(`sms:?body=${encoded}`, "_blank");
    toast({ title: t.plan.openingMessages, description: linkToShare ? t.plan.collabLinkIncluded : undefined });
  };

  const handleShareCopy = async () => {
    let linkToShare = shareableLink;
    
    // Auto-generate link if not already generated
    if (!linkToShare && tripPlan) {
      setIsGeneratingLink(true);
      try {
        const fullTripData = { tripPlan, travelers, ownerName, notes: tripNotes, dayNotes };
        const response = await fetch("/api/trips/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: ownerName || "trip-owner",
            tripData: fullTripData,
            destination: tripPlan.preferences.destination,
            startDate: tripPlan.preferences.startDate,
            endDate: tripPlan.preferences.endDate,
          }),
        });
        const data = await response.json();
        if (data.success) {
          linkToShare = `${window.location.origin}${data.retrieveUrl}`;
          setShareableLink(linkToShare);
          setCollaborationRoomId(`trip-${data.id}`);
        }
      } catch (error) {
        console.error("Failed to generate link:", error);
      } finally {
        setIsGeneratingLink(false);
      }
    }
    
    const text = getTripText();
    const linkSection = linkToShare ? `\n\nView and collaborate: ${linkToShare}` : "";
    try {
      await navigator.clipboard.writeText(text + linkSection);
      toast({ title: t.plan.copiedToClipboard, description: linkToShare ? t.plan.collabLinkIncluded : undefined });
    } catch {
      toast({ title: t.plan.couldNotCopy, variant: "destructive" });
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
                <span 
                  className="flex items-center gap-1 cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => handleEditDate("start")}
                  data-testid="edit-trip-dates"
                >
                  <Calendar className="h-4 w-4" />
                  {tripPlan.itinerary.length} days
                  <Edit className="h-3 w-3 ml-1" />
                </span>
                <span 
                  className="flex items-center gap-1 cursor-pointer hover:text-foreground transition-colors"
                  onClick={() => setShowTravelersDialog(true)}
                  data-testid="manage-travelers"
                >
                  <Users className="h-4 w-4" />
                  {travelers.length > 0 ? `${travelers.length + 1} adventurers` : `${tripPlan.preferences.travelers} adventurers`}
                  <Edit className="h-3 w-3 ml-1" />
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {totalActivities} {t.plan.activities}
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {isCollabConnected && connectedTravelers.length > 0 && (
                <Badge variant="outline" className="text-blue-600 border-blue-600">
                  <Users className="h-3 w-3 mr-1" />
                  {connectedTravelers.length} {t.plan.online}
                </Badge>
              )}
              <Badge variant="outline" className="text-green-600 border-green-600">
                <Check className="h-3 w-3 mr-1" />
                {isCollabConnected ? t.plan.synced : t.plan.autoSaved}
              </Badge>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="button-share">
                    <Share2 className="h-4 w-4 mr-1" />
                    {t.plan.share}
                    <ChevronDown className="h-4 w-4 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={handleShareEmail} data-testid="share-email">
                    <Mail className="h-4 w-4 mr-2" />
                    {t.plan.shareViaEmail}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleShareText} data-testid="share-text">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    {t.plan.shareViaText}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleShareCopy} data-testid="share-copy">
                    <Copy className="h-4 w-4 mr-2" />
                    {t.plan.copyToClipboard}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button variant="outline" size="sm" onClick={handleDownload} data-testid="button-download">
                <Download className="h-4 w-4 mr-1" />
                {t.plan.download}
              </Button>
            </div>
          </div>
        </div>

        {/* Real-time Sync Notice */}
        {collaborationRoomId && (
          <div className={`flex items-start gap-3 rounded-lg border p-4 ${isCollabConnected ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950/50' : 'border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950/50'}`} data-testid="realtime-sync-notice">
            <Users className={`h-5 w-5 shrink-0 mt-0.5 ${isCollabConnected ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`} />
            <div className="flex-1">
              <p className={`text-sm font-medium ${isCollabConnected ? 'text-green-900 dark:text-green-100' : 'text-yellow-900 dark:text-yellow-100'}`}>
                {isCollabConnected ? t.plan.realtimeSyncTitle : t.plan.connectingCollab}
              </p>
              <p className={`text-sm ${isCollabConnected ? 'text-green-700 dark:text-green-300' : 'text-yellow-700 dark:text-yellow-300'}`}>
                {isCollabConnected ? t.plan.realtimeSyncDesc : t.plan.pleaseWaitConnect}
              </p>
              {connectedTravelers.length > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {t.plan.connectedTravelers} {connectedTravelers.map(tr => tr.name).join(", ")}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {t.plan.room} {collaborationRoomId}
              </p>
            </div>
          </div>
        )}

        {/* Weather Widget */}
        <div className="mb-6">
          {isLoadingWeather ? (
            <WeatherWidgetSkeleton />
          ) : weatherData.length > 0 ? (
            <WeatherWidget weather={weatherData} destination={tripPlan.preferences.destination} />
          ) : null}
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
                    <h3 className="font-medium">{formatLocalizedDate(day.date)}</h3>
                    <p className="text-sm text-muted-foreground">
                      {day.activities.length === 0 
                        ? t.plan.noActivities 
                        : `${day.activities.length} ${t.plan.activities}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {(day.title === "Arrival" || day.title === "Departure") && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditDate(day.title === "Arrival" ? "start" : "end");
                      }}
                      data-testid={`edit-date-${day.title.toLowerCase()}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(e) => e.stopPropagation()}
                        data-testid={`day-options-${day.day}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddDayBefore(day.day);
                        }}
                        data-testid={`add-day-before-${day.day}`}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        {t.plan.addDayBefore}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddDayAfter(day.day);
                        }}
                        data-testid={`add-day-after-${day.day}`}
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        {t.plan.addDayAfter}
                      </DropdownMenuItem>
                      {tripPlan.itinerary.length > 2 && (
                        <DropdownMenuItem
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteDay(day.day);
                          }}
                          className="text-destructive"
                          data-testid={`delete-day-${day.day}`}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          {t.plan.deleteDay}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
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
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 group cursor-pointer hover-elevate"
                          onClick={() => handleEditActivity(day.day, activity)}
                          data-testid={`activity-${activity.id}`}
                        >
                          <div className="flex flex-col items-center">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground mt-1">{formatTime12Hour(activity.time)}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium">{activity.title}</p>
                            <p className="text-sm text-muted-foreground">{activity.location}</p>
                            <p className="text-xs text-muted-foreground">{activity.duration}</p>
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => { e.stopPropagation(); handleEditActivity(day.day, activity); }}
                              data-testid={`edit-activity-${activity.id}`}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={(e) => { e.stopPropagation(); handleRemoveActivity(day.day, activity.id); }}
                              data-testid={`remove-activity-${activity.id}`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Empty State */}
                  {day.activities.length === 0 && (
                    <div className="text-center py-4 text-muted-foreground">
                      <p className="text-sm">{t.plan.noActivitiesYet}</p>
                    </div>
                  )}

                  {/* Add Activity Dropdown */}
                  <div className="pt-3 flex flex-wrap gap-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm" data-testid={`add-activity-day-${day.day}`}>
                          <Plus className="h-4 w-4 mr-1" />
                          {t.plan.addActivity}
                          <ChevronDown className="h-4 w-4 ml-1" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        {[
                          { label: t.plan.beach, type: "activity" },
                          { label: t.plan.food, type: "food" },
                          { label: t.plan.shopping, type: "activity" },
                          { label: t.plan.accommodation, type: "activity" },
                          { label: t.plan.attraction, type: "sightseeing" },
                          { label: t.plan.nightlife, type: "activity" },
                          { label: t.plan.adventure, type: "activity" },
                        ].map((item) => (
                          <DropdownMenuItem
                            key={item.label}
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
                            data-testid={`add-${item.label.toLowerCase()}-day-${day.day}`}
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            {item.label}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Must-See Attractions Search */}
                  <div className="pt-3 space-y-2">
                    <div className="flex gap-2 flex-wrap">
                      <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder={t.plan.searchAllPR + "..."}
                          className="pl-9"
                          value={daySearchQuery[day.day] || ""}
                          onChange={(e) => setDaySearchQuery({ ...daySearchQuery, [day.day]: e.target.value })}
                          data-testid={`search-attractions-day-${day.day}`}
                        />
                      </div>
                      <Select
                        value={daySearchFilter[day.day] || "all"}
                        onValueChange={(val) => setDaySearchFilter({ ...daySearchFilter, [day.day]: val })}
                      >
                        <SelectTrigger className="w-[140px]" data-testid={`filter-region-day-${day.day}`}>
                          <SelectValue placeholder={t.plan.filter} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">{t.plan.allRegions}</SelectItem>
                          {allRegions.map(region => (
                            <SelectItem key={region} value={region}>{region}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {(daySearchQuery[day.day]?.length > 0 || (daySearchFilter[day.day] && daySearchFilter[day.day] !== "all")) && (
                      <div className="border rounded-md max-h-48 overflow-y-auto">
                        {(() => {
                          const query = (daySearchQuery[day.day] || "").toLowerCase();
                          const regionFilter = daySearchFilter[day.day] || "all";
                          
                          const filtered = allAttractions
                            .filter(attr => {
                              const matchesQuery = !query || 
                                attr.name.toLowerCase().includes(query) ||
                                attr.town.toLowerCase().includes(query) ||
                                attr.type.toLowerCase().includes(query);
                              const town = puertoRicoTowns.find(t => t.name === attr.town);
                              const matchesRegion = regionFilter === "all" || town?.region === regionFilter;
                              return matchesQuery && matchesRegion;
                            })
                            .slice(0, 8);
                          
                          return filtered.length > 0 ? filtered.map((attr, idx) => (
                            <div
                              key={`${attr.name}-${day.day}-${idx}`}
                              className="flex items-center justify-between p-2 hover-elevate cursor-pointer border-b last:border-b-0"
                              onClick={() => {
                                const newActivity: SchemaActivity = {
                                  id: `attraction-${Date.now()}`,
                                  time: "10:00",
                                  title: attr.name,
                                  description: attr.description,
                                  location: attr.town,
                                  duration: "1-2 hours",
                                  type: attr.type === "food" ? "food" : attr.type === "historic" ? "sightseeing" : "activity",
                                };
                                const updatedItinerary = tripPlan.itinerary.map(d => {
                                  if (d.day === day.day) {
                                    return { ...d, activities: [...d.activities, newActivity].sort((a, b) => a.time.localeCompare(b.time)) };
                                  }
                                  return d;
                                });
                                setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
                                setDaySearchQuery({ ...daySearchQuery, [day.day]: "" });
                                toast({ title: t.plan.added, description: `${attr.name} ${t.plan.activityAddedDesc} ${day.day}` });
                              }}
                              data-testid={`attraction-result-${idx}`}
                            >
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <p className="text-sm font-medium truncate">{attr.name}</p>
                                  {attr.category === "restaurant" && (
                                    <Badge variant="secondary" className="text-xs shrink-0">Restaurant</Badge>
                                  )}
                                  {attr.category === "business" && (
                                    <Badge variant="outline" className="text-xs shrink-0">Business</Badge>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground truncate">{attr.town} - {attr.type}</p>
                              </div>
                              <Button size="sm" variant="ghost">
                                <Plus className="h-4 w-4" />
                              </Button>
                            </div>
                          )) : (
                            <div className="p-3 text-sm text-muted-foreground text-center">
                              No attractions found
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* Daily Notes */}
                  <div className="pt-3">
                    <Label className="text-xs text-muted-foreground mb-1 block">{t.plan.dayNotes}</Label>
                    <Textarea
                      placeholder={t.plan.addNotesForDay}
                      className="min-h-[60px] text-sm"
                      value={dayNotes[day.day] || ""}
                      onChange={(e) => setDayNotes({ ...dayNotes, [day.day]: e.target.value })}
                      data-testid={`day-notes-${day.day}`}
                    />
                  </div>

                  {/* Things to Do Snippet - based on towns in this day's activities */}
                  {(() => {
                    const townsInDay = Array.from(new Set(day.activities.map(a => a.location)));
                    if (townsInDay.length === 0) return null;
                    
                    const suggestions = townsInDay.flatMap(locationStr => {
                      // Extract town name - handle formats like "Guaynabo, Puerto Rico" or just "Guaynabo"
                      const townName = locationStr.split(",")[0].trim().toLowerCase();
                      const town = puertoRicoTowns.find(t => 
                        t.name.toLowerCase() === townName || 
                        locationStr.toLowerCase().includes(t.name.toLowerCase())
                      );
                      if (!town) return [];
                      const existingNames = day.activities.map(a => a.title.toLowerCase());
                      return town.attractions
                        .filter(attr => !existingNames.includes(attr.name.toLowerCase()))
                        .slice(0, 3)
                        .map(attr => ({ ...attr, town: town.name }));
                    });
                    
                    if (suggestions.length === 0) return null;
                    
                    return (
                      <div className="pt-4 border-t mt-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="h-4 w-4 text-amber-500" />
                          <Label className="text-xs font-medium">More things to do nearby</Label>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {suggestions.slice(0, 6).map((sugg, idx) => (
                            <Badge
                              key={`${sugg.name}-${idx}`}
                              variant="outline"
                              className="cursor-pointer hover-elevate text-xs"
                              onClick={() => {
                                const newActivity: SchemaActivity = {
                                  id: `suggestion-${Date.now()}-${idx}`,
                                  time: "12:00",
                                  title: sugg.name,
                                  description: sugg.description,
                                  location: sugg.town,
                                  duration: "1-2 hours",
                                  type: sugg.type === "food" ? "food" : sugg.type === "historic" ? "sightseeing" : "activity",
                                };
                                const updatedItinerary = tripPlan.itinerary.map(d => {
                                  if (d.day === day.day) {
                                    return { ...d, activities: [...d.activities, newActivity].sort((a, b) => a.time.localeCompare(b.time)) };
                                  }
                                  return d;
                                });
                                setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
                                toast({ title: t.plan.added, description: `${sugg.name} ${t.plan.activityAddedDesc} ${day.day}` });
                              }}
                              data-testid={`suggestion-${sugg.name.replace(/\s+/g, '-').toLowerCase()}`}
                            >
                              <Plus className="h-3 w-3 mr-1" />
                              {sugg.name}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </CardContent>
              )}
            </Card>
          ))}
          
          {/* Add Day Button */}
          <Button
            variant="outline"
            className="w-full mt-4"
            onClick={() => {
              const lastDay = tripPlan.itinerary[tripPlan.itinerary.length - 1];
              const newDayNumber = lastDay.day;
              const newDay: ItineraryDay = {
                day: newDayNumber,
                date: "",
                title: `Day ${newDayNumber}`,
                activities: [],
                dailyBudget: 0,
              };
              const newItinerary = [
                ...tripPlan.itinerary.slice(0, -1),
                newDay,
                tripPlan.itinerary[tripPlan.itinerary.length - 1],
              ];
              const updatedItinerary = recalculateDayDates(newItinerary, tripPlan.preferences.startDate);
              setTripPlan({ ...tripPlan, itinerary: updatedItinerary });
              setExpandedDays(prev => new Set([...Array.from(prev), newDayNumber]));
              toast({ title: t.plan.dayAdded, description: `${t.plan.day} ${newDayNumber} ${t.plan.dayAddedToTrip}` });
            }}
            data-testid="button-add-day"
          >
            <Plus className="h-4 w-4 mr-2" />
            {t.plan.addDay}
          </Button>

          {/* Complete Plan Section */}
          <Card className="mt-6 border-primary/20 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-medium">{t.plan.readyToFinalize}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t.plan.savePlanDesc}
                  </p>
                </div>
                <Button onClick={handleCompletePlan} data-testid="button-complete-plan">
                  <Check className="h-4 w-4 mr-2" />
                  {t.plan.completePlan}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Add Custom Activity Dialog */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t.plan.addActivityToDay} {selectedDay}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2 relative">
                <Label htmlFor="title">{t.plan.activityNameLabel} *</Label>
                <Input
                  id="title"
                  placeholder={t.plan.activityPlaceholder}
                  value={customActivity.title}
                  onChange={(e) => {
                    setCustomActivity({ ...customActivity, title: e.target.value });
                    setShowSuggestions(e.target.value.length > 0);
                  }}
                  onFocus={() => setShowSuggestions(customActivity.title.length > 0)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  autoComplete="off"
                  data-testid="input-activity-title"
                />
                {showSuggestions && customActivity.title.length > 0 && (
                  <div className="absolute z-50 w-full mt-1 bg-popover border rounded-md shadow-lg max-h-48 overflow-y-auto">
                    {allAttractions
                      .filter(attr => 
                        attr.name.toLowerCase().includes(customActivity.title.toLowerCase()) ||
                        attr.town.toLowerCase().includes(customActivity.title.toLowerCase())
                      )
                      .slice(0, 8)
                      .map((attr, idx) => (
                        <div
                          key={`${attr.name}-${idx}`}
                          className="px-3 py-2 cursor-pointer hover-elevate"
                          onMouseDown={() => {
                            setCustomActivity({
                              ...customActivity,
                              title: attr.name,
                              location: attr.town,
                              description: attr.description,
                            });
                            setShowSuggestions(false);
                          }}
                          data-testid={`suggestion-${idx}`}
                        >
                          <p className="font-medium text-sm">{attr.name}</p>
                          <p className="text-xs text-muted-foreground">{attr.town} - {attr.type}</p>
                        </div>
                      ))}
                    {allAttractions.filter(attr => 
                      attr.name.toLowerCase().includes(customActivity.title.toLowerCase()) ||
                      attr.town.toLowerCase().includes(customActivity.title.toLowerCase())
                    ).length === 0 && (
                      <div className="px-3 py-2 text-sm text-muted-foreground">
                        No matches found - you can still add custom activity
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder={t.plan.locationPlaceholder}
                  value={customActivity.location}
                  onChange={(e) => setCustomActivity({ ...customActivity, location: e.target.value })}
                  data-testid="input-activity-location"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="time">{t.plan.timeLabel}</Label>
                  <Input
                    id="time"
                    type="time"
                    value={customActivity.time}
                    onChange={(e) => setCustomActivity({ ...customActivity, time: e.target.value })}
                    data-testid="input-activity-time"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">{t.plan.durationLabel}</Label>
                  <Select 
                    value={customActivity.duration} 
                    onValueChange={(v) => setCustomActivity({ ...customActivity, duration: v })}
                  >
                    <SelectTrigger data-testid="select-activity-duration">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30 minutes">{t.plan.thirtyMin}</SelectItem>
                      <SelectItem value="1 hour">{t.plan.oneHour}</SelectItem>
                      <SelectItem value="1.5 hours">{t.plan.onePointFiveHours}</SelectItem>
                      <SelectItem value="2 hours">{t.plan.twoHours}</SelectItem>
                      <SelectItem value="3 hours">{t.plan.threeHours}</SelectItem>
                      <SelectItem value="Half day">{t.plan.halfDay}</SelectItem>
                      <SelectItem value="Full day">{t.plan.fullDay}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">{t.plan.categoryLabel}</Label>
                <Select 
                  value={customActivity.type} 
                  onValueChange={(v) => setCustomActivity({ ...customActivity, type: v as SchemaActivity["type"] })}
                >
                  <SelectTrigger data-testid="select-activity-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sightseeing">{t.plan.sightseeing}</SelectItem>
                    <SelectItem value="activity">{t.plan.activityType}</SelectItem>
                    <SelectItem value="food">{t.plan.foodDining}</SelectItem>
                    <SelectItem value="transport">{t.plan.transport}</SelectItem>
                    <SelectItem value="accommodation">{t.plan.accommodationType}</SelectItem>
                    <SelectItem value="shopping">{t.plan.shoppingType}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t.plan.notesOptional}</Label>
                <Textarea
                  id="description"
                  placeholder={t.plan.additionalNotes}
                  value={customActivity.description}
                  onChange={(e) => setCustomActivity({ ...customActivity, description: e.target.value })}
                  data-testid="input-activity-description"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>{t.plan.cancelBtn}</Button>
              <Button onClick={handleAddCustomActivity} disabled={!customActivity.title.trim()} data-testid="button-save-activity">
                {t.plan.addActivity}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Activity Dialog */}
        <Dialog open={showEditActivityDialog} onOpenChange={setShowEditActivityDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t.plan.edit} {t.plan.activityType}</DialogTitle>
            </DialogHeader>
            {editingActivity && (
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-title">{t.plan.activityNameLabel}</Label>
                  <Input
                    id="edit-title"
                    value={editingActivity.title}
                    onChange={(e) => setEditingActivity({ ...editingActivity, title: e.target.value })}
                    data-testid="input-edit-activity-title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-location">{t.plan.locationLabel}</Label>
                  <Input
                    id="edit-location"
                    value={editingActivity.location}
                    onChange={(e) => setEditingActivity({ ...editingActivity, location: e.target.value })}
                    data-testid="input-edit-activity-location"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-time">{t.plan.timeLabel}</Label>
                    <Input
                      id="edit-time"
                      type="time"
                      value={editingActivity.time}
                      onChange={(e) => setEditingActivity({ ...editingActivity, time: e.target.value })}
                      data-testid="input-edit-activity-time"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-duration">{t.plan.durationLabel}</Label>
                    <Select 
                      value={editingActivity.duration} 
                      onValueChange={(v) => setEditingActivity({ ...editingActivity, duration: v })}
                    >
                      <SelectTrigger data-testid="select-edit-activity-duration">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30 minutes">{t.plan.thirtyMin}</SelectItem>
                        <SelectItem value="1 hour">{t.plan.oneHour}</SelectItem>
                        <SelectItem value="1-2 hours">{t.plan.oneToTwoHours}</SelectItem>
                        <SelectItem value="2-3 hours">{t.plan.twoToThreeHours}</SelectItem>
                        <SelectItem value="Half day">{t.plan.halfDay}</SelectItem>
                        <SelectItem value="Full day">{t.plan.fullDay}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-description">{t.plan.descriptionLabel}</Label>
                  <Textarea
                    id="edit-description"
                    value={editingActivity.description}
                    onChange={(e) => setEditingActivity({ ...editingActivity, description: e.target.value })}
                    className="min-h-[80px]"
                    data-testid="input-edit-activity-description"
                  />
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowEditActivityDialog(false)}>
                {t.plan.cancelBtn}
              </Button>
              <Button onClick={handleSaveEditedActivity} data-testid="button-save-edited-activity">
                {t.plan.saveChanges}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Search Places Dialog */}
        <Dialog open={showSearchDialog} onOpenChange={setShowSearchDialog}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t.plan.searchPlacesToAdd}</DialogTitle>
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
              <DialogTitle>{t.plan.suggestedActivitiesFor} {selectedDay}</DialogTitle>
            </DialogHeader>
            <SuggestedActivities
              destination={tripPlan.preferences.destination}
              onAddActivity={handleAddSuggestedActivity}
              addedActivities={tripPlan.itinerary.flatMap(d => d.activities.map(a => a.title))}
            />
          </DialogContent>
        </Dialog>

        {/* Edit Date Dialog */}
        <Dialog open={showDateDialog} onOpenChange={setShowDateDialog}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>
                Edit {editingDateType === "start" ? "Start" : "End"} Date
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="edit-date">Select Date</Label>
              <Input
                id="edit-date"
                type="date"
                value={editingDate}
                onChange={(e) => setEditingDate(e.target.value)}
                className="mt-2"
                data-testid="input-edit-date"
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDateDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveDate} disabled={!editingDate} data-testid="button-save-date">
                Save Date
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Manage Travelers Dialog */}
        <Dialog open={showTravelersDialog} onOpenChange={setShowTravelersDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Manage Adventurers</DialogTitle>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <p className="text-sm text-muted-foreground">
                Add adventurers to collaborate on this trip. Everyone can edit the plan.
              </p>
              
              {/* Current travelers */}
              <div className="space-y-2">
                <div className="flex items-center gap-3 p-2 rounded-md bg-muted/50">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-medium">
                    {ownerName ? ownerName.charAt(0).toUpperCase() : "?"}
                  </div>
                  <div className="flex-1">
                    {isEditingOwnerName ? (
                      <div className="flex gap-2">
                        <Input
                          value={tempOwnerName}
                          onChange={(e) => setTempOwnerName(e.target.value)}
                          placeholder={t.plan.yourName}
                          className="h-8 text-sm"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              setOwnerName(tempOwnerName.trim());
                              setIsEditingOwnerName(false);
                            } else if (e.key === "Escape") {
                              setIsEditingOwnerName(false);
                            }
                          }}
                          autoFocus
                          data-testid="input-owner-name"
                        />
                        <Button
                          size="sm"
                          onClick={() => {
                            setOwnerName(tempOwnerName.trim());
                            setIsEditingOwnerName(false);
                          }}
                          data-testid="button-save-owner-name"
                        >
                          Save
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium">
                          {ownerName || "Add your name"} (Trip Owner)
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => {
                            setTempOwnerName(ownerName);
                            setIsEditingOwnerName(true);
                          }}
                          data-testid="button-edit-owner-name"
                        >
                          <Pencil className="h-3 w-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <Badge variant="outline" className="text-xs">Owner</Badge>
                </div>
                
                {travelers.map((traveler) => (
                  <div key={traveler.id} className="flex items-center gap-3 p-2 rounded-md bg-muted/50">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground text-sm font-medium">
                      {traveler.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{traveler.name}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">Editor</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveTraveler(traveler.id)}
                      data-testid={`remove-traveler-${traveler.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>

              {/* Add new traveler */}
              <div className="flex gap-2">
                <Input
                  placeholder={t.plan.enterTravelerNameEmail}
                  value={newTravelerName}
                  onChange={(e) => setNewTravelerName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddTraveler()}
                  data-testid="input-traveler-name"
                />
                <Button onClick={handleAddTraveler} disabled={!newTravelerName.trim()} data-testid="button-add-traveler">
                  <Plus className="h-4 w-4 mr-1" />
                  {t.plan.add}
                </Button>
              </div>

              {/* Share with travelers section */}
              <div className="pt-4 border-t space-y-3">
                <Label className="text-sm font-medium">{t.plan.shareTripWithTravelers}</Label>
                <p className="text-xs text-muted-foreground">
                  {t.plan.generateLinkDesc}
                </p>
                
                {!shareableLink ? (
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={generateShareableLink}
                    disabled={isGeneratingLink}
                    data-testid="button-generate-share-link"
                  >
                    {isGeneratingLink ? (
                      <>{t.plan.generatingLink}</>
                    ) : (
                      <>
                        <Share2 className="h-4 w-4 mr-2" />
                        {t.plan.generateShareableLink}
                      </>
                    )}
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground text-center py-2">
                      {t.plan.linkReadyShare}
                    </p>
                    <Button
                      variant="default"
                      className="w-full"
                      onClick={async () => {
                        const dest = tripPlan?.preferences.destination || "Puerto Rico";
                        const shareData = {
                          title: t.plan.shareTripTitle.replace("{destination}", dest),
                          text: t.plan.shareTripText.replace("{destination}", dest),
                          url: shareableLink,
                        };
                        
                        const copyToClipboard = async () => {
                          if (navigator.clipboard?.writeText) {
                            try {
                              await navigator.clipboard.writeText(shareableLink);
                              toast({ title: t.plan.linkCopied, description: t.plan.shareWithTravelers });
                            } catch {
                              toast({ title: t.plan.linkReady, description: `${t.plan.copyThisLink} ${shareableLink}` });
                            }
                          } else {
                            toast({ title: t.plan.linkReady, description: `${t.plan.copyThisLink} ${shareableLink}` });
                          }
                        };
                        
                        if (navigator.share && navigator.canShare?.(shareData)) {
                          try {
                            await navigator.share(shareData);
                            toast({ title: t.plan.sharedSuccessfully });
                          } catch (err: any) {
                            if (err.name !== "AbortError") {
                              await copyToClipboard();
                            }
                          }
                        } else {
                          await copyToClipboard();
                        }
                      }}
                      data-testid="button-share-link"
                    >
                      <Share2 className="h-4 w-4 mr-2" />
                      {t.plan.shareTripLink}
                    </Button>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          const dest = tripPlan?.preferences.destination || "Puerto Rico";
                          const subject = encodeURIComponent(t.plan.emailSubject.replace("{destination}", dest));
                          const travelerNames = travelers.length > 0 ? travelers.map(tr => tr.name).join(", ") : t.plan.friend;
                          const bodyText = t.plan.emailGreeting.replace("{names}", travelerNames) + "\n\n" + t.plan.emailBody.replace("{link}", shareableLink);
                          const body = encodeURIComponent(bodyText);
                          window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
                          toast({ title: t.plan.openingEmail, description: t.plan.sendLinkTravelers });
                        }}
                        data-testid="button-email-share-link"
                      >
                        <Mail className="h-4 w-4 mr-2" />
                        {t.plan.email}
                      </Button>
                      <Button
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          const dest = tripPlan?.preferences.destination || "Puerto Rico";
                          const message = encodeURIComponent(t.plan.checkOutTrip.replace("{destination}", dest) + " " + shareableLink);
                          window.open(`sms:?body=${message}`, "_blank");
                          toast({ title: t.plan.openingMessages, description: t.plan.sendLinkViaText });
                        }}
                        data-testid="button-text-share-link"
                      >
                        <MessageSquare className="h-4 w-4 mr-2" />
                        {t.plan.text}
                      </Button>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        setShareableLink("");
                        generateShareableLink();
                      }}
                      data-testid="button-regenerate-link"
                    >
                      {t.plan.generateNewLink}
                    </Button>
                  </div>
                )}
              </div>

              {/* Trip Notes */}
              <div className="space-y-2 pt-4 border-t">
                <Label htmlFor="trip-notes">{t.plan.tripNotesLabel}</Label>
                <p className="text-xs text-muted-foreground">
                  {t.plan.addNotesDesc}
                </p>
                <Textarea
                  id="trip-notes"
                  placeholder={t.plan.tripNotesPlaceholder}
                  value={tripNotes}
                  onChange={(e) => setTripNotes(e.target.value)}
                  className="min-h-[100px]"
                  data-testid="input-trip-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={() => setShowTravelersDialog(false)} data-testid="button-close-travelers">
                Done
              </Button>
            </DialogFooter>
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
