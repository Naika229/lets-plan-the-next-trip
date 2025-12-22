import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, X } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/contexts/LanguageContext";

export function ReturnBanner() {
  const [isVisible, setIsVisible] = useState(false);
  const [returnRoute, setReturnRoute] = useState("/plan");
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
            setTimeout(() => setIsVisible(false), 30000);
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
    ? { welcome: "Bienvenido de vuelta!", cta: "Continuar Planificando" }
    : { welcome: "Welcome back!", cta: "Continue Planning" };

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 p-3 bg-[#0039A6] text-white shadow-lg md:hidden animate-in slide-in-from-bottom duration-300"
      data-testid="return-banner"
    >
      <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
        <div className="flex-1">
          <p className="font-semibold text-sm">{text.welcome}</p>
          <p className="text-xs text-white/80">Ready to plan your Puerto Rico trip?</p>
        </div>
        <Link href={returnRoute}>
          <Button 
            size="sm" 
            className="bg-white text-[#0039A6] hover:bg-white/90 shrink-0"
            data-testid="button-continue-planning"
          >
            {text.cta}
            <ArrowRight className="ml-1 h-4 w-4" />
          </Button>
        </Link>
        <Button 
          size="icon" 
          variant="ghost" 
          className="text-white hover:bg-white/20 shrink-0"
          onClick={handleDismiss}
          data-testid="button-dismiss-banner"
        >
          <X className="h-4 w-4" />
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
