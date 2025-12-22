# Partner System Documentation

## Overview

Partners are businesses (hotels, resorts, tour operators) that use TripPlanner as a white-label solution. Each partner gets a customized version of the platform with their branding.

## Partner Features

### White-Label Branding

- Custom colors (primary, secondary, accent)
- Logo and favicon
- Welcome text (English and Spanish)
- Custom domain support
- Background images

### Subdomain System

Partners can access their branded experience via:
- Subdomain: `partner.planthenexttrip.com`
- Custom domain: `partner-custom-domain.com`

### Dashboard Access

Partners have access to:
- Analytics dashboard
- QR code management
- Team member management
- Branding customization
- Billing and subscription

## Partner Data Model

```typescript
interface Partner {
  id: string;
  name: string;
  email: string;
  subdomain: string;
  customDomain?: string;
  role: "owner" | "admin" | "editor" | "viewer";
  branding: PartnerBranding;
  isActive: boolean;
  createdAt: Date;
  lastLoginAt?: Date;
  subscriptionTier?: "starter" | "pro" | "enterprise";
  trialEndsAt?: Date;
}

interface PartnerBranding {
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  logoUrl?: string;
  faviconUrl?: string;
  backgroundImageUrl?: string;
  welcomeText?: string;
  welcomeTextEs?: string;
}
```

## Subscription Tiers

### Starter ($29/month)
- 3 categories
- 5 QR codes
- 2 team members
- 30-day analytics

### Pro ($79/month)
- 10 categories
- 25 QR codes
- 10 team members
- 90-day analytics
- Priority support

### Enterprise ($199/month)
- Unlimited categories
- Unlimited QR codes
- Unlimited team members
- 365-day analytics
- Priority support
- Custom integrations

## Trial System

### Trial Configuration
- 14-day free trial
- Starter plan limits during trial
- Automatic expiration
- Conversion tracking

### Trial States
- `active`: Trial in progress
- `expired`: Trial ended without conversion
- `converted`: Upgraded to paid plan

## Team Roles

| Role | Permissions |
|------|-------------|
| owner | Full access, billing, delete partner |
| admin | Manage team, branding, analytics |
| editor | Create/edit content, QR codes |
| viewer | View analytics only |

## Partner API

### Get Partner

```javascript
GET /api/partner
// Uses subdomain/custom domain from hostname
// Or ?partnerId=xxx query param

Response:
{
  "id": "partner-1",
  "name": "Paradise Resort",
  "subdomain": "paradise",
  "branding": { ... }
}
```

### Update Branding

```javascript
PUT /api/partner/:partnerId/branding
Authorization: Bearer <token>

{
  "primaryColor": "#FF5A5F",
  "secondaryColor": "#00A699",
  "welcomeText": "Welcome to Paradise"
}
```

### Create Partner (Admin)

```javascript
POST /api/partner/create
Authorization: Bearer <admin_token>

{
  "name": "New Resort",
  "email": "owner@resort.com",
  "subdomain": "newresort",
  "subscriptionTier": "starter"
}
```

## QR Code System

Partners can create QR codes that:
- Link to their branded landing page
- Track scans with analytics
- Display custom labels
- Support multiple locations

### QR Code Flow

1. Partner creates QR code in dashboard
2. QR code links to: `https://partner.planthenexttrip.com/qr/:codeId`
3. Scan is recorded with metadata (device, location, time)
4. User is redirected to partner's landing page
5. Analytics are updated in real-time

## Custom Domains

### Setup Process

1. Partner purchases custom domain
2. Partner adds CNAME record pointing to `custom.planthenexttrip.com`
3. Partner registers domain in dashboard
4. SSL certificate is provisioned automatically
5. Domain is verified and activated

### DNS Configuration

```
Type: CNAME
Name: www
Value: custom.planthenexttrip.com
TTL: 3600
```

## Analytics

Partners have access to:

### Metrics
- Page views and unique visitors
- QR code scans
- Session duration
- Bounce rate
- Conversion rate

### Breakdowns
- Device type (mobile, desktop, tablet)
- Traffic source (direct, referral, social)
- Geographic location
- Time of day

### Reports
- Daily/weekly/monthly trends
- Top performing QR codes
- Visitor engagement

## Onboarding Flow

1. **Account Creation**: Email, password, company name
2. **Branding Setup**: Logo, colors, welcome text
3. **First QR Code**: Create initial QR code
4. **Team Invite**: Add team members (optional)
5. **Launch**: Activate partner page

## Best Practices

### Branding
- Use high-contrast colors for accessibility
- Keep logos under 500KB
- Test branding in both light and dark modes

### QR Codes
- Place in high-visibility locations
- Use descriptive labels
- Monitor scan analytics

### Security
- Use strong passwords
- Enable 2FA (when available)
- Regularly review team access
- Monitor for suspicious activity
