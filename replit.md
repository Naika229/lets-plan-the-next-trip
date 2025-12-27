# TripPlanner - AI-Powered Trip Planning Website

## Overview
TripPlanner is an AI-powered platform designed for destination discovery and trip planning, focusing exclusively on tourist attractions, weather, currency, curated video inspiration, and AI-generated itineraries. It explicitly avoids flight and hotel booking functionalities. The platform supports white-labeling for partners, real-time collaborative trip planning, and provides comprehensive analytics for partner dashboards.

## User Preferences
- Design follows Airbnb-inspired visual hierarchy
- Inter for body text, Playfair Display for headings
- Mobile-first responsive approach
- Dark mode support with proper color tokens

## System Architecture

### Core Design Principles
- **Modularity**: Clear separation of concerns between frontend, backend, and shared utilities.
- **Real-time Collaboration**: Utilizes Socket.IO for live updates and collaborative editing of trip plans.
- **White-Labeling**: Supports partner-specific branding, subdomain routing, and customized experiences.
- **AI Integration**: Leverages OpenAI for intelligent itinerary generation.
- **Robust API**: RESTful API design with Zod validation for data integrity.

### Frontend (`client/src/`)
- **Framework**: React.
- **Pages**: Home, Plan, Destinations, SavedTrips, PartnerDashboard, Admin.
- **Components**: Modular and reusable components like TripPlannerForm, WeatherWidget, CurrencyConverter, YouTubeVideoGrid, ItineraryBuilder, TripSummary, SuggestedActivities, and OnboardingWizard.
- **UI/UX**: Airbnb-inspired design, mobile-first, responsive, and dark mode compatible.
- **Collaboration**: `useCollaborativeTrip` hook for real-time updates and role-based permissions.

### Backend (`server/`)
- **Framework**: Express.js.
- **API Endpoints**: Comprehensive set of endpoints for trip planning, data fetching, collaborative trips, partner management, and analytics.
- **Real-time Server**: Socket.IO for collaborative features, managing events like `join-trip`, `create-item`, `update-item`, `delete-item`, and `reorder-item`.
- **Authentication**: Secure bcrypt password hashing and session token authentication for partners.
- **Middleware**: Custom middleware for analytics tracking (device, traffic source, IP hashing) and partner detection.
- **Data Storage**: Initially uses in-memory storage (MemStorage); designed for database integration (Drizzle tables defined).

### Shared (`shared/`)
- **Schema**: TypeScript types, Zod validation schemas, and Drizzle ORM table definitions for consistent data models across client and server.
- **Entity Types**: All entity definitions are typed in `shared/types/entities.ts` for frontend, backend, and API alignment.
- **Partner Configuration**: Centralized configuration for partner details, branding, and subdomain handling.

### Key Features
- **AI Itinerary Generation**: OpenAI-powered personalized trip plans.
- **Collaborative Trip Planning**: Real-time multi-user editing with role-based access control and secure invite links.
- **White-Label Partner System**: Custom branding, subdomain support, and a dedicated partner dashboard for QR code management and analytics.
- **Comprehensive Analytics**: Tracks total visits, scans, traffic sources, device breakdown, and events per partner.
- **Dynamic Content**: Integration points for weather forecasts, currency conversion, and YouTube video curation.
- **Customizable Itinerary**: Users can add/edit custom stops, reorder activities, and save trips.
- **Municipality Catalog**: Detailed information on 78 Puerto Rico municipalities with tagged attractions and region filtering.
- **Admin Dashboard**: For managing advertising inquiries.

## External Dependencies
- **OpenAI API**: For AI-powered itinerary generation.
- **OpenWeatherMap API**: For weather data (`OWM_KEY`).
- **YouTube Data API**: For video content (`YOUTUBE_KEY`).
- **Socket.IO**: For real-time bidirectional communication.
- **Bcrypt**: For password hashing.
- **Zod**: For schema validation.
- **Drizzle ORM**: For defining database schemas (planned integration).
- **QR Code Library**: For generating QR code images.
- **External Comparison Links**: Google Flights, Skyscanner, Booking.com, Hotels.com, Airbnb, Weather.com, XE.com (for external reference, not direct integration).

## Admin Panel Configuration

The admin panel provides founder-level access to platform metrics. It is available at `/admin/admin.html`.

### Required Environment Variables:
- **ADMIN_EMAIL**: The admin's email address for login
- **ADMIN_PASSWORD_HASH**: A bcrypt hash of the admin password

