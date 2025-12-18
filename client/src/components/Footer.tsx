import { Link } from "wouter";
import { Palmtree } from "lucide-react";
import { PuertoRicoFlag } from "./PuertoRicoFlag";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-border" role="contentinfo">
      <div className="bg-gradient-to-r from-[hsl(355,92%,49%)] via-white to-[hsl(220,100%,47%)] h-1" />
      <div className="bg-muted/50 py-8">
        <div className="mx-auto max-w-4xl px-6">
          <div className="flex items-center justify-center gap-3 mb-4">
            <PuertoRicoFlag size="md" className="rounded shadow-sm" />
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
                <Palmtree className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-serif text-lg font-semibold">Plan The Next Trip</span>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4 mb-4 text-sm">
            <Link 
              href="/destinations" 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-destinations"
            >
              Destinations
            </Link>
            <Link 
              href="/inspiration" 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-inspiration"
            >
              Inspiration
            </Link>
            <Link 
              href="/contact" 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-advertise"
            >
              Advertise with Us
            </Link>
            <Link 
              href="/terms" 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-terms"
            >
              Terms of Service
            </Link>
            <Link 
              href="/privacy" 
              className="text-muted-foreground hover:text-foreground transition-colors"
              data-testid="footer-link-privacy"
            >
              Privacy Policy
            </Link>
          </div>
          
          <p className="text-xs text-muted-foreground leading-relaxed text-center max-w-2xl mx-auto">
            2025 PlanTheNextTrip - Your guide to discovering Puerto Rico, the Island of Enchantment. 
            Information provided is for planning purposes only and does not constitute professional travel, legal, or financial advice.
            Users are responsible for verifying details with official sources before traveling.
          </p>
        </div>
      </div>
    </footer>
  );
}
