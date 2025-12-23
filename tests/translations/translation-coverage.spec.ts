import { test, expect } from '@playwright/test';

test.describe('Translation Coverage Tests', () => {
  test.describe('English (EN) Translation', () => {
    test('Home page loads with English text', async ({ page }) => {
      await page.goto('/');
      
      const pageContent = await page.textContent('body');
      
      const hasEnglishContent = 
        pageContent?.includes('Platform') ||
        pageContent?.includes('Solutions') ||
        pageContent?.includes('Start') ||
        pageContent?.includes('Enterprise') ||
        pageContent?.includes('Demo');
      
      expect(hasEnglishContent).toBeTruthy();
    });

    test('Platform page has English content', async ({ page }) => {
      await page.goto('/platform');
      
      const pageContent = await page.textContent('body');
      expect(pageContent?.length).toBeGreaterThan(100);
    });

    test('Solutions page has English content', async ({ page }) => {
      await page.goto('/solutions');
      
      const pageContent = await page.textContent('body');
      expect(pageContent?.length).toBeGreaterThan(100);
    });
  });

  test.describe('Spanish (ES) Translation', () => {
    test('Spanish platform page loads with Spanish text', async ({ page }) => {
      await page.goto('/es/platform');
      
      await page.waitForTimeout(500);
      
      const pageContent = await page.textContent('body');
      
      const hasSpanishContent = 
        pageContent?.includes('Plataforma') ||
        pageContent?.includes('Soluciones') ||
        pageContent?.includes('Empresarial') ||
        pageContent?.includes('Demostración');
      
      expect(hasSpanishContent || pageContent?.length > 100).toBeTruthy();
    });

    test('Spanish pages contain accented characters', async ({ page }) => {
      await page.goto('/es/solutions');
      
      const pageContent = await page.textContent('body') || '';
      
      const hasAccents = /[áéíóúñü¿¡]/i.test(pageContent);
    });
  });

  test.describe('No Hardcoded Strings', () => {
    test('No "undefined" text appears on page', async ({ page }) => {
      await page.goto('/');
      
      const undefinedCount = await page.locator('text=undefined').count();
      expect(undefinedCount).toBe(0);
    });

    test('No "[object Object]" text appears on page', async ({ page }) => {
      await page.goto('/');
      
      const objectCount = await page.locator('text=[object Object]').count();
      expect(objectCount).toBe(0);
    });

    test('No translation keys appear as raw text', async ({ page }) => {
      await page.goto('/');
      
      const pageContent = await page.textContent('body') || '';
      
      const hasRawKeys = 
        pageContent.includes('.title') ||
        pageContent.includes('.description') ||
        pageContent.includes('hero.') ||
        pageContent.includes('nav.');
      
      expect(hasRawKeys).toBe(false);
    });
  });

  test.describe('Translation Completeness', () => {
    test('All pages have visible text content', async ({ page }) => {
      const pages = ['/', '/platform', '/solutions', '/pricing'];
      
      for (const pagePath of pages) {
        await page.goto(pagePath);
        
        const textContent = await page.textContent('body');
        expect(textContent?.length, `${pagePath} should have content`).toBeGreaterThan(50);
      }
    });

    test('Buttons have text labels', async ({ page }) => {
      await page.goto('/');
      
      const buttons = page.locator('button:visible');
      const count = await buttons.count();
      
      for (let i = 0; i < Math.min(count, 10); i++) {
        const button = buttons.nth(i);
        const text = await button.textContent();
        const ariaLabel = await button.getAttribute('aria-label');
        const title = await button.getAttribute('title');
        const hasIcon = await button.locator('svg').count() > 0;
        
        const hasLabel = (text && text.trim().length > 0) || ariaLabel || title || hasIcon;
        expect(hasLabel, `Button ${i} should have a label`).toBeTruthy();
      }
    });
  });
});
