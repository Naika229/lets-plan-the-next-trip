import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

let ES_JSON: Record<string, any> = {};
try {
  const esJsonPath = path.resolve(__dirname, '../../client/src/translations/es.json');
  ES_JSON = JSON.parse(fs.readFileSync(esJsonPath, 'utf-8'));
} catch {
  console.warn('Could not load es.json');
}

const ES = {
  nav: {
    platform: ES_JSON?.nav?.platform || 'Plataforma',
    solutions: ES_JSON?.nav?.solutions || 'Soluciones',
    partners: ES_JSON?.nav?.partners || 'Socios',
    pricing: ES_JSON?.nav?.pricing || 'Precios',
  },
  pricing: {
    title: ES_JSON?.pricing?.title || 'Precios simples y escalables para organizaciones',
    starterCta: ES_JSON?.pricing?.starter?.cta || 'Comenzar prueba gratuita',
  },
  solutions: {
    title: ES_JSON?.solutions?.title || 'Soluciones para todo tipo de organizacion',
  },
  partners: {
    heroTitle: ES_JSON?.partners?.hero?.title || 'Asociate con una plataforma disenada para escalar',
  },
  demo: {
    heroTitle: ES_JSON?.demo?.hero?.title || 'Mira la plataforma en accion',
    heroSubtitle: ES_JSON?.demo?.hero?.subtitle || 'Explora un ejemplo en vivo',
    heroCta: ES_JSON?.demo?.hero?.cta || 'Abrir experiencia de ejemplo',
  },
  contact: {
    heroTitle: ES_JSON?.contact?.hero?.title || 'Habla con nuestro equipo de ventas',
  },
  docs: {
    heroTitle: ES_JSON?.docs?.hero?.title || 'Documentación para socios',
  },
  trial: {
    heroTitle: ES_JSON?.trial?.hero?.title || 'Comienza tu prueba gratuita para socios',
    heroCta: ES_JSON?.trial?.hero?.cta || 'Comenzar prueba gratuita',
  },
};

test.describe('Spanish Routes - Status Codes', () => {
  const routes = ['/es/platform', '/es/solutions', '/es/partners', '/es/pricing', '/es/demo', '/es/contact', '/es/docs', '/es/start-trial'];
  for (const route of routes) {
    test(`${route} returns 200`, async ({ page }) => {
      const response = await page.goto(route);
      expect(response?.status()).toBe(200);
    });
  }
});

test.describe('Navigation - Exact Spanish Labels', () => {
  test('Nav contains Plataforma', async ({ page }) => {
    await page.goto('/es/platform');
    await expect(page.locator('nav, header')).toContainText(ES.nav.platform);
  });

  test('Nav contains Soluciones', async ({ page }) => {
    await page.goto('/es/platform');
    await expect(page.locator('nav, header')).toContainText(ES.nav.solutions);
  });

  test('Nav contains Socios', async ({ page }) => {
    await page.goto('/es/platform');
    await expect(page.locator('nav, header')).toContainText(ES.nav.partners);
  });

  test('Nav contains Precios', async ({ page }) => {
    await page.goto('/es/platform');
    await expect(page.locator('nav, header')).toContainText(ES.nav.pricing);
  });
});

test.describe('/es/pricing - Exact Translation', () => {
  test('h1 equals es.json pricing.title', async ({ page }) => {
    await page.goto('/es/pricing');
    await expect(page.locator('h1').first()).toHaveText(ES.pricing.title);
  });

  test('CTA button contains starterCta', async ({ page }) => {
    await page.goto('/es/pricing');
    const ctaButton = page.locator('a:has-text("' + ES.pricing.starterCta + '"), button:has-text("' + ES.pricing.starterCta + '")').first();
    await expect(ctaButton).toBeVisible();
  });
});

test.describe('/es/solutions - Exact Translation', () => {
  test('h1 equals es.json solutions.title', async ({ page }) => {
    await page.goto('/es/solutions');
    await expect(page.locator('h1').first()).toHaveText(ES.solutions.title);
  });

  test('Has Aeropuertos heading', async ({ page }) => {
    await page.goto('/es/solutions');
    await expect(page.locator('h2, h3, h4').filter({ hasText: 'Aeropuertos' })).toBeVisible();
  });

  test('Has Hoteles heading', async ({ page }) => {
    await page.goto('/es/solutions');
    await expect(page.locator('h2, h3, h4').filter({ hasText: 'Hoteles' })).toBeVisible();
  });

  test('Has Eventos heading', async ({ page }) => {
    await page.goto('/es/solutions');
    await expect(page.locator('h2, h3, h4').filter({ hasText: 'Eventos' })).toBeVisible();
  });
});

