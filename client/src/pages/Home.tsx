import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Camera,
  Compass,
  Sun,
  DollarSign,
  Play,
  Sparkles,
  ArrowRight,
  MapPin,
  Shield,
  Clock,
  Users,
  CheckCircle,
  X,
  Info,
  Bot,
  Lock,
} from "lucide-react";
import { useState } from "react";
import { popularDestinations, type YouTubeVideo } from "@shared/schema";
import { WorldAttractionsMap } from "@/components/WorldAttractionsMap";
import { PuertoRicoFlag } from "@/components/PuertoRicoFlag";
import { useLanguage } from "@/contexts/LanguageContext";
import { PartnerBanner } from "@/components/PartnerBanner";
import { usePartner } from "@/contexts/PartnerContext";
import { setVideoRedirectContext } from "@/components/ReturnBanner";

// Puerto Rico content - verified YouTube search links that always work
const featuredVideos = [
  {
    id: "PR-home-1",
    title: "Best Places to Visit in Puerto Rico",
    thumbnail: "https://images.unsplash.com/photo-1579687196544-08ae57ab5966?w=640&h=360&fit=crop",
    channelName: "Discover Puerto Rico",
    viewCount: "1.2M",
    duration: "22:15",
    videoUrl: "https://www.youtube.com/results?search_query=best+places+to+visit+puerto+rico+2024",
  },
  {
    id: "PR-home-2",
    title: "Puerto Rico Travel Vlog - Hidden Gems",
    thumbnail: "https://images.unsplash.com/photo-1580974928064-f0aeef70895a?w=640&h=360&fit=crop",
    channelName: "MoluscoTV",
    viewCount: "1.8M",
    duration: "28:50",
    videoUrl: "https://www.youtube.com/@moluscotv",
  },
  {
    id: "PR-home-3",
    title: "Puerto Rico Food Tour - Mofongo & More",
    thumbnail: "https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?w=640&h=360&fit=crop",
    channelName: "Puerto Rico Eats",
    viewCount: "1.5M",
    duration: "25:18",
    videoUrl: "https://www.youtube.com/results?search_query=puerto+rico+food+tour+mofongo",
  },
  {
    id: "PR-home-4",
    title: "Bioluminescent Bay Vieques - Night Tour",
    thumbnail: "https://images.unsplash.com/photo-1548444461-bbff8c1c0400?w=640&h=360&fit=crop",
    channelName: "Travel PR",
    viewCount: "890K",
    duration: "14:45",
    videoUrl: "https://www.youtube.com/results?search_query=bioluminescent+bay+vieques+puerto+rico",
  },
];

