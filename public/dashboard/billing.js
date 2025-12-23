/**
 * Billing Dashboard JavaScript
 * 
 * Handles subscription management, plan upgrades, and payment history display.
 * 
 * STRIPE INTEGRATION NOTES:
 * ========================
 * When integrating Stripe, you'll need to:
 * 1. Replace the mock checkout flow with Stripe.js
 * 2. Use Stripe Elements for secure card input
 * 3. Handle Stripe redirect URLs properly
 * 
 * See: https://stripe.com/docs/payments/checkout
 */

// =============================================================================
// CONFIGURATION
// =============================================================================

const API_BASE = '/api/billing';

// Get partner ID from URL or localStorage
function getPartnerId() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('partnerId') || localStorage.getItem('partnerId') || 'demo-partner';
}

// =============================================================================
// API UTILITIES
// =============================================================================

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('partner_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// =============================================================================
// UI UTILITIES
// =============================================================================

function formatDate(dateStr) {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(amount);
}

function getStatusClass(status) {
  const classes = {
    'trial': 'trial',
    'active': 'active',
    'past_due': 'past_due',
    'canceled': 'canceled',
    'expired': 'canceled',
  };
  return classes[status] || 'active';
}

function getStatusLabel(status) {
  const labels = {
    'trial': 'Trial',
    'active': 'Active',
    'past_due': 'Past Due',
    'canceled': 'Canceled',
    'expired': 'Expired',
  };
  return labels[status] || status;
}

function calculateUsagePercent(used, limit) {
  if (limit === -1) return 0; // Unlimited
  return Math.min(100, Math.round((used / limit) * 100));
}

function getUsageClass(percent) {
  if (percent >= 90) return 'danger';
  if (percent >= 70) return 'warning';
  return '';
}

// =============================================================================
// DATA LOADING
// =============================================================================

let currentSubscription = null;
let availablePlans = [];
let selectedUpgradePlan = null;

async function loadSubscriptionStatus() {
  try {
    const partnerId = getPartnerId();
    const data = await apiRequest(`/subscription-status/${partnerId}`);
    currentSubscription = data.subscription;
    
    // Update current plan display
    updateCurrentPlanDisplay();
    
    // Update usage display
    updateUsageDisplay();
    
    // Update payment history
    updatePaymentHistory();
    
    // Show cancel section if active
    if (currentSubscription.status === 'active') {
      document.getElementById('cancel-section').style.display = 'block';
    }
  } catch (error) {
    console.error('Failed to load subscription status:', error);
    showError('Failed to load subscription information');
  }
}

async function loadAvailablePlans() {
  try {
    const data = await apiRequest('/plans');
    availablePlans = data.plans;
    
    renderPlansGrid();
  } catch (error) {
    console.error('Failed to load plans:', error);
    document.getElementById('plans-grid').innerHTML = 
      '<p class="loading-text">Failed to load plans</p>';
  }
}

// =============================================================================
// UI RENDERING
// =============================================================================

function updateCurrentPlanDisplay() {
  if (!currentSubscription) return;

  const plan = currentSubscription.planDetails;
  
  document.getElementById('current-plan-name').textContent = plan.name;
  document.getElementById('plan-price').textContent = formatCurrency(plan.priceMonthly);
  document.getElementById('plan-description').textContent = plan.description;
  
  // Status badge
  const statusEl = document.getElementById('subscription-status');
  statusEl.textContent = getStatusLabel(currentSubscription.status);
  statusEl.className = `plan-status ${getStatusClass(currentSubscription.status)}`;
  
  // Billing info
  if (currentSubscription.status === 'trial' && currentSubscription.daysRemaining !== null) {
    document.getElementById('trial-info').style.display = 'flex';
    document.getElementById('trial-days-remaining').textContent = 
      `${currentSubscription.daysRemaining} days`;
    document.getElementById('next-billing-date').textContent = 
      formatDate(currentSubscription.trialEndsAt);
  } else {
    document.getElementById('next-billing-date').textContent = 
      formatDate(currentSubscription.nextBillingDate);
  }
}

function updateUsageDisplay() {
  if (!currentSubscription) return;

  const usage = currentSubscription.usage;
  const limits = currentSubscription.limits;
  
  // Categories
  const catLimit = limits.categories === -1 ? 'Unlimited' : limits.categories;
  const catPercent = calculateUsagePercent(usage.categories, limits.categories);
  document.getElementById('usage-categories').textContent = 
    `${usage.categories} / ${catLimit}`;
  const catBar = document.getElementById('usage-categories-bar');
  catBar.style.width = `${limits.categories === -1 ? 10 : catPercent}%`;
  catBar.className = `usage-fill ${getUsageClass(catPercent)}`;
  
  // QR Codes
  const qrLimit = limits.qrCodes === -1 ? 'Unlimited' : limits.qrCodes;
  const qrPercent = calculateUsagePercent(usage.qrCodes, limits.qrCodes);
  document.getElementById('usage-qrcodes').textContent = 
    `${usage.qrCodes} / ${qrLimit}`;
  const qrBar = document.getElementById('usage-qrcodes-bar');
  qrBar.style.width = `${limits.qrCodes === -1 ? 10 : qrPercent}%`;
  qrBar.className = `usage-fill ${getUsageClass(qrPercent)}`;
  
  // Team Members
  const teamLimit = limits.teamMembers === -1 ? 'Unlimited' : limits.teamMembers;
  const teamPercent = calculateUsagePercent(usage.teamMembers, limits.teamMembers);
  document.getElementById('usage-team').textContent = 
    `${usage.teamMembers} / ${teamLimit}`;
  const teamBar = document.getElementById('usage-team-bar');
  teamBar.style.width = `${limits.teamMembers === -1 ? 10 : teamPercent}%`;
  teamBar.className = `usage-fill ${getUsageClass(teamPercent)}`;
  
  // Analytics retention
  document.getElementById('analytics-retention').textContent = 
    `${limits.analyticsRetentionDays} days`;
}

function renderPlansGrid() {
  const grid = document.getElementById('plans-grid');
  grid.textContent = '';
  
  if (!availablePlans.length) {
    const p = document.createElement('p');
    p.className = 'loading-text';
    p.textContent = 'No plans available';
    grid.appendChild(p);
    return;
  }

  const currentPlanId = currentSubscription?.plan || 'starter';
  
  availablePlans.forEach(plan => {
    const isCurrent = plan.id === currentPlanId;
    const isUpgrade = getPlanRank(plan.id) > getPlanRank(currentPlanId);
    
    const card = document.createElement('div');
    card.className = `plan-card ${plan.popular ? 'popular' : ''} ${isCurrent ? 'current' : ''}`;
    card.dataset.testid = `card-plan-${plan.id}`;
    
    if (plan.popular) {
      const popularBadge = document.createElement('span');
      popularBadge.className = 'popular-badge';
      popularBadge.textContent = 'Most Popular';
      card.appendChild(popularBadge);
    }
    
    const header = document.createElement('div');
    header.className = 'plan-card-header';
    
    if (isCurrent) {
      const currentBadge = document.createElement('span');
      currentBadge.className = 'current-badge';
      currentBadge.textContent = 'Current Plan';
      header.appendChild(currentBadge);
    }
    
    const nameEl = document.createElement('h3');
    nameEl.className = 'plan-card-name';
    nameEl.textContent = plan.name;
    header.appendChild(nameEl);
    
    const priceEl = document.createElement('div');
    priceEl.className = 'plan-card-price';
    priceEl.textContent = formatCurrency(plan.priceMonthly);
    const perMonth = document.createElement('span');
    perMonth.textContent = '/month';
    priceEl.appendChild(perMonth);
    header.appendChild(priceEl);
    
    const descEl = document.createElement('p');
    descEl.className = 'plan-card-description';
    descEl.textContent = plan.description;
    header.appendChild(descEl);
    
    card.appendChild(header);
    
    const featuresList = document.createElement('ul');
    featuresList.className = 'plan-features';
    plan.features.forEach(feature => {
      const li = document.createElement('li');
      li.textContent = feature;
      featuresList.appendChild(li);
    });
    card.appendChild(featuresList);
    
    const button = document.createElement('button');
    if (isCurrent) {
      button.className = 'btn btn-outline';
      button.disabled = true;
      button.textContent = 'Current Plan';
    } else {
      button.className = `btn ${isUpgrade ? 'btn-primary' : 'btn-outline'}`;
      button.dataset.testid = `button-select-${plan.id}`;
      button.textContent = `${isUpgrade ? 'Upgrade' : 'Switch'} to ${plan.name}`;
      button.addEventListener('click', () => selectPlanUpgrade(plan.id));
    }
    card.appendChild(button);
    
    grid.appendChild(card);
  });
}

function getPlanRank(planId) {
  const ranks = { 'starter': 1, 'pro': 2, 'enterprise': 3 };
  return ranks[planId] || 0;
}

function updatePaymentHistory() {
  const historyBody = document.getElementById('history-body');
  const history = currentSubscription?.billingHistory || [];
  
  if (!history.length) {
    historyBody.innerHTML = `
      <tr>
        <td colspan="4" class="loading-text">No payment history yet</td>
      </tr>
    `;
    return;
  }

  historyBody.textContent = '';
  
  history.forEach(entry => {
    let description = '';
    let amount = '--';
    
    if (entry.type === 'plan_change') {
      description = `Plan change: ${entry.fromPlan} → ${entry.toPlan}`;
      amount = formatCurrency(entry.amount, entry.currency);
    } else if (entry.type === 'cancellation') {
      description = 'Subscription cancellation';
    } else if (entry.type === 'payment') {
      description = `Monthly subscription - ${entry.plan}`;
      amount = formatCurrency(entry.amount, entry.currency);
    }

    const tr = document.createElement('tr');
    
    const dateTd = document.createElement('td');
    dateTd.textContent = formatDate(entry.date);
    tr.appendChild(dateTd);
    
    const descTd = document.createElement('td');
    descTd.textContent = description;
    tr.appendChild(descTd);
    
    const amountTd = document.createElement('td');
    amountTd.textContent = amount;
    tr.appendChild(amountTd);
    
    const statusTd = document.createElement('td');
    const statusSpan = document.createElement('span');
    statusSpan.className = `plan-status ${entry.status === 'completed' ? 'active' : 'trial'}`;
    statusSpan.textContent = entry.status;
    statusTd.appendChild(statusSpan);
    tr.appendChild(statusTd);
    
    historyBody.appendChild(tr);
  });
}

// =============================================================================
// PLAN UPGRADE HANDLING
// =============================================================================

function selectPlanUpgrade(planId) {
  selectedUpgradePlan = availablePlans.find(p => p.id === planId);
  if (!selectedUpgradePlan) return;

  const currentPlan = currentSubscription?.planDetails;
  const isUpgrade = getPlanRank(planId) > getPlanRank(currentSubscription?.plan);
  
  const msgContainer = document.getElementById('upgrade-message');
  msgContainer.textContent = '';
  
  const line1 = document.createElement('span');
  line1.appendChild(document.createTextNode(`You are about to ${isUpgrade ? 'upgrade' : 'switch'} from `));
  const fromPlan = document.createElement('strong');
  fromPlan.textContent = currentPlan?.name || 'Starter';
  line1.appendChild(fromPlan);
  line1.appendChild(document.createTextNode(' to '));
  const toPlan = document.createElement('strong');
  toPlan.textContent = selectedUpgradePlan.name;
  line1.appendChild(toPlan);
  line1.appendChild(document.createTextNode('.'));
  msgContainer.appendChild(line1);
  
  msgContainer.appendChild(document.createElement('br'));
  msgContainer.appendChild(document.createElement('br'));
  
  const line2 = document.createElement('span');
  line2.appendChild(document.createTextNode('Your new rate will be '));
  const price = document.createElement('strong');
  price.textContent = `${formatCurrency(selectedUpgradePlan.priceMonthly)}/month`;
  line2.appendChild(price);
  line2.appendChild(document.createTextNode('.'));
  msgContainer.appendChild(line2);
  
  if (isUpgrade) {
    msgContainer.appendChild(document.createElement('br'));
    msgContainer.appendChild(document.createElement('br'));
    msgContainer.appendChild(document.createTextNode('The change will take effect immediately.'));
  }
  
  document.getElementById('upgrade-modal').style.display = 'flex';
}

async function confirmUpgrade() {
  if (!selectedUpgradePlan) return;

  const confirmBtn = document.getElementById('confirm-upgrade');
  confirmBtn.textContent = 'Processing...';
  confirmBtn.disabled = true;

  try {
    const partnerId = getPartnerId();
    
    /*
     * STRIPE INTEGRATION PLACEHOLDER
     * ==============================
     * For real Stripe integration, you would:
     * 
     * 1. Call create-checkout-session to get a Stripe checkout URL
     * 2. Redirect user to Stripe checkout
     * 3. Handle success/cancel redirects
     * 
     * const response = await apiRequest('/create-checkout-session', {
     *   method: 'POST',
     *   body: JSON.stringify({ 
     *     partnerId, 
     *     planId: selectedUpgradePlan.id,
     *     billingPeriod: 'monthly'
     *   }),
     * });
     * window.location.href = response.url;
     */
    
    // For now, directly update the plan
    await apiRequest('/update-plan', {
      method: 'POST',
      body: JSON.stringify({
        partnerId,
        newPlanId: selectedUpgradePlan.id,
      }),
    });

    // Reload data
    await loadSubscriptionStatus();
    renderPlansGrid();
    
    closeModal();
    showSuccess(`Successfully upgraded to ${selectedUpgradePlan.name}!`);
  } catch (error) {
    console.error('Failed to upgrade plan:', error);
    showError('Failed to upgrade plan. Please try again.');
  } finally {
    confirmBtn.textContent = 'Confirm Upgrade';
    confirmBtn.disabled = false;
  }
}

async function cancelSubscription() {
  if (!confirm('Are you sure you want to cancel your subscription? Your access will continue until the end of your billing period.')) {
    return;
  }

  try {
    const partnerId = getPartnerId();
    
    await apiRequest('/cancel-subscription', {
      method: 'POST',
      body: JSON.stringify({ partnerId, immediate: false }),
    });

    await loadSubscriptionStatus();
    showSuccess('Subscription will cancel at end of billing period.');
  } catch (error) {
    console.error('Failed to cancel subscription:', error);
    showError('Failed to cancel subscription. Please try again.');
  }
}

// =============================================================================
// MODAL HANDLING
// =============================================================================

function closeModal() {
  document.getElementById('upgrade-modal').style.display = 'none';
  selectedUpgradePlan = null;
}

// =============================================================================
// NOTIFICATIONS
// =============================================================================

function showSuccess(message) {
  alert(message); // Replace with toast notification in production
}

function showError(message) {
  alert('Error: ' + message); // Replace with toast notification in production
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
  // Load data
  loadSubscriptionStatus();
  loadAvailablePlans();
  
  // Modal controls
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('cancel-upgrade').addEventListener('click', closeModal);
  document.getElementById('confirm-upgrade').addEventListener('click', confirmUpgrade);
  document.getElementById('upgrade-modal').addEventListener('click', (e) => {
    if (e.target.id === 'upgrade-modal') closeModal();
  });
  
  // Cancel subscription
  document.getElementById('cancel-btn').addEventListener('click', cancelSubscription);
  
  // Check for checkout success/cancel from URL
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('success') === 'true') {
    showSuccess('Payment successful! Your subscription is now active.');
  } else if (urlParams.get('canceled') === 'true') {
    showError('Checkout was canceled.');
  }
});
