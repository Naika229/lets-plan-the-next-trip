/**
 * Marketplace Dashboard JavaScript
 * 
 * Handles fetching, filtering, previewing, and installing marketplace items.
 * 
 * =============================================================================
 * FUTURE PAYMENT INTEGRATION
 * =============================================================================
 * 
 * For premium items, integrate Stripe payment:
 * 
 * 1. Include Stripe.js in your HTML:
 *    <script src="https://js.stripe.com/v3/"></script>
 * 
 * 2. Initialize Stripe:
 *    const stripe = Stripe(STRIPE_PUBLISHABLE_KEY);
 * 
 * 3. Create checkout session for premium items:
 *    async function purchaseItem(itemId) {
 *      const response = await fetch('/api/marketplace/checkout', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({ itemId, partnerId })
 *      });
 *      const { sessionId, url } = await response.json();
 *      
 *      // Option 1: Redirect to Stripe hosted checkout
 *      window.location.href = url;
 *      
 *      // Option 2: Use Stripe.js redirect
 *      // await stripe.redirectToCheckout({ sessionId });
 *    }
 * 
 * 4. Handle success/cancel URLs:
 *    On page load, check URL params for success/canceled status
 *    and show appropriate messages.
 * 
 * 5. For subscription-based add-ons:
 *    Use Stripe Billing with recurring prices:
 *    - Create subscription instead of one-time payment
 *    - Handle subscription lifecycle events via webhooks
 *    - Sync subscription status with partner account
 * 
 * =============================================================================
 */

// Configuration
const API_BASE = '/api/marketplace';
const PARTNER_TOKEN_KEY = 'partner_token';
const PARTNER_DATA_KEY = 'partner_data';

// State
let allItems = [];
let filteredItems = [];
let currentItem = null;
let filters = {
  type: 'all',
  price: 'all',
  search: '',
};

// Type icons for display (static SVG content only)
const TYPE_ICONS = {
  template: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
  theme: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20"/></svg>',
  media: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
  category_pack: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>',
  addon: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
};
const VALID_ICON_TYPES = Object.keys(TYPE_ICONS);

function getTypeIconSafe(type) {
  if (VALID_ICON_TYPES.includes(type)) {
    return TYPE_ICONS[type];
  }
  return '';
}

// Create SVG element safely from trusted static content
function createTypeIconElement(type) {
  const container = document.createElement('span');
  if (VALID_ICON_TYPES.includes(type)) {
    const template = document.createElement('template');
    template.innerHTML = TYPE_ICONS[type];
    container.appendChild(template.content.cloneNode(true));
  }
  return container;
}

// Get partner data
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

// Initialize page
async function init() {
  setupEventListeners();
  checkUrlParams();
  await loadMarketplaceItems();
}

// Check URL params for success/cancel messages
function checkUrlParams() {
  const urlParams = new URLSearchParams(window.location.search);
  
  if (urlParams.get('success') === 'true') {
    showToast('Item installed successfully!', 'success');
    // Clean up URL
    window.history.replaceState({}, '', '/dashboard/marketplace.html');
  }
  
  if (urlParams.get('canceled') === 'true') {
    showToast('Purchase canceled', 'error');
    window.history.replaceState({}, '', '/dashboard/marketplace.html');
  }
  
  if (urlParams.get('filter') === 'installed') {
    // Load installed items only
    loadInstalledItems();
  }
}

// Setup event listeners
function setupEventListeners() {
  // Type filters
  document.querySelectorAll('#type-filters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#type-filters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filters.type = btn.dataset.type;
      applyFilters();
    });
  });
  
  // Price filters
  document.querySelectorAll('#price-filters .filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#price-filters .filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filters.price = btn.dataset.price;
      applyFilters();
    });
  });
  
  // Search
  const searchInput = document.getElementById('search-input');
  let searchTimeout;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
      filters.search = e.target.value;
      applyFilters();
    }, 300);
  });
  
  // Modal close
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  
  // Install button
  document.getElementById('install-btn').addEventListener('click', handleInstall);
  
  // Escape key to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// Load marketplace items
