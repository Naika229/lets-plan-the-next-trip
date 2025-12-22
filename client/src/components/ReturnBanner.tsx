import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, X, MapPin } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function ReturnBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [returnRoute, setReturnRoute] = useState("/plan");
  const [isPulsing, setIsPulsing] = useState(true);
  const { language } = useLanguage();

  useEffect(() => {
    const checkReturn = () => {
      const videoContext = sessionStorage.getItem("videoRedirectContext");
      if (videoContext) {
        try {
          const context = JSON.parse(videoContext);
          const timeSinceClick = Date.now() - context.timestamp;
          if (timeSinceClick < 10 * 60 * 1000) {
            setReturnRoute(context.returnRoute || "/plan");
            setIsVisible(true);
            sessionStorage.removeItem("videoRedirectContext");
            setTimeout(() => setIsPulsing(false), 5000);
            setTimeout(() => setIsVisible(false), 60000);
          } else {
            sessionStorage.removeItem("videoRedirectContext");
          }
        } catch {
          sessionStorage.removeItem("videoRedirectContext");
        }
      }
    };

    checkReturn();
    window.addEventListener("focus", checkReturn);
    return () => window.removeEventListener("focus", checkReturn);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  const text = language === "es" 
    ? { welcome: "Bienvenido de vuelta!", cta: "Continuar Planificando", subtitle: "Listo para planificar tu viaje a Puerto Rico?" }
    : { welcome: "Welcome back!", cta: "Continue Planning", subtitle: "Ready to plan your Puerto Rico trip?" };

  return (
    <div 
      className={`fixed bottom-0 left-0 right-0 z-50 p-4 bg-gradient-to-r from-[#0039A6] to-[#DC143C] text-white shadow-2xl animate-in slide-in-from-bottom duration-500 ${isPulsing ? 'animate-pulse' : ''}`}
      data-testid="return-banner"
    >
      <div className="flex items-center justify-between gap-4 max-w-2xl mx-auto">
        <div className="flex items-center gap-3 flex-1">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/20">
            <MapPin className="h-6 w-6" />
          </div>
          <div>
            <p className="font-bold text-base sm:text-lg">{text.welcome}</p>
            <p className="text-sm text-white/90">{text.subtitle}</p>
          </div>
        </div>
        <Link href={returnRoute}>
          <Button 
            size="lg" 
            className="bg-white text-[#0039A6] hover:bg-white/90 shrink-0 font-semibold shadow-lg"
            data-testid="button-continue-planning"
          >
            {text.cta}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
        <Button 
          size="icon" 
          variant="ghost" 
          className="text-white hover:bg-white/20 shrink-0"
          onClick={handleDismiss}
          data-testid="button-dismiss-banner"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}

export function setVideoRedirectContext(returnRoute: string = "/plan") {
  sessionStorage.setItem("videoRedirectContext", JSON.stringify({
    timestamp: Date.now(),
    returnRoute
  }));
}
