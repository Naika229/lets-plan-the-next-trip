import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ArrowRight, Play, Users, Building2, Briefcase, UserCheck } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const demoTopics = [
  "Full walkthrough of the partner dashboard and analytics",
  "Creating and managing QR code campaigns",
  "White-label customization and branding options",
  "AI-powered itinerary generation in action",
  "Real-time collaborative trip planning features",
  "Team management and role-based permissions",
  "Integration options and API capabilities",
  "Billing, plans, and scaling your account",
];

const audiences = [
  {
    icon: Building2,
    title: "Tourism & Hospitality Leaders",
    description: "DMO directors, hotel GMs, and resort managers looking to enhance guest experiences.",
  },
  {
    icon: Briefcase,
    title: "Event & Conference Organizers",
    description: "Planners seeking to streamline attendee journeys and boost engagement.",
  },
  {
    icon: Users,
    title: "Marketing & Partnership Teams",
    description: "Teams evaluating platforms for destination marketing and partner programs.",
  },
  {
    icon: UserCheck,
    title: "Operations & IT Decision-Makers",
    description: "Leaders assessing integration, security, and scalability requirements.",
  },
];

export function Demo() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            See the Platform in Action
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            Get a personalized walkthrough of Plan The Next Trip. See how leading organizations 
            use our platform to create unforgettable experiences for their guests and attendees.
          </p>
          
          <div className="mt-10 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/contact">
              <Button size="lg" data-testid="button-request-demo">
                Request a live demo
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/plan">
              <Button size="lg" variant="outline" data-testid="button-explore-example">
                <Play className="mr-2 h-5 w-5" />
                Explore an example experience
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* What We Show in the Demo */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-demo-topics-title">
              What We Show in the Demo
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              A comprehensive look at everything the platform can do for your organization.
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

      {/* Who Should Join the Demo */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-audience-title">
              Who Should Join the Demo
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Our demos are designed for decision-makers and buyers who are serious about transforming experiences.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {audiences.map((audience, index) => (
              <Card key={index} data-testid={`audience-${index}`}>
                <CardContent className="flex items-start gap-4 pt-6">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                    <audience.icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{audience.title}</h3>
                    <p className="text-muted-foreground">{audience.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/contact">
              <Button size="lg" data-testid="button-schedule-demo">
                Schedule Your Demo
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
