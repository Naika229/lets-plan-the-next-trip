import { Link, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, ArrowRight, QrCode, Link2, Smartphone, Globe } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

interface VerticalContent {
  slug: string;
  name: string;
  hero: {
    headline: string;
    subheadline: string;
  };
  problems: {
    title: string;
    items: string[];
  };
  whatYouCanBuild: {
    title: string;
    items: string[];
  };
  ecosystem: {
    title: string;
    description: string;
    touchpoints: string[];
  };
  cta: {
    headline: string;
    description: string;
    primaryButton: string;
    secondaryButton: string;
  };
}

const verticalContent: Record<string, VerticalContent> = {
  airports: {
    slug: "airports",
    name: "Airports",
    hero: {
      headline: "Turn Layovers into Experiences",
      subheadline: "Help travelers explore nearby attractions, dining, and activities during layovers or delays. Transform your airport into a gateway to the destination.",
    },
    problems: {
      title: "Problems We Solve for Airports",
      items: [
        "Travelers with layovers have no easy way to discover what's nearby",
        "Missed opportunity to showcase destination attractions",
        "Static kiosk displays don't engage modern travelers",
        "No data on what travelers are interested in exploring",
        "Difficult to partner with local tourism boards and businesses",
      ],
    },
    whatYouCanBuild: {
      title: "What You Can Build",
      items: [
        "QR-powered destination guides at info desks and gates",
        "Personalized layover itineraries based on connection time",
        "Curated local dining and shopping recommendations",
        "Seasonal attraction highlights and event calendars",
        "Partner-branded experiences for tourism boards",
      ],
    },
    ecosystem: {
      title: "How It Works with Your Ecosystem",
      description: "Seamlessly integrate with your existing airport infrastructure and partner networks.",
      touchpoints: [
        "QR codes at information kiosks, gates, and lounges",
        "Links in airport Wi-Fi captive portal pages",
        "Embedded widgets in your airport mobile app",
        "Partner dashboards for tourism boards and hotels",
      ],
    },
    cta: {
      headline: "Ready to Transform Your Airport Experience?",
      description: "Join leading airports using Plan The Next Trip to engage travelers and showcase destinations.",
      primaryButton: "Start Free Trial",
      secondaryButton: "Book a Call",
    },
  },
  hotels: {
    slug: "hotels",
    name: "Hotels",
    hero: {
      headline: "Curate Unforgettable Guest Experiences",
      subheadline: "Give your guests personalized itineraries that extend stays, boost satisfaction, and turn your property into the ultimate local expert.",
    },
    problems: {
      title: "Problems We Solve for Hotels",
      items: [
        "Concierge teams can't scale personalized recommendations",
        "Printed brochures are outdated before they're distributed",
        "No visibility into what guests are actually interested in",
        "Missed upsell opportunities for tours and activities",
        "Difficulty showcasing local partnerships and experiences",
      ],
    },
    whatYouCanBuild: {
      title: "What You Can Build",
      items: [
        "In-room QR codes linking to curated local guides",
        "Check-in tablet with personalized activity recommendations",
        "Branded itinerary builder for guest pre-arrival planning",
        "Seasonal experience packages and special offers",
        "Partner referral tracking for local businesses",
      ],
    },
    ecosystem: {
      title: "How It Works with Your Ecosystem",
      description: "Integrate with your property management and guest engagement systems.",
      touchpoints: [
        "QR codes in rooms, lobbies, and common areas",
        "Links in pre-arrival and welcome emails",
        "Embedded widget in your hotel app or website",
        "Concierge dashboard for personalized recommendations",
      ],
    },
    cta: {
      headline: "Ready to Elevate Your Guest Experience?",
      description: "Join leading hotels and resorts using Plan The Next Trip to delight guests.",
      primaryButton: "Start Free Trial",
      secondaryButton: "Book a Call",
    },
  },
  events: {
    slug: "events",
    name: "Events",
    hero: {
      headline: "Orchestrate Memorable Attendee Journeys",
      subheadline: "Power conferences, festivals, and corporate gatherings with personalized schedules, local recommendations, and real-time collaboration.",
    },
    problems: {
      title: "Problems We Solve for Events",
      items: [
        "Attendees struggle to navigate multi-day agendas",
        "No easy way to share local dining and activity recommendations",
        "Generic event apps don't personalize the experience",
        "Difficult to measure attendee engagement beyond sessions",
        "Sponsors lack visibility into attendee interests",
      ],
    },
    whatYouCanBuild: {
      title: "What You Can Build",
      items: [
        "Badge QR codes linking to personalized event itineraries",
        "Curated local guides for out-of-town attendees",
        "Sponsor-branded experience tracks and activities",
        "Real-time schedule updates and networking meetups",
        "Post-event feedback collection and analytics",
      ],
    },
    ecosystem: {
      title: "How It Works with Your Ecosystem",
      description: "Complement your event registration and engagement platforms.",
      touchpoints: [
        "QR codes on badges, signage, and printed materials",
        "Links in confirmation emails and event apps",
        "Embedded widgets on your event website",
        "Sponsor dashboards for branded content and analytics",
      ],
    },
    cta: {
      headline: "Ready to Transform Your Event Experience?",
      description: "Join leading event organizers using Plan The Next Trip to engage attendees.",
      primaryButton: "Start Free Trial",
      secondaryButton: "Book a Call",
    },
  },
  schools: {
    slug: "schools",
    name: "Schools",
    hero: {
      headline: "Plan Educational Adventures That Inspire",
      subheadline: "Streamline field trip planning, share itineraries with parents, and create memorable learning experiences outside the classroom.",
    },
    problems: {
      title: "Problems We Solve for Schools",
      items: [
        "Field trip planning is time-consuming and fragmented",
        "Parents lack visibility into trip details and schedules",
        "Difficult to coordinate logistics across multiple chaperones",
        "No easy way to capture and share educational objectives",
        "Limited tools for collecting permission and tracking attendance",
      ],
    },
    whatYouCanBuild: {
      title: "What You Can Build",
      items: [
        "Shareable trip itineraries for parents and administrators",
        "Educational activity guides aligned with curriculum",
        "Real-time trip updates and photo sharing",
        "Chaperone coordination and group management tools",
        "Post-trip reflection and learning documentation",
      ],
    },
    ecosystem: {
      title: "How It Works with Your Ecosystem",
      description: "Integrate with your school's communication and planning systems.",
      touchpoints: [
        "Links in parent newsletters and permission forms",
        "QR codes on field trip documentation",
        "Embedded planning tools for teachers and coordinators",
        "Admin dashboards for district-wide trip oversight",
      ],
    },
    cta: {
      headline: "Ready to Simplify Field Trip Planning?",
      description: "Join schools using Plan The Next Trip to create educational adventures.",
      primaryButton: "Start Free Trial",
      secondaryButton: "Book a Call",
    },
  },
  cities: {
    slug: "cities",
    name: "Cities",
    hero: {
      headline: "Showcase Your City to the World",
      subheadline: "Help visitors and residents discover local attractions, events, and hidden gems with AI-powered itineraries that celebrate your community.",
    },
    problems: {
      title: "Problems We Solve for Cities",
      items: [
        "Tourism websites are static and don't personalize recommendations",
        "Visitors miss hidden gems and local favorites",
        "Difficult to promote seasonal events and new attractions",
        "No centralized platform for partner businesses to participate",
        "Limited data on visitor interests and behavior",
      ],
    },
    whatYouCanBuild: {
      title: "What You Can Build",
      items: [
        "City-branded destination discovery portals",
        "Neighborhood guides and walking tour itineraries",
        "Seasonal event calendars and festival experiences",
        "Local business partnership and promotion programs",
        "Visitor analytics and economic impact dashboards",
      ],
    },
    ecosystem: {
      title: "How It Works with Your Ecosystem",
      description: "Connect with your tourism board, local businesses, and community partners.",
      touchpoints: [
        "QR codes at visitor centers, transit hubs, and landmarks",
        "Links on city tourism websites and social media",
        "Embedded widgets for partner hotels and attractions",
        "Partner dashboards for local businesses and tourism boards",
      ],
    },
    cta: {
      headline: "Ready to Showcase Your Destination?",
      description: "Join cities using Plan The Next Trip to attract and delight visitors.",
      primaryButton: "Start Free Trial",
      secondaryButton: "Book a Call",
    },
  },
};

