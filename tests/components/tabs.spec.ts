import { test, expect } from '@playwright/test';

test.describe('Tab Components', () => {
  test('Tabs are interactive', async ({ page }) => {
    await page.goto('/solutions');
    
    const tabList = page.locator('[role="tablist"]');
    
    if (await tabList.count() > 0) {
      const tabs = tabList.first().locator('[role="tab"]');
      const count = await tabs.count();
      
      expect(count, 'Tab list should have tabs').toBeGreaterThan(0);
      
      if (count > 1) {
        await tabs.nth(1).click();
        await page.waitForTimeout(200);
        
        const activeState = await tabs.nth(1).getAttribute('data-state');
        const ariaSelected = await tabs.nth(1).getAttribute('aria-selected');
        
        expect(
          activeState === 'active' || ariaSelected === 'true',
          'Clicked tab should become active'
        ).toBe(true);
      }
    }
  });

  test('Tab panels exist for tabs', async ({ page }) => {
    await page.goto('/solutions');
    
    const tabPanels = page.locator('[role="tabpanel"]');
    const tabs = page.locator('[role="tab"]');
    
    const tabCount = await tabs.count();
    const panelCount = await tabPanels.count();
    
    if (tabCount > 0) {
      expect(panelCount, 'Should have tab panels').toBeGreaterThan(0);
    }
  });
});
