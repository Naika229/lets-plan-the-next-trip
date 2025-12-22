# Admin Panel Documentation

## Overview

The admin panel provides founder-level access to platform metrics, partner management, and system health monitoring. Access is restricted to users with the `admin` role.

## Access

**URL**: `/admin/admin.html`

**Authentication**: JWT token with `role: "admin"`

## Dashboard Sections

### 1. Global Metrics

Overview of platform health:
- Total Partners
- Active Partners
- Total QR Scans
- Total Page Views

### 2. Revenue Metrics

Financial overview:
- MRR (Monthly Recurring Revenue)
- ARR (Annual Recurring Revenue)
- Average Customer LTV
- Churn Rate
- Active Subscriptions
- Trials in Progress
- Revenue by Tier

### 3. Trial Metrics

Trial funnel tracking:
- Partners in Trial
- Expired Trials
- Trial Conversions
- Conversion Rate

### 4. Activation Funnel

User journey visualization:
- Signed Up → Logged In → Branding → First QR → Launched

### 5. Partner Leaderboard

Top partners ranked by:
- QR Scans
- Page Views
- Team Size
- Status

### 6. System Health

Infrastructure monitoring:
- Overall Status
- Server Uptime
- Memory Usage
- Node Version
- Service Status (Database, Cache, etc.)

### 7. Scaling & Nodes

Multi-instance monitoring:
- App Instances
- Requests/Minute
- Avg Response Time
- Error Rate
- Cache Entries
- Node Health

### 8. All Partners

Complete partner list with:
- Name and Email
- Subdomain
- Created Date
- Last Login
- Status
- Onboarding Progress

## Admin API Endpoints

### Authentication

```javascript
POST /api/admin/login
{
  "email": "admin@planthenexttrip.com",
  "password": "your-password"
}

Response:
{
  "success": true,
  "token": "jwt-token",
  "admin": { "email": "admin@..." }
}
```

### Verify Token

```javascript
POST /api/admin/verify-token
Authorization: Bearer <token>

Response:
{
  "success": true,
  "admin": { "email": "admin@..." }
}
```

### Global Metrics

```javascript
GET /api/admin/metrics
Authorization: Bearer <token>

Response:
{
  "success": true,
  "metrics": {
    "totalPartners": 25,
    "activePartners": 20,
    "totalScans": 15000,
    "totalPageViews": 50000
  }
}
```

### List Partners

```javascript
GET /api/admin/partners
Authorization: Bearer <token>

Response:
{
  "success": true,
  "partners": [
    {
      "id": "partner-1",
      "name": "Paradise Resort",
      "email": "info@paradise.com",
      ...
    }
  ]
}
```

### Partner Details

```javascript
GET /api/admin/partners/:id
Authorization: Bearer <token>

Response:
{
  "success": true,
  "partner": { ... },
  "analytics": { ... },
  "qrCodes": [ ... ]
}
```

### Revenue Metrics

```javascript
GET /api/billing/revenue-metrics
Authorization: Bearer <token>

Response:
{
  "success": true,
  "metrics": {
    "mrr": 5000,
    "arr": 60000,
    "ltv": 1200,
    "churnRate": 5,
    "activeSubscriptions": 45,
    "revenueByTier": { ... }
  }
}
```

### System Health

```javascript
GET /api/admin/system-health
Authorization: Bearer <token>

Response:
{
  "success": true,
  "health": {
    "status": "healthy",
    "uptime": 86400,
    "memory": { "heapUsed": 50, "heapTotal": 100 },
    "services": {
      "database": "healthy",
      "cache": "healthy"
    }
  }
}
```

## Security Configuration

### Environment Variables

```bash
# Required for admin authentication
ADMIN_EMAIL=admin@planthenexttrip.com
ADMIN_PASSWORD_HASH=<bcrypt-hash>
SESSION_SECRET=<jwt-secret>
```

### Generating Password Hash

```bash
node -e "require('bcryptjs').hash('your-password', 10).then(console.log)"
```

### Security Features

- JWT-based authentication (24-hour expiration)
- Bcrypt password verification
- Rate limiting: 5 failed attempts = 15-minute lockout
- Security logging for all access attempts

## Actions

### Impersonate Partner

View the platform as a specific partner for debugging.

### Export Data

Export partner data, analytics, or reports as CSV.

### Send Notification

Manually trigger notifications to partners.

### Manage Subscription

Override subscription status or apply credits.

## Best Practices

### Monitoring
- Check dashboard daily for anomalies
- Monitor error rate and response times
- Review security logs weekly

### Partner Management
- Follow up with trial expirations
- Monitor onboarding completion
- Address support tickets promptly

### System Health
- Keep memory usage below 80%
- Monitor for database connection issues
- Review cache hit rates

## Troubleshooting

### Login Issues
1. Verify `ADMIN_EMAIL` is set correctly
2. Regenerate password hash if needed
3. Check JWT secret configuration

### Metrics Not Loading
1. Check API endpoints are responding
2. Verify token is valid
3. Clear browser cache

### Performance Issues
1. Check memory usage
2. Review rate limit logs
3. Monitor database queries
