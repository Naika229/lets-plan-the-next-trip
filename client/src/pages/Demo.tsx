import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Play, ExternalLink, Video } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

export function Demo() {
  const { t } = useLanguage();

  const partnerShowcase = [
    { name: "Otero Village", subdomain: "oterovillage", description: t("demo.partners.otero") || "Boutique hospitality experience" },
    { name: "Tweed Airport", subdomain: "tweed", description: t("demo.partners.tweed") || "Regional airport services" },
    { name: "Santa Isabel Tourism", subdomain: "santaisabel", description: t("demo.partners.santaisabel") || "Municipal tourism board" },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative py-20 md:py-32 px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="mx-auto max-w-4xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
            <Play className="h-4 w-4" />
            {t("demo.badge") || "Interactive Demo"}
          </div>
          
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl mb-6" data-testid="hero-headline">
            {t("demo.hero.title")}
          </h1>
          
          <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl mb-10" data-testid="hero-subheadline">
            {t("demo.hero.subtitle")}
          </p>
          
          <Button asChild size="lg" data-testid="button-hero-cta">
            <Link href="/plan">
              {t("demo.hero.cta")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="py-16 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <Video className="h-4 w-4" />
              {t("demo.videoSection.badge") || "Platform Demo"}
            </div>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="section-video-title">
              {t("demo.videoSection.title") || "Watch the Platform in Action"}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("demo.videoSection.subtitle") || "See how our infrastructure powers partner experiences"}
            </p>
          </div>
          
          <Card className="overflow-hidden" data-testid="demo-video-card">
            <CardContent className="p-0">
              <video
                controls
                className="w-full aspect-video"
                data-testid="video-platform-demo"
              >
                <source src="/videos/infrastructure-demo.mp4" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="section-partners-title">
              {t("demo.partnersSection.title") || "See It In Action"}
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("demo.partnersSection.subtitle") || "Explore live partner experiences powered by our platform"}
            </p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-3">
            {partnerShowcase.map((partner) => (
              <Card key={partner.subdomain} className="group overflow-visible">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{partner.name}</h3>
                      <p className="text-sm text-muted-foreground">{partner.description}</p>
                    </div>
                  </div>
                  <Button asChild variant="outline" className="w-full">
                    <a href={`/p/${partner.subdomain}`} data-testid={`link-partner-${partner.subdomain}`}>
                      {t("demo.visitExperience") || "Visit Experience"}
                      <ExternalLink className="ml-2 h-4 w-4" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-6" data-testid="section-cta-title">
            {t("demo.cta.title")}
          </h2>
          <p className="text-lg text-muted-foreground mb-10">
            {t("demo.cta.subtitle") || "Try the trip planner yourself and see how it works"}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" data-testid="button-try-planner">
              <Link href="/plan">
                {t("demo.cta.button")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" data-testid="button-become-partner">
              <Link href="/for-partners">
                {t("demo.cta.partnerButton") || "Become a Partner"}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Demo;
