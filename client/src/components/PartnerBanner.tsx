import { usePartner } from "@/contexts/PartnerContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Sparkles, MapPin, ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { usePartnerTranslation } from "@/hooks/usePartnerTranslation";
import { PartnerLanguageToggle } from "@/components/PartnerLanguageToggle";
import { useLanguage } from "@/contexts/LanguageContext";

export function PartnerBanner() {
  const { partner, isPartnerSite } = usePartner();
  const { translate } = usePartnerTranslation();
  const { language } = useLanguage();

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
      <div className="absolute inset-0 bg-black/10" />
      
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-6 md:py-10">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button 
                size="sm" 
                variant="ghost" 
                className="text-white/80 hover:text-white hover:bg-white/20"
                data-testid="button-return-platform"
              >
                <ArrowLeft className="mr-1 h-4 w-4" />
                {language === "es" ? "Volver" : "Return"}
              </Button>
            </Link>
            <Badge className="bg-white/20 text-white border-white/30 text-xs">
              <Sparkles className="mr-1 h-3 w-3" />
              {language === "es" ? "Socio Oficial" : "Official Partner"}
            </Badge>
            <PartnerLanguageToggle variant="compact" />
          </div>
          
          <div className="flex items-center gap-3">
            {partner.branding.municipalityFlagUrl && (
              <img 
                src={partner.branding.municipalityFlagUrl} 
                alt={`${partner.name} flag`}
                className="h-14 w-auto md:h-20 object-contain rounded-md shadow-lg border-2 border-white/30"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
                data-testid="partner-flag"
              />
            )}
            <img 
              src={partner.branding.logoUrl} 
              alt={`${partner.name} logo`}
              className="h-12 w-12 md:h-16 md:w-16 object-contain rounded-lg"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
              data-testid="partner-logo"
            />
            <h2 className="font-serif text-xl md:text-2xl lg:text-3xl font-bold text-white leading-tight" data-testid="partner-name-heading">
              {partner.name}
            </h2>
          </div>
          
          {/* Bilingual tagline - uses _en/_es fields with fallback to legacy field */}
          {(partner.branding.tagline_en || partner.branding.tagline_es || partner.branding.tagline) && (
            <div className="bg-white/20 backdrop-blur-sm px-6 py-2 rounded-full border border-white/30 shadow-lg">
              <p className="text-xl md:text-2xl lg:text-3xl text-white font-serif italic font-bold tracking-wide" data-testid="partner-tagline">
                {translate(partner.branding as unknown as Record<string, unknown>, "tagline") || partner.branding.tagline}
              </p>
            </div>
          )}
          
          {partner.description && (
            <p className="text-sm text-white/70 max-w-md text-center" data-testid="partner-description">
              {partner.description}
            </p>
          )}
          
          {partner.featuredTowns && partner.featuredTowns.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <MapPin className="h-4 w-4 text-white/80" />
              <span className="text-sm text-white/80">{language === "es" ? "Destacados:" : "Featured:"}</span>
              {partner.featuredTowns.slice(0, 4).map((town) => (
                <Link key={town} href={`/partner/${partner.subdomain}/plan?destination=${encodeURIComponent(town)}`}>
                  <Badge 
                    variant="secondary" 
                    className="bg-white/20 text-white border-0 text-xs cursor-pointer hover:bg-white/30"
                  >
                    {town}
                  </Badge>
                </Link>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <Link href={partner.defaultDestination ? `/partner/${partner.subdomain}/plan?destination=${encodeURIComponent(partner.defaultDestination)}` : `/partner/${partner.subdomain}/plan`}>
              <Button 
                size="default" 
                variant="outline"
                className="border-white/50 text-white hover:bg-white/20 bg-white/10"
                data-testid="partner-start-planning"
              >
                {language === "es" ? "Comenzar a Planificar" : "Start Planning"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            
            {partner.websiteUrl && (
              <a href={partner.websiteUrl} target="_blank" rel="noopener noreferrer">
                <Button 
                  size="default" 
                  variant="outline" 
                  className="border-white/50 text-white hover:bg-white/20 bg-white/10"
                  data-testid="partner-website-link"
                >
                  Visit Website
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
