# Engineering Infrastructure

This document outlines the engineering infrastructure and automation systems in place.

## CI/CD Pipeline

- **Pre-commit Hooks**: Husky + lint-staged for code quality enforcement
- **Linting**: ESLint with import, React, and accessibility plugins
- **Automated Audits**: Lighthouse performance, axe-core accessibility
- **Bundle Analysis**: Vite bundle visualizer for size optimization

## Versioning & Releases

- **Semantic Versioning**: standard-version for version management
- **Conventional Commits**: Structured commit messages (feat, fix, docs, etc.)
- **Automated Changelog**: Generated from commit history
- **GitHub Actions**: Automated release workflow on version tags

## Code Quality

- TypeScript for type safety
- Zod for runtime validation
- Drizzle ORM for type-safe database queries
- React Query for data fetching with caching

## Testing Infrastructure

- Playwright for end-to-end testing
- Route validation tests
- Bilingual content verification
- Accessibility testing with axe-core

## Release Workflow

```
v*.*.* tag push
    │
    ├── Build artifacts
    ├── Run audits
    ├── Generate reports
    └── Create GitHub release with attachments
```

## Monitoring & Reports

- Lighthouse performance reports
- Accessibility audit results
- Bundle size analysis
- TODO tracking for technical debt
