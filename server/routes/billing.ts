/**
 * Billing Routes
 * 
 * Handles subscription management, plan upgrades, and payment processing.
 * 
 * STRIPE INTEGRATION NOTES:
 * ========================
 * This file contains placeholder logic for Stripe integration.
 * To enable real payments, you need to:
 * 
 * 1. Set up Stripe account and get API keys
 * 2. Install Stripe SDK: npm install stripe
 * 3. Configure environment variables:
 *    - STRIPE_SECRET_KEY: Your Stripe secret key
 *    - STRIPE_PUBLISHABLE_KEY: Your Stripe publishable key
 *    - STRIPE_WEBHOOK_SECRET: Webhook signing secret
 * 
 * 4. Replace placeholder functions with real Stripe calls:
 *    - createCheckoutSession: Use stripe.checkout.sessions.create()
 *    - handleWebhook: Verify and process Stripe webhook events
 *    - updateSubscription: Use stripe.subscriptions.update()
 * 
 * 5. Create Stripe Products and Prices in your Stripe Dashboard
 *    matching the plan IDs in data/plans.json
 * 
 * See: https://stripe.com/docs/billing/subscriptions/overview
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import { partnerAccounts } from "@shared/schema";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";

const router = Router();

// Load plans from JSON file
function getPlans() {
  const plansPath = path.join(process.cwd(), "data", "plans.json");
  const plansData = fs.readFileSync(plansPath, "utf-8");
  return JSON.parse(plansData);
}

// =============================================================================
// GET /api/billing/plans
// Returns all available subscription plans
// =============================================================================
router.get("/plans", async (req: Request, res: Response) => {
  try {
    const plansData = getPlans();
    res.json({
      success: true,
      plans: plansData.plans,
      trialDays: plansData.trialDays,
      defaultPlan: plansData.defaultPlan,
    });
  } catch (error) {
    console.error("Error fetching plans:", error);
    res.status(500).json({ error: "Failed to fetch plans" });
  }
});

// =============================================================================
// GET /api/billing/subscription-status/:partnerId
// Returns the subscription status for a specific partner
// =============================================================================
router.get("/subscription-status/:partnerId", async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    
    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }

    const plansData = getPlans();
    const currentPlan = plansData.plans.find((p: any) => p.id === partner.plan) || plansData.plans[0];
    
    // Calculate usage (placeholder - in real app, query actual usage)
    // FUTURE: Query actual category count, QR code count, team member count
    const usage = {
      categories: 2,
      qrCodes: 3,
      teamMembers: 1,
    };

    // Calculate days remaining in trial or subscription
    let daysRemaining = null;
    let nextBillingDate = null;
    
    if (partner.subscriptionStatus === "trial" && partner.trialEndsAt) {
      const now = new Date();
      const trialEnd = new Date(partner.trialEndsAt);
      daysRemaining = Math.max(0, Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    } else if (partner.subscriptionEndDate) {
      nextBillingDate = partner.subscriptionEndDate;
    }

    res.json({
      success: true,
      subscription: {
        partnerId: partner.id,
        plan: partner.plan,
        planDetails: currentPlan,
        status: partner.subscriptionStatus,
        subscriptionStartDate: partner.subscriptionStartDate,
        subscriptionEndDate: partner.subscriptionEndDate,
        trialEndsAt: partner.trialEndsAt,
        daysRemaining,
        nextBillingDate,
        usage,
        limits: currentPlan.limits,
        billingHistory: partner.billingHistory || [],
      },
    });
  } catch (error) {
    console.error("Error fetching subscription status:", error);
    res.status(500).json({ error: "Failed to fetch subscription status" });
  }
});

// =============================================================================
// POST /api/billing/create-checkout-session
// Creates a Stripe checkout session for subscription
// =============================================================================
router.post("/create-checkout-session", async (req: Request, res: Response) => {
  try {
    const { partnerId, planId, billingPeriod = "monthly" } = req.body;
    
    if (!partnerId || !planId) {
      return res.status(400).json({ error: "Partner ID and Plan ID are required" });
    }

    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }

    const plansData = getPlans();
    const plan = plansData.plans.find((p: any) => p.id === planId);
    
    if (!plan) {
      return res.status(400).json({ error: "Invalid plan ID" });
    }

    /*
     * STRIPE INTEGRATION PLACEHOLDER
     * ==============================
     * Replace this section with real Stripe checkout session creation:
     * 
     * const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
     * 
     * const session = await stripe.checkout.sessions.create({
     *   customer_email: partner.email,
     *   line_items: [{
     *     price: plan.stripePriceId, // Add to plans.json
     *     quantity: 1,
     *   }],
     *   mode: 'subscription',
     *   success_url: `${process.env.APP_URL}/dashboard/billing?success=true`,
     *   cancel_url: `${process.env.APP_URL}/dashboard/billing?canceled=true`,
     *   metadata: {
     *     partnerId: partnerId,
     *     planId: planId,
     *   },
     * });
     * 
     * return res.json({ success: true, url: session.url });
     */

    // Placeholder response - simulate checkout URL
    const mockCheckoutUrl = `/dashboard/billing.html?mock_checkout=true&plan=${planId}&partner=${partnerId}`;
    
    res.json({
      success: true,
      message: "Checkout session created (placeholder)",
      url: mockCheckoutUrl,
      // In production, this would be the Stripe checkout URL
      note: "This is a placeholder. Integrate Stripe for real payment processing.",
    });
  } catch (error) {
    console.error("Error creating checkout session:", error);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

// =============================================================================
// POST /api/billing/webhook
// Handles Stripe webhook events
// =============================================================================
router.post("/webhook", async (req: Request, res: Response) => {
  /*
   * STRIPE WEBHOOK INTEGRATION PLACEHOLDER
   * ======================================
   * Replace this section with real Stripe webhook handling:
   * 
   * const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
   * const sig = req.headers['stripe-signature'];
   * 
   * let event;
   * try {
   *   event = stripe.webhooks.constructEvent(
   *     req.rawBody,
   *     sig,
   *     process.env.STRIPE_WEBHOOK_SECRET
   *   );
   * } catch (err) {
   *   return res.status(400).send(`Webhook Error: ${err.message}`);
   * }
   * 
   * switch (event.type) {
   *   case 'checkout.session.completed':
   *     // Handle successful checkout
   *     break;
   *   case 'invoice.paid':
   *     // Handle successful payment
   *     break;
   *   case 'invoice.payment_failed':
   *     // Handle failed payment
   *     break;
   *   case 'customer.subscription.updated':
   *     // Handle subscription changes
   *     break;
   *   case 'customer.subscription.deleted':
   *     // Handle cancellation
   *     break;
   * }
   */

  try {
    const { event, data } = req.body;
    
    console.log("Webhook received (placeholder):", event);
    
    // Placeholder - log webhook event
    res.json({
      success: true,
      message: "Webhook received (placeholder)",
      event,
      note: "Integrate Stripe webhooks for real event processing.",
    });
  } catch (error) {
    console.error("Error processing webhook:", error);
    res.status(500).json({ error: "Failed to process webhook" });
  }
});

// =============================================================================
// POST /api/billing/update-plan
// Updates a partner's subscription plan
// =============================================================================
router.post("/update-plan", async (req: Request, res: Response) => {
  try {
    const { partnerId, newPlanId } = req.body;
    
    if (!partnerId || !newPlanId) {
      return res.status(400).json({ error: "Partner ID and new Plan ID are required" });
    }

    // Validate partnerId format to prevent injection
    if (typeof partnerId !== "string" || partnerId.length > 100) {
      return res.status(400).json({ error: "Invalid partner ID format" });
    }

    const plansData = getPlans();
    const validPlanIds = plansData.plans.map((p: any) => p.id);
    
    // Validate plan ID against available plans
    if (!validPlanIds.includes(newPlanId)) {
      return res.status(400).json({ 
        error: "Invalid plan ID", 
        validPlans: validPlanIds 
      });
    }

    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }

    const newPlan = plansData.plans.find((p: any) => p.id === newPlanId);

    /*
     * STRIPE PLAN UPDATE PLACEHOLDER
     * ==============================
     * Replace this section with real Stripe subscription update:
     * 
     * const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
     * 
     * if (partner.stripeSubscriptionId) {
     *   await stripe.subscriptions.update(partner.stripeSubscriptionId, {
     *     items: [{
     *       id: subscriptionItemId, // Get from existing subscription
     *       price: newPlan.stripePriceId,
     *     }],
     *     proration_behavior: 'create_prorations',
     *   });
     * }
     */

    // Update the partner's plan in database
    const now = new Date();
    const billingHistoryEntry = {
      date: now.toISOString(),
      type: "plan_change",
      fromPlan: partner.plan,
      toPlan: newPlanId,
      amount: newPlan.priceMonthly,
      currency: newPlan.currency,
      status: "completed",
    };

    const currentHistory = Array.isArray(partner.billingHistory) ? partner.billingHistory : [];
    
    await db
      .update(partnerAccounts)
      .set({
        plan: newPlanId,
        subscriptionStatus: "active",
        subscriptionStartDate: now,
        subscriptionEndDate: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days
        billingHistory: [...currentHistory, billingHistoryEntry],
      })
      .where(eq(partnerAccounts.id, partnerId));

    res.json({
      success: true,
      message: `Plan updated to ${newPlan.name}`,
      plan: newPlan,
      note: "This is a placeholder. Integrate Stripe for real subscription management.",
    });
  } catch (error) {
    console.error("Error updating plan:", error);
    res.status(500).json({ error: "Failed to update plan" });
  }
});