async function loadMarketplaceItems() {
  showLoading(true);
  
  try {
    const response = await apiRequest('');
    allItems = response.items || [];
    applyFilters();
  } catch (error) {
    console.error('Failed to load marketplace:', error);
    showToast('Failed to load marketplace items', 'error');
  } finally {
    showLoading(false);
  }
}

// Load installed items only
async function loadInstalledItems() {
  const partner = getPartnerData();
  if (!partner) return;
  
  showLoading(true);
  
  try {
    const response = await apiRequest(`/installed/${partner.id}`);
    allItems = response.items || [];
    filteredItems = allItems;
    renderItems();
  } catch (error) {
    console.error('Failed to load installed items:', error);
  } finally {
    showLoading(false);
  }
}

// Apply filters
function applyFilters() {
  filteredItems = allItems.filter(item => {
    // Type filter
    if (filters.type !== 'all' && item.type !== filters.type) {
      return false;
    }
    
    // Price filter
    if (filters.price !== 'all' && item.priceTier !== filters.price) {
      return false;
    }
    
    // Search filter
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const matchesTitle = item.title.toLowerCase().includes(search);
      const matchesDesc = item.description.toLowerCase().includes(search);
      if (!matchesTitle && !matchesDesc) {
        return false;
      }
    }
    
    return true;
  });
  
  renderItems();
}

// Render items grid
function renderItems() {
  const grid = document.getElementById('items-grid');
  const emptyState = document.getElementById('empty-state');
  
  if (filteredItems.length === 0) {
    grid.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  
  grid.innerHTML = '';
  
  filteredItems.forEach(item => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.itemId = item.id;
    card.dataset.testid = `card-item-${item.id}`;
    
    const imageDiv = document.createElement('div');
    imageDiv.className = 'item-image';
    imageDiv.innerHTML = getTypeIconSafe(item.type);
    
    const typeBadge = document.createElement('span');
    typeBadge.className = `item-badge badge-${item.type}`;
    typeBadge.textContent = formatType(item.type);
    imageDiv.appendChild(typeBadge);
    
    const priceBadge = document.createElement('span');
    priceBadge.className = `price-badge ${item.priceTier === 'free' ? 'price-free' : 'price-premium'}`;
    priceBadge.textContent = item.priceTier === 'free' ? 'Free' : '$' + item.price;
    imageDiv.appendChild(priceBadge);
    
    if (item.featured) {
      const star = document.createElement('span');
      star.className = 'featured-star';
      star.innerHTML = '&#9733;';
      imageDiv.appendChild(star);
    }
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'item-content';
    
    const title = document.createElement('h3');
    title.className = 'item-title';
    title.textContent = item.title;
    
    const description = document.createElement('p');
    description.className = 'item-description';
    description.textContent = item.description;
    
    const footer = document.createElement('div');
    footer.className = 'item-footer';
    
    const priceSpan = document.createElement('span');
    priceSpan.className = `item-price ${item.priceTier === 'free' ? 'free' : ''}`;
    priceSpan.textContent = item.priceTier === 'free' ? 'Free' : '$' + item.price;
    
    const previewBtn = document.createElement('button');
    previewBtn.className = 'btn btn-primary';
    previewBtn.dataset.testid = `button-preview-${item.id}`;
    previewBtn.textContent = 'Preview';
    
    footer.appendChild(priceSpan);
    footer.appendChild(previewBtn);
    
    contentDiv.appendChild(title);
    contentDiv.appendChild(description);
    contentDiv.appendChild(footer);
    
    card.appendChild(imageDiv);
    card.appendChild(contentDiv);
    
    grid.appendChild(card);
  });
  
  // Add click handlers
  grid.querySelectorAll('.item-card').forEach(card => {
    card.addEventListener('click', () => {
      const itemId = card.dataset.itemId;
      const item = allItems.find(i => i.id === itemId);
      if (item) openPreviewModal(item);
    });
  });
}

// Format type for display
function formatType(type) {
  const labels = {
    template: 'Template',
    theme: 'Theme',
    media: 'Media',
    category_pack: 'Categories',
    addon: 'Add-on',
  };
  return labels[type] || type;
}

