import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, Lightbulb, Utensils, Camera, X, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DestinationStatsProps {
  city: string;
  country: string;
  onClose: () => void;
}

const destinationData: Record<string, {
  population: string;
  languages: string[];
  crimeLevel: "low" | "moderate" | "high";
  crimeDesc: string;
  funFacts: string[];
  famousFood: string[];
  mustSee: string[];
}> = {
  "San Juan": {
    population: "342,000",
    languages: ["Spanish", "English"],
    crimeLevel: "moderate",
    crimeDesc: "Tourist areas are generally safe. Stay aware in less populated areas at night.",
    funFacts: [
      "Oldest city under US jurisdiction, founded in 1521",
      "Home to El Morro, a 16th-century fortress",
      "San Juan Bautista was its original name",
    ],
    famousFood: ["Mofongo", "Lechon Asado", "Arroz con Gandules", "Piña Colada"],
    mustSee: ["Old San Juan", "El Morro", "La Fortaleza", "Condado Beach"],
  },
  "Vieques": {
    population: "8,200",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Very safe island community with low crime rates.",
    funFacts: [
      "Home to Mosquito Bay, the brightest bioluminescent bay in the world",
      "Wild horses roam freely across the island",
      "Former US Navy base, now a wildlife refuge",
    ],
    famousFood: ["Fresh Seafood", "Empanadillas", "Tostones", "Coco Frio"],
    mustSee: ["Mosquito Bay", "Sun Bay Beach", "Vieques Wildlife Refuge", "Isabel Segunda"],
  },
  "Paris": {
    population: "2.1 million",
    languages: ["French", "English (tourist areas)"],
    crimeLevel: "moderate",
    crimeDesc: "Watch for pickpockets in tourist areas. Metro is generally safe.",
    funFacts: [
      "The Eiffel Tower was meant to be temporary",
      "Paris has only one stop sign in the entire city",
      "The Louvre would take 100 days to see every piece for 30 seconds",
    ],
    famousFood: ["Croissants", "Escargot", "Coq au Vin", "Crème Brûlée"],
    mustSee: ["Eiffel Tower", "Louvre Museum", "Notre-Dame", "Montmartre"],
  },
  "Tokyo": {
    population: "14 million",
    languages: ["Japanese", "English (limited)"],
    crimeLevel: "low",
    crimeDesc: "One of the safest major cities in the world.",
    funFacts: [
      "Tokyo was originally named Edo",
      "More Michelin stars than any city in the world",
      "The Shibuya crossing sees 2,500 people per light change",
    ],
    famousFood: ["Sushi", "Ramen", "Tempura", "Wagyu Beef"],
    mustSee: ["Shibuya Crossing", "Senso-ji Temple", "Tokyo Tower", "Tsukiji Market"],
  },
  "New York": {
    population: "8.3 million",
    languages: ["English", "Spanish", "Chinese", "800+ languages"],
    crimeLevel: "moderate",
    crimeDesc: "Major tourist areas are well-policed. Use common sense at night.",
    funFacts: [
      "NYC has 800+ languages spoken, most diverse city on Earth",
      "Central Park is larger than Monaco",
      "The subway runs 24/7, 365 days a year",
    ],
    famousFood: ["Pizza", "Bagels", "Cheesecake", "Hot Dogs"],
    mustSee: ["Statue of Liberty", "Central Park", "Times Square", "Brooklyn Bridge"],
  },
  "Miami": {
    population: "442,000",
    languages: ["English", "Spanish", "Haitian Creole"],
    crimeLevel: "moderate",
    crimeDesc: "Beach areas are safe. Avoid certain neighborhoods at night.",
    funFacts: [
      "Only major US city founded by a woman (Julia Tuttle)",
      "Art Deco Historic District has 800+ buildings",
      "70% of residents speak Spanish at home",
    ],
    famousFood: ["Cuban Sandwich", "Stone Crab", "Key Lime Pie", "Ceviche"],
    mustSee: ["South Beach", "Art Deco District", "Vizcaya Museum", "Little Havana"],
  },
  "Barcelona": {
    population: "1.6 million",
    languages: ["Spanish", "Catalan", "English (tourist areas)"],
    crimeLevel: "moderate",
    crimeDesc: "Pickpocketing is common in tourist areas. Stay vigilant on La Rambla.",
    funFacts: [
      "Sagrada Familia has been under construction since 1882",
      "Barcelona has 9 UNESCO World Heritage Sites",
      "The city grid was designed to maximize sunlight",
    ],
    famousFood: ["Paella", "Tapas", "Patatas Bravas", "Crema Catalana"],
    mustSee: ["Sagrada Familia", "Park Guell", "La Rambla", "Gothic Quarter"],
  },
  "Bali": {
    population: "4.3 million",
    languages: ["Indonesian", "Balinese", "English (tourist areas)"],
    crimeLevel: "low",
    crimeDesc: "Generally safe. Be cautious with motorbike rentals and beach vendors.",
    funFacts: [
      "Bali has over 10,000 temples",
      "The Balinese calendar has 210 days",
      "Nyepi (Day of Silence) means no lights, sounds, or activity island-wide",
    ],
    famousFood: ["Nasi Goreng", "Satay", "Babi Guling", "Lawar"],
    mustSee: ["Tanah Lot Temple", "Ubud Rice Terraces", "Uluwatu", "Seminyak Beach"],
  },
  "Rome": {
    population: "2.8 million",
    languages: ["Italian", "English (tourist areas)"],
    crimeLevel: "moderate",
    crimeDesc: "Pickpockets operate near major attractions. Watch bags on public transit.",
    funFacts: [
      "Trevi Fountain collects about $3,000 in coins daily",
      "Cats are protected at Roman ruins by law",
      "Rome has more fountains than any other city (2,000+)",
    ],
    famousFood: ["Carbonara", "Cacio e Pepe", "Supplì", "Gelato"],
    mustSee: ["Colosseum", "Vatican City", "Trevi Fountain", "Pantheon"],
  },
  "London": {
    population: "8.9 million",
    languages: ["English", "Polish", "Bengali", "300+ languages"],
    crimeLevel: "moderate",
    crimeDesc: "Safe overall. Be aware of pickpockets in crowded areas.",
    funFacts: [
      "Big Ben is actually the bell, not the tower",
      "London has 170 museums, many are free",
      "The Underground is the world's oldest metro system",
    ],
    famousFood: ["Fish and Chips", "Full English Breakfast", "Afternoon Tea", "Pie and Mash"],
    mustSee: ["Big Ben", "Tower of London", "British Museum", "Buckingham Palace"],
  },
  "Dubai": {
    population: "3.5 million",
    languages: ["Arabic", "English", "Hindi", "Urdu"],
    crimeLevel: "low",
    crimeDesc: "Very safe city with strict laws and high security.",
    funFacts: [
      "Burj Khalifa is visible from 95km away",
      "Dubai has no address system - buildings use landmarks",
      "The police fleet includes Lamborghinis and Ferraris",
    ],
    famousFood: ["Shawarma", "Al Machboos", "Luqaimat", "Camel Milk Chocolate"],
    mustSee: ["Burj Khalifa", "Dubai Mall", "Palm Jumeirah", "Dubai Creek"],
  },
};