// =============================================================================
// POST /api/billing/cancel-subscription
// Cancels a partner's subscription
// =============================================================================
router.post("/cancel-subscription", async (req: Request, res: Response) => {
  try {
    const { partnerId, immediate = false } = req.body;
    
    if (!partnerId) {
      return res.status(400).json({ error: "Partner ID is required" });
    }

    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));
    
    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }

    /*
     * STRIPE CANCELLATION PLACEHOLDER
     * ================================
     * Replace with real Stripe cancellation:
     * 
     * const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
     * 
     * if (partner.stripeSubscriptionId) {
     *   if (immediate) {
     *     await stripe.subscriptions.del(partner.stripeSubscriptionId);
     *   } else {
     *     await stripe.subscriptions.update(partner.stripeSubscriptionId, {
     *       cancel_at_period_end: true,
     *     });
     *   }
     * }
     */

    const now = new Date();
    const billingHistoryEntry = {
      date: now.toISOString(),
      type: "cancellation",
      plan: partner.plan,
      status: immediate ? "canceled_immediately" : "pending_cancellation",
    };

    const currentHistory = Array.isArray(partner.billingHistory) ? partner.billingHistory : [];

    await db
      .update(partnerAccounts)
      .set({
        subscriptionStatus: immediate ? "canceled" : "active", // Active until period end
        billingHistory: [...currentHistory, billingHistoryEntry],
      })
      .where(eq(partnerAccounts.id, partnerId));

    res.json({
      success: true,
      message: immediate 
        ? "Subscription canceled immediately" 
        : "Subscription will cancel at end of billing period",
      note: "This is a placeholder. Integrate Stripe for real cancellation handling.",
    });
  } catch (error) {
    console.error("Error canceling subscription:", error);
    res.status(500).json({ error: "Failed to cancel subscription" });
  }
});

