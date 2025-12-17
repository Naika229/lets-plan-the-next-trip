import { Link } from "wouter";
import { Plane, ExternalLink } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const quickLinks = {
    explore: [
      { label: "Plan a Trip", href: "/plan" },
      { label: "Destinations", href: "/destinations" },
      { label: "Video Inspiration", href: "/inspiration" },
      { label: "Contact Us", href: "/contact" },
    ],
    resources: [
      { label: "FAQs", href: "/faqs" },
      { 
        label: "Compare Flights", 
        href: "https://www.google.com/travel/flights", 
        external: true 
      },
      { 
        label: "Compare Hotels", 
        href: "https://www.trivago.com", 
        external: true 
      },
      { 
        label: "Currency Converter", 
        href: "https://www.xe.com/currencyconverter/", 
        external: true 
      },
    ],
    legal: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookie Policy", href: "/cookies" },
      { 
        label: "Travel Advisories", 
        href: "https://travel.state.gov/content/travel.html", 
        external: true 
      },
    ],
  };

  return (
    <footer className="border-t border-border bg-card" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link href="/" className="flex items-center gap-2" data-testid="footer-logo">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                <Plane className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-semibold">TripPlanner</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              AI-powered trip planning with real-time data for flights, hotels, weather, and more.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">Explore</h3>
            <ul className="mt-4 space-y-3">
              {quickLinks.explore.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">Resources</h3>
            <ul className="mt-4 space-y-3">
              {quickLinks.resources.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">Legal</h3>
            <ul className="mt-4 space-y-3">
              {quickLinks.legal.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                      data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {link.label}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      data-testid={`footer-link-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-8">
          <div className="rounded-md bg-muted/50 p-4 text-xs text-muted-foreground" data-testid="footer-disclaimers">
            <p className="font-medium mb-2">Important Disclaimers</p>
            <ul className="space-y-2">
              <li>
                <strong>AI-Generated Content:</strong> Trip itineraries and recommendations are generated by artificial intelligence for informational purposes only. They do not constitute professional travel advice. Always verify details with official sources before booking.
              </li>
              <li>
                <strong>Pricing & Availability:</strong> Flight prices, hotel rates, and availability displayed are sourced from third-party providers and may change without notice. Final prices are determined at the time of booking with the respective provider.
              </li>
              <li>
                <strong>Travel Advisories:</strong> Please check official government travel advisories for your destination before traveling. Review visa requirements, health recommendations, and travel restrictions that may apply.
              </li>
              <li>
                <strong>Affiliate Disclosure:</strong> Some links on this site may be affiliate links. We may earn a commission if you make a purchase through these links, at no additional cost to you. This helps support our free service.
              </li>
            </ul>
            <p className="mt-3">
              By using this service, you agree to our{" "}
              <Link href="/terms" className="underline hover:text-foreground">Terms of Service</Link>
              {" "}and{" "}
              <Link href="/privacy" className="underline hover:text-foreground">Privacy Policy</Link>.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8 text-center">
          <p className="text-sm text-muted-foreground">
            {currentYear} TripPlanner. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
