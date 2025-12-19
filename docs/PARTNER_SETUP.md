# Partner Subdomain Setup Guide

This guide explains how to add new licensee partners to PlanTheNextTrip using Replit DNS.

## System Overview

The partner subdomain system allows white-label branding for licensees. Each partner gets:
- Their own subdomain (e.g., `santaisabel.planthenexttrip.com`)
- Custom branding (logo, colors, tagline)
- Featured destinations
- QR code for easy access

## Adding a New Partner

### Step 1: Add Partner Configuration

Edit the shared configuration file `shared/partners.ts` and add a new entry to the `partners` array:

```typescript
{
  id: "newpartner",                    // Unique ID (lowercase, no spaces)
  name: "New Partner Name",            // Display name
  subdomain: "newpartner",             // Subdomain prefix
  websiteUrl: "",                      // Partner's website (or empty)
  description: "Partner description",
  branding: {
    primaryColor: "210 100% 45%",      // HSL format
    accentColor: "210 100% 38%",
    logoUrl: "/partners/newpartner/logo.png",
    heroImageUrl: "/partners/newpartner/hero.jpg",  // Optional
    tagline: "Custom tagline for hero",             // Optional
  },
  contactEmail: "contact@partner.com", // Optional
  defaultDestination: "San Juan",      // Optional - pre-select destination
  featuredTowns: ["Town1", "Town2"],   // Optional - highlight specific towns
}
```

This single file (`shared/partners.ts`) is the source of truth for both client and server.

### Step 2: Create Partner Assets Folder

Create folder: `client/public/partners/{partner-id}/`

Add these files:
| File | Size | Format | Required |
|------|------|--------|----------|
| logo.png | 200x60px | PNG (transparent) | Yes |
| hero.jpg | 1920x1080px | JPG | No |
| favicon.ico | 32x32px | ICO | No |

### Step 3: Set Up DNS in Replit

1. Go to your Replit project
2. Navigate to **Deployments** > **Settings** > **Custom Domains**
3. Click **"+ Link a domain"**
4. Enter: `newpartner.planthenexttrip.com`
5. Replit will provide DNS records (A record and TXT record)
6. Add these records to your domain registrar:

| Record Type | Host/Name | Value |
|-------------|-----------|-------|
| A | newpartner | (IP from Replit) |
| TXT | newpartner | (Verification token from Replit) |

7. Wait for DNS propagation (5 minutes to 48 hours)
8. Verify in Replit - should show "Verified"

### Step 4: Test the Subdomain

**Before DNS propagation (testing):**
```
https://planthenexttrip.com/?partner=newpartner
```

**After DNS setup:**
```
https://newpartner.planthenexttrip.com
```

## Folder Structure

```
shared/
  partners.ts             # Single source of truth for all partner configs

client/
  public/
    partners/
      README.md           # Asset guidelines
      template/           # Template for new partners
      atm/
        logo.png
      oterovillage/
        logo.png
      santaisabel/
        logo.png
        hero.jpg
      {new-partner}/
        logo.png          # Required
        hero.jpg          # Optional
        favicon.ico       # Optional

  src/
    lib/
      partners.ts         # Re-exports from shared + client-only helpers

server/
  partner-middleware.ts   # Server-side middleware (uses shared/partners.ts)
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| GET /api/partner | Get current partner (from subdomain/query) |
| GET /api/partners | Get all partners |
| GET /api/partners/:subdomain | Get partner by subdomain |

## How Detection Works

1. **Query Parameter** (for testing): `?partner=subdomain`
2. **Hostname Subdomain** (production): `subdomain.planthenexttrip.com`

The middleware checks in this order:
1. Query parameter `?partner=xxx`
2. Hostname subdomain

## Branding

Partners can customize:
- **Primary Color**: Main brand color (buttons, links)
- **Accent Color**: Secondary color
- **Logo**: Header logo
- **Hero Image**: Landing page background
- **Tagline**: Custom hero text
- **Featured Towns**: Highlight specific destinations

## QR Codes

Access QR codes at: `/qr-codes`

Each partner gets a downloadable QR code that links to their subdomain.

## Scalability

To add unlimited partners:
1. Add config to `partners.ts` (client + server)
2. Create assets folder
3. Add DNS record in Replit
4. Done!

No code changes required beyond the config file.
