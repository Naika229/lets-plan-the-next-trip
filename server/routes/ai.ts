/**
 * AI Content Routes
 * 
 * Endpoints for AI-powered content generation and rewriting.
 * 
 * Endpoints:
 * - POST /api/ai/generate - Generate new content
 * - POST /api/ai/rewrite - Rewrite existing content
 * - POST /api/ai/translate - Translate content between languages
 * - GET /api/ai/templates - Get available content templates
 * 
 * =============================================================================
 * FUTURE AI INTEGRATION
 * =============================================================================
 * 
 * These routes are designed to be AI-model agnostic. To integrate a real AI:
 * 
 * 1. Install the AI SDK:
 *    - OpenAI: npm install openai
 *    - Anthropic: npm install @anthropic-ai/sdk
 *    - Azure: npm install @azure/openai
 * 
 * 2. Set environment variables:
 *    - OPENAI_API_KEY
 *    - ANTHROPIC_API_KEY
 *    - AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_KEY
 * 
 * 3. Update aiContentService.ts to use real AI calls
 * 
 * 4. Add rate limiting to prevent abuse:
 *    - Use express-rate-limit
 *    - Limit by partner ID
 *    - Track usage for billing
 * 
 * 5. Add streaming support for long content:
 *    - Use Server-Sent Events (SSE)
 *    - Stream tokens as they're generated
 * 
 * =============================================================================
 */

import { Router, Request, Response } from "express";
import { 
  generateContent, 
  rewriteContent,
  generateCategoryDescription,
  generateSEOContent,
  generateContentSchema,
  rewriteContentSchema,
} from "../services/aiContentService";
import { optimizeRoute, routeOptimizationSchema } from "../services/routeOptimizationService";
import { personalizeExperience, personalizationSchema } from "../services/personalizationService";
import { z } from "zod";
import OpenAI from "openai";

// OpenAI client for direct AI template generation
const openaiClient = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
});

const router = Router();

/**
 * POST /api/ai/generate
 * Generate new content based on prompt and type
 * 
 * Request body:
 * - prompt: string - The topic or subject to generate content about
 * - type: string - Content type (category_description, welcome_message, etc.)
 * - language: string - Target language (en, es)
 * - targetLength: string - Desired length (short, medium, long)
 * - context: object - Additional context (partnerName, categoryName, location)
 * 
 * FUTURE AI INTEGRATION:
 * Add streaming support with Server-Sent Events:
 * ```typescript
 * res.setHeader('Content-Type', 'text/event-stream');
 * res.setHeader('Cache-Control', 'no-cache');
 * res.setHeader('Connection', 'keep-alive');
 * 
 * for await (const chunk of openai.chat.completions.stream(...)) {
 *   res.write(`data: ${JSON.stringify(chunk)}\n\n`);
 * }
 * res.end();
 * ```
 */
router.post("/generate", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = generateContentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const result = await generateContent(parseResult.data);
    
    res.json({
      success: true,
      ...result,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI generate error:", error);
    res.status(500).json({ 
      error: "Failed to generate content",
      // FUTURE: Include AI-specific error details
      // errorCode: error.code,
      // retryAfter: error.retryAfter,
    });
  }
});

/**
 * POST /api/ai/rewrite
 * Rewrite existing content with different tone, length, or language
 * 
 * Request body:
 * - text: string - The original text to rewrite
 * - tone: string - Target tone (professional, casual, enthusiastic, etc.)
 * - length: string - Length adjustment (shorter, same, longer)
 * - language: string - Source language
 * - translateTo: string - Target translation language (optional)
 * 
 * FUTURE ENHANCEMENTS:
 * - Add style transfer capabilities
 * - Support multiple output variations
 * - Include confidence scores
 */
router.post("/rewrite", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = rewriteContentSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const result = await rewriteContent(parseResult.data);
    
    res.json({
      success: true,
      ...result,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI rewrite error:", error);
    res.status(500).json({ error: "Failed to rewrite content" });
  }
});

/**
 * POST /api/ai/translate
 * Translate content between English and Spanish
 * 
 * This is a convenience wrapper around rewrite with translateTo parameter
 * 
 * FUTURE: Use dedicated translation APIs for better quality:
 * - Google Cloud Translation API
 * - DeepL API
 * - Azure Translator
 */
