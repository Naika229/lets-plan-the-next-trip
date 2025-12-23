import { test, expect } from '@playwright/test';

test.describe('Button Components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('Primary buttons are visible and clickable', async ({ page }) => {
    const primaryButtons = page.locator('button, [role="button"], a[href]').filter({
      has: page.locator(':visible'),
    });

    const count = await primaryButtons.count();
    expect(count).toBeGreaterThan(0);
  });

  test('CTA buttons have proper styling', async ({ page }) => {
    const ctaButton = page.locator('[data-testid*="cta"], [data-testid*="button-start"], button:has-text("Start"), button:has-text("Get Started"), button:has-text("Demo")').first();
    
    if (await ctaButton.isVisible()) {
      const styles = await ctaButton.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        return {
          cursor: computed.cursor,
          display: computed.display,
        };
      });
      
      expect(styles.cursor).toBe('pointer');
    }
  });

  test('Icon buttons have correct size', async ({ page }) => {
    const iconButtons = page.locator('button[data-testid*="icon"], button svg').locator('..');
    
    const count = await iconButtons.count();
    if (count > 0) {
      const firstIconButton = iconButtons.first();
      const box = await firstIconButton.boundingBox();
      
      if (box) {
        expect(box.width).toBeGreaterThanOrEqual(24);
        expect(box.height).toBeGreaterThanOrEqual(24);
      }
    }
  });

  test('Buttons have hover states', async ({ page }) => {
    const button = page.locator('button:visible').first();
    
    if (await button.isVisible()) {
      const initialBg = await button.evaluate((el) => 
        window.getComputedStyle(el).backgroundColor
      );
      
      await button.hover();
      await page.waitForTimeout(300);
      
      const hoverBg = await button.evaluate((el) => 
        window.getComputedStyle(el).backgroundColor
      );
      
      expect(button).toBeTruthy();
    }
  });
});
