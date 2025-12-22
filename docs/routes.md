# API Routes Documentation

## Overview

All API routes are prefixed with `/api`. Authentication is required for most routes unless marked as public.

## Authentication

### Headers

```
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Token Types

| Role | Access Level | Expiration |
|------|-------------|------------|
| admin | Full platform access | 8 hours |
| partner | Own tenant data | 7 days |
| user | Public features | 24 hours |

---

## Public Routes

### Trip Planning

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/plan` | Generate AI itinerary |
| GET | `/api/weather/:city` | Get weather data |
| GET | `/api/currency/:from/:to` | Currency conversion |
| GET | `/api/videos/:query` | YouTube video search |

### Partner Public Pages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/partner` | Get partner by subdomain/domain |
| GET | `/api/destinations` | List destinations |
| GET | `/api/municipalities` | Puerto Rico municipalities |

### SEO

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/seo/sitemap.xml` | XML sitemap |
| GET | `/api/seo/robots.txt` | Robots file |
| GET | `/api/seo/meta/:subdomain` | Partner meta tags |

---

## Partner Routes (Authentication Required)

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/:partnerId` | Dashboard overview |
| GET | `/api/dashboard/:partnerId/stats` | Quick stats |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/analytics/:partnerId` | Analytics data |
| GET | `/api/analytics/:partnerId/engagement` | Engagement metrics |
| POST | `/api/analytics/:partnerId/track` | Track event |

### QR Codes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/qr/:partnerId` | List QR codes |
| POST | `/api/qr/:partnerId` | Create QR code |
| GET | `/api/qr/:partnerId/:codeId` | Get specific QR code |
| DELETE | `/api/qr/:partnerId/:codeId` | Delete QR code |
| POST | `/api/qr/:partnerId/:codeId/scan` | Record scan |

### Branding

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/partner/:partnerId/branding` | Get branding settings |
| PUT | `/api/partner/:partnerId/branding` | Update branding |

### Team Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/partner/:partnerId/team` | List team members |
| POST | `/api/partner/:partnerId/team/invite` | Invite member |
| DELETE | `/api/partner/:partnerId/team/:memberId` | Remove member |

---

## Billing Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/billing/plans` | List subscription plans |
| GET | `/api/billing/subscription-status/:partnerId` | Get subscription |
| POST | `/api/billing/create-checkout-session` | Create Stripe session |
| POST | `/api/billing/update-plan` | Change plan |
| POST | `/api/billing/cancel-subscription` | Cancel subscription |
| GET | `/api/billing/trial-status/:partnerId` | Get trial status |

---

## Marketplace Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/marketplace/items` | List marketplace items |
| GET | `/api/marketplace/items/:itemId` | Get item details |
| POST | `/api/marketplace/install` | Install item |
| DELETE | `/api/marketplace/uninstall/:installId` | Uninstall item |
| GET | `/api/marketplace/installed/:partnerId` | List installations |

---

## Collaborative Trip Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/collaborative-trip` | Create collaborative trip |
| GET | `/api/collaborative-trip/:tripId` | Get trip details |
| POST | `/api/collaborative-trip/:tripId/join` | Join trip |
| GET | `/api/collaborative-trip/:tripId/generate-link` | Create invite link |

### WebSocket Events

| Event | Direction | Description |
|-------|-----------|-------------|
| `join-trip` | Client → Server | Join trip room |
| `create-item` | Client → Server | Add itinerary item |
| `update-item` | Client → Server | Edit item |
| `delete-item` | Client → Server | Remove item |
| `reorder-item` | Client → Server | Reorder items |
| `trip-updated` | Server → Client | Trip state broadcast |

---

## Admin Routes (Admin Role Required)

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login |
| POST | `/api/admin/verify-token` | Verify admin token |

### Metrics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/metrics` | Global metrics |
| GET | `/api/admin/partners` | List all partners |
| GET | `/api/admin/partners/:id` | Partner details |
| GET | `/api/admin/system-health` | System status |
| GET | `/api/billing/revenue-metrics` | Revenue data |

### Scaling

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/scaling/status` | Instance status |
| GET | `/api/scaling/metrics` | Performance metrics |
| GET | `/api/scaling/health` | Health check |
| POST | `/api/scaling/reset-metrics` | Reset metrics |

---

## AI Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-itinerary` | Generate AI itinerary |
| POST | `/api/ai/content` | Generate content |
| POST | `/api/ai/recommend` | Get recommendations |

---

## Demo Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/demo/status` | Demo mode status |
| POST | `/api/demo/toggle` | Toggle demo mode |
| GET | `/api/demo/partner` | Demo partner data |
| GET | `/api/demo/analytics` | Demo analytics |
| GET | `/api/demo/marketplace` | Demo installations |
| GET | `/api/demo/billing` | Demo billing |

---

## Notifications Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications/:partnerId` | Get notifications |
| GET | `/api/notifications/preferences/:partnerId` | Get preferences |
| POST | `/api/notifications/preferences` | Update preferences |

---

## Error Responses

### Standard Error Format

```json
{
  "error": "ERROR_CODE",
  "message": "Human readable message",
  "fields": { "fieldName": "error" }  // For validation errors
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Authentication Required |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Rate Limit Exceeded |
| 500 | Internal Server Error |

---

## Rate Limits

| Route Type | Limit | Window |
|------------|-------|--------|
| Global | 100 requests | 15 minutes |
| API | 300 requests | 15 minutes |
| Auth | 5 attempts | 15 minutes |
| Partner | 500 requests | 15 minutes |