router.post("/translate", async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      text: z.string().min(1).max(5000),
      from: z.enum(['en', 'es']),
      to: z.enum(['en', 'es']),
    });
    
    const parseResult = schema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const { text, from, to } = parseResult.data;
    
    if (from === to) {
      return res.json({
        success: true,
        content: text,
        contentEn: from === 'en' ? text : undefined,
        contentEs: from === 'es' ? text : undefined,
        language: from,
        wordCount: text.split(' ').length,
      });
    }
    
    const result = await rewriteContent({
      text,
      tone: 'professional',
      length: 'same',
      language: from,
      translateTo: to,
    });
    
    res.json({
      success: true,
      ...result,
      originalLanguage: from,
      translatedLanguage: to,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI translate error:", error);
    res.status(500).json({ error: "Failed to translate content" });
  }
});

/**
 * POST /api/ai/category-content
 * Generate complete category content with bilingual support
 * 
 * Specialized endpoint for category creation
 */
router.post("/category-content", async (req: Request, res: Response) => {
  try {
    const schema = z.object({
      categoryName: z.string().min(1).max(200),
      partnerName: z.string().min(1).max(200),
    });
    
    const parseResult = schema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const { categoryName, partnerName } = parseResult.data;
    
    const description = await generateCategoryDescription(categoryName, partnerName);
    const seo = await generateSEOContent(partnerName, categoryName);
    
    res.json({
      success: true,
      description,
      seo,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI category content error:", error);
    res.status(500).json({ error: "Failed to generate category content" });
  }
});

/**
 * GET /api/ai/templates
 * Get available content templates and types
 * 
 * Returns information about supported content types and options
 */
router.get("/templates", (req: Request, res: Response) => {
  res.json({
    contentTypes: [
      { id: 'category_description', label: 'Category Description', description: 'Describe a category of experiences' },
      { id: 'welcome_message', label: 'Welcome Message', description: 'Greet visitors to your page' },
      { id: 'activity_description', label: 'Activity Description', description: 'Describe an activity or experience' },
      { id: 'seo_meta', label: 'SEO Meta Description', description: 'Search engine optimized descriptions' },
      { id: 'attraction_blurb', label: 'Attraction Blurb', description: 'Short description of an attraction' },
      { id: 'dining_description', label: 'Dining Description', description: 'Describe restaurants and food options' },
      { id: 'amenity_list', label: 'Amenity List', description: 'List and describe amenities' },
      { id: 'local_tip', label: 'Local Tip', description: 'Insider tips and recommendations' },
      { id: 'custom', label: 'Custom Content', description: 'Free-form content generation' },
    ],
    tones: [
      { id: 'professional', label: 'Professional' },
      { id: 'casual', label: 'Casual' },
      { id: 'enthusiastic', label: 'Enthusiastic' },
      { id: 'formal', label: 'Formal' },
      { id: 'friendly', label: 'Friendly' },
      { id: 'luxurious', label: 'Luxurious' },
    ],
    languages: [
      { id: 'en', label: 'English' },
      { id: 'es', label: 'Spanish / Espanol' },
    ],
    lengths: [
      { id: 'short', label: 'Short (~50 words)' },
      { id: 'medium', label: 'Medium (~100 words)' },
      { id: 'long', label: 'Long (~200 words)' },
    ],
    // FUTURE: Add AI model information
    // models: [
    //   { id: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI' },
    //   { id: 'claude-3-sonnet', label: 'Claude 3 Sonnet', provider: 'Anthropic' },
    // ],
  });
});

/**
 * POST /api/ai/optimize-route
 * Optimize the order of stops using AI analysis
 * 
 * Request body:
 * - stops: array of stop objects with title, location, duration, type
 * - constraints: object with duration limit, accessibility needs
 * - tenantIndustry: string (airport, hotel, event, school, city)
 * - intent: string describing user's goal
 * - language: string (en, es) for output
 */
router.post("/optimize-route", async (req: Request, res: Response) => {
  try {
    const parseResult = routeOptimizationSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const result = await optimizeRoute(parseResult.data);
    
    res.json({
      success: true,
      ...result,
      optimizedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI route optimization error:", error);
    res.status(500).json({ 
      error: "Failed to optimize route",
    });
  }
});

/**
 * POST /api/ai/personalize
 * Personalize an experience based on group type, preferences, and accessibility needs
 * 
 * Request body:
 * - stops: array of stop objects with title, location, duration, type
 * - groupType: string (family, business, students, eventAttendees, tourists, custom)
 * - preferences: array of strings (food, culture, nature, adventure, relaxation, shopping, nightlife, family)
 * - timeAvailable: string (optional)
 * - accessibility: string (none, wheelchair, limitedMobility, visualImpairment, hearingImpairment)
 * - tenantIndustry: string (airport, hotel, event, school, city)
 * - language: string (en, es) for output
 * - customNotes: string (optional)
 */
router.post("/personalize", async (req: Request, res: Response) => {
  try {
    const parseResult = personalizationSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const result = await personalizeExperience(parseResult.data);
    
    res.json({
      success: true,
      ...result,
      personalizedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI personalization error:", error);
    res.status(500).json({ 
      error: "Failed to personalize experience",
    });
  }
});

/**
 * POST /api/partner/ai-template (aliased as /api/ai/partner-template)
 * Generate a custom trip template based on a natural language prompt
 * 
 * Uses direct OpenAI integration for high-quality template generation.
 * 
 * Request body:
 * - prompt: string - Description of the template to generate
 * 
 * Returns:
 * - template: string - Generated template content
 */
const partnerTemplateSchema = z.object({
  prompt: z.string().min(10, "Prompt must be at least 10 characters").max(500, "Prompt too long"),
});

/**
 * POST /api/ai/onboarding-steps
 * Generate personalized onboarding steps based on partner type
 */
const onboardingStepsSchema = z.object({
  partnerType: z.string().default("general"),
  language: z.enum(["en", "es"]).default("en"),
});

router.post("/onboarding-steps", async (req: Request, res: Response) => {
  try {
    const parseResult = onboardingStepsSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ error: "Validation failed", details: parseResult.error.flatten() });
    }

    const { partnerType, language } = parseResult.data;

    const completion = await openaiClient.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You generate onboarding steps for partners in a SaaS platform. Output short, actionable steps."
        },
        {
          role: "user",
          content: `Partner type: ${partnerType}. Language: ${language}. Generate 5 onboarding steps.`
        }
      ]
    });

    const text = completion.choices?.[0]?.message?.content || "";

    const steps = text
      .split("\n")
      .filter((line: string) => line.trim())
      .map((line: string, index: number) => ({
        id: `ai-${index + 1}`,
        text: line.replace(/^\d+\.\s*/, "")
      }));

    res.json({ steps });
  } catch (error) {
    console.error("AI onboarding steps error:", error);
    res.status(500).json({ error: "AI request failed.", steps: [] });
  }
});

