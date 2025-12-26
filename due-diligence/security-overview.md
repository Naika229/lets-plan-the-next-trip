# Security Overview

This document summarizes the platform's security posture.

## Key Practices
- Automated linting & code quality checks
- CI-based audits (Lighthouse, bundle analysis)
- Dependency vulnerability scanning
- Semantic versioning & release tracking
- No sensitive data stored client-side

## Responsible Disclosure
See `SECURITY.md` for full policy.

## Architecture Security
- Modular components reduce blast radius
- No direct user-generated content storage
- API endpoints follow least-privilege principles
