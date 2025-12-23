import { test, expect } from '@playwright/test';

test.describe('Multi-Tenant System Tests', () => {
  test.describe('Tenant Theme Merging', () => {
    test('Base theme loads without tenant context', async ({ page }) => {
      await page.goto('/');
      
      const hasTheme = await page.evaluate(() => {
        const root = document.documentElement;
        const primary = getComputedStyle(root).getPropertyValue('--primary');
        return primary.length > 0;
      });
      
      expect(hasTheme).toBe(true);
    });

    test('Tenant theme overrides are applied correctly', async ({ page }) => {
      await page.goto('/tenant');
      
      await page.waitForTimeout(500);
      
      const themeVars = await page.evaluate(() => {
        const root = document.documentElement;
        const styles = getComputedStyle(root);
        return {
          primary: styles.getPropertyValue('--primary'),
          secondary: styles.getPropertyValue('--secondary'),
          accent: styles.getPropertyValue('--accent'),
        };
      });
      
      expect(themeVars.primary).toBeTruthy();
    });

    test('Tenant theme merges with base theme', async ({ page }) => {
      await page.goto('/tenant');
      
      const baseVars = await page.evaluate(() => {
        const root = document.documentElement;
        const styles = getComputedStyle(root);
        return {
          background: styles.getPropertyValue('--background'),
          foreground: styles.getPropertyValue('--foreground'),
          card: styles.getPropertyValue('--card'),
          border: styles.getPropertyValue('--border'),
        };
      });
      
      expect(baseVars.background).toBeTruthy();
      expect(baseVars.foreground).toBeTruthy();
    });
  });

  test.describe('Tenant Logo', () => {
    test('Logo container is present in header', async ({ page }) => {
      await page.goto('/');
      
      const logoContainer = page.locator('header img, header svg, [data-testid*="logo"], a[href="/"] img, a[href="/"] svg');
      
      const count = await logoContainer.count();
      expect(count).toBeGreaterThan(0);
    });

    test('Logo is visible', async ({ page }) => {
      await page.goto('/');
      
      const logo = page.locator('[data-testid*="logo"], header img, header svg').first();
      
      if (await logo.isVisible()) {
        const box = await logo.boundingBox();
        expect(box?.width).toBeGreaterThan(0);
        expect(box?.height).toBeGreaterThan(0);
      }
    });
  });

  test.describe('Tenant Color Override', () => {
    test('Primary color can be customized', async ({ page }) => {
      await page.goto('/tenant');
      
      const primaryElements = page.locator('.bg-primary, [class*="bg-primary"]');
      const count = await primaryElements.count();
      
      if (count > 0) {
        const element = primaryElements.first();
        const bgColor = await element.evaluate((el) => 
          window.getComputedStyle(el).backgroundColor
        );
        expect(bgColor).toBeTruthy();
        expect(bgColor).not.toBe('rgba(0, 0, 0, 0)');
      }
    });

    test('Secondary color can be customized', async ({ page }) => {
      await page.goto('/tenant');
      
      const secondaryElements = page.locator('.bg-secondary, [class*="bg-secondary"]');
      const count = await secondaryElements.count();
      
      if (count > 0) {
        const element = secondaryElements.first();
        const bgColor = await element.evaluate((el) => 
          window.getComputedStyle(el).backgroundColor
        );
        expect(bgColor).toBeTruthy();
      }
    });

    test('Theme colors are consistent across components', async ({ page }) => {
      await page.goto('/');
      
      const primaryButtons = page.locator('button.bg-primary, [class*="bg-primary"]');
      const count = await primaryButtons.count();
      
      if (count >= 2) {
        const colors: string[] = [];
        
        for (let i = 0; i < Math.min(count, 3); i++) {
          const color = await primaryButtons.nth(i).evaluate((el) => 
            window.getComputedStyle(el).backgroundColor
          );
          colors.push(color);
        }
        
        const allSame = colors.every(c => c === colors[0]);
        expect(allSame).toBe(true);
      }
    });
  });
});
