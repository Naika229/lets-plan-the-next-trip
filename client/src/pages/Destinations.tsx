import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Star, ArrowRight, Thermometer } from "lucide-react";
import { popularDestinations } from "@shared/schema";
import { useState } from "react";

const destinationsWithDetails = [
  {
    ...popularDestinations[0],
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
    description: "The City of Light, famous for the Eiffel Tower, art, and cuisine.",
    avgTemp: "15°C",
    bestTime: "Apr - Jun",
    rating: 4.8,
  },
  {
    ...popularDestinations[1],
    image: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
    description: "A blend of ancient traditions and cutting-edge technology.",
    avgTemp: "16°C",
    bestTime: "Mar - May",
    rating: 4.9,
  },
  {
    ...popularDestinations[2],
    image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=80",
    description: "The city that never sleeps, iconic skyline and diverse culture.",
    avgTemp: "13°C",
    bestTime: "Sep - Nov",
    rating: 4.7,
  },
  {
    ...popularDestinations[3],
    image: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80",
    description: "Historic landmarks, world-class museums, and royal heritage.",
    avgTemp: "12°C",
    bestTime: "May - Sep",
    rating: 4.8,
  },
  {
    ...popularDestinations[4],
    image: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=80",
    description: "Ancient history, stunning architecture, and incredible food.",
    avgTemp: "17°C",
    bestTime: "Apr - Jun",
    rating: 4.9,
  },
  {
    ...popularDestinations[5],
    image: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&q=80",
    description: "Beautiful beaches, vibrant nightlife, and Gaudi's masterpieces.",
    avgTemp: "18°C",
    bestTime: "May - Jun",
    rating: 4.7,
  },
  {
    ...popularDestinations[6],
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80",
    description: "Futuristic skyline, luxury shopping, and desert adventures.",
    avgTemp: "28°C",
    bestTime: "Nov - Mar",
    rating: 4.6,
  },
  {
    ...popularDestinations[7],
    image: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&q=80",
    description: "Iconic Opera House, beautiful harbors, and stunning beaches.",
    avgTemp: "18°C",
    bestTime: "Sep - Nov",
    rating: 4.8,
  },
  {
    ...popularDestinations[8],
    image: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&q=80",
    description: "Tropical paradise with temples, rice terraces, and beaches.",
    avgTemp: "27°C",
    bestTime: "Apr - Oct",
    rating: 4.9,
  },
  {
    ...popularDestinations[9],
    image: "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?w=800&q=80",
    description: "Canals, museums, cycling culture, and vibrant nightlife.",
    avgTemp: "11°C",
    bestTime: "Apr - Sep",
    rating: 4.7,
  },
  {
    ...popularDestinations[10],
    image: "https://images.unsplash.com/photo-1563492065599-3520f775eeed?w=800&q=80",
    description: "Temples, street food, nightlife, and rich cultural heritage.",
    avgTemp: "29°C",
    bestTime: "Nov - Feb",
    rating: 4.6,
  },
  {
    ...popularDestinations[11],
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80",
    description: "Clean, modern city-state with amazing food and gardens.",
    avgTemp: "28°C",
    bestTime: "Feb - Apr",
    rating: 4.8,
  },
];

export function Destinations() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredDestinations = destinationsWithDetails.filter(
    (dest) =>
      dest.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:py-16">
      <div className="mb-8 text-center">
        <Badge variant="outline" className="mb-4">
          <MapPin className="mr-1 h-3 w-3" />
          Popular Destinations
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Explore Amazing Places
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Discover our curated collection of the world's most popular travel destinations.
        </p>
      </div>

      <div className="mx-auto mb-8 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search destinations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-destinations"
          />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredDestinations.map((destination) => (
          <Link key={destination.code} href={`/plan?destination=${encodeURIComponent(destination.city)}`}>
            <Card 
              className="group cursor-pointer overflow-hidden transition-all hover-elevate"
              data-testid={`destination-card-${destination.code}`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={destination.image}
                  alt={destination.city}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="flex items-center gap-1 text-white">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">{destination.rating}</span>
                  </div>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div>
                    <h3 className="font-semibold">{destination.city}</h3>
                    <p className="text-sm text-muted-foreground">{destination.country}</p>
                  </div>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {destination.description}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Thermometer className="h-3 w-3" />
                      {destination.avgTemp}
                    </div>
                    <div>Best: {destination.bestTime}</div>
                  </div>
                  <Button variant="ghost" size="sm" className="w-full mt-2 group-hover:bg-primary group-hover:text-primary-foreground">
                    Plan Trip
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {filteredDestinations.length === 0 && (
        <div className="py-12 text-center">
          <MapPin className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-medium">No destinations found</h3>
          <p className="mt-2 text-muted-foreground">
            Try a different search term or browse all destinations.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setSearchQuery("")}>
            Clear Search
          </Button>
        </div>
      )}
    </div>
  );
}
