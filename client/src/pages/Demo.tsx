import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Building2, Plane, MapPin, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

const demoPartners = [
  {
    id: "otero",
    name: "Otero Village",
    type: "Hospitality",
    typeEs: "Hospitalidad",
    description: "White-label portal for vacation rentals and hospitality",
    descriptionEs: "Portal de marca blanca para alquileres vacacionales y hospitalidad",
    icon: Building2,
    color: "bg-blue-600",
    borderColor: "border-blue-600",
  },
  {
    id: "tweed",
    name: "Tweed New Haven",
    type: "Airport / Transportation",
    typeEs: "Aeropuerto / Transporte",
    description: "Traveler experience hub for airports and transit",
    descriptionEs: "Centro de experiencia para viajeros en aeropuertos y transporte",
    icon: Plane,
    color: "bg-sky-600",
    borderColor: "border-sky-600",
  },
  {
    id: "santaisabel",
    name: "Santa Isabel",
    type: "Tourism / DMO",
    typeEs: "Turismo / DMO",
    description: "Destination marketing portal for cities and regions",
    descriptionEs: "Portal de marketing de destinos para ciudades y regiones",
    icon: MapPin,
    color: "bg-yellow-500",
    borderColor: "border-yellow-500",
  },
];

export function Demo() {
  const { language } = useLanguage();

  return (
    <div className="flex min-h-screen flex-col">
      <section className="py-20 px-6">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-12">
            <h1 className="font-serif text-4xl font-bold tracking-tight sm:text-5xl" data-testid="hero-headline">
              {language === "es" ? "Experiencias en Vivo" : "Live Experiences"}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
              {language === "es" 
                ? "Explora portales de socios de demostración con marca personalizada"
                : "Explore demo partner portals with custom branding"}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {demoPartners.map((partner) => {
              const Icon = partner.icon;
              return (
                <Card 
                  key={partner.id}
                  className={`h-full hover-elevate cursor-pointer border-t-4 ${partner.borderColor}`}
                  data-testid={`demo-partner-${partner.id}`}
                  onClick={() => window.location.href = `/partner/${partner.id}`}
                >
                  <CardContent className="p-6">
                    <div className={`inline-flex items-center justify-center h-12 w-12 rounded-lg ${partner.color} text-white mb-4`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-semibold text-lg mb-1">{partner.name}</h3>
                    <p className="text-sm text-primary font-medium mb-2">
                      {language === "es" ? partner.typeEs : partner.type}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {language === "es" ? partner.descriptionEs : partner.description}
                    </p>
                    <Link 
                      href={`/partner/${partner.id}`}
                      className="mt-4 flex items-center text-sm text-primary font-medium"
                    >
                      {language === "es" ? "Explorar Portal" : "Explore Portal"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Demo;
