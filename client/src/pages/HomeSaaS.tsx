import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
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
import { ApiTeaserSection } from "@/components/ApiTeaserSection";

interface PartnerData {
  id: string;
  name: string;
  type: string;
  type_es?: string;
  location: string;
  description: string;
  description_es: string;
  features: string[];
  features_es: string[];
  branding: { primaryColor: string; accentColor: string };
  category?: string;
}

interface PartnerListItem {
  id: string;
  path: string;
  category: string;
}

const categoryLabels: Record<string, Record<string, string>> = {
  en: {
    Tourism: "Tourism",
    Hospitality: "Hospitality",
    Transportation: "Transportation"
  },
  es: {
    Tourism: "Turismo",
    Hospitality: "Hospitalidad",
    Transportation: "Transporte"
  }
};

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
  const { t, language } = useLanguage();
  const [partnerData, setPartnerData] = useState<PartnerData[]>([]);

  useEffect(() => {
    async function loadPartners() {
      try {
        const listRes = await fetch("/partners/partners.json");
        const partnerList: PartnerListItem[] = await listRes.json();

        const loadedPartners: PartnerData[] = [];
        for (const partner of partnerList) {
          const dataRes = await fetch(partner.path);
          const data = await dataRes.json();
          loadedPartners.push({ ...data, category: partner.category });
        }
        setPartnerData(loadedPartners);
      } catch (err) {
        console.error("Error loading partners:", err);
      }
    }
    loadPartners();
  }, []);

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
      <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-muted isolate">
        <div className="absolute inset-0 opacity-30 overflow-hidden pointer-events-none -z-10">
          <div className="absolute top-32 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/30 rounded-full blur-xl scale-150" />
              <img 
                src="/logo.png" 
                alt="Plan The Next Trip" 
                className="relative h-24 w-24 sm:h-32 sm:w-32 drop-shadow-lg"
                data-testid="hero-logo"
              />
            </div>
          </div>
          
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
            <Link href="/demo">
              <Button size="lg" data-testid="button-try-demo">
                {t("sharedJourneyDemoButton")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <a href="#section-partner-showcase">
              <Button size="lg" variant="outline" data-testid="button-explore-partners">
                {t("homeSaas.explorePartners")}
              </Button>
            </a>
            <a href="#section-how-it-works">
              <Button size="lg" variant="outline" data-testid="button-see-how-it-works">
                <Play className="mr-2 h-5 w-5" />
                {t("homeSaas.seeHowItWorks")}
              </Button>
            </a>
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

      <section id="section-how-it-works" className="py-20 px-6" data-testid="section-how-it-works">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {t("forPartners.howItWorksTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("forPartners.howItWorksSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {["signUp", "customize", "deploy", "analyze"].map((step, index) => (
              <div key={step} className="text-center" data-testid={`step-${step}`}>
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-xl">
                  {index + 1}
                </div>
                <h3 className="font-semibold mb-2">{t(`forPartners.steps.${step}.title`)}</h3>
                <p className="text-sm text-muted-foreground">{t(`forPartners.steps.${step}.description`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30" data-testid="section-use-cases">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {t("forPartners.useCasesTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("forPartners.useCasesSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {["airport", "hotel", "conference", "school"].map((useCase) => (
              <Card key={useCase} className="hover-elevate" data-testid={`use-case-${useCase}`}>
                <CardHeader>
                  <CardTitle className="text-lg">{t(`forPartners.useCases.${useCase}.title`)}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{t(`forPartners.useCases.${useCase}.scenario`)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-gradient-to-br from-primary/5 to-primary/10" data-testid="section-demo">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 mb-6">
            <Play className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{language === "es" ? "Experimenta la Plataforma" : "Experience the Platform"}</span>
          </div>
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4">
            {language === "es" ? "Explora una Experiencia de Ejemplo" : "Explore an Example Experience"}
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            {language === "es" 
              ? "Mira como nuestros socios usan la plataforma para crear experiencias memorables para sus visitantes."
              : "See how our partners use the platform to create memorable experiences for their visitors."}
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" data-testid="button-view-example">
              <Link href="/example-experience">
                <Globe className="mr-2 h-5 w-5" />
                {t("partners.cta.planTrip")}
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 px-6" data-testid="section-shared-journeys">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-6">
              <Users className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{language === "es" ? "Colaboración" : "Collaboration"}</span>
            </div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4">
              {t("homepage.group.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("homepage.group.subtitle")}
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5].map((num) => (
              <div 
                key={num} 
                className={`flex items-start gap-3 p-4 rounded-lg bg-muted/50 ${num === 5 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
              >
                <Check className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  {t(`homepage.group.point${num}`)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="section-partner-showcase" className="py-20 px-6 bg-muted/30" data-testid="section-partner-showcase">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {t("homeSaas.partnersShowcase.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("homeSaas.partnersShowcase.subtitle")}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-12">
            {partnerData.map((partner) => (
              <Link key={partner.id} href={`/partner/${partner.id}`}>
                <Card className="h-full hover-elevate cursor-pointer" data-testid={`partner-card-${partner.id}`}>
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div 
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                        style={{ backgroundColor: partner.branding?.primaryColor ? `hsl(${partner.branding.primaryColor})` : 'hsl(var(--primary))' }}
                      >
                        {partner.name.charAt(0)}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{partner.name}</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                          {partner.category ? categoryLabels[language][partner.category] : (language === "es" ? (partner.type_es || partner.type) : partner.type)}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      {language === "es" ? partner.description_es : partner.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-serif text-3xl font-bold text-center mb-6" data-testid="section-all-partners-title">
            {t("homeSaas.partnersShowcase.exploreAll")}
          </h2>
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 mb-10">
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
          
          <div className="text-center pt-6 border-t border-border">
            <h3 className="font-serif text-xl font-bold mb-3">
              {t("homeSaas.becomePartner.title")}
            </h3>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto text-sm">
              {t("homeSaas.becomePartner.description")}
            </p>
            <Link href="/partner-login">
              <Button data-testid="button-become-partner">
                {t("homeSaas.becomePartner.button")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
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

      <ApiTeaserSection />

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
