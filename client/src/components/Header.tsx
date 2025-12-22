import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-context";
import { useCurrency, currencies } from "@/lib/currency-context";
import { Moon, Sun, Menu, X, Share2, ExternalLink, Copy, MessageCircle, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PuertoRicoFlag } from "./PuertoRicoFlag";
import { usePartner } from "@/contexts/PartnerContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const { language, setLanguage, t } = useLanguage();
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();
  const { partner, isPartnerSite } = usePartner();

  const getShareUrl = () => {
    const pathname = window.location.pathname;
    const partnerMatch = pathname.match(/^\/partner\/([^\/]+)/);
    if (partnerMatch) {
      return `${window.location.origin}/partner/${partnerMatch[1]}?ref=share`;
    }
    if (isPartnerSite && partner) {
      return `${window.location.origin}/partner/${partner.subdomain}?ref=share`;
    }
    return `${window.location.origin}?ref=share`;
  };
  const shareUrl = getShareUrl();
  const shareMessage = isPartnerSite && partner 
    ? `Plan your Puerto Rico trip with ${partner.name}!`
    : "Plan your Puerto Rico trip with this awesome tool!";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Link copied!",
        description: "Share this link with friends to help them discover Puerto Rico trip planning.",
      });
    } catch {
      prompt("Copy this link:", shareUrl);
    }
  };

  const handleShareText = () => {
    const body = encodeURIComponent(`${shareMessage}\n\n${shareUrl}`);
    window.location.href = `sms:?&body=${body}`;
  };

  const handleShareEmail = () => {
    const subject = encodeURIComponent("Plan Your Puerto Rico Trip!");
    const body = encodeURIComponent(`${shareMessage}\n\n${shareUrl}`);
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  const getPartnerPath = (path: string) => {
    // Always use /partner/ format when partner is active (from any detection method)
    if (isPartnerSite && partner) {
      return path === "/" ? `/partner/${partner.subdomain}` : `/partner/${partner.subdomain}${path}`;
    }
    // Fallback: check pathname for partner prefix
    const pathname = window.location.pathname;
    const partnerMatch = pathname.match(/^\/partner\/([^\/]+)/);
    if (partnerMatch) {
      const partnerSlug = partnerMatch[1];
      return path === "/" ? `/partner/${partnerSlug}` : `/partner/${partnerSlug}${path}`;
    }
    return path;
  };

  const navLinks = [
    { href: getPartnerPath("/"), label: t.nav.home },
    { href: getPartnerPath("/plan"), label: t.nav.plan },
    { href: getPartnerPath("/my-trips"), label: t.nav.myTrips },
    { href: getPartnerPath("/destinations"), label: t.nav.destinations },
    { href: getPartnerPath("/inspiration"), label: t.nav.inspiration },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="h-1 w-full bg-gradient-to-r from-[hsl(355,92%,49%)] via-white to-[hsl(220,100%,47%)]" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href={getPartnerPath("/")} className="flex items-center gap-2" data-testid="link-home">
              <img 
                src="/logo.png" 
                alt="Plan The Next Trip" 
                className="h-8 w-8 sm:h-9 sm:w-9 shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="font-serif text-sm sm:text-lg font-semibold tracking-tight leading-tight truncate">
                  Plan The Next Trip
                </span>
                <span className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground leading-none">
                  <PuertoRicoFlag size="sm" className="rounded-sm shadow-sm" />
                  Puerto Rico
                </span>
              </div>
            </Link>
            
            {isPartnerSite && partner && (
              <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-border">
                <Badge variant="secondary" className="text-xs">
                  Licensed to
                </Badge>
                {partner.websiteUrl ? (
                  <a 
                    href={partner.websiteUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-sm font-medium text-foreground hover:text-primary transition-colors"
                    data-testid="link-partner-website"
                  >
                    {partner.name}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-sm font-medium text-foreground" data-testid="text-partner-name">
                    {partner.name}
                  </span>
                )}
              </div>
            )}
          </div>

          <nav className="hidden items-center gap-1 md:flex" role="navigation" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Button
                key={link.href}
                asChild
                variant={location === link.href ? "secondary" : "ghost"}
                size="sm"
                data-testid={`nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="px-1.5 sm:px-3 text-xs sm:text-sm" data-testid="button-currency-selector">
                  <span className="hidden sm:inline">{currency.symbol} {currency.code}</span>
                  <span className="sm:hidden">{currency.symbol}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {currencies.map((c) => (
                  <DropdownMenuItem
                    key={c.code}
                    onClick={() => setCurrency(c)}
                    data-testid={`currency-option-${c.code.toLowerCase()}`}
                  >
                    {c.symbol} {c.code} - {c.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <div className="flex items-center border rounded-md overflow-hidden" data-testid="language-toggle">
              <Button
                variant={language === "en" ? "default" : "ghost"}
                size="sm"
                className="rounded-none px-1.5 sm:px-2 text-xs sm:text-sm"
                onClick={() => setLanguage("en")}
                data-testid="button-lang-en"
              >
                EN
              </Button>
              <Button
                variant={language === "es" ? "default" : "ghost"}
                size="sm"
                className="rounded-none px-1.5 sm:px-2 text-xs sm:text-sm"
                onClick={() => setLanguage("es")}
                data-testid="button-lang-es"
              >
                ES
              </Button>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Share this website"
                  data-testid="button-share-website"
                >
                  <Share2 className="h-4 w-4 sm:h-5 sm:w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleCopyLink} data-testid="share-copy-link">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Link
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleShareText} data-testid="share-text-message">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Text Message
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleShareEmail} data-testid="share-email">
                  <Mail className="h-4 w-4 mr-2" />
                  Email
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              data-testid="button-theme-toggle"
            >
              {theme === "light" ? (
                <Moon className="h-5 w-5" />
              ) : (
                <Sun className="h-5 w-5" />
              )}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            <Link href={`${getPartnerPath("/plan")}${getPartnerPath("/plan").includes("?") ? "&" : "?"}new=true`} className="hidden md:block">
              <Button data-testid="button-start-planning">
                {t.hero.startPlanning}
              </Button>
            </Link>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="border-t border-border py-4 md:hidden" role="navigation" aria-label="Mobile navigation">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => (
                <Button
                  key={link.href}
                  asChild
                  variant={location === link.href ? "secondary" : "ghost"}
                  className="w-full justify-start"
                  data-testid={`mobile-nav-${link.label.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  <Link href={link.href} onClick={() => setMobileMenuOpen(false)}>{link.label}</Link>
                </Button>
              ))}
              
              <div className="border-t border-border pt-3 mt-2">
                <p className="text-xs text-muted-foreground mb-2 px-4">Currency</p>
                <div className="flex flex-wrap gap-1 px-4">
                  {currencies.map((c) => (
                    <Button
                      key={c.code}
                      variant={currency.code === c.code ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => setCurrency(c)}
                      data-testid={`mobile-currency-${c.code.toLowerCase()}`}
                    >
                      {c.symbol} {c.code}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="border-t border-border pt-3 mt-2">
                <p className="text-xs text-muted-foreground mb-2 px-4">Share</p>
                <div className="flex gap-2 px-4">
                  <Button variant="outline" size="sm" onClick={handleCopyLink} data-testid="mobile-share-copy">
                    <Copy className="h-4 w-4 mr-1" /> Copy Link
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleShareText} data-testid="mobile-share-text">
                    <MessageCircle className="h-4 w-4 mr-1" /> Text
                  </Button>
                </div>
              </div>

              <Link href={`${getPartnerPath("/plan")}${getPartnerPath("/plan").includes("?") ? "&" : "?"}new=true`} onClick={() => setMobileMenuOpen(false)}>
                <Button className="mt-3 w-full" data-testid="mobile-button-start-planning">
                  {t.hero.startPlanning}
                </Button>
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
