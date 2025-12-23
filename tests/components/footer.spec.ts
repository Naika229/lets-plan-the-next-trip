import { test, expect } from '@playwright/test';

test.describe('Footer Component', () => {
  test('Footer is present on page', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    
    const footer = page.locator('footer');
    const count = await footer.count();
    
    expect(count, 'Page should have footer element').toBeGreaterThan(0);
  });

  test('Footer contains links', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    const footerLinks = page.locator('footer a');
    const count = await footerLinks.count();
    
    expect(count, 'Footer should have navigation links').toBeGreaterThan(0);
  });

  test('Footer links are valid', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    const footerLinks = page.locator('footer a');
    const count = await footerLinks.count();
    
    for (let i = 0; i < Math.min(count, 5); i++) {
      const link = footerLinks.nth(i);
      const href = await link.getAttribute('href');
      
      expect(href, `Footer link ${i} should have href`).toBeTruthy();
    }
  });
});
