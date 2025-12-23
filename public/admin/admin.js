/**
 * Admin Panel JavaScript
 * 
 * Handles authentication, data fetching, and UI rendering for the admin dashboard.
 * 
 * FUTURE ENHANCEMENTS:
 * - Add Chart.js integration for visual charts
 * - Add real-time WebSocket updates
 * - Add data export functionality
 * - Add filtering and sorting for partner list
 * - Add date range selection for metrics
 */

// =============================================================================
// CONFIGURATION
// =============================================================================

const API_BASE = '/api/admin';
const TOKEN_KEY = 'admin_token';
const ADMIN_KEY = 'admin_data';

// =============================================================================
// SECURITY UTILITIES
// =============================================================================

function escapeHtml(str) {
  if (str == null) return '';
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

// =============================================================================
// AUTH UTILITIES
// =============================================================================

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function setAdminData(admin) {
  localStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}

function getAdminData() {
  const data = localStorage.getItem(ADMIN_KEY);
  return data ? JSON.parse(data) : null;
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ADMIN_KEY);
}

function isAuthenticated() {
  return !!getToken();
}

// =============================================================================
// API UTILITIES
// =============================================================================

async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    clearAuth();
    showLoginScreen();
    throw new Error('Unauthorized');
  }

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// =============================================================================
// UI UTILITIES
// =============================================================================

function formatNumber(num) {
  if (num === null || num === undefined) return '--';
  return num.toLocaleString();
}