router.post("/ai-template", async (req: Request, res: Response) => {
  try {
    const parseResult = partnerTemplateSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }

    const { prompt } = parseResult.data;
    
    const completion = await openaiClient.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a travel experience designer. Generate detailed trip itineraries, experience schedules, and activity templates. Include day-by-day schedules, timing, locations, activities, dining recommendations, and travel tips. Format with clear headings, times, and bullet points for easy reading."
        },
        {
          role: "user",
          content: `Create a trip template based on this request: ${prompt}`
        }
      ]
    });

    const template = completion.choices[0]?.message?.content || "";
    
    res.json({ template });
  } catch (error) {
    console.error("AI partner template generation error:", error);
    res.status(500).json({ 
      error: "Template generation failed",
    });
  }
});

/**
 * GET /api/ai/usage/:partnerId
 * Get AI usage statistics for a partner
 * 
 * FUTURE: Track and display AI usage for billing
 */
router.get("/usage/:partnerId", async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  
  // FUTURE: Implement usage tracking
  res.json({
    partnerId,
    usage: {
      generationsThisMonth: 0,
      rewritesThisMonth: 0,
      tokensUsed: 0,
      limit: 1000,
      remaining: 1000,
    },
    lastGeneration: null,
    // FUTURE: Add billing information
    // billingPeriod: { start: '...', end: '...' },
    // estimatedCost: 0.00,
  });
});

export default router;
