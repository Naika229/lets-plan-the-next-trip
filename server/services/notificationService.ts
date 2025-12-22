/**
 * Notification Service
 * 
 * Centralized service for sending email/SMS notifications.
 * Currently uses placeholder logic - replace with real providers.
 * 
 * ============================================================================
 * EMAIL INTEGRATION (SendGrid, Mailgun, Resend, AWS SES)
 * ============================================================================
 * 
 * To integrate SendGrid:
 * 1. Install: npm install @sendgrid/mail
 * 2. Set environment variable: SENDGRID_API_KEY
 * 3. Replace placeholder functions below:
 * 
 * ```typescript
 * import sgMail from '@sendgrid/mail';
 * sgMail.setApiKey(process.env.SENDGRID_API_KEY!);
 * 
 * async function sendEmail(to: string, subject: string, html: string) {
 *   await sgMail.send({
 *     to,
 *     from: 'noreply@planthenexttrip.com',
 *     subject,
 *     html,
 *   });
 * }
 * ```
 * 
 * To integrate Mailgun:
 * 1. Install: npm install mailgun.js form-data
 * 2. Set environment variables: MAILGUN_API_KEY, MAILGUN_DOMAIN
 * 
 * To integrate Resend (modern alternative):
 * 1. Install: npm install resend
 * 2. Set environment variable: RESEND_API_KEY
 * 
 * ============================================================================
 * SMS INTEGRATION (Twilio, AWS SNS)
 * ============================================================================
 * 
 * To integrate Twilio:
 * 1. Install: npm install twilio
 * 2. Set environment variables: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER
 * 3. Replace placeholder functions below:
 * 
 * ```typescript
 * import twilio from 'twilio';
 * const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
 * 
 * async function sendSMS(to: string, body: string) {
 *   await client.messages.create({
 *     body,
 *     from: process.env.TWILIO_PHONE_NUMBER,
 *     to,
 *   });
 * }
 * ```
 * 
 * ============================================================================
 * PUSH NOTIFICATIONS (Firebase, OneSignal)
 * ============================================================================
 * 
 * For web push notifications:
 * 1. Install Firebase Admin SDK: npm install firebase-admin
 * 2. Configure Firebase project and add service account
 * 3. Implement push notification logic
 */

import { db } from "../db";
import { eq } from "drizzle-orm";

// ============================================================================
// TYPES
// ============================================================================

export interface NotificationLog {
  id: string;
  partnerId: string;
  type: NotificationType;
  channel: "email" | "sms" | "push";
  subject?: string;
  message: string;
  status: "pending" | "sent" | "failed";
  sentAt: Date;
  metadata?: Record<string, any>;
}

export type NotificationType =
  | "trial_reminder"
  | "trial_expired"
  | "onboarding_nudge"
  | "qr_scan_alert"
  | "billing_receipt"
  | "team_invite"
  | "admin_alert"
  | "general";

// ============================================================================
// IN-MEMORY NOTIFICATION LOG (replace with database in production)
// ============================================================================

const notificationLogs: NotificationLog[] = [];

