import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { detectPartner, PartnerConfig } from "@/lib/partners";

interface PartnerContextValue {
  partner: PartnerConfig | null;
  isPartnerSite: boolean;
  isLoading: boolean;
}

const PartnerContext = createContext<PartnerContextValue>({
  partner: null,
  isPartnerSite: false,
  isLoading: true,
});

function applyPartnerBranding(partner: PartnerConfig | null) {
  const root = document.documentElement;
  
  if (partner && partner.branding) {
    root.style.setProperty("--partner-primary", partner.branding.primaryColor);
    root.style.setProperty("--partner-accent", partner.branding.accentColor);
    root.classList.add("partner-branded");
    
    if (partner.branding.faviconUrl) {
      const favicon = document.querySelector("link[rel='icon']") as HTMLLinkElement;
      if (favicon) {
        favicon.href = partner.branding.faviconUrl;
      }
    }
    
    document.title = `${partner.name} | PlanTheNextTrip`;
  } else {
    root.style.removeProperty("--partner-primary");
    root.style.removeProperty("--partner-accent");
    root.classList.remove("partner-branded");
  }
}

export function PartnerProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<PartnerConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const updatePartner = useCallback(() => {
    const detected = detectPartner();
    setPartner(detected);
    applyPartnerBranding(detected);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Initial detection
    updatePartner();

    // Listen for URL changes (popstate for back/forward, custom event for SPA navigation)
    const handleLocationChange = () => {
      updatePartner();
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("pushstate", handleLocationChange);
    window.addEventListener("replacestate", handleLocationChange);
    
    // Also check on focus in case user returns from external link
    window.addEventListener("focus", handleLocationChange);

    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("pushstate", handleLocationChange);
      window.removeEventListener("replacestate", handleLocationChange);
      window.removeEventListener("focus", handleLocationChange);
    };
  }, [updatePartner]);

  return (
    <PartnerContext.Provider
      value={{
        partner,
        isPartnerSite: partner !== null,
        isLoading,
      }}
    >
      {children}
    </PartnerContext.Provider>
  );
}

export function usePartner() {
  return useContext(PartnerContext);
}
