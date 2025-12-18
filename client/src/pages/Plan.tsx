import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TripPlannerForm } from "@/components/TripPlannerForm";
import { WeatherWidget, WeatherWidgetSkeleton } from "@/components/WeatherWidget";
import { CurrencyConverter, CurrencyConverterSkeleton } from "@/components/CurrencyConverter";
import { YouTubeVideoGrid, YouTubeVideoGridSkeleton } from "@/components/YouTubeVideoGrid";
import { ItineraryBuilder, ItineraryBuilderSkeleton } from "@/components/ItineraryBuilder";
import { TripSummary, TripSummarySkeleton } from "@/components/TripSummary";
import { SuggestedActivities, type Activity } from "@/components/SuggestedActivities";
import { ActivitySelector } from "@/components/ActivitySelector";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Sun,
  DollarSign,
  Play,
  Calendar,
  ChevronLeft,
  RefreshCw,
  Sparkles,
  Info,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { type TripPreferences, type TripPlan } from "@shared/schema";

type PlanningStep = "preferences" | "loading" | "results";

const TRIP_STORAGE_KEY = "tripplanner_current_trip";

export function Plan() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const { toast } = useToast();
  
  // Initialize state from localStorage if available
  const [step, setStep] = useState<PlanningStep>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.tripPlan ? "results" : "preferences";
      }
    } catch {}
    return "preferences";
  });
  
  const [tripPlan, setTripPlan] = useState<TripPlan | null>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.tripPlan || null;
      }
    } catch {}
    return null;
  });
  
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [addedActivities, setAddedActivities] = useState<string[]>([]);

  const handleAddActivity = (activity: Activity) => {
    if (!addedActivities.includes(activity.name)) {
      setAddedActivities(prev => [...prev, activity.name]);
      toast({
        title: "Activity added to your plan!",
        description: `${activity.name} has been added to your trip.`,
      });
    }
  };

  // Save trip plan to localStorage whenever it changes
  useEffect(() => {
    if (tripPlan) {
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify({ tripPlan, savedAt: Date.now() }));
    }
  }, [tripPlan]);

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
      { progress: 20, message: "Checking weather forecasts..." },
      { progress: 40, message: "Getting currency rates..." },
      { progress: 60, message: "Curating travel videos..." },
      { progress: 80, message: "Finding must-see attractions..." },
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
        const filename = `trip-to-${tripPlan.preferences.destination.replace(/[^a-zA-Z0-9]/g, "-")}.txt`;
        
        // Create download link and trigger download
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.style.display = "none";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        toast({ title: "Trip plan downloaded!" });
        
        // Clean up after delay
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        throw new Error("Download failed");
      }
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Could not generate trip plan. Please try again.",
        variant: "destructive",
      });
    }
  };

  const generateShareText = () => {
    if (!tripPlan) return "";
    
    const { preferences, itinerary } = tripPlan;
    let text = `My ${itinerary.length}-Day Trip to ${preferences.destination}\n`;
    text += `${preferences.startDate} to ${preferences.endDate}\n`;
    text += `Travelers: ${preferences.travelers}\n\n`;
    
    itinerary.forEach((day) => {
      text += `Day ${day.day}: ${day.title}\n`;
      day.activities.forEach((activity) => {
        text += `  - ${activity.time}: ${activity.title}\n`;
      });
      text += "\n";
    });
    
    text += `\nPlanned with TripPlanner`;
    return text;
  };

  const handleShare = async () => {
    if (!tripPlan) return;

    const shareText = generateShareText();
    
    const shareData = {
      title: `Trip to ${tripPlan.preferences.destination}`,
      text: shareText,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast({ title: "Shared successfully!" });
      } catch (error) {
        // User cancelled - try clipboard fallback
        try {
          await navigator.clipboard.writeText(shareText);
          toast({ title: "Trip copied to clipboard!" });
        } catch {
          // Clipboard failed too
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        toast({ title: "Trip copied to clipboard! Paste it in your message." });
      } catch {
        toast({ 
          title: "Could not copy", 
          description: "Please manually copy your trip details.",
          variant: "destructive" 
        });
      }
    }
  };

  const handleEmailShare = () => {
    if (!tripPlan) return;
    
    const subject = encodeURIComponent(`My Trip to ${tripPlan.preferences.destination}`);
    const body = encodeURIComponent(generateShareText());
    window.open(`mailto:?subject=${subject}&body=${body}`, "_blank");
  };

  const handleSmsShare = () => {
    if (!tripPlan) return;
    
    const text = encodeURIComponent(generateShareText());
    // Use sms: protocol - works on mobile
    window.open(`sms:?body=${text}`, "_blank");
  };

  const handleStartOver = () => {
    setStep("preferences");
    setTripPlan(null);
    localStorage.removeItem(TRIP_STORAGE_KEY);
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

          <div className="mt-8 grid grid-cols-4 gap-4">
            {[
              { icon: Sun, label: "Weather", done: loadingProgress >= 20 },
              { icon: DollarSign, label: "Currency", done: loadingProgress >= 40 },
              { icon: Play, label: "Videos", done: loadingProgress >= 60 },
              { icon: Calendar, label: "Attractions", done: loadingProgress >= 80 },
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
          <TabsList className="grid w-full grid-cols-2 lg:w-auto lg:grid-cols-none lg:flex">
            <TabsTrigger value="overview" className="gap-2" data-testid="tab-overview">
              <Calendar className="h-4 w-4" />
              <span className="hidden sm:inline">Attractions & Itinerary</span>
            </TabsTrigger>
            <TabsTrigger value="inspiration" className="gap-2" data-testid="tab-inspiration">
              <Play className="h-4 w-4" />
              <span className="hidden sm:inline">Inspiration Videos</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <TripSummary
              tripPlan={tripPlan}
              onDownloadPDF={handleDownloadPDF}
              onShare={handleShare}
              onEmailShare={handleEmailShare}
              onSmsShare={handleSmsShare}
            />
            
            <ActivitySelector />
            
            <SuggestedActivities 
              destination={tripPlan.preferences.destination}
              onAddActivity={handleAddActivity}
              addedActivities={addedActivities}
            />

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ItineraryBuilder
                  itinerary={tripPlan.itinerary}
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
          with weather forecasts, must-see attractions, and local recommendations.
        </p>
      </div>

      <TripPlannerForm 
        onSubmit={handleSubmit} 
        isLoading={planTripMutation.isPending}
      />
    </div>
  );
}
