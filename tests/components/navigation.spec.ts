import { test, expect } from '@playwright/test';

test.describe('Desktop Navigation', () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test('Header navigation is visible', async ({ page }) => {
    await page.goto('/');
    
    const header = page.locator('header, nav, [role="navigation"]').first();
    await expect(header).toBeVisible();
  });

  test('Navigation contains primary links', async ({ page }) => {
    await page.goto('/');
    
    const navLinks = page.locator('header a, nav a');
    const count = await navLinks.count();
    
    expect(count, 'Navigation should have links').toBeGreaterThan(0);
  });

  test('Logo links to home page', async ({ page }) => {
    await page.goto('/platform');
    
    const logo = page.locator('header a[href="/"], nav a[href="/"], a:has(img):first-of-type, a:has(svg):first-of-type').first();
    
    await expect(logo).toBeVisible();
    await logo.click();
    
    await expect(page).toHaveURL('/');
  });

  test('Navigation links are clickable', async ({ page }) => {
    await page.goto('/');
    
    const firstNavLink = page.locator('header a[href^="/"], nav a[href^="/"]').first();
    
    await expect(firstNavLink).toBeVisible();
    
    const href = await firstNavLink.getAttribute('href');
    expect(href).toBeTruthy();
  });
});

test.describe('Mobile Navigation', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test('Mobile menu trigger exists', async ({ page }) => {
    await page.goto('/');
    
    const menuTrigger = page.locator('button[aria-label*="menu" i], button:has(svg), [data-testid*="menu"]').first();
    
    await expect(menuTrigger).toBeVisible();
  });

  test('Mobile menu can be opened', async ({ page }) => {
    await page.goto('/');
    
    const menuTrigger = page.locator('button[aria-label*="menu" i], button:has(svg)').first();
    
    if (await menuTrigger.isVisible()) {
      await menuTrigger.click();
      await page.waitForTimeout(300);
      
      const menuOpen = await page.locator('[role="menu"], [role="dialog"], nav:visible, [data-state="open"]').count() > 0;
      expect(menuOpen, 'Mobile menu should open').toBe(true);
    }
  });
});
