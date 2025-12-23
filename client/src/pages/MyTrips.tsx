import { useEffect } from "react";
import { Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/auth-utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { MapPin, Calendar, Users, DollarSign, Trash2, ExternalLink, Heart, Plane } from "lucide-react";
import { type SavedTrip } from "@shared/schema";
import { useLanguage } from "@/contexts/LanguageContext";

export function MyTrips() {
  const { user, isLoading: authLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { t } = useLanguage();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: t.myTrips.pleaseLogIn,
        description: t.myTrips.needToBeLoggedIn,
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
    }
  }, [authLoading, isAuthenticated, toast, t]);

  const { data: trips, isLoading } = useQuery<SavedTrip[]>({
    queryKey: ["/api/trips"],
    enabled: isAuthenticated,
  });

  const deleteMutation = useMutation({
    mutationFn: async (tripId: string) => {
      await apiRequest("DELETE", `/api/trips/${tripId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips"] });
      toast({ title: t.myTrips.tripDeleted });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: t.myTrips.sessionExpired,
          description: t.myTrips.pleaseLogInAgain,
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t.myTrips.failedToDelete,
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (authLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <Skeleton className="h-10 w-48 mb-8" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-4 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:py-16">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Heart className="h-8 w-8 text-primary" />
          <h1 className="font-serif text-3xl font-bold sm:text-4xl">{t.myTrips.title}</h1>
        </div>
        <p className="text-muted-foreground">
          {t.myTrips.viewAndManage}
        </p>
      </div>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-4 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : trips && trips.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => {
            const tripData = trip.tripData as any;
            return (
              <Card key={trip.id} className="overflow-hidden" data-testid={`trip-card-${trip.id}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      {trip.destination}
                    </CardTitle>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0" data-testid={`button-delete-trip-${trip.id}`}>
                          <Trash2 className="h-4 w-4 text-muted-foreground" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>{t.myTrips.deleteThisTrip}</AlertDialogTitle>
                          <AlertDialogDescription>
                            {t.myTrips.deleteConfirmation.replace("{destination}", trip.destination)}
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>{t.myTrips.cancel}</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => deleteMutation.mutate(trip.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {t.myTrips.delete}
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Plane className="h-4 w-4" />
                      {trip.departureCity}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {trip.startDate}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Link href={`/plan?load=${trip.id}`} className="flex-1">
                      <Button variant="outline" className="w-full" data-testid={`button-view-trip-${trip.id}`}>
                        <ExternalLink className="mr-2 h-4 w-4" />
                        {t.myTrips.continueTrip}
                      </Button>
                    </Link>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {new Date(trip.createdAt!).toLocaleDateString()}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <CardContent>
            <Heart className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">{t.myTrips.noTrips}</h3>
            <p className="text-muted-foreground mb-6">
              {t.myTrips.startPlanning}
            </p>
            <Button asChild data-testid="button-start-first-trip">
              <Link href="/example-experience">
                <Plane className="mr-2 h-4 w-4" />
                {t("partners.cta.planTrip")}
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
