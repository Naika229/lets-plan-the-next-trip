import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Globe, Layers, Languages, QrCode, BarChart3, Check } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface FeatureData {
  icon: typeof Globe;
  titleKey: string;
  descriptionKey: string;
  benefits: string[];
}

const featureConfig: Record<string, FeatureData> = {
  "multi-tenant": {
    icon: Globe,
    titleKey: "platformFeatures.multiTenant.title",
    descriptionKey: "platformFeatures.multiTenant.description",
    benefits: [
      "platformFeatures.multiTenant.benefits.0",
      "platformFeatures.multiTenant.benefits.1",
      "platformFeatures.multiTenant.benefits.2",
      "platformFeatures.multiTenant.benefits.3",
    ],
  },
  "white-label": {
    icon: Layers,
    titleKey: "platformFeatures.whiteLabel.title",
    descriptionKey: "platformFeatures.whiteLabel.description",
    benefits: [
      "platformFeatures.whiteLabel.benefits.0",
      "platformFeatures.whiteLabel.benefits.1",
      "platformFeatures.whiteLabel.benefits.2",
      "platformFeatures.whiteLabel.benefits.3",
    ],
  },
  bilingual: {
    icon: Languages,
    titleKey: "platformFeatures.bilingual.title",
    descriptionKey: "platformFeatures.bilingual.description",
    benefits: [
      "platformFeatures.bilingual.benefits.0",
      "platformFeatures.bilingual.benefits.1",
      "platformFeatures.bilingual.benefits.2",
      "platformFeatures.bilingual.benefits.3",
    ],
  },
  qr: {
    icon: QrCode,
    titleKey: "platformFeatures.qr.title",
    descriptionKey: "platformFeatures.qr.description",
    benefits: [
      "platformFeatures.qr.benefits.0",
      "platformFeatures.qr.benefits.1",
      "platformFeatures.qr.benefits.2",
      "platformFeatures.qr.benefits.3",
    ],
  },
  analytics: {
    icon: BarChart3,
    titleKey: "platformFeatures.analytics.title",
    descriptionKey: "platformFeatures.analytics.description",
    benefits: [
      "platformFeatures.analytics.benefits.0",
      "platformFeatures.analytics.benefits.1",
      "platformFeatures.analytics.benefits.2",
      "platformFeatures.analytics.benefits.3",
    ],
  },
};

export function PlatformFeature() {
  const { t } = useLanguage();
  const [, params] = useRoute("/platform/:feature");
  const feature = params?.feature || "multi-tenant";
  
  const config = featureConfig[feature];
  
  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Feature not found</h1>
          <Link href="/platform">
            <Button>Back to Platform Overview</Button>
          </Link>
        </div>
      </div>
    );
  }

  const Icon = config.icon;

  return (
    <div className="min-h-screen">
      <section className="py-20 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-primary/10 mb-6">
            <Icon className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-serif text-4xl font-bold sm:text-5xl mb-6" data-testid="feature-title">
            {t(config.titleKey)}
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="feature-description">
            {t(config.descriptionKey)}
          </p>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="mx-auto max-w-4xl">
          <h2 className="font-serif text-2xl font-bold mb-8 text-center">
            {t("platformFeatures.keyBenefits")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.benefits.map((benefitKey, index) => (
              <Card key={index} data-testid={`benefit-${index}`}>
                <CardContent className="flex items-start gap-3 pt-6">
                  <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span>{t(benefitKey)}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-2xl font-bold mb-4">
            {t("platformFeatures.cta.title")}
          </h2>
          <p className="text-lg opacity-90 mb-8">
            {t("platformFeatures.cta.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login">
              <Button size="lg" variant="secondary" data-testid="button-start-trial">
                {t("nav.startTrial")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/platform">
              <Button size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground" data-testid="button-view-platform">
                {t("platformFeatures.cta.viewPlatform")}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PlatformFeature;
