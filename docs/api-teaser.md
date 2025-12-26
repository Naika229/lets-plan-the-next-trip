# API Teaser (Preview)

The API is designed for partners, organizations, and integrations across travel, events, and education.  
Full documentation is available for buyers and brokers.

## REST Endpoint Preview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/partner` | Get partner configuration |
| POST | `/api/plan` | Generate AI itinerary |
| GET | `/api/groups/:groupId` | Group details |
| POST | `/api/experiences` | Create experience |
| GET | `/api/analytics/:partnerId` | Partner analytics |

## Authentication

```
Authorization: Bearer <api_token>
Content-Type: application/json
```

## Rate Limits

| Tier | Requests | Window |
|------|----------|--------|
| Free | 100 | 15 min |
| Pro | 500 | 15 min |
| Enterprise | Unlimited | - |

## Coming Soon

- Webhook integrations
- Bulk import/export
- Custom event triggers
- Partner SDK

## Design Principles
- Multi-tenant
- Modular
- Extensible
- Integration-ready
- Secure and predictable

## Use Cases
- Partner onboarding
- Group automation
- Experience invitations
- Translation sync
- Webhook-based event triggers

Contact sales for full API access and documentation.
