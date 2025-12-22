/**
 * Partner Language Toggle Component
 * 
 * A compact toggle button for switching between English and Spanish
 * on partner pages. Uses the global LanguageContext.
 * 
 * HOW TO ADD MORE LANGUAGES:
 * 1. Update the SUPPORTED_LANGUAGES array in languageEngine.ts
 * 2. Add new language buttons/options in this component
 * 3. Consider using a dropdown for 3+ languages
 */

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

interface PartnerLanguageToggleProps {
  className?: string;
  variant?: "default" | "compact" | "pills";
}

export function PartnerLanguageToggle({ 
  className, 
  variant = "default" 
}: PartnerLanguageToggleProps) {
  const { language, setLanguage } = useLanguage();

  if (variant === "compact") {
    return (
      <Button
        size="sm"
        variant="ghost"
        onClick={() => setLanguage(language === "en" ? "es" : "en")}
        className={cn("gap-1", className)}
        data-testid="button-language-toggle"
      >
        <Globe className="h-4 w-4" />
        <span className="uppercase font-medium">{language}</span>
      </Button>
    );
  }

  if (variant === "pills") {
    return (
      <div className={cn("flex items-center gap-1 p-1 rounded-md bg-muted", className)}>
        <Button
          size="sm"
          variant={language === "en" ? "default" : "ghost"}
          onClick={() => setLanguage("en")}
          className="h-7 px-3 text-xs"
          data-testid="button-language-en"
        >
          EN
        </Button>
        <Button
          size="sm"
          variant={language === "es" ? "default" : "ghost"}
          onClick={() => setLanguage("es")}
          className="h-7 px-3 text-xs"
          data-testid="button-language-es"
        >
          ES
        </Button>
        {/* HOW TO ADD MORE LANGUAGES:
        <Button
          size="sm"
          variant={language === "fr" ? "default" : "ghost"}
          onClick={() => setLanguage("fr")}
          className="h-7 px-3 text-xs"
          data-testid="button-language-fr"
        >
          FR
        </Button>
        */}
      </div>
    );
  }

  // Default variant with Globe icon
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Globe className="h-4 w-4 text-muted-foreground" />
      <div className="flex items-center gap-1">
        <Button
          size="sm"
          variant={language === "en" ? "secondary" : "ghost"}
          onClick={() => setLanguage("en")}
          className="h-8 px-3"
          data-testid="button-language-en"
        >
          English
        </Button>
        <span className="text-muted-foreground">/</span>
        <Button
          size="sm"
          variant={language === "es" ? "secondary" : "ghost"}
          onClick={() => setLanguage("es")}
          className="h-8 px-3"
          data-testid="button-language-es"
        >
          Espanol
        </Button>
        {/* HOW TO ADD MORE LANGUAGES:
        <span className="text-muted-foreground">/</span>
        <Button
          size="sm"
          variant={language === "fr" ? "secondary" : "ghost"}
          onClick={() => setLanguage("fr")}
          className="h-8 px-3"
          data-testid="button-language-fr"
        >
          Francais
        </Button>
        */}
      </div>
    </div>
  );
}

export default PartnerLanguageToggle;
