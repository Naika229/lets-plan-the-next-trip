/**
 * Marketplace Routes
 * 
 * Endpoints for browsing, previewing, and installing marketplace items.
 * 
 * Endpoints:
 * - GET /api/marketplace - List all marketplace items with filtering
 * - GET /api/marketplace/:itemId - Get single item details
 * - POST /api/marketplace/install - Install an item for a partner
 * - GET /api/marketplace/installed/:partnerId - Get partner's installed items
 * 
 * =============================================================================
 * FUTURE PAYMENT INTEGRATION
 * =============================================================================
 * 
 * For premium items, integrate with Stripe for payment processing:
 * 
 * 1. Install Stripe SDK:
 *    npm install stripe
 * 
 * 2. Set environment variables:
 *    STRIPE_SECRET_KEY=sk_live_xxx
 *    STRIPE_PUBLISHABLE_KEY=pk_live_xxx
 *    STRIPE_WEBHOOK_SECRET=whsec_xxx
 * 
 * 3. Create Checkout Session for premium items:
 *    ```typescript
 *    import Stripe from 'stripe';
 *    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
 *    
 *    router.post('/checkout', async (req, res) => {
 *      const { itemId, partnerId } = req.body;
 *      const item = marketplace.items.find(i => i.id === itemId);
 *      
 *      const session = await stripe.checkout.sessions.create({
 *        payment_method_types: ['card'],
 *        line_items: [{
 *          price_data: {
 *            currency: 'usd',
 *            product_data: {
 *              name: item.title,
 *              description: item.description,
 *              images: [item.previewImage],
 *            },
 *            unit_amount: item.price * 100, // cents
 *          },
 *          quantity: 1,
 *        }],
 *        mode: 'payment',
 *        success_url: `${process.env.APP_URL}/dashboard/marketplace?success=true&item=${itemId}`,
 *        cancel_url: `${process.env.APP_URL}/dashboard/marketplace?canceled=true`,
 *        metadata: { itemId, partnerId },
 *      });
 *      
 *      res.json({ sessionId: session.id, url: session.url });
 *    });
 *    ```
 * 
 * 4. Handle Webhook for successful payments:
 *    ```typescript
 *    router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
 *      const sig = req.headers['stripe-signature'];
 *      const event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
 *      
 *      if (event.type === 'checkout.session.completed') {
 *        const session = event.data.object;
 *        const { itemId, partnerId } = session.metadata;
 *        
 *        // Install the item for the partner
 *        await installItemForPartner(partnerId, itemId);
 *        
 *        // Record the purchase
 *        await recordPurchase(partnerId, itemId, session.amount_total);
 *      }
 *      
 *      res.json({ received: true });
 *    });
 *    ```
 * 
 * 5. Alternative: Use Replit's Stripe Integration
 *    - Search for "stripe" in integrations
 *    - Automatically handles API key management
 *    - See: search_integrations("stripe")
 * 
 * =============================================================================
 */

import { Router, Request, Response } from "express";
import fs from "fs";
import path from "path";
import { z } from "zod";

const router = Router();

// Load marketplace data
function loadMarketplace() {
  const filePath = path.join(process.cwd(), "data", "marketplace.json");
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, "utf-8"));
  }
  return { items: [], categories: [], priceTiers: [] };
}

// In-memory storage for installed items (would be in database in production)
const installedItems: Map<string, Set<string>> = new Map();

// Installation schemas
const installSchema = z.object({
  itemId: z.string().min(1),
  partnerId: z.string().min(1),
});

/**
 * GET /api/marketplace
 * List all marketplace items with optional filtering
 * 
 * Query params:
 * - type: Filter by item type (template, theme, media, category_pack, addon)
 * - priceTier: Filter by price tier (free, premium)
 * - category: Filter by category
 * - search: Search in title and description
 * - featured: Only show featured items (true/false)
 */
router.get("/", (req: Request, res: Response) => {
  try {
    const marketplace = loadMarketplace();
    let items = [...marketplace.items];
    
    const { type, priceTier, category, search, featured } = req.query;
    
    // Filter by type
    if (type && type !== "all") {
      items = items.filter((item: any) => item.type === type);
    }
    
    // Filter by price tier
    if (priceTier && priceTier !== "all") {
      items = items.filter((item: any) => item.priceTier === priceTier);
    }
    
    // Filter by category
    if (category) {
      items = items.filter((item: any) => item.category === category);
    }
    
    // Filter by featured
    if (featured === "true") {
      items = items.filter((item: any) => item.featured === true);
    }
    
    // Search in title and description
    if (search && typeof search === "string") {
      const searchLower = search.toLowerCase();
      items = items.filter((item: any) => 
        item.title.toLowerCase().includes(searchLower) ||
        item.description.toLowerCase().includes(searchLower)
      );
    }
    
    res.json({
      success: true,
      items,
      filters: {
        types: marketplace.categories,
        priceTiers: marketplace.priceTiers,
      },
      total: items.length,
    });
  } catch (error) {
    console.error("Marketplace list error:", error);
    res.status(500).json({ error: "Failed to load marketplace" });
  }
});

