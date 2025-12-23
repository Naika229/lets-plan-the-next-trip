import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sparkles,
  Calendar,
  FileText,
  Tags,
  Languages,
  UserCheck,
  ArrowRight,
  Eye,
  Edit3,
  ThumbsUp,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const capabilityIcons = [Calendar, FileText, Tags, Languages];
const capabilityKeys = ["itineraries", "descriptions", "categories", "translate"];

const humanLoopIcons = [Sparkles, Eye, Edit3, ThumbsUp];
const humanLoopKeys = ["generate", "review", "refine", "approve"];

export function AIFeatures() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">{t("aiFeatures.badge")}</span>
          </div>
          
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {t("aiFeatures.headline")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {t("aiFeatures.subheadline")}
          </p>
          
          <div className="mt-10">
            <Link href="/plan">
              <Button size="lg" data-testid="button-try-ai">
                {t("aiFeatures.tryAi")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-capabilities-title">
              {t("aiFeatures.capabilitiesTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("aiFeatures.capabilitiesSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {capabilityKeys.map((key, index) => {
              const Icon = capabilityIcons[index];
              return (
                <Card key={key} data-testid={`ai-capability-${index}`}>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-1">{t(`aiFeatures.capabilities.${key}.title`)}</h3>
                      <p className="text-muted-foreground">{t(`aiFeatures.capabilities.${key}.description`)}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-human-in-loop-title">
              {t("aiFeatures.humanLoopTitle")}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              {t("aiFeatures.humanLoopSubtitle")}
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {humanLoopKeys.map((key, index) => {
              const Icon = humanLoopIcons[index];
              return (
                <div key={key} className="text-center" data-testid={`human-loop-step-${index}`}>
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                    <Icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{t(`aiFeatures.humanLoopSteps.${key}.title`)}</h3>
                  <p className="text-sm text-muted-foreground">{t(`aiFeatures.humanLoopSteps.${key}.description`)}</p>
                </div>
              );
            })}
          </div>
          
          <div className="mt-16 p-8 rounded-lg bg-muted/50 text-center">
            <UserCheck className="h-10 w-10 text-primary mx-auto mb-4" />
            <h3 className="font-semibold text-xl mb-2">{t("aiFeatures.brandVoiceTitle")}</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t("aiFeatures.brandVoiceText")}
            </p>
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/demo">
              <Button size="lg" data-testid="button-see-demo">
                {t("aiFeatures.seeDemo")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AIFeatures;
