/**
 * Notification Routes
 * 
 * API endpoints for managing notifications and preferences.
 * 
 * INTEGRATION NOTES:
 * ==================
 * These routes work with the notification service placeholder.
 * When integrating real email/SMS providers:
 * 
 * 1. Update notificationService.ts with real provider SDKs
 * 2. Add webhook endpoints for delivery status (e.g., SendGrid events)
 * 3. Store notification logs in database for persistence
 * 4. Add rate limiting to prevent spam
 */

import { Router, Request, Response } from "express";
import notificationService, {
  getNotifications,
  getAllNotifications,
  getNotificationPreferences,
  updateNotificationPreferences,
  sendTrialReminder,
  sendTrialExpired,
  sendOnboardingNudge,
  sendQRScanAlert,
  sendBillingReceipt,
  sendTeamInvite,
  sendAdminAlert,
} from "../services/notificationService";

const router = Router();

// =============================================================================
// GET /api/notifications/:partnerId
// Returns recent notifications for a partner
// =============================================================================
router.get("/:partnerId", async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    const limit = parseInt(req.query.limit as string) || 20;

    const notifications = getNotifications(partnerId, limit);

    res.json({
      success: true,
      notifications,
      count: notifications.length,
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// =============================================================================
// GET /api/notifications/preferences/:partnerId
// Returns notification preferences for a partner
// =============================================================================
router.get("/preferences/:partnerId", async (req: Request, res: Response) => {
  try {
    const { partnerId } = req.params;
    const preferences = getNotificationPreferences(partnerId);

    res.json({
      success: true,
      preferences,
    });
  } catch (error) {
    console.error("Error fetching preferences:", error);
    res.status(500).json({ error: "Failed to fetch notification preferences" });
  }
});

// =============================================================================
// POST /api/notifications/preferences
// Updates notification preferences for a partner
// =============================================================================
router.post("/preferences", async (req: Request, res: Response) => {
  try {
    const { partnerId, ...preferences } = req.body;

    if (!partnerId) {
      return res.status(400).json({ error: "Partner ID required" });
    }

    const updated = updateNotificationPreferences(partnerId, preferences);

    res.json({
      success: true,
      preferences: updated,
      message: "Notification preferences updated",
    });
  } catch (error) {
    console.error("Error updating preferences:", error);
    res.status(500).json({ error: "Failed to update notification preferences" });
  }
});

// =============================================================================
// POST /api/notifications/send
// Manually send a notification (for testing or admin use)
// =============================================================================
router.post("/send", async (req: Request, res: Response) => {
  try {
    const { partnerId, type, email, ...data } = req.body;

    if (!partnerId || !type || !email) {
      return res.status(400).json({
        error: "Missing required fields: partnerId, type, email",
      });
    }

    let result = false;

    switch (type) {
      case "trial_reminder":
        result = await sendTrialReminder(
          partnerId,
          email,
          data.daysRemaining || 7,
          data.partnerName
        );
        break;

      case "trial_expired":
        result = await sendTrialExpired(partnerId, email, data.partnerName);
        break;

      case "onboarding_nudge":
        result = await sendOnboardingNudge(
          partnerId,
          email,
          data.nudgeType || "create_qr",
          data.partnerName
        );
        break;

      case "qr_scan_alert":
        result = await sendQRScanAlert(
          partnerId,
          email,
          data.qrCodeLabel || "QR Code",
          data.scanCount || 100,
          data.partnerName
        );
        break;

      case "billing_receipt":
        result = await sendBillingReceipt(
          partnerId,
          email,
          data.planName || "Starter",
          data.amount || 29,
          data.invoiceUrl,
          data.partnerName
        );
        break;

      case "team_invite":
        result = await sendTeamInvite(
          partnerId,
          email,
          data.inviterName || "A team member",
          data.partnerName || "Your organization",
          data.inviteLink || "https://planthenexttrip.com/invite/test"
        );
        break;

      case "admin_alert":
        result = await sendAdminAlert(
          partnerId,
          email,
          data.alertType || "Test Alert",
          data.details || "This is a test alert"
        );
        break;

      default:
        return res.status(400).json({ error: `Unknown notification type: ${type}` });
    }

    res.json({
      success: result,
      message: result ? "Notification sent (placeholder)" : "Notification failed",
      note: "This is a placeholder. Integrate SendGrid/Twilio for real delivery.",
    });
  } catch (error) {
    console.error("Error sending notification:", error);
    res.status(500).json({ error: "Failed to send notification" });
  }
});

// =============================================================================
// GET /api/notifications/admin/all
// Returns all recent notifications (admin only)
// =============================================================================
router.get("/admin/all", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const notifications = getAllNotifications(limit);

    res.json({
      success: true,
      notifications,
      count: notifications.length,
    });
  } catch (error) {
    console.error("Error fetching all notifications:", error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
});

// =============================================================================
// POST /api/notifications/webhook/sendgrid
// Webhook endpoint for SendGrid delivery events (placeholder)
// =============================================================================
router.post("/webhook/sendgrid", async (req: Request, res: Response) => {
  /*
   * SENDGRID WEBHOOK INTEGRATION:
   * 
   * 1. Configure webhook URL in SendGrid dashboard
   * 2. Verify webhook signature for security:
   *    const isValid = sgWebhook.verify(req.body, req.headers['x-twilio-email-event-webhook-signature']);
   * 
   * 3. Process events:
   *    - 'delivered': Email successfully delivered
   *    - 'open': Email opened
   *    - 'click': Link clicked
   *    - 'bounce': Email bounced
   *    - 'dropped': Email dropped
   *    - 'spam': Marked as spam
   * 
   * 4. Update notification status in database
   */

  console.log("[WEBHOOK] SendGrid event received (placeholder):", req.body);

  res.status(200).json({ received: true });
});

// =============================================================================
// POST /api/notifications/webhook/twilio
// Webhook endpoint for Twilio SMS delivery events (placeholder)
// =============================================================================
router.post("/webhook/twilio", async (req: Request, res: Response) => {
  /*
   * TWILIO WEBHOOK INTEGRATION:
   * 
   * 1. Configure webhook URL in Twilio console
   * 2. Verify webhook signature:
   *    const isValid = twilio.validateRequest(authToken, signature, url, params);
   * 
   * 3. Process status callbacks:
   *    - 'queued': Message queued
   *    - 'sent': Message sent to carrier
   *    - 'delivered': Message delivered
   *    - 'undelivered': Delivery failed
   *    - 'failed': Message failed
   * 
   * 4. Update notification status in database
   */

  console.log("[WEBHOOK] Twilio event received (placeholder):", req.body);

  res.status(200).json({ received: true });
});

export default router;
