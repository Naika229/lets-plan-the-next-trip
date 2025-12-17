import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, Plane, Hotel, Sun, DollarSign, Sparkles, Play, Shield, ArrowRight } from "lucide-react";

const faqs = [
  {
    category: "Getting Started",
    icon: HelpCircle,
    questions: [
      {
        q: "How does TripPlanner work?",
        a: "TripPlanner uses AI to aggregate real-time data from multiple sources including flight prices, hotel availability, weather forecasts, and currency rates. Simply enter your destination, travel dates, and preferences, and we'll generate a comprehensive trip plan with personalized itineraries.",
      },
      {
        q: "Is TripPlanner free to use?",
        a: "Yes! TripPlanner is completely free to use. You can plan unlimited trips, compare prices, and generate AI-powered itineraries at no cost.",
      },
      {
        q: "Do I need to create an account?",
        a: "No account is required to use TripPlanner. However, creating an account allows you to save your trip plans and access them later from any device.",
      },
    ],
  },
  {
    category: "Flights & Hotels",
    icon: Plane,
    questions: [
      {
        q: "Are the flight and hotel prices accurate?",
        a: "We display real-time prices from third-party providers. However, prices can change frequently based on availability and demand. We recommend booking directly with airlines or hotels after confirming the final price.",
      },
      {
        q: "Can I book flights and hotels through TripPlanner?",
        a: "TripPlanner is an informational platform that helps you compare options. To book, you'll be directed to the airline's or hotel's official website or trusted booking partners like Google Flights, Trivago, and others.",
      },
      {
        q: "Can I search for multi-city trips?",
        a: "Yes! You can plan trips with multiple destinations. Simply add additional cities to your itinerary and we'll help you find the best routes and accommodations for each stop.",
      },
    ],
  },
  {
    category: "Weather & Currency",
    icon: Sun,
    questions: [
      {
        q: "How accurate are the weather forecasts?",
        a: "We provide weather forecasts for your travel dates based on historical data and current predictions. For trips more than 7 days out, we show typical weather patterns for that time of year. Always check closer to your departure for the most accurate forecast.",
      },
      {
        q: "Are currency exchange rates real-time?",
        a: "Yes, we display current exchange rates updated regularly throughout the day. However, actual rates when exchanging money may vary slightly depending on your bank or exchange service.",
      },
    ],
  },
  {
    category: "AI Itineraries",
    icon: Sparkles,
    questions: [
      {
        q: "How does the AI generate itineraries?",
        a: "Our AI analyzes your preferences, travel style, interests, and destination to create personalized day-by-day plans. It considers factors like opening hours, travel time between attractions, and local recommendations.",
      },
      {
        q: "Can I customize the AI-generated itinerary?",
        a: "The AI provides suggestions based on your preferences. You can use the generated itinerary as a starting point and modify it according to your specific needs and interests.",
      },
      {
        q: "Are the AI recommendations reliable?",
        a: "Our AI provides helpful suggestions based on travel data and user preferences. However, we always recommend verifying details like opening hours, reservation requirements, and current availability before your trip.",
      },
    ],
  },
  {
    category: "Video Inspiration",
    icon: Play,
    questions: [
      {
        q: "Where do the travel videos come from?",
        a: "We curate travel videos from popular YouTube creators who share destination guides, hidden gems, food tours, and local experiences. You can search for videos about any city you're planning to visit.",
      },
      {
        q: "Can I save videos for later?",
        a: "You can watch videos directly on our platform or click through to YouTube to add them to your own playlists for future reference.",
      },
    ],
  },
  {
    category: "Safety & Privacy",
    icon: Shield,
    questions: [
      {
        q: "Is my personal information secure?",
        a: "Yes, we take your privacy seriously. We don't store sensitive personal information, and any data you provide is used solely to generate your trip plans. See our Privacy Policy for full details.",
      },
      {
        q: "Do you provide travel safety information?",
        a: "Yes! Each trip plan includes safety notes and we link to official government travel advisories. We recommend checking these resources before traveling, especially for international destinations.",
      },
    ],
  },
];

export function FAQs() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:py-16">
      <div className="mb-12 text-center">
        <Badge variant="outline" className="mb-4">
          <HelpCircle className="mr-1 h-3 w-3" />
          FAQs
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          Find answers to common questions about TripPlanner and how to make the most of your travel planning experience.
        </p>
      </div>

      <div className="space-y-8">
        {faqs.map((section) => (
          <div key={section.category}>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                <section.icon className="h-4 w-4 text-primary" />
              </div>
              <h2 className="text-lg font-semibold">{section.category}</h2>
            </div>
            <Accordion type="single" collapsible className="w-full">
              {section.questions.map((item, index) => (
                <AccordionItem key={index} value={`${section.category}-${index}`}>
                  <AccordionTrigger className="text-left" data-testid={`faq-q-${section.category.toLowerCase().replace(/\s+/g, "-")}-${index}`}>
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}
      </div>

      <div className="mt-16 rounded-lg bg-muted p-8 text-center">
        <h3 className="text-xl font-semibold mb-2">Still have questions?</h3>
        <p className="text-muted-foreground mb-6">
          Start planning your trip and experience TripPlanner firsthand.
        </p>
        <Link href="/plan">
          <Button data-testid="button-faq-start-planning">
            Start Planning Your Trip
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
