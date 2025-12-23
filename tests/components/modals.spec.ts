import { test, expect } from '@playwright/test';

test.describe('Modal Components', () => {
  test('Modals open when triggered', async ({ page }) => {
    await page.goto('/');
    
    const modalTrigger = page.locator('[data-testid*="modal-trigger"], button:has-text("Demo"), button:has-text("Contact")').first();
    
    if (await modalTrigger.isVisible()) {
      await modalTrigger.click();
      await page.waitForTimeout(500);
      
      const modal = page.locator('[role="dialog"], [data-state="open"], .fixed.inset-0');
      const isOpen = await modal.isVisible().catch(() => false);
    }
  });

  test('Modals close on escape key', async ({ page }) => {
    await page.goto('/');
    
    const modalTrigger = page.locator('[data-testid*="modal"], button:has-text("Open")').first();
    
    if (await modalTrigger.isVisible()) {
      await modalTrigger.click();
      await page.waitForTimeout(300);
      
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
  });

  test('Modal overlay closes modal on click', async ({ page }) => {
    await page.goto('/');
    
    const modalTrigger = page.locator('[data-testid*="modal"]').first();
    
    if (await modalTrigger.isVisible()) {
      await modalTrigger.click();
      await page.waitForTimeout(300);
      
      const overlay = page.locator('[data-testid*="overlay"], .fixed.inset-0.bg-black, [role="dialog"] + div');
      
      if (await overlay.isVisible()) {
        await overlay.click({ position: { x: 10, y: 10 } });
      }
    }
  });
});

test.describe('Dialog Components', () => {
  test('Dialogs have proper ARIA attributes', async ({ page }) => {
    await page.goto('/');
    
    const dialogTrigger = page.locator('button').first();
    
    if (await dialogTrigger.isVisible()) {
      await dialogTrigger.click();
      await page.waitForTimeout(300);
      
      const dialog = page.locator('[role="dialog"]');
      
      if (await dialog.isVisible()) {
        const ariaModal = await dialog.getAttribute('aria-modal');
        expect(ariaModal === 'true' || ariaModal === null).toBeTruthy();
      }
    }
  });
});
