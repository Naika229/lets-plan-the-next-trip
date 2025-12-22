/**
 * Categories Management JavaScript
 * 
 * Handles category creation, editing, and management for partners.
 * 
 * =============================================================================
 * AI CONTENT INTEGRATION POINTS
 * =============================================================================
 * 
 * The AI Content Generator can be integrated at the following points:
 * 
 * 1. CATEGORY CREATION - Auto-generate descriptions:
 *    ```javascript
 *    async function createCategory(categoryName, partnerId) {
 *      // ... existing category creation logic ...
 *      
 *      // AI INTEGRATION: Generate bilingual descriptions automatically
 *      const aiResponse = await fetch('/api/ai/category-content', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          categoryName: categoryName,
 *          partnerName: partnerData.name
 *        })
 *      });
 *      const aiContent = await aiResponse.json();
 *      
 *      // Pre-fill description fields with AI-generated content
 *      document.getElementById('description-en').value = aiContent.description.en;
 *      document.getElementById('description-es').value = aiContent.description.es;
 *      
 *      // Pre-fill SEO fields
 *      document.getElementById('seo-title').value = aiContent.seo.title;
 *      document.getElementById('seo-description').value = aiContent.seo.description;
 *    }
 *    ```
 * 
 * 2. CATEGORY EDITING - Suggest improvements:
 *    ```javascript
 *    async function suggestCategoryImprovements(categoryId) {
 *      const category = await fetchCategory(categoryId);
 *      
 *      // AI INTEGRATION: Analyze and suggest improvements
 *      const aiResponse = await fetch('/api/ai/rewrite', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          text: category.description,
 *          tone: 'enthusiastic',
 *          length: 'same',
 *          language: 'en'
 *        })
 *      });
 *      const improved = await aiResponse.json();
 *      
 *      // Show improvement suggestion to partner
 *      showImprovementModal(category.description, improved.content);
 *    }
 *    ```
 * 
 * 3. BULK CONTENT GENERATION:
 *    ```javascript
 *    async function generateAllCategoryDescriptions(partnerId) {
 *      const categories = await fetchCategories(partnerId);
 *      
 *      // AI INTEGRATION: Generate descriptions for categories missing them
 *      for (const category of categories.filter(c => !c.description)) {
 *        const content = await fetch('/api/ai/generate', {
 *          method: 'POST',
 *          headers: { 'Content-Type': 'application/json' },
 *          body: JSON.stringify({
 *            prompt: category.name,
 *            type: 'category_description',
 *            language: 'en',
 *            context: { partnerName: partnerData.name, categoryName: category.name }
 *          })
 *        }).then(r => r.json());
 *        
 *        await updateCategory(category.id, { description_en: content.content });
 *      }
 *    }
 *    ```
 * 
 * 4. INLINE AI GENERATION BUTTON:
 *    Add an AI generation button next to each description textarea:
 *    ```html
 *    <div class="form-group">
 *      <label>Description (English)</label>
 *      <div class="input-with-ai">
 *        <textarea id="description-en" name="description_en"></textarea>
 *        <button type="button" class="btn-ai-generate" onclick="generateWithAI('description-en', 'en')">
 *          <svg>...</svg> Generate with AI
 *        </button>
 *      </div>
 *    </div>
 *    ```
 * 
 * 5. TRANSLATION HELPER:
 *    ```javascript
 *    async function translateCategoryContent(categoryId, fromLang, toLang) {
 *      const category = await fetchCategory(categoryId);
 *      const sourceText = fromLang === 'en' ? category.description_en : category.description_es;
 *      
 *      // AI INTEGRATION: Translate content
 *      const translated = await fetch('/api/ai/translate', {
 *        method: 'POST',
 *        headers: { 'Content-Type': 'application/json' },
 *        body: JSON.stringify({
 *          text: sourceText,
 *          from: fromLang,
 *          to: toLang
 *        })
 *      }).then(r => r.json());
 *      
 *      // Update the target language field
 *      const targetField = toLang === 'en' ? 'description_en' : 'description_es';
 *      await updateCategory(categoryId, { [targetField]: translated.content });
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
let categories = [];
let currentCategory = null;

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
 * Fetch categories for the current partner
 * 
 * TODO: Implement actual categories API endpoint
 */
