# PlanTheNextTrip Automated Test Suite

Comprehensive Playwright test suite for validating routes, components, themes, translations, multi-tenancy, and accessibility across the enterprise SaaS platform.

## Quick Start

```bash
# Run all tests
npx playwright test

# Run tests with UI (debug mode)
npx playwright test --ui

# Run tests in headed mode (visible browser)
npx playwright test --headed

# Run specific test category
npx playwright test tests/routes/
```

## Test Categories

### Route Tests (`tests/routes/`)
- **primary-routes.spec.ts**: All 10 primary routes load with 200 status, no JS errors
- **bilingual-routes.spec.ts**: Spanish routes (/es/*) display Spanish content
- **redirects.spec.ts**: Deprecated routes redirect correctly, protected routes require auth

### Component Tests (`tests/components/`)
- **buttons.spec.ts**: Buttons visible, clickable, keyboard accessible
- **navigation.spec.ts**: Header nav visible, logo links to home, mobile menu works
- **cards.spec.ts**: Cards have proper structure and styling
- **footer.spec.ts**: Footer present with valid navigation links
- **forms.spec.ts**: Contact form has required fields, labels, submit button
- **modals.spec.ts**: Dialogs have proper ARIA attributes
- **tabs.spec.ts**: Tabs are interactive, panels exist

### Theme Tests (`tests/theme/`)
- **theme-system.spec.ts**: Light/dark mode works, theme persists, system preference respected
- **tenant-theme.spec.ts**: CSS variables defined, theme applies to elements

### Translation Tests (`tests/translations/`)
- **translation-coverage.spec.ts**: EN/ES pages have content, no broken translations
- **missing-keys.spec.ts**: No console warnings, no raw translation keys visible

### Multi-Tenant Tests (`tests/tenant/`)
- **multi-tenant.spec.ts**: CSS variables defined, consistent theming, logo displayed

### Accessibility Tests (`tests/accessibility/`)
- **aria-labels.spec.ts**: All interactive elements have accessible names, axe-core audit
- **keyboard-navigation.spec.ts**: Tab navigation works, focus visible
- **contrast.spec.ts**: No WCAG color contrast violations

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Playwright Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run dev &
      - run: npx wait-on http://localhost:5000
      - run: npx playwright test --project=chromium
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

### Local Browser Installation

Before running tests locally, install browser binaries:

```bash
npx playwright install chromium
# Or install all browsers:
npx playwright install
```

## Configuration

See `playwright.config.ts` for:
- Base URL: `http://localhost:5000`
- Browsers: Chromium, Firefox, Mobile Chrome
- Timeouts: 30s test, 10s expect, 15s navigation
- Retries: 1 locally, 2 in CI
- Screenshots/videos on failure

## Running Specific Tests

```bash
# Single test file
npx playwright test tests/routes/primary-routes.spec.ts

# Single browser
npx playwright test --project=chromium

# With debug UI
npx playwright test --debug

# Generate report
npx playwright test --reporter=html
npx playwright show-report
```

## Test Assertions

All tests use concrete assertions that will fail if:
- Routes return non-200 status or have JS errors
- Required elements are missing or not visible
- Translations show raw keys, "undefined", or "[object Object]"
- Accessibility violations (critical/serious) are detected by axe-core
- Theme CSS variables are not defined
- Interactive elements lack accessible names

## Debugging Failed Tests

1. View HTML report: `npx playwright show-report`
2. Run in debug mode: `npx playwright test --debug`
3. Check `test-results/` for screenshots and traces
4. View trace: `npx playwright show-trace test-results/*/trace.zip`

## Writing New Tests

```typescript
import { test, expect } from '@playwright/test';

test.describe('Feature Name', () => {
  test('should validate specific behavior', async ({ page }) => {
    await page.goto('/route');
    
    // Use concrete assertions
    const element = page.locator('selector');
    await expect(element).toBeVisible();
    
    const text = await element.textContent();
    expect(text?.length, 'Element must have content').toBeGreaterThan(0);
  });
});
```
