import { useEffect, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle, MapPin } from "lucide-react";

const TRIP_STORAGE_KEY = "tripplanner_current_trip";

export default function RetrieveTrip() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const { toast } = useToast();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [tripInfo, setTripInfo] = useState<{ destination: string; startDate: string; endDate: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    const id = params.get("id");
    const token = params.get("token");

    if (!id || !token) {
      setStatus("error");
      setErrorMessage("Invalid link. Missing trip ID or access token.");
      return;
    }

    const fetchTrip = async () => {
      try {
        const response = await fetch(`/api/trips/claim/${id}?token=${token}`);
        const data = await response.json();

        if (!response.ok) {
          setStatus("error");
          setErrorMessage(data.error || "Failed to retrieve trip");
          return;
        }

        // Save to localStorage - preserve full trip data including travelers, notes
        const tripData = data.tripData;
        const collaborationRoomId = `trip-${id}`;
        
        localStorage.setItem(TRIP_STORAGE_KEY, JSON.stringify({
          tripPlan: tripData.tripPlan || tripData,
          travelers: tripData.travelers || [],
          ownerName: tripData.ownerName || "",
          notes: tripData.notes || "",
          dayNotes: tripData.dayNotes || {},
          collaborationRoomId,
          savedAt: Date.now(),
        }));

        setTripInfo({
          destination: data.destination,
          startDate: data.startDate,
          endDate: data.endDate,
        });
        setStatus("success");

        toast({
          title: "Trip loaded successfully!",
          description: `Redirecting to your trip...`,
        });

        // Auto-redirect to the plan page with collaboration enabled
        setTimeout(() => {
          navigate(`/plan?collaborate=${collaborationRoomId}`);
        }, 1500);

      } catch (error) {
        setStatus("error");
        setErrorMessage("Network error. Please check your connection and try again.");
      }
    };

    fetchTrip();
  }, [searchParams, toast]);

  const handleGoToTrip = () => {
    // Navigate with collaborate parameter to join the sync room
    const params = new URLSearchParams(searchParams);
    const id = params.get("id");
    if (id) {
      navigate(`/plan?collaborate=trip-${id}`);
    } else {
      navigate("/plan");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <MapPin className="h-5 w-5" />
            Trip Access
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "loading" && (
            <div className="text-center py-8">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">Loading your trip...</p>
            </div>
          )}

          {status === "success" && tripInfo && (
            <div className="text-center py-4 space-y-4">
              <CheckCircle className="h-12 w-12 mx-auto text-green-500" />
              <div>
                <h3 className="font-semibold text-lg">Trip Loaded!</h3>
                <p className="text-muted-foreground mt-1">
                  {tripInfo.destination}
                </p>
                <p className="text-sm text-muted-foreground">
                  {tripInfo.startDate} - {tripInfo.endDate}
                </p>
              </div>
              <Button 
                onClick={handleGoToTrip} 
                className="w-full"
                data-testid="button-go-to-trip"
              >
                View My Trip
              </Button>
            </div>
          )}

          {status === "error" && (
            <div className="text-center py-4 space-y-4">
              <XCircle className="h-12 w-12 mx-auto text-destructive" />
              <div>
                <h3 className="font-semibold text-lg">Unable to Load Trip</h3>
                <p className="text-muted-foreground mt-1 text-sm">
                  {errorMessage}
                </p>
              </div>
              <div className="space-y-2">
                <Button 
                  onClick={() => navigate("/plan")} 
                  variant="outline"
                  className="w-full"
                  data-testid="button-start-new-trip"
                >
                  Start a New Trip
                </Button>
                <Button 
                  onClick={() => navigate("/")} 
                  variant="ghost"
                  className="w-full"
                  data-testid="button-go-home"
                >
                  Go to Homepage
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
