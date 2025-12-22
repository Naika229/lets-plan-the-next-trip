import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";

export function LanguageSelectionModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { setLanguage } = useLanguage();

  useEffect(() => {
    const hasSelectedLanguage = localStorage.getItem("languageSelected");
    if (!hasSelectedLanguage) {
      setIsOpen(true);
    }
  }, []);

  const handleSelectLanguage = (lang: "en" | "es") => {
    setLanguage(lang);
    localStorage.setItem("languageSelected", "true");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md" data-testid="dialog-language-selection">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            Welcome / Bienvenido
          </DialogTitle>
        </DialogHeader>
        <div className="py-6">
          <p className="text-center text-muted-foreground mb-6">
            Select your preferred language / Selecciona tu idioma preferido
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="flex-1 min-h-16 text-lg font-semibold"
              onClick={() => handleSelectLanguage("en")}
              data-testid="button-select-english"
            >
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl">English</span>
                <span className="text-xs opacity-80">Continue in English</span>
              </div>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="flex-1 min-h-16 text-lg font-semibold border-2"
              onClick={() => handleSelectLanguage("es")}
              data-testid="button-select-spanish"
            >
              <div className="flex flex-col items-center gap-1">
                <span className="text-2xl">Español</span>
                <span className="text-xs opacity-80">Continuar en Español</span>
              </div>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
