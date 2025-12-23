/**
 * Recommendations Dashboard JavaScript
 * 
 * Fetches and displays AI-powered recommendations for partners.
 * 
 * =============================================================================
 * FUTURE AI INTEGRATION POINTS
 * =============================================================================
 * 
 * 1. Real-time AI Analysis:
 *    - Connect to OpenAI Streaming API for live analysis
 *    - Show "AI is thinking..." animation during generation
 *    - Display recommendations as they're generated
 * 
 * 2. Personalized Insights:
 *    - Use embeddings to find similar successful partners
 *    - Generate personalized suggestions based on peer performance
 *    - A/B test recommendation copy for better engagement
 * 
 * 3. Predictive Analytics:
 *    - Use ML models to predict which actions will have highest impact
 *    - Score recommendations based on historical conversion data
 *    - Prioritize based on partner's specific context
 * 
 * 4. Natural Language Interface:
 *    - Add chat interface for asking questions about recommendations
 *    - Use GPT-4 to explain recommendations in more detail
 *    - Allow partners to ask "Why should I do this?"
 * 
 * Example implementation with OpenAI:
 * ```javascript
 * async function getAIInsights(recommendations, partnerData) {
 *   const response = await fetch('/api/ai/insights', {
 *     method: 'POST',
 *     headers: { 'Content-Type': 'application/json' },
 *     body: JSON.stringify({ recommendations, partnerData })
 *   });
 *   return response.json();
 * }
 * ```
 * =============================================================================
 */

// Configuration
const API_BASE = '/api/analytics';
const PARTNER_TOKEN_KEY = 'partner_token';
const PARTNER_DATA_KEY = 'partner_data';

// Get partner data from localStorage
function getPartnerData() {
  const data = localStorage.getItem(PARTNER_DATA_KEY);
  return data ? JSON.parse(data) : null;
}

function getToken() {
  return localStorage.getItem(PARTNER_TOKEN_KEY);
}

// API request helper
async function apiRequest(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    window.location.href = '/partner/login';
    throw new Error('Unauthorized');
  }

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// State
let allRecommendations = [];
let currentFilter = 'all';

// Initialize page
async function init() {
  const partner = getPartnerData();
  
  if (!partner) {
    window.location.href = '/partner/login';
    return;
  }

  document.getElementById('partner-name').textContent = partner.name;
  
  await loadRecommendations(partner.id);
  setupFilterTabs();
}

// Load recommendations from API
async function loadRecommendations(partnerId) {
  try {
    showLoading(true);
    
    const data = await apiRequest(`${API_BASE}/recommendations/${partnerId}`);
    
    allRecommendations = data.recommendations;
    
    // Update summary
    updateSummary(data.summary);
    
    // Generate AI summary text
    generateAISummary(data.summary, data.partnerName);
    
    // Render recommendations
    renderRecommendations(allRecommendations);
    
    showLoading(false);
    
    if (allRecommendations.length === 0) {
      document.getElementById('empty-state').style.display = 'block';
      document.getElementById('content').style.display = 'none';
    } else {
      document.getElementById('empty-state').style.display = 'none';
      document.getElementById('content').style.display = 'block';
    }
  } catch (error) {
    console.error('Failed to load recommendations:', error);
    showLoading(false);
    const container = document.getElementById('recommendations-list');
    container.innerHTML = '';
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = `
      <div class="empty-icon">&#x26A0;</div>
      <h2 class="empty-title">Unable to Load Recommendations</h2>
      <p class="empty-text"></p>
    `;
    emptyState.querySelector('.empty-text').textContent = error.message || 'Please try again later.';
    container.appendChild(emptyState);
    document.getElementById('content').style.display = 'block';
  }
}

// Update summary cards
function updateSummary(summary) {
  document.getElementById('total-count').textContent = summary.total;
  document.getElementById('high-count').textContent = summary.high;
  document.getElementById('medium-count').textContent = summary.medium;
  document.getElementById('low-count').textContent = summary.low;
}

