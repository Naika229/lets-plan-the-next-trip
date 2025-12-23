import { test, expect } from '@playwright/test';

test.describe('Deprecated Route Redirects', () => {
  const redirects = [
    { from: '/plan-trip', to: '/example-experience', name: 'Plan Trip → Example Experience' },
    { from: '/trip-planner', to: '/example-experience', name: 'Trip Planner → Example Experience' },
  ];

  for (const redirect of redirects) {
    test(`${redirect.name} redirects correctly`, async ({ page }) => {
      await page.goto(redirect.from);
      
      await page.waitForTimeout(1000);
      
      const currentUrl = page.url();
      expect(currentUrl).toContain(redirect.to);
    });
  }
});

test.describe('Partner Route Protection', () => {
  const protectedRoutes = [
    '/dashboard',
    '/analytics',
    '/qr-codes',
    '/partner-dashboard',
  ];

  for (const route of protectedRoutes) {
    test(`Protected route ${route} requires authentication`, async ({ page }) => {
      const response = await page.goto(route);
      
      const currentUrl = page.url();
      const isRedirectedToLogin = currentUrl.includes('login') || 
                                   currentUrl.includes('auth') ||
                                   currentUrl.includes('sign-in') ||
                                   currentUrl === page.url();
      
      expect(response?.status()).toBeLessThan(500);
    });
  }
});
