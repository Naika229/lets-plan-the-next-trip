import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Plane,
  Calendar,
  Building2,
  Tent,
  Ship,
  Sparkles,
  ArrowRight,
  Users,
  Globe,
  Zap,
  Shield,
  BarChart3,
  Check,
  Play,
  Lock,
  Layers,
  Bot,
  Home,
  MapPin,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { partners } from "@shared/partners";

const verticalIcons = [Plane, Calendar, Building2, Tent, Ship];
const verticalKeys = [
  "destinationMarketing",
  "eventsConferences",
  "hospitalityResorts",
  "outdoorAdventure",
  "cruiseTours",
];

const featureIcons = [Bot, Layers, Globe, BarChart3, Lock];
const featureKeys = ["aiPowered", "multiTenant", "globallyScalable", "analyticsBuiltIn", "enterpriseSecurity"];

const valuePropIcons = [Zap, Users, Shield];
const valuePropKeys = ["launchFast", "builtForTeams", "enterpriseReliability"];

export function HomeSaaS() {
  const { t, language, setLanguage } = useLanguage();

  const capabilities = [
    t("homeSaas.capabilities.0"),
    t("homeSaas.capabilities.1"),
    t("homeSaas.capabilities.2"),
    t("homeSaas.capabilities.3"),
    t("homeSaas.capabilities.4"),
    t("homeSaas.capabilities.5"),
    t("homeSaas.capabilities.6"),
    t("homeSaas.capabilities.7"),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-muted">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{t("homeSaas.badge")}</span>
          </div>
          
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl" data-testid="hero-headline">
            {t("homeSaas.headline")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("homeSaas.subheadline")}
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-start-trial">
                {t("homeSaas.startTrial")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/demo">
              <Button size="lg" variant="outline" data-testid="button-watch-demo">
                <Play className="mr-2 h-5 w-5" />
                {t("homeSaas.watchDemo")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-verticals-title">
              {t("homeSaas.verticalsTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("homeSaas.verticalsSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {verticalKeys.map((key, index) => {
              const Icon = verticalIcons[index];
              return (
                <Card key={key} className="text-center hover-elevate" data-testid={`card-vertical-${index}`}>
                  <CardContent className="pt-6">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{t(`homeSaas.verticals.${key}.title`)}</h3>
                    <p className="text-sm text-muted-foreground">{t(`homeSaas.verticals.${key}.description`)}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-capabilities-title">
              {t("homeSaas.capabilitiesTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("homeSaas.capabilitiesSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {capabilities.map((capability, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`capability-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{capability}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-features-title">
              {t("homeSaas.featuresTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("homeSaas.featuresSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {featureKeys.map((key, index) => {
              const Icon = featureIcons[index];
              return (
                <div key={key} className="text-center" data-testid={`feature-${index}`}>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{t(`homeSaas.features.${key}.title`)}</h3>
                  <p className="text-sm text-muted-foreground">{t(`homeSaas.features.${key}.description`)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-5 text-center bg-gradient-to-r from-[#0052cc] to-[#007fff] text-white">
        <div className="mx-auto max-w-[700px]">
          <h2 className="font-serif text-5xl font-bold mb-5" data-testid="section-partners-title">
            {t("homeSaas.partnersShowcase.title")}
          </h2>
          <p className="text-xl opacity-90 mb-8">
            {t("homeSaas.partnersShowcase.subtitle")}
          </p>
          
          <div className="inline-flex gap-2 bg-white/10 rounded-full p-1" data-testid="language-toggle">
            <button
              onClick={() => setLanguage("en")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                language === "en" ? "bg-white text-[#0052cc]" : "text-white/80 hover:text-white"
              }`}
              data-testid="button-lang-en"
            >
              English
            </button>
            <button
              onClick={() => setLanguage("es")}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                language === "es" ? "bg-white text-[#0052cc]" : "text-white/80 hover:text-white"
              }`}
              data-testid="button-lang-es"
            >
              Español
            </button>
          </div>
        </div>
      </section>
      
      <div className="overflow-x-auto whitespace-nowrap p-5 bg-muted/50">
        <div className="inline-flex gap-5">
          <div className="bg-card p-5 px-8 rounded-xl shadow-md font-semibold min-w-[250px] text-foreground">
            Casa del Sol Airbnb
          </div>
          <div className="bg-card p-5 px-8 rounded-xl shadow-md font-semibold min-w-[250px] text-foreground">
            New Haven Regional Airport
          </div>
          <div className="bg-card p-5 px-8 rounded-xl shadow-md font-semibold min-w-[250px] text-foreground">
            Santa Isabel Tourism Board
          </div>
        </div>
      </div>
      
      <section className="py-16 px-5 text-center">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="font-serif text-3xl font-bold mb-3" data-testid="featured-partners-title">
            {t("homeSaas.partnersShowcase.featuredTitle")}
          </h2>
          <p className="text-lg text-muted-foreground mb-10">
            {t("homeSaas.partnersShowcase.featuredSubtitle")}
          </p>
          
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <Link href="/partner/airbnb">
              <div 
                className="bg-card rounded-xl overflow-hidden text-left border border-border shadow-md transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg cursor-pointer h-full"
                data-testid="partner-card-airbnb"
              >
                <div className="h-40 bg-gradient-to-br from-[#FF5A5F] to-[#FF385C] flex items-center justify-center">
                  <Home className="h-16 w-16 text-white opacity-80" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">Casa del Sol Airbnb</h3>
                  <p className="text-base text-muted-foreground mb-4">
                    {t("homeSaas.partnersShowcase.airbnb.description")}
                  </p>
                  <span className="inline-block bg-muted px-3 py-1.5 rounded-full text-sm font-semibold text-foreground">
                    {t("homeSaas.partnersShowcase.airbnb.tag")}
                  </span>
                </div>
              </div>
            </Link>
            
            <Link href="/partner/tweed">
              <div 
                className="bg-card rounded-xl overflow-hidden text-left border border-border shadow-md transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg cursor-pointer h-full"
                data-testid="partner-card-airport"
              >
                <div className="h-40 bg-gradient-to-br from-[#0052cc] to-[#007fff] flex items-center justify-center">
                  <Plane className="h-16 w-16 text-white opacity-80" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">Tweed New Haven Airport</h3>
                  <p className="text-base text-muted-foreground mb-4">
                    {t("homeSaas.partnersShowcase.airport.description")}
                  </p>
                  <span className="inline-block bg-muted px-3 py-1.5 rounded-full text-sm font-semibold text-foreground">
                    {t("homeSaas.partnersShowcase.airport.tag")}
                  </span>
                </div>
              </div>
            </Link>
            
            <Link href="/partner/santaisabel">
              <div 
                className="bg-card rounded-xl overflow-hidden text-left border border-border shadow-md transition-all duration-200 hover:-translate-y-1.5 hover:shadow-lg cursor-pointer h-full"
                data-testid="partner-card-santaisabel"
              >
                <div className="h-40 bg-gradient-to-br from-[#10B981] to-[#059669] flex items-center justify-center">
                  <MapPin className="h-16 w-16 text-white opacity-80" />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-2">Santa Isabel Tourism Board</h3>
                  <p className="text-base text-muted-foreground mb-4">
                    {t("homeSaas.partnersShowcase.santaisabel.description")}
                  </p>
                  <span className="inline-block bg-muted px-3 py-1.5 rounded-full text-sm font-semibold text-foreground">
                    {t("homeSaas.partnersShowcase.santaisabel.tag")}
                  </span>
                </div>
              </div>
            </Link>
          </div>
          
          <div className="mt-10 text-center text-muted-foreground" data-testid="powered-by">
            <p>{t("homeSaas.partnersShowcase.poweredBy")} <strong className="text-foreground">Plan The Next Trip</strong></p>
          </div>
        </div>
      </section>

      <section className="py-16 px-5 bg-muted/30">
        <div className="mx-auto max-w-[1100px]">
          <h2 className="font-serif text-3xl font-bold text-center mb-10" data-testid="section-all-partners-title">
            {t("homeSaas.partnersShowcase.exploreAll")}
          </h2>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {partners.map((partner) => (
              <Link key={partner.id} href={`/partner/${partner.id}`}>
                <div 
                  className="bg-card rounded-lg p-4 text-center border border-border shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer"
                  data-testid={`partner-tile-${partner.id}`}
                >
                  <div 
                    className="w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-white font-bold text-lg"
                    style={{ backgroundColor: `hsl(${partner.branding.primaryColor})` }}
                  >
                    {partner.name.charAt(0)}
                  </div>
                  <p className="text-sm font-medium truncate">{partner.name}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-value-props-title">
              {t("homeSaas.valuePropsTitle")}
            </h2>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2">
            {valuePropKeys.map((key, index) => {
              const Icon = valuePropIcons[index];
              return (
                <Card key={key} data-testid={`value-prop-${index}`}>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{t(`homeSaas.valueProps.${key}.title`)}</h3>
                      <p className="text-muted-foreground">{t(`homeSaas.valueProps.${key}.description`)}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="section-cta-title">
            {t("homeSaas.ctaTitle")}
          </h2>
          <p className="text-lg opacity-90 mb-10">
            {t("homeSaas.ctaSubtitle")}
          </p>
          
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login">
              <Button 
                size="lg" 
                variant="secondary" 
                data-testid="button-cta-trial"
              >
                {t("homeSaas.ctaTrialButton")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-primary-foreground/30 text-primary-foreground"
                data-testid="button-cta-contact"
              >
                {t("homeSaas.ctaContactButton")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomeSaaS;
