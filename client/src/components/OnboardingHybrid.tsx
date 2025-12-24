import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";

interface OnboardingStep {
  id: string | number;
  text: string | { en: string; es: string };
}

interface OnboardingHybridProps {
  partnerType?: string;
  language?: "en" | "es";
}

const staticSteps: { id: number; text: { en: string; es: string } }[] = [
  { id: 1, text: { en: "Add your branding", es: "Agrega tu marca" } },
  { id: 2, text: { en: "Create your first group", es: "Crea tu primer grupo" } },
  { id: 3, text: { en: "Invite members", es: "Invita a los miembros" } },
  { id: 4, text: { en: "Publish your first template", es: "Publica tu primera plantilla" } },
  { id: 5, text: { en: "Set up your dashboard preferences", es: "Configura tus preferencias del panel" } }
];

export default function OnboardingHybrid({ partnerType = "general", language = "en" }: OnboardingHybridProps) {
  const [aiSteps, setAiSteps] = useState<OnboardingStep[]>([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [completed, setCompleted] = useState<(string | number)[]>([]);

  const toggleComplete = (id: string | number) => {
    setCompleted((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const generateAISteps = async () => {
    setLoadingAI(true);
    try {
      const res = await fetch("/api/ai/onboarding-steps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerType, language })
      });
      const data = await res.json();
      setAiSteps(data.steps || []);
    } catch {
      setAiSteps([{ id: "error", text: language === "es" ? "No se pudieron cargar los pasos de IA." : "AI steps could not be loaded." }]);
    }
    setLoadingAI(false);
  };

  useEffect(() => {
    generateAISteps();
  }, [partnerType, language]);

  const t = (obj: { en: string; es: string }) => obj[language] || obj["en"];

  const completedCount = completed.length;
  const totalCount = staticSteps.length + aiSteps.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <Card data-testid="card-onboarding-hybrid">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <CardTitle>
          {language === "es" ? "Tu Proceso de Onboarding" : "Your Onboarding Process"}
        </CardTitle>
        <span className="text-sm text-muted-foreground" data-testid="text-onboarding-progress">
          {progress}% {language === "es" ? "completado" : "complete"}
        </span>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">
            {language === "es" ? "Pasos Básicos" : "Core Steps"}
          </h3>
          <ul className="space-y-3">
            {staticSteps.map((step) => (
              <li key={step.id} className="flex items-center gap-3">
                <Checkbox
                  id={`step-${step.id}`}
                  checked={completed.includes(step.id)}
                  onCheckedChange={() => toggleComplete(step.id)}
                  data-testid={`checkbox-step-${step.id}`}
                />
                <label 
                  htmlFor={`step-${step.id}`}
                  className={completed.includes(step.id) ? "line-through text-muted-foreground" : ""}
                >
                  {t(step.text)}
                </label>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">
            {language === "es" ? "Pasos Personalizados por IA" : "AI-Generated Steps"}
          </h3>
          {loadingAI ? (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{language === "es" ? "Cargando..." : "Loading..."}</span>
            </div>
          ) : (
            <ul className="space-y-3">
              {aiSteps.map((step) => (
                <li key={step.id} className="flex items-center gap-3">
                  <Checkbox
                    id={`ai-step-${step.id}`}
                    checked={completed.includes(step.id)}
                    onCheckedChange={() => toggleComplete(step.id)}
                    data-testid={`checkbox-ai-step-${step.id}`}
                  />
                  <label 
                    htmlFor={`ai-step-${step.id}`}
                    className={completed.includes(step.id) ? "line-through text-muted-foreground" : ""}
                  >
                    {typeof step.text === "string" ? step.text : t(step.text)}
                  </label>
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
