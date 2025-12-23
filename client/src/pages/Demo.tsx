import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ArrowRight, Play, Users, Building2, Briefcase, UserCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const audienceIcons = [Building2, Briefcase, Users, UserCheck];
const audienceKeys = ["tourism", "events", "marketing", "operations"];

export function Demo() {
  const { t } = useLanguage();

  const demoTopics = [
    t("demo.topics.0"),
    t("demo.topics.1"),
    t("demo.topics.2"),
    t("demo.topics.3"),
    t("demo.topics.4"),
    t("demo.topics.5"),
    t("demo.topics.6"),
    t("demo.topics.7"),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("demo.headline")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("demo.subheadline")}
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/contact">
              <Button size="lg" data-testid="button-request-demo">
                {t("demo.requestDemo")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/plan">
              <Button size="lg" variant="outline" data-testid="button-explore-example">
                <Play className="mr-2 h-5 w-5" />
                {t("demo.exploreExample")}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-demo-topics-title">
              {t("demo.topicsTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("demo.topicsSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {demoTopics.map((topic, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-background border"
                data-testid={`demo-topic-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{topic}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-audience-title">
              {t("demo.audienceTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {t("demo.audienceSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {audienceKeys.map((key, index) => {
              const Icon = audienceIcons[index];
              return (
                <Card key={key} data-testid={`audience-${index}`}>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{t(`demo.audiences.${key}.title`)}</h3>
                      <p className="text-muted-foreground">{t(`demo.audiences.${key}.description`)}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/contact">
              <Button size="lg" data-testid="button-schedule-demo">
                {t("demo.scheduleDemo")}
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
