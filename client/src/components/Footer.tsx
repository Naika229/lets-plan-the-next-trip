import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="mt-10 border-t border-border bg-muted/50 py-5 text-center" role="contentinfo">
      <div className="mx-auto max-w-4xl px-6">
        <div className="mb-4">
          <Link 
            href="/contact" 
            className="text-sm font-medium text-primary hover:underline"
            data-testid="footer-link-advertise"
          >
            Advertise with Us
          </Link>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          2025 PlanTheNextTrip. All rights reserved.
          Information provided on this site is for general planning purposes only and does not constitute professional travel, legal, or financial advice.
          Users are responsible for verifying details with official sources before booking or traveling.
          By using this site, you agree to our{" "}
          <Link href="/terms" className="underline hover:text-foreground" data-testid="footer-link-terms">
            Terms of Service
          </Link>
          {" "}and{" "}
          <Link href="/privacy" className="underline hover:text-foreground" data-testid="footer-link-privacy">
            Privacy Policy
          </Link>.
        </p>
      </div>
    </footer>
  );
}
