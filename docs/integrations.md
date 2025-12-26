# Integrations

This document provides an overview of the platform's integration capabilities.

## Current Integrations

### AI Integration
- **OpenAI GPT-4o-mini**: Powers AI itinerary generation and recommendations
- Endpoint: `POST /api/ai/generate-itinerary`

### Real-time Collaboration
- **Socket.IO**: Enables real-time collaborative trip planning
- Events: `join-trip`, `create-item`, `update-item`, `delete-item`, `reorder-item`

### External Data Sources
- **OpenWeatherMap**: Weather forecasts for destinations
- **YouTube Data API**: Curated video inspiration
- **Currency Conversion**: Real-time exchange rates

## API Endpoints (Preview)

### Partner Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/partner` | Retrieve partner configuration |
| PUT | `/partner` | Update partner settings |

### Group Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/groups` | Create a new group |
| GET | `/groups/:groupId` | Retrieve group details |
| GET | `/groups` | List all groups for a partner |

### Experience Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/groups/:groupId/experiences` | Add an experience |
| GET | `/experiences/:experienceId` | Retrieve experience details |

## Webhook Events

| Event | Description |
|-------|-------------|
| `group.created` | A new group has been created |
| `group.updated` | Group details have been updated |
| `experience.added` | A new experience was added |
| `participant.joined` | A participant joined a group |

## Future Integrations

- Calendar sync (Google, Outlook)
- Email/SMS notifications (SendGrid, Twilio)
- CRM integration (HubSpot, Salesforce)
- Zapier/Make connector
- OAuth 2.0 third-party authentication

See [API Teaser](./api-teaser.md) for more details.
