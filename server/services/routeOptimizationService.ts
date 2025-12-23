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

export const routeOptimizationSchema = z.object({
  stops: z.array(stopSchema).min(2),
  constraints: z.object({
    maxDuration: z.string().optional(),
    accessibility: z.boolean().optional(),
    startTime: z.string().optional(),
  }).optional(),
  tenantIndustry: z.enum(["airport", "hotel", "event", "school", "city"]).optional(),
  intent: z.string().optional(),
  language: z.enum(["en", "es"]).default("en"),
});

export type RouteOptimizationRequest = z.infer<typeof routeOptimizationSchema>;
export type Stop = z.infer<typeof stopSchema>;

export interface OptimizedStop extends Stop {
  order: number;
  estimatedArrival: string;
  travelTimeFromPrevious?: string;
}

export interface SuggestedStop {
  title: string;
  titleEs: string;
  location: string;
  description: string;
  descriptionEs: string;
  type: string;
  duration: string;
  reason: string;
  reasonEs: string;
}

export interface AlternativeRoute {
  name: string;
  nameEs: string;
  description: string;
  descriptionEs: string;
  stops: OptimizedStop[];
  estimatedDuration: string;
  theme: string;
}

export interface RouteOptimizationResult {
  optimizedStops: OptimizedStop[];
  estimatedDuration: string;
  suggestedAdditions: SuggestedStop[];
  alternativeRoutes: AlternativeRoute[];
}

export async function optimizeRoute(request: RouteOptimizationRequest): Promise<RouteOptimizationResult> {
  const { stops, constraints, tenantIndustry, intent, language } = request;

  const prompt = `You are a route optimization expert. Analyze the following stops and create the most efficient route.

STOPS TO OPTIMIZE:
${stops.map((s, i) => `${i + 1}. "${s.title}" at ${s.location} (${s.type}, ${s.duration})`).join("\n")}

${constraints?.maxDuration ? `MAX DURATION: ${constraints.maxDuration}` : ""}
${constraints?.accessibility ? "ACCESSIBILITY: Wheelchair accessible route required" : ""}
${constraints?.startTime ? `START TIME: ${constraints.startTime}` : "START TIME: 09:00"}
${tenantIndustry ? `CONTEXT: This is for a ${tenantIndustry} setting` : ""}
${intent ? `USER INTENT: ${intent}` : ""}

Create an optimized route considering:
1. Geographic proximity and logical flow
2. Time of day (meals near lunch/dinner, activities during peak hours)
3. Category grouping when sensible (culture near culture, food near food)
4. Opening hours and typical visit duration
5. Energy levels (heavy walking early, relaxed activities later)

Respond with JSON:
{
  "optimizedStops": [
    {
      "id": "original-id",
      "title": "Stop Title",
      "location": "Location",
      "description": "Brief description",
      "duration": "1 hour",
      "type": "food|culture|nature|activity|sightseeing",
      "order": 1,
      "estimatedArrival": "09:00",
      "travelTimeFromPrevious": "15 min"
    }
  ],
  "estimatedDuration": "4h 30m",
  "suggestedAdditions": [
    {
      "title": "Suggested Stop (English)",
      "titleEs": "Parada Sugerida (Spanish)",
      "location": "Location",
      "description": "Why this enhances the route (English)",
      "descriptionEs": "Por que mejora la ruta (Spanish)",
      "type": "food|culture|nature",
      "duration": "45 min",
      "reason": "Reason to add (English)",
      "reasonEs": "Razon para agregar (Spanish)"
    }
  ],
  "alternativeRoutes": [
    {
      "name": "Scenic Route (English)",
      "nameEs": "Ruta Escenica (Spanish)",
      "description": "Focuses on views and photography (English)",
      "descriptionEs": "Enfocada en vistas y fotografia (Spanish)",
      "stops": [...same format as optimizedStops],
      "estimatedDuration": "5h",
      "theme": "scenic"
    }
  ]
}

Provide 2-3 suggested additions and 1-2 alternative routes. Make sure all text fields have both English and Spanish versions.`;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 2048,
    });

    const content = response.choices[0]?.message?.content;
    if (!content || content.trim() === "") {
      console.log("Empty AI response, using fallback optimization");
      return generateFallbackOptimization(stops, constraints?.startTime || "09:00");
    }

    const parsed = JSON.parse(content) as RouteOptimizationResult;
    
    if (!parsed.optimizedStops || !Array.isArray(parsed.optimizedStops)) {
      return generateFallbackOptimization(stops, constraints?.startTime || "09:00");
    }

    return parsed;
  } catch (error) {
    console.error("AI optimization error:", error);
    return generateFallbackOptimization(stops, constraints?.startTime || "09:00");
  }
}

function generateFallbackOptimization(stops: Stop[], startTime: string): RouteOptimizationResult {
  const sortedStops = [...stops].sort((a, b) => {
    const typeOrder: Record<string, number> = {
      breakfast: 1,
      food: 2,
      culture: 3,
      sightseeing: 4,
      nature: 5,
      activity: 6,
      shopping: 7,
    };
    return (typeOrder[a.type] || 5) - (typeOrder[b.type] || 5);
  });

  let currentMinutes = parseInt(startTime.split(":")[0]) * 60 + parseInt(startTime.split(":")[1] || "0");
  let totalMinutes = 0;

  const optimizedStops: OptimizedStop[] = sortedStops.map((stop, index) => {
    const hours = Math.floor(currentMinutes / 60);
    const mins = currentMinutes % 60;
    const arrival = `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
    
    const durationMinutes = parseDuration(stop.duration);
    const travelTime = index > 0 ? 15 : 0;
    
    currentMinutes += durationMinutes + travelTime;
    totalMinutes += durationMinutes + travelTime;

    return {
      ...stop,
      order: index + 1,
      estimatedArrival: arrival,
      travelTimeFromPrevious: index > 0 ? "15 min" : undefined,
    };
  });

  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  return {
    optimizedStops,
    estimatedDuration: `${hours}h ${mins}m`,
    suggestedAdditions: [],
    alternativeRoutes: [],
  };
}

function parseDuration(duration: string): number {
  const lower = duration.toLowerCase();
  if (lower.includes("hour")) {
    const match = lower.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) * 60 : 60;
  }
  if (lower.includes("min")) {
    const match = lower.match(/(\d+)/);
    return match ? parseInt(match[1]) : 30;
  }
  if (lower.includes("half day")) return 240;
  if (lower.includes("full day")) return 480;
  return 60;
}
