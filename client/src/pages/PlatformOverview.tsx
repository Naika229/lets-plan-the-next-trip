import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Monitor,
  Server,
  Database,
  HardDrive,
  Shield,
  Plug,
  Check,
  ArrowRight,
  Layers,
  Building2,
  Puzzle,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const architectureComponents = [
  {
    icon: Monitor,
    title: "Frontend",
    description: "React-based SPA with server-side rendering capabilities. Responsive, mobile-first design with dark mode support. Built with TypeScript for type safety.",
  },
  {
    icon: Server,
    title: "Backend",
    description: "Express.js API server with RESTful endpoints. Real-time collaboration via WebSockets. Rate limiting, validation, and comprehensive error handling.",
  },
  {
    icon: Database,
    title: "Database",
    description: "PostgreSQL with Drizzle ORM for type-safe queries. Optimized indexes for analytics and high-volume read patterns. Automated migrations and backups.",
  },
  {
    icon: HardDrive,
    title: "Storage",
    description: "Object storage for QR code images and partner assets. CDN-backed delivery for global performance. Automatic optimization and caching.",
  },
  {
    icon: Shield,
    title: "Authentication",
    description: "JWT-based session management with secure token refresh. Role-based access control (RBAC) for team permissions. Optional SSO integration for Enterprise.",
  },
  {
    icon: Plug,
    title: "Integrations",
    description: "OpenAI for AI-powered recommendations. Weather and currency APIs. Webhook support for external systems. RESTful API for custom integrations.",
  },
];

const acquisitionPoints = [
  {
    icon: Layers,
    title: "Multi-Tenant by Design",
    description: "Each partner operates in an isolated environment with dedicated subdomain routing, custom branding, and separate data stores. Built for white-label from day one.",
  },
  {
    icon: Puzzle,
    title: "Modular Architecture",
    description: "Core platform components can be licensed independently: QR engine, itinerary builder, analytics dashboard, or the full stack. Mix and match for your needs.",
  },
  {
    icon: Building2,
    title: "Enterprise-Ready Infrastructure",
    description: "Horizontal scaling, load balancing, and auto-recovery built in. SOC 2 compliant with audit logging. Ready for due diligence and technical evaluation.",
  },
  {
    icon: TrendingUp,
    title: "Proven Unit Economics",
    description: "Clear revenue attribution per tenant. Predictable cost structure with defined margins. Comprehensive analytics for LTV, churn, and expansion metrics.",
  },
];

export function PlatformOverview() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            Experience Infrastructure, from Tenant to QR Scan
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            A technical deep-dive into the platform architecture that powers personalized 
            travel and event experiences at scale.
          </p>
        </div>
      </section>

      {/* High-Level Architecture */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-architecture-title">
              High-Level Architecture
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Built on modern, battle-tested technologies designed for reliability, performance, and developer experience.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {architectureComponents.map((component, index) => (
              <Card key={index} data-testid={`architecture-${index}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <component.icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{component.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{component.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Built for Acquisition and Licensing */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-acquisition-title">
              Built for Acquisition and Licensing
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you're evaluating a strategic acquisition or exploring licensing opportunities, 
              our platform is structured for clean handoffs and flexible deployment.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {acquisitionPoints.map((point, index) => (
              <Card key={index} data-testid={`acquisition-${index}`}>
                <CardContent className="flex items-start gap-4 pt-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <point.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{point.title}</h3>
                    <p className="text-muted-foreground">{point.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/contact">
              <Button size="lg" data-testid="button-contact-team">
                Talk to Our Team
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default PlatformOverview;