/**
 * GET /api/marketplace/:itemId
 * Get detailed information about a single marketplace item
 */
router.get("/:itemId", (req: Request, res: Response) => {
  try {
    const { itemId } = req.params;
    const marketplace = loadMarketplace();
    
    const item = marketplace.items.find((i: any) => i.id === itemId);
    
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }
    
    res.json({
      success: true,
      item,
    });
  } catch (error) {
    console.error("Marketplace item error:", error);
    res.status(500).json({ error: "Failed to load item" });
  }
});

/**
 * POST /api/marketplace/install
 * Install a marketplace item for a partner
 * 
 * For free items: Installs immediately
 * For premium items: Would redirect to payment flow
 * 
 * PAYMENT INTEGRATION POINT:
 * Check if item.priceTier === 'premium' and item.price > 0
 * If so, redirect to Stripe checkout instead of direct installation
 */
router.post("/install", async (req: Request, res: Response) => {
  try {
    const parseResult = installSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const { itemId, partnerId } = parseResult.data;
    const marketplace = loadMarketplace();
    
    const item = marketplace.items.find((i: any) => i.id === itemId);
    
    if (!item) {
      return res.status(404).json({ error: "Item not found" });
    }
    
    // =========================================================================
    // PAYMENT CHECK - FUTURE STRIPE INTEGRATION
    // =========================================================================
    // For premium items, redirect to payment flow:
    //
    // if (item.priceTier === 'premium' && item.price > 0) {
    //   // Check if already purchased
    //   const purchased = await checkPurchase(partnerId, itemId);
    //   if (!purchased) {
    //     // Create Stripe checkout session
    //     const session = await stripe.checkout.sessions.create({...});
    //     return res.json({
    //       success: false,
    //       requiresPayment: true,
    //       checkoutUrl: session.url,
    //       price: item.price,
    //     });
    //   }
    // }
    // =========================================================================
    
    // Check if already installed
    if (!installedItems.has(partnerId)) {
      installedItems.set(partnerId, new Set());
    }
    
    const partnerInstalls = installedItems.get(partnerId)!;
    
    if (partnerInstalls.has(itemId)) {
      return res.status(400).json({ 
        error: "Item already installed",
        alreadyInstalled: true,
      });
    }
    
    // Install the item based on type
    const installResult = await installItem(partnerId, item);
    
    // Track installation
    partnerInstalls.add(itemId);
    
    res.json({
      success: true,
      message: `${item.title} installed successfully`,
      type: item.type,
      installResult,
    });
  } catch (error) {
    console.error("Marketplace install error:", error);
    res.status(500).json({ error: "Failed to install item" });
  }
});

/**
 * Install an item for a partner based on item type
 * 
 * @param partnerId - The partner ID
 * @param item - The marketplace item to install
 */
