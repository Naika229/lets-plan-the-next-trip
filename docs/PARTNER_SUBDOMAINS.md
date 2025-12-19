# Partner Subdomain Setup Guide

This guide explains how to set up licensed subdomains for partners of Plan The Next Trip.

## Overview

The trip planner uses a **multi-tenant architecture** where partner branding is automatically detected based on the subdomain. All partners share the same codebase, ensuring:
- Consistent updates across all partners
- Easy maintenance
- Scalable partner onboarding

## Current Partners

| Partner | Subdomain | Website |
|---------|-----------|---------|
| A Transparent Marriage | atm | https://www.atransparentmarriage.com |

## Adding a New Partner

### Step 1: Add Partner Configuration

Edit `client/src/lib/partners.ts` and add a new entry to the `partners` array:

```typescript
{
  id: "partner-slug",
  name: "Partner Display Name",
  subdomain: "subdomain-prefix",
  websiteUrl: "https://partner-website.com",
  description: "Optional description",
}
```

### Step 2: Set Up DNS Records

For the partner subdomain to work, add DNS records at your domain registrar:

#### Option A: Using Replit's Autoscale/Reserved VM Deployment

1. Deploy your app on Replit
2. Go to **Deployments** > **Settings** > **Custom Domains**
3. Click **"Link a domain"** or **"Manually connect from another registrar"**
4. You'll receive DNS records to add (typically A and TXT records)

For each partner subdomain (e.g., `atm.yourdomain.com`):

| Record Type | Host/Name | Value |
|-------------|-----------|-------|
| A | atm | (Replit's IP address) |
| TXT | atm | (Verification token from Replit) |

#### Option B: Using a Reverse Proxy (Cloudflare, etc.)

If using Cloudflare or another proxy:

1. Add an A record pointing to your Replit deployment
2. Set up a CNAME or A record for each subdomain
3. Enable SSL/TLS (usually automatic with Cloudflare)

### Step 3: DNS Propagation

After adding DNS records, wait up to 48 hours for propagation. Most changes take effect within 1-4 hours.

## Testing Partner Branding Locally

To test partner branding during development without setting up subdomains:

1. Add `?partner=atm` to any URL
2. Example: `http://localhost:5000/?partner=atm`

This simulates accessing the site from the partner's subdomain.

## Branding Elements

When a partner subdomain is detected, the following changes are applied:

### Header
- Shows "Licensed to [Partner Name]" badge
- Links to partner's website

### Footer
- Shows "Licensed to [Partner Name]" with website link
- Shows "Powered by Amo Properties LLC - Licensed Use Only"

## Technical Details

### Detection Flow

1. `detectPartner()` in `partners.ts` checks:
   - URL query param `?partner=subdomain` (for testing)
   - Hostname subdomain (production)

2. `PartnerContext` provides partner info to all components

3. Header and Footer conditionally render partner branding

### Files Involved

- `client/src/lib/partners.ts` - Partner configuration
- `client/src/contexts/PartnerContext.tsx` - React context for partner data
- `client/src/components/Header.tsx` - Header with partner branding
- `client/src/components/Footer.tsx` - Footer with partner attribution

## Security Notes

- All existing functionality (maps, collaboration, compliance) remains unchanged
- Terms of Use still reference Amo Properties LLC
- Partner branding is purely visual - no data separation between partners

## Adding More Subdomains Later

To add additional partners:

1. Add their config to `partners.ts`
2. Add DNS records for their subdomain
3. No code deployment needed - changes are instant after DNS propagation
