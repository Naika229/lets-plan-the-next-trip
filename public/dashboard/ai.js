/**
 * AI Content Generator Dashboard JavaScript
 * 
 * Handles content generation and rewriting through the AI API.
 * 
 * =============================================================================
 * FUTURE AI INTEGRATION POINTS
 * =============================================================================
 * 
 * 1. Streaming Generation:
 *    Use Server-Sent Events to stream AI output in real-time:
 *    ```javascript
 *    const eventSource = new EventSource('/api/ai/generate-stream?prompt=...');
 *    eventSource.onmessage = (event) => {
 *      const data = JSON.parse(event.data);
 *      appendToOutput(data.chunk);
 *    };
 *    ```
 * 
 * 2. Rich Text Editor Integration:
 *    - Integrate with TinyMCE, Quill, or ProseMirror
 *    - Allow inline AI suggestions
 *    - Support for formatting and images
 * 
 * 3. Prompt Templates Library:
 *    - Pre-built prompts for common use cases
 *    - Custom prompt saving per partner
 *    - Prompt optimization suggestions
 * 
 * 4. A/B Testing:
 *    - Generate multiple variations
 *    - Track which versions perform best
 *    - Auto-optimize based on engagement
 * 
 * 5. Content Calendar Integration:
 *    - Schedule AI content generation
 *    - Batch generation for campaigns
 *    - Seasonal content suggestions
 * 
 * =============================================================================
 */

// Configuration
const API_BASE = '/api/ai';
const PARTNER_TOKEN_KEY = 'partner_token';
const PARTNER_DATA_KEY = 'partner_data';

// State
let currentOutput = {
  en: '',
  es: '',
  wordCount: 0,
  model: '',
};
let currentLang = 'en';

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
function init() {
  const partner = getPartnerData();
  
  if (partner) {
    document.getElementById('partner-name').textContent = partner.name;
    document.getElementById('context-partner').value = partner.name;
  }

  setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
  // Generate form
  document.getElementById('generate-form').addEventListener('submit', handleGenerate);
  
  // Rewrite form
  document.getElementById('rewrite-form').addEventListener('submit', handleRewrite);
  
  // Output tabs
  document.querySelectorAll('.output-tab').forEach(tab => {
    tab.addEventListener('click', () => switchOutputTab(tab.dataset.lang));
  });
  
  // Copy button
  document.getElementById('copy-btn').addEventListener('click', handleCopy);
  
  // Clear button
  document.getElementById('clear-output-btn').addEventListener('click', clearOutput);
  
  // Insert into category button
  document.getElementById('insert-category-btn').addEventListener('click', handleInsertCategory);
}

