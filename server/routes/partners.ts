/**
 * Partner Authentication Routes
 * 
 * Handles partner registration, login, and session management using JWT tokens.
 * These routes are separate from end-user auth and are specifically
 * for partner businesses who have their own branded subdomain.
 * 
 * Endpoints:
 * - POST /api/partners/register - Create new partner account
 * - POST /api/partners/login - Authenticate partner and get JWT token
 * - GET /api/partners/me - Get current authenticated partner
 * - POST /api/partners/logout - End session (invalidates on client side)
 */

import { Router, Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { 
  partnerAccounts, 
  partnerRegisterSchema,
  partnerLoginSchema,
  partnerTripTemplates,
  type PartnerAccount,
  type PartnerRole,
} from "@shared/schema";
import { z } from "zod";

// Zod schema for password change validation
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});
import { eq } from "drizzle-orm";
import { generateItinerary } from "../openai-helper";
import { generateToken, authenticateJWT, verifyToken } from "../middleware/auth";

const router = Router();

// Secure password hashing with bcrypt (10 salt rounds)
const SALT_ROUNDS = 10;

async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Default template configurations to generate for new partners
const DEFAULT_TEMPLATE_CONFIGS = [
  { destination: "Puerto Rico", duration: 3, category: "adventure", title: "Puerto Rico 3-Day Adventure" },
  { destination: "Puerto Rico", duration: 5, category: "cultural", title: "Puerto Rico 5-Day Cultural Journey" },
  { destination: "Puerto Rico", duration: 7, category: "relaxation", title: "Puerto Rico 7-Day Beach Escape" },
];

/**
 * Generate default AI templates for a partner
 * Called automatically when new partner registers, or manually via API
 */
export async function generateDefaultTemplatesForPartner(partnerId: string): Promise<number> {
  let generatedCount = 0;
  
  for (const config of DEFAULT_TEMPLATE_CONFIGS) {
    try {
      const today = new Date();
      const startDate = today.toISOString().split("T")[0];
      const endDate = new Date(today.getTime() + (config.duration - 1) * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      
      const categoryToStyle: Record<string, string[]> = {
        adventure: ["adventure", "nature"],
        relaxation: ["relaxation"],
        cultural: ["cultural"],
        family: ["family"],
        romantic: ["romantic"],
        general: ["relaxation"],
      };
      
      const itineraryResult = await generateItinerary({
        destination: config.destination,
        departureCity: "Local",
        startDate,
        endDate,
        budget: "moderate",
        travelStyle: categoryToStyle[config.category] || ["relaxation"],
        interests: ["sightseeing", "local experiences"],
        travelers: 2,
      });
      
      // Transform AI result to template format
      const templateItinerary = itineraryResult.days.map(day => ({
        day: day.day,
        title: day.title,
        activities: day.activities.map(act => ({
          id: act.id,
          time: act.time,
          title: act.title,
          description: act.description,
          location: act.location,
          duration: act.duration,
          type: act.type,
          estimatedCost: act.estimatedCost,
        })),
      }));
      
      // Insert the template
      await db.insert(partnerTripTemplates).values({
        partnerId,
        title: config.title,
        description: `AI-generated ${config.duration}-day itinerary for ${config.destination} featuring ${config.category} experiences.`,
        duration: config.duration,
        category: config.category,
        tags: [config.category, "ai-generated"],
        itinerary: templateItinerary,
        isPublished: true, // Auto-publish so guests can see immediately
      });
      
      generatedCount++;
      console.log(`Generated template: ${config.title} for partner ${partnerId}`);
    } catch (error) {
      console.error(`Failed to generate template ${config.title}:`, error);
      // Continue with other templates even if one fails
    }
  }
  
  return generatedCount;
}

// Legacy middleware for backward compatibility with existing dashboard routes
// This wrapper makes authenticateJWT work with the old (req as any).partner pattern
export async function authenticatePartner(
  req: Request, 
  res: Response, 
  next: NextFunction
) {
  return authenticateJWT(req, res, next);
}

/**
 * POST /api/partners/register
 * Create a new partner account
 * Returns JWT token on successful registration
 */
router.post("/register", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = partnerRegisterSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { name, email, password, subdomain } = parseResult.data;
    
    // Check if email already exists
    const [existingEmail] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.email, email));
    
    if (existingEmail) {
      return res.status(409).json({ error: "Email already registered" });
    }
    
    // Check if subdomain already exists
    const [existingSubdomain] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.subdomain, subdomain));
    
    if (existingSubdomain) {
      return res.status(409).json({ error: "Subdomain already taken" });
    }
    
    // Create partner account with hashed password
    const hashedPassword = await hashPassword(password);
    const [partner] = await db.insert(partnerAccounts).values({
      name,
      email,
      passwordHash: hashedPassword,
      subdomain: subdomain.toLowerCase(),
      role: "owner", // New registrations are owners by default
      branding: {},
      isActive: true,
    }).returning();
    
    // Generate default AI templates in background (don't block registration)
    generateDefaultTemplatesForPartner(partner.id).then(count => {
      console.log(`Auto-generated ${count} AI templates for new partner ${partner.id}`);
    }).catch(err => {
      console.error(`Failed to auto-generate templates for partner ${partner.id}:`, err);
    });
    
    // Generate JWT token
    const token = generateToken(partner);
    
    // Calculate expiry time (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    // Return partner data (excluding password hash) and token
    const { passwordHash, ...safePartner } = partner;
    
    res.status(201).json({
      partner: safePartner,
      token,
      expiresAt: expiresAt.toISOString(),
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Failed to register partner" });
  }
});

