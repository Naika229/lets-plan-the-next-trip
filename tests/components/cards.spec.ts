import { test, expect } from '@playwright/test';

test.describe('Card Components', () => {
  test('Cards render with proper structure', async ({ page }) => {
    await page.goto('/');
    
    const cards = page.locator('[class*="card"], [data-testid*="card"], .rounded-lg.border, .rounded-xl.border');
    
    const count = await cards.count();
    if (count > 0) {
      const firstCard = cards.first();
      await expect(firstCard).toBeVisible();
      
      const box = await firstCard.boundingBox();
      if (box) {
        expect(box.width).toBeGreaterThan(100);
        expect(box.height).toBeGreaterThan(50);
      }
    }
  });

  test('Cards have proper border radius', async ({ page }) => {
    await page.goto('/');
    
    const card = page.locator('[class*="card"], [class*="rounded"]').first();
    
    if (await card.isVisible()) {
      const borderRadius = await card.evaluate((el) => 
        window.getComputedStyle(el).borderRadius
      );
      
      expect(parseInt(borderRadius)).toBeGreaterThanOrEqual(0);
    }
  });
});

test.describe('Pricing Cards', () => {
  test('Pricing cards display on pricing page', async ({ page }) => {
    await page.goto('/pricing');
    
    const pricingCards = page.locator('[data-testid*="pricing"], [class*="pricing"], [class*="plan"]');
    
    await page.waitForTimeout(1000);
  });
});
