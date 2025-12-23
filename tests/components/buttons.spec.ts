import { test, expect } from '@playwright/test';

test.describe('Button Components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Page has visible clickable buttons', async ({ page }) => {
    const buttons = page.locator('button:visible');
    const count = await buttons.count();
    
    expect(count, 'Page should have at least one button').toBeGreaterThan(0);
  });

  test('Buttons have pointer cursor', async ({ page }) => {
    const button = page.locator('button:visible').first();
    
    const cursor = await button.evaluate((el) => 
      window.getComputedStyle(el).cursor
    );
    
    expect(cursor).toBe('pointer');
  });

  test('Primary CTA button exists on homepage', async ({ page }) => {
    const ctaButton = page.locator('button, a[role="button"]').filter({
      hasText: /start|demo|trial|get started|contact/i
    }).first();
    
    await expect(ctaButton).toBeVisible();
  });

  test('Buttons are keyboard accessible', async ({ page }) => {
    const button = page.locator('button:visible').first();
    
    await button.focus();
    
    const isFocused = await button.evaluate((el) => 
      document.activeElement === el
    );
    
    expect(isFocused).toBe(true);
  });

  test('Icon buttons have accessible names', async ({ page }) => {
    const iconButtons = page.locator('button:has(svg):not(:has-text(/\\w{2,}/))');
    const count = await iconButtons.count();
    
    for (let i = 0; i < Math.min(count, 5); i++) {
      const button = iconButtons.nth(i);
      const ariaLabel = await button.getAttribute('aria-label');
      const title = await button.getAttribute('title');
      
      expect(
        ariaLabel || title,
        `Icon button ${i} must have aria-label or title`
      ).toBeTruthy();
    }
  });
});
