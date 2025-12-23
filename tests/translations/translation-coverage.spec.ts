import { test, expect } from '@playwright/test';

test.describe('English Translation Coverage', () => {
  test('Home page displays recognizable English content', async ({ page }) => {
    await page.goto('/');
    
    const pageContent = await page.textContent('body') || '';
    
    const hasEnglishMarkers = 
      pageContent.includes('Platform') ||
      pageContent.includes('Solutions') ||
      pageContent.includes('Start') ||
      pageContent.includes('Contact') ||
      pageContent.includes('Demo');
    
    expect(hasEnglishMarkers, 'Home page should have English content').toBe(true);
  });

  test('Platform page has meaningful heading', async ({ page }) => {
    await page.goto('/platform');
    
    const heading = page.locator('h1, h2').first();
    await expect(heading).toBeVisible();
    
    const text = await heading.textContent();
    expect(text?.trim().length, 'Heading must have content').toBeGreaterThan(2);
  });

  test('All primary pages have content', async ({ page }) => {
    const pages = ['/', '/platform', '/solutions', '/pricing', '/demo', '/contact'];
    
    for (const pagePath of pages) {
      await page.goto(pagePath);
      
      const content = await page.textContent('main, [role="main"], body');
      expect(
        content?.length,
        `${pagePath} should have substantial content`
      ).toBeGreaterThan(100);
    }
  });
});

test.describe('Spanish Translation Coverage', () => {
  test('Spanish platform page has Spanish content', async ({ page }) => {
    await page.goto('/es/platform');
    
    const pageContent = await page.textContent('body') || '';
    
    const hasSpanishMarkers = 
      /plataforma|soluciones|empresarial|viaje|planificación/i.test(pageContent) ||
      /[áéíóúñ¿¡]/i.test(pageContent);
    
    expect(hasSpanishMarkers, 'Spanish page should have Spanish text').toBe(true);
  });

  test('Spanish pages have accented characters', async ({ page }) => {
    await page.goto('/es/solutions');
    
    const pageContent = await page.textContent('body') || '';
    
    const hasAccents = /[áéíóúñü¿¡]/i.test(pageContent);
    
    expect(hasAccents, 'Spanish content should include accented characters').toBe(true);
  });
});

test.describe('No Broken Translations', () => {
  test('No "undefined" text visible', async ({ page }) => {
    await page.goto('/');
    
    const undefinedCount = await page.locator('text="undefined"').count();
    expect(undefinedCount, 'Should not display "undefined"').toBe(0);
  });

  test('No "[object Object]" visible', async ({ page }) => {
    await page.goto('/');
    
    const objectCount = await page.locator('text="[object Object]"').count();
    expect(objectCount, 'Should not display "[object Object]"').toBe(0);
  });

  test('No raw translation keys in headings', async ({ page }) => {
    await page.goto('/');
    
    const headings = page.locator('h1:visible, h2:visible, h3:visible');
    const count = await headings.count();
    
    for (let i = 0; i < count; i++) {
      const heading = headings.nth(i);
      const text = await heading.textContent() || '';
      
      const looksLikeRawKey = /^[a-z]+\.[a-z]+(\.[a-z]+)*$/i.test(text.trim());
      
      expect(looksLikeRawKey, `Heading "${text}" should not be a raw key`).toBe(false);
    }
  });

  test('No empty visible text elements', async ({ page }) => {
    await page.goto('/');
    
    const headings = page.locator('h1:visible, h2:visible');
    const count = await headings.count();
    
    for (let i = 0; i < count; i++) {
      const heading = headings.nth(i);
      const text = await heading.textContent();
      
      expect(
        text?.trim().length,
        `Heading ${i} must have content`
      ).toBeGreaterThan(0);
    }
  });

  test('Buttons have labels', async ({ page }) => {
    await page.goto('/');
    
    const buttons = page.locator('button:visible');
    const count = await buttons.count();
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      const text = await button.textContent();
      const hasIcon = await button.locator('svg').count() > 0;
      const ariaLabel = await button.getAttribute('aria-label');
      
      const hasContent = 
        (text && text.trim().length > 0) ||
        hasIcon ||
        (ariaLabel && ariaLabel.length > 0);
      
      expect(hasContent, `Button ${i} must have content`).toBe(true);
    }
  });
});

test.describe('Translation Key Validation', () => {
  test('Navigation items are translated, not raw keys', async ({ page }) => {
    await page.goto('/');
    
    const navLinks = page.locator('nav a:visible, header a:visible');
    const count = await navLinks.count();
    
    for (let i = 0; i < Math.min(count, 10); i++) {
      const link = navLinks.nth(i);
      const text = await link.textContent();
      
      if (text && text.trim().length > 0) {
        const isRawKey = /^nav\.|^menu\.|^header\./i.test(text.trim());
        expect(isRawKey, `Nav "${text}" should not be a raw key`).toBe(false);
      }
    }
  });
});