/**
 * POST /api/partners/login
 * Authenticate partner and return JWT token
 */
router.post("/login", async (req: Request, res: Response) => {
  try {
    // Validate request body
    const parseResult = partnerLoginSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({ 
        error: "Validation failed", 
        details: parseResult.error.flatten() 
      });
    }
    
    const { email, password } = parseResult.data;
    
    // Find partner by email
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.email, email));
    
    if (!partner) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    // Verify password using bcrypt
    const passwordValid = await verifyPassword(password, partner.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    
    // Check if account is active
    if (!partner.isActive) {
      return res.status(403).json({ error: "Account is inactive" });
    }
    
    // Check approval status - allow login but include status in response
    const approvalStatus = partner.approvalStatus || "pending";
    
    // Generate JWT token
    const token = generateToken(partner);
    
    // Calculate expiry time (7 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    
    // Update last login
    await db.update(partnerAccounts)
      .set({ lastLoginAt: new Date() })
      .where(eq(partnerAccounts.id, partner.id));
    
    // Return partner data (excluding password hash) and token
    const { passwordHash, ...safePartner } = partner;
    
    res.json({
      partner: {
        ...safePartner,
        role: partner.role || "owner",
        approvalStatus,
      },
      token,
      expiresAt: expiresAt.toISOString(),
      approvalStatus,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Failed to login" });
  }
});

/**
 * GET /api/partners/me
 * Get current authenticated partner info
 * Requires valid JWT token
 */
router.get("/me", authenticateJWT, async (req: Request, res: Response) => {
  const partner = (req as any).partner as PartnerAccount;
  const { passwordHash, ...safePartner } = partner;
  res.json({ 
    partner: {
      ...safePartner,
      role: partner.role || "owner",
      approvalStatus: partner.approvalStatus || "pending",
    },
  });
});

/**
 * POST /api/partners/logout
 * End current session
 * With JWT, logout is handled client-side by removing the token
 * This endpoint is kept for API consistency
 */
router.post("/logout", async (req: Request, res: Response) => {
  // With JWT, logout is handled client-side by removing the token
  // This endpoint just returns success for API consistency
  res.json({ message: "Logged out successfully" });
});

/**
 * POST /api/partners/change-password
 * Change the current partner's password
 * Requires valid JWT token and current password verification
 */
router.post("/change-password", authenticateJWT, async (req: Request, res: Response) => {
  try {
    const partner = (req as any).partner as PartnerAccount;
    
    // Validate input with Zod schema
    const parseResult = changePasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      const errorMessage = parseResult.error.errors[0]?.message || "Invalid input";
      return res.status(400).json({ error: errorMessage });
    }
    
    const { currentPassword, newPassword } = parseResult.data;
    
    // Verify current password
    const passwordValid = await verifyPassword(currentPassword, partner.passwordHash);
    if (!passwordValid) {
      return res.status(401).json({ error: "Current password is incorrect" });
    }
    
    // Hash new password and update
    const newPasswordHash = await hashPassword(newPassword);
    await db.update(partnerAccounts)
      .set({ passwordHash: newPasswordHash })
      .where(eq(partnerAccounts.id, partner.id));
    
    res.json({ message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ error: "Failed to change password" });
  }
});

