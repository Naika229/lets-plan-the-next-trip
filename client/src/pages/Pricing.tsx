import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const pricingTiers = [
  {
    name: "Starter",
    price: "$29",
    period: "/month",
    bestFor: "Best for small businesses and individual properties getting started with digital experiences.",
    features: [
      "1 branded partner portal",
      "Up to 5 QR code campaigns",
      "Basic analytics dashboard",
      "Email support",
      "2 team member seats",
      "Standard itinerary templates",
    ],
    cta: "Start Free Trial",
    variant: "outline" as const,
    popular: false,
  },
  {
    name: "Growth",
    price: "$99",
    period: "/month",
    bestFor: "Best for growing organizations that need advanced features and deeper insights.",
    features: [
      "3 branded partner portals",
      "Unlimited QR code campaigns",
      "Advanced analytics with exports",
      "Priority email & chat support",
      "10 team member seats",
      "Custom itinerary templates",
      "API access",
      "Embeddable widgets",
    ],
    cta: "Start Free Trial",
    variant: "default" as const,
    popular: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    bestFor: "Best for large organizations with complex needs, multiple properties, and high-volume traffic.",
    features: [
      "Unlimited branded portals",
      "Unlimited QR campaigns",
      "Real-time analytics & dashboards",
      "Dedicated success manager",
      "Unlimited team seats",
      "Custom integrations",
      "SSO & advanced security",
      "SLA & uptime guarantee",
      "White-glove onboarding",
    ],
    cta: "Contact Sales",
    variant: "outline" as const,
    popular: false,
  },
];

export function Pricing() {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="py-24 px-6 bg-gradient-to-br from-background via-background to-muted">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl" data-testid="hero-headline">
            Simple Pricing for Serious Experiences
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl" data-testid="hero-subheadline">
            Start with a 14-day free trial. No credit card required. 
            Upgrade, downgrade, or cancel anytime.
          </p>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-20 px-6">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-3">
            {pricingTiers.map((tier, index) => (
              <Card 
                key={index} 
                className={`relative flex flex-col ${tier.popular ? 'border-primary shadow-lg' : ''}`}
                data-testid={`pricing-tier-${tier.name.toLowerCase()}`}
              >
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
                    Most Popular
                  </Badge>
                )}
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">{tier.name}</CardTitle>
                  <div className="mt-4">
                    <span className="text-4xl font-bold">{tier.price}</span>
                    <span className="text-muted-foreground">{tier.period}</span>
                  </div>
                  <CardDescription className="mt-4">
                    {tier.bestFor}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {tier.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-start gap-3">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 mt-0.5">
                          <Check className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Link href={tier.name === "Enterprise" ? "/contact" : "/partner-login"} className="w-full">
                    <Button 
                      variant={tier.variant} 
                      className="w-full" 
                      size="lg"
                      data-testid={`button-${tier.name.toLowerCase()}-cta`}
                    >
                      {tier.cta}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Closing Section */}
      <section className="py-24 px-6 bg-muted/30">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl" data-testid="closing-headline">
            You're Not Just Buying Software. You're Buying an Engine.
          </h2>
          
          <p className="mt-6 text-lg text-muted-foreground">
            Plan The Next Trip isn't just a tool—it's the infrastructure that powers memorable experiences 
            for your guests, attendees, and visitors. Every feature is designed to help you convert 
            curiosity into action, and action into loyalty. Invest in experiences that scale.
          </p>
          
          <div className="mt-10">
            <Link href="/partner-login">
              <Button size="lg" data-testid="button-final-cta">
                Start Your Free Trial
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Pricing;
