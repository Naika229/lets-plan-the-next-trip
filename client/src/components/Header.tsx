import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-context";
import { Menu, X, ChevronDown, Plane, Building, Calendar, GraduationCap, MapPin, Bot, Layers, Globe, Languages, QrCode, BarChart3, ArrowLeft, LayoutDashboard, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import { ThemeSwitcher, ThemeSwitcherMobile } from "@/components/ThemeSwitcher";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePartner } from "@/contexts/PartnerContext";
import { cn } from "@/lib/utils";

export function Header() {
  const { theme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { partner, isPartnerSite, getPartnerLink } = usePartner();
  const [location, setLocation] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdminStatus = () => {
      const adminToken = localStorage.getItem("admin_token");
      setIsAdmin(!!adminToken);
    };
    checkAdminStatus();
    window.addEventListener("storage", checkAdminStatus);
    return () => window.removeEventListener("storage", checkAdminStatus);
  }, []);

  const platformItems = [
    { href: "/platform", label: t("nav.platformMenu.overview"), icon: Layers },
    { href: "/ai-features", label: t("nav.platformMenu.ai"), icon: Bot },
    { href: "/platform/multi-tenant", label: t("nav.platformMenu.multiTenant"), icon: Globe },
    { href: "/platform/white-label", label: t("nav.platformMenu.whiteLabel"), icon: Layers },
    { href: "/platform/bilingual", label: t("nav.platformMenu.bilingual"), icon: Languages },
    { href: "/platform/qr", label: t("nav.platformMenu.qr"), icon: QrCode },
    { href: "/platform/analytics", label: t("nav.platformMenu.analytics"), icon: BarChart3 },
  ];

  const solutionItems = [
    { href: "/solutions/airports", label: t("nav.solutionsMenu.airports"), icon: Plane },
    { href: "/solutions/hotels", label: t("nav.solutionsMenu.hotels"), icon: Building },
    { href: "/solutions/events", label: t("nav.solutionsMenu.events"), icon: Calendar },
    { href: "/solutions/schools", label: t("nav.solutionsMenu.schools"), icon: GraduationCap },
    { href: "/solutions/cities", label: t("nav.solutionsMenu.cities"), icon: MapPin },
  ];

  const partnerItems = [
    { href: "/for-partners", label: t("nav.partnersMenu.forPartners") },
    { href: "/for-partners#how-it-works", label: t("nav.partnersMenu.howItWorks") },
    { href: "/for-partners#use-cases", label: t("nav.partnersMenu.useCases") },
    { href: "/partner-login", label: t("nav.partnersMenu.partnerLogin") },
  ];

  const partnerHomeUrl = getPartnerLink("/");
  const partnerPlanUrl = getPartnerLink("/example-experience");

  if (isPartnerSite && partner) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <a 
                href="/" 
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                data-testid="link-back-to-main"
                onClick={() => {
                  sessionStorage.removeItem("activePartner");
                }}
              >
                <ArrowLeft className="h-3 w-3" />
                <span className="hidden sm:inline">{t("nav.mainSite")}</span>
              </a>
              <div className="h-4 w-px bg-border" />
              <Link 
                href={partnerHomeUrl} 
                className="group flex items-center gap-2 sm:gap-3 py-1 px-2 -ml-1 rounded-lg transition-all duration-200 hover:bg-accent/50" 
                data-testid="link-partner-home"
              >
                {partner.branding?.logoUrl ? (
                  <img 
                    src={partner.branding.logoUrl} 
                    alt={partner.name} 
                    className="h-9 sm:h-11 max-w-[160px] object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-200"
                    style={{ imageRendering: 'crisp-edges' }}
                  />
                ) : (
                  <span className="font-serif text-base sm:text-xl font-bold tracking-tight leading-tight text-foreground">
                    {partner.name}
                  </span>
                )}
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center border rounded-md overflow-hidden">
                <button
                  onClick={() => setLanguage("en")}
                  className={cn(
                    "px-2 py-1 text-xs font-medium transition-colors",
                    language === "en" 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-background hover:bg-muted"
                  )}
                  data-testid="button-language-en"
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage("es")}
                  className={cn(
                    "px-2 py-1 text-xs font-medium transition-colors",
                    language === "es" 
                      ? "bg-primary text-primary-foreground" 
                      : "bg-background hover:bg-muted"
                  )}
                  data-testid="button-language-es"
                >
                  ES
                </button>
              </div>

              <ThemeSwitcher data-testid="button-theme-toggle" />

              <Button asChild variant="outline" size="sm" className="hidden sm:flex">
                <Link href={getPartnerLink("/partner-login")} data-testid="link-partner-dashboard">
                  <LayoutDashboard className="h-4 w-4 mr-1" />
                  Dashboard
                </Link>
              </Button>

              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
                data-testid="button-mobile-menu"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>

          {mobileMenuOpen && (
            <nav className="absolute left-0 right-0 top-16 border-t border-border py-4 lg:hidden bg-background z-50 shadow-lg" role="navigation">
              <div className="flex flex-col gap-3 px-4">
                <Button asChild variant="default" className="w-full">
                  <Link 
                    href={partnerPlanUrl}
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-plan-trip"
                  >
                    <Plane className="h-4 w-4 mr-1" />
                    {t("nav.plan")}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link 
                    href={getPartnerLink("/partner-login")}
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-dashboard"
                  >
                    <LayoutDashboard className="h-4 w-4 mr-1" />
                    Dashboard
                  </Link>
                </Button>
                <ThemeSwitcherMobile />
              </div>
            </nav>
          )}
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center">
            <Link 
              href="/" 
              className="group flex items-center gap-3 sm:gap-4 py-1 px-2 -ml-2 rounded-lg transition-all duration-200 hover:bg-accent/50" 
              data-testid="link-home"
            >
              <div className="relative flex-shrink-0">
                <div className="absolute inset-0 bg-primary/15 rounded-full blur-md scale-110 group-hover:bg-primary/25 group-hover:scale-125 transition-all duration-300" />
                <img 
                  src="/logo.png" 
                  alt={t("brand.name")} 
                  className="relative h-10 w-10 sm:h-11 sm:w-11 md:h-12 md:w-12 object-contain drop-shadow-lg group-hover:scale-105 transition-transform duration-200"
                  style={{ imageRendering: 'crisp-edges' }}
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-lg sm:text-xl md:text-2xl font-bold tracking-tight leading-none text-foreground">
                  {t("brand.name")}
                </span>
                <span className="hidden md:block text-[10px] text-muted-foreground font-medium tracking-wide uppercase">
                  {t("brand.tagline") || "Trip Planning Platform"}
                </span>
              </div>
            </Link>
          </div>

          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList>
              <NavigationMenuItem>
                <NavigationMenuTrigger data-testid="nav-platform">
                  {t("nav.platform")}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-1 p-4 md:w-[500px] md:grid-cols-2">
                    {platformItems.map((item) => (
                      <li key={item.href}>
                        <NavigationMenuLink asChild>
                          <Link
                            href={item.href}
                            className={cn(
                              "flex items-center gap-3 select-none rounded-md p-3 leading-none no-underline outline-none transition-colors hover-elevate",
                              location === item.href && "bg-accent"
                            )}
                            data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <item.icon className="h-5 w-5 text-muted-foreground" />
                            <span className="text-sm font-medium">{item.label}</span>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger data-testid="nav-solutions">
                  {t("nav.solutions")}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[400px] gap-1 p-4 md:w-[500px] md:grid-cols-2">
                    {solutionItems.map((item) => (
                      <li key={item.href}>
                        <NavigationMenuLink asChild>
                          <Link
                            href={item.href}
                            className={cn(
                              "flex items-center gap-3 select-none rounded-md p-3 leading-none no-underline outline-none transition-colors hover-elevate",
                              location === item.href && "bg-accent"
                            )}
                            data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <item.icon className="h-5 w-5 text-muted-foreground" />
                            <span className="text-sm font-medium">{item.label}</span>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger data-testid="nav-partners">
                  {t("nav.partners")}
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="grid w-[250px] gap-1 p-4">
                    {partnerItems.map((item) => (
                      <li key={item.href}>
                        <NavigationMenuLink asChild>
                          <Link
                            href={item.href}
                            className={cn(
                              "block select-none rounded-md p-3 leading-none no-underline outline-none transition-colors hover-elevate",
                              location === item.href && "bg-accent"
                            )}
                            data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            <span className="text-sm font-medium">{item.label}</span>
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/pricing"
                    className={cn(
                      "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover-elevate focus:outline-none disabled:pointer-events-none disabled:opacity-50",
                      location === "/pricing" && "bg-accent"
                    )}
                    data-testid="nav-pricing"
                  >
                    {t("nav.pricing")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/demo"
                    className={cn(
                      "group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover-elevate focus:outline-none disabled:pointer-events-none disabled:opacity-50",
                      location === "/demo" && "bg-accent"
                    )}
                    data-testid="nav-demo"
                  >
                    {t("nav.demo")}
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button 
              asChild
              size="sm" 
              variant="outline"
              className="hidden sm:flex"
              data-testid="button-example-experience"
            >
              <Link href="/example-experience">
                <Plane className="h-4 w-4 mr-1" />
                {t("nav.exampleExperience")}
              </Link>
            </Button>
            <Button 
              asChild
              size="sm" 
              variant="default"
              className="hidden sm:flex"
              data-testid="button-start-trial"
            >
              <Link href="/for-partners">
                {t("nav.startTrial")}
              </Link>
            </Button>
            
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

            <ThemeSwitcher data-testid="button-theme-toggle" />

            {isAdmin && (
              <Button
                asChild
                size="icon"
                variant="outline"
                className="hidden sm:flex"
                data-testid="button-admin-panel"
              >
                <a href="/admin/admin.html">
                  <Shield className="h-4 w-4" />
                </a>
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="absolute left-0 right-0 top-16 border-t border-border py-4 lg:hidden bg-background z-50 max-h-[calc(100vh-4rem)] overflow-y-auto shadow-lg pb-safe" role="navigation" aria-label="Mobile navigation">
            <div className="flex flex-col gap-2">
              <div className="px-4 py-2 flex flex-col gap-2">
                <Button asChild variant="default" className="w-full">
                  <Link 
                    href="/for-partners" 
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-start-trial"
                  >
                    {t("nav.startTrial")}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full">
                  <Link 
                    href="/example-experience" 
                    onClick={() => setMobileMenuOpen(false)}
                    data-testid="mobile-nav-example-experience"
                  >
                    <Plane className="h-4 w-4 mr-1" />
                    {t("nav.exampleExperience")}
                  </Link>
                </Button>
              </div>

              <div className="px-4 py-3 border-t border-border bg-muted/50">
                <ThemeSwitcherMobile />
              </div>
              
              <div className="px-4 py-2 border-t border-border">
                <p className="text-sm font-semibold text-muted-foreground mb-2">{t("nav.platform")}</p>
                <div className="flex flex-col gap-1 pl-2">
                  {platformItems.map((item) => (
                    <Link 
                      key={item.href}
                      href={item.href} 
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 py-2 text-sm hover-elevate rounded-md px-2"
                      data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="px-4 py-2 border-t border-border">
                <p className="text-sm font-semibold text-muted-foreground mb-2">{t("nav.solutions")}</p>
                <div className="flex flex-col gap-1 pl-2">
                  {solutionItems.map((item) => (
                    <Link 
                      key={item.href}
                      href={item.href} 
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 py-2 text-sm hover-elevate rounded-md px-2"
                      data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="px-4 py-2 border-t border-border">
                <p className="text-sm font-semibold text-muted-foreground mb-2">{t("nav.partners")}</p>
                <div className="flex flex-col gap-1 pl-2">
                  {partnerItems.map((item) => (
                    <Link 
                      key={item.href}
                      href={item.href} 
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2 text-sm hover-elevate rounded-md px-2 block"
                      data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="px-4 py-2 border-t border-border flex flex-col gap-1">
                <Link 
                  href="/pricing" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-medium hover-elevate rounded-md px-2"
                  data-testid="mobile-nav-pricing"
                >
                  {t("nav.pricing")}
                </Link>
                <Link 
                  href="/demo" 
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2 text-sm font-medium hover-elevate rounded-md px-2"
                  data-testid="mobile-nav-demo"
                >
                  {t("nav.demo")}
                </Link>
              </div>

              <div className="h-16"></div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
