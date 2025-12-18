import { useState, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Search,
  MapPin,
  Plus,
  Waves,
  TreePine,
  Landmark,
  UtensilsCrossed,
  Mountain,
  Music,
  X,
} from "lucide-react";
import { puertoRicoTowns, type TownInfo } from "@/data/puertoRicoTowns";
import { useToast } from "@/hooks/use-toast";

interface SearchResult {
  id: string;
  name: string;
  town: string;
  type: "beach" | "nature" | "culture" | "historic" | "food" | "adventure";
  description: string;
  url?: string;
}

interface PlaceSearchProps {
  onAddPlace: (place: {
    title: string;
    description: string;
    location: string;
    time: string;
    duration: string;
    type: string;
    dayNumber: number;
  }) => void;
  availableDays: number[];
}

const typeIcons: Record<string, typeof Waves> = {
  beach: Waves,
  nature: TreePine,
  culture: Music,
  historic: Landmark,
  food: UtensilsCrossed,
  adventure: Mountain,
};

const typeColors: Record<string, string> = {
  beach: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  nature: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  culture: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  historic: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  food: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  adventure: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
};

const activityTypeMap: Record<string, string> = {
  beach: "activity",
  nature: "sightseeing",
  culture: "activity",
  historic: "sightseeing",
  food: "food",
  adventure: "activity",
};

export function PlaceSearch({ onAddPlace, availableDays }: PlaceSearchProps) {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlace, setSelectedPlace] = useState<SearchResult | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState("10:00 AM");

  const allPlaces = useMemo(() => {
    const places: SearchResult[] = [];
    puertoRicoTowns.forEach((town) => {
      town.attractions.forEach((attraction, index) => {
        places.push({
          id: `${town.name}-${index}`,
          name: attraction.name,
          town: town.name,
          type: attraction.type,
          description: attraction.description,
          url: attraction.url,
        });
      });
    });
    return places;
  }, []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return allPlaces
      .filter(
        (place) =>
          place.name.toLowerCase().includes(query) ||
          place.town.toLowerCase().includes(query) ||
          place.type.toLowerCase().includes(query) ||
          place.description.toLowerCase().includes(query)
      )
      .slice(0, 10);
  }, [searchQuery, allPlaces]);

  const handleSelectPlace = (place: SearchResult) => {
    setSelectedPlace(place);
    setSelectedDay(availableDays[0]?.toString() || "1");
    setAddDialogOpen(true);
  };

  const handleAddToItinerary = () => {
    if (!selectedPlace) return;
    
    const dayNum = parseInt(selectedDay);
    if (!dayNum || !availableDays.includes(dayNum)) {
      toast({
        title: "Please select a day",
        description: "Choose which day to add this place to your itinerary.",
        variant: "destructive",
      });
      return;
    }

    onAddPlace({
      title: selectedPlace.name,
      description: selectedPlace.description,
      location: selectedPlace.town,
      time: selectedTime,
      duration: "1-2 hours",
      type: activityTypeMap[selectedPlace.type] || "activity",
      dayNumber: dayNum,
    });

    toast({
      title: "Place added!",
      description: `${selectedPlace.name} has been added to Day ${dayNum}.`,
    });

    setAddDialogOpen(false);
    setSelectedPlace(null);
    setSearchQuery("");
  };

  return (
    <div className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search places to add (beaches, attractions, restaurants...)"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 pr-10"
          data-testid="input-place-search"
        />
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
            onClick={() => setSearchQuery("")}
            data-testid="button-clear-search"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {searchResults.length > 0 && (
        <Card className="absolute z-50 w-full mt-1 shadow-lg">
          <ScrollArea className="max-h-80">
            <CardContent className="p-2">
              {searchResults.map((place) => {
                const Icon = typeIcons[place.type] || MapPin;
                return (
                  <button
                    key={place.id}
                    className="w-full text-left p-3 rounded-md hover-elevate flex items-start gap-3 transition-colors"
                    onClick={() => handleSelectPlace(place)}
                    data-testid={`search-result-${place.id}`}
                  >
                    <div className={`p-2 rounded-md ${typeColors[place.type]}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{place.name}</span>
                        <Badge variant="outline" className="text-xs">
                          {place.type}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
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
                  </button>
                );
              })}
            </CardContent>
          </ScrollArea>
        </Card>
      )}

      {searchQuery && searchResults.length === 0 && (
        <Card className="absolute z-50 w-full mt-1">
          <CardContent className="p-4 text-center text-sm text-muted-foreground">
            No places found for "{searchQuery}"
          </CardContent>
        </Card>
      )}

      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-primary" />
              Add to Itinerary
            </DialogTitle>
          </DialogHeader>

          {selectedPlace && (
            <div className="space-y-4 py-4">
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold">{selectedPlace.name}</span>
                  <Badge variant="outline" className="text-xs">
                    {selectedPlace.type}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {selectedPlace.town}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedPlace.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="add-day">Add to Day</Label>
                  <Select value={selectedDay} onValueChange={setSelectedDay}>
                    <SelectTrigger id="add-day" data-testid="select-add-day">
                      <SelectValue placeholder="Select day" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDays.map((day) => (
                        <SelectItem key={day} value={day.toString()}>
                          Day {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="add-time">Time</Label>
                  <Select value={selectedTime} onValueChange={setSelectedTime}>
                    <SelectTrigger id="add-time" data-testid="select-add-time">
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        "8:00 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
                        "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
                        "6:00 PM", "7:00 PM", "8:00 PM"
                      ].map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={() => setAddDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddToItinerary} data-testid="button-confirm-add">
              <Plus className="mr-2 h-4 w-4" />
              Add to Day {selectedDay}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
