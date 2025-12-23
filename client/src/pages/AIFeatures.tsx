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
  Check,
  ArrowRight,
  Eye,
  Edit3,
  ThumbsUp,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const aiCapabilities = [
  {
    icon: Calendar,
    title: "Generate Complete Itineraries",
    description: "AI creates personalized multi-day trip plans based on destination, interests, travel style, and group size. From quick weekend getaways to extended adventures.",
  },
  {
    icon: FileText,
    title: "Write Compelling Descriptions",
    description: "Automatically generate engaging descriptions for attractions, activities, and experiences that capture attention and drive action.",
  },
  {
    icon: Tags,
    title: "Suggest Categories & Tags",
    description: "AI analyzes content and recommends relevant categories, tags, and classifications to improve discoverability and organization.",
  },
  {
    icon: Languages,
    title: "Translate Content Instantly",
    description: "Convert itineraries, descriptions, and interface elements between English and Spanish with context-aware translations.",
  },
];

const humanInLoopSteps = [
  {
    icon: Sparkles,
    title: "AI Generates",
    description: "The AI creates a draft based on your inputs and preferences.",
  },
  {
    icon: Eye,
    title: "You Review",
    description: "Every AI suggestion is presented for your review before publishing.",
  },
  {
    icon: Edit3,
    title: "You Refine",
    description: "Edit, adjust, or completely rewrite any AI-generated content.",
  },
  {
    icon: ThumbsUp,
    title: "You Approve",
    description: "Nothing goes live without your explicit approval. You're always in control.",
  },
];

export function AIFeatures() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Powered by OpenAI</span>
          </div>
          
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            AI That Builds Experiences With You
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            Speed up experience design without losing control. Our AI handles the heavy lifting 
            while you make the creative decisions that matter.
          </p>
          
          <div className="mt-10">
            <Link href="/plan">
              <Button size="lg" data-testid="button-try-ai">
                Try AI Itinerary Builder
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* What AI Does for You */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-capabilities-title">
              What AI Does for You
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              From itinerary generation to content translation, AI accelerates every step of experience creation.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {aiCapabilities.map((capability, index) => (
              <Card key={index} data-testid={`ai-capability-${index}`}>
                <CardContent className="flex items-start gap-4 pt-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <capability.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{capability.title}</h3>
                    <p className="text-muted-foreground">{capability.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* AI Assists. You Decide. */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-human-in-loop-title">
              AI Assists. You Decide.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              We believe in human-in-the-loop AI. Every suggestion, every generation, 
              every piece of content goes through you before it reaches your audience.
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {humanInLoopSteps.map((step, index) => (
              <div key={index} className="text-center" data-testid={`human-loop-step-${index}`}>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                  <step.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-16 p-8 rounded-lg bg-muted/50 text-center">
            <UserCheck className="h-10 w-10 text-primary mx-auto mb-4" />
            <h3 className="font-semibold text-xl mb-2">Your Brand, Your Voice, Your Rules</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              AI is a tool in your toolkit, not a replacement for your expertise. 
              Use it to move faster, but always maintain the final say on what represents your organization.
            </p>
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/demo">
              <Button size="lg" data-testid="button-see-demo">
                See AI in Action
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