function formatDate(dateStr) {
  if (!dateStr) return 'Never';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function formatUptime(seconds) {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

function formatBytes(bytes) {
  if (!bytes) return '--';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function showLoginScreen() {
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('admin-dashboard').style.display = 'none';
}

function showDashboard() {
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('admin-dashboard').style.display = 'block';
  
  const admin = getAdminData();
  if (admin) {
    document.getElementById('admin-email').textContent = admin.email;
  }
}

// =============================================================================
// LOGIN HANDLING
// =============================================================================

async function handleLogin(email, password) {
  const loginBtn = document.getElementById('login-btn');
  const errorEl = document.getElementById('login-error');
  
  loginBtn.textContent = 'Logging in...';
  loginBtn.disabled = true;
  errorEl.textContent = '';

  try {
    const data = await apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    setToken(data.token);
    setAdminData(data.admin);
    showDashboard();
    loadAllData();
  } catch (error) {
    errorEl.textContent = error.message || 'Login failed';
  } finally {
    loginBtn.textContent = 'Login';
    loginBtn.disabled = false;
  }
}

function handleLogout() {
  clearAuth();
  showLoginScreen();
}

// =============================================================================
// DATA LOADING
// =============================================================================

async function loadGlobalMetrics() {
  try {
    const data = await apiRequest('/metrics/global');
    const metrics = data.metrics;

    document.getElementById('total-partners').textContent = formatNumber(metrics.totalPartners);
    document.getElementById('active-partners').textContent = formatNumber(metrics.activePartners);
    document.getElementById('total-scans').textContent = formatNumber(metrics.totalScans);
    document.getElementById('total-visits').textContent = formatNumber(metrics.totalVisits);
    document.getElementById('total-qr-codes').textContent = formatNumber(metrics.totalQrCodes);
    document.getElementById('total-categories').textContent = formatNumber(metrics.totalCategories);
  } catch (error) {
    console.error('Failed to load global metrics:', error);
  }
}

async function loadActivationFunnel() {
  try {
    const data = await apiRequest('/metrics/funnel');
    const funnel = data.funnel;
    const container = document.getElementById('activation-funnel');

    // Clear loading text
    container.innerHTML = '';

    // Render funnel bars
    /*
     * FUTURE: Replace this with a proper chart library
     * 
     * Example using Chart.js:
     * const ctx = document.getElementById('funnelChart').getContext('2d');
     * new Chart(ctx, {
     *   type: 'bar',
     *   data: {
     *     labels: funnel.map(f => f.stage),
     *     datasets: [{
     *       data: funnel.map(f => f.count),
     *       backgroundColor: 'rgba(59, 130, 246, 0.8)'
     *     }]
     *   },
     *   options: { indexAxis: 'y' }
     * });
     */
    
    funnel.forEach(stage => {
      const bar = document.createElement('div');
      bar.className = 'funnel-bar';

      const label = document.createElement('span');
      label.className = 'funnel-label';
      label.textContent = stage.stage;

      const progress = document.createElement('div');
      progress.className = 'funnel-progress';

      const fill = document.createElement('div');
      fill.className = 'funnel-fill';
      fill.style.width = `${parseFloat(stage.percentage) || 0}%`;

      const count = document.createElement('span');
      count.className = 'funnel-count';
      count.textContent = stage.count;

      const percentage = document.createElement('span');
      percentage.className = 'funnel-percentage';
      percentage.textContent = `${stage.percentage}%`;

      fill.appendChild(count);
      progress.appendChild(fill);
      bar.appendChild(label);
      bar.appendChild(progress);
      bar.appendChild(percentage);
      container.appendChild(bar);
    });
  } catch (error) {
    console.error('Failed to load funnel:', error);
    document.getElementById('activation-funnel').innerHTML = 
      '<p class="loading-text">Failed to load funnel data</p>';
  }
}

async function loadPartners() {
  try {
    const data = await apiRequest('/partners');
    const partners = data.partners;

    // Render leaderboard (sorted by scans)
    const leaderboardBody = document.getElementById('leaderboard-body');
    const sortedByScans = [...partners].sort((a, b) => b.totalScans - a.totalScans);
    
    leaderboardBody.innerHTML = sortedByScans.slice(0, 10).map((partner, idx) => `
      <tr>
        <td><strong>${idx + 1}</strong></td>
        <td>${escapeHtml(partner.name)}</td>
        <td><code>${escapeHtml(partner.subdomain)}</code></td>
        <td>${formatNumber(partner.totalScans)}</td>
        <td>${escapeHtml(partner.qrCodeCount)}</td>
        <td>${escapeHtml(partner.teamMemberCount)}</td>
        <td>
          <span class="status-badge ${partner.isActive ? 'status-active' : 'status-inactive'}">
            ${partner.isActive ? 'Active' : 'Inactive'}
          </span>
        </td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="viewPartnerDetails('${escapeHtml(partner.id)}')">
            View
          </button>
        </td>
      </tr>
    `).join('');

    // Render full partner list
    const partnersBody = document.getElementById('partners-body');
    partnersBody.innerHTML = partners.map(partner => {
      const onboarding = partner.onboardingStatus || {};
      const steps = [onboarding.brandingUploaded, onboarding.qrPrinted, onboarding.firstPlanCreated];
      const completed = steps.filter(Boolean).length;
      
      return `
        <tr>
          <td>${escapeHtml(partner.name)}</td>
          <td>${escapeHtml(partner.email)}</td>
          <td><code>${escapeHtml(partner.subdomain)}</code></td>
          <td>${formatDate(partner.createdAt)}</td>
          <td>${formatDate(partner.lastLoginAt)}</td>
          <td>
            <span class="status-badge ${partner.isActive ? 'status-active' : 'status-inactive'}">
              ${partner.isActive ? 'Active' : 'Inactive'}
            </span>
          </td>
          <td>
            <span class="onboarding-badge">${completed + 1}/4 steps</span>
          </td>
        </tr>
      `;
    }).join('');
  } catch (error) {
    console.error('Failed to load partners:', error);
    document.getElementById('leaderboard-body').innerHTML = 
      '<tr><td colspan="8" class="loading-text">Failed to load partners</td></tr>';
    document.getElementById('partners-body').innerHTML = 
      '<tr><td colspan="7" class="loading-text">Failed to load partners</td></tr>';
  }
}

async function loadSystemHealth() {
  try {
    const data = await apiRequest('/metrics/system');
    const system = data.system;

    // Overall status
    const statusBadge = document.getElementById('system-status-badge');
    statusBadge.textContent = system.status.charAt(0).toUpperCase() + system.status.slice(1);
    statusBadge.className = `system-status status-${system.status}`;

    // Uptime
    document.getElementById('server-uptime').textContent = formatUptime(system.uptime);

    // Memory
    document.getElementById('memory-usage').textContent = formatBytes(system.memoryUsage.heapUsed);

    // Node version
    document.getElementById('node-version').textContent = system.nodeVersion;

    // Services
    /*
     * FUTURE: Connect to real monitoring services
     * 
     * Example integrations:
     * - AWS CloudWatch: Use AWS SDK to fetch metrics
     * - Datadog: Embed Datadog dashboard or use API
     * - Prometheus: Query /metrics endpoint
     * - Custom health checks: Call internal health endpoints
     */
    
    const servicesGrid = document.getElementById('services-status');
    servicesGrid.replaceChildren();
    system.services.forEach(service => {
      const card = document.createElement('div');
      card.className = 'service-card';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'service-name';
      nameSpan.textContent = service.name;

      const statusDiv = document.createElement('div');
      statusDiv.className = 'service-status';

      const statusDot = document.createElement('span');
      statusDot.className = `status-dot ${service.status}`;

      const latencySpan = document.createElement('span');
      latencySpan.textContent = service.latency;

      statusDiv.appendChild(statusDot);
      statusDiv.appendChild(latencySpan);
      card.appendChild(nameSpan);
      card.appendChild(statusDiv);
      servicesGrid.appendChild(card);
    });
  } catch (error) {
    console.error('Failed to load system health:', error);
  }
}

async function viewPartnerDetails(partnerId) {
  try {
    const data = await apiRequest(`/metrics/partner/${partnerId}`);
    const { partner, analytics, onboarding, qrCodes, teamMembers } = data;

    document.getElementById('modal-partner-name').textContent = partner.name;
    
    const modalBody = document.getElementById('modal-body');
    modalBody.innerHTML = `
      <div class="modal-section">
        <h3>Partner Info</h3>
        <p><strong>Email:</strong> ${escapeHtml(partner.email)}</p>
        <p><strong>Subdomain:</strong> <code>${escapeHtml(partner.subdomain)}</code></p>
        <p><strong>Created:</strong> ${escapeHtml(formatDate(partner.createdAt))}</p>
        <p><strong>Last Login:</strong> ${escapeHtml(formatDate(partner.lastLoginAt))}</p>
      </div>
      
      <div class="modal-section">
        <h3>Analytics</h3>
        <div class="modal-grid">
          <div class="modal-stat">
            <span class="modal-stat-value">${escapeHtml(analytics.totalQrCodes)}</span>
            <span class="modal-stat-label">QR Codes</span>
          </div>
          <div class="modal-stat">
            <span class="modal-stat-value">${escapeHtml(formatNumber(analytics.totalScans))}</span>
            <span class="modal-stat-label">Total Scans</span>
          </div>
          <div class="modal-stat">
            <span class="modal-stat-value">${escapeHtml(analytics.teamMemberCount)}</span>
            <span class="modal-stat-label">Team Members</span>
          </div>
          <div class="modal-stat">
            <span class="modal-stat-value">~${escapeHtml(formatNumber(analytics.estimatedVisits))}</span>
            <span class="modal-stat-label">Est. Visits</span>
          </div>
        </div>
      </div>
      
      <div class="modal-section">
        <h3>Onboarding Progress (${escapeHtml(onboarding.percentComplete)}%)</h3>
        <div class="funnel-bar">
          <span class="funnel-label">Progress</span>
          <div class="funnel-progress">
            <div class="funnel-fill" style="width: ${Math.min(100, Math.max(0, Number(onboarding.percentComplete) || 0))}%"></div>
          </div>
          <span class="funnel-percentage">${escapeHtml(onboarding.completedSteps)}/${escapeHtml(onboarding.totalSteps)}</span>
        </div>
        <ul style="margin-top: 0.5rem; padding-left: 1.25rem;">
          ${Object.entries(onboarding.status).map(([step, done]) => `
            <li style="color: ${done ? 'var(--success-color)' : 'var(--text-secondary)'}">
              ${done ? '✓' : '○'} ${escapeHtml(step.replace(/([A-Z])/g, ' $1').trim())}
            </li>
          `).join('')}
        </ul>
      </div>
      
      ${qrCodes.length > 0 ? `
        <div class="modal-section">
          <h3>QR Codes (${escapeHtml(qrCodes.length)})</h3>
          <table class="data-table" style="font-size: 0.8rem;">
            <thead>
              <tr>
                <th>Label</th>
                <th>Short Code</th>
                <th>Scans</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${qrCodes.map(qr => `
                <tr>
                  <td>${escapeHtml(qr.label)}</td>
                  <td><code>${escapeHtml(qr.shortCode)}</code></td>
                  <td>${escapeHtml(qr.scanCount)}</td>
                  <td>
                    <span class="status-badge ${qr.isActive ? 'status-active' : 'status-inactive'}">
                      ${qr.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
      
      ${teamMembers.length > 0 ? `
        <div class="modal-section">
          <h3>Team Members (${escapeHtml(teamMembers.length)})</h3>
          <table class="data-table" style="font-size: 0.8rem;">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${teamMembers.map(tm => `
                <tr>
                  <td>${escapeHtml(tm.name)}</td>
                  <td>${escapeHtml(tm.email)}</td>
                  <td>${escapeHtml(tm.role)}</td>
                  <td>${escapeHtml(tm.inviteStatus)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    `;

    document.getElementById('partner-modal').style.display = 'flex';
  } catch (error) {
    console.error('Failed to load partner details:', error);
    alert('Failed to load partner details');
  }
}

function closeModal() {
  document.getElementById('partner-modal').style.display = 'none';
}

async function loadRevenueMetrics() {
  try {
    /*
     * STRIPE INTEGRATION PLACEHOLDER
     * ==============================
     * For real Stripe data, you would call the Stripe API:
     * 
     * const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
     * 
     * // Get MRR from active subscriptions
     * const subscriptions = await stripe.subscriptions.list({ status: 'active' });
     * const mrr = subscriptions.data.reduce((sum, sub) => 
     *   sum + sub.items.data[0].price.unit_amount / 100, 0);
     * 
     * // Get invoice data for churn calculation
     * const invoices = await stripe.invoices.list({ limit: 100 });
     * 
     * See: https://stripe.com/docs/api/subscriptions
     */
    
    const response = await fetch('/api/billing/revenue-metrics');
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to load revenue metrics');
    }

    const metrics = data.metrics;

    // Update MRR and ARR
    document.getElementById('mrr').textContent = formatCurrency(metrics.mrr);
    document.getElementById('arr').textContent = formatCurrency(metrics.arr);
    
    // Update LTV and Churn
    document.getElementById('ltv').textContent = formatCurrency(metrics.ltv);
    document.getElementById('churn-rate').textContent = `${metrics.churnRate}%`;
    
    // Update subscription counts
    document.getElementById('active-subscriptions').textContent = formatNumber(metrics.activeSubscriptions);
    document.getElementById('trial-count').textContent = formatNumber(metrics.trialCount);

    // Render revenue by tier using safe DOM methods
    const tierContainer = document.getElementById('revenue-by-tier');
    tierContainer.textContent = '';
    
    const heading = document.createElement('h3');
    heading.textContent = 'Revenue by Plan';
    tierContainer.appendChild(heading);
    
    const tierGrid = document.createElement('div');
    tierGrid.className = 'tier-grid';
    
    for (const [tier, tierData] of Object.entries(metrics.revenueByTier)) {
      const tierCard = document.createElement('div');
      tierCard.className = 'tier-card';
      tierCard.dataset.testid = `card-tier-${tier}`;
      
      const tierHeader = document.createElement('div');
      tierHeader.className = 'tier-header';
      
      const tierName = document.createElement('span');
      tierName.className = 'tier-name';
      tierName.textContent = tier.charAt(0).toUpperCase() + tier.slice(1);
      
      const tierCount = document.createElement('span');
      tierCount.className = 'tier-count';
      tierCount.textContent = `${tierData.count} partners`;
      
      tierHeader.appendChild(tierName);
      tierHeader.appendChild(tierCount);
      
      const tierMrr = document.createElement('div');
      tierMrr.className = 'tier-mrr';
      tierMrr.textContent = `${formatCurrency(tierData.mrr)}/mo`;
      
      tierCard.appendChild(tierHeader);
      tierCard.appendChild(tierMrr);
      tierGrid.appendChild(tierCard);
    }
    
    tierContainer.appendChild(tierGrid);
  } catch (error) {
    console.error('Failed to load revenue metrics:', error);
    const tierContainer = document.getElementById('revenue-by-tier');
    tierContainer.textContent = '';
    const errorMsg = document.createElement('p');
    errorMsg.className = 'loading-text';
    errorMsg.textContent = 'Failed to load revenue data';
    tierContainer.appendChild(errorMsg);
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);
}

async function loadTrialMetrics() {
  try {
    /*
     * AUTOMATED REMINDER INTEGRATION PLACEHOLDER
     * ==========================================
     * To add automated trial reminders:
     * 
     * 1. EMAIL REMINDERS (SendGrid/Mailgun):
     *    - Set up cron job to query partners with expiring trials
     *    - Send reminder emails 3 days, 1 day before expiry
     *    - Send "trial expired" email on expiration
     * 
     * 2. SMS REMINDERS (Twilio):
     *    - Integrate Twilio for SMS notifications
     *    - Requires phone number in partner schema
     * 
     * See server/middleware/checkTrial.ts for integration details
     */
    
    const response = await fetch('/api/billing/trial-metrics');
    const data = await response.json();
    
    if (!data.success) {
      throw new Error(data.error || 'Failed to load trial metrics');
    }

    const metrics = data.metrics;

    document.getElementById('partners-in-trial').textContent = formatNumber(metrics.inTrial);
    document.getElementById('expired-trials').textContent = formatNumber(metrics.expiredTrials);
    document.getElementById('trial-conversions').textContent = formatNumber(metrics.conversions);
    document.getElementById('conversion-rate').textContent = `${metrics.conversionRate}%`;
  } catch (error) {
    console.error('Failed to load trial metrics:', error);
  }
}

async function loadScalingMetrics() {
  /**
   * ==========================================================================
   * SCALING & LOAD BALANCER METRICS
   * ==========================================================================
   * 
   * In production with multiple instances behind a load balancer:
   * 
   * 1. KUBERNETES / ECS:
   *    - Query Kubernetes API or ECS API for pod/task count
   *    - Aggregate metrics from all instances via Prometheus
   * 
   * 2. AWS ALB + CLOUDWATCH:
   *    - Query CloudWatch for RequestCount, TargetResponseTime
   *    - Query ALB for healthy host count
   * 
   * 3. PM2 CLUSTER:
   *    - Query PM2 API for worker status
   *    - Aggregate metrics from each worker
   * 
   * 4. REDIS CLUSTER:
   *    - Query Redis for cluster info
   *    - Display replication status
   * 
   * ==========================================================================
   */
  
  const token = getToken();
  if (!token) {
    document.getElementById('nodes-list').innerHTML = '<p class="error-text">Authentication required</p>';
    return;
  }
  
  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  };
  
  try {
    // Fetch scaling status with authentication
    const statusResponse = await fetch('/api/scaling/status', { headers });
    if (!statusResponse.ok) {
      throw new Error(`Status request failed: ${statusResponse.status}`);
    }
    const statusData = await statusResponse.json();
    
    // Fetch performance metrics with authentication
    const metricsResponse = await fetch('/api/scaling/metrics', { headers });
    if (!metricsResponse.ok) {
      throw new Error(`Metrics request failed: ${metricsResponse.status}`);
    }
    const metricsData = await metricsResponse.json();
    
    // Update scaling metrics
    document.getElementById('instance-count').textContent = statusData.scaling?.totalInstances || 1;
    document.getElementById('requests-per-minute').textContent = metricsData.throughput?.requestsPerMinute || 0;
    document.getElementById('avg-response-time').textContent = metricsData.performance?.avgResponseTimeFormatted || '--';
    document.getElementById('error-rate').textContent = metricsData.requests?.errorRate || '0%';
    document.getElementById('cache-size').textContent = metricsData.cache?.size || 0;
    document.getElementById('cache-memory').textContent = metricsData.cache?.memoryUsage || '--';
    
    // Update nodes list
    const nodesList = document.getElementById('nodes-list');
    if (statusData.scaling?.instances && statusData.scaling.instances.length > 0) {
      nodesList.innerHTML = statusData.scaling.instances.map(instance => `
        <div class="node-card">
          <div class="node-status status-${escapeHtml(instance.status)}">${escapeHtml(instance.status)}</div>
          <div class="node-info">
            <span class="node-id">${escapeHtml(instance.id)}</span>
            <span class="node-region">${escapeHtml(instance.region)}</span>
          </div>
          <div class="node-health">
            <span class="health-label">Last Check:</span>
            <span>${escapeHtml(new Date(instance.lastHealthCheck).toLocaleTimeString())}</span>
          </div>
        </div>
      `).join('');
    } else {
      nodesList.innerHTML = `
        <div class="node-card">
          <div class="node-status status-healthy">healthy</div>
          <div class="node-info">
            <span class="node-id">${escapeHtml(statusData.instance?.id || 'primary')}</span>
            <span class="node-region">Single Instance</span>
          </div>
          <div class="node-health">
            <span class="health-label">Uptime:</span>
            <span>${escapeHtml(statusData.instance?.uptimeFormatted || '--')}</span>
          </div>
        </div>
      `;
    }
  } catch (error) {
    console.error('Failed to load scaling metrics:', error);
    document.getElementById('nodes-list').innerHTML = '<p class="error-text">Failed to load scaling data</p>';
  }
}

function loadAllData() {
  loadGlobalMetrics();
  loadRevenueMetrics();
  loadTrialMetrics();
  loadActivationFunnel();
  loadPartners();
  loadSystemHealth();
  loadScalingMetrics();
}

// =============================================================================
// EVENT LISTENERS
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {
  // Login form
  document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    handleLogin(email, password);
  });

  // Logout button
  document.getElementById('logout-btn').addEventListener('click', handleLogout);

  // Modal close
  document.getElementById('close-modal').addEventListener('click', closeModal);
  document.getElementById('partner-modal').addEventListener('click', (e) => {
    if (e.target.id === 'partner-modal') closeModal();
  });

  // Check auth state on load
  if (isAuthenticated()) {
    showDashboard();
    loadAllData();
  } else {
    showLoginScreen();
  }
});

// Auto-refresh data every 60 seconds
setInterval(() => {
  if (isAuthenticated()) {
    loadAllData();
  }
}, 60000);