async function installItem(partnerId: string, item: any): Promise<any> {
  const result: any = {
    type: item.type,
    itemId: item.id,
    installedAt: new Date().toISOString(),
  };
  
  switch (item.type) {
    case "template":
      // Add template to partner's available templates
      result.action = "template_added";
      result.templateData = {
        layoutType: item.content.layoutType,
        sections: item.content.sections,
        colorScheme: item.content.colorScheme,
        fontPairing: item.content.fontPairing,
      };
      // FUTURE: Save to partner's templates in database
      // await db.insert(partnerTemplates).values({
      //   partnerId,
      //   templateId: item.id,
      //   config: item.content,
      // });
      break;
      
    case "theme":
      // Add theme to partner's branding options
      result.action = "theme_added";
      result.themeData = {
        colors: item.content.colors,
        gradients: item.content.gradients,
        darkMode: item.content.darkMode || false,
      };
      // FUTURE: Save to partner's themes in database
      // await db.insert(partnerThemes).values({
      //   partnerId,
      //   themeId: item.id,
      //   colors: item.content.colors,
      // });
      break;
      
    case "media":
      // Add media pack to partner's media library
      result.action = "media_added";
      result.mediaData = {
        imageCount: item.content.imageCount,
        images: item.content.images,
        license: item.content.license,
      };
      // FUTURE: Copy images to partner's media storage
      // for (const image of item.content.images) {
      //   await copyToPartnerMedia(partnerId, image);
      // }
      break;
      
    case "category_pack":
      // Add categories to partner's category list
      result.action = "categories_added";
      result.categoriesData = {
        categories: item.content.categories,
        count: item.content.categories.length,
      };
      // FUTURE: Insert categories into partner's categories
      // for (const cat of item.content.categories) {
      //   await db.insert(partnerCategories).values({
      //     partnerId,
      //     name: cat.name,
      //     icon: cat.icon,
      //     descriptionEn: cat.description_en,
      //     descriptionEs: cat.description_es,
      //   });
      // }
      break;
      
    case "addon":
      // Upgrade partner's plan with add-on features
      result.action = "addon_activated";
      result.addonData = {
        features: item.content.features,
        planUpgrade: item.content.planUpgrade,
      };
      // FUTURE: Update partner's plan/features
      // await db.update(partnerAccounts)
      //   .set({
      //     addons: sql`array_append(addons, ${item.content.planUpgrade})`,
      //     features: sql`features || ${JSON.stringify(item.content.features)}`,
      //   })
      //   .where(eq(partnerAccounts.id, partnerId));
      break;
      
    default:
      result.action = "unknown_type";
  }
  
  return result;
}

/**
 * GET /api/marketplace/installed/:partnerId
 * Get list of items installed by a partner
 */
router.get("/installed/:partnerId", (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    const marketplace = loadMarketplace();
    
    const partnerInstalls = installedItems.get(partnerId) || new Set();
    const installedIds = Array.from(partnerInstalls);
    
    const items = marketplace.items.filter((item: any) => 
      installedIds.includes(item.id)
    );
    
    res.json({
      success: true,
      items,
      count: items.length,
    });
  } catch (error) {
    console.error("Installed items error:", error);
    res.status(500).json({ error: "Failed to load installed items" });
  }
});

/**
 * POST /api/marketplace/uninstall
 * Uninstall a marketplace item from a partner
 */
router.post("/uninstall", async (req: Request, res: Response) => {
  try {
    const parseResult = installSchema.safeParse(req.body);
    if (!parseResult.success) {
      return res.status(400).json({
        error: "Validation failed",
        details: parseResult.error.flatten(),
      });
    }
    
    const { itemId, partnerId } = parseResult.data;
    
    const partnerInstalls = installedItems.get(partnerId);
    
    if (!partnerInstalls || !partnerInstalls.has(itemId)) {
      return res.status(400).json({ error: "Item not installed" });
    }
    
    partnerInstalls.delete(itemId);
    
    res.json({
      success: true,
      message: "Item uninstalled successfully",
    });
  } catch (error) {
    console.error("Marketplace uninstall error:", error);
    res.status(500).json({ error: "Failed to uninstall item" });
  }
});

/**
 * POST /api/marketplace/checkout
 * Create a Stripe checkout session for premium items
 * 
 * PLACEHOLDER - Implement with Stripe integration
 */
router.post("/checkout", async (req: Request, res: Response) => {
  // =========================================================================
  // STRIPE CHECKOUT INTEGRATION
  // =========================================================================
  // This endpoint creates a Stripe checkout session for premium items.
  // 
  // Implementation steps:
  // 1. npm install stripe
  // 2. Set STRIPE_SECRET_KEY in environment
  // 3. Uncomment and configure the following code:
  //
  // const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  //
  // const { itemId, partnerId } = req.body;
  // const item = marketplace.items.find(i => i.id === itemId);
  //
  // const session = await stripe.checkout.sessions.create({
  //   payment_method_types: ['card'],
  //   line_items: [{
  //     price_data: {
  //       currency: 'usd',
  //       product_data: { name: item.title },
  //       unit_amount: item.price * 100,
  //     },
  //     quantity: 1,
  //   }],
  //   mode: 'payment',
  //   success_url: `${APP_URL}/dashboard/marketplace?success=true`,
  //   cancel_url: `${APP_URL}/dashboard/marketplace?canceled=true`,
  //   metadata: { itemId, partnerId },
  // });
  //
  // res.json({ sessionId: session.id, url: session.url });
  // =========================================================================
  
  res.json({
    success: false,
    message: "Payment integration not yet configured. Contact support to enable premium items.",
    hint: "Integrate Stripe to enable paid marketplace items",
  });
});

export default router;
