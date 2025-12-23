import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Plane,
  Calendar,
  Building2,
  Tent,
  Ship,
  Sparkles,
  ArrowRight,
  Users,
  Globe,
  Zap,
  Shield,
  BarChart3,
  Check,
  Play,
  Building,
  Award,
  Lock,
  Layers,
  Bot,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const verticals = [
  {
    icon: Plane,
    title: "Destination Marketing",
    description: "Help tourism boards and DMOs create immersive digital experiences for visitors.",
  },
  {
    icon: Calendar,
    title: "Events & Conferences",
    description: "Power attendee journeys for festivals, trade shows, and corporate gatherings.",
  },
  {
    icon: Building2,
    title: "Hospitality & Resorts",
    description: "Enable hotels and resorts to curate personalized guest itineraries.",
  },
  {
    icon: Tent,
    title: "Outdoor & Adventure",
    description: "Guide adventurers through parks, trails, and wilderness experiences.",
  },
  {
    icon: Ship,
    title: "Cruise & Tours",
    description: "Orchestrate multi-stop journeys for cruise lines and tour operators.",
  },
];

const capabilities = [
  "AI-generated personalized itineraries",
  "Real-time collaborative trip planning",
  "White-label partner portals with custom branding",
  "QR code campaigns with scan analytics",
  "Multi-language support (EN/ES)",
  "Embeddable widgets for any website",
  "Mobile-optimized progressive web app",
  "API access for custom integrations",
];

const features = [
  {
    icon: Bot,
    title: "AI-Powered",
    description: "OpenAI-driven recommendations that learn from preferences and context.",
  },
  {
    icon: Layers,
    title: "Multi-Tenant",
    description: "Isolated partner environments with subdomain routing and custom theming.",
  },
  {
    icon: Globe,
    title: "Globally Scalable",
    description: "Edge-optimized infrastructure ready for millions of concurrent users.",
  },
  {
    icon: BarChart3,
    title: "Analytics Built-In",
    description: "Real-time dashboards for visits, scans, conversions, and engagement.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description: "JWT authentication, role-based access, and encrypted data at rest.",
  },
];

const valueProps = [
  {
    icon: Zap,
    title: "Launch in Days, Not Months",
    description: "Pre-built templates and guided onboarding get partners live quickly.",
  },
  {
    icon: Users,
    title: "Built for Teams",
    description: "Invite unlimited team members with granular role permissions.",
  },
  {
    icon: Shield,
    title: "Enterprise-Grade Reliability",
    description: "99.9% uptime SLA with automated backups and disaster recovery.",
  },
  {
    icon: Award,
    title: "Proven ROI",
    description: "Partners see 3x engagement lift and measurable booking attribution.",
  },
];

const trustSignals = [
  "SOC 2 Type II compliant infrastructure",
  "GDPR and CCPA privacy controls",
  "Dedicated success manager for Enterprise",
  "Custom SLAs and priority support",
  "Flexible billing: monthly, annual, or usage-based",
];

export function HomeSaaS() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Section 1: Hero */}
      <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-muted">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        </div>
        
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-4 py-2 mb-8">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">AI-Powered Experience Infrastructure</span>
          </div>
          
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl" data-testid="hero-headline">
            Plan The Next Trip
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            AI-powered experience infrastructure for travel, events, and beyond. 
            Build engaging, personalized journeys that convert browsers into bookers.
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-start-trial">
                Start a free partner trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" data-testid="button-watch-demo">
              <Play className="mr-2 h-5 w-5" />
              Watch platform demo
            </Button>
          </div>
        </div>
      </section>

      {/* Section 2: One Platform, Many Verticals */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-verticals-title">
              One Platform, Many Verticals
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              From destination marketing to corporate events, our infrastructure powers experiences across industries.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {verticals.map((vertical, index) => (
              <Card key={index} className="text-center hover-elevate" data-testid={`card-vertical-${index}`}>
                <CardContent className="pt-6">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                    <vertical.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{vertical.title}</h3>
                  <p className="text-sm text-muted-foreground">{vertical.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: What You Can Build */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-capabilities-title">
              What You Can Build
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to create world-class travel and event experiences.
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {capabilities.map((capability, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`capability-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{capability}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: AI-Powered, Multi-Tenant, Built to Scale */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-features-title">
              AI-Powered, Multi-Tenant, and Built to Scale
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Enterprise-grade infrastructure designed for partners who demand reliability and performance.
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {features.map((feature, index) => (
              <div key={index} className="text-center" data-testid={`feature-${index}`}>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Why Organizations Choose Plan The Next Trip */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-value-props-title">
              Why Organizations Choose Plan The Next Trip
            </h2>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2">
            {valueProps.map((prop, index) => (
              <Card key={index} data-testid={`value-prop-${index}`}>
                <CardContent className="flex items-start gap-4 pt-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <prop.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{prop.title}</h3>
                    <p className="text-muted-foreground">{prop.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Ready for Serious Buyers and Serious Partners */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-trust-title">
              Ready for Serious Buyers and Serious Partners
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Enterprise trust, startup agility. We meet you where you are.
            </p>
          </div>
          
          <div className="flex flex-col items-center gap-4">
            {trustSignals.map((signal, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 px-6 py-3 rounded-full bg-background border"
                data-testid={`trust-signal-${index}`}
              >
                <Shield className="h-5 w-5 text-primary shrink-0" />
                <span className="font-medium">{signal}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Final CTA */}
      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="section-cta-title">
            Ready to Transform Your Experience Platform?
          </h2>
          <p className="text-lg opacity-90 mb-10">
            Join leading organizations using Plan The Next Trip to power memorable journeys.
          </p>
          
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login">
              <Button 
                size="lg" 
                variant="secondary" 
                data-testid="button-cta-trial"
              >
                Start Your Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-primary-foreground/30 text-primary-foreground"
                data-testid="button-cta-contact"
              >
                Talk to Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomeSaaS;
