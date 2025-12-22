import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, MapPin, Users, Wallet, Compass, Search, Sparkles, ChevronRight, ChevronLeft, Plus, X, Info, Star, Palmtree, Landmark, UtensilsCrossed, Mountain } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { tripPreferencesSchema, type TripPreferences, popularDestinations, travelInterests } from "@shared/schema";
import { cn } from "@/lib/utils";
import { DestinationStats } from "./DestinationStats";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { puertoRicoTowns } from "@/data/puertoRicoTowns";

// Helper to format date as YYYY-MM-DD in local timezone (avoids UTC shift)
function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Helper to parse YYYY-MM-DD string as local date (avoids UTC shift)
function parseLocalDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

// Get must-see attractions from Puerto Rico towns
const getMustSeeAttractions = () => {
  const attractions: Array<{
    id: string;
    name: string;
    town: string;
    type: string;
    description: string;
  }> = [];
  
  puertoRicoTowns.forEach(town => {
    town.attractions.slice(0, 3).forEach((attr, idx) => {
      attractions.push({
        id: `${town.name}-${idx}`,
        name: attr.name,
        town: town.name,
        type: attr.type,
        description: attr.description,
      });
    });
  });
  
  return attractions;
};

const allAttractions = getMustSeeAttractions();

interface TripPlannerFormProps {
  onSubmit: (data: TripPreferences) => void;
  isLoading?: boolean;
}

const steps = [
  { id: 1, title: "Where & When", icon: MapPin },
  { id: 2, title: "Travel Style", icon: Compass },
  { id: 3, title: "Interests", icon: Sparkles },
];

const budgetOptions = [
  { value: "budget", label: "Budget-Friendly", description: "Best value for money" },
  { value: "moderate", label: "Moderate", description: "Balance of comfort & cost" },
  { value: "luxury", label: "Luxury", description: "Premium experiences" },
];

const travelStyleOptions = [
  { value: "adventure", label: "Adventure", icon: "mountain-snow", description: "Hiking, water sports, outdoor thrills" },
  { value: "relaxation", label: "Relaxation", icon: "palmtree", description: "Beaches, spas, peaceful retreats" },
  { value: "cultural", label: "Cultural", icon: "landmark", description: "Museums, historic sites, local traditions" },
  { value: "family", label: "Family", icon: "users", description: "Kid-friendly activities, safe areas" },
  { value: "foodie", label: "Foodie", icon: "utensils", description: "Local cuisine, restaurants, food tours" },
  { value: "romantic", label: "Romantic", icon: "heart", description: "Couples getaways, scenic spots" },
  { value: "nightlife", label: "Nightlife", icon: "music", description: "Bars, clubs, entertainment" },
  { value: "nature", label: "Nature", icon: "leaf", description: "Wildlife, rainforests, eco-tours" },
  { value: "photography", label: "Photography", icon: "camera", description: "Scenic views, photo opportunities" },
  { value: "budget", label: "Budget", icon: "wallet", description: "Free attractions, affordable options" },
];

