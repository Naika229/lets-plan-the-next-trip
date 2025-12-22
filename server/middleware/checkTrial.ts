/**
 * Trial Middleware
 * 
 * Checks if a partner's trial is active and manages trial expiration.
 * This middleware can be used to protect premium features.
 * 
 * AUTOMATED REMINDER INTEGRATION NOTES:
 * =====================================
 * To add automated trial reminder emails/SMS, integrate with:
 * 
 * 1. EMAIL REMINDERS (SendGrid/Mailgun/Resend):
 *    - Set up a cron job (node-cron or external service like Railway/Render cron)
 *    - Query partners where trial expires in 3 days, 1 day, or today
 *    - Send reminder emails using your email provider:
 *    
 *    Example with SendGrid:
 *    ```
 *    const sgMail = require('@sendgrid/mail');
 *    sgMail.setApiKey(process.env.SENDGRID_API_KEY);
 *    
 *    await sgMail.send({
 *      to: partner.email,
 *      from: 'noreply@planthenexttrip.com',
 *      subject: 'Your trial expires in 3 days',
 *      templateId: 'd-xxxxx', // SendGrid dynamic template
 *      dynamicTemplateData: { daysRemaining, upgradeUrl }
 *    });
 *    ```
 * 
 * 2. SMS REMINDERS (Twilio):
 *    - Similar cron setup for SMS notifications
 *    - Requires phone number field in partner schema
 *    
 *    Example with Twilio:
 *    ```
 *    const twilio = require('twilio');
 *    const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH);
 *    
 *    await client.messages.create({
 *      body: `Your PlanTheNextTrip trial expires in ${daysRemaining} days. Upgrade now!`,
 *      from: process.env.TWILIO_PHONE,
 *      to: partner.phone
 *    });
 *    ```
 * 
 * 3. CRON JOB SETUP:
 *    Create a file like server/jobs/trialReminders.ts:
 *    ```
 *    import cron from 'node-cron';
 *    
 *    // Run every day at 9 AM
 *    cron.schedule('0 9 * * *', async () => {
 *      // Query partners with trials expiring soon
 *      // Send appropriate reminders
 *    });
 *    ```
 */

import { Request, Response, NextFunction } from "express";
import { db } from "../db";
import { partnerAccounts } from "@shared/schema";
import { eq } from "drizzle-orm";

interface TrialCheckResult {
  isActive: boolean;
  isExpired: boolean;
  daysRemaining: number;
  trialEndsAt: Date | null;
  requiresUpgrade: boolean;
  message: string;
}

/**
 * Check trial status for a partner
 */
