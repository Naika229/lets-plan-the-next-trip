/**
 * Trial Management JavaScript
 * 
 * Handles trial status display, countdown banners, and upgrade prompts.
 * Include this file in dashboard pages to add trial functionality.
 * 
 * Usage:
 * 1. Include this script in your HTML: <script src="trial.js"></script>
 * 2. Add <div id="trial-banner"></div> where you want the banner
 * 3. Call initTrialSystem(partnerId) on page load
 * 
 * AUTOMATED REMINDER INTEGRATION NOTES:
 * =====================================
 * To add client-side reminder preferences:
 * 
 * 1. Add a preferences modal for users to opt into reminders
 * 2. Store preferences via API call to backend
 * 3. Backend uses these preferences when sending email/SMS
 * 
 * Example:
 * ```
 * async function updateReminderPreferences(partnerId, preferences) {
 *   await fetch('/api/partner/preferences', {
 *     method: 'POST',
 *     body: JSON.stringify({ partnerId, emailReminders: true, smsReminders: false })
 *   });
 * }
 * ```
 */

// =============================================================================
// CONFIGURATION
// =============================================================================

const TRIAL_API_BASE = '/api/billing';

// =============================================================================
// STATE
// =============================================================================

let trialState = {
  partnerId: null,
  isActive: false,
  isExpired: false,
  daysRemaining: 0,
  trialEndsAt: null,
  requiresUpgrade: false,
  subscriptionStatus: null,
  currentPlan: 'starter', // Default to starter
};

// =============================================================================
// API UTILITIES
// =============================================================================

async function fetchTrialStatus(partnerId) {
  try {
    const response = await fetch(`${TRIAL_API_BASE}/trial-status/${partnerId}`);
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to fetch trial status');
    }

    return data.trial;
  } catch (error) {
    console.error('Failed to fetch trial status:', error);
    return null;
  }
}

// =============================================================================
// UI COMPONENTS
// =============================================================================

function createTrialBanner(trialData) {
  if (!trialData) return '';

  const { isActive, isExpired, requiresUpgrade } = trialData;
  // Sanitize daysRemaining to ensure it's a safe integer (defense against XSS via API response manipulation)
  const daysRemaining = Number.isFinite(trialData.daysRemaining) ? Math.floor(trialData.daysRemaining) : 0;

  if (requiresUpgrade || isExpired) {
    return `
      <div class="trial-banner trial-expired" data-testid="banner-trial-expired">
        <div class="trial-banner-content">
          <span class="trial-icon">&#9888;</span>
          <span class="trial-text">
            <strong>Trial Expired</strong> - Upgrade now to continue using premium features
          </span>
          <a href="/dashboard/billing.html" class="trial-upgrade-btn" data-testid="button-upgrade-expired">
            Upgrade Now
          </a>
        </div>
      </div>
    `;
  }

  if (isActive && daysRemaining <= 7) {
    const urgency = daysRemaining <= 3 ? 'urgent' : 'warning';
    return `
      <div class="trial-banner trial-${urgency}" data-testid="banner-trial-warning">
        <div class="trial-banner-content">
          <span class="trial-icon">${daysRemaining <= 3 ? '&#9888;' : '&#9200;'}</span>
          <span class="trial-text">
            <strong>${daysRemaining} day${daysRemaining !== 1 ? 's' : ''} left</strong> in your trial
          </span>
          <a href="/dashboard/billing.html" class="trial-upgrade-btn" data-testid="button-upgrade-warning">
            Upgrade Now
          </a>
        </div>
      </div>
    `;
  }

  if (isActive) {
    return `
      <div class="trial-banner trial-active" data-testid="banner-trial-active">
        <div class="trial-banner-content">
          <span class="trial-icon">&#128640;</span>
          <span class="trial-text">
            You're on a free trial - <strong>${daysRemaining} days remaining</strong>
          </span>
          <a href="/dashboard/billing.html" class="trial-view-plans" data-testid="link-view-plans">
            View Plans
          </a>
        </div>
      </div>
    `;
  }

  return '';
}