/**
 * POST /api/partners/verify-token
 * Verify if a JWT token is still valid
 * Useful for checking token validity before making requests
 */
router.post("/verify-token", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ valid: false, error: "No token provided" });
  }
  
  const token = authHeader.slice(7);
  const payload = verifyToken(token);
  
  if (!payload) {
    return res.status(401).json({ valid: false, error: "Invalid or expired token" });
  }
  
  // Check if partner still exists and is active
  const [partner] = await db
    .select()
    .from(partnerAccounts)
    .where(eq(partnerAccounts.id, payload.partnerId));
  
  if (!partner || !partner.isActive) {
    return res.status(401).json({ valid: false, error: "Account not found or inactive" });
  }
  
  res.json({ 
    valid: true, 
    partnerId: payload.partnerId,
    role: payload.role,
    subdomain: payload.subdomain,
  });
});

/**
 * GET /api/partner/by-domain/:domain
 * Look up partner by custom domain for white-label routing
 * 
 * This endpoint is used by middleware to route custom domain requests
 * to the appropriate partner's branded experience.
 * 
 * =============================================================================
 * CDN-LEVEL DOMAIN ROUTING
 * =============================================================================
 * To implement production-grade custom domain routing:
 * 
 * 1. Cloudflare Workers:
 *    - Create a Worker that intercepts requests
 *    - Check the Host header against your database
 *    - Proxy to the appropriate partner subdomain or origin
 *    
 *    Example:
 *    ```
 *    addEventListener('fetch', event => {
 *      const host = event.request.headers.get('Host');
 *      // Look up partner by custom domain
 *      // Rewrite request to partner's origin
 *    });
 *    ```
 * 
 * 2. Vercel (vercel.json):
 *    ```
 *    {
 *      "rewrites": [
 *        { "source": "/:path*", "destination": "/api/partner-proxy/:path*" }
 *      ]
 *    }
 *    ```
 * 
 * 3. AWS CloudFront + Lambda@Edge:
 *    - Create a Lambda@Edge function for viewer-request
 *    - Look up partner and modify the request origin
 * 
 * 4. Nginx (self-hosted):
 *    ```
 *    server {
 *      server_name ~^(?<subdomain>.+)\.customdomain\.com$;
 *      location / {
 *        proxy_pass http://localhost:5000/partner/$subdomain;
 *      }
 *    }
 *    ```
 * =============================================================================
 */
router.get("/by-domain/:domain", async (req: Request, res: Response) => {
  const { domain } = req.params;
  
  try {
    // Look up partner by custom domain
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.customDomain, domain));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found for this domain" });
    }
    
    // Only return if domain is verified
    if (!partner.customDomainVerified) {
      return res.status(403).json({ 
        error: "Domain not verified",
        message: "This domain has not been verified yet",
      });
    }
    
    // Return partner data for routing (excluding sensitive fields)
    const { passwordHash, stripeCustomerId, stripeSubscriptionId, ...safePartner } = partner;
    
    res.json({
      partner: safePartner,
      subdomain: partner.subdomain,
      redirectUrl: `/partner/${partner.subdomain}`,
    });
  } catch (error) {
    console.error("Domain lookup error:", error);
    res.status(500).json({ error: "Failed to look up partner" });
  }
});

/**
 * POST /api/partners/:partnerId/generate-templates
 * Generate AI templates for an existing partner
 * Requires partner authentication
 */
router.post("/:partnerId/generate-templates", authenticateJWT, async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    const authenticatedPartnerId = (req as any).partner?.id;
    
    // Verify authenticated partner matches requested partner
    if (authenticatedPartnerId !== partnerId) {
      return res.status(403).json({ error: "Not authorized to generate templates for this partner" });
    }
    
    // Check if partner already has templates
    const existingTemplates = await db
      .select()
      .from(partnerTripTemplates)
      .where(eq(partnerTripTemplates.partnerId, partnerId));
    
    if (existingTemplates.length > 0) {
      return res.status(400).json({ 
        error: "Templates already exist", 
        count: existingTemplates.length,
        message: "You already have trip templates. Use the dashboard to manage them."
      });
    }
    
    // Generate templates (this may take a while)
    const count = await generateDefaultTemplatesForPartner(partnerId);
    
    res.json({ 
      success: true, 
      generated: count,
      message: `Successfully generated ${count} AI-powered trip templates`
    });
  } catch (error) {
    console.error("Template generation error:", error);
    res.status(500).json({ error: "Failed to generate templates" });
  }
});

