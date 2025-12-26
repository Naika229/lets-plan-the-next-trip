# API Teaser

This document provides a preview of the platform's API structure.  
It is designed to show buyers, partners, and engineers how integrations will work as the backend expands.

The API is intentionally lightweight at this stage, focusing on predictable patterns, clean responses, and multi-tenant compatibility.

---

## Design Principles

- RESTful structure  
- Predictable, consistent endpoints  
- Multi-tenant aware  
- Clear request/response patterns  
- Expandable without breaking changes  
- Ready for authentication and rate limiting  

---

## Base URL (Preview)

```
https://api.yourdomain.com/v1
```

All endpoints live under this root.

---

## Partner Endpoints

```
GET    /partners
GET    /partners/:partnerId
POST   /partners
PATCH  /partners/:partnerId
DELETE /partners/:partnerId
```

---

## Group Endpoints

```
GET    /groups
GET    /groups/:groupId
POST   /groups
PATCH  /groups/:groupId
DELETE /groups/:groupId
```

---

## Experience Endpoints

```
GET    /experiences
GET    /experiences/:experienceId
POST   /experiences
PATCH  /experiences/:experienceId
DELETE /experiences/:experienceId
```

---

## Response Format

All responses follow a consistent structure:

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2025-01-01T00:00:00Z",
    "version": "v1"
  }
}
```

---

## Error Format

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Resource not found"
  }
}
```

---

## Authentication (Future)

Planned authentication methods:

- API keys  
- OAuth  
- Partner-level tokens  
- SSO integration  

---

## Rate Limiting (Preview)

| Tier       | Requests/min |
|------------|--------------|
| Starter    | 60           |
| Pro        | 300          |
| Enterprise | 1000         |

---

## Webhook Events (Preview)

The platform will support webhook events for:

- Group created  
- Experience created  
- Participant invited  
- Experience updated  

### Example Payload

```json
{
  "event": "experience.created",
  "timestamp": "2025-01-01T00:00:00Z",
  "data": {
    "experienceId": "exp_123",
    "groupId": "grp_456",
    "partnerId": "ptn_789",
    "name": "City Walking Tour"
  }
}
```

See `integrations.md` for webhook details.

---

## Summary

This API teaser demonstrates:

- Clean, scalable endpoint patterns  
- Multi-tenant awareness  
- Predictable request/response structures  
- Integration readiness for partners and buyers  

A full API specification will be released in a future version.
