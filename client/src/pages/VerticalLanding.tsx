import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ArrowRight, QrCode, Link2, Smartphone, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const verticalSlugs = ["airports", "hotels", "events", "schools", "cities"];
const touchpointIcons = [QrCode, Link2, Smartphone, Globe];

export function VerticalLanding() {
  const { t } = useLanguage();
  const params = useParams<{ vertical: string }>();
  const verticalSlug = params.vertical || "airports";
  
  if (!verticalSlugs.includes(verticalSlug)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">{t("verticals.notFound.title")}</h1>
          <p className="text-muted-foreground mb-6">{t("verticals.notFound.description")}</p>
          <Link href="/">
            <Button>{t("verticals.notFound.returnHome")}</Button>
          </Link>
        </div>
      </div>
    );
  }

  const problems: string[] = [];
  for (let i = 0; i < 6; i++) {
    const problem = t(`verticals.${verticalSlug}.problems.items.${i}`);
    if (problem !== `verticals.${verticalSlug}.problems.items.${i}`) {
      problems.push(problem);
    }
  }

  const buildItems: string[] = [];
  for (let i = 0; i < 6; i++) {
    const item = t(`verticals.${verticalSlug}.whatYouCanBuild.items.${i}`);
    if (item !== `verticals.${verticalSlug}.whatYouCanBuild.items.${i}`) {
      buildItems.push(item);
    }
  }

  const touchpoints: string[] = [];
  for (let i = 0; i < 4; i++) {
    const tp = t(`verticals.${verticalSlug}.ecosystem.touchpoints.${i}`);
    if (tp !== `verticals.${verticalSlug}.ecosystem.touchpoints.${i}`) {
      touchpoints.push(tp);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t(`verticals.${verticalSlug}.hero.headline`)}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t(`verticals.${verticalSlug}.hero.subheadline`)}
          </p>
          
          <div className="mt-10">
            <Link href="/for-partners">
              <Button size="lg" data-testid="button-hero-cta">
                {t("verticals.learnMore")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-problems-title">
              {t(`verticals.${verticalSlug}.problems.title`)}
            </h2>
          </div>
          
          <div className="space-y-4">
            {problems.map((problem, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-background border"
                data-testid={`problem-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{problem}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-build-title">
              {t(`verticals.${verticalSlug}.whatYouCanBuild.title`)}
            </h2>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {buildItems.map((item, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`build-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-ecosystem-title">
              {t(`verticals.${verticalSlug}.ecosystem.title`)}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t(`verticals.${verticalSlug}.ecosystem.description`)}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {touchpoints.map((touchpoint, index) => {
              const Icon = touchpointIcons[index % touchpointIcons.length];
              return (
                <Card key={index} data-testid={`touchpoint-${index}`}>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <p className="font-medium">{touchpoint}</p>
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
            {t(`verticals.${verticalSlug}.cta.headline`)}
          </h2>
          <p className="text-lg opacity-90 mb-10">
            {t(`verticals.${verticalSlug}.cta.description`)}
          </p>
          
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Button 
              asChild
              size="lg" 
              variant="secondary" 
              data-testid="button-cta-learn"
            >
              <Link href="/for-partners">
                {t("verticals.learnMore")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button 
              asChild
              size="lg" 
              variant="outline" 
              className="border-primary-foreground/30 text-primary-foreground"
              data-testid="button-cta-example"
            >
              <Link href="/example-experience">
                {t("partners.cta.startPlanning")}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default VerticalLanding;
