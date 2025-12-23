/**
 * Notifications Dashboard JavaScript
 * 
 * Handles notification preferences and displays recent notifications.
 * 
 * INTEGRATION NOTES:
 * ==================
 * This frontend works with placeholder backend notifications.
 * When integrating real providers:
 * 
 * 1. SendGrid for email delivery
 * 2. Twilio for SMS delivery
 * 3. Firebase/OneSignal for push notifications
 * 
 * See server/services/notificationService.ts for backend integration.
 */

// =============================================================================
// CONFIGURATION
// =============================================================================

const NOTIFICATIONS_API_BASE = '/api/notifications';

// Get partner ID from session/localStorage
function getPartnerId() {
  // Try to get from localStorage or session
  const stored = localStorage.getItem('partnerId');
  if (stored) return stored;

  // For demo purposes, use a default
  console.warn('No partnerId found, using demo ID');
  return 'demo-partner';
}

const partnerId = getPartnerId();

// =============================================================================
// STATE
// =============================================================================

let preferences = {
  emailEnabled: true,
  smsEnabled: false,
  pushEnabled: false,
  trialReminders: true,
  scanAlerts: true,
  billingNotifications: true,
  marketingEmails: false,
};

let notifications = [];

// =============================================================================
// API FUNCTIONS
// =============================================================================

async function fetchPreferences() {
  try {
    const response = await fetch(`${NOTIFICATIONS_API_BASE}/preferences/${partnerId}`);
    const data = await response.json();

    if (data.success && data.preferences) {
      preferences = data.preferences;
      updatePreferencesUI();
    }
  } catch (error) {
    console.error('Failed to fetch preferences:', error);
  }
}

async function savePreferences() {
  try {
    const response = await fetch(`${NOTIFICATIONS_API_BASE}/preferences`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        partnerId,
        ...preferences,
      }),
    });

    const data = await response.json();

    if (data.success) {
      showSaveIndicator();
    }
  } catch (error) {
    console.error('Failed to save preferences:', error);
  }
}

async function fetchNotifications() {
  try {
    const response = await fetch(`${NOTIFICATIONS_API_BASE}/${partnerId}?limit=20`);
    const data = await response.json();

    if (data.success) {
      notifications = data.notifications || [];
      renderNotifications();
    }
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
  }
}

// =============================================================================
// UI UPDATES
// =============================================================================

function updatePreferencesUI() {
  document.getElementById('pref-email').checked = preferences.emailEnabled;
  document.getElementById('pref-sms').checked = preferences.smsEnabled;
  document.getElementById('pref-push').checked = preferences.pushEnabled;
  document.getElementById('pref-trial').checked = preferences.trialReminders;
  document.getElementById('pref-billing').checked = preferences.billingNotifications;
  document.getElementById('pref-scans').checked = preferences.scanAlerts;
  document.getElementById('pref-marketing').checked = preferences.marketingEmails;
}

function renderNotifications() {
  const listEl = document.getElementById('notification-list');
  const emptyState = document.getElementById('empty-state');

  if (notifications.length === 0) {
    // Clear list and show empty state
    listEl.innerHTML = '';
    listEl.appendChild(emptyState);
    emptyState.style.display = 'block';
    return;
  }

  // Hide empty state when we have notifications
  emptyState.style.display = 'none';

  const notificationIcons = {
    trial_reminder: { icon: '&#9200;', class: 'trial' },
    trial_expired: { icon: '&#9888;', class: 'trial' },
    onboarding_nudge: { icon: '&#127891;', class: 'onboarding' },
    qr_scan_alert: { icon: '&#128200;', class: 'qr' },
    billing_receipt: { icon: '&#128179;', class: 'billing' },
    team_invite: { icon: '&#128101;', class: 'team' },
    admin_alert: { icon: '&#128680;', class: 'admin' },
    general: { icon: '&#128276;', class: 'onboarding' },
  };

  const html = notifications.map(notif => {
    const iconData = notificationIcons[notif.type] || notificationIcons.general;
    const time = formatRelativeTime(new Date(notif.sentAt));
    const channelBadge = notif.channel === 'email' ? 'badge-email' :
                         notif.channel === 'sms' ? 'badge-sms' : 'badge-push';

    return `
      <li class="notification-item" data-testid="notification-item-${escapeHtml(String(notif.id))}">
        <div class="notification-icon ${iconData.class}">${iconData.icon}</div>
        <div class="notification-content">
          <div class="notification-subject">${escapeHtml(notif.subject || formatNotificationType(notif.type))}</div>
          <div class="notification-message">${escapeHtml(stripHtml(notif.message || ''))}</div>
          <div class="notification-time">${time}</div>
        </div>
        <span class="notification-badge ${channelBadge}">${escapeHtml(notif.channel.toUpperCase())}</span>
      </li>
    `;
  }).join('');

  // Clear list and add notification items, keeping empty state hidden
  listEl.innerHTML = html;
  listEl.appendChild(emptyState);
}

function showSaveIndicator() {
  const indicator = document.getElementById('save-indicator');
  indicator.classList.add('visible');

  setTimeout(() => {
    indicator.classList.remove('visible');
  }, 2000);
}

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

function formatRelativeTime(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHour < 24) return `${diffHour}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString();
}

function formatNotificationType(type) {
  const types = {
    trial_reminder: 'Trial Reminder',
    trial_expired: 'Trial Expired',
    onboarding_nudge: 'Onboarding Tip',
    qr_scan_alert: 'QR Scan Milestone',
    billing_receipt: 'Payment Receipt',
    team_invite: 'Team Invitation',
    admin_alert: 'Admin Alert',
    general: 'Notification',
  };
  return types[type] || 'Notification';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function stripHtml(html) {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
}

// =============================================================================
// EVENT HANDLERS
// =============================================================================

function setupEventListeners() {
  // Channel preferences
  document.getElementById('pref-email').addEventListener('change', (e) => {
    preferences.emailEnabled = e.target.checked;
    savePreferences();
  });

  document.getElementById('pref-sms').addEventListener('change', (e) => {
    preferences.smsEnabled = e.target.checked;
    savePreferences();
  });

  document.getElementById('pref-push').addEventListener('change', (e) => {
    preferences.pushEnabled = e.target.checked;
    savePreferences();
  });

  // Notification type preferences
  document.getElementById('pref-trial').addEventListener('change', (e) => {
    preferences.trialReminders = e.target.checked;
    savePreferences();
  });

  document.getElementById('pref-billing').addEventListener('change', (e) => {
    preferences.billingNotifications = e.target.checked;
    savePreferences();
  });

  document.getElementById('pref-scans').addEventListener('change', (e) => {
    preferences.scanAlerts = e.target.checked;
    savePreferences();
  });

  document.getElementById('pref-marketing').addEventListener('change', (e) => {
    preferences.marketingEmails = e.target.checked;
    savePreferences();
  });
}

// =============================================================================
// INITIALIZATION
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  fetchPreferences();
  fetchNotifications();

  // Refresh notifications periodically
  setInterval(fetchNotifications, 60000); // Every minute
});
