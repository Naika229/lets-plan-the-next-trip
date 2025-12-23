import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Check, ArrowRight, Plane, Building, Calendar, GraduationCap, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Demo() {
  const { t } = useLanguage();

  const whatPoints = [
    t("demo.what.point1"),
    t("demo.what.point2"),
    t("demo.what.point3"),
    t("demo.what.point4"),
    t("demo.what.point5"),
    t("demo.what.point6"),
  ];

  const orgsPoints = [
    { text: t("demo.orgs.point1"), icon: Plane },
    { text: t("demo.orgs.point2"), icon: Building },
    { text: t("demo.orgs.point3"), icon: Calendar },
    { text: t("demo.orgs.point4"), icon: GraduationCap },
    { text: t("demo.orgs.point5"), icon: MapPin },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("demo.hero.title")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("demo.hero.subtitle")}
          </p>
          
          <div className="mt-10">
            <Button asChild size="lg" data-testid="button-hero-cta">
              <Link href="/example-experience">
                {t("demo.hero.cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-what-title">
              {t("demo.what.title")}
            </h2>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {whatPoints.map((point, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-background border"
                data-testid={`what-point-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-orgs-title">
              {t("demo.orgs.title")}
            </h2>
          </div>
          
          <div className="space-y-4">
            {orgsPoints.map((item, index) => {
              const Icon = item.icon;
              return (
                <div 
                  key={index} 
                  className="flex items-center gap-4 p-4 rounded-lg bg-muted/50"
                  data-testid={`orgs-point-${index}`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="font-medium">{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-10" data-testid="section-cta-title">
            {t("demo.cta.title")}
          </h2>
          
          <Button 
            asChild
            size="lg" 
            variant="secondary" 
            data-testid="button-cta-example"
          >
            <Link href="/example-experience">
              {t("demo.cta.button")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

export default Demo;
