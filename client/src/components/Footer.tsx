import { Link } from "wouter";
import { Plane, Mail, MapPin, Phone, ExternalLink } from "lucide-react";
import { SiFacebook, SiInstagram, SiX, SiYoutube } from "react-icons/si";

export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    company: [
      { label: "About Us", href: "/about" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "Blog", href: "/blog" },
      { label: "Careers", href: "/careers" },
    ],
    legal: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookie Policy", href: "/cookies" },
    ],
    support: [
      { label: "Help Center", href: "/help" },
      { label: "Contact Us", href: "/contact" },
      { label: "FAQs", href: "/faqs" },
    ],
    destinations: [
      { label: "Paris", href: "/destinations/paris" },
      { label: "Tokyo", href: "/destinations/tokyo" },
      { label: "New York", href: "/destinations/new-york" },
      { label: "Bali", href: "/destinations/bali" },
    ],
  };

  const socialLinks = [
    { icon: SiFacebook, href: "https://facebook.com", label: "Facebook" },
    { icon: SiInstagram, href: "https://instagram.com", label: "Instagram" },
    { icon: SiX, href: "https://x.com", label: "X" },
    { icon: SiYoutube, href: "https://youtube.com", label: "YouTube" },
  ];

  return (
    <footer className="border-t border-border bg-card" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="flex items-center gap-2" data-testid="footer-logo">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary">
                <Plane className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-semibold">TripPlanner</span>
            </Link>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">
              Your AI-powered travel companion. Plan your perfect trip with live flight prices, 
              hotel deals, weather forecasts, and personalized itineraries.
            </p>
            <div className="mt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>hello@tripplanner.com</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>San Francisco, CA</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">Company</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.company.map((link) => (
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
            <h3 className="text-sm font-semibold uppercase tracking-wider">Legal</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.legal.map((link) => (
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
              <li>
                <a
                  href="https://travel.state.gov/content/travel.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
                  data-testid="footer-link-travel-advisories"
                >
                  Travel Advisories
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider">Support</h3>
            <ul className="mt-4 space-y-3">
              {footerLinks.support.map((link) => (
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
                <strong>Not a Booking Agent:</strong> TripPlanner is an informational platform and does not process bookings directly. All transactions are completed through third-party travel providers.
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

        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 md:flex-row">
          <p className="text-sm text-muted-foreground">
            {currentYear} TripPlanner. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition-colors hover:text-foreground"
                aria-label={social.label}
                data-testid={`social-link-${social.label.toLowerCase()}`}
              >
                <social.icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
