# Contributing Guidelines

Thank you for your interest in contributing to the platform.  
This document outlines the standards, workflows, and expectations for anyone contributing code, documentation, or feedback.

---

## Contribution Workflow

### 1. Fork the repository  
Create your own fork before making changes.

### 2. Create a feature branch  
Use descriptive names such as:  
`feat/partner-dashboard`  
`fix/route-mapping-error`

### 3. Follow Conventional Commits  
All commits must follow the format:

```
<type>(<scope>): <description>
```

**Types:**
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation only
- `style` — formatting, no code change
- `refactor` — code change without fix or feature
- `perf` — performance improvement
- `test` — adding or updating tests
- `chore` — maintenance tasks

**Examples:**
```
feat(dashboard): add partner analytics widget
fix(routes): resolve navigation error on mobile
docs(readme): update installation instructions
```

This ensures automated changelog generation works correctly.

### 4. Run all checks before committing  
The following run automatically via pre-commit hooks:

- ESLint auto-fix  
- Code formatting  
- Basic static analysis  

You may also run manually:
```bash
npm run check
```

### 5. Submit a pull request  
Open a PR against the `main` branch with a clear description of changes.

---

## Code Standards

### General
- Follow existing code patterns and conventions
- Use TypeScript for type safety
- Keep functions focused and modular
- Avoid unnecessary dependencies

### Frontend
- Use existing Shadcn components
- Follow the design guidelines in `design_guidelines.md`
- Add `data-testid` attributes to interactive elements
- Support both light and dark themes

### Backend
- Use the storage interface for data operations
- Validate inputs with Zod schemas
- Keep routes thin and focused

---

## Testing

- Test your changes locally before submitting
- Ensure existing tests pass
- Add tests for new features when appropriate

---

## Documentation

- Update relevant documentation for new features
- Keep comments minimal and meaningful
- Document API changes in the appropriate docs

---

## Review Process

1. All PRs require at least one review
2. Address feedback promptly
3. Keep discussions constructive
4. Squash commits before merging when appropriate

---

## Questions

For questions about contributing, reach out via:

**engineering@yourdomain.com**

---

Thank you for helping improve the platform.
