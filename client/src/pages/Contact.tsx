import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { Mail } from "lucide-react";

export default function Contact() {
  const { language } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto text-center">
            <Card className="border-0 bg-muted/30">
              <CardContent className="py-16 px-8">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mail className="h-8 w-8 text-primary" />
                  </div>
                </div>
                <h1 className="font-serif text-3xl md:text-4xl font-bold tracking-tight mb-4" data-testid="text-contact-title">
                  {language === "es" ? "Contactanos" : "Contact Us"}
                </h1>
                <p className="text-lg text-muted-foreground mb-8" data-testid="text-contact-subtitle">
                  {language === "es" 
                    ? "Estamos aqui para ayudarte con cualquier pregunta."
                    : "We're here to help with any questions."}
                </p>
                <a 
                  href="mailto:letsplanthenexttrip@gmail.com"
                  className="inline-flex items-center gap-2 text-xl font-medium text-primary hover:underline"
                  data-testid="link-contact-email"
                >
                  <Mail className="h-5 w-5" />
                  letsplanthenexttrip@gmail.com
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