// Generate AI-style summary text
// FUTURE: Replace with actual AI-generated summary from OpenAI/Claude
function generateAISummary(summary, partnerName) {
  let summaryText = '';
  
  if (summary.high > 0) {
    summaryText = `I've identified ${summary.high} high-priority action${summary.high > 1 ? 's' : ''} that could significantly improve your engagement. `;
  }
  
  if (summary.byType.engagement > 0) {
    summaryText += `Your engagement metrics show opportunities for improvement. `;
  }
  
  if (summary.byType.onboarding > 0) {
    summaryText += `Completing your onboarding steps will help you get the most out of the platform. `;
  }
  
  if (summary.byType.content > 0) {
    summaryText += `Adding more content will help keep visitors engaged longer. `;
  }
  
  if (summary.total === 0) {
    summaryText = `Great job, ${partnerName}! Your setup looks optimal and your engagement metrics are healthy. Keep monitoring your dashboard for new insights.`;
  } else {
    summaryText += `Focus on the high-priority items first for maximum impact.`;
  }
  
  document.getElementById('ai-summary').textContent = summaryText;
}

// Render recommendations list
function renderRecommendations(recommendations) {
  const container = document.getElementById('recommendations-list');
  
  if (recommendations.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">&#128269;</div>
        <h2 class="empty-title">No Recommendations Found</h2>
        <p class="empty-text">No recommendations match this filter.</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = recommendations.map(rec => `
    <div class="recommendation-card priority-${escapeAttr(rec.priority)}" data-type="${escapeAttr(rec.type)}" data-testid="card-recommendation-${escapeAttr(rec.id)}">
      <div class="rec-header">
        <h3 class="rec-title">${escapeHtml(rec.title)}</h3>
        <div class="rec-badges">
          <span class="rec-badge priority-${escapeAttr(rec.priority)}">${escapeHtml(rec.priority)}</span>
          <span class="rec-badge type">${formatType(rec.type)}</span>
          ${rec.aiGenerated ? '<span class="rec-badge type">AI</span>' : ''}
        </div>
      </div>
      <p class="rec-description">${escapeHtml(rec.description)}</p>
      <div class="rec-footer">
        <div class="rec-left">
          ${rec.metric ? `
            <div class="rec-metrics">
              <div class="rec-metric">
                <span class="metric-label">${escapeHtml(rec.metric)}</span>
                <span class="metric-value">${escapeHtml(rec.metricValue !== undefined ? String(rec.metricValue) : '--')}${rec.metric.includes('Rate') || rec.metric.includes('Depth') ? '%' : ''}</span>
              </div>
            </div>
          ` : ''}
          ${rec.impact ? `<div class="rec-impact">${escapeHtml(rec.impact)}</div>` : ''}
        </div>
        ${rec.actionUrl ? `
          <a href="${sanitizeUrl(rec.actionUrl)}" class="rec-action" data-testid="link-action-${escapeAttr(rec.id)}">
            ${escapeHtml(rec.actionLabel || 'Take Action')}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </a>
        ` : ''}
      </div>
    </div>
  `).join('');
}

// Setup filter tabs
function setupFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tab');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active state
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Filter recommendations
      currentFilter = tab.dataset.filter;
      const filtered = currentFilter === 'all' 
        ? allRecommendations 
        : allRecommendations.filter(r => r.type === currentFilter);
      
      renderRecommendations(filtered);
    });
  });
}

// Helper functions
function showLoading(show) {
  document.getElementById('loading-state').style.display = show ? 'block' : 'none';
}

function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function escapeAttr(value) {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&"'<>]/g, c => ({
    '&': '&amp;', '"': '&quot;', "'": '&#39;', '<': '&lt;', '>': '&gt;'
  }[c]));
}

function sanitizeUrl(url) {
  if (!url) return '';
  const trimmed = url.trim().toLowerCase();
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('data:') || trimmed.startsWith('vbscript:')) {
    return '';
  }
  return escapeAttr(url);
}

function formatType(type) {
  const types = {
    engagement: 'Engagement',
    content: 'Content',
    category: 'Category',
    onboarding: 'Onboarding',
    upgrade: 'Upgrade',
    general: 'General',
  };
  return types[type] || type;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
