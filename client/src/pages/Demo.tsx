import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Play, Users, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Demo() {
  const { t, language } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center">
      <section className="py-24 px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-8">
            <Play className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{t("homepage.example.title")}</span>
          </div>
          
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("homepage.example.title")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("homepage.example.subtitle")}
          </p>
          
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            {t("homepage.example.description")}
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner/santaisabel">
              <Button size="lg" data-testid="button-open-example">
                <Play className="mr-2 h-5 w-5" />
                {t("homepage.example.cta")}
              </Button>
            </Link>
            <Link href="/partner/santaisabel/plan">
              <Button size="lg" variant="outline" data-testid="button-see-shared-journeys">
                <Users className="mr-2 h-5 w-5" />
                {language === "es" ? "Ver el Planificador Grupal" : "See the Group Planner"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Demo;
