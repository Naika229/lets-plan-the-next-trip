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
import { useLanguage } from "@/contexts/LanguageContext";

const faqsEn = [
  {
    categoryKey: "gettingStarted",
    icon: HelpCircle,
    questions: [
      {
        q: "How does TripPlanner work?",
        a: "TripPlanner uses AI to aggregate real-time data from multiple sources including weather forecasts, currency rates, and curated travel content. Simply enter your destination, travel dates, and preferences, and we'll generate a comprehensive trip plan with personalized itineraries.",
      },
      {
        q: "Is TripPlanner free to use?",
        a: "Yes! TripPlanner is completely free to use. You can plan unlimited trips and generate AI-powered itineraries at no cost.",
      },
      {
        q: "Do I need to create an account?",
        a: "No account is required to use TripPlanner. However, creating an account allows you to save your trip plans and access them later from any device.",
      },
    ],
  },
  {
    categoryKey: "tripPlanning",
    icon: Plane,
    questions: [
      {
        q: "Can I plan multi-city trips?",
        a: "Yes! You can plan trips with multiple destinations. Simply add additional cities to your itinerary and we'll help you discover the best attractions and activities for each stop.",
      },
      {
        q: "Where can I book flights and hotels?",
        a: "TripPlanner focuses on discovering attractions and creating itineraries. For booking flights and hotels, we provide links to trusted partners like Google Flights, Booking.com, and Airbnb where you can compare options and make reservations.",
      },
    ],
  },
  {
    categoryKey: "weatherCurrency",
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
    categoryKey: "aiItineraries",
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
    categoryKey: "videoInspiration",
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
    categoryKey: "safetyPrivacy",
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

const faqsEs = [
  {
    categoryKey: "gettingStarted",
    icon: HelpCircle,
    questions: [
      {
        q: "Como funciona TripPlanner?",
        a: "TripPlanner usa IA para agregar datos en tiempo real de multiples fuentes incluyendo pronosticos del clima, tasas de cambio y contenido de viaje curado. Simplemente ingresa tu destino, fechas de viaje y preferencias, y generaremos un plan de viaje completo con itinerarios personalizados.",
      },
      {
        q: "Es TripPlanner gratis?",
        a: "Si! TripPlanner es completamente gratis. Puedes planificar viajes ilimitados y generar itinerarios impulsados por IA sin costo alguno.",
      },
      {
        q: "Necesito crear una cuenta?",
        a: "No se requiere cuenta para usar TripPlanner. Sin embargo, crear una cuenta te permite guardar tus planes de viaje y acceder a ellos despues desde cualquier dispositivo.",
      },
    ],
  },
  {
    categoryKey: "tripPlanning",
    icon: Plane,
    questions: [
      {
        q: "Puedo planificar viajes a multiples ciudades?",
        a: "Si! Puedes planificar viajes con multiples destinos. Simplemente agrega ciudades adicionales a tu itinerario y te ayudaremos a descubrir las mejores atracciones y actividades para cada parada.",
      },
      {
        q: "Donde puedo reservar vuelos y hoteles?",
        a: "TripPlanner se enfoca en descubrir atracciones y crear itinerarios. Para reservar vuelos y hoteles, proporcionamos enlaces a socios confiables como Google Flights, Booking.com y Airbnb donde puedes comparar opciones y hacer reservaciones.",
      },
    ],
  },
  {
    categoryKey: "weatherCurrency",
    icon: Sun,
    questions: [
      {
        q: "Que tan precisos son los pronosticos del clima?",
        a: "Proporcionamos pronosticos del clima para tus fechas de viaje basados en datos historicos y predicciones actuales. Para viajes de mas de 7 dias, mostramos patrones climaticos tipicos para esa epoca del ano. Siempre verifica mas cerca de tu partida para el pronostico mas preciso.",
      },
      {
        q: "Las tasas de cambio son en tiempo real?",
        a: "Si, mostramos tasas de cambio actuales actualizadas regularmente durante el dia. Sin embargo, las tasas reales al cambiar dinero pueden variar ligeramente dependiendo de tu banco o servicio de cambio.",
      },
    ],
  },
  {
    categoryKey: "aiItineraries",
    icon: Sparkles,
    questions: [
      {
        q: "Como genera la IA los itinerarios?",
        a: "Nuestra IA analiza tus preferencias, estilo de viaje, intereses y destino para crear planes personalizados dia por dia. Considera factores como horarios de apertura, tiempo de viaje entre atracciones y recomendaciones locales.",
      },
      {
        q: "Puedo personalizar el itinerario generado por IA?",
        a: "La IA proporciona sugerencias basadas en tus preferencias. Puedes usar el itinerario generado como punto de partida y modificarlo segun tus necesidades e intereses especificos.",
      },
      {
        q: "Son confiables las recomendaciones de IA?",
        a: "Nuestra IA proporciona sugerencias utiles basadas en datos de viaje y preferencias de usuarios. Sin embargo, siempre recomendamos verificar detalles como horarios de apertura, requisitos de reservacion y disponibilidad actual antes de tu viaje.",
      },
    ],
  },
  {
    categoryKey: "videoInspiration",
    icon: Play,
    questions: [
      {
        q: "De donde vienen los videos de viaje?",
        a: "Curamos videos de viaje de creadores populares de YouTube que comparten guias de destinos, joyas ocultas, tours gastronomicos y experiencias locales. Puedes buscar videos sobre cualquier ciudad que planeas visitar.",
      },
      {
        q: "Puedo guardar videos para despues?",
        a: "Puedes ver videos directamente en nuestra plataforma o hacer clic para ir a YouTube y agregarlos a tus propias listas de reproduccion para referencia futura.",
      },
    ],
  },
  {
    categoryKey: "safetyPrivacy",
    icon: Shield,
    questions: [
      {
        q: "Esta segura mi informacion personal?",
        a: "Si, nos tomamos tu privacidad en serio. No almacenamos informacion personal sensible, y cualquier dato que proporciones se usa unicamente para generar tus planes de viaje. Consulta nuestra Politica de Privacidad para detalles completos.",
      },
      {
        q: "Proporcionan informacion de seguridad de viaje?",
        a: "Si! Cada plan de viaje incluye notas de seguridad y enlazamos a avisos de viaje gubernamentales oficiales. Recomendamos verificar estos recursos antes de viajar, especialmente para destinos internacionales.",
      },
    ],
  },
];

export function FAQs() {
  const { t, language } = useLanguage();
  const faqs = language === "es" ? faqsEs : faqsEn;
  
  const getCategoryName = (categoryKey: string) => {
    const categories = t.faqs?.categories as Record<string, string> | undefined;
    return categories?.[categoryKey] || categoryKey;
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 lg:py-16">
      <div className="mb-12 text-center">
        <Badge variant="outline" className="mb-4">
          <HelpCircle className="mr-1 h-3 w-3" />
          FAQs
        </Badge>
        <h1 className="font-serif text-3xl font-bold sm:text-4xl">
          {t.faqs?.title}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
          {t.faqs?.subtitle}
        </p>
      </div>

      <div className="space-y-8">
        {faqs.map((section) => (
          <div key={section.categoryKey}>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
                <section.icon className="h-4 w-4 text-primary" />
              </div>
              <h2 className="text-lg font-semibold">{getCategoryName(section.categoryKey)}</h2>
            </div>
            <Accordion type="single" collapsible className="w-full">
              {section.questions.map((item, index) => (
                <AccordionItem key={index} value={`${section.categoryKey}-${index}`}>
                  <AccordionTrigger className="text-left" data-testid={`faq-q-${section.categoryKey.toLowerCase()}-${index}`}>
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
        <h3 className="text-xl font-semibold mb-2">{t.faqs?.stillHaveQuestions}</h3>
        <p className="text-muted-foreground mb-6">
          {t.faqs?.startPlanningDesc}
        </p>
        <Button asChild data-testid="button-faq-start-planning">
          <Link href="/example-experience">
            {t("partners.cta.startPlanning")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