function createUpgradeModal(featureName) {
  return `
    <div id="upgrade-modal" class="upgrade-modal" data-testid="modal-upgrade-required">
      <div class="upgrade-modal-content">
        <button class="upgrade-modal-close" onclick="closeUpgradeModal()" data-testid="button-close-upgrade-modal">&times;</button>
        <div class="upgrade-modal-icon">&#128274;</div>
        <h2>Feature Locked</h2>
        <p>
          <strong>${featureName}</strong> is a premium feature. 
          ${trialState.isExpired 
            ? 'Your trial has expired. Upgrade to access this feature.'
            : 'Upgrade your plan to unlock this and more features.'}
        </p>
        <div class="upgrade-modal-actions">
          <a href="/dashboard/billing.html" class="btn btn-primary" data-testid="button-modal-upgrade">
            View Plans
          </a>
          <button class="btn btn-outline" onclick="closeUpgradeModal()" data-testid="button-modal-cancel">
            Maybe Later
          </button>
        </div>
      </div>
    </div>
  `;
}

// =============================================================================
// FEATURE GATING
// =============================================================================

const premiumFeatures = [
  { id: 'advanced-analytics', name: 'Advanced Analytics', requiredPlan: 'pro', starterAllowed: false },
  { id: 'custom-branding', name: 'Custom Branding', requiredPlan: 'pro', starterAllowed: false },
  { id: 'data-export', name: 'Data Export', requiredPlan: 'pro', starterAllowed: false },
  { id: 'api-access', name: 'API Access', requiredPlan: 'pro', starterAllowed: false },
  { id: 'priority-support', name: 'Priority Support', requiredPlan: 'enterprise', starterAllowed: false },
  { id: 'unlimited-qr', name: 'Unlimited QR Codes', requiredPlan: 'enterprise', starterAllowed: false },
  { id: 'unlimited-team', name: 'Unlimited Team Members', requiredPlan: 'enterprise', starterAllowed: false },
];

/**
 * Check if a feature is locked based on trial/subscription status
 * During trial: starter plan limits apply (premium features locked)
 * After trial expired: all premium features locked
 * With active subscription: features based on plan level
 */
function isFeatureLocked(featureId) {
  const feature = premiumFeatures.find(f => f.id === featureId);
  if (!feature) return false;
  
  // If trial expired or requires upgrade, all premium features locked
  if (trialState.requiresUpgrade || trialState.isExpired) {
    return true;
  }
  
  // During active trial: starter plan limits apply
  // Features not allowed in starter are locked during trial
  if (trialState.isActive) {
    return !feature.starterAllowed;
  }
  
  // For active paid subscriptions, check plan level
  const planHierarchy = { starter: 1, pro: 2, enterprise: 3 };
  const currentPlanLevel = planHierarchy[trialState.currentPlan] || 0;
  const requiredPlanLevel = planHierarchy[feature.requiredPlan] || 0;
  
  return currentPlanLevel < requiredPlanLevel;
}

function showUpgradePrompt(featureName) {
  // Remove any existing modal
  const existing = document.getElementById('upgrade-modal');
  if (existing) existing.remove();

  // Add new modal
  document.body.insertAdjacentHTML('beforeend', createUpgradeModal(featureName));
}

function closeUpgradeModal() {
  const modal = document.getElementById('upgrade-modal');
  if (modal) modal.remove();
}

/**
 * Wrap a button/element to show upgrade prompt if feature is locked
 */
function gatePremiumFeature(element, featureId, featureName) {
  if (!element) return;

  element.addEventListener('click', (e) => {
    if (isFeatureLocked(featureId)) {
      e.preventDefault();
      e.stopPropagation();
      showUpgradePrompt(featureName);
    }
  });

  // Visual indication if locked
  if (isFeatureLocked(featureId)) {
    element.classList.add('feature-locked');
    element.setAttribute('data-locked', 'true');
    
    // Add lock icon
    if (!element.querySelector('.lock-icon')) {
      element.insertAdjacentHTML('beforeend', ' <span class="lock-icon">&#128274;</span>');
    }
  }
}

/**
 * Disable premium buttons when trial is expired
 */
function updatePremiumButtons() {
  // Find all premium feature buttons
  document.querySelectorAll('[data-premium-feature]').forEach(button => {
    const featureId = button.getAttribute('data-premium-feature');
    const featureName = button.getAttribute('data-feature-name') || 'This feature';
    gatePremiumFeature(button, featureId, featureName);
  });
}

// =============================================================================
// INITIALIZATION
// =============================================================================

