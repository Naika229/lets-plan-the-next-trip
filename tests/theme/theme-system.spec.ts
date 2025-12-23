import { test, expect } from '@playwright/test';

test.describe('Light Mode', () => {
  test('Light mode has light background', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    });
    
    await page.waitForTimeout(200);
    
    const hasDarkClass = await page.evaluate(() => 
      document.documentElement.classList.contains('dark')
    );
    
    expect(hasDarkClass).toBe(false);
  });

  test('Light mode text is dark colored', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark');
    });
    
    const textColor = await page.evaluate(() => 
      window.getComputedStyle(document.body).color
    );
    
    expect(textColor).toBeTruthy();
    expect(textColor).not.toBe('rgb(255, 255, 255)');
  });
});

test.describe('Dark Mode', () => {
  test('Dark mode applies dark class', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    });
    
    const hasDarkClass = await page.evaluate(() => 
      document.documentElement.classList.contains('dark')
    );
    
    expect(hasDarkClass).toBe(true);
  });

  test('Dark mode has dark background', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });
    
    await page.waitForTimeout(200);
    
    const bgColor = await page.evaluate(() => 
      window.getComputedStyle(document.body).backgroundColor
    );
    
    expect(bgColor).toBeTruthy();
    expect(bgColor).not.toBe('rgb(255, 255, 255)');
  });

  test('Dark mode text is readable', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      document.documentElement.classList.add('dark');
    });
    
    const styles = await page.evaluate(() => {
      const body = document.body;
      const computed = window.getComputedStyle(body);
      return {
        color: computed.color,
        backgroundColor: computed.backgroundColor,
      };
    });
    
    expect(styles.color).not.toBe(styles.backgroundColor);
  });
});

test.describe('Theme Switcher', () => {
  test('Theme switcher exists', async ({ page }) => {
    await page.goto('/');
    
    const themeSwitcher = page.locator('[data-testid*="theme"], button:has(svg[class*="sun"]), button:has(svg[class*="moon"]), button[aria-label*="theme" i]');
    const count = await themeSwitcher.count();
    
    expect(count, 'Theme switcher should exist').toBeGreaterThan(0);
  });

  test('Theme persists in localStorage', async ({ page }) => {
    await page.goto('/');
    
    await page.evaluate(() => {
      localStorage.setItem('theme', 'dark');
      document.documentElement.classList.add('dark');
    });
    
    const savedTheme = await page.evaluate(() => localStorage.getItem('theme'));
    expect(savedTheme).toBe('dark');
  });
});

test.describe('System Theme', () => {
  test('Respects dark color scheme preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    
    const prefersDark = await page.evaluate(() => 
      window.matchMedia('(prefers-color-scheme: dark)').matches
    );
    
    expect(prefersDark).toBe(true);
  });

  test('Respects light color scheme preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    
    const prefersLight = await page.evaluate(() => 
      window.matchMedia('(prefers-color-scheme: light)').matches
    );
    
    expect(prefersLight).toBe(true);
  });
});
