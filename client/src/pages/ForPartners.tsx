import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Check,
  ArrowRight,
  Users,
  Layers,
  ExternalLink,
  Building,
  Plane,
  MapPin,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function ForPartners() {
  const { t } = useLanguage();

  const whyPoints = [
    t("partners.why.point1"),
    t("partners.why.point2"),
    t("partners.why.point3"),
    t("partners.why.point4"),
    t("partners.why.point5"),
    t("partners.why.point6"),
  ];

  const buildPoints = [
    t("partners.build.point1"),
    t("partners.build.point2"),
    t("partners.build.point3"),
    t("partners.build.point4"),
    t("partners.build.point5"),
    t("partners.build.point6"),
  ];

  const groupPoints = [
    t("partners.group.point1"),
    t("partners.group.point2"),
    t("partners.group.point3"),
    t("partners.group.point4"),
  ];

  const multiPoints = [
    t("partners.multi.point1"),
    t("partners.multi.point2"),
    t("partners.multi.point3"),
    t("partners.multi.point4"),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("partners.hero.title")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("partners.hero.subtitle")}
          </p>
          
          <div className="mt-10">
            <Button asChild size="lg" data-testid="button-hero-cta">
              <Link href="/example-experience">
                {t("partners.hero.cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>

          <div className="mt-16">
            <p className="text-sm text-muted-foreground/80 mb-8 uppercase tracking-wider font-semibold">
              {t("partners.hero.livePartners") || "Live Partner Experiences"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto">
              <a 
                href="/p/oterovillage" 
                className="group relative flex flex-col items-center gap-3 p-6 rounded-xl bg-card/90 backdrop-blur-sm border-2 border-border hover:border-primary hover:shadow-lg hover:shadow-primary/10 transition-all duration-300"
                data-testid="link-partner-otero"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Building className="h-6 w-6 text-primary" />
                </div>
                <span className="font-semibold text-lg">Otero Village</span>
                <span className="text-xs text-muted-foreground">Boutique Hospitality</span>
                <ExternalLink className="absolute top-4 right-4 h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </a>
              <a 
                href="/p/tweed" 
                className="group relative flex flex-col items-center gap-3 p-6 rounded-xl bg-card/90 backdrop-blur-sm border-2 border-border hover:border-primary hover:shadow-lg hover:shadow-primary/10 transition-all duration-300"
                data-testid="link-partner-tweed"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <Plane className="h-6 w-6 text-primary" />
                </div>
                <span className="font-semibold text-lg">Tweed Airport</span>
                <span className="text-xs text-muted-foreground">Regional Airport</span>
                <ExternalLink className="absolute top-4 right-4 h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </a>
              <a 
                href="/p/santaisabel" 
                className="group relative flex flex-col items-center gap-3 p-6 rounded-xl bg-card/90 backdrop-blur-sm border-2 border-border hover:border-primary hover:shadow-lg hover:shadow-primary/10 transition-all duration-300"
                data-testid="link-partner-santaisabel"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <span className="font-semibold text-lg">Santa Isabel</span>
                <span className="text-xs text-muted-foreground">Municipal Tourism</span>
                <ExternalLink className="absolute top-4 right-4 h-4 w-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-why-title">
              {t("partners.why.title")}
            </h2>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {whyPoints.map((point, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-background border"
                data-testid={`why-point-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-build-title">
              {t("partners.build.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("partners.build.description")}
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {buildPoints.map((point, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`build-point-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Users className="h-7 w-7 text-primary" />
            </div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-group-title">
              {t("partners.group.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("partners.group.description")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {groupPoints.map((point, index) => (
              <Card key={index} data-testid={`group-point-${index}`}>
                <CardContent className="pt-6 text-center">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 mx-auto mb-3">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-medium text-sm">{point}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Layers className="h-7 w-7 text-primary" />
            </div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-multi-title">
              {t("partners.multi.title")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("partners.multi.description")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {multiPoints.map((point, index) => (
              <Card key={index} data-testid={`multi-point-${index}`}>
                <CardContent className="pt-6 text-center">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20 mx-auto mb-3">
                    <Check className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-medium text-sm">{point}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-10" data-testid="section-cta-title">
            {t("partners.cta.title")}
          </h2>
          
          <Button 
            asChild
            size="lg" 
            variant="secondary" 
            data-testid="button-cta-example"
          >
            <Link href="/example-experience">
              {t("partners.cta.button")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

export default ForPartners;
