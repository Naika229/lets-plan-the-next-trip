import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, MapPin, Wifi, Car, Coffee, Dumbbell, Waves, Home, Building2, ExternalLink } from "lucide-react";
import { type Hotel } from "@shared/schema";
import { cn } from "@/lib/utils";

interface HotelCardProps {
  hotel: Hotel;
  selected?: boolean;
  onSelect?: (hotel: Hotel) => void;
}

const amenityIcons: Record<string, typeof Wifi> = {
  "wifi": Wifi,
  "parking": Car,
  "breakfast": Coffee,
  "gym": Dumbbell,
  "pool": Waves,
  "kitchen": Coffee,
  "washer": Car,
  "beach access": Waves,
  "ac": Wifi,
  "patio": Home,
  "bbq grill": Coffee,
  "ocean view": Waves,
};

export function HotelCard({ hotel, selected, onSelect }: HotelCardProps) {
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
        "overflow-hidden transition-all",
        selected && "ring-2 ring-primary",
        onSelect && "cursor-pointer hover-elevate"
      )}
      onClick={() => onSelect?.(hotel)}
      data-testid={`hotel-card-${hotel.id}`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <img
          src={hotel.image}
          alt={hotel.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "h-4 w-4",
                  i < Math.floor(hotel.rating)
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-white/40"
                )}
              />
            ))}
            <span className="ml-1 text-sm font-medium text-white">
              {hotel.rating.toFixed(1)}
            </span>
            <span className="text-sm text-white/70">
              ({hotel.reviewCount} reviews)
            </span>
          </div>
        </div>
      </div>

      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold leading-tight">{hotel.name}</h3>
            <div className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              <span>{hotel.distanceFromCenter} from center</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1">
            {hotel.amenities.slice(0, 4).map((amenity) => {
              const Icon = amenityIcons[amenity.toLowerCase()] || Wifi;
              return (
                <Badge key={amenity} variant="outline" className="gap-1 text-xs">
                  <Icon className="h-3 w-3" />
                  {amenity}
                </Badge>
              );
            })}
            {hotel.amenities.length > 4 && (
              <Badge variant="outline" className="text-xs">
                +{hotel.amenities.length - 4} more
              </Badge>
            )}
          </div>

          <div className="flex items-end justify-between gap-2 pt-2 border-t border-border">
            <div>
              <p className="text-xl font-semibold text-primary">
                {formatPrice(hotel.pricePerNight, hotel.currency)}
              </p>
              <p className="text-xs text-muted-foreground">per night</p>
            </div>
            {onSelect && (
              <Button
                variant={selected ? "secondary" : "default"}
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(hotel);
                }}
                data-testid={`button-select-hotel-${hotel.id}`}
              >
                {selected ? "Selected" : "Select"}
              </Button>
            )}
          </div>

          <div className="flex gap-2 pt-2">
            {hotel.type === "vacation_rental" ? (
              <a
                href={`https://www.airbnb.com/s/${encodeURIComponent(hotel.address)}/homes`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="flex-1"
                data-testid={`link-airbnb-${hotel.id}`}
              >
                <Button variant="outline" size="sm" className="w-full gap-1">
                  <ExternalLink className="h-3 w-3" />
                  View on Airbnb
                </Button>
              </a>
            ) : (
              <>
                <a
                  href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotel.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1"
                  data-testid={`link-booking-${hotel.id}`}
                >
                  <Button variant="outline" size="sm" className="w-full gap-1">
                    <ExternalLink className="h-3 w-3" />
                    Booking.com
                  </Button>
                </a>
                <a
                  href={`https://www.hotels.com/search.do?q-destination=${encodeURIComponent(hotel.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1"
                  data-testid={`link-hotels-${hotel.id}`}
                >
                  <Button variant="outline" size="sm" className="w-full gap-1">
                    <ExternalLink className="h-3 w-3" />
                    Hotels.com
                  </Button>
                </a>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function HotelCardSkeleton() {
  return (
    <Card className="overflow-hidden">
      <div className="aspect-[4/3] w-full animate-pulse bg-muted" />
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="space-y-2">
            <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          </div>
          <div className="flex gap-1">
            <div className="h-6 w-16 animate-pulse rounded bg-muted" />
            <div className="h-6 w-16 animate-pulse rounded bg-muted" />
            <div className="h-6 w-16 animate-pulse rounded bg-muted" />
          </div>
          <div className="flex items-end justify-between pt-2 border-t border-border">
            <div className="space-y-1">
              <div className="h-6 w-20 animate-pulse rounded bg-muted" />
              <div className="h-3 w-14 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-8 w-16 animate-pulse rounded bg-muted" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
