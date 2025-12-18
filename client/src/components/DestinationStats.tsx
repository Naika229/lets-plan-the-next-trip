import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Shield, Lightbulb, Utensils, Camera, X, Languages, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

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
    famousFood: ["Mofongo", "Lechon Asado", "Arroz con Gandules", "Pina Colada"],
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
    mustSee: ["Mosquito Bay", "Sun Bay Beach", "Vieques Wildlife Refuge", "Black Sand Beach"],
  },
  "Culebra": {
    population: "1,800",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Very safe small island with friendly community.",
    funFacts: [
      "Flamenco Beach consistently rated among world's best beaches",
      "Home to the abandoned WWII tank on Flamenco Beach",
      "No traffic lights on the entire island",
    ],
    famousFood: ["Fresh Fish", "Lobster", "Conch Salad", "Rum Cocktails"],
    mustSee: ["Flamenco Beach", "Carlos Rosario Beach", "Culebrita Island", "WWII Tank"],
  },
  "Ponce": {
    population: "132,000",
    languages: ["Spanish", "English"],
    crimeLevel: "moderate",
    crimeDesc: "Historic district is safe. Use normal precautions.",
    funFacts: [
      "Known as 'La Perla del Sur' (Pearl of the South)",
      "Parque de Bombas is the most photographed building in Puerto Rico",
      "Home to world-class Museo de Arte de Ponce",
    ],
    famousFood: ["Queso de Bola", "Tembleque", "Pinchos", "Mallorca"],
    mustSee: ["Parque de Bombas", "Museo de Arte", "Castillo Serralles", "La Guancha"],
  },
  "Rincon": {
    population: "14,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Safe beach town popular with surfers and tourists.",
    funFacts: [
      "Hosted the 1968 World Surfing Championship",
      "Best place in Caribbean for humpback whale watching (Jan-Mar)",
      "Known as the 'Town of Beautiful Sunsets'",
    ],
    famousFood: ["Fresh Seafood", "Surf Tacos", "Acai Bowls", "Local Craft Beer"],
    mustSee: ["Domes Beach", "Steps Beach", "Rincon Lighthouse", "Whale Watching"],
  },
  "Fajardo": {
    population: "32,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Tourist areas near marinas and beaches are safe.",
    funFacts: [
      "Gateway to Culebra and Vieques islands",
      "Home to Las Cabezas de San Juan Nature Reserve",
      "Laguna Grande is one of three bioluminescent bays in PR",
    ],
    famousFood: ["Seafood", "Kioskos de Luquillo nearby", "Fresh Ceviche", "Piraguas"],
    mustSee: ["Seven Seas Beach", "Las Cabezas de San Juan", "Bio Bay", "El Conquistador"],
  },
  "Cabo Rojo": {
    population: "50,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Safe coastal town with friendly locals.",
    funFacts: [
      "Los Morrillos Lighthouse offers stunning clifftop views",
      "Salt flats turn pink during dry season",
      "Playa Sucia is consistently rated PR's best beach",
    ],
    famousFood: ["Oysters", "Mofongo", "Empanadillas de Jueyes", "Coco Loco"],
    mustSee: ["Los Morrillos Lighthouse", "Playa Sucia", "Salt Flats", "Boqueron Beach"],
  },
  "Arecibo": {
    population: "87,000",
    languages: ["Spanish", "English"],
    crimeLevel: "moderate",
    crimeDesc: "Tourist attractions are safe. Normal precautions advised.",
    funFacts: [
      "Home to the famous (now collapsed) Arecibo Observatory",
      "Rio Camuy Cave Park has third largest underground river in world",
      "Cueva Ventana offers stunning valley views through cave window",
    ],
    famousFood: ["Lechon", "Bacalaitos", "Alcapurrias", "Piraguas"],
    mustSee: ["Cueva Ventana", "Rio Camuy Caves", "Arecibo Lighthouse", "Observatory Site"],
  },
  "Mayaguez": {
    population: "71,000",
    languages: ["Spanish", "English"],
    crimeLevel: "moderate",
    crimeDesc: "University town with safe central areas.",
    funFacts: [
      "Known as 'La Sultana del Oeste' (Sultan of the West)",
      "Home to the only tropical zoo in US territory",
      "Hosted the 2010 Central American and Caribbean Games",
    ],
    famousFood: ["Brazo Gitano", "Alcapurrias", "Fresh Mango", "Local Coffee"],
    mustSee: ["Mayaguez Zoo", "Plaza Colon", "Tropical Agriculture Station", "Yaguez Theater"],
  },
  "Aguadilla": {
    population: "55,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Beach areas are very safe and family-friendly.",
    funFacts: [
      "Crash Boat Beach named after WWII rescue boats",
      "Former Ramey Air Force Base was major SAC installation",
      "Known for excellent surfing conditions year-round",
    ],
    famousFood: ["Fresh Fish", "Empanadillas", "Helados (Local Ice Cream)", "Seafood"],
    mustSee: ["Crash Boat Beach", "Survival Beach", "Punta Borinquen", "Las Cascadas Waterpark"],
  },
  "Rio Grande": {
    population: "48,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Gateway to El Yunque, very safe tourist area.",
    funFacts: [
      "Gateway to El Yunque, only tropical rainforest in US National Forest System",
      "El Yunque receives over 200 inches of rain annually",
      "Home to endangered Puerto Rican parrot recovery program",
    ],
    famousFood: ["Alcapurrias", "Bacalaitos", "Fresh Fruit", "Local Coffee"],
    mustSee: ["El Yunque Rainforest", "La Mina Falls", "Yokahu Tower", "Luquillo Beach nearby"],
  },
  "Guanica": {
    population: "17,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Small peaceful town with safe nature areas.",
    funFacts: [
      "Guanica Dry Forest is UNESCO Biosphere Reserve",
      "US troops landed here during Spanish-American War in 1898",
      "One of the best examples of subtropical dry forest in the world",
    ],
    famousFood: ["Fresh Seafood", "Mofongo", "Tostones", "Local Fruits"],
    mustSee: ["Guanica Dry Forest", "Gilligan's Island", "Ballena Bay", "US Landing Site"],
  },
  "Lajas": {
    population: "23,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Peaceful fishing community with safe waterfront.",
    funFacts: [
      "La Parguera is one of few places to experience bioluminescent bay by boat",
      "Known for its mangrove channels and cays",
      "Popular weekend destination for Puerto Ricans",
    ],
    famousFood: ["Fresh Fish", "Lobster", "Conch", "Seafood Soup"],
    mustSee: ["La Parguera Bio Bay", "Mata de la Gata", "Mangrove Channels", "Seafood Restaurants"],
  },
  "Jayuya": {
    population: "15,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Peaceful mountain town with welcoming community.",
    funFacts: [
      "Known as the 'Indigenous Capital of Puerto Rico'",
      "Home to Cerro Punta, highest peak in Puerto Rico",
      "Taino petroglyphs found throughout the region",
    ],
    famousFood: ["Mountain Coffee", "Roasted Pork", "Pasteles", "Local Honey"],
    mustSee: ["Cerro Punta", "La Piedra Escrita", "Taino Petroglyphs", "Coffee Farms"],
  },
  "Utuado": {
    population: "30,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Mountain town with safe tourist attractions.",
    funFacts: [
      "Caguana is most important Taino ceremonial site in Caribbean",
      "Tanama River offers some of best cave tubing in PR",
      "Lake Dos Bocas accessible only by boat",
    ],
    famousFood: ["Coffee", "Roasted Pork", "Asopao", "Fresh Fruit"],
    mustSee: ["Caguana Ceremonial Park", "Tanama River Adventures", "Lake Dos Bocas", "Coffee Haciendas"],
  },
  "Orocovis": {
    population: "21,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Safe mountain community in heart of PR.",
    funFacts: [
      "Called 'El Corazon de Puerto Rico' (Heart of Puerto Rico)",
      "Toro Verde has world's longest single zipline (The Monster)",
      "Geographic center of Puerto Rico",
    ],
    famousFood: ["Mountain Cuisine", "Roasted Pork", "Pasteles", "Local Coffee"],
    mustSee: ["Toro Verde Adventure Park", "Mountain Views", "Coffee Farms", "Local Restaurants"],
  },
  "Isabela": {
    population: "42,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Beach town with safe family areas.",
    funFacts: [
      "Known for dramatic cliff formations and caves",
      "Jobos Beach is popular surfing destination",
      "Historic Guajataca Tunnel was part of old railroad",
    ],
    famousFood: ["Seafood", "Mofongo", "Fresh Fruit", "Ice Cream"],
    mustSee: ["Jobos Beach", "Guajataca Tunnel", "Blue Hole", "Guajataca Forest"],
  },
  "Humacao": {
    population: "55,000",
    languages: ["Spanish", "English"],
    crimeLevel: "moderate",
    crimeDesc: "Nature reserve areas are safe and well-maintained.",
    funFacts: [
      "Humacao Nature Reserve protects coastal wetlands",
      "Cayo Santiago (Monkey Island) visible from shore",
      "Important center for Puerto Rican arts and culture",
    ],
    famousFood: ["Seafood", "Mofongo", "Alcapurrias", "Local Sweets"],
    mustSee: ["Humacao Nature Reserve", "Punta Santiago", "Casa Roig Museum", "Monkey Island View"],
  },
  "Loiza": {
    population: "27,000",
    languages: ["Spanish", "English"],
    crimeLevel: "moderate",
    crimeDesc: "Beach areas and Pinones are popular and generally safe.",
    funFacts: [
      "Heart of Afro-Puerto Rican culture and traditions",
      "Famous for Bomba y Plena music and dance",
      "Vejigante masks are iconic cultural symbols",
    ],
    famousFood: ["Alcapurrias", "Bacalaitos", "Crab Meat", "Coconut Sweets"],
    mustSee: ["La Pocita Beach", "Pinones Trail", "Bomba Dancing", "Vejigante Festival"],
  },
  "Santa Isabel": {
    population: "21,000",
    languages: ["Spanish", "English"],
    crimeLevel: "low",
    crimeDesc: "Quiet agricultural town with peaceful beaches.",
    funFacts: [
      "Known for agriculture, especially watermelons",
      "Playa Jauca offers calm, family-friendly waters",
      "Historic Central Aguirre sugar mill nearby",
    ],
    famousFood: ["Fresh Watermelon", "Seafood", "Mofongo", "Local Produce"],
    mustSee: ["Playa Jauca", "Central Aguirre", "Bahia de Rincon", "Town Plaza"],
  },
};

