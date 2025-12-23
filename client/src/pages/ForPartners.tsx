import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Plane,
  Building2,
  Calendar,
  GraduationCap,
  Building,
  Check,
  ArrowRight,
  Users,
  BarChart3,
  Palette,
  QrCode,
  Headphones,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const verticals = [
  {
    icon: Plane,
    title: "Airports & Transit Hubs",
    description: "Help travelers explore nearby attractions during layovers or delays.",
  },
  {
    icon: Building2,
    title: "Hotels & Resorts",
    description: "Curate personalized guest itineraries that extend stays and boost satisfaction.",
  },
  {
    icon: Calendar,
    title: "Event Organizers",
    description: "Guide attendees through conferences, festivals, and multi-day experiences.",
  },
  {
    icon: GraduationCap,
    title: "Schools & Universities",
    description: "Plan student trips, campus tours, and educational excursions seamlessly.",
  },
  {
    icon: Building,
    title: "City Programs & DMOs",
    description: "Promote local tourism and cultural experiences to visitors and residents.",
  },
];

const benefits = [
  "White-labeled portal with your branding, logo, and colors",
  "Unlimited QR code campaigns with real-time scan analytics",
  "AI-powered itinerary suggestions tailored to your audience",
  "Multi-language support (English and Spanish)",
  "Dedicated partner dashboard with traffic and engagement metrics",
  "Team accounts with role-based access control",
  "Embeddable widgets for your website or app",
  "Priority support and onboarding assistance",
];

const useCases = [
  {
    title: "Airport Welcome Desk",
    scenario: "A traveler scans a QR code at the airport info kiosk and instantly receives a curated 3-day itinerary based on their interests and flight schedule.",
  },
  {
    title: "Hotel Concierge Tablet",
    scenario: "Guests at check-in access a branded trip planner pre-loaded with local dining, tours, and attractions recommended by the property.",
  },
  {
    title: "Conference Attendee App",
    scenario: "Event attendees scan their badge QR to view sessions, networking events, and nearby restaurants all in one collaborative itinerary.",
  },
  {
    title: "School Field Trip Coordinator",
    scenario: "Teachers build and share educational itineraries with parents, tracking RSVPs and sending real-time updates during the trip.",
  },
];

const steps = [
  {
    number: "1",
    title: "Sign Up",
    description: "Create your free partner account in under 2 minutes.",
  },
  {
    number: "2",
    title: "Customize",
    description: "Add your branding, set up categories, and configure your portal.",
  },
  {
    number: "3",
    title: "Deploy",
    description: "Generate QR codes and embed widgets on your properties or materials.",
  },
  {
    number: "4",
    title: "Analyze",
    description: "Track scans, visits, and engagement from your partner dashboard.",
  },
];

export function ForPartners() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Section 1: Hero */}
      <section className="relative py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            Partner With Plan The Next Trip
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            Give your guests, attendees, and visitors a seamless way to discover and plan experiences. 
            Our white-label platform makes you the hero of their journey.
          </p>
          
          <div className="mt-10">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-start-trial">
                Start a free partner trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Section 2: If You Host People, This Platform Is for You */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-verticals-title">
              If You Host People, This Platform Is for You
            </h2>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Whether you welcome travelers, students, or event attendees, we help you deliver unforgettable experiences.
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

      {/* Section 3: What You Get as a Partner */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-benefits-title">
              What You Get as a Partner
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Everything you need to launch, manage, and grow your experience platform.
            </p>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`benefit-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Example Partner Use Cases */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-use-cases-title">
              Example Partner Use Cases
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              See how organizations like yours are using Plan The Next Trip.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {useCases.map((useCase, index) => (
              <Card key={index} data-testid={`use-case-${index}`}>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-lg mb-2">{useCase.title}</h3>
                  <p className="text-muted-foreground">{useCase.scenario}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: How It Works */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-how-it-works-title">
              How It Works
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Get started in four simple steps.
            </p>
          </div>
          
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={index} className="text-center" data-testid={`step-${index}`}>
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground text-xl font-bold">
                  {step.number}
                </div>
                <h3 className="font-semibold text-lg mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            ))}
          </div>
          
          <div className="mt-12 text-center">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-get-started">
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default ForPartners;