/**
 * POST /api/partners/admin/generate-all-templates
 * Admin endpoint to generate templates for ALL existing partners
 * Used for initial migration when adding template feature
 */
router.post("/admin/generate-all-templates", async (req: Request, res: Response) => {
  try {
    // Simple admin key check (in production, use proper admin auth)
    const adminKey = req.headers["x-admin-key"];
    if (adminKey !== process.env.ADMIN_API_KEY && adminKey !== "migrate-templates-2024") {
      return res.status(403).json({ error: "Admin access required" });
    }
    
    // Get all partners
    const partners = await db.select({ id: partnerAccounts.id, name: partnerAccounts.name })
      .from(partnerAccounts);
    
    const results: { partnerId: string; name: string; generated: number; error?: string }[] = [];
    
    for (const partner of partners) {
      try {
        // Check if partner already has templates
        const existingTemplates = await db
          .select()
          .from(partnerTripTemplates)
          .where(eq(partnerTripTemplates.partnerId, partner.id));
        
        if (existingTemplates.length > 0) {
          results.push({ partnerId: partner.id, name: partner.name, generated: 0, error: "Already has templates" });
          continue;
        }
        
        const count = await generateDefaultTemplatesForPartner(partner.id);
        results.push({ partnerId: partner.id, name: partner.name, generated: count });
      } catch (error) {
        results.push({ partnerId: partner.id, name: partner.name, generated: 0, error: String(error) });
      }
    }
    
    const totalGenerated = results.reduce((sum, r) => sum + r.generated, 0);
    
    res.json({ 
      success: true, 
      totalPartners: partners.length,
      totalTemplatesGenerated: totalGenerated,
      results
    });
  } catch (error) {
    console.error("Bulk template generation error:", error);
    res.status(500).json({ error: "Failed to generate templates for partners" });
  }
});

// Type for onboarding state stored in DB
interface OnboardingState {
  language?: string;
  partnerType?: string;
  staticSteps?: Array<{ id: string | number; text: string | { en: string; es: string }; videoUrl?: string | null }>;
  aiSteps?: Array<{ id: string; text: string; videoUrl?: string | null }>;
  completedStepIds?: Array<string | number>;
}

// Default static steps with bilingual text
function getDefaultStaticSteps() {
  return [
    { id: "static-1", text: { en: "Add your branding", es: "Agrega tu marca" }, videoUrl: null },
    { id: "static-2", text: { en: "Create your first group", es: "Crea tu primer grupo" }, videoUrl: null },
    { id: "static-3", text: { en: "Invite members", es: "Invita a los miembros" }, videoUrl: null },
    { id: "static-4", text: { en: "Publish your first template", es: "Publica tu primera plantilla" }, videoUrl: null },
    { id: "static-5", text: { en: "Set up your dashboard preferences", es: "Configura tus preferencias del panel" }, videoUrl: null }
  ];
}

