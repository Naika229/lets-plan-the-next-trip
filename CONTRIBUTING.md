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
Include:

- Summary of changes  
- Screenshots (if UI-related)  
- Any relevant context  
- Reference to related issues  

---

## Code Standards

### Style  
- Follow ESLint rules  
- Use consistent naming conventions  
- Keep components modular and reusable  

### Testing  
- Include tests for new features where applicable  
- Ensure existing tests pass  

### Documentation  
- Update `/docs` when adding new features  
- Update `CHANGELOG.md` via automated scripts  

---

## Security

Do not submit security vulnerabilities publicly.  
Use the process described in `SECURITY.md`.

---

## Code of Conduct

All contributors must follow the standards outlined in `CODE_OF_CONDUCT.md`.

---

## Notes

These guidelines evolve as the platform grows.  
Thank you for helping improve the system.
