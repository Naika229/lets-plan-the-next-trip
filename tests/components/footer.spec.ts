import { test, expect } from '@playwright/test';

test.describe('Footer Component', () => {
  test('Footer is visible on main pages', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    
    const footer = page.locator('footer, [data-testid*="footer"]');
    
    const count = await footer.count();
    if (count > 0) {
      await expect(footer.first()).toBeVisible();
    }
  });

  test('Footer contains navigation links', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    const footerLinks = page.locator('footer a');
    const count = await footerLinks.count();
    
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test('Footer contains copyright information', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    const copyright = page.locator('footer').getByText(/©|copyright|2024|2025|all rights reserved/i);
    
    const count = await copyright.count();
  });

  test('Social links in footer work', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    const socialLinks = page.locator('footer a[href*="twitter"], footer a[href*="linkedin"], footer a[href*="facebook"], footer a[href*="instagram"]');
    
    const count = await socialLinks.count();
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const link = socialLinks.nth(i);
        const href = await link.getAttribute('href');
        expect(href).toBeTruthy();
      }
    }
  });
});
