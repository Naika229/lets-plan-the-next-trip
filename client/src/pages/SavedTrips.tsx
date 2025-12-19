import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  MapPin, 
  Search, 
  Trash2, 
  ChevronRight,
  Clock,
  Users
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

const SAVED_TRIPS_KEY = "tripplanner_saved_trips";
const TRIP_STORAGE_KEY = "tripplanner_current_trip";

interface SavedTrip {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  days: number;
  activities: number;
  tripPlan: any;
  travelers: any[];
  tripNotes: string;
  dayNotes: { [key: number]: string };
  savedAt: number;
}

export function SavedTrips() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedTrips, setSavedTrips] = useState<SavedTrip[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [tripToDelete, setTripToDelete] = useState<string | null>(null);

  useEffect(() => {
    const trips = JSON.parse(localStorage.getItem(SAVED_TRIPS_KEY) || "[]");
    setSavedTrips(trips);
  }, []);

  const filteredTrips = savedTrips.filter(trip =>
    trip.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
    trip.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenTrip = (trip: SavedTrip) => {
    // Normalize day numbers to ensure proper sequencing
    const normalizedPlan = { ...trip.tripPlan };
    if (normalizedPlan.itinerary && Array.isArray(normalizedPlan.itinerary)) {
      normalizedPlan.itinerary = normalizedPlan.itinerary.map((day: any, idx: number) => ({
        ...day,
        day: idx + 1
      }));
    }
    
    // Also normalize dayNotes keys to match new day numbers
    const normalizedDayNotes: { [key: number]: string } = {};
    const oldDayNotes = trip.dayNotes || {};
    Object.keys(oldDayNotes).forEach((key, idx) => {
      normalizedDayNotes[idx + 1] = oldDayNotes[parseInt(key)];
    });
    
    localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify({
      tripPlan: normalizedPlan,
      travelers: trip.travelers || [],
      notes: trip.tripNotes || "",
      dayNotes: normalizedDayNotes,
      savedAt: Date.now(),
    }));
    navigate("/plan");
    toast({ title: "Trip loaded!", description: `${trip.destination} is ready to edit` });
  };

  const handleDeleteTrip = () => {
    if (!tripToDelete) return;
    
    const updatedTrips = savedTrips.filter(t => t.id !== tripToDelete);
    localStorage.setItem(SAVED_TRIPS_KEY, JSON.stringify(updatedTrips));
    setSavedTrips(updatedTrips);
    setShowDeleteDialog(false);
    setTripToDelete(null);
    toast({ title: "Trip deleted" });
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getTimeAgo = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days === 0) return "Today";
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return `${Math.floor(days / 30)} months ago`;
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-2">My Saved Trips</h1>
        <p className="text-muted-foreground">
          Access your last 10 saved itineraries. Click to continue planning.
        </p>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search your trips..."
          className="pl-9"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-testid="input-search-trips"
        />
      </div>

      {/* Trips List */}
      {filteredTrips.length > 0 ? (
        <div className="space-y-4">
          {filteredTrips.map((trip) => (
            <Card 
              key={trip.id} 
              className="hover-elevate cursor-pointer"
              onClick={() => handleOpenTrip(trip)}
              data-testid={`saved-trip-${trip.id}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium truncate">{trip.destination}</h3>
                      <Badge variant="outline" className="text-xs shrink-0">
                        {getTimeAgo(trip.savedAt)}
                      </Badge>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {trip.days} days
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {trip.activities} activities
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTripToDelete(trip.id);
                        setShowDeleteDialog(true);
                      }}
                      data-testid={`delete-trip-${trip.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            {searchQuery ? (
              <>
                <p className="text-muted-foreground mb-2">No trips matching "{searchQuery}"</p>
                <Button variant="outline" onClick={() => setSearchQuery("")}>
                  Clear Search
                </Button>
              </>
            ) : (
              <>
                <p className="text-muted-foreground mb-4">
                  You haven't saved any trips yet. Start planning your Puerto Rico adventure!
                </p>
                <Button onClick={() => navigate("/plan?new=true")} data-testid="button-start-planning">
                  Start Planning
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Trip?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground py-4">
            This will permanently delete this saved trip. This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteTrip} data-testid="button-confirm-delete">
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
