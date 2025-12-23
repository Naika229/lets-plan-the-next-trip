import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

const MODEL = "gpt-4o";

export const stopSchema = z.object({
  id: z.string(),
  title: z.string(),
  location: z.string(),
  description: z.string().optional(),
  duration: z.string(),
  type: z.string(),
  time: z.string().optional(),
  coordinates: z.object({
    lat: z.number(),
    lng: z.number(),
  }).optional(),
});

export const personalizationSchema = z.object({
  stops: z.array(stopSchema).min(1),
  groupType: z.enum(["family", "business", "students", "eventAttendees", "tourists", "custom"]),
  preferences: z.array(z.enum(["food", "culture", "nature", "adventure", "relaxation", "shopping", "nightlife", "family"])),
  timeAvailable: z.string().optional(),
  accessibility: z.enum(["none", "wheelchair", "limitedMobility", "visualImpairment", "hearingImpairment"]).optional(),
  tenantIndustry: z.enum(["airport", "hotel", "event", "school", "city"]).optional(),
  language: z.enum(["en", "es"]).default("en"),
  customNotes: z.string().optional(),
});

export type PersonalizationRequest = z.infer<typeof personalizationSchema>;
export type Stop = z.infer<typeof stopSchema>;

export interface PersonalizedStop extends Stop {
  order: number;
  estimatedArrival: string;
  personalizedNote?: string;
  personalizedNoteEs?: string;
  accessibilityInfo?: string;
  accessibilityInfoEs?: string;
}

export interface RecommendedAddition {
  title: string;
  titleEs: string;
  location: string;
  description: string;
  descriptionEs: string;
  type: string;
  duration: string;
  reason: string;
  reasonEs: string;
  matchesPreferences: string[];
}

export interface PersonalizationResult {
  personalizedStops: PersonalizedStop[];
  recommendedAdditions: RecommendedAddition[];
  estimatedDuration: string;
  notes: string;
  notesEs: string;
  groupSummary: string;
  groupSummaryEs: string;
}

const GROUP_DESCRIPTIONS: Record<string, { en: string; es: string }> = {
  family: { en: "Family with children", es: "Familia con niños" },
  business: { en: "Business travelers", es: "Viajeros de negocios" },
  students: { en: "Students or educational group", es: "Estudiantes o grupo educativo" },
  eventAttendees: { en: "Event or conference attendees", es: "Asistentes a eventos o conferencias" },
  tourists: { en: "Tourists exploring the area", es: "Turistas explorando la zona" },
  custom: { en: "Custom group", es: "Grupo personalizado" },
};

const PREFERENCE_LABELS: Record<string, { en: string; es: string }> = {
  food: { en: "Food & Dining", es: "Comida y gastronomía" },
  culture: { en: "Culture & History", es: "Cultura e historia" },
  nature: { en: "Nature & Outdoors", es: "Naturaleza y aire libre" },
  adventure: { en: "Adventure activities", es: "Actividades de aventura" },
  relaxation: { en: "Relaxation", es: "Relajación" },
  shopping: { en: "Shopping", es: "Compras" },
  nightlife: { en: "Nightlife", es: "Vida nocturna" },
  family: { en: "Family-friendly activities", es: "Actividades familiares" },
};

const ACCESSIBILITY_NOTES: Record<string, { en: string; es: string }> = {
  none: { en: "", es: "" },
  wheelchair: { en: "wheelchair accessible routes and venues", es: "rutas y lugares accesibles en silla de ruedas" },
  limitedMobility: { en: "minimal walking and frequent rest stops", es: "caminata mínima y paradas frecuentes de descanso" },
  visualImpairment: { en: "audio descriptions and tactile experiences", es: "descripciones de audio y experiencias táctiles" },
  hearingImpairment: { en: "visual guides and written materials", es: "guías visuales y materiales escritos" },
};