export async function checkTrialStatus(partnerId: string): Promise<TrialCheckResult> {
  const [partner] = await db
    .select()
    .from(partnerAccounts)
    .where(eq(partnerAccounts.id, partnerId));

  if (!partner) {
    return {
      isActive: false,
      isExpired: true,
      daysRemaining: 0,
      trialEndsAt: null,
      requiresUpgrade: true,
      message: "Partner not found",
    };
  }

  // If subscription is active (paid), trial doesn't matter
  if (partner.subscriptionStatus === "active") {
    return {
      isActive: false,
      isExpired: false,
      daysRemaining: 0,
      trialEndsAt: null,
      requiresUpgrade: false,
      message: "Active subscription",
    };
  }

  const now = new Date();
  const trialEndsAt = partner.trialEndsAt ? new Date(partner.trialEndsAt) : null;
  
  // If no trial end date set, default to 14 days from creation
  let effectiveTrialEnd = trialEndsAt;
  if (!effectiveTrialEnd && partner.createdAt) {
    effectiveTrialEnd = new Date(partner.createdAt);
    effectiveTrialEnd.setDate(effectiveTrialEnd.getDate() + 14);
  }

  if (!effectiveTrialEnd) {
    // No trial info available, assume expired
    return {
      isActive: false,
      isExpired: true,
      daysRemaining: 0,
      trialEndsAt: null,
      requiresUpgrade: true,
      message: "Trial expired - upgrade to continue",
    };
  }

  const daysRemaining = Math.max(0, Math.ceil((effectiveTrialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
  const isExpired = now >= effectiveTrialEnd;
  const trialActive = partner.trialActive !== false && !isExpired;

  // Auto-expire trial if needed
  if (isExpired && partner.trialActive !== false) {
    await db
      .update(partnerAccounts)
      .set({ 
        trialActive: false,
        subscriptionStatus: "expired"
      })
      .where(eq(partnerAccounts.id, partnerId));
    
    /*
     * FUTURE: Trigger trial expiration email here
     * 
     * await sendTrialExpiredEmail(partner.email, {
     *   partnerName: partner.name,
     *   upgradeUrl: `https://planthenexttrip.com/dashboard/billing`
     * });
     */
  }

  return {
    isActive: trialActive,
    isExpired,
    daysRemaining,
    trialEndsAt: effectiveTrialEnd,
    requiresUpgrade: isExpired && partner.subscriptionStatus !== "active",
    message: isExpired 
      ? "Trial expired - upgrade to continue using premium features" 
      : `${daysRemaining} days remaining in trial`,
  };
}

/**
 * Middleware to check trial status and block premium features if expired
 */
export function requireActiveTrial(req: Request, res: Response, next: NextFunction) {
  const partnerId = req.params.partnerId || req.body.partnerId || req.query.partnerId;

  if (!partnerId) {
    return res.status(400).json({ error: "Partner ID required" });
  }

  checkTrialStatus(partnerId as string)
    .then((status) => {
      if (status.requiresUpgrade) {
        return res.status(403).json({
          error: "Trial expired",
          message: status.message,
          requiresUpgrade: true,
          upgradeUrl: "/dashboard/billing.html",
        });
      }

      // Attach trial status to request for downstream use
      (req as any).trialStatus = status;
      next();
    })
    .catch((error) => {
      console.error("Trial check error:", error);
      next(); // Allow through on error to prevent blocking
    });
}

/**
 * Middleware that warns but doesn't block (for non-critical features)
 */
export function warnIfTrialExpired(req: Request, res: Response, next: NextFunction) {
  const partnerId = req.params.partnerId || req.body.partnerId || req.query.partnerId;

  if (!partnerId) {
    return next();
  }

  checkTrialStatus(partnerId as string)
    .then((status) => {
      (req as any).trialStatus = status;
      next();
    })
    .catch(() => {
      next();
    });
}

/**
 * Get premium feature limits based on trial/subscription status
 */
export function getFeatureLimits(trialStatus: TrialCheckResult, plan: string) {
  // During trial, use starter plan limits
  if (trialStatus.isActive) {
    return {
      categories: 3,
      qrCodes: 5,
      teamMembers: 2,
      analyticsRetentionDays: 30,
      canAccessAdvancedAnalytics: false,
      canCustomizeBranding: false,
      canExportData: false,
    };
  }

  // If trial expired without upgrade
  if (trialStatus.requiresUpgrade) {
    return {
      categories: 0,
      qrCodes: 0,
      teamMembers: 0,
      analyticsRetentionDays: 0,
      canAccessAdvancedAnalytics: false,
      canCustomizeBranding: false,
      canExportData: false,
    };
  }

  // Based on paid plan
  const limits: Record<string, any> = {
    starter: {
      categories: 3,
      qrCodes: 5,
      teamMembers: 2,
      analyticsRetentionDays: 30,
      canAccessAdvancedAnalytics: false,
      canCustomizeBranding: false,
      canExportData: false,
    },
    pro: {
      categories: 10,
      qrCodes: 25,
      teamMembers: 10,
      analyticsRetentionDays: 90,
      canAccessAdvancedAnalytics: true,
      canCustomizeBranding: true,
      canExportData: true,
    },
    enterprise: {
      categories: -1, // unlimited
      qrCodes: -1,
      teamMembers: -1,
      analyticsRetentionDays: 365,
      canAccessAdvancedAnalytics: true,
      canCustomizeBranding: true,
      canExportData: true,
    },
  };

  return limits[plan] || limits.starter;
}

export default { checkTrialStatus, requireActiveTrial, warnIfTrialExpired, getFeatureLimits };
