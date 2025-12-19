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

export function PartnerProvider({ children }: { children: ReactNode }) {
  const [partner, setPartner] = useState<PartnerConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const detected = detectPartner();
    setPartner(detected);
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