export async function personalizeExperience(request: PersonalizationRequest): Promise<PersonalizationResult> {
  const { stops, groupType, preferences, timeAvailable, accessibility, tenantIndustry, customNotes } = request;

  const groupDesc = GROUP_DESCRIPTIONS[groupType] || GROUP_DESCRIPTIONS.custom;
  const prefLabels = preferences.map(p => PREFERENCE_LABELS[p]?.en || p).join(", ");
  const accessNote = ACCESSIBILITY_NOTES[accessibility || "none"];

  const prompt = `You are an expert travel personalization AI. Analyze the following experience and personalize it for the specific group.

GROUP PROFILE:
- Type: ${groupDesc.en}
- Preferences: ${prefLabels}
${timeAvailable ? `- Time Available: ${timeAvailable}` : ""}
${accessibility && accessibility !== "none" ? `- Accessibility Needs: ${accessNote.en}` : ""}
${tenantIndustry ? `- Context: This is for a ${tenantIndustry} setting` : ""}
${customNotes ? `- Additional Notes: ${customNotes}` : ""}

CURRENT EXPERIENCE STOPS:
${stops.map((s, i) => `${i + 1}. "${s.title}" at ${s.location} (${s.type}, ${s.duration})`).join("\n")}

PERSONALIZATION GOALS:
1. Reorder stops to optimize for this group's needs and preferences
2. Add personalized notes for each stop explaining why it suits this group
3. If accessibility needs are specified, include relevant accessibility information
4. Suggest 2-3 additional stops that match the group's preferences
5. Calculate realistic duration estimates
6. Provide overall notes about the personalized experience

Respond with JSON:
{
  "personalizedStops": [
    {
      "id": "original-id",
      "title": "Stop Title",
      "location": "Location",
      "description": "Brief description",
      "duration": "1 hour",
      "type": "food|culture|nature|activity|sightseeing",
      "order": 1,
      "estimatedArrival": "09:00",
      "personalizedNote": "Why this is great for this group (English)",
      "personalizedNoteEs": "Por qué es ideal para este grupo (Spanish)",
      "accessibilityInfo": "Accessibility details if relevant (English)",
      "accessibilityInfoEs": "Detalles de accesibilidad si es relevante (Spanish)"
    }
  ],
  "recommendedAdditions": [
    {
      "title": "Recommended Stop (English)",
      "titleEs": "Parada Recomendada (Spanish)",
      "location": "Location",
      "description": "Why this fits the group (English)",
      "descriptionEs": "Por qué se adapta al grupo (Spanish)",
      "type": "food|culture|nature|activity",
      "duration": "45 min",
      "reason": "Matches your preferences for X (English)",
      "reasonEs": "Coincide con tus preferencias de X (Spanish)",
      "matchesPreferences": ["food", "culture"]
    }
  ],
  "estimatedDuration": "4h 30m",
  "notes": "Overall personalization notes for this group (English)",
  "notesEs": "Notas generales de personalización para este grupo (Spanish)",
  "groupSummary": "Brief summary of how the experience was tailored (English)",
  "groupSummaryEs": "Resumen breve de cómo se adaptó la experiencia (Spanish)"
}

Ensure all text fields have both English and Spanish versions. Focus on practical, actionable personalization.`;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content;
    if (!content || content.trim() === "") {
      console.log("Empty AI response, using fallback personalization");
      return generateFallbackPersonalization(stops, groupType, preferences, accessibility);
    }

    const parsed = JSON.parse(content) as PersonalizationResult;
    
    if (!parsed.personalizedStops || !Array.isArray(parsed.personalizedStops)) {
      return generateFallbackPersonalization(stops, groupType, preferences, accessibility);
    }

    return parsed;
  } catch (error) {
    console.error("AI personalization error:", error);
    return generateFallbackPersonalization(stops, groupType, preferences, accessibility);
  }
}

function generateFallbackPersonalization(
  stops: Stop[], 
  groupType: string, 
  preferences: string[],
  accessibility?: string
): PersonalizationResult {
  const groupDesc = GROUP_DESCRIPTIONS[groupType] || GROUP_DESCRIPTIONS.custom;
  const prefLabels = preferences.map(p => PREFERENCE_LABELS[p]?.en || p).join(", ");
  
  const personalizedStops: PersonalizedStop[] = stops.map((stop, index) => ({
    ...stop,
    order: index + 1,
    estimatedArrival: calculateEstimatedTime(index, "09:00"),
    personalizedNote: `Great choice for ${groupDesc.en.toLowerCase()}`,
    personalizedNoteEs: `Excelente elección para ${groupDesc.es.toLowerCase()}`,
    accessibilityInfo: accessibility && accessibility !== "none" ? "Please verify accessibility at venue" : undefined,
    accessibilityInfoEs: accessibility && accessibility !== "none" ? "Por favor verificar accesibilidad en el lugar" : undefined,
  }));

  const recommendedAdditions: RecommendedAddition[] = [];
  
  if (preferences.includes("food")) {
    recommendedAdditions.push({
      title: "Local Cuisine Experience",
      titleEs: "Experiencia Gastronómica Local",
      location: "City Center",
      description: "Taste authentic local flavors",
      descriptionEs: "Prueba sabores locales auténticos",
      type: "food",
      duration: "1 hour",
      reason: "Matches your preference for food & dining",
      reasonEs: "Coincide con tu preferencia por comida y gastronomía",
      matchesPreferences: ["food"],
    });
  }

  if (preferences.includes("culture")) {
    recommendedAdditions.push({
      title: "Historical Walking Tour",
      titleEs: "Tour Histórico a Pie",
      location: "Historic District",
      description: "Explore the rich history",
      descriptionEs: "Explora la rica historia",
      type: "culture",
      duration: "1.5 hours",
      reason: "Matches your preference for culture & history",
      reasonEs: "Coincide con tu preferencia por cultura e historia",
      matchesPreferences: ["culture"],
    });
  }

  const totalMinutes = stops.reduce((sum, s) => {
    const match = s.duration.match(/(\d+)/);
    return sum + (match ? parseInt(match[1]) * (s.duration.includes("hour") ? 60 : 1) : 60);
  }, 0);

  return {
    personalizedStops,
    recommendedAdditions,
    estimatedDuration: `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`,
    notes: `Experience tailored for ${groupDesc.en.toLowerCase()} with focus on ${prefLabels}.`,
    notesEs: `Experiencia adaptada para ${groupDesc.es.toLowerCase()} con enfoque en ${preferences.map(p => PREFERENCE_LABELS[p]?.es || p).join(", ")}.`,
    groupSummary: `Optimized for ${groupDesc.en}`,
    groupSummaryEs: `Optimizado para ${groupDesc.es}`,
  };
}

function calculateEstimatedTime(index: number, startTime: string): string {
  const [hours, minutes] = startTime.split(":").map(Number);
  const totalMinutes = hours * 60 + minutes + index * 75;
  const newHours = Math.floor(totalMinutes / 60) % 24;
  const newMinutes = totalMinutes % 60;
  return `${String(newHours).padStart(2, "0")}:${String(newMinutes).padStart(2, "0")}`;
}