### Generating Password Hash:
```bash
node -e "require('bcryptjs').hash('your-password', 10).then(console.log)"
```

### Security Features:
- JWT-based authentication with 24-hour token expiration
- bcrypt password verification (no plaintext passwords)
- Rate limiting: 5 failed attempts = 15-minute lockout
- No default credentials - must be configured via environment variables

## Billing & Subscription System

The platform includes a complete billing engine for managing partner subscriptions.

### Subscription Tiers (in `data/plans.json`):
- **Starter** ($29/mo): 3 categories, 5 QR codes, 2 team members, 30-day analytics
- **Pro** ($79/mo): 10 categories, 25 QR codes, 10 team members, 90-day analytics
- **Enterprise** ($199/mo): Unlimited everything, 365-day analytics, priority support

### Billing API Endpoints (`/api/billing/`):
- `GET /plans` - List all subscription plans
- `GET /subscription-status/:partnerId` - Get partner's subscription status
- `POST /create-checkout-session` - Create payment session (Stripe placeholder)
- `POST /webhook` - Handle payment webhooks (Stripe placeholder)
- `POST /update-plan` - Change subscription plan
- `POST /cancel-subscription` - Cancel subscription
- `GET /revenue-metrics` - Get MRR, ARR, LTV, churn metrics

### Billing Dashboard:
Available at `/dashboard/billing.html` for partners to:
- View current plan and usage
- Compare and upgrade plans
- View payment history
- Cancel subscription

### Stripe Integration (Future):
The billing routes contain detailed comments explaining where to integrate Stripe:
1. Set environment variables: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
2. Install Stripe SDK: `npm install stripe`
3. Replace placeholder functions with real Stripe API calls
4. Create Products and Prices in Stripe Dashboard matching plan IDs

### Revenue Metrics in Admin Panel:
The admin dashboard displays:
- MRR (Monthly Recurring Revenue)
- ARR (Annual Recurring Revenue)
- Customer Lifetime Value (LTV)
- Churn rate
- Revenue breakdown by subscription tier
Note: Metrics are currently simulated; integrate Stripe for accurate data.

## Trial Management System

The platform includes an automated trial system with feature gating and upsell prompts.

### Trial Configuration:
- **Default Trial Period**: 14 days from partner creation
- **Trial Limits**: Starter plan limits apply during trial
- **Auto-Expiration**: Trial automatically expires and sets status to "expired"

### Trial Schema Fields (in `partnerAccounts`):
- `trialStartDate`: When trial began
- `trialEndsAt`: Trial expiration date
- `trialActive`: Boolean flag for active trial
- `trialConvertedAt`: When trial converted to paid subscription

### Trial API Endpoints (`/api/billing/`):
- `GET /trial-status/:partnerId` - Get partner's trial status with days remaining
- `GET /trial-metrics` - Get trial metrics (in-trial, expired, conversions, conversion rate)

### Frontend Trial System (`public/dashboard/trial.js`):
- Trial countdown banners (warning at 7 days, urgent at 3 days)
- Upgrade modals for locked premium features
- Feature gating based on trial/subscription status
- Include script and call `initTrialSystem(partnerId)` on dashboard pages

### Middleware (`server/middleware/checkTrial.ts`):
- `requireActiveTrial`: Blocks requests if trial expired
- `warnIfTrialExpired`: Attaches trial status without blocking
- `getFeatureLimits`: Returns feature limits based on trial/plan status

### Admin Trial Metrics:
The admin dashboard displays:
- Partners currently in trial
- Expired trials count
- Trial conversions count
- Conversion rate percentage

### Email/SMS Reminder Integration (Future):
Detailed placeholder comments explain how to integrate:
- **SendGrid/Mailgun**: For trial reminder emails (3 days, 1 day, expired)
- **Twilio**: For SMS notifications
- **Cron Jobs**: For scheduled notification triggers
See `server/middleware/checkTrial.ts` and `public/dashboard/trial.js` for integration points.

## Notification System

The platform includes a comprehensive notification system with placeholder logic for email/SMS.

### Notification Service (`server/services/notificationService.ts`):
Provides functions for all notification types:
- `sendTrialReminder(partnerId, email, daysRemaining, partnerName)`
- `sendTrialExpired(partnerId, email, partnerName)`
- `sendOnboardingNudge(partnerId, email, nudgeType, partnerName)`
- `sendQRScanAlert(partnerId, email, qrCodeLabel, scanCount, partnerName)`
- `sendBillingReceipt(partnerId, email, planName, amount, invoiceUrl, partnerName)`
- `sendTeamInvite(partnerId, inviteeEmail, inviterName, partnerName, inviteLink)`
- `sendAdminAlert(partnerId, adminEmail, alertType, details)`

