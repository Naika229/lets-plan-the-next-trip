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

function updateBrowserUrlForPartner(partner: PartnerConfig) {
  const pathname = window.location.pathname;
  const search = window.location.search;
  
  // If already using /partner/ path format, no change needed
  if (pathname.startsWith("/partner/")) {
    return;
  }
  
  // Rewrite URL to use /partner/ path format for consistent sharing
  const urlParams = new URLSearchParams(search);
  
  // Build new URL with /partner/[subdomain] prefix
  const newPathname = pathname === "/" ? `/partner/${partner.subdomain}` : `/partner/${partner.subdomain}${pathname}`;
  
  // Remove partner param from query string if present
  urlParams.delete("partner");
  const newSearch = urlParams.toString();
  const newUrl = newSearch ? `${newPathname}?${newSearch}` : newPathname;
  
  // Replace current URL without triggering a page reload
  window.history.replaceState({}, "", newUrl);
}

export function PartnerProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<PartnerConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const updatePartner = useCallback(() => {
    const detected = detectPartner();
    setPartner(detected);
    applyPartnerBranding(detected);
    
    // Update browser URL to use /partner/ format for native sharing
    if (detected) {
      updateBrowserUrlForPartner(detected);
    }
    
    setIsLoading(false);
  }, []);

  useEffect(() => {
    // Use requestAnimationFrame to ensure the DOM and router are stable
    // This prevents race conditions where detection runs before routing is complete
    const frameId = requestAnimationFrame(() => {
      updatePartner();
    });

    // Listen for URL changes (popstate for back/forward)
    const handleLocationChange = () => {
      // Delay to ensure the URL has fully updated
      requestAnimationFrame(() => {
        updatePartner();
      });
    };

    window.addEventListener("popstate", handleLocationChange);
    
    // Also check on focus in case user returns from external link
    window.addEventListener("focus", handleLocationChange);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("popstate", handleLocationChange);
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
