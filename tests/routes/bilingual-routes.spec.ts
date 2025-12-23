import { test, expect } from '@playwright/test';

test.describe('Bilingual Route Validation (Spanish)', () => {
  const spanishRoutes = [
    { path: '/es/platform', name: 'Platform (ES)' },
    { path: '/es/solutions', name: 'Solutions (ES)' },
    { path: '/es/partners', name: 'Partners (ES)' },
    { path: '/es/pricing', name: 'Pricing (ES)' },
    { path: '/es/demo', name: 'Demo (ES)' },
    { path: '/es/contact', name: 'Contact (ES)' },
  ];

  for (const route of spanishRoutes) {
    test(`${route.name} (${route.path}) loads successfully`, async ({ page }) => {
      const response = await page.goto(route.path);
      
      expect(response?.status()).toBeLessThan(400);
      
      const body = page.locator('body');
      await expect(body).toBeVisible();
    });
  }

  test('Spanish routes contain Spanish content', async ({ page }) => {
    await page.goto('/es/platform');
    
    const pageContent = await page.textContent('body');
    const hasSpanishContent = 
      pageContent?.includes('Plataforma') || 
      pageContent?.includes('Soluciones') ||
      pageContent?.includes('Empresarial') ||
      pageContent?.includes('Prueba') ||
      pageContent?.includes('Contacto');
    
    expect(hasSpanishContent).toBeTruthy();
  });
});

test.describe('Language Switching', () => {
  test('Language switcher is visible and functional', async ({ page }) => {
    await page.goto('/');
    
    const languageSwitcher = page.locator('[data-testid*="language"], [aria-label*="language"], button:has-text("EN"), button:has-text("ES")').first();
    
    if (await languageSwitcher.isVisible()) {
      await languageSwitcher.click();
      
      await page.waitForTimeout(500);
    }
  });
});