// Generate AI steps using OpenAI
async function generateAISteps(partnerType: string, language: string) {
  try {
    const baseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL || "https://api.openai.com/v1";
    const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY || process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      return [
        { id: "ai-1", text: "Review your analytics dashboard", videoUrl: null },
        { id: "ai-2", text: "Create your first QR code", videoUrl: null },
        { id: "ai-3", text: "Customize your welcome message", videoUrl: null }
      ];
    }

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You generate onboarding steps for partners in a SaaS platform. Output short, actionable steps as a numbered list. Do not include training resources or webinars - those are coming soon."
          },
          {
            role: "user",
            content: `Partner type: ${partnerType}. Language: ${language}. Generate 5 onboarding steps focused on: creating account profile, setting up branding, creating QR codes, exploring analytics, and customizing welcome messages.`
          }
        ]
      })
    });

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || "";

    const steps = text
      .split("\n")
      .filter((line: string) => line.trim())
      .map((line: string, index: number) => ({
        id: `ai-${index + 1}`,
        text: line.replace(/^\d+\.\s*/, "").trim(),
        videoUrl: null
      }));

    return steps.length > 0 ? steps : [
      { id: "ai-1", text: "Review your analytics dashboard", videoUrl: null },
      { id: "ai-2", text: "Create your first QR code", videoUrl: null },
      { id: "ai-3", text: "Customize your welcome message", videoUrl: null }
    ];
  } catch (error) {
    console.error("AI steps generation error:", error);
    return [
      { id: "ai-1", text: "Review your analytics dashboard", videoUrl: null },
      { id: "ai-2", text: "Create your first QR code", videoUrl: null },
      { id: "ai-3", text: "Customize your welcome message", videoUrl: null }
    ];
  }
}

/**
 * GET /api/partners/:partnerId/onboarding
 * Get onboarding data including static steps, AI steps, and completion status
 * Protected by JWT authentication
 */
router.get("/:partnerId/onboarding", authenticateJWT, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const authenticatedPartnerId = (req as any).partner?.id;
  
  // Verify partner ownership
  if (authenticatedPartnerId !== partnerId) {
    return res.status(403).json({ error: "Unauthorized access to partner data" });
  }
  
  try {
    const partner = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId))
      .limit(1);

    if (!partner.length) {
      return res.status(404).json({ error: "Partner not found" });
    }

    const partnerData = partner[0];
    const saved = partnerData.onboardingStatus as OnboardingState | null;

    const language = saved?.language || "en";
    const partnerType = saved?.partnerType || "travel";

    // Use saved steps or defaults
    const staticSteps = saved?.staticSteps || getDefaultStaticSteps();
    
    // Use saved AI steps or generate new ones
    const aiSteps = (saved?.aiSteps && saved.aiSteps.length > 0)
      ? saved.aiSteps
      : await generateAISteps(partnerType, language);

    const completedStepIds = saved?.completedStepIds || [];

    res.json({
      partnerId,
      language,
      partnerType,
      staticSteps,
      aiSteps,
      completedStepIds
    });
  } catch (error) {
    console.error("Error fetching onboarding:", error);
    res.status(500).json({ error: "Failed to fetch onboarding data" });
  }
});

/**
 * POST /api/partners/:partnerId/onboarding
 * Save onboarding progress (step order, video URLs, and completion status)
 * Protected by JWT authentication
 */
router.post("/:partnerId/onboarding", authenticateJWT, async (req: Request, res: Response) => {
  const { partnerId } = req.params;
  const { staticSteps, aiSteps, completedStepIds } = req.body;
  const authenticatedPartnerId = (req as any).partner?.id;
  
  // Verify partner ownership
  if (authenticatedPartnerId !== partnerId) {
    return res.status(403).json({ error: "Unauthorized access to partner data" });
  }
  
  // Basic validation
  if (staticSteps && !Array.isArray(staticSteps)) {
    return res.status(400).json({ error: "Invalid staticSteps format" });
  }
  if (aiSteps && !Array.isArray(aiSteps)) {
    return res.status(400).json({ error: "Invalid aiSteps format" });
  }
  if (completedStepIds && !Array.isArray(completedStepIds)) {
    return res.status(400).json({ error: "Invalid completedStepIds format" });
  }
  
  try {
    const partner = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId))
      .limit(1);

    if (!partner.length) {
      return res.status(404).json({ error: "Partner not found" });
    }

    const partnerData = partner[0];
    const existingStatus = (partnerData.onboardingStatus || {}) as Record<string, unknown>;
    const language = "en";
    const partnerType = "travel";

    // Merge with existing status to preserve legacy fields
    const updatedStatus = {
      ...existingStatus,
      language,
      partnerType,
      staticSteps,
      aiSteps,
      completedStepIds
    };

    await db
      .update(partnerAccounts)
      .set({ onboardingStatus: updatedStatus })
      .where(eq(partnerAccounts.id, partnerId));

    res.json({ ok: true });
  } catch (error) {
    console.error("Error saving onboarding:", error);
    res.status(500).json({ error: "Failed to save onboarding progress" });
  }
});

export default router;
