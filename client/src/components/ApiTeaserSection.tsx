import { useLanguage } from "@/contexts/LanguageContext";
import { Plug } from "lucide-react";

export function ApiTeaserSection() {
  const { language } = useLanguage();

  return (
    <section className="py-20 px-6 bg-muted/30" data-testid="section-api-teaser">
      <div className="mx-auto max-w-4xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 mb-6">
          <Plug className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">
            {language === "es" ? "API e Integraciones" : "API & Integrations"}
          </span>
        </div>
        
        <h2 className="font-serif text-3xl font-bold sm:text-4xl mb-4" data-testid="api-section-title">
          {language === "es" ? "API e integraciones" : "API & integrations"}
        </h2>
        
        <p className="text-lg text-muted-foreground">
          {language === "es"
            ? "Documentacion de API disponible pronto."
            : "API documentation coming soon."}
        </p>
      </div>
    </section>
  );
}

export default ApiTeaserSection;
