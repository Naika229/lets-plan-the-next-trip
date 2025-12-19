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
4. Edit `client/src/lib/partners.ts` - add partner config
5. Edit `server/partner-middleware.ts` - add same config
6. Add DNS record in Replit Deployments
7. Test with `?partner={subdomain}` query parameter
