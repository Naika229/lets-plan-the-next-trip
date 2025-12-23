import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Check, ArrowRight, Plane, Building, Calendar, GraduationCap, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const verticals = [
  { key: "airports", icon: Plane, link: "/solutions/airports" },
  { key: "hotels", icon: Building, link: "/solutions/hotels" },
  { key: "events", icon: Calendar, link: "/solutions/events" },
  { key: "schools", icon: GraduationCap, link: "/solutions/schools" },
  { key: "cities", icon: MapPin, link: "/solutions/cities" },
];

export function Solutions() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="solutions-title">
            {t("solutions.title")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="solutions-subtitle">
            {t("solutions.subtitle")}
          </p>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {verticals.map((vertical) => {
              const Icon = vertical.icon;
              const points: string[] = [];
              for (let i = 1; i <= 4; i++) {
                const point = t(`solutions.${vertical.key}.point${i}`);
                if (point !== `solutions.${vertical.key}.point${i}`) {
                  points.push(point);
                }
              }
              
              return (
                <Card 
                  key={vertical.key} 
                  className="flex flex-col"
                  data-testid={`solution-card-${vertical.key}`}
                >
                  <CardHeader>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-xl">{t(`solutions.${vertical.key}.title`)}</CardTitle>
                    </div>
                    <CardDescription className="text-sm">
                      {t(`solutions.${vertical.key}.description`)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <ul className="space-y-2">
                      {points.map((point, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 mt-0.5">
                            <Check className="h-3 w-3 text-primary" />
                          </div>
                          <span className="text-sm">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-10" data-testid="solutions-cta-title">
            {t("solutions.cta.title")}
          </h2>
          
          <Button 
            asChild
            size="lg" 
            variant="secondary" 
            data-testid="button-solutions-cta"
          >
            <Link href="/example-experience">
              {t("solutions.cta.button")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

export default Solutions;