function generateId(): string {
  return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function logNotification(
  partnerId: string,
  type: NotificationType,
  channel: "email" | "sms" | "push",
  message: string,
  subject?: string,
  metadata?: Record<string, any>
): NotificationLog {
  const notification: NotificationLog = {
    id: generateId(),
    partnerId,
    type,
    channel,
    subject,
    message,
    status: "sent", // Placeholder: always "sent" in dev mode
    sentAt: new Date(),
    metadata,
  };

  notificationLogs.unshift(notification);

  // Keep only last 100 notifications per partner (in-memory limit)
  const partnerNotifs = notificationLogs.filter(n => n.partnerId === partnerId);
  if (partnerNotifs.length > 100) {
    const toRemove = partnerNotifs.slice(100);
    toRemove.forEach(n => {
      const idx = notificationLogs.indexOf(n);
      if (idx > -1) notificationLogs.splice(idx, 1);
    });
  }

  console.log(`[NOTIFICATION] ${type} | ${channel} | Partner: ${partnerId}`);
  console.log(`  Subject: ${subject || "N/A"}`);
  console.log(`  Message: ${message}`);

  return notification;
}

// ============================================================================
// EMAIL PLACEHOLDER FUNCTIONS
// ============================================================================

/**
 * Send email notification (placeholder)
 * 
 * INTEGRATION POINT: Replace with real email provider
 * See comments at top of file for SendGrid/Mailgun/Resend setup
 */
async function sendEmail(
  to: string,
  subject: string,
  htmlContent: string,
  partnerId: string,
  type: NotificationType
): Promise<boolean> {
  console.log(`[EMAIL PLACEHOLDER] Would send to: ${to}`);
  console.log(`  Subject: ${subject}`);
  console.log(`  Content: ${htmlContent.substring(0, 100)}...`);

  logNotification(partnerId, type, "email", htmlContent, subject, { to });

  /*
   * REAL IMPLEMENTATION:
   * 
   * try {
   *   await sgMail.send({ to, from, subject, html: htmlContent });
   *   return true;
   * } catch (error) {
   *   console.error('Email send failed:', error);
   *   return false;
   * }
   */

  return true;
}

// ============================================================================
// SMS PLACEHOLDER FUNCTIONS
// ============================================================================

/**
 * Send SMS notification (placeholder)
 * 
 * INTEGRATION POINT: Replace with Twilio or AWS SNS
 * See comments at top of file for Twilio setup
 */
async function sendSMS(
  phoneNumber: string,
  message: string,
  partnerId: string,
  type: NotificationType
): Promise<boolean> {
  console.log(`[SMS PLACEHOLDER] Would send to: ${phoneNumber}`);
  console.log(`  Message: ${message}`);

  logNotification(partnerId, type, "sms", message, undefined, { phoneNumber });

  /*
   * REAL IMPLEMENTATION:
   * 
   * try {
   *   await twilioClient.messages.create({
   *     body: message,
   *     from: process.env.TWILIO_PHONE_NUMBER,
   *     to: phoneNumber,
   *   });
   *   return true;
   * } catch (error) {
   *   console.error('SMS send failed:', error);
   *   return false;
   * }
   */

  return true;
}

// ============================================================================
// NOTIFICATION FUNCTIONS
// ============================================================================

/**
 * Send trial reminder notification
 * Triggered when trial has X days remaining
 */
export async function sendTrialReminder(
  partnerId: string,
  email: string,
  daysRemaining: number,
  partnerName?: string
): Promise<boolean> {
  const subject = `Your trial expires in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}`;
  const message = `
    <h2>Your Trial is Ending Soon</h2>
    <p>Hi ${partnerName || 'Partner'},</p>
    <p>Your PlanTheNextTrip trial expires in <strong>${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}</strong>.</p>
    <p>Upgrade now to keep your QR codes active and continue tracking analytics.</p>
    <a href="https://planthenexttrip.com/dashboard/billing.html" style="display:inline-block;padding:12px 24px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;">
      Upgrade Now
    </a>
    <p>Questions? Reply to this email and we'll help you out.</p>
  `;

  return sendEmail(email, subject, message, partnerId, "trial_reminder");
}

/**
 * Send trial expired notification
 * Triggered when trial period ends
 */
export async function sendTrialExpired(
  partnerId: string,
  email: string,
  partnerName?: string
): Promise<boolean> {
  const subject = "Your trial has expired";
  const message = `
    <h2>Your Trial Has Ended</h2>
    <p>Hi ${partnerName || 'Partner'},</p>
    <p>Your PlanTheNextTrip trial has expired. Your QR codes are no longer tracking scans.</p>
    <p>Upgrade to a paid plan to reactivate your account and continue growing your business.</p>
    <a href="https://planthenexttrip.com/dashboard/billing.html" style="display:inline-block;padding:12px 24px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;">
      Choose a Plan
    </a>
    <p>We're here to help if you have any questions.</p>
  `;

  return sendEmail(email, subject, message, partnerId, "trial_expired");
}

/**
 * Send onboarding nudge notification
 * Triggered for incomplete onboarding steps
 */
export async function sendOnboardingNudge(
  partnerId: string,
  email: string,
  nudgeType: "create_qr" | "add_team" | "customize_branding" | "first_scan",
  partnerName?: string
): Promise<boolean> {
  const nudgeMessages: Record<string, { subject: string; body: string }> = {
    create_qr: {
      subject: "Create your first QR code",
      body: "You haven't created any QR codes yet. Create one now to start tracking guest engagement.",
    },
    add_team: {
      subject: "Invite your team",
      body: "Collaboration is better together! Invite team members to help manage your trip planning content.",
    },
    customize_branding: {
      subject: "Add your branding",
      body: "Make it yours! Add your logo and colors to create a branded experience for your guests.",
    },
    first_scan: {
      subject: "Your QR codes are waiting",
      body: "You've created QR codes but haven't received any scans yet. Place them where guests can see them!",
    },
  };

  const nudge = nudgeMessages[nudgeType] || {
    subject: "Complete your setup",
    body: "You're almost there! Complete your account setup to get the most out of PlanTheNextTrip.",
  };

  const message = `
    <h2>${nudge.subject}</h2>
    <p>Hi ${partnerName || 'Partner'},</p>
    <p>${nudge.body}</p>
    <a href="https://planthenexttrip.com/dashboard/" style="display:inline-block;padding:12px 24px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;">
      Go to Dashboard
    </a>
  `;

  return sendEmail(email, nudge.subject, message, partnerId, "onboarding_nudge");
}

/**
 * Send QR scan alert notification
 * Triggered when scan threshold is reached
 */
export async function sendQRScanAlert(
  partnerId: string,
  email: string,
  qrCodeLabel: string,
  scanCount: number,
  partnerName?: string
): Promise<boolean> {
  const subject = `Your QR code "${qrCodeLabel}" just hit ${scanCount} scans!`;
  const message = `
    <h2>Milestone Reached!</h2>
    <p>Hi ${partnerName || 'Partner'},</p>
    <p>Great news! Your QR code "<strong>${qrCodeLabel}</strong>" has reached <strong>${scanCount} scans</strong>.</p>
    <p>Check your analytics dashboard to see where your guests are coming from.</p>
    <a href="https://planthenexttrip.com/dashboard/" style="display:inline-block;padding:12px 24px;background:#10b981;color:white;text-decoration:none;border-radius:6px;">
      View Analytics
    </a>
  `;

  return sendEmail(email, subject, message, partnerId, "qr_scan_alert");
}

/**
 * Send billing receipt notification
 * Triggered after successful payment
 */
export async function sendBillingReceipt(
  partnerId: string,
  email: string,
  planName: string,
  amount: number,
  invoiceUrl?: string,
  partnerName?: string
): Promise<boolean> {
  const subject = `Receipt for your ${planName} subscription`;
  const message = `
    <h2>Payment Received</h2>
    <p>Hi ${partnerName || 'Partner'},</p>
    <p>Thank you for your payment of <strong>$${amount.toFixed(2)}</strong> for the <strong>${planName}</strong> plan.</p>
    ${invoiceUrl ? `<p><a href="${invoiceUrl}">Download Invoice</a></p>` : ''}
    <p>Your subscription is now active. Thank you for being a valued partner!</p>
    <a href="https://planthenexttrip.com/dashboard/billing.html" style="display:inline-block;padding:12px 24px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;">
      View Billing
    </a>
  `;

  return sendEmail(email, subject, message, partnerId, "billing_receipt");
}

/**
 * Send team invite notification
 * Triggered when a team member is invited
 */
export async function sendTeamInvite(
  partnerId: string,
  inviteeEmail: string,
  inviterName: string,
  partnerName: string,
  inviteLink: string
): Promise<boolean> {
  const subject = `${inviterName} invited you to join ${partnerName} on PlanTheNextTrip`;
  const message = `
    <h2>You've Been Invited!</h2>
    <p>Hi there,</p>
    <p><strong>${inviterName}</strong> has invited you to join <strong>${partnerName}</strong> on PlanTheNextTrip.</p>
    <p>Click the button below to accept the invitation and start collaborating.</p>
    <a href="${inviteLink}" style="display:inline-block;padding:12px 24px;background:#3b82f6;color:white;text-decoration:none;border-radius:6px;">
      Accept Invitation
    </a>
    <p>This invitation expires in 7 days.</p>
  `;

  return sendEmail(inviteeEmail, subject, message, partnerId, "team_invite");
}

/**
 * Send admin alert notification
 * Triggered for important system events
 */
export async function sendAdminAlert(
  partnerId: string,
  adminEmail: string,
  alertType: string,
  details: string
): Promise<boolean> {
  const subject = `[Admin Alert] ${alertType}`;
  const message = `
    <h2>Admin Alert: ${alertType}</h2>
    <p><strong>Partner ID:</strong> ${partnerId}</p>
    <p><strong>Details:</strong></p>
    <pre style="background:#f3f4f6;padding:12px;border-radius:6px;">${details}</pre>
    <p>Timestamp: ${new Date().toISOString()}</p>
  `;

  return sendEmail(adminEmail, subject, message, partnerId, "admin_alert");
}

// ============================================================================
// NOTIFICATION RETRIEVAL
// ============================================================================

/**
 * Get recent notifications for a partner
 */
export function getNotifications(partnerId: string, limit: number = 20): NotificationLog[] {
  return notificationLogs
    .filter(n => n.partnerId === partnerId)
    .slice(0, limit);
}

/**
 * Get all notifications (for admin)
 */
export function getAllNotifications(limit: number = 100): NotificationLog[] {
  return notificationLogs.slice(0, limit);
}

// ============================================================================
// NOTIFICATION PREFERENCES (placeholder)
// ============================================================================

interface NotificationPreferences {
  partnerId: string;
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
  trialReminders: boolean;
  scanAlerts: boolean;
  billingNotifications: boolean;
  marketingEmails: boolean;
}

const preferencesStore: Record<string, NotificationPreferences> = {};

export function getNotificationPreferences(partnerId: string): NotificationPreferences {
  return preferencesStore[partnerId] || {
    partnerId,
    emailEnabled: true,
    smsEnabled: false,
    pushEnabled: false,
    trialReminders: true,
    scanAlerts: true,
    billingNotifications: true,
    marketingEmails: false,
  };
}

export function updateNotificationPreferences(
  partnerId: string,
  preferences: Partial<NotificationPreferences>
): NotificationPreferences {
  const current = getNotificationPreferences(partnerId);
  const updated = { ...current, ...preferences, partnerId };
  preferencesStore[partnerId] = updated;

  console.log(`[PREFERENCES] Updated for partner ${partnerId}:`, updated);

  return updated;
}

// ============================================================================
// SCHEDULED NOTIFICATION TRIGGERS
// ============================================================================

/**
 * Check and send trial reminder notifications
 * 
 * CRON INTEGRATION:
 * Run this function daily via cron job:
 * 
 * ```typescript
 * import cron from 'node-cron';
 * import { checkAndSendTrialReminders } from './services/notificationService';
 * 
 * // Run every day at 9 AM
 * cron.schedule('0 9 * * *', () => {
 *   checkAndSendTrialReminders();
 * });
 * ```
 */
export async function checkAndSendTrialReminders(): Promise<void> {
  console.log("[CRON] Checking trial reminders...");

  /*
   * REAL IMPLEMENTATION:
   * 
   * const partners = await db.select().from(partnerAccounts);
   * const now = new Date();
   * 
   * for (const partner of partners) {
   *   if (partner.subscriptionStatus !== 'trial') continue;
   *   
   *   const trialEndsAt = partner.trialEndsAt || new Date(partner.createdAt);
   *   trialEndsAt.setDate(trialEndsAt.getDate() + 14);
   *   
   *   const daysRemaining = Math.ceil((trialEndsAt.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
   *   
   *   // Send reminders at 7, 3, and 1 days
   *   if ([7, 3, 1].includes(daysRemaining)) {
   *     const prefs = getNotificationPreferences(partner.id);
   *     if (prefs.trialReminders && prefs.emailEnabled) {
   *       await sendTrialReminder(partner.id, partner.email, daysRemaining, partner.name);
   *     }
   *   }
   *   
   *   // Send expired notification
   *   if (daysRemaining <= 0) {
   *     await sendTrialExpired(partner.id, partner.email, partner.name);
   *   }
   * }
   */

  console.log("[CRON] Trial reminder check complete (placeholder)");
}

export default {
  sendTrialReminder,
  sendTrialExpired,
  sendOnboardingNudge,
  sendQRScanAlert,
  sendBillingReceipt,
  sendTeamInvite,
  sendAdminAlert,
  getNotifications,
  getAllNotifications,
  getNotificationPreferences,
  updateNotificationPreferences,
  checkAndSendTrialReminders,
};
