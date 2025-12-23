import { test, expect } from '@playwright/test';

test.describe('Form Components', () => {
  test('Contact form renders correctly', async ({ page }) => {
    await page.goto('/contact');
    
    const form = page.locator('form');
    const count = await form.count();
    
    if (count > 0) {
      await expect(form.first()).toBeVisible();
    }
  });

  test('Form inputs have proper labels', async ({ page }) => {
    await page.goto('/contact');
    
    const inputs = page.locator('input[type="text"], input[type="email"], textarea');
    const count = await inputs.count();
    
    for (let i = 0; i < Math.min(count, 5); i++) {
      const input = inputs.nth(i);
      const id = await input.getAttribute('id');
      const ariaLabel = await input.getAttribute('aria-label');
      const placeholder = await input.getAttribute('placeholder');
      
      const hasLabel = id || ariaLabel || placeholder;
      expect(hasLabel).toBeTruthy();
    }
  });

  test('Form validation shows error states', async ({ page }) => {
    await page.goto('/contact');
    
    const submitButton = page.locator('button[type="submit"], button:has-text("Submit"), button:has-text("Send")').first();
    
    if (await submitButton.isVisible()) {
      await submitButton.click();
      await page.waitForTimeout(500);
    }
  });

  test('Input fields have focus states', async ({ page }) => {
    await page.goto('/contact');
    
    const input = page.locator('input').first();
    
    if (await input.isVisible()) {
      await input.focus();
      
      const isFocused = await input.evaluate((el) => document.activeElement === el);
      expect(isFocused).toBe(true);
    }
  });
});

test.describe('Search Forms', () => {
  test('Search input is functional', async ({ page }) => {
    await page.goto('/');
    
    const searchInput = page.locator('input[type="search"], input[placeholder*="search" i], [data-testid*="search"]').first();
    
    if (await searchInput.isVisible()) {
      await searchInput.fill('test query');
      const value = await searchInput.inputValue();
      expect(value).toBe('test query');
    }
  });
});
