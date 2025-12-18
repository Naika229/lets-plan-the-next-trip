import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Camera,
  Compass,
  Sun,
  DollarSign,
  Play,
  Sparkles,
  ArrowRight,
  Search,
  MapPin,
  Shield,
  Clock,
  Users,
  CheckCircle,
  Mic,
} from "lucide-react";
import { popularDestinations, type YouTubeVideo } from "@shared/schema";
import { useState } from "react";
import { WorldAttractionsMap } from "@/components/WorldAttractionsMap";
import { PuertoRicoFlag } from "@/components/PuertoRicoFlag";
import { Link as WouterLink } from "wouter";

// All images are Puerto Rico-specific locations
const featuredVideos: YouTubeVideo[] = [
  {
    id: "PR-home-1",
    title: "Los Mejores Lugares de Puerto Rico - Guia Completa",
    thumbnail: "https://images.unsplash.com/photo-1579687196544-08ae57ab5966?w=640&h=360&fit=crop",
    channelName: "Jaime Mayol",
    viewCount: "1.2M",
    duration: "22:15",
    publishedAt: "2024-06-15",
    category: "travel",
  },
  {
    id: "PR-home-2",
    title: "Molusco Visita Ponce - Aventuras en La Perla del Sur",
    thumbnail: "https://images.unsplash.com/photo-1580974928064-f0aeef70895a?w=640&h=360&fit=crop",
    channelName: "Molusco TV",
    viewCount: "1.8M",
    duration: "28:50",
    publishedAt: "2024-08-05",
    category: "travel",
  },
  {
    id: "PR-home-3",
    title: "Comida Criolla en el Viejo San Juan - Mofongo y Mas",
    thumbnail: "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=640&h=360&fit=crop",
    channelName: "Chef Piolo",
    viewCount: "1.5M",
    duration: "25:18",
    publishedAt: "2024-03-25",
    category: "food",
  },
  {
    id: "PR-home-4",
    title: "Bahia Bioluminiscente Vieques - Una Experiencia Magica",
    thumbnail: "https://images.unsplash.com/photo-1548444461-bbff8c1c0400?w=640&h=360&fit=crop",
    channelName: "La Gringa Boricua",
    viewCount: "890K",
    duration: "14:45",
    publishedAt: "2024-05-20",
    category: "travel",
  },
];

