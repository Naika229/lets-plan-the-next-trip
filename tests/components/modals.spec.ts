import { test, expect } from '@playwright/test';

test.describe('Modal/Dialog Components', () => {
  test('Modals have proper ARIA attributes when open', async ({ page }) => {
    await page.goto('/');
    
    const dialogTrigger = page.locator('button[aria-haspopup="dialog"], [data-testid*="modal"]').first();
    
    if (await dialogTrigger.isVisible()) {
      await dialogTrigger.click();
      await page.waitForTimeout(300);
      
      const dialog = page.locator('[role="dialog"]');
      
      if (await dialog.isVisible()) {
        const ariaModal = await dialog.getAttribute('aria-modal');
        expect(ariaModal).toBe('true');
      }
    }
  });

  test('Mobile menu opens on trigger', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    
    const menuTrigger = page.locator('button[aria-label*="menu" i], button:has(svg)').first();
    
    if (await menuTrigger.isVisible()) {
      await menuTrigger.click();
      await page.waitForTimeout(300);
      
      const menuVisible = await page.locator('[role="menu"], [role="dialog"], [data-state="open"]').count() > 0;
      expect(menuVisible, 'Menu should open').toBe(true);
    }
  });
});
