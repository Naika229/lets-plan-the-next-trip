import { test, expect } from '@playwright/test';

test.describe('Primary Route Validation', () => {
  const primaryRoutes = [
    { path: '/', name: 'Home/Platform', expectedTitle: /PlanTheNextTrip|Platform/i },
    { path: '/platform', name: 'Platform', expectedTitle: /Platform/i },
    { path: '/solutions', name: 'Solutions', expectedTitle: /Solutions/i },
    { path: '/partners', name: 'Partners', expectedTitle: /Partners/i },
    { path: '/pricing', name: 'Pricing', expectedTitle: /Pricing/i },
    { path: '/demo', name: 'Demo', expectedTitle: /Demo/i },
    { path: '/example-experience', name: 'Example Experience', expectedTitle: /Experience/i },
    { path: '/start-trial', name: 'Start Trial', expectedTitle: /Trial/i },
    { path: '/docs', name: 'Documentation', expectedTitle: /Docs|Documentation/i },
    { path: '/contact', name: 'Contact', expectedTitle: /Contact/i },
  ];

  for (const route of primaryRoutes) {
    test(`${route.name} (${route.path}) loads successfully`, async ({ page }) => {
      const response = await page.goto(route.path);
      
      expect(response?.status()).toBeLessThan(400);
      await expect(page).toHaveURL(new RegExp(route.path.replace('/', '\\/')));
      
      const body = page.locator('body');
      await expect(body).toBeVisible();
      
      const hasContent = await page.locator('main, [role="main"], .container, #root').first().isVisible();
      expect(hasContent).toBeTruthy();
    });
  }

  test('404 page displays for unknown routes', async ({ page }) => {
    await page.goto('/unknown-route-that-does-not-exist');
    
    const notFoundText = page.getByText(/not found|404|page doesn't exist/i);
    await expect(notFoundText).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Route Response Status', () => {
  test('All primary routes return 200 status', async ({ page }) => {
    const routes = ['/', '/platform', '/solutions', '/pricing', '/demo'];
    
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `Route ${route} should return 200`).toBe(200);
    }
  });
});
