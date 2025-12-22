/**
 * Partner Page Configuration JavaScript
 * 
 * Handles partner page settings, branding, and SEO configuration.
 * 
 * =============================================================================
 * AI SEO CONTENT INTEGRATION POINTS
 * =============================================================================
 * 
 * The AI Content Generator can enhance partner pages with SEO-optimized content:
 * 
 * 1. META DESCRIPTION GENERATION:
 *    ```javascript
 *    async function generateSEOMeta(partnerId) {
 *      const partner = await fetchPartnerData(partnerId);
 *      
 *      // AI INTEGRATION: Generate SEO meta tags
 *      const aiResponse = await fetch('/api/ai/generate', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          prompt: `${partner.name} - ${partner.tagline || 'Travel experiences'}`,
 *          type: 'seo_meta',
 *          language: 'en',
 *          context: {
 *            partnerName: partner.name,
 *            location: partner.location || 'Puerto Rico'
 *          }
 *        })
 *      });
 *      const seoContent = await aiResponse.json();
 *      
 *      // Update SEO fields
 *      document.getElementById('meta-description-en').value = seoContent.content;
 *      document.getElementById('meta-description-es').value = seoContent.contentEs;
 *    }
 *    ```
 * 
 * 2. WELCOME MESSAGE GENERATION:
 *    ```javascript
 *    async function generateWelcomeMessage(partnerId) {
 *      const partner = await fetchPartnerData(partnerId);
 *      
 *      // AI INTEGRATION: Generate welcome message
 *      const aiResponse = await fetch('/api/ai/generate', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          prompt: `Welcome message for ${partner.name} guests`,
 *          type: 'welcome_message',
 *          language: 'en',
 *          targetLength: 'medium',
 *          context: { partnerName: partner.name }
 *        })
 *      });
 *      const welcome = await aiResponse.json();
 *      
 *      document.getElementById('welcome-en').value = welcome.content;
 *      document.getElementById('welcome-es').value = welcome.contentEs;
 *    }
 *    ```
 * 
 * 3. TAGLINE SUGGESTIONS:
 *    ```javascript
 *    async function suggestTaglines(partnerName, industryType) {
 *      // AI INTEGRATION: Generate tagline options
 *      const options = [];
 *      for (let i = 0; i < 3; i++) {
 *        const response = await fetch('/api/ai/generate', {
 *          method: 'POST',
 *          headers: { 'Content-Type': 'application/json' },
 *          body: JSON.stringify({
 *            prompt: `Tagline for ${partnerName}, a ${industryType}`,
 *            type: 'custom',
 *            language: 'en',
 *            targetLength: 'short'
 *          })
 *        });
 *        const result = await response.json();
 *        options.push(result.content);
 *      }
 *      
 *      // Display tagline options for partner to choose
 *      showTaglineOptions(options);
 *    }
 *    ```
 * 
 * 4. ABOUT SECTION GENERATION:
 *    ```javascript
 *    async function generateAboutSection(partnerData) {
 *      // AI INTEGRATION: Generate "About Us" content
 *      const aiResponse = await fetch('/api/ai/generate', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          prompt: `About ${partnerData.name}: ${partnerData.description || 'hospitality business'}`,
 *          type: 'custom',
 *          language: 'en',
 *          targetLength: 'long',
 *          context: {
 *            partnerName: partnerData.name,
 *            location: partnerData.location
 *          }
 *        })
 *      });
 *      const about = await aiResponse.json();
 *      
 *      return {
 *        en: about.content,
 *        es: about.contentEs
 *      };
 *    }
 *    ```
 * 
 * 5. TONE ADJUSTMENT FOR BRANDING:
 *    ```javascript
 *    async function adjustContentTone(content, brandTone) {
 *      // brandTone: 'luxurious', 'casual', 'professional', 'friendly'
 *      
 *      // AI INTEGRATION: Rewrite content to match brand voice
 *      const aiResponse = await fetch('/api/ai/rewrite', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          text: content,
 *          tone: brandTone,
 *          length: 'same',
 *          language: 'en'
 *        })
 *      });
 *      const rewritten = await aiResponse.json();
 *      
 *      return rewritten.content;
 *    }
 *    ```
 * 
 * 6. STRUCTURED DATA / SCHEMA.ORG GENERATION:
 *    Future integration for generating JSON-LD structured data:
 *    ```javascript
 *    async function generateStructuredData(partnerData, pageType) {
 *      // AI can help generate appropriate structured data based on content
 *      // PageTypes: Hotel, Restaurant, TouristAttraction, LocalBusiness
 *      
 *      const baseSchema = {
 *        "@context": "https://schema.org",
 *        "@type": pageType,
 *        "name": partnerData.name,
 *        "description": await generateSEOMeta(partnerData),
 *        // ... additional fields generated by AI analysis
 *      };
 *      
 *      return JSON.stringify(baseSchema, null, 2);
 *    }
 *    ```
 * 
 * =============================================================================
 */

// Configuration
const API_BASE = '/api';
const PARTNER_TOKEN_KEY = 'partner_token';
const PARTNER_DATA_KEY = 'partner_data';

// State
let partnerSettings = null;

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

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

/**
 * Fetch partner settings
 */
async function fetchPartnerSettings(partnerId) {
  // TODO: Implement actual API call
  // return await apiRequest(`/partners/${partnerId}/settings`);
  console.log('fetchPartnerSettings placeholder');
  return getPartnerData();
}

/**
 * Update partner settings
 */
