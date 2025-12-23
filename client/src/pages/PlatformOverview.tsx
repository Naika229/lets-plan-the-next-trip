import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sparkles,
  Building2,
  Palette,
  Languages,
  QrCode,
  BarChart3,
  Check,
  ArrowRight,
  Users,
  Shield,
  Settings,
  Server,
  Paintbrush,
  Link2,
  Smartphone,
  MapPin,
  Activity,
  Route,
  FileText,
  PieChart,
  RefreshCw,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const coreCapabilities = [
  { icon: Sparkles, key: "point1" },
  { icon: Building2, key: "point2" },
  { icon: Palette, key: "point3" },
  { icon: Languages, key: "point4" },
  { icon: QrCode, key: "point5" },
  { icon: RefreshCw, key: "point6" },
  { icon: BarChart3, key: "point7" },
];

const multiTenantPoints = [
  { icon: Building2, key: "point1" },
  { icon: Shield, key: "point2" },
  { icon: Settings, key: "point3" },
  { icon: Server, key: "point4" },
];

const whiteLabelPoints = [
  { icon: Paintbrush, key: "point1" },
  { icon: Palette, key: "point2" },
  { icon: Link2, key: "point3" },
  { icon: Settings, key: "point4" },
];

const bilingualPoints = [
  { icon: Languages, key: "point1" },
  { icon: FileText, key: "point2" },
  { icon: Users, key: "point3" },
  { icon: RefreshCw, key: "point4" },
];

const qrPoints = [
  { icon: Smartphone, key: "point1" },
  { icon: Sparkles, key: "point2" },
  { icon: QrCode, key: "point3" },
  { icon: MapPin, key: "point4" },
];

const analyticsPoints = [
  { icon: Users, key: "point1" },
  { icon: Route, key: "point2" },
  { icon: Activity, key: "point3" },
  { icon: PieChart, key: "point4" },
];

export function PlatformOverview() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6" data-testid="text-platform-hero-title">
              {t("platform.hero.title")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-platform-hero-subtitle">
              {t("platform.hero.subtitle")}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-platform-core-title">
            {t("platform.core.title")}
          </h2>
          <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
            {coreCapabilities.map((item, index) => (
              <div key={index} className="flex items-center gap-2 px-4 py-2 rounded-full bg-background border">
                <item.icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium" data-testid={`text-platform-core-${index}`}>
                  {t(`platform.core.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-4" data-testid="text-platform-ai-title">
              {t("platform.ai.title")}
            </h2>
            <p className="text-lg text-muted-foreground" data-testid="text-platform-ai-description">
              {t("platform.ai.description")}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-platform-multi-title">
            {t("platform.multi.title")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
            {multiTenantPoints.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-background/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium" data-testid={`text-platform-multi-${index}`}>
                  {t(`platform.multi.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-platform-white-title">
            {t("platform.white.title")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
            {whiteLabelPoints.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-muted/30">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <item.icon className="h-4 w-4 text-accent" />
                </div>
                <span className="font-medium" data-testid={`text-platform-white-${index}`}>
                  {t(`platform.white.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-platform-bilingual-title">
            {t("platform.bilingual.title")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
            {bilingualPoints.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-background/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium" data-testid={`text-platform-bilingual-${index}`}>
                  {t(`platform.bilingual.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-platform-qr-title">
            {t("platform.qr.title")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
            {qrPoints.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-muted/30">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                  <item.icon className="h-4 w-4 text-accent" />
                </div>
                <span className="font-medium" data-testid={`text-platform-qr-${index}`}>
                  {t(`platform.qr.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-platform-analytics-title">
            {t("platform.analytics.title")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-3xl mx-auto">
            {analyticsPoints.map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-4 rounded-lg bg-background/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium" data-testid={`text-platform-analytics-${index}`}>
                  {t(`platform.analytics.${item.key}`)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-gradient-to-b from-background to-muted/50">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-8" data-testid="text-platform-cta-title">
              {t("platform.cta.title")}
            </h2>
            <Button asChild size="lg" data-testid="button-platform-cta">
              <Link href="/example-experience">
                {t("platform.cta.button")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PlatformOverview;