test.describe('/es/partners - Exact Translation', () => {
  test('h1 equals es.json partners.hero.title', async ({ page }) => {
    await page.goto('/es/partners');
    await expect(page.locator('h1').first()).toHaveText(ES.partners.heroTitle);
  });
});

test.describe('/es/demo - Exact Translation with data-testid', () => {
  test('Hero headline equals es.json demo.hero.title', async ({ page }) => {
    await page.goto('/es/demo');
    const headline = page.locator('[data-testid="hero-headline"]');
    if (await headline.isVisible()) {
      await expect(headline).toHaveText(ES.demo.heroTitle);
    } else {
      await expect(page.locator('h1').first()).toHaveText(ES.demo.heroTitle);
    }
  });

  test('Hero CTA button contains es.json demo.hero.cta', async ({ page }) => {
    await page.goto('/es/demo');
    const ctaByTestId = page.locator('[data-testid="button-hero-cta"]');
    if (await ctaByTestId.isVisible()) {
      await expect(ctaByTestId).toContainText(ES.demo.heroCta);
    } else {
      const ctaByText = page.locator('a, button').filter({ hasText: ES.demo.heroCta }).first();
      await expect(ctaByText).toBeVisible();
    }
  });
});

test.describe('/es/contact - Exact Translation', () => {
  test('h1 equals es.json contact.hero.title', async ({ page }) => {
    await page.goto('/es/contact');
    await expect(page.locator('h1').first()).toHaveText(ES.contact.heroTitle);
  });
});

test.describe('/es/docs - Exact Translation', () => {
  test('h1 equals es.json docs.hero.title', async ({ page }) => {
    await page.goto('/es/docs');
    const h1ByTestId = page.locator('[data-testid="text-docs-hero-title"]');
    if (await h1ByTestId.isVisible()) {
      await expect(h1ByTestId).toHaveText(ES.docs.heroTitle);
    } else {
      await expect(page.locator('h1').first()).toHaveText(ES.docs.heroTitle);
    }
  });
});

test.describe('/es/start-trial - Exact Translation', () => {
  test('h1 equals es.json trial.hero.title', async ({ page }) => {
    await page.goto('/es/start-trial');
    const h1ByTestId = page.locator('[data-testid="text-trial-hero-title"]');
    if (await h1ByTestId.isVisible()) {
      await expect(h1ByTestId).toHaveText(ES.trial.heroTitle);
    } else {
      await expect(page.locator('h1').first()).toHaveText(ES.trial.heroTitle);
    }
  });

  test('CTA button contains es.json trial.hero.cta', async ({ page }) => {
    await page.goto('/es/start-trial');
    const ctaByTestId = page.locator('[data-testid="button-trial-hero-cta"]');
    if (await ctaByTestId.isVisible()) {
      await expect(ctaByTestId).toContainText(ES.trial.heroCta);
    } else {
      const ctaByText = page.locator('a, button').filter({ hasText: ES.trial.heroCta }).first();
      await expect(ctaByText).toBeVisible();
    }
  });
});

test.describe('/es/platform - Content Validation', () => {
  test('Page main content contains Plataforma', async ({ page }) => {
    await page.goto('/es/platform');
    await expect(page.locator('main, section').first()).toContainText('Plataforma');
  });

  test('h1 is Spanish (not English-only)', async ({ page }) => {
    await page.goto('/es/platform');
    const h1 = page.locator('h1').first();
    const text = await h1.textContent() || '';
    
    const hasSpanish = text.toLowerCase().includes('plataforma') || 
                       text.toLowerCase().includes('viaje') || 
                       /[áéíóúñü]/.test(text);
    
    expect(hasSpanish, `h1 "${text}" must contain Spanish`).toBe(true);
  });
});

test.describe('EN vs ES - Headings Must Differ and Match es.json', () => {
  test('Pricing: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/pricing');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/pricing');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.pricing.title);
  });

  test('Solutions: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/solutions');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/solutions');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.solutions.title);
  });

  test('Partners: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/partners');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/partners');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.partners.heroTitle);
  });

  test('Demo: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/demo');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/demo');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.demo.heroTitle);
  });

  test('Contact: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/contact');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/contact');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.contact.heroTitle);
  });

  test('Docs: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/docs');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/docs');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.docs.heroTitle);
  });

  test('Start Trial: EN !== ES and ES === es.json', async ({ page }) => {
    await page.goto('/start-trial');
    const enH1 = (await page.locator('h1').first().textContent() || '').trim();
    await page.goto('/es/start-trial');
    const esH1 = (await page.locator('h1').first().textContent() || '').trim();
    expect(esH1).not.toBe(enH1);
    expect(esH1).toBe(ES.trial.heroTitle);
  });
});
