# Partner Assets Directory

Each partner has their own folder for branding assets.

## Folder Structure

```
partners/
  ├── atm/
  │   ├── logo.png         # Partner logo (recommended: 200x60px, transparent PNG)
  │   ├── hero.jpg         # Optional hero background (1920x1080px)
  │   └── favicon.ico      # Optional custom favicon
  ├── oterovillage/
  │   ├── logo.png
  │   └── ...
  └── santaisabel/
      ├── logo.png
      ├── hero.jpg
      └── ...
```

## Adding a New Partner

1. Create a new folder with the partner's ID (lowercase, no spaces)
2. Add at minimum a `logo.png` file
3. Update `client/src/lib/partners.ts` with the partner configuration
4. Test with `?partner={subdomain}` query parameter

## Asset Specifications

| Asset | Size | Format | Required |
|-------|------|--------|----------|
| logo.png | 200x60px | PNG (transparent) | Yes |
| hero.jpg | 1920x1080px | JPG | No |
| favicon.ico | 32x32px | ICO | No |

## Branding Colors

Colors are defined in HSL format in the partner config:
- `primaryColor`: Main brand color (e.g., "210 100% 45%")
- `accentColor`: Secondary/accent color
