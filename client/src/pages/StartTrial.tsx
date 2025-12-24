import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Palette,
  Users,
  Sparkles,
  Globe,
  QrCode,
  BarChart3,
  CheckCircle,
  UserPlus,
  RefreshCw,
  Layers,
  ArrowUpCircle,
  Plane,
  Building2,
  Calendar,
  GraduationCap,
  MapPin,
  ArrowRight
} from "lucide-react";

export function StartTrial() {
  const { t } = useLanguage();

  const includedPoints = [
    { icon: Palette, text: t("trial.included.point1") },
    { icon: Users, text: t("trial.included.point2") },
    { icon: Sparkles, text: t("trial.included.point3") },
    { icon: Globe, text: t("trial.included.point4") },
    { icon: QrCode, text: t("trial.included.point5") },
    { icon: BarChart3, text: t("trial.included.point6") },
  ];

  const howPoints = [
    { icon: CheckCircle, text: t("trial.how.point1") },
    { icon: UserPlus, text: t("trial.how.point2") },
    { icon: RefreshCw, text: t("trial.how.point3") },
    { icon: Layers, text: t("trial.how.point4") },
    { icon: ArrowUpCircle, text: t("trial.how.point5") },
  ];

  const whoPoints = [
    { icon: Plane, text: t("trial.who.point1") },
    { icon: Building2, text: t("trial.who.point2") },
    { icon: Calendar, text: t("trial.who.point3") },
    { icon: GraduationCap, text: t("trial.who.point4") },
    { icon: MapPin, text: t("trial.who.point5") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6" data-testid="text-trial-hero-title">
              {t("trial.hero.title")}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto" data-testid="text-trial-hero-subtitle">
              {t("trial.hero.subtitle")}
            </p>
            <Button asChild size="lg" data-testid="button-trial-hero-cta">
              <Link href="/partner-register">
                {t("trial.hero.cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12" data-testid="text-trial-included-title">
            {t("trial.included.title")}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
            {includedPoints.map((point, index) => (
              <Card key={index} className="border-0 bg-background/50">
                <CardContent className="flex items-start gap-4 p-6">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <point.icon className="h-5 w-5 text-primary" />
                  </div>
                  <p className="text-foreground font-medium" data-testid={`text-trial-included-point-${index}`}>{point.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-6" data-testid="text-trial-how-title">
              {t("trial.how.title")}
            </h2>
            <p className="text-lg text-muted-foreground" data-testid="text-trial-how-description">
              {t("trial.how.description")}
            </p>
          </div>
          <div className="max-w-3xl mx-auto">
            <ul className="space-y-4">
              {howPoints.map((point, index) => (
                <li key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/30">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <point.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-foreground" data-testid={`text-trial-how-point-${index}`}>{point.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-3xl md:text-4xl font-bold text-center mb-12" data-testid="text-trial-who-title">
            {t("trial.who.title")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 max-w-5xl mx-auto">
            {whoPoints.map((point, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <point.icon className="h-6 w-6 text-accent" />
                  </div>
                  <p className="font-medium text-sm" data-testid={`text-trial-who-point-${index}`}>{point.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-gradient-to-b from-background to-muted/50">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-8" data-testid="text-trial-cta-title">
              {t("trial.cta.title")}
            </h2>
            <Button asChild size="lg" data-testid="button-trial-cta">
              <Link href="/partner-register">
                {t("trial.cta.button")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
