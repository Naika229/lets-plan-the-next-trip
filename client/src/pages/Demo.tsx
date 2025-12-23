import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Play, Users, Check, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Demo() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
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
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-6">
              <Users className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">{t("homepage.group.title")}</span>
            </div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="section-group-title">
              {t("homepage.group.title")}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("homepage.group.subtitle")}
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5].map((num) => (
              <div 
                key={num} 
                className={`flex items-start gap-3 p-4 rounded-lg bg-muted/50 ${num === 5 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
                data-testid={`group-point-${num}`}
              >
                <Check className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <p className="text-muted-foreground">
                  {t(`homepage.group.point${num}`)}
                </p>
              </div>
            ))}
          </div>
          
          <div className="mt-10 text-center">
            <Link href="/partner/santaisabel/plan">
              <Button size="lg" variant="outline" data-testid="button-see-shared-journeys">
                {t("homepage.group.cta")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Demo;