### Notification API Endpoints (`/api/notifications/`):
- `GET /:partnerId` - Get recent notifications for a partner
- `GET /preferences/:partnerId` - Get notification preferences
- `POST /preferences` - Update notification preferences
- `POST /send` - Manually trigger a notification (testing/admin)
- `GET /admin/all` - Get all notifications (admin)
- `POST /webhook/sendgrid` - SendGrid webhook (placeholder)
- `POST /webhook/twilio` - Twilio webhook (placeholder)

### Notification Dashboard:
Available at `/dashboard/notifications.html` for partners to:
- Toggle email/SMS/push notification channels
- Enable/disable specific notification types
- View recent notification history

### Email/SMS Provider Integration (Future):
The service contains detailed comments for integrating:
- **SendGrid**: `npm install @sendgrid/mail` + SENDGRID_API_KEY
- **Mailgun**: `npm install mailgun.js form-data` + MAILGUN_API_KEY
- **Resend**: `npm install resend` + RESEND_API_KEY
- **Twilio**: `npm install twilio` + TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN

### Scheduled Notifications (Cron):
Use `node-cron` for scheduled notifications:
```javascript
import cron from 'node-cron';
import { checkAndSendTrialReminders } from './services/notificationService';

// Run daily at 9 AM
cron.schedule('0 9 * * *', checkAndSendTrialReminders);
```

## SEO Infrastructure

The platform includes comprehensive SEO infrastructure for partner pages.

### SEO Components:
- **AppSEO** (`client/src/components/AppSEO.tsx`): Global component that automatically updates meta tags based on partner and language context
- **SEOHead** (`client/src/components/SEOHead.tsx`): Reusable component for custom SEO on specific pages

### Meta Tags Included:
- Title and description
- Open Graph tags (og:title, og:description, og:image, og:url, og:type, og:locale)
- Twitter Card tags (summary_large_image)
- Canonical URLs with language alternates (hreflang)
- Theme color (partner-specific)
- Robots directives

### Structured Data (schema.org):
- WebSite schema for main pages
- TouristDestination schema for partner pages
- SearchAction for site search

### SEO API Endpoints (`/api/seo/`):
- `GET /meta/:subdomain` - Get SEO metadata for a partner
- `GET /sitemap.xml` - XML sitemap with all pages
- `GET /robots.txt` - Robots.txt file
- `GET /og-image/:subdomain` - Dynamic OG image redirect (placeholder for generation)

### Bilingual SEO:
All pages support English and Spanish with:
- Language-specific titles and descriptions
- hreflang tags for alternate language versions
- Locale-specific Open Graph tags

### Partner-Specific SEO:
Each partner page includes:
- Partner name in title
- Partner tagline in description
- Partner hero image or logo as OG image
- Partner branding colors in theme-color
- TouristDestination structured data

## i18n Translation Diff Tool

The platform includes an automated translation key diff script for maintaining bilingual (EN/ES) parity.

### Running the Tool:
```bash
npx tsx scripts/i18n-diff.ts
# Or: ./scripts/i18n-diff.sh
```

### What It Detects:
- **Missing Keys**: Translation keys used in code but not in translation files
- **Unused Keys**: Keys in translation files but not used in code
- **Hardcoded Strings**: Potential text that should use translation keys
- **EN-only Keys**: Present in English but missing in Spanish
- **ES-only Keys**: Present in Spanish but missing in English

### Output Files:
- `reports/i18n-diff-report.json` - Machine-readable JSON
- `reports/i18n-diff-report.md` - Human-readable Markdown

### Translation Files:
- `client/src/translations/en.json` - English translations
- `client/src/translations/es.json` - Spanish translations

### Exit Codes:
- `0` - All translations in sync
- `1` - Translation issues detected

## Testing Infrastructure

### Playwright Test Suite:
Located in `tests/` directory with comprehensive coverage:
- Route validation for all EN and ES routes
- Bilingual content verification with exact es.json matching
- Component rendering tests
- Theme system tests (light/dark/tenant)
- Multi-tenant tests
- Accessibility tests (ARIA labels)

### Running Tests:
```bash
npx playwright test
npx playwright test tests/routes/bilingual-routes.spec.ts
```

### Configuration:
- `playwright.config.ts` - Multi-browser configuration
- `tests/README.md` - Test documentation