# Partner Template

Copy this folder to create a new partner.

## Required Files

- `logo.png` - 200x60px transparent PNG

## Optional Files

- `hero.jpg` - 1920x1080px hero background
- `favicon.ico` - 32x32px favicon

## Setup Steps

1. Copy this folder to `/partners/{partner-id}/`
2. Add logo.png (required)
3. Add hero.jpg (optional)
4. Edit `shared/partners.ts` - add partner config (single source of truth)
5. Add DNS record in Replit Deployments
6. Test with `?partner={subdomain}` query parameter

See `/docs/PARTNER_SETUP.md` for full documentation.
