import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access 
// without requiring your own API key. Charges are billed to your Replit credits.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const MODEL = "gpt-4o";

export interface ItineraryRequest {
  destination: string;
  departureCity: string;
  startDate: string;
  endDate: string;
  budget: "budget" | "moderate" | "luxury";
  travelStyle: string[];
  interests: string[];
  travelers: number;
}

export interface GeneratedItinerary {
  days: {
    day: number;
    date: string;
    title: string;
    activities: {
      id: string;
      time: string;
      title: string;
      description: string;
      location: string;
      duration: string;
      type: "transport" | "food" | "activity" | "accommodation" | "sightseeing" | "shopping";
      estimatedCost?: number;
    }[];
    dailyBudget: number;
  }[];
  safetyInfo: {
    overallRisk: "low" | "moderate" | "high";
    healthAdvice: string[];
    travelAdvisories: string[];
    emergencyNumbers: {
      police: string;
      ambulance: string;
      fire: string;
    };
    localCustoms: string[];
    visaRequirements: string;
  };
}

export async function generateItinerary(request: ItineraryRequest): Promise<GeneratedItinerary> {
  const startDate = new Date(request.startDate);
  const endDate = new Date(request.endDate);
  const tripDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  const budgetMultiplier = request.budget === "luxury" ? 3 : request.budget === "moderate" ? 1.5 : 1;
  const baseDailyBudget = 100 * budgetMultiplier;

  const prompt = `You are a travel planning expert. Create a detailed ${tripDays}-day itinerary for a trip to ${request.destination} from ${request.departureCity}.

Trip Details:
- Dates: ${request.startDate} to ${request.endDate}
- Budget Level: ${request.budget}
- Travel Style: ${request.travelStyle.join(", ")}
- Interests: ${request.interests.join(", ")}
- Number of Travelers: ${request.travelers}

Generate a JSON response with the following structure:
{
  "days": [
    {
      "day": 1,
      "date": "YYYY-MM-DD",
      "title": "Arrival & First Impressions",
      "activities": [
        {
          "id": "unique-id",
          "time": "09:00",
          "title": "Activity Name",
          "description": "Brief description",
          "location": "Specific location name",
          "duration": "2 hours",
          "type": "transport|food|activity|accommodation|sightseeing|shopping",
          "estimatedCost": 50
        }
      ],
      "dailyBudget": 150
    }
  ],
  "safetyInfo": {
    "overallRisk": "low|moderate|high",
    "healthAdvice": ["Tip 1", "Tip 2"],
    "travelAdvisories": ["Advisory 1"],
    "emergencyNumbers": {
      "police": "911",
      "ambulance": "911",
      "fire": "911"
    },
    "localCustoms": ["Custom 1", "Custom 2"],
    "visaRequirements": "Description of visa requirements"
  }
}

Make the itinerary practical and exciting, with a good mix of activities based on the travel style and interests. Include realistic cost estimates in USD.`;

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 4096,
    });

    const content = response.choices[0]?.message?.content;
    if (!content || content.trim() === "") {
      console.log("Empty response from AI, using fallback itinerary");
      return generateFallbackItinerary(request, tripDays, baseDailyBudget, startDate);
    }

    let parsed: GeneratedItinerary;
    try {
      parsed = JSON.parse(content) as GeneratedItinerary;
    } catch (parseError) {
      console.error("JSON parse error, content received:", content.substring(0, 500));
      return generateFallbackItinerary(request, tripDays, baseDailyBudget, startDate);
    }
    
    if (!parsed.days || !Array.isArray(parsed.days)) {
      console.log("Invalid itinerary structure, using fallback");
      return generateFallbackItinerary(request, tripDays, baseDailyBudget, startDate);
    }
    
    // Ensure proper date formatting
    parsed.days = parsed.days.map((day, index) => {
      const dayDate = new Date(startDate);
      dayDate.setDate(dayDate.getDate() + index);
      return {
        ...day,
        day: index + 1,
        date: dayDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
        activities: day.activities.map((activity, actIndex) => ({
          ...activity,
          id: `day-${index + 1}-activity-${actIndex + 1}`,
        })),
      };
    });

    return parsed;
  } catch (error) {
    console.error("Error generating itinerary:", error);
    
    // Return a fallback itinerary
    return generateFallbackItinerary(request, tripDays, baseDailyBudget, startDate);
  }
}

function generateFallbackItinerary(
  request: ItineraryRequest, 
  tripDays: number, 
  baseDailyBudget: number,
  startDate: Date
): GeneratedItinerary {
  const days = Array.from({ length: tripDays }, (_, i) => {
    const dayDate = new Date(startDate);
    dayDate.setDate(dayDate.getDate() + i);
    
    return {
      day: i + 1,
      date: dayDate.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      title: i === 0 ? "Arrival Day" : i === tripDays - 1 ? "Departure Day" : `Day ${i + 1} Adventures`,
      activities: [
        {
          id: `day-${i + 1}-activity-1`,
          time: "09:00",
          title: i === 0 ? "Arrival & Check-in" : "Morning Exploration",
          description: i === 0 
            ? `Arrive at ${request.destination} and check into your accommodation`
            : `Explore the local area of ${request.destination}`,
          location: request.destination,
          duration: "2 hours",
          type: i === 0 ? "transport" as const : "sightseeing" as const,
          estimatedCost: i === 0 ? 30 : 25,
        },
        {
          id: `day-${i + 1}-activity-2`,
          time: "12:00",
          title: "Local Lunch",
          description: "Enjoy authentic local cuisine at a popular restaurant",
          location: `${request.destination} City Center`,
          duration: "1.5 hours",
          type: "food" as const,
          estimatedCost: 35,
        },
        {
          id: `day-${i + 1}-activity-3`,
          time: "14:00",
          title: i === tripDays - 1 ? "Last-minute Shopping" : "Afternoon Activity",
          description: i === tripDays - 1 
            ? "Pick up souvenirs and gifts before departure"
            : `${request.travelStyle.join(" & ")} experience based on your preferences`,
          location: request.destination,
          duration: "3 hours",
          type: i === tripDays - 1 ? "shopping" as const : "activity" as const,
          estimatedCost: 60,
        },
        {
          id: `day-${i + 1}-activity-4`,
          time: "19:00",
          title: "Dinner Experience",
          description: "Fine dining experience with local specialties",
          location: `${request.destination} Restaurant District`,
          duration: "2 hours",
          type: "food" as const,
          estimatedCost: 55,
        },
      ],
      dailyBudget: baseDailyBudget,
    };
  });

  return {
    days,
    safetyInfo: {
      overallRisk: "low",
      healthAdvice: [
        "Carry travel insurance documents",
        "Stay hydrated and use sunscreen",
        "Keep copies of important documents",
      ],
      travelAdvisories: [
        "Check local COVID-19 guidelines before travel",
        "Register with your embassy if traveling internationally",
      ],
      emergencyNumbers: {
        police: "112",
        ambulance: "112",
        fire: "112",
      },
      localCustoms: [
        "Learn a few basic phrases in the local language",
        "Respect local dress codes at religious sites",
        "Tip service staff appropriately based on local customs",
      ],
      visaRequirements: "Check with your local embassy for the most up-to-date visa requirements for your nationality.",
    },
  };
}
