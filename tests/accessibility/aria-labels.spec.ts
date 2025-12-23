import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('ARIA Labels and Accessibility', () => {
  test.describe('ARIA Labels', () => {
    test('Interactive elements have accessible names', async ({ page }) => {
      await page.goto('/');
      
      const buttons = page.locator('button');
      const count = await buttons.count();
      
      for (let i = 0; i < Math.min(count, 10); i++) {
        const button = buttons.nth(i);
        
        if (await button.isVisible()) {
          const ariaLabel = await button.getAttribute('aria-label');
          const ariaLabelledBy = await button.getAttribute('aria-labelledby');
          const text = await button.textContent();
          const title = await button.getAttribute('title');
          
          const hasAccessibleName = 
            (ariaLabel && ariaLabel.length > 0) ||
            (ariaLabelledBy && ariaLabelledBy.length > 0) ||
            (text && text.trim().length > 0) ||
            (title && title.length > 0);
          
          expect(hasAccessibleName, `Button ${i} should have accessible name`).toBeTruthy();
        }
      }
    });

    test('Images have alt text', async ({ page }) => {
      await page.goto('/');
      
      const images = page.locator('img');
      const count = await images.count();
      
      for (let i = 0; i < count; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute('alt');
        const role = await img.getAttribute('role');
        
        const isDecorative = role === 'presentation' || role === 'none' || alt === '';
        const hasAlt = alt !== null;
        
        expect(hasAlt, `Image ${i} should have alt attribute`).toBeTruthy();
      }
    });

    test('Form inputs have labels', async ({ page }) => {
      await page.goto('/contact');
      
      const inputs = page.locator('input:not([type="hidden"]), textarea, select');
      const count = await inputs.count();
      
      for (let i = 0; i < count; i++) {
        const input = inputs.nth(i);
        
        if (await input.isVisible()) {
          const id = await input.getAttribute('id');
          const ariaLabel = await input.getAttribute('aria-label');
          const ariaLabelledBy = await input.getAttribute('aria-labelledby');
          const placeholder = await input.getAttribute('placeholder');
          
          let hasLabel = ariaLabel || ariaLabelledBy;
          
          if (id) {
            const label = page.locator(`label[for="${id}"]`);
            const labelCount = await label.count();
            hasLabel = hasLabel || labelCount > 0;
          }
          
          hasLabel = hasLabel || placeholder;
          
          expect(hasLabel, `Input ${i} should have a label`).toBeTruthy();
        }
      }
    });

    test('Links have descriptive text', async ({ page }) => {
      await page.goto('/');
      
      const links = page.locator('a');
      const count = await links.count();
      
      for (let i = 0; i < Math.min(count, 20); i++) {
        const link = links.nth(i);
        
        if (await link.isVisible()) {
          const text = await link.textContent();
          const ariaLabel = await link.getAttribute('aria-label');
          const title = await link.getAttribute('title');
          const hasIcon = await link.locator('svg, img').count() > 0;
          
          const hasDescriptiveText = 
            (text && text.trim().length > 0) ||
            ariaLabel ||
            title ||
            hasIcon;
          
          expect(hasDescriptiveText, `Link ${i} should have descriptive text`).toBeTruthy();
        }
      }
    });
  });

  test.describe('Axe Accessibility Audit', () => {
    test('Home page passes accessibility audit', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(1000);
      
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .exclude('[data-testid="skip-a11y"]')
        .analyze();
      
      const criticalViolations = accessibilityScanResults.violations.filter(
        v => v.impact === 'critical' || v.impact === 'serious'
      );
      
      if (criticalViolations.length > 0) {
        console.log('Critical accessibility violations:', JSON.stringify(criticalViolations, null, 2));
      }
      
      expect(criticalViolations.length).toBe(0);
    });

    test('Platform page passes accessibility audit', async ({ page }) => {
      await page.goto('/platform');
      await page.waitForTimeout(1000);
      
      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      
      const criticalViolations = accessibilityScanResults.violations.filter(
        v => v.impact === 'critical'
      );
      
      expect(criticalViolations.length).toBe(0);
    });
  });
});
