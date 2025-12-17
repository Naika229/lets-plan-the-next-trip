import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Plane,
  Hotel,
  Sun,
  DollarSign,
  Play,
  Sparkles,
  ArrowRight,
  Search,
  MapPin,
  Star,
  Shield,
  Clock,
  Users,
  CheckCircle,
  Mic,
} from "lucide-react";
import { popularDestinations } from "@shared/schema";
import { useState } from "react";

const features = [
  {
    icon: Plane,
    title: "Live Flight Prices",
    description: "Compare real-time flight prices from multiple airlines to find the best deals.",
  },
  {
    icon: Hotel,
    title: "Hotel Comparisons",
    description: "Browse hotels with live availability, ratings, and price comparisons.",
  },
  {
    icon: Sun,
    title: "Weather Forecasts",
    description: "Get accurate 7-day weather predictions for your destination.",
  },
  {
    icon: DollarSign,
    title: "Currency Rates",
    description: "Real-time currency conversion to help you budget your trip.",
  },
  {
    icon: Play,
    title: "Video Inspiration",
    description: "Watch curated travel videos to discover hidden gems and local tips.",
  },
  {
    icon: Sparkles,
    title: "AI Itineraries",
    description: "Get personalized day-by-day plans created by artificial intelligence.",
  },
];

const testimonials = [
  {
    name: "Sarah M.",
    location: "New York",
    rating: 5,
    text: "This tool saved me hours of planning. The AI-generated itinerary was spot-on!",
  },
  {
    name: "James L.",
    location: "London",
    rating: 5,
    text: "The live flight and hotel prices helped me save over $500 on my trip to Tokyo.",
  },
  {
    name: "Emma K.",
    location: "Sydney",
    rating: 5,
    text: "Love the YouTube integration - discovered amazing local restaurants I never would have found.",
  },
];

const stats = [
  { value: "50K+", label: "Trips Planned" },
  { value: "120+", label: "Destinations" },
  { value: "4.9", label: "User Rating" },
  { value: "24/7", label: "AI Support" },
];

export function Home() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isListening, setIsListening] = useState(false);

  const handleVoiceSearch = () => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.onstart = () => setIsListening(true);
      recognition.onend = () => setIsListening(false);
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
      };
      recognition.start();
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
          <Badge variant="secondary" className="mb-6 gap-2 bg-white/10 text-white backdrop-blur-sm">
            <Sparkles className="h-3 w-3" />
            AI-Powered Trip Planning
          </Badge>
          
          <h1 className="speakable-content font-serif text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
            Help Me Plan My
            <span className="block text-primary">Next Adventure</span>
          </h1>
          
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/80 sm:text-xl">
            Plan your perfect trip with live flight prices, hotel deals, weather forecasts, 
            and personalized AI-powered itineraries. All in one place.
          </p>

          <div className="mx-auto mt-8 max-w-xl">
            <div className="flex gap-2 rounded-lg bg-white/10 p-2 backdrop-blur-sm">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-white/60" />
                <Input
                  type="search"
                  placeholder="Where do you want to go? Try 'Paris in summer'..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-12 border-0 bg-white/10 pl-10 pr-10 text-white placeholder:text-white/60 focus-visible:ring-white/30"
                  data-testid="input-hero-search"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={`absolute right-1 top-1/2 -translate-y-1/2 text-white/60 hover:text-white ${isListening ? "animate-pulse text-red-400" : ""}`}
                  onClick={handleVoiceSearch}
                  aria-label="Voice search"
                  data-testid="button-voice-search"
                >
                  <Mic className="h-5 w-5" />
                </Button>
              </div>
              <Link href={`/plan${searchQuery ? `?destination=${encodeURIComponent(searchQuery)}` : ""}`}>
                <Button className="h-12 px-6" data-testid="button-hero-search">
                  <span className="hidden sm:inline">Start Planning</span>
                  <ArrowRight className="h-5 w-5 sm:ml-2" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm text-white/60">Popular:</span>
            {popularDestinations.slice(0, 5).map((dest) => (
              <Link key={dest.code} href={`/plan?destination=${encodeURIComponent(dest.city)}`}>
                <Badge 
                  variant="outline" 
                  className="cursor-pointer border-white/20 text-white hover:bg-white/10"
                  data-testid={`badge-destination-${dest.code}`}
                >
                  {dest.city}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-card py-8">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-3xl font-bold text-primary">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <Badge variant="outline" className="mb-4">Features</Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              Everything You Need to Plan
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              We aggregate real-time data from trusted sources and layer AI-powered insights 
              to create your perfect trip plan.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="hover-elevate" data-testid={`feature-card-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}>
                <CardContent className="p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <Badge variant="outline" className="mb-4">How It Works</Badge>
              <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                Plan Your Trip in 3 Simple Steps
              </h2>
              <div className="mt-8 space-y-6">
                {[
                  {
                    step: "1",
                    title: "Tell Us Your Preferences",
                    description: "Enter your destination, dates, budget, and travel style.",
                  },
                  {
                    step: "2",
                    title: "We Gather Real-Time Data",
                    description: "Our system fetches live prices, weather, and curated content.",
                  },
                  {
                    step: "3",
                    title: "Get Your AI-Powered Plan",
                    description: "Receive a complete itinerary with safety notes and cost estimates.",
                  },
                ].map((item) => (
                  <div key={item.step} className="flex gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="font-semibold">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/plan">
                <Button className="mt-8" size="lg" data-testid="button-get-started">
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>

            <div className="relative">
              <div className="grid gap-4">
                {popularDestinations.slice(0, 4).map((dest, i) => (
                  <Link key={dest.code} href={`/plan?destination=${encodeURIComponent(dest.city)}`}>
                    <Card 
                      className={`hover-elevate ${i % 2 === 0 ? "ml-0 lg:ml-8" : "mr-0 lg:mr-8"}`}
                      data-testid={`destination-card-${dest.code}`}
                    >
                      <CardContent className="flex items-center gap-4 p-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                          <MapPin className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold">{dest.city}</p>
                          <p className="text-sm text-muted-foreground">{dest.country}</p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <Badge variant="outline" className="mb-4">Testimonials</Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              Loved by Travelers Worldwide
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((testimonial, i) => (
              <Card key={i} data-testid={`testimonial-${i}`}>
                <CardContent className="p-6">
                  <div className="mb-4 flex">
                    {Array.from({ length: testimonial.rating }).map((_, j) => (
                      <Star key={j} className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-muted-foreground">"{testimonial.text}"</p>
                  <div className="mt-4 flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.location}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground lg:py-24">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl">
            Ready to Plan Your Dream Trip?
          </h2>
          <p className="mx-auto mt-4 max-w-xl opacity-90">
            Join thousands of travelers who have discovered the easiest way to plan 
            their perfect vacation.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/plan">
              <Button size="lg" variant="secondary" data-testid="button-cta-plan">
                Start Planning Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-primary-foreground/30 bg-transparent text-primary-foreground"
              data-testid="button-cta-demo"
            >
              Watch Demo
            </Button>
          </div>

          <div className="mt-12 flex flex-wrap justify-center gap-6 opacity-80">
            {[
              { icon: Shield, text: "Secure & Private" },
              { icon: Clock, text: "Plans in Minutes" },
              { icon: Users, text: "24/7 Support" },
              { icon: CheckCircle, text: "Free to Start" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-2 text-sm">
                <item.icon className="h-4 w-4" />
                {item.text}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
