import { test, expect } from '@playwright/test';

test.describe('Form Components', () => {
  test('Contact form has required fields', async ({ page }) => {
    await page.goto('/contact');
    
    const emailInput = page.locator('input[type="email"], input[name*="email"]');
    const messageField = page.locator('textarea, input[name*="message"]');
    
    const hasEmailField = await emailInput.count() > 0;
    const hasMessageField = await messageField.count() > 0;
    
    expect(hasEmailField || hasMessageField, 'Contact form should have email or message field').toBe(true);
  });

  test('Form inputs are focusable', async ({ page }) => {
    await page.goto('/contact');
    
    const input = page.locator('input:visible, textarea:visible').first();
    
    if (await input.isVisible()) {
      await input.focus();
      
      const isFocused = await input.evaluate((el) => 
        document.activeElement === el
      );
      
      expect(isFocused).toBe(true);
    }
  });

  test('Form inputs have associated labels', async ({ page }) => {
    await page.goto('/contact');
    
    const inputs = page.locator('input:visible:not([type="hidden"]):not([type="submit"])');
    const count = await inputs.count();
    
    for (let i = 0; i < Math.min(count, 5); i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const placeholder = await input.getAttribute('placeholder');
      
      let hasLabel = ariaLabel || placeholder;
      
      if (id) {
        const labelExists = await page.locator(`label[for="${id}"]`).count() > 0;
        hasLabel = hasLabel || labelExists;
      }
      
      expect(hasLabel, `Input ${i} must have a label, aria-label, or placeholder`).toBeTruthy();
    }
  });

  test('Submit button exists in forms', async ({ page }) => {
    await page.goto('/contact');
    
    const submitButton = page.locator('button[type="submit"], input[type="submit"], button:has-text(/submit|send|contact/i)');
    const count = await submitButton.count();
    
    expect(count, 'Form should have a submit button').toBeGreaterThan(0);
  });
});
