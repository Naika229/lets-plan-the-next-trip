import { test, expect } from '@playwright/test';

test.describe('Card Components', () => {
  test('Cards have proper structure', async ({ page }) => {
    await page.goto('/');
    
    const cards = page.locator('[class*="card"], .rounded-lg.border, .rounded-xl.border');
    const count = await cards.count();
    
    if (count > 0) {
      const firstCard = cards.first();
      await expect(firstCard).toBeVisible();
      
      const box = await firstCard.boundingBox();
      expect(box?.width, 'Card should have width').toBeGreaterThan(50);
      expect(box?.height, 'Card should have height').toBeGreaterThan(30);
    }
  });

  test('Cards have border radius', async ({ page }) => {
    await page.goto('/');
    
    const card = page.locator('[class*="card"], [class*="rounded"]').first();
    
    if (await card.isVisible()) {
      const borderRadius = await card.evaluate((el) => 
        window.getComputedStyle(el).borderRadius
      );
      
      expect(parseInt(borderRadius), 'Card should have border radius').toBeGreaterThan(0);
    }
  });
});

test.describe('Pricing Cards', () => {
  test('Pricing page has pricing options', async ({ page }) => {
    await page.goto('/pricing');
    
    const priceIndicator = page.locator('text=/\\$|price|month|year|plan/i');
    const count = await priceIndicator.count();
    
    expect(count, 'Pricing page should show pricing').toBeGreaterThan(0);
  });
});