// Handle content generation
async function handleGenerate(e) {
  e.preventDefault();
  
  const btn = document.getElementById('generate-btn');
  const originalText = btn.textContent;
  
  try {
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Generating...';
    
    const formData = {
      prompt: document.getElementById('prompt').value,
      type: document.getElementById('content-type').value,
      language: document.getElementById('language').value,
      targetLength: document.getElementById('target-length').value,
      context: {
        partnerName: document.getElementById('context-partner').value || undefined,
        categoryName: document.getElementById('context-category').value || undefined,
        location: document.getElementById('context-location').value || undefined,
      },
    };
    
    if (!formData.prompt.trim()) {
      showToast('Please enter a prompt');
      return;
    }
    
    const result = await apiRequest('/generate', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    
    displayOutput(result);
    showToast('Content generated successfully!');
    
  } catch (error) {
    console.error('Generate error:', error);
    showToast('Failed to generate content: ' + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

// Handle content rewriting
async function handleRewrite(e) {
  e.preventDefault();
  
  const btn = document.getElementById('rewrite-btn');
  const originalText = btn.textContent;
  
  try {
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Rewriting...';
    
    const formData = {
      text: document.getElementById('rewrite-text').value,
      tone: document.getElementById('tone').value,
      length: document.getElementById('length').value,
      language: document.getElementById('source-lang').value,
      translateTo: document.getElementById('translate-to').value || undefined,
    };
    
    if (!formData.text.trim()) {
      showToast('Please enter text to rewrite');
      return;
    }
    
    const result = await apiRequest('/rewrite', {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    
    displayOutput(result);
    showToast('Content rewritten successfully!');
    
  } catch (error) {
    console.error('Rewrite error:', error);
    showToast('Failed to rewrite content: ' + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

// Display output content
function displayOutput(result) {
  currentOutput = {
    en: result.contentEn || result.content,
    es: result.contentEs || '',
    wordCount: result.wordCount,
    model: result.model,
  };
  
  // Update English output
  if (currentOutput.en) {
    document.getElementById('placeholder-en').style.display = 'none';
    document.getElementById('output-text-en').style.display = 'block';
    document.getElementById('output-text-en').textContent = currentOutput.en;
  }
  
  // Update Spanish output
  if (currentOutput.es) {
    document.getElementById('placeholder-es').style.display = 'none';
    document.getElementById('output-text-es').style.display = 'block';
    document.getElementById('output-text-es').textContent = currentOutput.es;
  }
  
  // Update meta info
  document.getElementById('word-count').textContent = currentOutput.wordCount;
  document.getElementById('model-name').textContent = currentOutput.model;
  document.getElementById('meta-info').style.display = 'flex';
  document.getElementById('output-actions').style.display = 'flex';
}

// Switch output language tab
function switchOutputTab(lang) {
  currentLang = lang;
  
  // Update tab styles
  document.querySelectorAll('.output-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.lang === lang);
  });
  
  // Show/hide panels
  document.getElementById('output-en').style.display = lang === 'en' ? 'block' : 'none';
  document.getElementById('output-es').style.display = lang === 'es' ? 'block' : 'none';
}

// Copy current output to clipboard
async function handleCopy() {
  const text = currentLang === 'en' ? currentOutput.en : currentOutput.es;
  
  if (!text) {
    showToast('No content to copy');
    return;
  }
  
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!');
  } catch (error) {
    console.error('Copy error:', error);
    showToast('Failed to copy');
  }
}

// Clear output
function clearOutput() {
  currentOutput = { en: '', es: '', wordCount: 0, model: '' };
  
  document.getElementById('placeholder-en').style.display = 'block';
  document.getElementById('output-text-en').style.display = 'none';
  document.getElementById('output-text-en').textContent = '';
  
  document.getElementById('placeholder-es').style.display = 'block';
  document.getElementById('output-text-es').style.display = 'none';
  document.getElementById('output-text-es').textContent = '';
  
  document.getElementById('meta-info').style.display = 'none';
  document.getElementById('output-actions').style.display = 'none';
}

// Handle insert into category
function handleInsertCategory() {
  /**
   * FUTURE CATEGORY INTEGRATION:
   * 
   * This function should:
   * 1. Open a modal with category selection dropdown
   * 2. Allow partner to select target field (description_en, description_es, etc.)
   * 3. Call categories.js API to update the category
   * 4. Show success message and optionally navigate to category editor
   * 
   * Example implementation:
   * ```javascript
   * // Open category selector modal
   * const modal = document.getElementById('category-modal');
   * modal.style.display = 'block';
   * 
   * // Populate category dropdown
   * const categories = await fetchCategories(partnerId);
   * populateCategoryDropdown(categories);
   * 
   * // On confirm, update category
   * async function insertContent() {
   *   const categoryId = document.getElementById('category-select').value;
   *   const field = document.getElementById('field-select').value; // description_en, description_es
   *   
   *   await apiRequest(`/api/categories/${categoryId}`, {
   *     method: 'PATCH',
   *     body: JSON.stringify({ [field]: currentOutput[currentLang] })
   *   });
   *   
   *   showToast('Content inserted into category!');
   *   modal.style.display = 'none';
   * }
   * ```
   */
  
  showToast('Category insertion coming soon! Copy the content and paste it in the category editor.');
}

// Show toast notification
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, duration);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', init);
