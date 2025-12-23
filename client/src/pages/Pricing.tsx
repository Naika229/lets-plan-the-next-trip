import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface TierConfig {
  key: string;
  variant: "outline" | "default";
  popular: boolean;
  featureCount: number;
  ctaLink: string;
}

const tiers: TierConfig[] = [
  { key: "starter", variant: "outline", popular: false, featureCount: 5, ctaLink: "/for-partners" },
  { key: "growth", variant: "default", popular: true, featureCount: 6, ctaLink: "/contact" },
  { key: "enterprise", variant: "outline", popular: false, featureCount: 7, ctaLink: "mailto:letsplanthenexttrip@gmail.com" },
];

export function Pricing() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="pricing-title">
            {t("pricing.title")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="pricing-subtitle">
            {t("pricing.subtitle")}
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-3">
            {tiers.map((tier) => {
              const features: string[] = [];
              for (let i = 1; i <= tier.featureCount; i++) {
                const feature = t(`pricing.${tier.key}.feature${i}`);
                if (feature !== `pricing.${tier.key}.feature${i}`) {
                  features.push(feature);
                }
              }
              
              return (
                <Card 
                  key={tier.key} 
                  className={`relative flex flex-col ${tier.popular ? 'border-primary shadow-lg' : ''}`}
                  data-testid={`pricing-tier-${tier.key}`}
                >
                  {tier.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                      {t("pricing.mostPopular")}
                    </Badge>
                  )}
                  <CardHeader className="text-center">
                    <CardTitle className="text-2xl">{t(`pricing.${tier.key}.title`)}</CardTitle>
                    <CardDescription className="mt-4">
                      {t(`pricing.${tier.key}.description`)}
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
                    {tier.ctaLink.startsWith("mailto:") ? (
                      <Button 
                        asChild
                        variant={tier.variant} 
                        className="w-full" 
                        size="lg"
                        data-testid={`button-${tier.key}-cta`}
                      >
                        <a href={tier.ctaLink}>
                          {t(`pricing.${tier.key}.cta`)}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    ) : (
                      <Button 
                        asChild
                        variant={tier.variant} 
                        className="w-full" 
                        size="lg"
                        data-testid={`button-${tier.key}-cta`}
                      >
                        <Link href={tier.ctaLink}>
                          {t(`pricing.${tier.key}.cta`)}
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-muted/30">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="pricing-closing-title">
            {t("pricing.closingTitle")}
          </h2>
          
          <p className="mt-6 text-lg text-muted-foreground">
            {t("pricing.closingText")}
          </p>
          
          <div className="mt-10">
            <Button asChild size="lg" data-testid="button-pricing-contact">
              <Link href="/contact">
                {t("pricing.contactUs")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Pricing;