async function initTrialSystem(partnerId) {
  if (!partnerId) {
    console.warn('No partner ID provided for trial system');
    return;
  }

  trialState.partnerId = partnerId;

  // Fetch trial status
  const trialData = await fetchTrialStatus(partnerId);
  
  if (trialData) {
    trialState = { ...trialState, ...trialData };
  }

  // Render trial banner
  const bannerContainer = document.getElementById('trial-banner');
  if (bannerContainer) {
    bannerContainer.innerHTML = createTrialBanner(trialState);
  }

  // Update premium buttons
  updatePremiumButtons();

  // Start countdown timer if trial is active
  if (trialState.isActive && trialState.daysRemaining > 0) {
    startTrialCountdown();
  }
}

function startTrialCountdown() {
  // Update every hour (no need for real-time seconds)
  setInterval(() => {
    if (trialState.partnerId) {
      fetchTrialStatus(trialState.partnerId).then(data => {
        if (data) {
          trialState = { ...trialState, ...data };
          const bannerContainer = document.getElementById('trial-banner');
          if (bannerContainer) {
            bannerContainer.innerHTML = createTrialBanner(trialState);
          }
        }
      });
    }
  }, 60 * 60 * 1000); // 1 hour
}

// =============================================================================
// INLINE STYLES (for standalone use)
// =============================================================================

function injectTrialStyles() {
  if (document.getElementById('trial-styles')) return;

  const styles = document.createElement('style');
  styles.id = 'trial-styles';
  styles.textContent = `
    .trial-banner {
      padding: 0.75rem 1rem;
      border-radius: 8px;
      margin-bottom: 1rem;
    }
    
    .trial-banner-content {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    
    .trial-icon {
      font-size: 1.25rem;
    }
    
    .trial-text {
      flex: 1;
      min-width: 200px;
    }
    
    .trial-active {
      background: linear-gradient(135deg, #dbeafe, #ede9fe);
      border: 1px solid #93c5fd;
      color: #1e40af;
    }
    
    .trial-warning {
      background: linear-gradient(135deg, #fef3c7, #fde68a);
      border: 1px solid #f59e0b;
      color: #92400e;
    }
    
    .trial-urgent {
      background: linear-gradient(135deg, #fee2e2, #fecaca);
      border: 1px solid #ef4444;
      color: #991b1b;
    }
    
    .trial-expired {
      background: linear-gradient(135deg, #f3f4f6, #e5e7eb);
      border: 1px solid #9ca3af;
      color: #374151;
    }
    
    .trial-upgrade-btn {
      padding: 0.5rem 1rem;
      background: #3b82f6;
      color: white;
      border-radius: 6px;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.875rem;
      transition: background 0.2s;
    }
    
    .trial-upgrade-btn:hover {
      background: #2563eb;
    }
    
    .trial-view-plans {
      color: #3b82f6;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.875rem;
    }
    
    .trial-view-plans:hover {
      text-decoration: underline;
    }
    
    /* Upgrade Modal */
    .upgrade-modal {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    }
    
    .upgrade-modal-content {
      background: white;
      padding: 2rem;
      border-radius: 12px;
      max-width: 400px;
      width: 90%;
      text-align: center;
      position: relative;
    }
    
    .upgrade-modal-close {
      position: absolute;
      top: 0.5rem;
      right: 0.75rem;
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #6b7280;
    }
    
    .upgrade-modal-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }
    
    .upgrade-modal-content h2 {
      margin: 0 0 1rem 0;
      font-size: 1.25rem;
    }
    
    .upgrade-modal-content p {
      color: #6b7280;
      margin-bottom: 1.5rem;
    }
    
    .upgrade-modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }
    
    .upgrade-modal-actions .btn {
      padding: 0.75rem 1.5rem;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      text-decoration: none;
    }
    
    .upgrade-modal-actions .btn-primary {
      background: #3b82f6;
      color: white;
      border: none;
    }
    
    .upgrade-modal-actions .btn-outline {
      background: transparent;
      border: 1px solid #e5e7eb;
      color: #374151;
    }
    
    /* Locked Feature Styling */
    .feature-locked {
      opacity: 0.6;
      cursor: not-allowed;
    }
    
    .lock-icon {
      font-size: 0.875em;
      margin-left: 0.25rem;
    }
  `;
  document.head.appendChild(styles);
}

// Auto-inject styles when script loads
if (typeof document !== 'undefined') {
  injectTrialStyles();
}

// Export for module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initTrialSystem,
    isFeatureLocked,
    showUpgradePrompt,
    gatePremiumFeature,
    trialState,
  };
}