export function Home() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const isSharedVisit = searchParams.includes("ref=share");
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(isSharedVisit);
  const { t, language } = useLanguage();
  const { partner, isPartnerSite } = usePartner();

  const getPartnerLink = (path: string) => {
    if (isPartnerSite && partner) {
      return `/partner/${partner.subdomain}${path}`;
    }
    return path;
  };

  const features = [
    {
      icon: Camera,
      title: t("home.mustSeeAttractions"),
      description: t("home.mustSeeAttractionsDesc"),
      link: "/destinations",
      external: false,
    },
    {
      icon: Compass,
      title: t("home.adventureActivities"),
      description: t("home.adventureActivitiesDesc"),
      link: "/destinations?tag=adventure",
      external: false,
    },
    {
      icon: Sun,
      title: t("home.weatherForecasts"),
      description: t("home.weatherForecastsDesc"),
      link: "https://weather.com/weather/today/l/18.2208,-66.5901",
      external: true,
    },
    {
      icon: DollarSign,
      title: t("home.currencyRates"),
      description: t("home.currencyRatesDesc"),
      link: "https://www.xe.com/currencyconverter/",
      external: true,
    },
    {
      icon: Play,
      title: t("home.videoInspiration"),
      description: t("home.videoInspirationDesc"),
      link: "/inspiration",
      external: false,
    },
    {
      icon: Sparkles,
      title: t("home.aiItineraries"),
      description: t("home.aiItinerariesDesc"),
      link: "/plan",
      external: false,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      {/* Partner Banner - Prominent branding for partner sites */}
      <PartnerBanner />

      {/* Welcome banner for visitors from shared links */}
      {showWelcomeBanner && (
        <div className="bg-primary/10 border-b border-primary/20 px-4 py-3">
          <div className="mx-auto max-w-7xl flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <p className="text-sm">
                <span className="font-medium">{t("hero.title")}!</span>
                <span className="text-muted-foreground ml-1">{t("hero.startPlanning")}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/example-experience" asChild>
                <Button size="sm" data-testid="button-banner-start-planning">
                  {t("partners.cta.startPlanning")}
                </Button>
              </Link>
              <Button 
                size="icon" 
                variant="ghost" 
                onClick={() => setShowWelcomeBanner(false)}
                aria-label="Dismiss banner"
                data-testid="button-dismiss-banner"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      <section className="relative flex min-h-[80vh] items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1579687196544-08ae57ab5966?w=1920&q=80')`,
          }}
          aria-label="Beautiful beach in Puerto Rico"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/60 to-black/80" />
        
        <div className="relative z-10 mx-auto max-w-3xl px-6 text-center">
          <h1 className="speakable-content font-serif text-5xl font-bold tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl" data-speakable="true">
            {isPartnerSite && partner?.defaultDestination ? partner.defaultDestination : t("home.mainTitle")}
          </h1>
          
          <p className="mx-auto mt-6 max-w-xl text-base text-white/90 sm:text-lg">
            {isPartnerSite && partner?.branding ? 
              (language === 'es' ? partner.branding.tagline_es || partner.branding.tagline : partner.branding.tagline_en || partner.branding.tagline) || partner.description
              : t("hero.subtitle")}
          </p>
          
          <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-4 sm:px-6 py-2 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-yellow-300 shrink-0" />
            <span className="text-sm font-medium text-white text-center">
              {isPartnerSite && partner?.branding?.tagline_es ? (
                <>
                  <span className="block sm:inline">"{partner.branding.tagline_es}"</span>
                  {language === 'en' && partner.branding.tagline_en && (
                    <>
                      <span className="hidden sm:inline"> - </span>
                      <span className="block sm:inline text-white/80">{partner.branding.tagline_en}</span>
                    </>
                  )}
                </>
              ) : (
                <>
                  <span className="block sm:inline">"La Isla del Encanto"</span>
                  {language === 'en' && (
                    <>
                      <span className="hidden sm:inline"> - </span>
                      <span className="block sm:inline text-white/80">The Island of Enchantment</span>
                    </>
                  )}
                </>
              )}
            </span>
            <Sparkles className="h-4 w-4 text-yellow-300 shrink-0" />
          </div>

          <div className="mx-auto mt-10 max-w-lg text-center">
            <Link href={`/example-experience?destination=${encodeURIComponent(isPartnerSite && partner?.defaultDestination ? partner.defaultDestination : "Puerto Rico")}`}>
              <Button 
                size="lg" 
                className="h-14 rounded-full px-10 text-lg" 
                data-testid="button-start-planning"
              >
                {t("partners.cta.startPlanning")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            
            <div className="mt-8">
              <p className="mb-3 text-sm text-white/60">{t("home.exploreMunicipality")}</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {["Vieques", "Culebra", "Ponce", "Rincon", "Fajardo", "Cabo Rojo"].map((dest) => (
                  <Link key={dest} href={`/example-experience?destination=${encodeURIComponent(dest)}`}>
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
                  {t("home.featuredMunicipality")}
                </Badge>
                <h2 className="font-serif text-2xl font-bold sm:text-3xl">Santa Isabel</h2>
                <p className="text-white/80 text-sm sm:text-base max-w-md">
                  {t("home.santaIsabelDesc")}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/example-experience?destination=Santa%20Isabel" asChild>
                <Button size="lg" className="bg-white text-[#DC143C] hover:bg-white/90" data-testid="button-explore-santa-isabel">
                  <Compass className="mr-2 h-5 w-5" />
                  {t("partners.cta.planTrip")}
                </Button>
              </Link>
              <a href="https://www.youtube.com/results?search_query=Santa+Isabel+Puerto+Rico+travel" target="_blank" rel="noopener noreferrer" onClick={() => setVideoRedirectContext("/")}>
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10" data-testid="button-watch-videos">
                  {t("home.watchVideos")}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-16">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl" data-speakable="true">
              {t("home.aiPoweredFeatures")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              {t("home.aiPoweredFeaturesDesc")}
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card 
                key={feature.title} 
                className="cursor-pointer hover-elevate" 
                onClick={() => {
                  if (feature.external) {
                    window.open(feature.link, "_blank", "noopener,noreferrer");
                  } else {
                    navigate(getPartnerLink(feature.link));
                  }
                }}
                data-testid={`feature-card-${feature.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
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
              {t("home.videoInspiration")}
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl" data-speakable="true">
              {t("home.prTravelVideos")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              {t("home.prTravelVideosDesc")}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredVideos.map((video) => (
              <a 
                key={video.id}
                href={video.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setVideoRedirectContext("/")}
              >
                <Card className="cursor-pointer hover-elevate" data-testid={`video-card-${video.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Play className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="line-clamp-2 font-medium text-sm">{video.title}</h3>
                        <p className="mt-1 text-xs text-muted-foreground truncate">{video.channelName}</p>
                        <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{video.duration}</span>
                          <span>{video.viewCount} views</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link href="/inspiration">
              <Button variant="outline" size="lg" data-testid="button-view-more-videos">
                {t("home.viewMoreVideos")}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center mb-12">
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl" data-speakable="true">
              {t("home.exploreAll78")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              {t("home.exploreAll78Desc")}
            </p>
          </div>
          <WorldAttractionsMap />
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 bg-white dark:bg-background flex justify-center">
        <div className="max-w-[900px] w-full px-5">
          <h2 className="text-3xl font-bold mb-5 text-foreground" data-speakable="true">
            {language === "es" ? "Cómo Funciona" : "How It Works"}
          </h2>
          <p className="text-base leading-7 text-muted-foreground mb-5">
            {language === "es"
              ? "Planificar tu viaje perfecto a Puerto Rico es simple y rápido."
              : "Planning your perfect Puerto Rico trip is simple and fast."
            }
          </p>
          <div className="mt-8 space-y-8">
            {[
              {
                title: language === "es" ? "1. Elige tu Destino" : "1. Choose Your Destination",
                description: language === "es" 
                  ? "Selecciona de los 78 municipios de Puerto Rico o deja que nuestra IA te sugiera los mejores lugares basados en tus intereses."
                  : "Select from Puerto Rico's 78 municipalities or let our AI suggest the best places based on your interests."
              },
              {
                title: language === "es" ? "2. Personaliza tu Estilo" : "2. Customize Your Style",
                description: language === "es"
                  ? "Elige tu estilo de viaje — aventura, playa, cultura, comida, romance o bienestar. Selecciona hasta 2 estilos para combinar experiencias."
                  : "Choose your travel style — adventure, beach, culture, food, romance, or wellness. Select up to 2 styles to mix experiences."
              },
              {
                title: language === "es" ? "3. Obtén tu Itinerario" : "3. Get Your Itinerary",
                description: language === "es"
                  ? "Nuestra IA genera un itinerario día por día con atracciones, restaurantes y actividades. Edita, agrega o elimina lo que quieras."
                  : "Our AI generates a day-by-day itinerary with attractions, restaurants, and activities. Edit, add, or remove anything you want."
              },
              {
                title: language === "es" ? "4. Comparte y Colabora" : "4. Share & Collaborate",
                description: language === "es"
                  ? "Invita a amigos y familia a colaborar en tiempo real. Todos pueden agregar sugerencias y votar por actividades."
                  : "Invite friends and family to collaborate in real-time. Everyone can add suggestions and vote on activities."
              },
              {
                title: language === "es" ? "5. Actualiza una vez — todos lo ven" : "5. Update once — everyone sees it",
                description: language === "es"
                  ? "Cambia un horario, agrega una nota o ajusta un detalle. Todo el grupo ve la actualización al instante, manteniéndolos en la misma página."
                  : "Change a time, add a note, or adjust a detail. The entire group sees the update instantly, keeping everyone on the same page."
              },
              {
                title: language === "es" ? "6. Diseñado para expandirse" : "6. Built for expansion",
                description: language === "es"
                  ? "Detrás de escena, la plataforma funciona con infraestructura modular. Eso significa que nuevas categorías, socios y experiencias pueden integrarse sin reconstruir el sistema."
                  : "Behind the scenes, the platform runs on modular infrastructure. That means new categories, partners, and experiences can plug in without rebuilding the system."
              },
            ].map((item) => (
              <div key={item.title} className="mb-8">
                <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-base text-muted-foreground leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/example-experience" asChild>
              <Button size="lg" data-testid="button-get-started">
                {t("partners.cta.startPlanning")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Fun Fact Section - Isla del Cordero */}
      <section className="border-t bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 py-12">
        <div className="mx-auto max-w-4xl px-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">{t("home.funFact")}</span>
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <p className="text-lg md:text-xl font-medium text-foreground">
            {t("home.funFactCordero")}
          </p>
        </div>
      </section>

      {/* Collapsible Info Section - About, AI Transparency, Privacy */}
      <section className="py-12 lg:py-16 bg-muted/50">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl mb-6 text-center" data-speakable="true">
            {language === "es" ? "Más Información" : "Learn More"}
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {/* About the Platform */}
            <AccordionItem value="about">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Info className="h-5 w-5 text-primary shrink-0" />
                  <span className="font-semibold">
                    {language === "es" ? "Sobre la Plataforma" : "About the Platform"}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 text-sm leading-relaxed text-muted-foreground pt-2">
                  <p>
                    {language === "es" 
                      ? "PlanTheNextTrip es más que una herramienta de planificación — es una infraestructura modular y bilingüe diseñada para ayudar a grupos a moverse juntos con facilidad."
                      : "PlanTheNextTrip is more than a planning tool — it's a modular, bilingual infrastructure built to help groups move together with ease."
                    }
                  </p>
                  <p>
                    {language === "es"
                      ? "La misma arquitectura que impulsa unas vacaciones familiares puede adaptarse a retiros corporativos, luna de miel, aventuras en solitario o excursiones comunitarias."
                      : "The same architecture that powers a family vacation can adapt to corporate retreats, honeymoons, solo adventures, or community excursions."
                    }
                  </p>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* AI Transparency */}
            <AccordionItem value="ai">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Bot className="h-5 w-5 text-primary shrink-0" />
                  <span className="font-semibold">
                    {language === "es" ? "Transparencia de IA" : "AI Transparency"}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 text-sm leading-relaxed text-muted-foreground pt-2">
                  <p>
                    {language === "es"
                      ? "Utilizamos inteligencia artificial para mejorar tu experiencia. Creemos en ser transparentes:"
                      : "We use AI to enhance your experience. We believe in being transparent:"
                    }
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>
                      {language === "es"
                        ? "Las sugerencias son generadas por IA basándose en tus preferencias"
                        : "Suggestions are AI-generated based on your preferences"
                      }
                    </li>
                    <li>
                      {language === "es"
                        ? "Siempre tienes control total para editar cualquier sugerencia"
                        : "You always have full control to edit any suggestion"
                      }
                    </li>
                    <li>
                      {language === "es"
                        ? "La IA es una herramienta — las decisiones finales son tuyas"
                        : "AI is a tool — final decisions are always yours"
                      }
                    </li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Privacy Summary */}
            <AccordionItem value="privacy">
              <AccordionTrigger className="text-left">
                <div className="flex items-center gap-3">
                  <Lock className="h-5 w-5 text-primary shrink-0" />
                  <span className="font-semibold">
                    {language === "es" ? "Resumen de Privacidad" : "Privacy Summary"}
                  </span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 text-sm leading-relaxed text-muted-foreground pt-2">
                  <p>
                    {language === "es"
                      ? "Tu privacidad es importante para nosotros:"
                      : "Your privacy matters to us:"
                    }
                  </p>
                  <ul className="list-disc pl-5 space-y-2">
                    <li>
                      {language === "es"
                        ? "No vendemos ni compartimos tu información personal"
                        : "We do not sell or share your personal information"
                      }
                    </li>
                    <li>
                      {language === "es"
                        ? "Tus datos se almacenan de forma segura"
                        : "Your data is stored securely"
                      }
                    </li>
                    <li>
                      {language === "es"
                        ? "Puedes eliminar tu cuenta en cualquier momento"
                        : "You can delete your account at any time"
                      }
                    </li>
                  </ul>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>
    </div>
  );
}