const features = [
  {
    icon: Camera,
    title: "Must-See Attractions",
    description: "Discover top tourist attractions, landmarks, and hidden gems at your destination.",
  },
  {
    icon: Compass,
    title: "Adventure Activities",
    description: "Find exciting adventures, outdoor activities, and unique local experiences.",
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
            backgroundImage: `url('https://images.unsplash.com/photo-1579687196544-08ae57ab5966?w=1920&q=80')`,
          }}
          aria-label="Beautiful beach in Puerto Rico"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <h1 className="speakable-content font-serif text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
            Discover Puerto Rico
          </h1>
          
          <p className="mx-auto mt-6 max-w-xl text-base text-white/70 sm:text-lg">
            The Island of Enchantment awaits. Plan your adventure to rainforests, beaches, and bioluminescent bays.
          </p>

          <div className="mx-auto mt-10 max-w-lg">
            <label className="mb-3 block text-sm font-medium text-white/80">
              Where are you going to next?
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-white/50" />
                <Input
                  type="search"
                  placeholder="Enter a destination..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-14 rounded-full border-0 bg-white/15 pl-12 pr-12 text-lg text-white placeholder:text-white/50 focus-visible:ring-2 focus-visible:ring-white/40"
                  data-testid="input-hero-search"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={`absolute right-2 top-1/2 -translate-y-1/2 text-white/50 hover:text-white ${isListening ? "animate-pulse text-red-400" : ""}`}
                  onClick={handleVoiceSearch}
                  aria-label="Voice search"
                  data-testid="button-voice-search"
                >
                  <Mic className="h-5 w-5" />
                </Button>
              </div>
              <Link href={`/plan${searchQuery ? `?destination=${encodeURIComponent(searchQuery)}` : ""}`}>
                <Button size="lg" className="h-14 w-full rounded-full px-8 sm:w-auto" data-testid="button-hero-search">
                  Start Planning
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
            
            <div className="mt-6">
              <Link href="/plan?destination=Puerto%20Rico">
                <div className="mx-auto max-w-sm rounded-xl bg-white/10 p-4 backdrop-blur-sm transition-all hover:bg-white/15" data-testid="puerto-rico-snippet">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary">
                      <Sparkles className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <div className="text-left">
                      <p className="font-semibold text-white">Puerto Rico</p>
                      <p className="text-xs text-white/60">Bioluminescent bays, historic Old San Juan, tropical beaches</p>
                    </div>
                  </div>
                </div>
              </Link>
              
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <span className="text-xs text-white/50">Popular:</span>
                {["Vieques", "Culebra", "Ponce", "Rincon", "Fajardo", "Cabo Rojo"].map((dest) => (
                  <Link key={dest} href={`/plan?destination=${encodeURIComponent(dest)}`}>
                    <Badge 
                      variant="outline"
                      className="cursor-pointer border-white/30 text-white hover:bg-white/10"
                      data-testid={`suggestion-${dest.toLowerCase()}`}
                    >
                      {dest}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Municipality: Santa Isabel */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#DC143C] to-[#0039A6] py-8">
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
                <PuertoRicoFlag size="lg" className="rounded shadow-md" />
              </div>
              <div className="text-white">
                <Badge className="mb-2 bg-white/20 text-white border-white/30">
                  <Sparkles className="mr-1 h-3 w-3" />
                  Featured Municipality
                </Badge>
                <h2 className="font-serif text-2xl font-bold sm:text-3xl">Santa Isabel</h2>
                <p className="text-white/80 text-sm sm:text-base max-w-md">
                  Known as "La Ciudad de los Potros" - home to pristine beaches, sugar cane history, and authentic Puerto Rican culture.
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/plan?destination=Santa%20Isabel">
                <Button size="lg" className="bg-white text-[#DC143C] hover:bg-white/90" data-testid="button-explore-santa-isabel">
                  <Compass className="mr-2 h-5 w-5" />
                  Plan Your Visit
                </Button>
              </Link>
              <Link href="/destinations">
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10" data-testid="button-view-destinations">
                  View All Towns
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
              Everything You Need to Plan
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              AI-powered insights to create your perfect trip plan.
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

      {/* YouTube Inspiration Section */}
      <section className="bg-muted py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <Badge className="mb-4">
              <Play className="mr-1 h-3 w-3" />
              Video Inspiration
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
              Discover Puerto Rico Through Local Creators
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              Watch videos from top Puerto Rican influencers and travel creators.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredVideos.map((video) => (
              <Card key={video.id} className="group overflow-hidden hover-elevate" data-testid={`video-card-${video.id}`}>
                <div className="relative aspect-video overflow-hidden">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity group-hover:opacity-100">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90">
                      <Play className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <Badge className="absolute bottom-2 right-2 bg-black/80 text-white">
                    {video.duration}
                  </Badge>
                </div>
                <CardContent className="p-4">
                  <h3 className="line-clamp-2 font-medium text-sm">{video.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{video.channelName}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{video.viewCount} views</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link href="/inspiration">
              <Button variant="outline" size="lg" data-testid="button-view-more-videos">
                View More Videos
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
              Explore All 78 Puerto Rico Municipalities
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              Discover beaches, rainforests, bioluminescent bays, and historic sites.
            </p>
          </div>
          <WorldAttractionsMap />
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            <div>
              <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl">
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
                    description: "Our system fetches weather forecasts, currency rates, and curated content.",
                  },
                  {
                    step: "3",
                    title: "Get Your AI-Powered Plan",
                    description: "Receive a complete itinerary with must-see attractions and safety notes.",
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
    </div>
  );
}
