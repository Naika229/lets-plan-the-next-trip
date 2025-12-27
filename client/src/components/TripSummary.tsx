import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar,
  Users,
  MapPin,
  Download,
  Share2,
  Mail,
  MessageCircle,
  Edit,
  UserPlus,
  Trash2,
} from "lucide-react";
import { AccessibleDropdown, type DropdownItem } from "@/components/ui/accessible-dropdown";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type TripPlan } from "@shared/schema";

interface Traveler {
  id: string;
  name: string;
}

interface TripSummaryProps {
  tripPlan: TripPlan;
  travelers?: Traveler[];
  onDownloadPDF?: () => void;
  onShare?: () => void;
  onEmailShare?: () => void;
  onSmsShare?: () => void;
  onUpdateTravelers?: (travelers: Traveler[]) => void;
}

function ShareDropdown({ 
  onShare, 
  onEmailShare, 
  onSmsShare 
}: { 
  onShare?: () => void; 
  onEmailShare?: () => void; 
  onSmsShare?: () => void;
}) {
  const items: DropdownItem[] = useMemo(() => {
    const result: DropdownItem[] = [];
    if (onShare) {
      result.push({ 
        id: "copy", 
        label: "Copy to Clipboard", 
        icon: <Share2 className="h-4 w-4" />, 
        onClick: onShare 
      });
    }
    if (onEmailShare) {
      result.push({ 
        id: "email", 
        label: "Share via Email", 
        icon: <Mail className="h-4 w-4" />, 
        onClick: onEmailShare 
      });
    }
    if (onSmsShare) {
      result.push({ 
        id: "sms", 
        label: "Share via Text", 
        icon: <MessageCircle className="h-4 w-4" />, 
        onClick: onSmsShare 
      });
    }
    return result;
  }, [onShare, onEmailShare, onSmsShare]);

  return (
    <AccessibleDropdown
      trigger={
        <span className="flex items-center gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </span>
      }
      items={items}
      align="end"
      data-testid="share-dropdown"
      triggerClassName="px-3 py-1.5 text-sm"
    />
  );
}

export function TripSummary({ tripPlan, travelers = [], onDownloadPDF, onShare, onEmailShare, onSmsShare, onUpdateTravelers }: TripSummaryProps) {
  const { preferences, itinerary } = tripPlan;
  const [showTravelersDialog, setShowTravelersDialog] = useState(false);
  const [editableTravelers, setEditableTravelers] = useState<Traveler[]>(travelers);
  const [newTravelerName, setNewTravelerName] = useState("");

  const tripDuration = itinerary.length;

  const handleOpenTravelersDialog = () => {
    setEditableTravelers(travelers.length > 0 ? travelers : []);
    setNewTravelerName("");
    setShowTravelersDialog(true);
  };

  const handleAddTraveler = () => {
    if (newTravelerName.trim()) {
      const newTraveler: Traveler = {
        id: `traveler-${Date.now()}`,
        name: newTravelerName.trim(),
      };
      setEditableTravelers([...editableTravelers, newTraveler]);
      setNewTravelerName("");
    }
  };

  const handleRemoveTraveler = (id: string) => {
    setEditableTravelers(editableTravelers.filter(t => t.id !== id));
  };

  const handleEditTravelerName = (id: string, name: string) => {
    setEditableTravelers(editableTravelers.map(t => 
      t.id === id ? { ...t, name } : t
    ));
  };

  const handleSaveTravelers = () => {
    onUpdateTravelers?.(editableTravelers);
    setShowTravelersDialog(false);
  };

  const displayTravelerCount = travelers.length > 0 ? travelers.length : preferences.travelers;

  return (
    <div className="space-y-6" data-testid="trip-summary">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <CardTitle className="font-serif text-2xl">
                Your Trip to {preferences.destination}
              </CardTitle>
              <p className="mt-1 text-muted-foreground">
                {preferences.startDate} to {preferences.endDate}
              </p>
            </div>
            <div className="flex gap-2">
              {onDownloadPDF && (
                <Button variant="outline" size="sm" onClick={onDownloadPDF} data-testid="button-download-pdf">
                  <Download className="mr-2 h-4 w-4" />
                  Download
                </Button>
              )}
              <ShareDropdown 
                onShare={onShare} 
                onEmailShare={onEmailShare} 
                onSmsShare={onSmsShare} 
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <Calendar className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-semibold">{tripDuration} days</p>
              </div>
            </div>
            <div 
              className="flex items-center gap-3 rounded-lg bg-muted p-4 group cursor-pointer hover-elevate"
              onClick={handleOpenTravelersDialog}
              data-testid="travelers-card"
            >
              <Users className="h-8 w-8 text-primary" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  Adventurers
                  <Edit className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                {travelers.length > 0 ? (
                  <div>
                    <p className="text-lg font-semibold">{travelers.length} {travelers.length === 1 ? "adventurer" : "adventurers"}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {travelers.map(t => t.name).join(", ")}
                    </p>
                  </div>
                ) : (
                  <p className="text-lg font-semibold">{preferences.travelers} {preferences.travelers === 1 ? "adventurer" : "adventurers"}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <MapPin className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">From</p>
                <p className="text-lg font-semibold truncate">{preferences.departureCity.split(",")[0]}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={showTravelersDialog} onOpenChange={setShowTravelersDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Manage Adventurers
            </DialogTitle>
            <DialogDescription>
              Add, edit, or remove adventurers from your trip.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter adventurer name"
                value={newTravelerName}
                onChange={(e) => setNewTravelerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTraveler()}
                data-testid="input-new-traveler"
              />
              <Button onClick={handleAddTraveler} size="icon" data-testid="button-add-traveler">
                <UserPlus className="h-4 w-4" />
              </Button>
            </div>

            {editableTravelers.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No adventurers added yet. Add names above.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {editableTravelers.map((traveler, index) => (
                  <div 
                    key={traveler.id} 
                    className="flex items-center gap-2 p-2 rounded-lg bg-muted"
                    data-testid={`traveler-row-${index}`}
                  >
                    <span className="text-sm text-muted-foreground w-6">{index + 1}.</span>
                    <Input
                      value={traveler.name}
                      onChange={(e) => handleEditTravelerName(traveler.id, e.target.value)}
                      className="flex-1"
                      data-testid={`input-traveler-${index}`}
                    />
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => handleRemoveTraveler(traveler.id)}
                      data-testid={`button-remove-traveler-${index}`}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowTravelersDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveTravelers} data-testid="button-save-travelers">
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </div>
  );
}

export function TripSummarySkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="h-8 w-64 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-4 w-40 animate-pulse rounded bg-muted" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 rounded-lg bg-muted p-4">
                <div className="h-8 w-8 animate-pulse rounded bg-muted-foreground/20" />
                <div className="space-y-2">
                  <div className="h-3 w-16 animate-pulse rounded bg-muted-foreground/20" />
                  <div className="h-5 w-20 animate-pulse rounded bg-muted-foreground/20" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