export function TripPlannerForm({ onSubmit, isLoading }: TripPlannerFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [destinationSearch, setDestinationSearch] = useState("");
  const [departureSearch, setDepartureSearch] = useState("");
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [showDepartureSuggestions, setShowDepartureSuggestions] = useState(false);
  const [destinations, setDestinations] = useState<string[]>([]);
  const [showStats, setShowStats] = useState<{ city: string; country: string } | null>(null);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [selectedAttractions, setSelectedAttractions] = useState<string[]>([]);
  const [attractionSearch, setAttractionSearch] = useState("");
  const formRef = useRef<HTMLDivElement>(null);

  // Filter attractions based on search
  const filteredAttractions = allAttractions.filter(attr =>
    attr.name.toLowerCase().includes(attractionSearch.toLowerCase()) ||
    attr.town.toLowerCase().includes(attractionSearch.toLowerCase()) ||
    attr.type.toLowerCase().includes(attractionSearch.toLowerCase())
  );

  const toggleAttraction = (attractionId: string) => {
    setSelectedAttractions(prev => 
      prev.includes(attractionId) 
        ? prev.filter(id => id !== attractionId)
        : [...prev, attractionId]
    );
  };

  const getAttractionIcon = (type: string) => {
    switch (type) {
      case 'beach': return <Palmtree className="h-3 w-3" />;
      case 'nature': return <Mountain className="h-3 w-3" />;
      case 'culture': 
      case 'historic': return <Landmark className="h-3 w-3" />;
      case 'food': return <UtensilsCrossed className="h-3 w-3" />;
      default: return <Star className="h-3 w-3" />;
    }
  };

  useEffect(() => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentStep]);

  const form = useForm<TripPreferences>({
    resolver: zodResolver(tripPreferencesSchema),
    defaultValues: {
      destination: "",
      departureCity: "",
      startDate: "",
      endDate: "",
      budget: "moderate",
      travelStyle: [],
      interests: [],
      travelers: 2,
    },
  });

  const { watch, setValue, formState: { errors } } = form;
  const selectedInterests = watch("interests") || [];
  const startDate = watch("startDate");
  const endDate = watch("endDate");

  const filteredDestinations = popularDestinations.filter(
    (dest) =>
      dest.city.toLowerCase().includes(destinationSearch.toLowerCase()) ||
      dest.country.toLowerCase().includes(destinationSearch.toLowerCase()) ||
      dest.code.toLowerCase().includes(destinationSearch.toLowerCase())
  );

  const filteredDepartures = popularDestinations.filter(
    (dest) =>
      dest.city.toLowerCase().includes(departureSearch.toLowerCase()) ||
      dest.country.toLowerCase().includes(departureSearch.toLowerCase()) ||
      dest.code.toLowerCase().includes(departureSearch.toLowerCase())
  );

  const toggleInterest = (interest: string) => {
    const current = selectedInterests;
    if (current.includes(interest)) {
      setValue("interests", current.filter((i) => i !== interest));
    } else {
      setValue("interests", [...current, interest]);
    }
  };

  const addDestination = (cityFull: string, cityName?: string, countryName?: string) => {
    if (!destinations.includes(cityFull) && destinations.length < 5) {
      const newDestinations = [...destinations, cityFull];
      setDestinations(newDestinations);
      setValue("destination", newDestinations.join(" → "));
      setDestinationSearch("");
      setShowDestinationSuggestions(false);
      if (cityName && countryName) {
        setShowStats({ city: cityName, country: countryName });
      }
    }
  };

  const removeDestination = (city: string) => {
    const newDestinations = destinations.filter((d) => d !== city);
    setDestinations(newDestinations);
    setValue("destination", newDestinations.join(" → "));
  };

  const handleNext = async () => {
    let fieldsToValidate: (keyof TripPreferences)[] = [];
    
    if (currentStep === 1) {
      fieldsToValidate = ["destination", "departureCity", "startDate", "endDate"];
    } else if (currentStep === 2) {
      fieldsToValidate = ["budget", "travelStyle", "travelers"];
    }

    const isValid = await form.trigger(fieldsToValidate);
    console.log("Step", currentStep, "validation:", isValid, "errors:", form.formState.errors);
    if (isValid && currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFormSubmit = form.handleSubmit(
    (data) => {
      onSubmit(data);
    },
    (errors) => {
      console.log("Form validation errors:", errors);
      if (errors.destination || errors.departureCity || errors.startDate || errors.endDate) {
        setCurrentStep(1);
      } else if (errors.budget || errors.travelStyle || errors.travelers) {
        setCurrentStep(2);
      } else if (errors.interests) {
        setCurrentStep(3);
      }
    }
  );

  const progress = (currentStep / steps.length) * 100;

  return (
    <Card ref={formRef} className="mx-auto w-full max-w-2xl">
      <CardHeader className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={cn(
                "flex flex-1 items-center gap-2",
                step.id <= currentStep ? "text-foreground" : "text-muted-foreground"
              )}
            >
              <div
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors",
                  step.id === currentStep
                    ? "border-primary bg-primary text-primary-foreground"
                    : step.id < currentStep
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-muted"
                )}
              >
                {step.id}
              </div>
              <span className="hidden text-sm font-medium sm:inline">{step.title}</span>
              {index < steps.length - 1 && (
                <div
                  className={cn(
                    "ml-2 h-0.5 flex-1",
                    step.id < currentStep ? "bg-primary" : "bg-muted"
                  )}
                />
              )}
            </div>
          ))}
        </div>
        <Progress value={progress} className="h-1" />
      </CardHeader>

      <CardContent>
        <form onSubmit={handleFormSubmit} className="space-y-6">
          {currentStep === 1 && (
            <div className="space-y-6">
              <CardTitle className="font-serif text-2xl">Where would you like to go?</CardTitle>
              <CardDescription>
                Tell us your dream destination and travel dates
              </CardDescription>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="departure">Departure City</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="departure"
                      placeholder="Where are you starting from?"
                      className="pl-10"
                      value={departureSearch}
                      onChange={(e) => {
                        setDepartureSearch(e.target.value);
                        setValue("departureCity", e.target.value);
                        setShowDepartureSuggestions(true);
                      }}
                      onFocus={() => setShowDepartureSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowDepartureSuggestions(false), 200)}
                      data-testid="input-departure"
                    />
                    {showDepartureSuggestions && departureSearch && filteredDepartures.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full max-h-64 overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-lg">
                        {filteredDepartures.slice(0, 10).map((dest) => (
                          <button
                            key={`${dest.code}-${dest.city}`}
                            type="button"
                            className="w-full rounded-sm px-3 py-2 text-left text-sm hover-elevate"
                            onClick={() => {
                              setValue("departureCity", `${dest.city}, ${dest.country}`);
                              setDepartureSearch(`${dest.city}, ${dest.country}`);
                              setShowDepartureSuggestions(false);
                            }}
                            data-testid={`departure-option-${dest.code}`}
                          >
                            <span className="font-medium">{dest.city}</span>
                            <span className="text-muted-foreground">, {dest.country}</span>
                            <span className="ml-2 text-xs text-muted-foreground">({dest.code})</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {errors.departureCity && (
                    <p className="text-sm text-destructive">{errors.departureCity.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="destination">Destinations (up to 5 cities)</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="destination"
                      placeholder={destinations.length === 0 ? "Search and add cities..." : "Add another city..."}
                      className="pl-10"
                      value={destinationSearch}
                      onChange={(e) => {
                        setDestinationSearch(e.target.value);
                        setShowDestinationSuggestions(true);
                      }}
                      onFocus={() => setShowDestinationSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowDestinationSuggestions(false), 200)}
                      disabled={destinations.length >= 5}
                      data-testid="input-destination"
                    />
                    {showDestinationSuggestions && destinationSearch && filteredDestinations.length > 0 && (
                      <div className="absolute z-10 mt-1 w-full max-h-64 overflow-y-auto rounded-md border border-border bg-popover p-1 shadow-lg">
                        {filteredDestinations.slice(0, 10).map((dest) => (
                          <button
                            key={`${dest.code}-${dest.city}`}
                            type="button"
                            className="w-full rounded-sm px-3 py-2 text-left text-sm hover-elevate"
                            onClick={() => addDestination(`${dest.city}, ${dest.country}`, dest.city, dest.country)}
                            data-testid={`destination-option-${dest.code}`}
                          >
                            <Plus className="mr-2 inline h-3 w-3" />
                            <span className="font-medium">{dest.city}</span>
                            <span className="text-muted-foreground">, {dest.country}</span>
                            <span className="ml-2 text-xs text-muted-foreground">({dest.code})</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  {destinations.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {destinations.map((city, index) => (
                        <Badge key={city} variant="secondary" className="gap-1 pr-1">
                          {index > 0 && <span className="text-muted-foreground mr-1">→</span>}
                          {city}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-4 w-4 ml-1 hover:bg-destructive/20"
                            onClick={() => removeDestination(city)}
                            data-testid={`remove-destination-${index}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </Badge>
                      ))}
                    </div>
                  )}
                  {errors.destination && (
                    <p className="text-sm text-destructive">{errors.destination.message}</p>
                  )}
                  {showStats && (
                    <div className="mt-4">
                      <DestinationStats
                        city={showStats.city}
                        country={showStats.country}
                        onClose={() => setShowStats(null)}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <div className="flex gap-2">
                    <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "flex-1 justify-start text-left font-normal",
                            !startDate && "text-muted-foreground"
                          )}
                          data-testid="button-start-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {startDate ? format(parseLocalDate(startDate), "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={startDate ? parseLocalDate(startDate) : undefined}
                          onSelect={(date) => {
                            if (date) {
                              setValue("startDate", formatLocalDate(date));
                              setStartDateOpen(false);
                            }
                          }}
                          disabled={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today;
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {startDate && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setValue("startDate", "")}
                        data-testid="clear-start-date"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {errors.startDate && (
                    <p className="text-sm text-destructive">{errors.startDate.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>End Date</Label>
                  <div className="flex gap-2">
                    <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className={cn(
                            "flex-1 justify-start text-left font-normal",
                            !endDate && "text-muted-foreground"
                          )}
                          data-testid="button-end-date"
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {endDate ? format(parseLocalDate(endDate), "PPP") : "Pick a date"}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={endDate ? parseLocalDate(endDate) : undefined}
                          onSelect={(date) => {
                            if (date) {
                              setValue("endDate", formatLocalDate(date));
                              setEndDateOpen(false);
                            }
                          }}
                          disabled={(date) => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today || (startDate ? date < parseLocalDate(startDate) : false);
                          }}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    {endDate && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setValue("endDate", "")}
                        data-testid="clear-end-date"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {errors.endDate && (
                    <p className="text-sm text-destructive">{errors.endDate.message}</p>
                  )}
                </div>
              </div>

              {/* Must-See Attractions Dropdown */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="attractions" className="border rounded-lg">
                  <AccordionTrigger className="px-4 py-3 hover:no-underline" data-testid="accordion-attractions">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-amber-500" />
                      <span className="font-medium">Must-See Attractions</span>
                      {selectedAttractions.length > 0 && (
                        <Badge variant="secondary" className="ml-2">
                          {selectedAttractions.length} selected
                        </Badge>
                      )}
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4 pb-4">
                    <p className="text-sm text-muted-foreground mb-3">
                      Select attractions you want to include in your trip (optional)
                    </p>
                    <div className="relative mb-3">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="Search attractions, towns, or types..."
                        className="pl-10"
                        value={attractionSearch}
                        onChange={(e) => setAttractionSearch(e.target.value)}
                        data-testid="input-attraction-search"
                      />
                    </div>
                    <ScrollArea className="h-48 rounded-md border">
                      <div className="p-2 space-y-1">
                        {filteredAttractions.slice(0, 50).map((attr) => (
                          <div
                            key={attr.id}
                            className={cn(
                              "flex items-start gap-3 p-2 rounded-md cursor-pointer hover-elevate",
                              selectedAttractions.includes(attr.id) && "bg-primary/10"
                            )}
                            onClick={() => toggleAttraction(attr.id)}
                            data-testid={`attraction-${attr.id}`}
                          >
                            <Checkbox
                              checked={selectedAttractions.includes(attr.id)}
                              onCheckedChange={() => toggleAttraction(attr.id)}
                              className="mt-0.5"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-medium">{attr.name}</span>
                                <Badge variant="outline" className="text-xs gap-1">
                                  {getAttractionIcon(attr.type)}
                                  {attr.type}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">{attr.town}</p>
                            </div>
                          </div>
                        ))}
                        {filteredAttractions.length === 0 && (
                          <p className="text-sm text-muted-foreground text-center py-4">
                            No attractions found
                          </p>
                        )}
                      </div>
                    </ScrollArea>
                    {selectedAttractions.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {selectedAttractions.map(id => {
                          const attr = allAttractions.find(a => a.id === id);
                          if (!attr) return null;
                          return (
                            <Badge key={id} variant="secondary" className="gap-1 pr-1">
                              {attr.name}
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-4 w-4 hover:bg-destructive/20"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleAttraction(id);
                                }}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </Badge>
                          );
                        })}
                      </div>
                    )}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <CardTitle className="font-serif text-2xl">How do you like to travel?</CardTitle>
              <CardDescription>
                Help us customize your trip to match your style
              </CardDescription>

              <div className="space-y-4">
                <Label>Number of Adventurers</Label>
                <div className="flex items-center gap-4">
                  <Users className="h-5 w-5 text-muted-foreground" />
                  <Select
                    value={String(watch("travelers"))}
                    onValueChange={(value) => setValue("travelers", parseInt(value))}
                  >
                    <SelectTrigger className="w-32" data-testid="select-travelers">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <SelectItem key={num} value={String(num)}>
                          {num} {num === 1 ? "adventurer" : "adventurers"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Budget Level</Label>
                <div className="grid gap-2 sm:gap-3 grid-cols-1 sm:grid-cols-3">
                  {budgetOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={cn(
                        "flex flex-col items-start rounded-md border p-4 text-left transition-colors hover-elevate",
                        watch("budget") === option.value
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      )}
                      onClick={() => setValue("budget", option.value as TripPreferences["budget"])}
                      data-testid={`budget-${option.value}`}
                    >
                      <Wallet className={cn(
                        "mb-2 h-5 w-5",
                        watch("budget") === option.value ? "text-primary" : "text-muted-foreground"
                      )} />
                      <span className="font-medium">{option.label}</span>
                      <span className="text-xs text-muted-foreground">{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <Label>Travel Style (select up to 2)</Label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                  {travelStyleOptions.map((style) => {
                    const selectedStyles = watch("travelStyle") || [];
                    const isSelected = selectedStyles.includes(style.value as any);
                    return (
                    <button
                      key={style.value}
                      type="button"
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-md border p-2 sm:p-3 text-center transition-colors hover-elevate",
                        isSelected
                          ? "border-primary bg-primary/5"
                          : "border-border"
                      )}
                      onClick={() => {
                        const current = selectedStyles;
                        if (isSelected) {
                          setValue("travelStyle", current.filter((s: string) => s !== style.value) as any);
                        } else if (current.length < 2) {
                          setValue("travelStyle", [...current, style.value] as any);
                        }
                      }}
                      data-testid={`style-${style.value}`}
                    >
                      <span className={cn(
                        "text-xs sm:text-sm font-medium",
                        isSelected && "text-primary"
                      )}>
                        {style.label}
                      </span>
                    </button>
                    );
                  })}
                </div>
                {errors.travelStyle && (
                  <p className="text-sm text-destructive">Please select 1 or 2 travel styles</p>
                )}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <CardTitle className="font-serif text-2xl">What are you interested in?</CardTitle>
              <CardDescription>
                Select all that apply to personalize your recommendations
              </CardDescription>

              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {travelInterests.map((interest) => (
                  <Badge
                    key={interest}
                    variant={selectedInterests.includes(interest) ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm transition-colors",
                      selectedInterests.includes(interest) && "bg-primary text-primary-foreground"
                    )}
                    onClick={() => toggleInterest(interest)}
                    data-testid={`interest-${interest.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
              {errors.interests && (
                <p className="text-sm text-destructive">{errors.interests.message}</p>
              )}

              {selectedInterests.length > 0 && (
                <div className="rounded-md bg-muted p-4">
                  <p className="text-sm text-muted-foreground">
                    Selected: <span className="font-medium text-foreground">{selectedInterests.join(", ")}</span>
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
              data-testid="button-back"
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Back
            </Button>

            {currentStep < 3 ? (
              <Button type="button" onClick={handleNext} data-testid="button-next">
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button type="submit" disabled={isLoading} data-testid="button-plan-trip">
                {isLoading ? (
                  <>
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Planning...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Plan My Trip
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