// =============================================================================
// GET /api/billing/trial-status/:partnerId
// Returns trial status for a partner
// =============================================================================
router.get("/trial-status/:partnerId", async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;

    const [partner] = await db
      .select()
      .from(partnerAccounts)
      .where(eq(partnerAccounts.id, partnerId));

    if (!partner) {
      return res.status(404).json({ error: "Partner not found" });
    }

    // If subscription is active (paid), trial doesn't matter
    if (partner.subscriptionStatus === "active") {
      return res.json({
        success: true,
        trial: {
          isActive: false,
          isExpired: false,
          daysRemaining: 0,
          trialEndsAt: null,
          requiresUpgrade: false,
          subscriptionStatus: "active",
          message: "Active subscription",
        },
      });
    }

    const now = new Date();
    let trialEndsAt = partner.trialEndsAt ? new Date(partner.trialEndsAt) : null;

    // If no trial end date, calculate from creation date (14 days)
    if (!trialEndsAt && partner.createdAt) {
      trialEndsAt = new Date(partner.createdAt);
      trialEndsAt.setDate(trialEndsAt.getDate() + 14);
    }

    if (!trialEndsAt) {
      return res.json({
        success: true,
        trial: {
          isActive: false,
          isExpired: true,
          daysRemaining: 0,
          trialEndsAt: null,
          requiresUpgrade: true,
          subscriptionStatus: partner.subscriptionStatus,
          message: "Trial expired - upgrade to continue",
        },
      });
    }

    const daysRemaining = Math.max(0, Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const isExpired = now >= trialEndsAt;
    const trialActive = partner.trialActive !== false && !isExpired;

    // Auto-expire trial if needed
    if (isExpired && partner.trialActive !== false) {
      await db
        .update(partnerAccounts)
        .set({
          trialActive: false,
          subscriptionStatus: "expired",
        })
        .where(eq(partnerAccounts.id, partnerId));

      /*
       * FUTURE: Trigger trial expiration email/SMS here
       * 
       * await sendTrialExpiredNotification(partner.email, {
       *   partnerName: partner.name,
       *   upgradeUrl: 'https://planthenexttrip.com/dashboard/billing'
       * });
       */
    }

    res.json({
      success: true,
      trial: {
        isActive: trialActive,
        isExpired,
        daysRemaining,
        trialEndsAt: trialEndsAt.toISOString(),
        trialStartDate: partner.trialStartDate || partner.createdAt,
        requiresUpgrade: isExpired && partner.subscriptionStatus !== "active",
        subscriptionStatus: partner.subscriptionStatus,
        currentPlan: partner.plan || "starter",
        message: isExpired
          ? "Trial expired - upgrade to continue using premium features"
          : `${daysRemaining} days remaining in trial`,
      },
    });
  } catch (error) {
    console.error("Error fetching trial status:", error);
    res.status(500).json({ error: "Failed to fetch trial status" });
  }
});

