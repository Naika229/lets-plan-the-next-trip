import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plane,
  Building2,
  Calendar,
  GraduationCap,
  Building,
  Check,
  ArrowRight,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const verticalIcons = [Plane, Building2, Calendar, GraduationCap, Building];
const verticalKeys = ["airports", "hotels", "events", "schools", "cities"];
const useCaseKeys = ["airport", "hotel", "conference", "school"];
const stepKeys = ["signUp", "customize", "deploy", "analyze"];

export function ForPartners() {
  const { t } = useLanguage();

  const benefits = [
    t("forPartners.benefits.0"),
    t("forPartners.benefits.1"),
    t("forPartners.benefits.2"),
    t("forPartners.benefits.3"),
    t("forPartners.benefits.4"),
    t("forPartners.benefits.5"),
    t("forPartners.benefits.6"),
    t("forPartners.benefits.7"),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("forPartners.headline")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("forPartners.subheadline")}
          </p>
          
        </div>
      </section>

      <section id="how-it-works" className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-how-it-works-title">
              {t("forPartners.howItWorksTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("forPartners.howItWorksSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stepKeys.map((key, index) => (
              <div key={key} className="text-center" data-testid={`step-${index}`}>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
                  {t(`forPartners.steps.${key}.number`)}
                </div>
                <h3 className="font-semibold text-lg mb-2">{t(`forPartners.steps.${key}.title`)}</h3>
                <p className="text-sm text-muted-foreground">{t(`forPartners.steps.${key}.description`)}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-12 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login" asChild>
              <Button size="lg" data-testid="button-get-started">
                {t("forPartners.getStarted")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/example-experience" asChild>
              <Button size="lg" variant="outline" data-testid="button-example-experience">
                {t("partners.cta.startPlanning")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-verticals-title">
              {t("forPartners.verticalsTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("forPartners.verticalsSubtitle")}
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
                    <h3 className="font-semibold mb-2">{t(`forPartners.verticals.${key}.title`)}</h3>
                    <p className="text-sm text-muted-foreground">{t(`forPartners.verticals.${key}.description`)}</p>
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
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-benefits-title">
              {t("forPartners.benefitsTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("forPartners.benefitsSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`benefit-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="use-cases" className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-use-cases-title">
              {t("forPartners.useCasesTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("forPartners.useCasesSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {useCaseKeys.map((key, index) => (
              <Card key={key} data-testid={`use-case-${index}`}>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">{t(`forPartners.useCases.${key}.title`)}</h3>
                  <p className="text-muted-foreground">{t(`forPartners.useCases.${key}.scenario`)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForPartners;
