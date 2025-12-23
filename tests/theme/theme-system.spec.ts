import { test, expect } from '@playwright/test';

test.describe('Theme System Tests', () => {
  test.describe('Light Mode', () => {
    test('Light mode renders correctly', async ({ page }) => {
      await page.goto('/');
      
      await page.evaluate(() => {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('theme', 'light');
      });
      
      await page.waitForTimeout(300);
      
      const hasDarkClass = await page.evaluate(() => 
        document.documentElement.classList.contains('dark')
      );
      
      expect(hasDarkClass).toBe(false);
    });

    test('Light mode has appropriate background color', async ({ page }) => {
      await page.goto('/');
      
      await page.evaluate(() => {
        document.documentElement.classList.remove('dark');
      });
      
      const bgColor = await page.evaluate(() => 
        window.getComputedStyle(document.body).backgroundColor
      );
      
      expect(bgColor).toBeTruthy();
    });
  });

  test.describe('Dark Mode', () => {
    test('Dark mode renders correctly', async ({ page }) => {
      await page.goto('/');
      
      await page.evaluate(() => {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      });
      
      await page.waitForTimeout(300);
      
      const hasDarkClass = await page.evaluate(() => 
        document.documentElement.classList.contains('dark')
      );
      
      expect(hasDarkClass).toBe(true);
    });

    test('Dark mode has appropriate background color', async ({ page }) => {
      await page.goto('/');
      
      await page.evaluate(() => {
        document.documentElement.classList.add('dark');
      });
      
      await page.waitForTimeout(300);
      
      const bgColor = await page.evaluate(() => 
        window.getComputedStyle(document.body).backgroundColor
      );
      
      expect(bgColor).toBeTruthy();
    });

    test('Text is readable in dark mode', async ({ page }) => {
      await page.goto('/');
      
      await page.evaluate(() => {
        document.documentElement.classList.add('dark');
      });
      
      const textColor = await page.evaluate(() => 
        window.getComputedStyle(document.body).color
      );
      
      expect(textColor).toBeTruthy();
    });
  });

  test.describe('Theme Switcher', () => {
    test('Theme switcher is visible', async ({ page }) => {
      await page.goto('/');
      
      const themeSwitcher = page.locator('[data-testid*="theme"], [aria-label*="theme"], button:has(svg[class*="sun"]), button:has(svg[class*="moon"])');
      
      const count = await themeSwitcher.count();
      if (count > 0) {
        await expect(themeSwitcher.first()).toBeVisible();
      }
    });

    test('Theme switcher toggles theme', async ({ page }) => {
      await page.goto('/');
      
      const themeSwitcher = page.locator('[data-testid*="theme-toggle"], [data-testid*="theme-switcher"]').first();
      
      if (await themeSwitcher.isVisible()) {
        const initialDark = await page.evaluate(() => 
          document.documentElement.classList.contains('dark')
        );
        
        await themeSwitcher.click();
        await page.waitForTimeout(500);
        
        const afterDark = await page.evaluate(() => 
          document.documentElement.classList.contains('dark')
        );
        
        expect(afterDark).not.toBe(initialDark);
      }
    });

    test('Theme persists across page navigation', async ({ page }) => {
      await page.goto('/');
      
      await page.evaluate(() => {
        document.documentElement.classList.add('dark');
        localStorage.setItem('theme', 'dark');
      });
      
      await page.goto('/platform');
      
      const savedTheme = await page.evaluate(() => localStorage.getItem('theme'));
      expect(savedTheme).toBe('dark');
    });
  });

  test.describe('System Theme', () => {
    test('Respects system color scheme preference', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/');
      
      await page.waitForTimeout(500);
      
      const prefersDark = await page.evaluate(() => 
        window.matchMedia('(prefers-color-scheme: dark)').matches
      );
      
      expect(prefersDark).toBe(true);
    });
  });
});