const defaultStats = {
  population: "Data unavailable",
  languages: ["Local language", "English may be limited"],
  crimeLevel: "moderate" as const,
  crimeDesc: "Always research your specific destination and check travel advisories.",
  funFacts: [
    "Every destination has unique hidden gems to discover",
    "Local cuisine is often the best way to experience culture",
    "Talking to locals can lead to the best recommendations",
  ],
  famousFood: ["Local specialties", "Street food", "Traditional dishes"],
  mustSee: ["Historic sites", "Natural attractions", "Cultural landmarks"],
};

export function DestinationStats({ city, country, onClose }: DestinationStatsProps) {
  const stats = destinationData[city] || defaultStats;
  
  const crimeColors = {
    low: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    moderate: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  };

  return (
    <Card className="relative" data-testid="destination-stats">
      <Button
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2"
        onClick={onClose}
        data-testid="button-close-stats"
      >
        <X className="h-4 w-4" />
      </Button>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          Quick Facts: {city}, {country}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
              <Users className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Population</p>
              <p className="text-sm text-muted-foreground">{stats.population}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
              <Languages className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Languages Spoken</p>
              <p className="text-sm text-muted-foreground">{stats.languages.join(", ")}</p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Safety Level</p>
            <Badge className={crimeColors[stats.crimeLevel]} variant="outline">
              {stats.crimeLevel.charAt(0).toUpperCase() + stats.crimeLevel.slice(1)} Risk
            </Badge>
            <p className="text-xs text-muted-foreground mt-1">{stats.crimeDesc}</p>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-primary" />
            <p className="text-sm font-medium">Fun Facts</p>
          </div>
          <ul className="space-y-1 text-sm text-muted-foreground pl-6">
            {stats.funFacts.map((fact, i) => (
              <li key={i} className="list-disc">{fact}</li>
            ))}
          </ul>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Utensils className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">Famous Food</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {stats.famousFood.map((food, i) => (
                <Badge key={i} variant="secondary" className="text-xs">{food}</Badge>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-primary" />
              <p className="text-sm font-medium">Must See</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {stats.mustSee.map((place, i) => (
                <Badge key={i} variant="outline" className="text-xs">{place}</Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
