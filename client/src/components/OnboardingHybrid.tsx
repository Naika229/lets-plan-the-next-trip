import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, GripVertical, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OnboardingStep {
  id: string | number;
  text: string | { en: string; es: string };
  videoUrl?: string;
}

interface OnboardingHybridProps {
  partnerId: string;
  token?: string;
}

export default function OnboardingHybrid({ partnerId, token }: OnboardingHybridProps) {
  const { toast } = useToast();
  const [language, setLanguage] = useState<"en" | "es">("en");
  const [partnerType, setPartnerType] = useState("general");

  const [staticSteps, setStaticSteps] = useState<OnboardingStep[]>([]);
  const [aiSteps, setAiSteps] = useState<OnboardingStep[]>([]);

  const [completed, setCompleted] = useState<(string | number)[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draggingId, setDraggingId] = useState<string | number | null>(null);

  const loadOnboarding = async () => {
    setLoading(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      
      const res = await fetch(`/api/partners/${partnerId}/onboarding`, { headers });
      const data = await res.json();

      setLanguage(data.language || "en");
      setPartnerType(data.partnerType || "general");
      setStaticSteps(data.staticSteps || []);
      setAiSteps(data.aiSteps || []);
      setCompleted(data.completedStepIds || []);
    } catch (err) {
      console.error("Error loading onboarding", err);
      toast({ title: "Failed to load onboarding", variant: "destructive" });
    }
    setLoading(false);
  };

  const saveOnboarding = async () => {
    setSaving(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      
      const res = await fetch(`/api/partners/${partnerId}/onboarding`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          staticSteps,
          aiSteps,
          completedStepIds: completed
        })
      });
      if (res.ok) {
        toast({ title: language === "es" ? "Progreso guardado" : "Progress saved" });
      } else {
        throw new Error("Save failed");
      }
    } catch (err) {
      console.error("Error saving onboarding", err);
      toast({ title: "Failed to save progress", variant: "destructive" });
    }
    setSaving(false);
  };

  useEffect(() => {
    if (partnerId) loadOnboarding();
  }, [partnerId]);

  const toggleComplete = (id: string | number) => {
    setCompleted((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const onDragStart = (id: string | number) => {
    setDraggingId(id);
  };

  const onDrop = (targetId: string | number, listType: "static" | "ai") => {
    if (!draggingId || draggingId === targetId) return;

    const list = listType === "static" ? [...staticSteps] : [...aiSteps];
    const fromIndex = list.findIndex((step) => step.id === draggingId);
    const toIndex = list.findIndex((step) => step.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const [moved] = list.splice(fromIndex, 1);
    list.splice(toIndex, 0, moved);

    if (listType === "static") setStaticSteps(list);
    else setAiSteps(list);

    setDraggingId(null);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const t = (obj: string | { en: string; es: string }) => {
    if (typeof obj === "string") return obj;
    return obj?.[language] || obj?.["en"] || "";
  };

  const completedCount = completed.length;
  const totalCount = staticSteps.length + aiSteps.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (loading) {
    return (
      <Card data-testid="card-onboarding-hybrid">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin mr-2" />
          <span>{language === "es" ? "Cargando onboarding..." : "Loading onboarding..."}</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-onboarding-hybrid">
      <CardHeader className="flex flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CardTitle>
            {language === "es" ? "Tu Proceso de Onboarding" : "Your Onboarding Process"}
          </CardTitle>
          <Badge variant="outline">{progress}%</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{language.toUpperCase()}</Badge>
          <Badge variant="secondary">{partnerType}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-3">
            {language === "es" ? "Pasos Básicos" : "Core Steps"}
          </h3>
          <ul className="space-y-2">
            {staticSteps.map((step) => (
              <li
                key={step.id}
                className="flex flex-col p-3 border rounded-md bg-muted/50 cursor-move"
                draggable
                onDragStart={() => onDragStart(step.id)}
                onDragOver={onDragOver}
                onDrop={() => onDrop(step.id, "static")}
                data-testid={`step-static-${step.id}`}
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <Checkbox
                    id={`step-${step.id}`}
                    checked={completed.includes(step.id)}
                    onCheckedChange={() => toggleComplete(step.id)}
                    data-testid={`checkbox-step-${step.id}`}
                  />
                  <label
                    htmlFor={`step-${step.id}`}
                    className={`flex-1 ${completed.includes(step.id) ? "line-through text-muted-foreground" : ""}`}
                  >
                    {t(step.text)}
                  </label>
                </div>
                {step.videoUrl && (
                  <div className="mt-3 ml-10">
                    <video
                      src={step.videoUrl}
                      controls
                      className="w-full rounded-md max-h-56"
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-3">
            {language === "es" ? "Pasos Personalizados por IA" : "AI-Generated Steps"}
          </h3>
          <ul className="space-y-2">
            {aiSteps.map((step) => (
              <li
                key={step.id}
                className="flex flex-col p-3 border rounded-md bg-muted/50 cursor-move"
                draggable
                onDragStart={() => onDragStart(step.id)}
                onDragOver={onDragOver}
                onDrop={() => onDrop(step.id, "ai")}
                data-testid={`step-ai-${step.id}`}
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                  <Checkbox
                    id={`ai-step-${step.id}`}
                    checked={completed.includes(step.id)}
                    onCheckedChange={() => toggleComplete(step.id)}
                    data-testid={`checkbox-ai-step-${step.id}`}
                  />
                  <label
                    htmlFor={`ai-step-${step.id}`}
                    className={`flex-1 ${completed.includes(step.id) ? "line-through text-muted-foreground" : ""}`}
                  >
                    {t(step.text)}
                  </label>
                </div>
                {step.videoUrl && (
                  <div className="mt-3 ml-10">
                    <video
                      src={step.videoUrl}
                      controls
                      className="w-full rounded-md max-h-56"
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        <Button onClick={saveOnboarding} disabled={saving} data-testid="button-save-onboarding">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              {language === "es" ? "Guardando..." : "Saving..."}
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              {language === "es" ? "Guardar Progreso" : "Save Progress"}
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
