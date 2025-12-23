import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className }: LanguageToggleProps) {
  const { language, setLanguage } = useLanguage();

  return (
    <div className={`flex items-center border rounded-md overflow-hidden ${className || ""}`} data-testid="language-toggle">
      <Button
        variant={language === "en" ? "default" : "ghost"}
        size="sm"
        className="rounded-none px-1.5 sm:px-2 text-xs sm:text-sm"
        onClick={() => setLanguage("en")}
        data-testid="button-lang-en"
      >
        EN
      </Button>
      <Button
        variant={language === "es" ? "default" : "ghost"}
        size="sm"
        className="rounded-none px-1.5 sm:px-2 text-xs sm:text-sm"
        onClick={() => setLanguage("es")}
        data-testid="button-lang-es"
      >
        ES
      </Button>
    </div>
  );
}
