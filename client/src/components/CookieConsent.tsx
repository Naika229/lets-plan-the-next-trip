import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

const COOKIE_CONSENT_KEY = "tripplanner_cookie_consent";

export function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "accepted");
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, "declined");
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card p-4 shadow-lg"
      role="dialog"
      aria-labelledby="cookie-consent-title"
      data-testid="cookie-consent-banner"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 pr-8">
          <p id="cookie-consent-title" className="text-sm font-medium">
            We value your privacy
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            We use cookies to enhance your browsing experience, analyze site traffic, and personalize content. 
            By clicking "Accept", you consent to our use of cookies. Read our{" "}
            <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>
            {" "}and{" "}
            <Link href="/cookies" className="underline hover:text-foreground">Cookie Policy</Link>
            {" "}for more information.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleDecline} data-testid="button-cookie-decline">
            Decline
          </Button>
          <Button size="sm" onClick={handleAccept} data-testid="button-cookie-accept">
            Accept
          </Button>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute right-2 top-2 sm:hidden" 
          onClick={handleDecline}
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
