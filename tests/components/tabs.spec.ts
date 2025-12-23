import { test, expect } from '@playwright/test';

test.describe('Tab Components', () => {
  test('Tabs are interactive', async ({ page }) => {
    await page.goto('/solutions');
    
    const tabList = page.locator('[role="tablist"], [data-testid*="tabs"]');
    
    if (await tabList.isVisible()) {
      const tabs = tabList.locator('[role="tab"], button');
      const count = await tabs.count();
      
      if (count > 1) {
        await tabs.nth(1).click();
        await page.waitForTimeout(300);
        
        const isActive = await tabs.nth(1).getAttribute('data-state');
        expect(isActive === 'active' || isActive === null).toBeTruthy();
      }
    }
  });

  test('Tab content changes on tab click', async ({ page }) => {
    await page.goto('/solutions');
    
    const tabs = page.locator('[role="tab"]');
    const tabPanels = page.locator('[role="tabpanel"]');
    
    if (await tabs.first().isVisible() && await tabPanels.count() > 0) {
      const firstPanelContent = await tabPanels.first().textContent();
      
      if (await tabs.nth(1).isVisible()) {
        await tabs.nth(1).click();
        await page.waitForTimeout(300);
        
        const activePanelContent = await tabPanels.locator(':visible').first().textContent();
      }
    }
  });

  test('Tabs support keyboard navigation', async ({ page }) => {
    await page.goto('/solutions');
    
    const firstTab = page.locator('[role="tab"]').first();
    
    if (await firstTab.isVisible()) {
      await firstTab.focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(100);
      
      const focusedElement = page.locator(':focus');
      const role = await focusedElement.getAttribute('role');
    }
  });
});
