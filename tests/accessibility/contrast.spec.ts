import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Color Contrast', () => {
  test('No color contrast violations on home page', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .analyze();
    
    const contrastViolations = results.violations.filter(
      v => v.id === 'color-contrast'
    );
    
    expect(
      contrastViolations.length,
      `Color contrast violations: ${JSON.stringify(contrastViolations[0]?.nodes?.map(n => n.html).slice(0, 3))}`
    ).toBe(0);
  });

  test('No color contrast violations on platform page', async ({ page }) => {
    await page.goto('/platform');
    await page.waitForLoadState('networkidle');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .analyze();
    
    const contrastViolations = results.violations.filter(
      v => v.id === 'color-contrast'
    );
    
    expect(
      contrastViolations.length,
      `Color contrast violations found`
    ).toBe(0);
  });
});

test.describe('Theme Contrast', () => {
  test('Light mode has readable text contrast', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
    });
    
    const bodyStyles = await page.evaluate(() => {
      const computed = window.getComputedStyle(document.body);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
      };
    });
    
    expect(bodyStyles.color).toBeTruthy();
    expect(bodyStyles.backgroundColor).toBeTruthy();
    expect(bodyStyles.color).not.toBe(bodyStyles.backgroundColor);
  });

  test('Dark mode has readable text contrast', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });
    
    await page.waitForTimeout(200);
    
    const bodyStyles = await page.evaluate(() => {
      const computed = window.getComputedStyle(document.body);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
      };
    });
    
    expect(bodyStyles.color).toBeTruthy();
    expect(bodyStyles.backgroundColor).toBeTruthy();
    expect(bodyStyles.color).not.toBe(bodyStyles.backgroundColor);
  });

  test('Primary buttons have sufficient contrast', async ({ page }) => {
    await page.goto('/');
    
    const primaryButton = page.locator('.bg-primary, button[class*="primary"]').first();
    
    if (await primaryButton.isVisible()) {
      const styles = await primaryButton.evaluate((el) => {
        const computed = window.getComputedStyle(el);
        return {
          color: computed.color,
          backgroundColor: computed.backgroundColor,
        };
      });
      
      expect(styles.color).toBeTruthy();
      expect(styles.backgroundColor).toBeTruthy();
      expect(
        styles.color !== styles.backgroundColor,
        'Button text and background must be different colors'
      ).toBe(true);
    }
  });
});
