import { Link } from "wouter";
import { Plane } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card" role="contentinfo">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="/" className="flex items-center gap-2" data-testid="footer-logo">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
              <Plane className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-lg font-semibold">TripPlanner</span>
          </Link>

          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link
              href="/privacy"
              className="transition-colors hover:text-foreground"
              data-testid="footer-link-privacy"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="transition-colors hover:text-foreground"
              data-testid="footer-link-terms"
            >
              Terms
            </Link>
          </div>

          <p className="text-sm text-muted-foreground">
            {currentYear} TripPlanner
          </p>
        </div>
      </div>
    </footer>
  );
}
