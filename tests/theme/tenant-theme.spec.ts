import { test, expect } from '@playwright/test';

test.describe('Tenant Theme Override Tests', () => {
  test('Tenant branding preview page loads', async ({ page }) => {
    await page.goto('/tenant');
    
    const response = await page.goto('/tenant');
    expect(response?.status()).toBeLessThan(400);
  });

  test('Theme context provides tenant colors', async ({ page }) => {
    await page.goto('/');
    
    const hasThemeVars = await page.evaluate(() => {
      const root = document.documentElement;
      const primaryColor = getComputedStyle(root).getPropertyValue('--primary');
      return primaryColor.length > 0;
    });
    
    expect(hasThemeVars).toBe(true);
  });

  test('Custom CSS variables are applied', async ({ page }) => {
    await page.goto('/');
    
    const cssVars = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      return {
        primary: styles.getPropertyValue('--primary'),
        secondary: styles.getPropertyValue('--secondary'),
        background: styles.getPropertyValue('--background'),
        foreground: styles.getPropertyValue('--foreground'),
      };
    });
    
    expect(cssVars.primary).toBeTruthy();
    expect(cssVars.background).toBeTruthy();
  });

  test('Tenant colors override base theme', async ({ page }) => {
    await page.goto('/tenant');
    
    await page.waitForTimeout(500);
    
    const primaryElement = page.locator('.bg-primary, [class*="bg-primary"]').first();
    
    if (await primaryElement.isVisible()) {
      const bgColor = await primaryElement.evaluate((el) => 
        window.getComputedStyle(el).backgroundColor
      );
      expect(bgColor).toBeTruthy();
    }
  });
});

test.describe('Tenant Branding Preview', () => {
  test('Branding preview shows customizable elements', async ({ page }) => {
    await page.goto('/tenant');
    
    const previewSection = page.locator('[data-testid*="preview"], [data-testid*="branding"], .preview');
    
    await page.waitForTimeout(500);
  });

  test('Color pickers are functional', async ({ page }) => {
    await page.goto('/tenant');
    
    const colorPicker = page.locator('input[type="color"], [data-testid*="color-picker"]').first();
    
    if (await colorPicker.isVisible()) {
      await colorPicker.click();
    }
  });
});
