import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Users, 
  RefreshCw, 
  Route, 
  Smartphone, 
  Globe, 
  Building2,
  Sparkles,
  QrCode,
  Zap,
  Monitor,
  UserPlus,
  Share2,
  Clock,
  Layers,
  Palette,
  Shield,
  Server,
  ArrowRight
} from "lucide-react";

export function ExampleExperience() {
  const { t } = useLanguage();

  const whatPoints = [
    { icon: RefreshCw, text: t("example.what.point1") },
    { icon: UserPlus, text: t("example.what.point2") },
    { icon: Route, text: t("example.what.point3") },
    { icon: Smartphone, text: t("example.what.point4") },
    { icon: Globe, text: t("example.what.point5") },
    { icon: Building2, text: t("example.what.point6") },
  ];

  const howPoints = [
    { icon: Sparkles, text: t("example.how.point1") },
    { icon: QrCode, text: t("example.how.point2") },
    { icon: Zap, text: t("example.how.point3") },
    { icon: Monitor, text: t("example.how.point4") },
  ];

  const groupPoints = [
    { icon: UserPlus, text: t("example.group.point1") },
    { icon: Share2, text: t("example.group.point2") },
    { icon: Clock, text: t("example.group.point3") },
    { icon: Smartphone, text: t("example.group.point4") },
  ];

  const multiPoints = [
    { icon: Layers, text: t("example.multi.point1") },
    { icon: Palette, text: t("example.multi.point2") },
    { icon: Shield, text: t("example.multi.point3") },
    { icon: Server, text: t("example.multi.point4") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6" data-testid="text-example-hero-title">
              {t("example.hero.title")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="text-example-hero-subtitle">
              {t("example.hero.subtitle")}
            </p>
            <Button asChild size="lg" data-testid="button-example-hero-cta">
              <Link href="/plan">
                {t("example.hero.cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12" data-testid="text-example-what-title">
            {t("example.what.title")}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
            {whatPoints.map((point, index) => (
              <Card key={index} className="border-0 bg-background/50">
                <CardContent className="flex items-start gap-4 p-6">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <point.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-foreground" data-testid={`text-example-what-point-${index}`}>{point.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6" data-testid="text-example-how-title">
              {t("example.how.title")}
            </h2>
            <p className="text-lg text-muted-foreground" data-testid="text-example-how-description">
              {t("example.how.description")}
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            {howPoints.map((point, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <point.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="font-medium" data-testid={`text-example-how-point-${index}`}>{point.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div>
                <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6" data-testid="text-example-group-title">
                  {t("example.group.title")}
                </h2>
                <p className="text-lg text-muted-foreground mb-8" data-testid="text-example-group-description">
                  {t("example.group.description")}
                </p>
                <ul className="space-y-4">
                  {groupPoints.map((point, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <point.icon className="h-4 w-4 text-primary" />
                      </div>
                      <span data-testid={`text-example-group-point-${index}`}>{point.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 via-accent/10 to-primary/5 flex items-center justify-center">
                  <Users className="h-32 w-32 text-primary/30" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-5xl mx-auto">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div className="order-2 lg:order-1">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-accent/20 via-primary/10 to-accent/5 flex items-center justify-center">
                  <Building2 className="h-32 w-32 text-accent/30" />
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6" data-testid="text-example-multi-title">
                  {t("example.multi.title")}
                </h2>
                <p className="text-lg text-muted-foreground mb-8" data-testid="text-example-multi-description">
                  {t("example.multi.description")}
                </p>
                <ul className="space-y-4">
                  {multiPoints.map((point, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                        <point.icon className="h-4 w-4 text-accent" />
                      </div>
                      <span data-testid={`text-example-multi-point-${index}`}>{point.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-8" data-testid="text-example-cta-title">
              {t("example.cta.title")}
            </h2>
            <Button asChild size="lg" data-testid="button-example-cta">
              <Link href="/plan">
                {t("example.cta.button")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