export function VerticalLanding() {
  const { t } = useLanguage();
  const params = useParams<{ vertical: string }>();
  const verticalSlug = params.vertical || "airports";
  
  const content = verticalContent[verticalSlug];
  
  if (!content) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Vertical Not Found</h1>
          <p className="text-muted-foreground mb-6">The requested vertical page does not exist.</p>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            {content.hero.headline}
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            {content.hero.subheadline}
          </p>
          
          <div className="mt-10">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-hero-cta">
                Start Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Problems We Solve */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-problems-title">
              {content.problems.title}
            </h2>
          </div>
          
          <div className="space-y-4">
            {content.problems.items.map((problem, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-background border"
                data-testid={`problem-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{problem}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What You Can Build */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-build-title">
              {content.whatYouCanBuild.title}
            </h2>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2">
            {content.whatYouCanBuild.items.map((item, index) => (
              <div 
                key={index} 
                className="flex items-center gap-3 p-4 rounded-lg bg-muted/50"
                data-testid={`build-${index}`}
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/20">
                  <Check className="h-4 w-4 text-primary" />
                </div>
                <span className="font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works with Your Ecosystem */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="section-ecosystem-title">
              {content.ecosystem.title}
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              {content.ecosystem.description}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {content.ecosystem.touchpoints.map((touchpoint, index) => {
              const icons = [QrCode, Link2, Smartphone, Globe];
              const Icon = icons[index % icons.length];
              return (
                <Card key={index} data-testid={`touchpoint-${index}`}>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <p className="font-medium">{touchpoint}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="section-cta-title">
            {content.cta.headline}
          </h2>
          <p className="text-lg opacity-90 mb-10">
            {content.cta.description}
          </p>
          
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
            <Link href="/partner-login">
              <Button 
                size="lg" 
                variant="secondary" 
                data-testid="button-cta-trial"
              >
                {content.cta.primaryButton}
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
                {content.cta.secondaryButton}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default VerticalLanding;