async function updatePartnerSettings(partnerId, settings) {
  // TODO: Implement actual API call
  // return await apiRequest(`/partners/${partnerId}/settings`, {
  //   method: 'PATCH',
  //   body: JSON.stringify(settings)
  // });
  console.log('updatePartnerSettings placeholder', settings);
  return { success: true };
}

/**
 * Generate SEO content for partner page using AI
 * 
 * AI INTEGRATION POINT:
 * This function generates SEO-optimized meta descriptions for partner pages.
 */
async function generatePartnerSEO() {
  const partnerData = getPartnerData();
  if (!partnerData) {
    alert('Please log in first');
    return;
  }
  
  // ===================================================================
  // AI INTEGRATION: Generate SEO content for partner page
  // ===================================================================
  try {
    const result = await apiRequest('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: `${partnerData.name} - ${partnerData.tagline || 'Local experiences and travel recommendations'}`,
        type: 'seo_meta',
        language: 'en',
        targetLength: 'medium',
        context: {
          partnerName: partnerData.name,
          location: partnerData.location || 'Puerto Rico'
        }
      })
    });
    
    if (result.success) {
      // Populate SEO fields
      const metaDescEn = document.getElementById('meta-description-en');
      const metaDescEs = document.getElementById('meta-description-es');
      
      if (metaDescEn) metaDescEn.value = result.content;
      if (metaDescEs && result.contentEs) metaDescEs.value = result.contentEs;
      
      showToast('SEO content generated successfully!');
    }
  } catch (error) {
    console.error('AI SEO generation failed:', error);
    alert('Failed to generate SEO content. Please try again.');
  }
  // ===================================================================
}

/**
 * Generate welcome message for partner page
 * 
 * AI INTEGRATION POINT:
 * Creates a welcoming message for the partner's landing page.
 */
async function generateWelcomeMessage() {
  const partnerData = getPartnerData();
  if (!partnerData) return;
  
  // ===================================================================
  // AI INTEGRATION: Generate welcome message
  // ===================================================================
  try {
    const result = await apiRequest('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: `Welcome message for ${partnerData.name} guests`,
        type: 'welcome_message',
        language: 'en',
        targetLength: 'medium',
        context: { partnerName: partnerData.name }
      })
    });
    
    if (result.success) {
      const welcomeEn = document.getElementById('welcome-message-en');
      const welcomeEs = document.getElementById('welcome-message-es');
      
      if (welcomeEn) welcomeEn.value = result.content;
      if (welcomeEs && result.contentEs) welcomeEs.value = result.contentEs;
      
      showToast('Welcome message generated!');
    }
  } catch (error) {
    console.error('AI welcome generation failed:', error);
  }
  // ===================================================================
}

/**
 * Rewrite content with different tone
 * 
 * AI INTEGRATION POINT:
 * Allows partners to adjust their content tone to match branding.
 * 
 * @param {string} fieldId - The ID of the textarea containing content
 * @param {string} tone - Desired tone ('professional', 'casual', 'luxurious', etc.)
 */
async function adjustContentTone(fieldId, tone = 'professional') {
  const field = document.getElementById(fieldId);
  if (!field?.value) {
    alert('Please enter content first');
    return;
  }
  
  // ===================================================================
  // AI INTEGRATION: Rewrite content with specified tone
  // ===================================================================
  try {
    const result = await apiRequest('/ai/rewrite', {
      method: 'POST',
      body: JSON.stringify({
        text: field.value,
        tone: tone,
        length: 'same',
        language: 'en'
      })
    });
    
    if (result.success) {
      field.value = result.content;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      showToast(`Content adjusted to ${tone} tone`);
    }
  } catch (error) {
    console.error('AI tone adjustment failed:', error);
  }
  // ===================================================================
}

/**
 * Translate partner page content
 * 
 * AI INTEGRATION POINT:
 * Translates content between English and Spanish.
 */
async function translatePartnerContent(sourceFieldId, targetFieldId, fromLang = 'en', toLang = 'es') {
  const sourceField = document.getElementById(sourceFieldId);
  const targetField = document.getElementById(targetFieldId);
  
  if (!sourceField?.value) {
    alert('Please enter content in the source field first');
    return;
  }
  
  // ===================================================================
  // AI INTEGRATION: Translate content
  // ===================================================================
  try {
    const result = await apiRequest('/ai/translate', {
      method: 'POST',
      body: JSON.stringify({
        text: sourceField.value,
        from: fromLang,
        to: toLang
      })
    });
    
    if (result.success && targetField) {
      targetField.value = result.content;
      targetField.dispatchEvent(new Event('input', { bubbles: true }));
      showToast('Content translated!');
    }
  } catch (error) {
    console.error('AI translation failed:', error);
    alert('Translation failed. Please try again.');
  }
  // ===================================================================
}

/**
 * Open the AI Content Generator dashboard
 */
function openAIGenerator() {
  window.location.href = '/dashboard/ai.html';
}

/**
 * Show toast notification
 */
function showToast(message, duration = 3000) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast show';
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    padding: 1rem 1.5rem;
    background: #222;
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.2);
    z-index: 1000;
    animation: slideIn 0.3s ease;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from { transform: translateY(100px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
  }
  @keyframes slideOut {
    from { transform: translateY(0); opacity: 1; }
    to { transform: translateY(100px); opacity: 0; }
  }
`;
document.head.appendChild(style);

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    fetchPartnerSettings,
    updatePartnerSettings,
    generatePartnerSEO,
    generateWelcomeMessage,
    adjustContentTone,
    translatePartnerContent,
    openAIGenerator
  };
}
