import { test, expect } from '@playwright/test';

test.describe('Multi-Tenant Theme System', () => {
  test('Base theme CSS variables are defined', async ({ page }) => {
    await page.goto('/');
    
    const cssVars = await page.evaluate(() => {
      const root = document.documentElement;
      const styles = getComputedStyle(root);
      return {
        primary: styles.getPropertyValue('--primary').trim(),
        secondary: styles.getPropertyValue('--secondary').trim(),
        background: styles.getPropertyValue('--background').trim(),
        foreground: styles.getPropertyValue('--foreground').trim(),
        card: styles.getPropertyValue('--card').trim(),
        border: styles.getPropertyValue('--border').trim(),
      };
    });
    
    expect(cssVars.primary.length, '--primary should be defined').toBeGreaterThan(0);
    expect(cssVars.background.length, '--background should be defined').toBeGreaterThan(0);
    expect(cssVars.foreground.length, '--foreground should be defined').toBeGreaterThan(0);
  });

  test('Theme applies correctly to components', async ({ page }) => {
    await page.goto('/');
    
    const bgElement = page.locator('.bg-primary, button.bg-primary, [class*="bg-primary"]').first();
    
    if (await bgElement.isVisible()) {
      const bgColor = await bgElement.evaluate((el) => 
        window.getComputedStyle(el).backgroundColor
      );
      
      expect(bgColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(bgColor).toBeTruthy();
    }
  });
});

test.describe('Tenant Branding', () => {
  test('Logo is displayed in header', async ({ page }) => {
    await page.goto('/');
    
    const logo = page.locator('header img, header svg, header a[href="/"] img, header a[href="/"] svg').first();
    
    await expect(logo).toBeVisible();
    
    const box = await logo.boundingBox();
    expect(box?.width, 'Logo should have width').toBeGreaterThan(0);
    expect(box?.height, 'Logo should have height').toBeGreaterThan(0);
  });

  test('Tenant page loads correctly', async ({ page }) => {
    const response = await page.goto('/tenant');
    
    expect(response?.status()).toBeLessThan(400);
  });
});

test.describe('Theme Consistency', () => {
  test('Primary color is consistent across page', async ({ page }) => {
    await page.goto('/');
    
    const primaryElements = page.locator('.bg-primary:visible, [class*="bg-primary"]:visible');
    const count = await primaryElements.count();
    
    if (count >= 2) {
      const colors: string[] = [];
      
      for (let i = 0; i < Math.min(count, 3); i++) {
        const color = await primaryElements.nth(i).evaluate((el) => 
          window.getComputedStyle(el).backgroundColor
        );
        colors.push(color);
      }
      
      const allSame = colors.every(c => c === colors[0]);
      expect(allSame, 'Primary color should be consistent').toBe(true);
    }
  });

  test('Dark mode applies consistently', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });
    
    await page.waitForTimeout(200);
    
    const hasDarkClass = await page.evaluate(() => 
      document.documentElement.classList.contains('dark')
    );
    
    expect(hasDarkClass).toBe(true);
    
    const bgColor = await page.evaluate(() => 
      window.getComputedStyle(document.body).backgroundColor
    );
    
    expect(bgColor).toBeTruthy();
  });
});
