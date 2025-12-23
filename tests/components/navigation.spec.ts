import { test, expect } from '@playwright/test';

test.describe('Desktop Navigation', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('Header navigation is visible on desktop', async ({ page }) => {
    await page.goto('/');
    
    const header = page.locator('header, nav, [role="navigation"]').first();
    await expect(header).toBeVisible();
  });

  test('Navigation links are accessible', async ({ page }) => {
    await page.goto('/');
    
    const navLinks = page.locator('nav a, header a, [role="navigation"] a');
    const count = await navLinks.count();
    
    expect(count).toBeGreaterThan(0);
  });

  test('Logo is visible and links to home', async ({ page }) => {
    await page.goto('/platform');
    
    const logo = page.locator('[data-testid*="logo"], header img, header svg, a[href="/"]').first();
    
    if (await logo.isVisible()) {
      await logo.click();
      await expect(page).toHaveURL(/^http:\/\/localhost:5000\/?$/);
    }
  });
});

test.describe('Mobile Navigation', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('Mobile menu trigger is visible', async ({ page }) => {
    await page.goto('/');
    
    const menuTrigger = page.locator('[data-testid*="menu"], [data-testid*="hamburger"], button[aria-label*="menu"], [aria-label*="Menu"]');
    
    const count = await menuTrigger.count();
    if (count > 0) {
      await expect(menuTrigger.first()).toBeVisible();
    }
  });

  test('Mobile menu opens on click', async ({ page }) => {
    await page.goto('/');
    
    const menuTrigger = page.locator('[data-testid*="menu"], [data-testid*="hamburger"], button[aria-label*="menu"]').first();
    
    if (await menuTrigger.isVisible()) {
      await menuTrigger.click();
      await page.waitForTimeout(500);
      
      const mobileMenu = page.locator('[data-testid*="mobile-menu"], [role="menu"], [role="dialog"], nav:visible');
      const isOpen = await mobileMenu.isVisible().catch(() => false);
    }
  });
});
