import { useEffect, useState } from "react";
import { useLocation, Redirect } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

interface RouteGuardProps {
  children: React.ReactNode;
  requirePartner?: boolean;
  requireAdmin?: boolean;
}

export function RouteGuard({ children, requirePartner = false, requireAdmin = false }: RouteGuardProps) {
  const [location] = useLocation();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);
  const { t } = useLanguage();

  useEffect(() => {
    const checkAuth = async () => {
      if (requirePartner) {
        const token = localStorage.getItem("partner_session");
        if (!token) {
          setIsAuthorized(false);
          return;
        }
        
        try {
          const response = await fetch("/api/auth/verify", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setIsAuthorized(response.ok);
        } catch {
          setIsAuthorized(false);
        }
        return;
      }
      
      if (requireAdmin) {
        const token = localStorage.getItem("admin_token");
        if (!token) {
          setIsAuthorized(false);
          return;
        }
        setIsAuthorized(true);
        return;
      }
      
      setIsAuthorized(true);
    };
    
    checkAuth();
  }, [requirePartner, requireAdmin, location]);

  if (isAuthorized === null) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-muted-foreground">{t("ui.status.loading")}</div>
      </div>
    );
  }

  if (!isAuthorized) {
    if (requirePartner) {
      return <Redirect to="/partner-login" />;
    }
    if (requireAdmin) {
      return <Redirect to="/" />;
    }
  }

  return <>{children}</>;
}

const ROUTE_REDIRECTS: Record<string, string> = {
  "/plan-trip": "/example-experience",
  "/trip-planner": "/example-experience",
  "/start-planning": "/example-experience",
  "/destinations": "/solutions/cities",
};

export function RouteRedirect() {
  const [location, setLocation] = useLocation();
  
  useEffect(() => {
    const basePath = location.split("?")[0];
    const redirect = ROUTE_REDIRECTS[basePath];
    
    if (redirect) {
      const queryString = location.includes("?") ? location.substring(location.indexOf("?")) : "";
      setLocation(redirect + queryString);
    }
  }, [location, setLocation]);
  
  return null;
}
