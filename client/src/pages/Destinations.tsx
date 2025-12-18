import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Search, Star, ArrowRight, Thermometer, ExternalLink, Palmtree, AlertCircle } from "lucide-react";
import { puertoRicoTowns, getAllRegions } from "@/data/puertoRicoTowns";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Destinations() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string | null>(null);

  const regions = getAllRegions();

  const filteredDestinations = puertoRicoTowns.filter((town) => {
    const matchesSearch = 
      town.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      town.region.toLowerCase().includes(searchQuery.toLowerCase()) ||
      town.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = !selectedRegion || town.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:py-16">
      <div className="mb-8 text-center">
        <Badge variant="outline" className="mb-4">
          <Palmtree className="mr-1 h-3 w-3" />
          All 78 Puerto Rico Municipalities
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Explore Puerto Rico
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Discover every corner of La Isla del Encanto - from bioluminescent bays to historic colonial towns.
        </p>
      </div>

      <Alert className="mb-6 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800 dark:text-amber-200">
          Please verify that attractions, restaurants, and businesses are still operating before visiting. 
          Hours and availability may change.
        </AlertDescription>
      </Alert>

      <div className="mx-auto mb-6 max-w-md">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search Puerto Rico towns..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-destinations"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        <Badge 
          variant={selectedRegion === null ? "default" : "outline"}
          className="cursor-pointer"
          onClick={() => setSelectedRegion(null)}
          data-testid="filter-all"
        >
          All Regions
        </Badge>
        {regions.map((region) => (
          <Badge 
            key={region}
            variant={selectedRegion === region ? "default" : "outline"}
            className="cursor-pointer"
            onClick={() => setSelectedRegion(region)}
            data-testid={`filter-${region.toLowerCase().replace(/\s+/g, '-')}`}
          >
            {region}
          </Badge>
        ))}
      </div>

      <p className="text-center text-sm text-muted-foreground mb-6">
        Showing {filteredDestinations.length} of {puertoRicoTowns.length} municipalities
      </p>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredDestinations.map((town) => (
          <Card 
            key={town.name}
            className="group cursor-pointer overflow-hidden transition-all hover-elevate"
            data-testid={`destination-card-${town.name.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <img
                src={town.image}
                alt={town.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <Badge className="bg-primary/90 text-primary-foreground">
                  {town.region}
                </Badge>
              </div>
            </div>
            <CardContent className="p-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{town.name}</h3>
                    <p className="text-sm text-muted-foreground">Puerto Rico</p>
                  </div>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {town.description}
                </p>
                
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="activities" className="border-b-0">
                    <AccordionTrigger className="py-2 text-sm hover:no-underline">
                      Things to Do ({town.attractions.length})
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-1 text-sm">
                        {town.attractions.map((attr, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                            {attr.url ? (
                              <a 
                                href={attr.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                                onClick={(e) => e.stopPropagation()}
                              >
                                {attr.name}
                              </a>
                            ) : (
                              <span>{attr.name}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>

                <div className="flex flex-col gap-2 pt-2">
                  <Link href={`/plan?destination=${encodeURIComponent(town.name)}`}>
                    <Button variant="default" size="sm" className="w-full">
                      Plan Trip
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  {town.website && (
                    <a 
                      href={town.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button variant="outline" size="sm" className="w-full">
                        Official Website
                        <ExternalLink className="ml-2 h-4 w-4" />
                      </Button>
                    </a>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDestinations.length === 0 && (
        <div className="py-12 text-center">
          <MapPin className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-muted-foreground">No destinations found matching your search.</p>
          <Button 
            variant="outline" 
            className="mt-4"
            onClick={() => { setSearchQuery(""); setSelectedRegion(null); }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
