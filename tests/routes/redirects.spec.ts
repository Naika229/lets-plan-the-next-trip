import { test, expect } from '@playwright/test';

test.describe('Deprecated Route Redirects', () => {
  test('/plan-trip redirects to /example-experience', async ({ page }) => {
    await page.goto('/plan-trip');
    await page.waitForURL('**/example-experience**', { timeout: 5000 });
    
    expect(page.url()).toContain('/example-experience');
  });

  test('/trip-planner redirects to /example-experience', async ({ page }) => {
    await page.goto('/trip-planner');
    await page.waitForURL('**/example-experience**', { timeout: 5000 });
    
    expect(page.url()).toContain('/example-experience');
  });
});

test.describe('Protected Route Security', () => {
  const protectedRoutes = [
    '/admin',
    '/analytics',
    '/qr-codes',
    '/partner-dashboard',
    '/dashboard',
    '/manage',
  ];

  for (const route of protectedRoutes) {
    test(`${route} blocks unauthenticated access`, async ({ page }) => {
      const response = await page.goto(route);
      const status = response?.status() || 200;
      const finalUrl = page.url();
      
      const wasRedirectedToAuth = 
        finalUrl.includes('login') || 
        finalUrl.includes('auth') ||
        finalUrl.includes('sign-in') ||
        !finalUrl.includes(route);
      
      const receivedUnauthorized = status === 401 || status === 403;
      
      const showsLoginPrompt = await page.locator('text=/sign in|log in|unauthorized|access denied|authentication required/i').count() > 0;
      
      const isSecure = wasRedirectedToAuth || receivedUnauthorized || showsLoginPrompt;
      
      expect(
        isSecure,
        `Protected route ${route} must redirect to login, return 401/403, or show login prompt. Got status ${status} at ${finalUrl}`
      ).toBe(true);
    });
  }
});
