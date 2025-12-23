import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('ARIA Labels', () => {
  test('All buttons have accessible names', async ({ page }) => {
    await page.goto('/');
    
    const buttons = page.locator('button:visible');
    const count = await buttons.count();
    
    expect(count, 'Page should have buttons').toBeGreaterThan(0);
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const ariaLabel = await button.getAttribute('aria-label');
      const text = await button.textContent();
      const title = await button.getAttribute('title');
      
      const hasAccessibleName = 
        (ariaLabel && ariaLabel.length > 0) ||
        (text && text.trim().length > 0) ||
        (title && title.length > 0);
      
      expect(hasAccessibleName, `Button ${i} must have accessible name`).toBe(true);
    }
  });

  test('Images have alt text', async ({ page }) => {
    await page.goto('/');
    
    const images = page.locator('img:visible');
    const count = await images.count();
    
    for (let i = 0; i < count; i++) {
      const img = images.nth(i);
      const alt = await img.getAttribute('alt');
      const role = await img.getAttribute('role');
      
      const hasAlt = alt !== null;
      const isDecorativeOrHasAlt = role === 'presentation' || role === 'none' || hasAlt;
      
      expect(isDecorativeOrHasAlt, `Image ${i} must have alt attribute`).toBe(true);
    }
  });

  test('Links have descriptive text', async ({ page }) => {
    await page.goto('/');
    
    const links = page.locator('a:visible');
    const count = await links.count();
    
    for (let i = 0; i < Math.min(count, 20); i++) {
      const link = links.nth(i);
      const text = await link.textContent();
      const ariaLabel = await link.getAttribute('aria-label');
      const hasContent = await link.locator('svg, img').count() > 0;
      
      const hasAccessibleName = 
        (text && text.trim().length > 0) ||
        (ariaLabel && ariaLabel.length > 0) ||
        hasContent;
      
      expect(hasAccessibleName, `Link ${i} must have accessible name or content`).toBe(true);
    }
  });
});

test.describe('Axe Accessibility Audit', () => {
  test('Home page has no critical accessibility violations', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    
    const criticalViolations = results.violations.filter(
      v => v.impact === 'critical'
    );
    
    expect(
      criticalViolations,
      `Critical violations: ${JSON.stringify(criticalViolations.map(v => v.id))}`
    ).toHaveLength(0);
  });

  test('Platform page has no critical accessibility violations', async ({ page }) => {
    await page.goto('/platform');
    await page.waitForLoadState('networkidle');
    
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa'])
      .analyze();
    
    const criticalViolations = results.violations.filter(
      v => v.impact === 'critical'
    );
    
    expect(
      criticalViolations,
      `Critical violations: ${JSON.stringify(criticalViolations.map(v => v.id))}`
    ).toHaveLength(0);
  });

  test('No serious accessibility violations on main pages', async ({ page }) => {
    const pages = ['/', '/platform', '/pricing'];
    
    for (const pagePath of pages) {
      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');
      
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2aa'])
        .analyze();
      
      const seriousViolations = results.violations.filter(
        v => v.impact === 'serious' || v.impact === 'critical'
      );
      
      expect(
        seriousViolations.length,
        `${pagePath} has serious violations: ${seriousViolations.map(v => v.id).join(', ')}`
      ).toBe(0);
    }
  });
});
