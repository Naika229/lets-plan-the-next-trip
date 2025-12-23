import { test, expect } from '@playwright/test';

test.describe('Primary Route Validation', () => {
  const primaryRoutes = [
    { path: '/', name: 'Home' },
    { path: '/platform', name: 'Platform' },
    { path: '/solutions', name: 'Solutions' },
    { path: '/partners', name: 'Partners' },
    { path: '/pricing', name: 'Pricing' },
    { path: '/demo', name: 'Demo' },
    { path: '/example-experience', name: 'Example Experience' },
    { path: '/start-trial', name: 'Start Trial' },
    { path: '/docs', name: 'Documentation' },
    { path: '/contact', name: 'Contact' },
  ];

  for (const route of primaryRoutes) {
    test(`${route.name} (${route.path}) loads with 200 status`, async ({ page }) => {
      const response = await page.goto(route.path);
      
      expect(response?.status()).toBe(200);
      
      const body = page.locator('body');
      await expect(body).toBeVisible();
      
      const content = page.locator('main, [role="main"], #root > div');
      await expect(content.first()).toBeVisible();
    });

    test(`${route.name} (${route.path}) has no JavaScript errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      
      await page.goto(route.path);
      await page.waitForTimeout(1000);
      
      expect(errors.length, `JavaScript errors found: ${errors.join(', ')}`).toBe(0);
    });
  }

  test('404 page displays for unknown routes', async ({ page }) => {
    await page.goto('/unknown-route-xyz-123');
    
    const notFoundIndicator = page.locator('text=/not found|404/i').first();
    await expect(notFoundIndicator).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Route Content Validation', () => {
  test('Home page has CTA button', async ({ page }) => {
    await page.goto('/');
    
    const ctaButton = page.locator('button, a').filter({ hasText: /start|demo|trial|get started/i }).first();
    await expect(ctaButton).toBeVisible();
  });

  test('Platform page has platform features', async ({ page }) => {
    await page.goto('/platform');
    
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();
    await expect(heading).not.toBeEmpty();
  });

  test('Pricing page has pricing tiers', async ({ page }) => {
    await page.goto('/pricing');
    
    const priceIndicator = page.locator('text=/\\$|price|month|year|free/i').first();
    await expect(priceIndicator).toBeVisible();
  });

  test('Contact page has contact form or info', async ({ page }) => {
    await page.goto('/contact');
    
    const formOrContact = page.locator('form, input[type="email"], text=/email|contact|message/i').first();
    await expect(formOrContact).toBeVisible();
  });
});
