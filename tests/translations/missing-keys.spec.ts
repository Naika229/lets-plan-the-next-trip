import { test, expect } from '@playwright/test';

test.describe('Missing Translation Key Detection', () => {
  test('Console has no translation warnings', async ({ page }) => {
    const warnings: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'warn' || msg.type() === 'error') {
        const text = msg.text();
        if (text.includes('translation') || text.includes('i18n') || text.includes('missing key')) {
          warnings.push(text);
        }
      }
    });
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    expect(warnings.length, `Translation warnings found: ${warnings.join(', ')}`).toBe(0);
  });

  test('Navigation items have translated text', async ({ page }) => {
    await page.goto('/');
    
    const navItems = page.locator('nav a:visible, header a:visible');
    const count = await navItems.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const item = navItems.nth(i);
      const text = await item.textContent();
      
      if (text && text.trim().length > 0) {
        const looksLikeKey = /^[a-z]+\.[a-z]+(\.[a-z]+)*$/i.test(text.trim());
        expect(looksLikeKey, `Nav item "${text}" should not be a raw key`).toBe(false);
      }
    }
  });

  test('Form labels are not raw keys', async ({ page }) => {
    await page.goto('/contact');
    
    const labels = page.locator('label:visible');
    const count = await labels.count();
    
    for (let i = 0; i < count; i++) {
      const label = labels.nth(i);
      const text = await label.textContent();
      
      if (text && text.trim().length > 0) {
        const looksLikeKey = /^[a-z]+\.[a-z]+$/i.test(text.trim());
        expect(looksLikeKey, `Label "${text}" should not be a raw key`).toBe(false);
      }
    }
  });
});