async function fetchCategories(partnerId) {
  // TODO: Replace with actual API call
  // return await apiRequest(`/categories?partnerId=${partnerId}`);
  console.log('fetchCategories placeholder - implement /api/categories endpoint');
  return [];
}

/**
 * Create a new category
 * 
 * AI INTEGRATION POINT:
 * After creating the category, automatically generate bilingual descriptions
 * using the AI Content Generator API.
 */
async function createCategory(categoryData) {
  // TODO: Implement category creation
  console.log('createCategory placeholder', categoryData);
  
  // ===================================================================
  // AI INTEGRATION: Auto-generate descriptions after category creation
  // ===================================================================
  // const partnerData = getPartnerData();
  // if (partnerData) {
  //   try {
  //     const aiContent = await apiRequest('/ai/category-content', {
  //       method: 'POST',
  //       body: JSON.stringify({
  //         categoryName: categoryData.name,
  //         partnerName: partnerData.name
  //       })
  //     });
  //     
  //     // Merge AI-generated content with category data
  //     categoryData.description_en = aiContent.description.en;
  //     categoryData.description_es = aiContent.description.es;
  //     categoryData.seo_title = aiContent.seo.title;
  //     categoryData.seo_description = aiContent.seo.description;
  //   } catch (error) {
  //     console.error('AI content generation failed:', error);
  //     // Continue without AI content - partner can add manually
  //   }
  // }
  // ===================================================================
  
  return { success: true, category: categoryData };
}

/**
 * Update an existing category
 */
async function updateCategory(categoryId, updateData) {
  // TODO: Implement category update
  console.log('updateCategory placeholder', categoryId, updateData);
  return { success: true };
}

/**
 * Delete a category
 */
async function deleteCategory(categoryId) {
  // TODO: Implement category deletion
  console.log('deleteCategory placeholder', categoryId);
  return { success: true };
}

/**
 * Generate AI content for a specific field
 * 
 * This function can be called from an "AI Generate" button next to any text field.
 * 
 * @param {string} fieldId - The ID of the textarea to populate
 * @param {string} language - Target language ('en' or 'es')
 * @param {string} contentType - Type of content to generate
 */
async function generateFieldWithAI(fieldId, language = 'en', contentType = 'category_description') {
  const field = document.getElementById(fieldId);
  const categoryName = document.getElementById('category-name')?.value || 'Category';
  const partnerData = getPartnerData();
  
  // ===================================================================
  // AI INTEGRATION: Generate content for a specific field
  // ===================================================================
  try {
    const result = await apiRequest('/ai/generate', {
      method: 'POST',
      body: JSON.stringify({
        prompt: categoryName,
        type: contentType,
        language: language,
        targetLength: 'medium',
        context: {
          partnerName: partnerData?.name || 'Partner',
          categoryName: categoryName
        }
      })
    });
    
    if (result.success && field) {
      field.value = result.content;
      // Trigger change event for form validation
      field.dispatchEvent(new Event('input', { bubbles: true }));
    }
  } catch (error) {
    console.error('AI generation failed:', error);
    alert('Failed to generate content. Please try again or write manually.');
  }
  // ===================================================================
}

/**
 * Translate content between languages using AI
 * 
 * @param {string} sourceFieldId - ID of the source textarea
 * @param {string} targetFieldId - ID of the target textarea
 * @param {string} fromLang - Source language
 * @param {string} toLang - Target language
 */
async function translateFieldWithAI(sourceFieldId, targetFieldId, fromLang = 'en', toLang = 'es') {
  const sourceField = document.getElementById(sourceFieldId);
  const targetField = document.getElementById(targetFieldId);
  
  if (!sourceField?.value) {
    alert('Please enter content in the source field first.');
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
    }
  } catch (error) {
    console.error('AI translation failed:', error);
    alert('Failed to translate content. Please try again or translate manually.');
  }
  // ===================================================================
}

/**
 * Open AI Content Generator in a modal or navigate to AI dashboard
 */
function openAIGenerator() {
  // Option 1: Navigate to AI dashboard
  window.location.href = '/dashboard/ai.html';
  
  // Option 2: Open in modal (if implementing inline modal)
  // const modal = document.getElementById('ai-generator-modal');
  // modal.style.display = 'block';
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    generateFieldWithAI,
    translateFieldWithAI,
    openAIGenerator
  };
}
