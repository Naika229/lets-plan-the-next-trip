import { test, expect } from '@playwright/test';

test.describe('Tenant Theme Override', () => {
  test('Tenant page loads', async ({ page }) => {
    const response = await page.goto('/tenant');
    
    expect(response?.status()).toBeLessThan(400);
  });

  test('CSS variables are accessible', async ({ page }) => {
    await page.goto('/');
    
    const cssVars = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      return {
        primary: styles.getPropertyValue('--primary').trim(),
        background: styles.getPropertyValue('--background').trim(),
        foreground: styles.getPropertyValue('--foreground').trim(),
      };
    });
    
    expect(cssVars.primary.length, '--primary must be defined').toBeGreaterThan(0);
    expect(cssVars.background.length, '--background must be defined').toBeGreaterThan(0);
    expect(cssVars.foreground.length, '--foreground must be defined').toBeGreaterThan(0);
  });

  test('Theme colors apply to elements', async ({ page }) => {
    await page.goto('/');
    
    const bgElement = page.locator('.bg-background, body').first();
    
    const bgColor = await bgElement.evaluate((el) => 
      window.getComputedStyle(el).backgroundColor
    );
    
    expect(bgColor).toBeTruthy();
    expect(bgColor).not.toBe('rgba(0, 0, 0, 0)');
  });
});
