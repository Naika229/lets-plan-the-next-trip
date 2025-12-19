import { createContext, useContext, useState, useEffect, ReactNode } from "react";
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

  useEffect(() => {
    const detected = detectPartner();
    setPartner(detected);
    applyPartnerBranding(detected);
    setIsLoading(false);
  }, []);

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
