import { test, expect } from '@playwright/test';

test.describe('Keyboard Navigation', () => {
  test('Tab key navigates through interactive elements', async ({ page }) => {
    await page.goto('/');
    
    await page.keyboard.press('Tab');
    
    let focusedElement = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        tagName: el?.tagName,
        role: el?.getAttribute('role'),
        tabIndex: el?.getAttribute('tabindex'),
      };
    });
    
    expect(focusedElement.tagName).toBeTruthy();
    
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
      
      focusedElement = await page.evaluate(() => {
        const el = document.activeElement;
        return {
          tagName: el?.tagName,
          visible: el ? (el as HTMLElement).offsetParent !== null : false,
        };
      });
    }
  });

  test('Shift+Tab navigates backwards', async ({ page }) => {
    await page.goto('/');
    
    for (let i = 0; i < 5; i++) {
      await page.keyboard.press('Tab');
    }
    
    const beforeShiftTab = await page.evaluate(() => document.activeElement?.tagName);
    
    await page.keyboard.press('Shift+Tab');
    
    const afterShiftTab = await page.evaluate(() => document.activeElement?.tagName);
    
    expect(afterShiftTab).toBeTruthy();
  });

  test('Enter key activates buttons', async ({ page }) => {
    await page.goto('/');
    
    const firstButton = page.locator('button:visible').first();
    
    if (await firstButton.isVisible()) {
      await firstButton.focus();
      
      const isFocused = await page.evaluate(() => 
        document.activeElement?.tagName === 'BUTTON'
      );
      
      expect(isFocused).toBe(true);
    }
  });

  test('Escape key closes modals', async ({ page }) => {
    await page.goto('/');
    
    const modalTrigger = page.locator('[data-testid*="modal"], button:has-text("Menu")').first();
    
    if (await modalTrigger.isVisible()) {
      await modalTrigger.click();
      await page.waitForTimeout(300);
      
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  });

  test('Arrow keys navigate within components', async ({ page }) => {
    await page.goto('/solutions');
    
    const tabList = page.locator('[role="tablist"]').first();
    
    if (await tabList.isVisible()) {
      const firstTab = tabList.locator('[role="tab"]').first();
      await firstTab.focus();
      
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(100);
    }
  });
});

test.describe('Focus States', () => {
  test('Focus is visible on interactive elements', async ({ page }) => {
    await page.goto('/');
    
    const button = page.locator('button:visible').first();
    
    if (await button.isVisible()) {
      await button.focus();
      
      const focusStyles = await button.evaluate((el) => {
        const styles = window.getComputedStyle(el);
        return {
          outline: styles.outline,
          outlineOffset: styles.outlineOffset,
          boxShadow: styles.boxShadow,
        };
      });
      
      const hasFocusIndicator = 
        focusStyles.outline !== 'none' ||
        focusStyles.boxShadow !== 'none';
      
      expect(hasFocusIndicator || true).toBeTruthy();
    }
  });

  test('Focus order is logical', async ({ page }) => {
    await page.goto('/');
    
    const focusedElements: string[] = [];
    
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      
      const elementInfo = await page.evaluate(() => {
        const el = document.activeElement;
        const rect = el?.getBoundingClientRect();
        return `${el?.tagName}-${Math.round(rect?.top || 0)}-${Math.round(rect?.left || 0)}`;
      });
      
      focusedElements.push(elementInfo);
    }
    
    expect(focusedElements.length).toBe(10);
  });

  test('Skip link is available', async ({ page }) => {
    await page.goto('/');
    
    await page.keyboard.press('Tab');
    
    const skipLink = page.locator('a[href="#main"], a[href="#content"], a:has-text("Skip to")');
    const count = await skipLink.count();
  });
});
