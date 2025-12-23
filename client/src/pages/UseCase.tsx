import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  ArrowRight,
  CheckCircle,
  Users,
  RefreshCw,
  Smartphone,
  Building2,
  Palette,
  Shield,
  Server,
  Compass,
  MapPin,
  Utensils,
  Star,
  Briefcase,
  Navigation,
  Plane,
  Clock,
  Store,
  Calendar,
  Map,
  Route,
  UsersRound,
  GraduationCap,
  Bus,
  BookOpen,
  Layers,
  Landmark,
  ShoppingBag,
  Home
} from "lucide-react";

const verticalSlugs = ["airports", "hotels", "events", "schools", "cities"];

const outcomeIcons: Record<string, any[]> = {
  airports: [Navigation, Compass, Store, Route],
  hotels: [Star, Briefcase, MapPin, Users],
  events: [Navigation, Calendar, RefreshCw, UsersRound],
  schools: [Users, Briefcase, BookOpen, Layers],
  cities: [ShoppingBag, Users, Landmark, Compass],
};

const buildIcons: Record<string, any[]> = {
  airports: [Plane, Clock, MapPin, Store],
  hotels: [Utensils, Home, Star, Users],
  events: [Calendar, Map, Route, UsersRound],
  schools: [GraduationCap, Bus, Compass, Layers],
  cities: [Route, Landmark, ShoppingBag, Home],
};

export function UseCase() {
  const { t } = useLanguage();
  const params = useParams<{ vertical: string }>();
  const verticalSlug = params.vertical || "airports";

  if (!verticalSlugs.includes(verticalSlug)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Page not found</h1>
          <p className="text-muted-foreground mb-6">This use case does not exist.</p>
          <Button asChild>
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const outcomes = [1, 2, 3, 4].map((i) => ({
    icon: outcomeIcons[verticalSlug][i - 1],
    text: t(`usecases.${verticalSlug}.outcomes.point${i}`),
  }));

  const builds = [1, 2, 3, 4].map((i) => ({
    icon: buildIcons[verticalSlug][i - 1],
    text: t(`usecases.${verticalSlug}.build.point${i}`),
  }));

  const groupPoints = [
    { icon: Users, text: t("usecases.shared.group.point1") },
    { icon: Smartphone, text: t("usecases.shared.group.point2") },
    { icon: RefreshCw, text: t("usecases.shared.group.point3") },
    { icon: CheckCircle, text: t("usecases.shared.group.point4") },
  ];

  const multitenantPoints = [
    { icon: Building2, text: t("usecases.shared.multitenant.point1") },
    { icon: Palette, text: t("usecases.shared.multitenant.point2") },
    { icon: Shield, text: t("usecases.shared.multitenant.point3") },
    { icon: Server, text: t("usecases.shared.multitenant.point4") },
  ];

  return (
    <div className="min-h-screen bg-background">
      <section className="relative py-20 md:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6" data-testid="text-usecase-hero-title">
              {t(`usecases.${verticalSlug}.title`)}
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-usecase-hero-subtitle">
              {t(`usecases.${verticalSlug}.subtitle`)}
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-usecase-outcomes-title">
            {t(`usecases.${verticalSlug}.outcomes.title`)}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-4xl mx-auto">
            {outcomes.map((point, index) => (
              <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-background/50">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <point.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="text-foreground font-medium" data-testid={`text-usecase-outcome-${index}`}>{point.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-usecase-build-title">
            {t(`usecases.${verticalSlug}.build.title`)}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 max-w-4xl mx-auto">
            {builds.map((point, index) => (
              <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-muted/30">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <point.icon className="h-5 w-5 text-accent" />
                </div>
                <span className="text-foreground" data-testid={`text-usecase-build-${index}`}>{point.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-usecase-group-title">
            {t("usecases.shared.group.title")}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            {groupPoints.map((point, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <point.icon className="h-6 w-6 text-primary" />
                  </div>
                  <p className="font-medium text-sm" data-testid={`text-usecase-group-${index}`}>{point.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <h2 className="font-serif text-2xl md:text-3xl font-bold text-center mb-10" data-testid="text-usecase-multitenant-title">
            {t("usecases.shared.multitenant.title")}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            {multitenantPoints.map((point, index) => (
              <Card key={index} className="text-center">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                    <point.icon className="h-6 w-6 text-accent" />
                  </div>
                  <p className="font-medium text-sm" data-testid={`text-usecase-multitenant-${index}`}>{point.text}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-gradient-to-b from-background to-muted/50">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-8" data-testid="text-usecase-cta-title">
              {t("usecases.cta.title")}
            </h2>
            <Button asChild size="lg" data-testid="button-usecase-cta">
              <Link href="/example-experience">
                {t("usecases.cta.button")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default UseCase;
