import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const tierKeys = ["starter", "growth", "enterprise"];
const tierVariants: ("outline" | "default")[] = ["outline", "default", "outline"];
const tierPopular = [false, true, false];

export function Pricing() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("pricing.headline")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("pricing.subheadline")}
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-3">
            {tierKeys.map((key, index) => {
              const features: string[] = [];
              for (let i = 0; i < 10; i++) {
                const feature = t(`pricing.tiers.${key}.features.${i}`);
                if (feature !== `pricing.tiers.${key}.features.${i}`) {
                  features.push(feature);
                }
              }
              
              return (
                <Card 
                  key={key} 
                  className={`relative flex flex-col ${tierPopular[index] ? 'border-primary shadow-lg' : ''}`}
                  data-testid={`pricing-tier-${key}`}
                >
                  {tierPopular[index] && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      {t("pricing.mostPopular")}
                    </Badge>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">{t(`pricing.tiers.${key}.name`)}</CardTitle>
                    <div className="mt-4">
                      <span className="text-4xl font-bold">{t(`pricing.tiers.${key}.price`)}</span>
                      <span className="text-muted-foreground">{t(`pricing.tiers.${key}.period`)}</span>
                    </div>
                    <CardDescription className="mt-4">
                      {t(`pricing.tiers.${key}.bestFor`)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <ul className="space-y-3">
                      {features.map((feature, featureIndex) => (
                        <li key={featureIndex} className="flex items-start gap-3">
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Link href={key === "enterprise" ? "/contact" : "/partner-login"} className="w-full">
                      <Button 
                        variant={tierVariants[index]} 
                        className="w-full" 
                        size="lg"
                        data-testid={`button-${key}-cta`}
                      >
                        {t(`pricing.tiers.${key}.cta`)}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-muted/30">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="closing-headline">
            {t("pricing.closingTitle")}
          </h2>
          
          <p className="mt-6 text-lg text-muted-foreground">
            {t("pricing.closingText")}
          </p>
          
          <div className="mt-10">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-final-cta">
                {t("pricing.startTrial")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Pricing;
