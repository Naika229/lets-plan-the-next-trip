import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TripPlannerForm } from "@/components/TripPlannerForm";
import { FlightCard, FlightCardSkeleton } from "@/components/FlightCard";
import { HotelCard, HotelCardSkeleton } from "@/components/HotelCard";
import { WeatherWidget, WeatherWidgetSkeleton } from "@/components/WeatherWidget";
import { CurrencyConverter, CurrencyConverterSkeleton } from "@/components/CurrencyConverter";
import { YouTubeVideoGrid, YouTubeVideoGridSkeleton } from "@/components/YouTubeVideoGrid";
import { ItineraryBuilder, ItineraryBuilderSkeleton } from "@/components/ItineraryBuilder";
import { TripSummary, TripSummarySkeleton } from "@/components/TripSummary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Plane,
  Hotel,
  Sun,
  DollarSign,
  Play,
  Calendar,
  ChevronLeft,
  RefreshCw,
  Download,
  Share2,
  Sparkles,
  Info,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { type TripPreferences, type TripPlan, type Flight, type Hotel as HotelType } from "@shared/schema";

type PlanningStep = "preferences" | "loading" | "results";

export function Plan() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const { toast } = useToast();
  
  const [step, setStep] = useState<PlanningStep>("preferences");
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<HotelType | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("");

  const urlParams = new URLSearchParams(searchParams);
  const destinationFromUrl = urlParams.get("destination") || "";

  const planTripMutation = useMutation({
    mutationFn: async (preferences: TripPreferences) => {
      const response = await apiRequest("POST", "/api/plan-trip", preferences);
      const data = await response.json();
      return data as TripPlan;
    },
    onSuccess: (data) => {
      setTripPlan(data);
      setSelectedFlight(data.flights[0] || null);
      setSelectedHotel(data.hotels[0] || null);
      setStep("results");
      toast({
        title: "Trip planned successfully!",
        description: `Your ${data.itinerary.length}-day adventure to ${data.preferences.destination} is ready.`,
      });
    },
    onError: (error: Error) => {
      setStep("preferences");
      toast({
        title: "Planning failed",
        description: error.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (preferences: TripPreferences) => {
    setStep("loading");
    setLoadingProgress(0);
    
    const loadingSteps = [
      { progress: 15, message: "Searching for flights..." },
      { progress: 30, message: "Finding the best hotels..." },
      { progress: 45, message: "Checking weather forecasts..." },
      { progress: 60, message: "Getting currency rates..." },
      { progress: 75, message: "Curating travel videos..." },
      { progress: 90, message: "Generating your personalized itinerary..." },
      { progress: 100, message: "Finalizing your trip plan..." },
    ];

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < loadingSteps.length) {
        setLoadingProgress(loadingSteps[stepIndex].progress);
        setLoadingMessage(loadingSteps[stepIndex].message);
        stepIndex++;
      }
    }, 800);

    try {
      await planTripMutation.mutateAsync(preferences);
    } finally {
      clearInterval(interval);
    }
  };

  const handleDownloadPDF = async () => {
    if (!tripPlan) return;
    
    try {
      const response = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tripPlan }),
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `trip-to-${tripPlan.preferences.destination.replace(/\s+/g, "-")}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        toast({ title: "PDF downloaded successfully!" });
      }
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Could not generate PDF. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleShare = async () => {
    if (!tripPlan) return;

    const shareData = {
      title: `Trip to ${tripPlan.preferences.destination}`,
      text: `Check out my ${tripPlan.itinerary.length}-day trip plan to ${tripPlan.preferences.destination}!`,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        // User cancelled or share failed
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied to clipboard!" });
    }
  };

  const handleStartOver = () => {
    setStep("preferences");
    setTripPlan(null);
    setSelectedFlight(null);
    setSelectedHotel(null);
  };

  if (step === "loading") {
    return (
      <div className="flex min-h-[80vh] flex-col items-center justify-center px-4">
        <div className="mx-auto w-full max-w-md text-center">
          <div className="mb-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Sparkles className="h-8 w-8 animate-pulse text-primary" />
            </div>
            <h2 className="font-serif text-2xl font-bold">Planning Your Trip</h2>
            <p className="mt-2 text-muted-foreground">{loadingMessage}</p>
          </div>
          
          <Progress value={loadingProgress} className="h-2" />
          <p className="mt-2 text-sm text-muted-foreground">{loadingProgress}%</p>

          <div className="mt-8 grid grid-cols-3 gap-4">
            {[
              { icon: Plane, label: "Flights", done: loadingProgress >= 15 },
              { icon: Hotel, label: "Hotels", done: loadingProgress >= 30 },
              { icon: Sun, label: "Weather", done: loadingProgress >= 45 },
              { icon: DollarSign, label: "Currency", done: loadingProgress >= 60 },
              { icon: Play, label: "Videos", done: loadingProgress >= 75 },
              { icon: Calendar, label: "Itinerary", done: loadingProgress >= 90 },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex flex-col items-center gap-1 rounded-lg p-3 transition-colors ${
                  item.done ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (step === "results" && tripPlan) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleStartOver} data-testid="button-start-over">
              <ChevronLeft className="mr-1 h-4 w-4" />
              Plan Another Trip
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => planTripMutation.mutate(tripPlan.preferences)} data-testid="button-refresh">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh Data
            </Button>
          </div>
        </div>

        <Alert className="mb-6" data-testid="alert-disclaimer">
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            <strong>Please Note:</strong> This trip plan is generated by AI for informational purposes only. 
            Prices and availability are estimates from third-party sources and may change. 
            Always verify details and check{" "}
            <a 
              href="https://travel.state.gov/content/travel.html" 
              target="_blank" 
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              official travel advisories
            </a>
            {" "}before booking.
          </AlertDescription>
        </Alert>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:w-auto lg:grid-cols-none lg:flex">
            <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="flights" className="gap-2" data-testid="tab-flights">
              <Plane className="h-4 w-4" />
              <span className="hidden sm:inline">Flights</span>
              <Badge variant="secondary" className="ml-1">{tripPlan.flights.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="hotels" className="gap-2" data-testid="tab-hotels">
              <Hotel className="h-4 w-4" />
              <span className="hidden sm:inline">Hotels</span>
              <Badge variant="secondary" className="ml-1">{tripPlan.hotels.length}</Badge>
            </TabsTrigger>
            <TabsTrigger value="inspiration" className="gap-2" data-testid="tab-inspiration">
              <Play className="h-4 w-4" />
              <span className="hidden sm:inline">Inspiration</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <TripSummary
              tripPlan={{
                ...tripPlan,
                flights: selectedFlight ? [selectedFlight, ...tripPlan.flights.filter(f => f.id !== selectedFlight.id)] : tripPlan.flights,
                hotels: selectedHotel ? [selectedHotel, ...tripPlan.hotels.filter(h => h.id !== selectedHotel.id)] : tripPlan.hotels,
              }}
              onDownloadPDF={handleDownloadPDF}
              onShare={handleShare}
            />
            
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ItineraryBuilder
                  itinerary={tripPlan.itinerary}
                  currency={tripPlan.currency.code}
                />
              </div>
              <div className="space-y-6">
                <WeatherWidget
                  weather={tripPlan.weather}
                  destination={tripPlan.preferences.destination.split(",")[0]}
                />
                <CurrencyConverter
                  baseCurrency="USD"
                  destinationCurrency={tripPlan.currency}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="flights" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plane className="h-5 w-5 text-primary" />
                  Available Flights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {tripPlan.flights.map((flight) => (
                  <FlightCard
                    key={flight.id}
                    flight={flight}
                    selected={selectedFlight?.id === flight.id}
                    onSelect={(f) => setSelectedFlight(f)}
                    showCompare
                  />
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hotels" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hotel className="h-5 w-5 text-primary" />
                  Recommended Hotels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {tripPlan.hotels.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      selected={selectedHotel?.id === hotel.id}
                      onSelect={(h) => setSelectedHotel(h)}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="inspiration" className="space-y-6">
            <YouTubeVideoGrid
              videos={tripPlan.videos}
              destination={tripPlan.preferences.destination.split(",")[0]}
            />
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:py-16">
      <div className="mb-8 text-center">
        <Badge variant="outline" className="mb-4">
          <Sparkles className="mr-1 h-3 w-3" />
          AI-Powered Planning
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Plan Your Perfect Trip
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
          Tell us about your dream vacation and we'll create a personalized itinerary 
          with live flight comparison, hotel recommendations, weather forecasts, and more.
        </p>
      </div>

      <TripPlannerForm 
        onSubmit={handleSubmit} 
        isLoading={planTripMutation.isPending}
      />
    </div>
  );
}
