import { usePartner } from "@/contexts/PartnerContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Sparkles, MapPin, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export function PartnerBanner() {
  const { partner, isPartnerSite } = usePartner();

  if (!isPartnerSite || !partner) {
    return null;
  }

  const primaryColorHsl = partner.branding.primaryColor;
  const accentColorHsl = partner.branding.accentColor;

  return (
    <div 
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, hsl(${primaryColorHsl}) 0%, hsl(${accentColorHsl}) 100%)`,
      }}
      data-testid="partner-banner"
    >
      <div className="absolute inset-0 bg-black/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />
      
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-8 md:py-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
            <div className="relative">
              <div className="flex h-24 w-24 md:h-32 md:w-32 items-center justify-center rounded-2xl bg-white shadow-xl overflow-hidden">
                <img 
                  src={partner.branding.logoUrl} 
                  alt={`${partner.name} logo`}
                  className="h-20 w-20 md:h-28 md:w-28 object-contain p-2"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                  }}
                  data-testid="partner-logo"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg">
                <Sparkles className="h-4 w-4 text-amber-500" />
              </div>
            </div>
            
            <div className="text-white">
              <Badge className="mb-3 bg-white/20 text-white border-white/30 backdrop-blur-sm">
                <Sparkles className="mr-1 h-3 w-3" />
                Official Partner
              </Badge>
              
              <h2 className="font-serif text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight mb-2" data-testid="partner-name-heading">
                {partner.name}
              </h2>
              
              {partner.branding.tagline && (
                <p className="text-lg md:text-xl text-white/90 font-medium mb-2" data-testid="partner-tagline">
                  {partner.branding.tagline}
                </p>
              )}
              
              <p className="text-sm md:text-base text-white/70 max-w-md" data-testid="partner-description">
                {partner.description}
              </p>
              
              {partner.featuredTowns && partner.featuredTowns.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <MapPin className="h-4 w-4 text-white/70" />
                  <span className="text-sm text-white/70">Featured destinations:</span>
                  {partner.featuredTowns.slice(0, 4).map((town) => (
                    <Badge 
                      key={town}
                      variant="outline" 
                      className="border-white/40 text-white bg-white/10 text-xs"
                    >
                      {town}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 w-full sm:w-auto">
            <Link href={partner.defaultDestination ? `/plan?destination=${encodeURIComponent(partner.defaultDestination)}` : "/plan"}>
              <Button 
                size="lg" 
                className="w-full sm:w-auto bg-white text-foreground hover:bg-white/90 shadow-lg"
                data-testid="partner-start-planning"
              >
                Start Planning
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            
            {partner.websiteUrl && (
              <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="w-full sm:w-auto border-white/50 text-white hover:bg-white/10"
                  data-testid="partner-website-link"
                >
                  Visit {partner.name}
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
