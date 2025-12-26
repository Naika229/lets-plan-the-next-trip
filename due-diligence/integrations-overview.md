# Integrations Overview

This document provides an overview of the platform's integration capabilities, including API endpoints (preview), webhook events, authentication model, and partner automation flows. It is designed for partners, evaluators, and engineering teams preparing to integrate with the system.

---

## API Overview (Preview)

The platform includes a lightweight, modular API designed for partner automation and system-to-system communication.

### Base URL (Preview)

```
https://<your-domain>/api/v1
```

### Available Endpoints

#### Partner Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/partner` | Retrieve partner configuration |
| PUT | `/partner` | Update partner settings |
| GET | `/partner/translations` | Retrieve translation keys |
| PUT | `/partner/translations` | Update or override translation keys |

#### Group Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/groups` | Create a new group |
| GET | `/groups/:groupId` | Retrieve group details |
| PUT | `/groups/:groupId` | Update group information |
| GET | `/groups` | List all groups for a partner |

#### Experience Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/groups/:groupId/experiences` | Add an experience to a group |
| GET | `/experiences/:experienceId` | Retrieve experience details |
| PUT | `/experiences/:experienceId` | Update experience information |

---

## Authentication

The API uses a simple, partner-scoped authentication model.

### API Key (Preview)

Partners receive:
- A unique API key
- Scoped access to their own data only
- No cross-partner access

### Example Header

```
Authorization: Bearer <partner_api_token>
```

---

## Webhooks

Webhooks allow partners to receive real-time notifications when key events occur.

### Webhook Events (Preview)

#### Group Events
| Event | Description |
|-------|-------------|
| `group.created` | A new group has been created |
| `group.updated` | Group details have been updated |

#### Experience Events
| Event | Description |
|-------|-------------|
| `experience.added` | A new experience was added to a group |
| `experience.updated` | Experience details were updated |

#### Participant Events
| Event | Description |
|-------|-------------|
| `participant.joined` | A participant joined a group |
| `participant.responded` | A participant responded to an experience |

---

## Example Webhook Payloads

### group.created

```json
{
  "event": "group.created",
  "timestamp": "2025-01-01T12:00:00Z",
  "data": {
    "groupId": "grp_123",
    "name": "Spring Trip",
    "partnerId": "prt_001"
  }
}
```

### experience.added

```json
{
  "event": "experience.added",
  "timestamp": "2025-01-01T12:05:00Z",
  "data": {
    "experienceId": "exp_456",
    "groupId": "grp_123",
    "title": "Museum Tour"
  }
}
```

---

## Partner Automation Flows

### Automated Group Setup

Partners can automate group creation via API:

1. Authenticate with API token
2. POST to `/groups` with group details
3. POST experiences to `/groups/:groupId/experiences`
4. Send invitations via `/invitations`

### Integration with External Systems

- CRM integration for participant management
- Calendar sync for experience scheduling
- Analytics export for reporting dashboards

---

## Rate Limits

| Tier | Requests/minute |
|------|-----------------|
| Starter | 60 |
| Pro | 300 |
| Enterprise | 1000 |

---

## Future Integrations (Roadmap)

- OAuth 2.0 third-party authentication
- Zapier/Make connector
- GraphQL API layer
- Real-time WebSocket subscriptions