const defaultStats = {
  population: "Data unavailable",
  languages: ["Spanish", "English"],
  crimeLevel: "low" as const,
  crimeDesc: "Puerto Rico municipalities are generally safe for tourists. Use normal precautions.",
  funFacts: [
    "Part of the beautiful island of Puerto Rico",
    "Rich in Puerto Rican culture and traditions",
    "Local hospitality is a hallmark of the community",
  ],
  famousFood: ["Mofongo", "Lechon Asado", "Arroz con Gandules", "Tostones"],
  mustSee: ["Town Plaza", "Local Beaches", "Nature Areas", "Historic Sites"],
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
          Quick Facts: {city}, Puerto Rico
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-xs text-amber-800 dark:text-amber-200">
            Please verify hours and availability before visiting. Businesses may have changed.
          </AlertDescription>
        </Alert>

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
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">Safety Level</p>
              <Badge className={crimeColors[stats.crimeLevel]} variant="outline">
                {stats.crimeLevel}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">{stats.crimeDesc}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
            <Lightbulb className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Fun Facts</p>
            <ul className="mt-1 space-y-1">
              {stats.funFacts.map((fact, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                  {fact}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
            <Utensils className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Famous Local Food</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {stats.famousFood.map((food) => (
                <Badge key={food} variant="secondary" className="text-xs">
                  {food}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 shrink-0">
            <Camera className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium">Must-See Places</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {stats.mustSee.map((place) => (
                <Badge key={place} variant="outline" className="text-xs">
                  {place}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
