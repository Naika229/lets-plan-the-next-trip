import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  BookOpen,
  Rocket,
  Layers,
  Compass,
  Users,
  RefreshCw,
  Globe,
  Building2,
  Shield,
  Settings,
  Server,
  Palette,
  Image,
  Link2,
  Wrench,
  Code,
  ArrowRight
} from "lucide-react";

export function Docs() {
  const { t } = useLanguage();

  const startPoints = [
    { icon: Users, text: t("docs.start.point1") },
    { icon: Palette, text: t("docs.start.point2") },
    { icon: Compass, text: t("docs.start.point3") },
    { icon: BookOpen, text: t("docs.start.point4") },
  ];

  const corePoints = [
    { icon: Layers, text: t("docs.core.point1") },
    { icon: Compass, text: t("docs.core.point2") },
    { icon: Users, text: t("docs.core.point3") },
    { icon: RefreshCw, text: t("docs.core.point4") },
    { icon: Globe, text: t("docs.core.point5") },
  ];

  const multiPoints = [
    { icon: Building2, text: t("docs.multi.point1") },
    { icon: Shield, text: t("docs.multi.point2") },
    { icon: Settings, text: t("docs.multi.point3") },
    { icon: Server, text: t("docs.multi.point4") },
  ];

  const whitePoints = [
    { icon: Palette, text: t("docs.white.point1") },
    { icon: Image, text: t("docs.white.point2") },
    { icon: Link2, text: t("docs.white.point3") },
    { icon: Wrench, text: t("docs.white.point4") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6" data-testid="text-docs-hero-title">
              {t("docs.hero.title")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-docs-hero-subtitle">
              {t("docs.hero.subtitle")}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Rocket className="h-5 w-5 text-primary" />
              </div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold" data-testid="text-docs-start-title">
                {t("docs.start.title")}
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {startPoints.map((point, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                    <point.icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="text-foreground" data-testid={`text-docs-start-point-${index}`}>{point.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <Layers className="h-5 w-5 text-accent" />
              </div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold" data-testid="text-docs-core-title">
                {t("docs.core.title")}
              </h2>
            </div>
            <div className="flex flex-wrap gap-3">
              {corePoints.map((point, index) => (
                <div key={index} className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/50 border border-border/50">
                  <point.icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium" data-testid={`text-docs-core-point-${index}`}>{point.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <Card className="border-0 bg-background/50">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Compass className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="font-serif text-2xl md:text-3xl" data-testid="text-docs-build-title">
                    {t("docs.build.title")}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-lg" data-testid="text-docs-build-description">
                  {t("docs.build.description")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                <Building2 className="h-5 w-5 text-accent" />
              </div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold" data-testid="text-docs-multi-title">
                {t("docs.multi.title")}
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {multiPoints.map((point, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/30">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                    <point.icon className="h-4 w-4 text-accent" />
                  </div>
                  <span className="text-foreground" data-testid={`text-docs-multi-point-${index}`}>{point.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Palette className="h-5 w-5 text-primary" />
              </div>
              <h2 className="font-serif text-2xl md:text-3xl font-bold" data-testid="text-docs-white-title">
                {t("docs.white.title")}
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {whitePoints.map((point, index) => (
                <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <point.icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="text-foreground" data-testid={`text-docs-white-point-${index}`}>{point.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <Card className="border-dashed border-2 bg-muted/20">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                    <Code className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <CardTitle className="font-serif text-2xl md:text-3xl" data-testid="text-docs-api-title">
                    {t("docs.api.title")}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground" data-testid="text-docs-api-description">
                  {t("docs.api.description")}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-gradient-to-b from-background to-muted/50">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-8" data-testid="text-docs-cta-title">
              {t("docs.cta.title")}
            </h2>
            <Button asChild size="lg" data-testid="button-docs-cta">
              <Link href="/example-experience">
                {t("docs.cta.button")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