// =============================================================================
// GET /api/billing/trial-metrics
// Returns trial metrics for admin dashboard
// =============================================================================
router.get("/trial-metrics", async (req: Request, res: Response) => {
  try {
    const partners = await db.select().from(partnerAccounts);
    const now = new Date();

    let inTrial = 0;
    let expiredTrials = 0;
    let conversions = 0;

    for (const partner of partners) {
      const status = partner.subscriptionStatus || "trial";
      const trialActive = partner.trialActive !== false;

      // Check if trial is expired
      let trialEndsAt = partner.trialEndsAt ? new Date(partner.trialEndsAt) : null;
      if (!trialEndsAt && partner.createdAt) {
        trialEndsAt = new Date(partner.createdAt);
        trialEndsAt.setDate(trialEndsAt.getDate() + 14);
      }

      const isExpired = trialEndsAt ? now >= trialEndsAt : true;

      if (status === "active" && partner.trialConvertedAt) {
        conversions++;
      } else if (status === "trial" && trialActive && !isExpired) {
        inTrial++;
      } else if (isExpired && status !== "active") {
        expiredTrials++;
      }
    }

    const totalTrialEligible = inTrial + expiredTrials + conversions;
    const conversionRate = totalTrialEligible > 0
      ? Math.round((conversions / totalTrialEligible) * 100 * 100) / 100
      : 0;

    res.json({
      success: true,
      metrics: {
        inTrial,
        expiredTrials,
        conversions,
        conversionRate,
        totalPartners: partners.length,
      },
    });
  } catch (error) {
    console.error("Error fetching trial metrics:", error);
    res.status(500).json({ error: "Failed to fetch trial metrics" });
  }
});

// =============================================================================
// GET /api/billing/revenue-metrics
// Returns revenue metrics for admin dashboard
// =============================================================================
router.get("/revenue-metrics", async (req: Request, res: Response) => {
  try {
    const plansData = getPlans();
    
    // Get all partners with their plans
    const partners = await db.select().from(partnerAccounts);
    
    // Calculate revenue metrics
    let mrr = 0;
    const revenueByTier: Record<string, { count: number; mrr: number }> = {};
    let activeSubscriptions = 0;
    let trialCount = 0;
    let canceledCount = 0;

    for (const plan of plansData.plans) {
      revenueByTier[plan.id] = { count: 0, mrr: 0 };
    }

    for (const partner of partners) {
      // Defensive: handle partners without billing columns (pre-migration)
      const partnerPlan = partner.plan || "starter";
      const partnerStatus = partner.subscriptionStatus || "trial";
      
      const plan = plansData.plans.find((p: any) => p.id === partnerPlan);
      if (!plan) continue;

      if (partnerStatus === "active") {
        activeSubscriptions++;
        mrr += plan.priceMonthly;
        revenueByTier[plan.id].count++;
        revenueByTier[plan.id].mrr += plan.priceMonthly;
      } else if (partnerStatus === "trial") {
        trialCount++;
      } else if (partnerStatus === "canceled") {
        canceledCount++;
      }
    }

    const arr = mrr * 12;
    
    // Calculate average lifetime value (placeholder formula)
    // FUTURE: Calculate based on actual customer lifetime data
    const avgLifetimeMonths = 18; // Placeholder assumption
    const ltv = mrr / Math.max(activeSubscriptions, 1) * avgLifetimeMonths;

    // Churn rate (placeholder)
    // FUTURE: Calculate based on actual cancellation data over time
    const churnRate = partners.length > 0 
      ? (canceledCount / partners.length) * 100 
      : 0;

    res.json({
      success: true,
      metrics: {
        mrr,
        arr,
        activeSubscriptions,
        trialCount,
        canceledCount,
        totalPartners: partners.length,
        ltv: Math.round(ltv * 100) / 100,
        churnRate: Math.round(churnRate * 100) / 100,
        revenueByTier,
        isSimulated: true,
      },
      note: "Revenue metrics are estimates based on subscription data. For accurate financials, integrate Stripe Dashboard API.",
    });
  } catch (error) {
    console.error("Error fetching revenue metrics:", error);
    res.status(500).json({ error: "Failed to fetch revenue metrics" });
  }
});

export default router;
