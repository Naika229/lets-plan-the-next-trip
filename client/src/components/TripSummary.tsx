import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Calendar,
  Users,
  MapPin,
  Shield,
  AlertTriangle,
  Download,
  Share2,
  Phone,
  Stethoscope,
  Info,
  CheckCircle,
  Mail,
  MessageCircle,
  Edit,
  Plus,
  Minus,
  X,
  UserPlus,
  Trash2,
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { type TripPlan, type SafetyInfo } from "@shared/schema";
import { cn } from "@/lib/utils";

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

const riskColors: Record<string, string> = {
  low: "text-green-600 bg-green-100 dark:text-green-400 dark:bg-green-900/30",
  moderate: "text-yellow-600 bg-yellow-100 dark:text-yellow-400 dark:bg-yellow-900/30",
  high: "text-red-600 bg-red-100 dark:text-red-400 dark:bg-red-900/30",
};

function SafetySection({ safety }: { safety: SafetyInfo }) {
  const riskLabels: Record<string, string> = {
    low: "Low Risk",
    moderate: "Moderate Risk",
    high: "High Risk",
  };

  return (
    <div className="space-y-4" data-testid="safety-section">
      <div className="flex items-center gap-3">
        <div className={cn("flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium", riskColors[safety.overallRisk])}>
          <Shield className="h-4 w-4" />
          {riskLabels[safety.overallRisk]}
        </div>
      </div>

      {safety.travelAdvisories.length > 0 && (
        <Alert variant={safety.overallRisk === "high" ? "destructive" : "default"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Travel Advisories</AlertTitle>
          <AlertDescription>
            <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
              {safety.travelAdvisories.map((advisory, i) => (
                <li key={i}>{advisory}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <h4 className="flex items-center gap-2 text-sm font-medium">
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
            Health Advice
          </h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {safety.healthAdvice.map((advice, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-green-500" />
                {advice}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-2">
          <h4 className="flex items-center gap-2 text-sm font-medium">
            <Info className="h-4 w-4 text-muted-foreground" />
            Local Customs
          </h4>
          <ul className="space-y-1 text-sm text-muted-foreground">
            {safety.localCustoms.map((custom, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
                {custom}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="rounded-lg bg-muted p-4">
        <h4 className="flex items-center gap-2 text-sm font-medium mb-3">
          <Phone className="h-4 w-4" />
          Emergency Numbers
        </h4>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Police</p>
            <p className="font-semibold">{safety.emergencyNumbers.police}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Ambulance</p>
            <p className="font-semibold">{safety.emergencyNumbers.ambulance}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Fire</p>
            <p className="font-semibold">{safety.emergencyNumbers.fire}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h4 className="flex items-center gap-2 text-sm font-medium mb-2">
          <MapPin className="h-4 w-4 text-muted-foreground" />
          Visa Requirements
        </h4>
        <p className="text-sm text-muted-foreground">{safety.visaRequirements}</p>
      </div>
    </div>
  );
}

export function TripSummary({ tripPlan, travelers = [], onDownloadPDF, onShare, onEmailShare, onSmsShare, onUpdateTravelers }: TripSummaryProps) {
  const { preferences, itinerary, safety } = tripPlan;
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
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" data-testid="button-share">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {onShare && (
                    <DropdownMenuItem onClick={onShare} data-testid="button-share-copy">
                      <Share2 className="mr-2 h-4 w-4" />
                      Copy to Clipboard
                    </DropdownMenuItem>
                  )}
                  {onEmailShare && (
                    <DropdownMenuItem onClick={onEmailShare} data-testid="button-share-email">
                      <Mail className="mr-2 h-4 w-4" />
                      Share via Email
                    </DropdownMenuItem>
                  )}
                  {onSmsShare && (
                    <DropdownMenuItem onClick={onSmsShare} data-testid="button-share-sms">
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Share via Text
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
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
                  Travelers
                  <Edit className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </p>
                {travelers.length > 0 ? (
                  <div>
                    <p className="text-lg font-semibold">{travelers.length} {travelers.length === 1 ? "person" : "people"}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {travelers.map(t => t.name).join(", ")}
                    </p>
                  </div>
                ) : (
                  <p className="text-lg font-semibold">{preferences.travelers} {preferences.travelers === 1 ? "person" : "people"}</p>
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

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="h-5 w-5 text-primary" />
            Safety & Travel Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <SafetySection safety={safety} />
        </CardContent>
      </Card>

      <Dialog open={showTravelersDialog} onOpenChange={setShowTravelersDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Manage Travelers
            </DialogTitle>
            <DialogDescription>
              Add, edit, or remove travelers from your trip.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter traveler name"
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
                No travelers added yet. Add names above.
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
