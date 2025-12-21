import { Link, useLocation, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";
import { useState } from "react";
import { popularDestinations, type YouTubeVideo } from "@shared/schema";
import { WorldAttractionsMap } from "@/components/WorldAttractionsMap";
import { PuertoRicoFlag } from "@/components/PuertoRicoFlag";
import { useLanguage } from "@/contexts/LanguageContext";
import { PartnerBanner } from "@/components/PartnerBanner";
import { usePartner } from "@/contexts/PartnerContext";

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

export function Home() {
  const [, navigate] = useLocation();
  const searchParams = useSearch();
  const isSharedVisit = searchParams.includes("ref=share");
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(isSharedVisit);
  const { t, language } = useLanguage();
  const { partner, isPartnerSite } = usePartner();

  const features = [
    {
      icon: Camera,
      title: t.home.mustSeeAttractions,
      description: t.home.mustSeeAttractionsDesc,
    },
    {
      icon: Compass,
      title: t.home.adventureActivities,
      description: t.home.adventureActivitiesDesc,
    },
    {
      icon: Sun,
      title: t.home.weatherForecasts,
      description: t.home.weatherForecastsDesc,
    },
    {
      icon: DollarSign,
      title: t.home.currencyRates,
      description: t.home.currencyRatesDesc,
    },
    {
      icon: Play,
      title: t.home.videoInspiration,
      description: t.home.videoInspirationDesc,
    },
    {
      icon: Sparkles,
      title: t.home.aiItineraries,
      description: t.home.aiItinerariesDesc,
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
                <span className="font-medium">{t.hero.title}!</span>
                <span className="text-muted-foreground ml-1">{t.hero.startPlanning}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link href="/plan?new=true">
                <Button size="sm" data-testid="button-banner-start-planning">
                  {t.hero.startPlanning}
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
            {t.home.mainTitle}
          </h1>
          
          <p className="mx-auto mt-6 max-w-xl text-base text-white/90 sm:text-lg">
            {t.hero.subtitle}
          </p>
          
          <div className="mx-auto mt-6 inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/10 px-4 sm:px-6 py-2 backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-yellow-300 shrink-0" />
            <span className="text-sm font-medium text-white text-center">
              <span className="block sm:inline">"La Isla del Encanto"</span>
              {language === 'en' && (
                <>
                  <span className="hidden sm:inline"> - </span>
                  <span className="block sm:inline text-white/80">The Island of Enchantment</span>
                </>
              )}
            </span>
            <Sparkles className="h-4 w-4 text-yellow-300 shrink-0" />
          </div>

          <div className="mx-auto mt-10 max-w-lg text-center">
            <Button 
              size="lg" 
              className="h-14 rounded-full px-10 text-lg" 
              data-testid="button-start-planning"
              onClick={() => navigate("/plan?destination=Puerto%20Rico&new=true")}
            >
              {t.hero.startPlanning}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <div className="mt-8">
              <p className="mb-3 text-sm text-white/60">{t.home.exploreMunicipality}</p>
              <div className="flex flex-wrap items-center justify-center gap-2">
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
                  {t.home.featuredMunicipality}
                </Badge>
                <h2 className="font-serif text-2xl font-bold sm:text-3xl">Santa Isabel</h2>
                <p className="text-white/80 text-sm sm:text-base max-w-md">
                  {t.home.santaIsabelDesc}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/plan?destination=Santa%20Isabel">
                <Button size="lg" className="bg-white text-[#DC143C] hover:bg-white/90" data-testid="button-explore-santa-isabel">
                  <Compass className="mr-2 h-5 w-5" />
                  {t.home.planYourVisit}
                </Button>
              </Link>
              <a href="https://www.youtube.com/results?search_query=Santa+Isabel+Puerto+Rico+travel" target="_blank" rel="noopener noreferrer">
                <Button size="lg" variant="outline" className="border-white/50 text-white hover:bg-white/10" data-testid="button-watch-videos">
                  {t.home.watchVideos}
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
              {t.home.aiPoweredFeatures}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              {t.home.aiPoweredFeaturesDesc}
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card 
                key={feature.title} 
                className="cursor-pointer hover-elevate" 
                onClick={() => navigate("/plan")}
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
              {t.home.videoInspiration}
            </Badge>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl" data-speakable="true">
              {t.home.prTravelVideos}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              {t.home.prTravelVideosDesc}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredVideos.map((video) => (
              <a 
                key={video.id}
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(video.title + " Puerto Rico")}`}
                target="_blank"
                rel="noopener noreferrer"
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
                {t.home.viewMoreVideos}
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
              {t.home.exploreAll78}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
              {t.home.exploreAll78Desc}
            </p>
          </div>
          <WorldAttractionsMap />
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 lg:py-32 bg-background">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl lg:text-5xl text-center mb-8" data-speakable="true">
            {language === "es" ? "Cómo Funciona" : "How It Works"}
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            {language === "es"
              ? "Planificar tu viaje perfecto a Puerto Rico es simple y rápido."
              : "Planning your perfect Puerto Rico trip is simple and fast."
            }
          </p>
          <div className="space-y-8">
            {[
              {
                step: "1",
                title: language === "es" ? "Elige tu Destino" : "Choose Your Destination",
                description: language === "es" 
                  ? "Selecciona de los 78 municipios de Puerto Rico o deja que nuestra IA te sugiera los mejores lugares basados en tus intereses."
                  : "Select from Puerto Rico's 78 municipalities or let our AI suggest the best places based on your interests."
              },
              {
                step: "2",
                title: language === "es" ? "Personaliza tu Estilo" : "Customize Your Style",
                description: language === "es"
                  ? "Elige tu estilo de viaje — aventura, playa, cultura, comida, romance o bienestar. Selecciona hasta 2 estilos para combinar experiencias."
                  : "Choose your travel style — adventure, beach, culture, food, romance, or wellness. Select up to 2 styles to mix experiences."
              },
              {
                step: "3",
                title: language === "es" ? "Obtén tu Itinerario" : "Get Your Itinerary",
                description: language === "es"
                  ? "Nuestra IA genera un itinerario día por día con atracciones, restaurantes y actividades. Edita, agrega o elimina lo que quieras."
                  : "Our AI generates a day-by-day itinerary with attractions, restaurants, and activities. Edit, add, or remove anything you want."
              },
              {
                step: "4",
                title: language === "es" ? "Comparte y Colabora" : "Share & Collaborate",
                description: language === "es"
                  ? "Invita a amigos y familia a colaborar en tiempo real. Todos pueden agregar sugerencias y votar por actividades."
                  : "Invite friends and family to collaborate in real-time. Everyone can add suggestions and vote on activities."
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link href="/plan">
              <Button size="lg" data-testid="button-get-started">
                {language === "es" ? "Comenzar Gratis" : "Get Started Free"}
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
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">{t.home.funFact}</span>
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <p className="text-lg md:text-xl font-medium text-foreground">
            {t.home.funFactCordero}
          </p>
        </div>
      </section>

      {/* About the Platform Section */}
      <section className="py-16 lg:py-20 bg-muted/50">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-8 text-center" data-speakable="true">
            {language === "es" ? "Sobre la Plataforma" : "About the Platform"}
          </h2>
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              {language === "es" 
                ? "PlanTheNextTrip es más que una herramienta de planificación — es una infraestructura modular y bilingüe diseñada para ayudar a grupos a moverse juntos con facilidad. En su esencia, la plataforma está diseñada para que cualquier experiencia — viajes, salidas grupales, actividades de equipo, eventos comunitarios o itinerarios de varios días — pueda organizarse, compartirse y actualizarse en un solo lugar."
                : "PlanTheNextTrip is more than a planning tool — it's a modular, bilingual infrastructure built to help groups move together with ease. At its core, the platform is designed so any experience — travel, group outings, team activities, community events, or multi-day itineraries — can be organized, shared, and updated in one place."
              }
            </p>
            <p>
              {language === "es"
                ? "En lugar de construir un nuevo sistema para cada categoría, PlanTheNextTrip funciona con un solo motor flexible. La misma arquitectura que impulsa unas vacaciones familiares puede adaptarse a retiros corporativos, luna de miel, aventuras en solitario o excursiones comunitarias — todo mientras mantiene una experiencia consistente y fácil de usar."
                : "Instead of building a new system for every category, PlanTheNextTrip runs on a single flexible engine. The same architecture that powers a family vacation can adapt to corporate retreats, honeymoons, solo adventures, or community excursions — all while maintaining a consistent, user-friendly experience."
              }
            </p>
            <p>
              {language === "es"
                ? "Con soporte bilingüe completo en inglés y español, colaboración en tiempo real y herramientas impulsadas por IA, PlanTheNextTrip hace que la planificación de viajes sea accesible para todos — sin importar el idioma que hablen o dónde se encuentren."
                : "With full bilingual support in English and Spanish, real-time collaboration, and AI-powered tools, PlanTheNextTrip makes trip planning accessible to everyone — no matter what language they speak or where they're located."
              }
            </p>
          </div>
        </div>
      </section>

      {/* AI Transparency Section */}
      <section className="py-16 lg:py-20 bg-background">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-8 text-center" data-speakable="true">
            {language === "es" ? "Transparencia de IA" : "AI Transparency"}
          </h2>
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              {language === "es"
                ? "PlanTheNextTrip utiliza inteligencia artificial para mejorar tu experiencia de planificación de viajes. Creemos en ser transparentes sobre cómo funciona."
                : "PlanTheNextTrip uses artificial intelligence to enhance your trip planning experience. We believe in being transparent about how it works."
              }
            </p>
            <ul className="list-disc pl-6 space-y-3">
              <li>
                {language === "es"
                  ? "Las sugerencias de itinerario son generadas por IA basándose en tus preferencias y destinos populares"
                  : "Itinerary suggestions are AI-generated based on your preferences and popular destinations"
                }
              </li>
              <li>
                {language === "es"
                  ? "La IA ayuda a organizar actividades y optimizar rutas de viaje"
                  : "AI helps organize activities and optimize travel routes"
                }
              </li>
              <li>
                {language === "es"
                  ? "Siempre tienes control total para editar, agregar o eliminar cualquier sugerencia"
                  : "You always have full control to edit, add, or remove any suggestion"
                }
              </li>
              <li>
                {language === "es"
                  ? "Las recomendaciones de IA se basan en datos públicos y no en tu información personal"
                  : "AI recommendations are based on public data, not your personal information"
                }
              </li>
            </ul>
            <p>
              {language === "es"
                ? "La IA es una herramienta para ayudarte — las decisiones finales siempre son tuyas."
                : "AI is a tool to assist you — the final decisions are always yours."
              }
            </p>
          </div>
        </div>
      </section>

      {/* Privacy Summary Section */}
      <section className="py-16 lg:py-20 bg-muted/50">
        <div className="mx-auto max-w-4xl px-6">
          <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-8 text-center" data-speakable="true">
            {language === "es" ? "Resumen de Privacidad" : "Privacy Summary"}
          </h2>
          <div className="space-y-5 text-base leading-relaxed text-muted-foreground">
            <p>
              {language === "es"
                ? "Tu privacidad es importante para nosotros. PlanTheNextTrip está diseñado pensando en tu seguridad y confidencialidad."
                : "Your privacy matters to us. PlanTheNextTrip is designed with your security and confidentiality in mind."
              }
            </p>
            <ul className="list-disc pl-6 space-y-3">
              <li>
                {language === "es"
                  ? "No vendemos ni compartimos tu información personal con terceros"
                  : "We do not sell or share your personal information with third parties"
                }
              </li>
              <li>
                {language === "es"
                  ? "Tus datos de viaje se almacenan de forma segura y solo tú controlas quién puede verlos"
                  : "Your trip data is stored securely and only you control who can view it"
                }
              </li>
              <li>
                {language === "es"
                  ? "Usamos encriptación estándar de la industria para proteger tu información"
                  : "We use industry-standard encryption to protect your information"
                }
              </li>
              <li>
                {language === "es"
                  ? "Puedes eliminar tu cuenta y datos en cualquier momento"
                  : "You can delete your account and data at any time"
                }
              </li>
            </ul>
            <p>
              {language === "es"
                ? "Para más detalles, consulta nuestros términos completos en el pie de página."
                : "For more details, see our full terms in the footer."
              }
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
