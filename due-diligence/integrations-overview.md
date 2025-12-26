# Integrations Overview

This document provides an overview of the platform's integration capabilities, including API endpoints (preview), webhook events, authentication model, and partner automation flows. It is designed for partners, evaluators, and engineering teams preparing to integrate with the system.

---

## API Overview (Preview)

The platform includes a lightweight, modular API designed for partner automation and system-to-system communication.

### Base URL (Preview)

```
https://<your-domain>/api/v1
```

### Authentication

All API requests require authentication via bearer token:

```
Authorization: Bearer <partner_api_token>
```

### Available Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/partners/:id` | Retrieve partner details |
| GET | `/groups` | List groups for authenticated partner |
| POST | `/groups` | Create a new group |
| GET | `/groups/:groupId` | Get group details |
| POST | `/groups/:groupId/experiences` | Add experience to group |
| GET | `/experiences/:experienceId` | Get experience details |
| POST | `/invitations` | Send group invitation |

---

## Webhook Events

The platform supports outbound webhooks for real-time event notifications.

### Supported Events

| Event | Trigger |
|-------|---------|
| `group.created` | New group created |
| `group.updated` | Group details modified |
| `experience.added` | Experience added to group |
| `invitation.sent` | Invitation sent to participant |
| `participant.joined` | Participant accepts invitation |

### Webhook Payload Format

```json
{
  "event": "group.created",
  "timestamp": "2025-01-15T10:30:00Z",
  "data": {
    "groupId": "grp_abc123",
    "partnerId": "ptn_xyz789",
    "name": "Summer Adventure 2025"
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
