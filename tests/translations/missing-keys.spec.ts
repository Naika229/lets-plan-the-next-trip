import { test, expect } from '@playwright/test';

test.describe('Missing Translation Key Detection', () => {
  test('Console does not show translation warnings', async ({ page }) => {
    const consoleMessages: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'warn' || msg.type() === 'error') {
        consoleMessages.push(msg.text());
      }
    });
    
    await page.goto('/');
    await page.waitForTimeout(1000);
    
    const translationWarnings = consoleMessages.filter(
      msg => msg.includes('translation') || msg.includes('i18n') || msg.includes('missing key')
    );
    
    expect(translationWarnings.length).toBe(0);
  });

  test('All navigation items have translated text', async ({ page }) => {
    await page.goto('/');
    
    const navItems = page.locator('nav a, header a');
    const count = await navItems.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const item = navItems.nth(i);
      const text = await item.textContent();
      
      if (text) {
        expect(text.trim().length).toBeGreaterThan(0);
        expect(text).not.toMatch(/^[a-z]+\.[a-z]+$/i);
      }
    }
  });

  test('Form labels are translated', async ({ page }) => {
    await page.goto('/contact');
    
    const labels = page.locator('label');
    const count = await labels.count();
    
    for (let i = 0; i < count; i++) {
      const label = labels.nth(i);
      const text = await label.textContent();
      
      if (text && text.trim().length > 0) {
        expect(text).not.toMatch(/^[a-z]+\.[a-z]+$/i);
      }
    }
  });

  test('Error messages use translated strings', async ({ page }) => {
    await page.goto('/contact');
    
    const submitButton = page.locator('button[type="submit"]').first();
    
    if (await submitButton.isVisible()) {
      await submitButton.click();
      await page.waitForTimeout(500);
      
      const errorMessages = page.locator('[class*="error"], [role="alert"], .text-red, .text-destructive');
      const count = await errorMessages.count();
      
      for (let i = 0; i < count; i++) {
        const error = errorMessages.nth(i);
        const text = await error.textContent();
        
        if (text && text.trim().length > 0) {
          expect(text).not.toMatch(/^[a-z]+\.[a-z]+$/i);
        }
      }
    }
  });
});
