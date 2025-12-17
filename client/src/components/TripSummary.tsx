import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Plane,
  Hotel,
  Calendar,
  DollarSign,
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
} from "lucide-react";
import { type TripPlan, type SafetyInfo } from "@shared/schema";
import { cn } from "@/lib/utils";

interface TripSummaryProps {
  tripPlan: TripPlan;
  onDownloadPDF?: () => void;
  onShare?: () => void;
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

export function TripSummary({ tripPlan, onDownloadPDF, onShare }: TripSummaryProps) {
  const { preferences, flights, hotels, itinerary, safety, totalEstimatedCost, currency } = tripPlan;

  const formatPrice = (price: number, curr: string = currency?.code || "USD") => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: curr,
      minimumFractionDigits: 0,
    }).format(price);
  };

  const tripDuration = itinerary.length;
  const selectedFlight = flights[0];
  const selectedHotel = hotels[0];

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
                  Download PDF
                </Button>
              )}
              {onShare && (
                <Button variant="outline" size="sm" onClick={onShare} data-testid="button-share">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <Calendar className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Duration</p>
                <p className="text-lg font-semibold">{tripDuration} days</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Travelers</p>
                <p className="text-lg font-semibold">{preferences.travelers} {preferences.travelers === 1 ? "person" : "people"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <MapPin className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">From</p>
                <p className="text-lg font-semibold truncate">{preferences.departureCity.split(",")[0]}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg bg-muted p-4">
              <DollarSign className="h-8 w-8 text-primary" />
              <div>
                <p className="text-sm text-muted-foreground">Est. Total</p>
                <p className="text-lg font-semibold text-primary">{formatPrice(totalEstimatedCost)}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {selectedFlight && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Plane className="h-5 w-5 text-primary" />
                Suggested Flight
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{selectedFlight.airline}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedFlight.departureAirport} → {selectedFlight.arrivalAirport}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedFlight.duration} • {selectedFlight.stops === 0 ? "Direct" : `${selectedFlight.stops} stop(s)`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-semibold text-primary">
                    {formatPrice(selectedFlight.price, selectedFlight.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">per person</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedHotel && (
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Hotel className="h-5 w-5 text-primary" />
                Suggested Hotel
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">{selectedHotel.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedHotel.rating} stars • {selectedHotel.distanceFromCenter} from center
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {selectedHotel.amenities.slice(0, 3).join(", ")}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-semibold text-primary">
                    {formatPrice(selectedHotel.pricePerNight, selectedHotel.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">per night</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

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

      <Card className="speakable-content trip-summary">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Estimated Cost Breakdown (USD)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Flights ({preferences.travelers} travelers)</span>
              <span>{formatPrice((selectedFlight?.price || 0) * preferences.travelers)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Accommodation ({tripDuration} nights)</span>
              <span>{formatPrice((selectedHotel?.pricePerNight || 0) * tripDuration)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Activities & Experiences</span>
              <span>{formatPrice(itinerary.reduce((sum, day) => sum + day.dailyBudget, 0) * 0.6)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Food & Dining</span>
              <span>{formatPrice(itinerary.reduce((sum, day) => sum + day.dailyBudget, 0) * 0.4)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between font-semibold">
              <span>Estimated Total</span>
              <span className="text-lg text-primary">{formatPrice(totalEstimatedCost)}</span>
            </div>
          </div>
        </CardContent>
      </Card>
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
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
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
