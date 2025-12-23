import { useLocation } from "wouter";
import TenantOnboardingWizard from "@/components/TenantOnboardingWizard";
import { useLanguage } from "@/contexts/LanguageContext";
import { getToken, getPartnerData } from "@/lib/auth-utils";

export default function TenantOnboarding() {
  const [, setLocation] = useLocation();
  const { t } = useLanguage();
  
  const token = getToken();
  const partnerData = getPartnerData();
  
  const handleComplete = () => {
    if (partnerData?.id) {
      setLocation("/partner-dashboard");
    } else {
      setLocation("/");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 md:py-16">
        <TenantOnboardingWizard
          partnerId={partnerData?.id}
          token={token || undefined}
          onComplete={handleComplete}
        />
      </div>
    </div>
  );
}