// Open preview modal
function openPreviewModal(item) {
  currentItem = item;
  
  document.getElementById('modal-title').textContent = item.title;
  document.getElementById('modal-description').textContent = item.description;
  
  // Set image placeholder using safe DOM methods
  const modalImage = document.getElementById('modal-image');
  modalImage.textContent = '';
  modalImage.appendChild(createTypeIconElement(item.type));
  
  // Set price
  const priceEl = document.getElementById('modal-price');
  if (item.priceTier === 'free') {
    priceEl.textContent = 'Free';
    priceEl.className = 'modal-price free';
  } else {
    priceEl.textContent = '$' + item.price;
    priceEl.className = 'modal-price premium';
  }
  
  // Set features based on item type
  const featuresEl = document.getElementById('modal-features');
  const featureList = document.getElementById('feature-list');
  
  let features = [];
  if (item.content) {
    if (item.content.features) {
      features = item.content.features;
    } else if (item.content.sections) {
      features = item.content.sections.map(s => `${s.charAt(0).toUpperCase() + s.slice(1)} section`);
    } else if (item.content.categories) {
      features = item.content.categories.map(c => c.name);
    } else if (item.content.images) {
      features = [`${item.content.imageCount} high-resolution images`, `${item.content.resolution} quality`, `${item.content.license} license`];
    } else if (item.content.colors) {
      features = Object.keys(item.content.colors).map(c => `${c.charAt(0).toUpperCase() + c.slice(1)} color`);
    }
  }
  
  if (features.length > 0) {
    featuresEl.style.display = 'block';
    featureList.textContent = '';
    features.forEach(f => {
      const li = document.createElement('li');
      li.textContent = f;
      featureList.appendChild(li);
    });
  } else {
    featuresEl.style.display = 'none';
  }
  
  // Update install button
  const installBtn = document.getElementById('install-btn');
  if (item.priceTier === 'premium' && item.price > 0) {
    installBtn.textContent = `Purchase for $${item.price}`;
    installBtn.className = 'btn btn-primary';
  } else {
    installBtn.textContent = 'Install Now';
    installBtn.className = 'btn btn-success';
  }
  
  document.getElementById('modal-overlay').classList.add('active');
}

// Close modal
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
  currentItem = null;
}

// Handle install
async function handleInstall() {
  if (!currentItem) return;
  
  const partner = getPartnerData();
  if (!partner) {
    showToast('Please log in to install items', 'error');
    return;
  }
  
  const installBtn = document.getElementById('install-btn');
  const originalText = installBtn.textContent;
  
  try {
    installBtn.disabled = true;
    installBtn.textContent = 'Installing...';
    
    // =========================================================================
    // PAYMENT INTEGRATION POINT
    // =========================================================================
    // For premium items, redirect to payment:
    //
    // if (currentItem.priceTier === 'premium' && currentItem.price > 0) {
    //   const checkoutResponse = await apiRequest('/checkout', {
    //     method: 'POST',
    //     body: JSON.stringify({
    //       itemId: currentItem.id,
    //       partnerId: partner.id,
    //     }),
    //   });
    //   
    //   if (checkoutResponse.url) {
    //     window.location.href = checkoutResponse.url;
    //     return;
    //   }
    // }
    // =========================================================================
    
    const response = await apiRequest('/install', {
      method: 'POST',
      body: JSON.stringify({
        itemId: currentItem.id,
        partnerId: partner.id,
      }),
    });
    
    if (response.success) {
      showToast(`${currentItem.title} installed successfully!`, 'success');
      closeModal();
    } else if (response.requiresPayment) {
      // FUTURE: Redirect to payment
      showToast('Premium items require payment. Payment integration coming soon!', 'error');
    }
  } catch (error) {
    console.error('Install error:', error);
    if (error.message.includes('already installed')) {
      showToast('Item is already installed', 'error');
    } else {
      showToast('Failed to install item: ' + error.message, 'error');
    }
  } finally {
    installBtn.disabled = false;
    installBtn.textContent = originalText;
  }
}

// Show/hide loading
function showLoading(show) {
  document.getElementById('loading').style.display = show ? 'flex' : 'none';
  document.getElementById('items-grid').style.display = show ? 'none' : 'grid';
}

// Show toast notification
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
