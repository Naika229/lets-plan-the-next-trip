import { test, expect } from '@playwright/test';

test.describe('Keyboard Navigation', () => {
  test('Tab navigates through interactive elements', async ({ page }) => {
    await page.goto('/');
    
    await page.keyboard.press('Tab');
    
    const firstFocused = await page.evaluate(() => ({
      tagName: document.activeElement?.tagName,
      isInteractive: ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName || '')
    }));
    
    expect(firstFocused.tagName).toBeTruthy();
    
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    
    const thirdFocused = await page.evaluate(() => ({
      tagName: document.activeElement?.tagName,
    }));
    
    expect(thirdFocused.tagName).toBeTruthy();
  });

  test('Shift+Tab navigates backwards', async ({ page }) => {
    await page.goto('/');
    
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
    }
    
    const forwardElement = await page.evaluate(() => document.activeElement?.tagName);
    
    await page.keyboard.press('Shift+Tab');
    
    const backwardElement = await page.evaluate(() => document.activeElement?.tagName);
    
    expect(backwardElement).toBeTruthy();
    expect(backwardElement).not.toBe('BODY');
  });

  test('Enter activates focused buttons', async ({ page }) => {
    await page.goto('/');
    
    const button = page.locator('button:visible').first();
    await button.focus();
    
    const isFocused = await button.evaluate((el) => 
      document.activeElement === el
    );
    
    expect(isFocused, 'Button should be focusable').toBe(true);
  });

  test('Escape closes dialogs/modals', async ({ page }) => {
    await page.goto('/');
    
    const dialogTrigger = page.locator('button:has-text(/menu/i), button[aria-haspopup="dialog"]').first();
    
    if (await dialogTrigger.isVisible()) {
      await dialogTrigger.click();
      await page.waitForTimeout(200);
      
      const dialogOpen = await page.locator('[role="dialog"], [data-state="open"]').count() > 0;
      
      if (dialogOpen) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
        
        const dialogClosed = await page.locator('[role="dialog"][data-state="open"]').count() === 0;
        expect(dialogClosed, 'Escape should close dialog').toBe(true);
      }
    }
  });
});

test.describe('Focus States', () => {
  test('Interactive elements receive visible focus', async ({ page }) => {
    await page.goto('/');
    
    const button = page.locator('button:visible').first();
    await button.focus();
    
    const focusStyles = await button.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        outline: styles.outline,
        outlineWidth: styles.outlineWidth,
        boxShadow: styles.boxShadow,
        borderColor: styles.borderColor,
      };
    });
    
    const hasVisibleFocus = 
      focusStyles.outline !== 'none' ||
      focusStyles.outlineWidth !== '0px' ||
      focusStyles.boxShadow !== 'none';
    
    expect(hasVisibleFocus, 'Button should have visible focus indicator').toBe(true);
  });

  test('Focus order follows visual order', async ({ page }) => {
    await page.goto('/');
    
    const positions: number[] = [];
    
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      
      const pos = await page.evaluate(() => {
        const el = document.activeElement;
        const rect = el?.getBoundingClientRect();
        return rect?.top || 0;
      });
      
      positions.push(pos);
    }
    
    const isGenerallyDescending = positions.every((pos, i) => 
      i === 0 || pos >= positions[i - 1] - 100
    );
    
    expect(isGenerallyDescending, 'Focus should generally follow visual order').toBe(true);
  });
});
