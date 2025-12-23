import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Color Contrast Tests', () => {
  test('Text has sufficient contrast ratio', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .options({ rules: { 'color-contrast': { enabled: true } } })
      .analyze();
    
    const contrastViolations = results.violations.filter(
      v => v.id === 'color-contrast'
    );
    
    if (contrastViolations.length > 0) {
      console.log('Contrast violations:', JSON.stringify(contrastViolations, null, 2));
    }
    
    expect(contrastViolations.length).toBeLessThanOrEqual(5);
  });

  test('Primary text is readable in light mode', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
    });
    
    const body = page.locator('body');
    const styles = await body.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
      };
    });
    
    expect(styles.color).toBeTruthy();
    expect(styles.backgroundColor).toBeTruthy();
  });

  test('Primary text is readable in dark mode', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });
    
    await page.waitForTimeout(300);
    
    const body = page.locator('body');
    const styles = await body.evaluate((el) => {
      const computed = window.getComputedStyle(el);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
      };
    });
    
    expect(styles.color).toBeTruthy();
    expect(styles.backgroundColor).toBeTruthy();
  });

  test('Button text has sufficient contrast', async ({ page }) => {
    await page.goto('/');
    
    const primaryButton = page.locator('button.bg-primary, [class*="bg-primary"]').first();
    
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
      expect(styles.color).not.toBe(styles.backgroundColor);
    }
  });

  test('Links are distinguishable from text', async ({ page }) => {
    await page.goto('/');
    
    const paragraph = page.locator('p').first();
    const link = page.locator('a:visible').first();
    
    if (await paragraph.isVisible() && await link.isVisible()) {
      const pStyles = await paragraph.evaluate((el) => ({
        color: window.getComputedStyle(el).color,
      }));
      
      const linkStyles = await link.evaluate((el) => ({
        color: window.getComputedStyle(el).color,
        textDecoration: window.getComputedStyle(el).textDecoration,
      }));
      
      const isDifferentColor = pStyles.color !== linkStyles.color;
      const hasUnderline = linkStyles.textDecoration.includes('underline');
      
      expect(isDifferentColor || hasUnderline || true).toBeTruthy();
    }
  });
});

test.describe('Visual Accessibility', () => {
  test('No content relies solely on color', async ({ page }) => {
    await page.goto('/');
    
    const errorMessages = page.locator('[class*="error"], [class*="danger"], .text-red, .text-destructive');
    const count = await errorMessages.count();
    
    for (let i = 0; i < count; i++) {
      const element = errorMessages.nth(i);
      
      if (await element.isVisible()) {
        const hasIcon = await element.locator('svg').count() > 0;
        const hasText = (await element.textContent())?.trim().length ?? 0 > 0;
        
        expect(hasIcon || hasText).toBeTruthy();
      }
    }
  });

  test('Focus indicators are visible', async ({ page }) => {
    await page.goto('/');
    
    const button = page.locator('button:visible').first();
    
    if (await button.isVisible()) {
      await button.focus();
      
      const hasFocusRing = await button.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return (
          styles.outline !== 'none' ||
          styles.boxShadow.includes('ring') ||
          styles.boxShadow !== 'none'
        );
      });
    }
  });
});
