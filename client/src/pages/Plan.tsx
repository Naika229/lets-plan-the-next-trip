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
import { InviteTravelers } from "@/components/InviteTravelers";
import { PlaceSearch } from "@/components/PlaceSearch";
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
  Lightbulb,
  Plus,
  Share2,
  Download,
  Edit,
  Cloud,
  Coins,
  MapPin,
  Shield,
  Heart,
  Users,
  Phone,
  AlertTriangle,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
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
  const [searchedPlaces, setSearchedPlaces] = useState<Array<{
    title: string;
    description: string;
    location: string;
    time: string;
    duration: string;
    type: string;
    dayNumber: number;
  }>>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.searchedPlaces || [];
      }
    } catch {}
    return [];
  });

  const [travelers, setTravelers] = useState<Array<{ id: string; name: string }>>(() => {
    try {
      const saved = localStorage.getItem(TRIP_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.travelers || [];
      }
    } catch {}
    return [];
  });

  const handleAddActivity = (activity: Activity) => {
    if (!addedActivities.includes(activity.name)) {
      setAddedActivities(prev => [...prev, activity.name]);
      toast({
        title: "Activity added to your plan!",
        description: `${activity.name} has been added to your trip.`,
      });
    }
  };

  const handleAddSearchedPlace = (place: {
    title: string;
    description: string;
    location: string;
    time: string;
    duration: string;
    type: string;
    dayNumber: number;
  }) => {
    setSearchedPlaces(prev => [...prev, place]);
  };

  // Save trip plan, searched places, and travelers to localStorage whenever they change
  useEffect(() => {
    if (tripPlan) {
      localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify({ 
        tripPlan, 
        searchedPlaces,
        travelers,
        savedAt: Date.now() 
      }));
    }
  }, [tripPlan, searchedPlaces, travelers]);

  const handleUpdateTravelers = (updatedTravelers: Array<{ id: string; name: string }>) => {
    setTravelers(updatedTravelers);
    toast({
      title: "Travelers updated",
      description: `Your trip now has ${updatedTravelers.length} traveler${updatedTravelers.length === 1 ? "" : "s"}.`,
    });
  };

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
      <div className="mx-auto max-w-7xl px-4 py-4 sm:py-8">
        <div className="mb-4 sm:mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
          <Button variant="ghost" size="sm" onClick={handleStartOver} data-testid="button-start-over">
            <ChevronLeft className="mr-1 h-4 w-4" />
            Plan Another Trip
          </Button>
          <div className="flex items-center gap-2 flex-wrap">
            <InviteTravelers tripPlan={tripPlan} />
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

        <Card className="mb-6 border-primary/20 bg-primary/5" data-testid="guidance-card">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                <Lightbulb className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-sm mb-2">Your Trip is Ready! Here's What You Can Do:</h3>
                <div className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <Edit className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>Click any activity to edit times or details</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Plus className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>Add custom stops using the "+" button on each day</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Share2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>Share your trip via email or message</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Download className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span>Download your itinerary to keep offline</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <TripSummary
          tripPlan={tripPlan}
          travelers={travelers}
          onDownloadPDF={handleDownloadPDF}
          onShare={handleShare}
          onEmailShare={handleEmailShare}
          onSmsShare={handleSmsShare}
          onUpdateTravelers={handleUpdateTravelers}
        />

        <div className="mt-6 space-y-6">
          <ItineraryBuilder
            itinerary={tripPlan.itinerary}
            externalPlaces={searchedPlaces}
            onAddPlace={handleAddSearchedPlace}
          />

          <Accordion type="multiple" className="w-full space-y-4" data-testid="trip-info-accordions">
            <AccordionItem value="weather" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-weather">
                <div className="flex items-center gap-2">
                  <Cloud className="h-4 w-4 text-blue-500" />
                  <span className="font-medium">Weather Forecast</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <WeatherWidget
                  weather={tripPlan.weather}
                  destination={tripPlan.preferences.destination.split(",")[0]}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="currency" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-currency">
                <div className="flex items-center gap-2">
                  <Coins className="h-4 w-4 text-green-500" />
                  <span className="font-medium">Currency Converter</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <CurrencyConverter
                  baseCurrency="USD"
                  destinationCurrency={tripPlan.currency}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="activities" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-activities">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-red-500" />
                  <span className="font-medium">Suggested Activities</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <ActivitySelector />
                <div className="mt-4">
                  <SuggestedActivities 
                    destination={tripPlan.preferences.destination}
                    onAddActivity={handleAddActivity}
                    addedActivities={addedActivities}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="videos" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-videos">
                <div className="flex items-center gap-2">
                  <Play className="h-4 w-4 text-purple-500" />
                  <span className="font-medium">Inspiration Videos</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <YouTubeVideoGrid
                  videos={tripPlan.videos}
                  destination={tripPlan.preferences.destination.split(",")[0]}
                />
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="safety" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-safety">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-amber-500" />
                  <span className="font-medium">Safety & Travel Advisory</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-4">
                  <Alert className="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-amber-800 dark:text-amber-200">
                      Always check the latest travel advisories before your trip.
                    </AlertDescription>
                  </Alert>
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">General Safety</h4>
                      <p className="text-sm text-muted-foreground">Puerto Rico is generally safe for tourists. Exercise normal precautions, especially in urban areas at night. Keep valuables secure and be aware of your surroundings.</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">Natural Hazards</h4>
                      <p className="text-sm text-muted-foreground">Be aware of strong ocean currents at beaches. During hurricane season (June-November), monitor weather updates. Some hiking trails may be slippery after rain.</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">Road Safety</h4>
                      <p className="text-sm text-muted-foreground">Mountain roads can be narrow and winding. Drive carefully, especially in rural areas. Watch for potholes and be cautious during heavy rain.</p>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="health" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-health">
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-red-500" />
                  <span className="font-medium">Health Information</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Healthcare Access</h4>
                    <p className="text-sm text-muted-foreground">Puerto Rico has modern healthcare facilities. US health insurance is accepted. Major hospitals are located in San Juan, Ponce, and Mayaguez.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Sun Protection</h4>
                    <p className="text-sm text-muted-foreground">The tropical sun is strong. Use SPF 30+ sunscreen, wear hats, and stay hydrated. Seek shade during peak hours (10am-4pm).</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Mosquito Protection</h4>
                    <p className="text-sm text-muted-foreground">Use insect repellent, especially in rural and forested areas. Dengue fever cases occur occasionally. Wear long sleeves at dawn and dusk.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Water Safety</h4>
                    <p className="text-sm text-muted-foreground">Tap water is safe to drink in most areas. Bottled water is widely available. Be cautious with food from street vendors.</p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="customs" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-customs">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-indigo-500" />
                  <span className="font-medium">Local Customs & Culture</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Language</h4>
                    <p className="text-sm text-muted-foreground">Spanish and English are official languages. Most tourist areas have English speakers, but learning basic Spanish phrases is appreciated.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Greetings</h4>
                    <p className="text-sm text-muted-foreground">Puerto Ricans are warm and friendly. Greetings with a handshake or light kiss on the cheek are common. "Buenos dias" (good morning) is always appreciated.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Dining Etiquette</h4>
                    <p className="text-sm text-muted-foreground">Tipping 15-20% is customary at restaurants. Dinner is typically served late (7-9pm). "Sobremesa" (lingering after meals) is a cherished tradition.</p>
                  </div>
                  <div className="p-3 rounded-lg bg-muted/50">
                    <h4 className="font-medium text-sm mb-1">Dress Code</h4>
                    <p className="text-sm text-muted-foreground">Casual, light clothing is appropriate. Cover up when visiting churches. Beachwear should be reserved for beaches and pools only.</p>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="emergency" className="border rounded-lg px-4">
              <AccordionTrigger className="py-4" data-testid="accordion-emergency">
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-rose-500" />
                  <span className="font-medium">Emergency Contacts</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="pb-4">
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800">
                    <h4 className="font-medium text-sm mb-1 text-rose-700 dark:text-rose-300">Emergency Services</h4>
                    <p className="text-lg font-bold text-rose-600 dark:text-rose-400">911</p>
                    <p className="text-sm text-rose-600 dark:text-rose-400">Police, Fire, Ambulance</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">Puerto Rico Tourism</h4>
                      <p className="text-sm text-muted-foreground">1-800-866-7827</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">Poison Control</h4>
                      <p className="text-sm text-muted-foreground">1-800-222-1222</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">Coast Guard</h4>
                      <p className="text-sm text-muted-foreground">(787) 289-2041</p>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/50">
                      <h4 className="font-medium text-sm mb-1">Road Assistance</h4>
                      <p className="text-sm text-muted-foreground">(787) 343-2550</p>
                    </div>
                  </div>
                  <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
                    <Info className="h-4 w-4 text-blue-600" />
                    <AlertDescription className="text-blue-800 dark:text-blue-200">
                      Save these numbers in your phone before traveling. US cell phones work normally in Puerto Rico.
                    </AlertDescription>
                  </Alert>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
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
