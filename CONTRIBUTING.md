# Contributing Guidelines

Thank you for your interest in contributing to this project.  
This document outlines the standards and expectations for contributions, whether internal or external.

---

## Contribution Philosophy

This platform is designed to be modular, scalable, and maintainable.  
All contributions should align with:

- Clean architecture principles  
- Consistent naming conventions  
- Multi-tenant compatibility  
- Bilingual UX support  
- Documentation-first development  

---

## How to Contribute

### 1. Fork the repository  
Create your own copy of the repo to work from.

### 2. Create a feature branch  
Use descriptive branch names, such as:  
`feature/partner-dashboard`  
`fix/translation-keys`  
`docs/api-update`

### 3. Make your changes  
Follow the coding standards outlined below.

### 4. Write or update documentation  
Every feature or fix must include documentation updates.

### 5. Submit a pull request  
Include:
- Clear description of the change  
- Screenshots (if UI-related)  
- Steps to test  
- Any relevant issue links  

---

## Coding Standards

### JavaScript / React
- Use functional components  
- Prefer hooks over class components  
- Keep components small and modular  
- Use descriptive variable and function names  
- Follow established folder structure  

### Translations
- All user-facing text must use translation keys  
- Keys must follow the naming pattern:  
  `section.feature.action.label`

### Routing
- Routes must support multi-tenant patterns  
- Avoid hard-coded tenant values  

---

## Testing

- Include tests for new features  
- Ensure existing tests pass  
- Validate multi-tenant behavior  
- Validate bilingual behavior  

---

## Documentation Requirements

Every contribution must include updates to:

- `docs/` (if architectural or system-level)  
- `due-diligence/` (if buyer-facing)  
- `partner-onboarding/` (if partner-facing)  

---

## Code Review Process

All pull requests will be reviewed for:

- Code quality  
- Architectural alignment  
- Translation compliance  
- Multi-tenant compatibility  
- Documentation completeness  

---

## Thank You

Your contributions help strengthen the platform and support partners, buyers, and organizations using it.
