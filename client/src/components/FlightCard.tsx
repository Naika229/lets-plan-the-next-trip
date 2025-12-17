import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Plane, Clock, ArrowRight, ChevronDown, ChevronUp, Briefcase, ExternalLink } from "lucide-react";
import { type Flight } from "@shared/schema";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface FlightCardProps {
  flight: Flight;
  selected?: boolean;
  onSelect?: (flight: Flight) => void;
  showCompare?: boolean;
  compareSelected?: boolean;
  onCompareToggle?: (flight: Flight) => void;
}

export function FlightCard({
  flight,
  selected,
  onSelect,
  showCompare,
  compareSelected,
  onCompareToggle,
}: FlightCardProps) {
  const [expanded, setExpanded] = useState(false);

  const formatTime = (time: string) => {
    return new Date(time).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatPrice = (price: number, currency: string) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <Card
      className={cn(
        "transition-all",
        selected && "ring-2 ring-primary",
        onSelect && "cursor-pointer hover-elevate"
      )}
      onClick={() => onSelect?.(flight)}
      data-testid={`flight-card-${flight.id}`}
    >
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              {flight.airlineLogo ? (
                <img
                  src={flight.airlineLogo}
                  alt={flight.airline}
                  className="h-10 w-10 rounded-md object-contain"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-muted">
                  <Plane className="h-5 w-5 text-muted-foreground" />
                </div>
              )}
              <div>
                <p className="font-medium">{flight.airline}</p>
                <p className="text-sm text-muted-foreground">{flight.cabinClass}</p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-xl font-semibold text-primary">
                {formatPrice(flight.price, flight.currency)}
              </p>
              <p className="text-sm text-muted-foreground">per person</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="text-center">
              <p className="text-lg font-semibold">{formatTime(flight.departureTime)}</p>
              <p className="text-sm font-medium text-muted-foreground">{flight.departureAirport}</p>
            </div>

            <div className="flex flex-1 flex-col items-center gap-1">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>{flight.duration}</span>
              </div>
              <div className="flex w-full items-center gap-1">
                <div className="h-px flex-1 bg-border" />
                <Plane className="h-4 w-4 rotate-90 text-muted-foreground" />
                <div className="h-px flex-1 bg-border" />
              </div>
              <Badge variant={flight.stops === 0 ? "secondary" : "outline"} className="text-xs">
                {flight.stops === 0 ? "Direct" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
              </Badge>
            </div>

            <div className="text-center">
              <p className="text-lg font-semibold">{formatTime(flight.arrivalTime)}</p>
              <p className="text-sm font-medium text-muted-foreground">{flight.arrivalAirport}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border pt-4">
            <div className="flex items-center gap-4">
              {showCompare && (
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    id={`compare-${flight.id}`}
                    checked={compareSelected}
                    onCheckedChange={() => onCompareToggle?.(flight)}
                    data-testid={`checkbox-compare-${flight.id}`}
                  />
                  <label
                    htmlFor={`compare-${flight.id}`}
                    className="text-sm text-muted-foreground cursor-pointer"
                  >
                    Compare
                  </label>
                </div>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(!expanded);
                }}
                data-testid={`button-expand-${flight.id}`}
              >
                {expanded ? (
                  <>
                    <ChevronUp className="mr-1 h-4 w-4" />
                    Less details
                  </>
                ) : (
                  <>
                    <ChevronDown className="mr-1 h-4 w-4" />
                    More details
                  </>
                )}
              </Button>
            </div>

            {onSelect && (
              <Button
                variant={selected ? "secondary" : "default"}
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(flight);
                }}
                data-testid={`button-select-${flight.id}`}
              >
                {selected ? "Selected" : "Select Flight"}
              </Button>
            )}
          </div>

          {expanded && (
            <div className="mt-2 space-y-3 rounded-md bg-muted p-4 text-sm">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span>Baggage: 1 carry-on, 1 checked bag included</span>
              </div>
              <div className="flex items-center gap-2">
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <span>Flexible cancellation available for additional fee</span>
              </div>
              <div className="flex items-center gap-2">
                <Plane className="h-4 w-4 text-muted-foreground" />
                <span>Aircraft: Boeing 787 Dreamliner</span>
              </div>
              <div className="flex gap-2 pt-2 border-t border-border">
                <a
                  href={`https://www.google.com/travel/flights?q=flights%20from%20${encodeURIComponent(flight.departureAirport)}%20to%20${encodeURIComponent(flight.arrivalAirport)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`link-google-flights-${flight.id}`}
                >
                  <Button variant="outline" size="sm" className="gap-1">
                    <ExternalLink className="h-3 w-3" />
                    Google Flights
                  </Button>
                </a>
                <a
                  href={`https://www.skyscanner.com/transport/flights/${encodeURIComponent(flight.departureAirport)}/${encodeURIComponent(flight.arrivalAirport)}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  data-testid={`link-skyscanner-${flight.id}`}
                >
                  <Button variant="outline" size="sm" className="gap-1">
                    <ExternalLink className="h-3 w-3" />
                    Skyscanner
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function FlightCardSkeleton() {
  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-md bg-muted" />
              <div className="space-y-2">
                <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                <div className="h-3 w-16 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="space-y-2 text-right">
              <div className="ml-auto h-6 w-20 animate-pulse rounded bg-muted" />
              <div className="ml-auto h-3 w-16 animate-pulse rounded bg-muted" />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="space-y-2 text-center">
              <div className="h-5 w-16 animate-pulse rounded bg-muted" />
              <div className="h-3 w-10 animate-pulse rounded bg-muted" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="mx-auto h-3 w-16 animate-pulse rounded bg-muted" />
              <div className="h-px bg-muted" />
              <div className="mx-auto h-5 w-12 animate-pulse rounded bg-muted" />
            </div>
            <div className="space-y-2 text-center">
              <div className="h-5 w-16 animate-pulse rounded bg-muted" />
              <div className="h-3 w-10 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
