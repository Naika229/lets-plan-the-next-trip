import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, MapPin, Users, CheckCircle, XCircle, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/hooks/use-auth";

interface InviteValidation {
  valid: boolean;
  tripId?: string;
  tripTitle?: string;
  role?: string;
  token?: string;
  error?: string;
}

export default function JoinTrip() {
  const { token } = useParams<{ token: string }>();
  const [, setLocation] = useLocation();
  const { language } = useLanguage();
  const { user, isLoading: userLoading } = useAuth();
  
  const [invite, setInvite] = useState<InviteValidation | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function validateInvite() {
      if (!token) {
        setError("No invite token provided");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/invites/${token}`);
        const data = await response.json();
        
        if (response.ok && data.valid) {
          setInvite(data);
        } else {
          setError(data.error || "Invalid or expired invite");
        }
      } catch (err) {
        setError("Failed to validate invite");
      } finally {
        setLoading(false);
      }
    }

    validateInvite();
  }, [token]);

  const handleJoinTrip = async () => {
    if (!invite || !user) return;

    setJoining(true);
    try {
      const response = await fetch(`/api/invites/${token}/use`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setLocation(`/plan?tripId=${invite.tripId}`);
      } else {
        setError(data.error || "Failed to join trip");
      }
    } catch (err) {
      setError("Failed to join trip");
    } finally {
      setJoining(false);
    }
  };

  const handleLoginRedirect = () => {
    const returnUrl = encodeURIComponent(window.location.pathname);
    window.location.href = `/api/login?returnTo=${returnUrl}`;
  };

  if (loading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">
            {language === "es" ? "Validando invitación..." : "Validating invite..."}
          </p>
        </div>
      </div>
    );
  }

  if (error || !invite?.valid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              {error?.includes("expired") ? (
                <AlertTriangle className="h-6 w-6 text-amber-500" />
              ) : (
                <XCircle className="h-6 w-6 text-destructive" />
              )}
            </div>
            <CardTitle>
              {language === "es" ? "Enlace de invitación inválido" : "Invalid Invite Link"}
            </CardTitle>
            <CardDescription>
              {error || (language === "es" ? "Esta invitación ya no es válida" : "This invite is no longer valid")}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Button onClick={() => setLocation("/")} data-testid="button-go-home">
              {language === "es" ? "Ir a inicio" : "Go to Home"}
            </Button>
            <Button variant="outline" onClick={() => setLocation("/plan")} data-testid="button-start-planning">
              {language === "es" ? "Planificar mi propio viaje" : "Plan My Own Trip"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>
            {language === "es" ? "Estás invitado" : "You're Invited!"}
          </CardTitle>
          <CardDescription>
            {language === "es" 
              ? "Te han invitado a unirte a un viaje colaborativo"
              : "You've been invited to join a collaborative trip"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-lg border p-4 space-y-3">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">{invite.tripTitle || "Trip"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                {invite.role === "admin" 
                  ? (language === "es" ? "Administrador" : "Admin")
                  : invite.role === "editor"
                    ? (language === "es" ? "Editor" : "Editor")
                    : (language === "es" ? "Visor" : "Viewer")}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {invite.role === "viewer" 
                  ? (language === "es" ? "Puedes ver el itinerario" : "You can view the itinerary")
                  : (language === "es" ? "Puedes editar el itinerario" : "You can edit the itinerary")}
              </span>
            </div>
          </div>

          {user ? (
            <div className="space-y-3">
              <div className="text-sm text-muted-foreground text-center">
                {language === "es" 
                  ? `Unirse como ${user.firstName || user.email || "Usuario"}`
                  : `Joining as ${user.firstName || user.email || "User"}`}
              </div>
              <Button 
                className="w-full" 
                onClick={handleJoinTrip}
                disabled={joining}
                data-testid="button-join-trip"
              >
                {joining ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {language === "es" ? "Uniéndose..." : "Joining..."}
                  </>
                ) : (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    {language === "es" ? "Unirse al viaje" : "Join Trip"}
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground text-center">
                {language === "es" 
                  ? "Inicia sesión para unirte a este viaje"
                  : "Sign in to join this trip"}
              </p>
              <Button className="w-full" onClick={handleLoginRedirect} data-testid="button-login-to-join">
                {language === "es" ? "Iniciar sesión para unirse" : "Sign In to Join"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
