# Architecture Diagram (Text-Based)

Below is a simplified architecture map showing how the system components interact.

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                 │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │  Public UI  │  │ Partner UI  │  │  Dashboard / Admin      │  │
│  │   (React)   │  │(White-label)│  │       (React)           │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API GATEWAY                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────────┐ │
│  │  Router  │  │  Auth    │  │  Tenant  │  │  Rate Limiter    │ │
│  │          │  │ (JWT)    │  │ Resolver │  │                  │ │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                       SERVICES                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │  Partners   │  │  Groups     │  │  Experiences            │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │  AI/ML     │  │ Analytics   │  │  Notifications          │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                        DATA LAYER                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────────┐  │
│  │ PostgreSQL  │  │   Cache     │  │  File Storage           │  │
│  │  (Drizzle)  │  │  (Redis)    │  │  (Assets)               │  │
│  └─────────────┘  └─────────────┘  └─────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Flow

1. **Request** → Frontend sends request
2. **Gateway** → Auth, tenant resolution, rate limiting
3. **Services** → Business logic processing
4. **Data** → Persistence and caching
5. **Response** → Return to client

## Supporting Infrastructure
- **CI Pipeline:** Automated audits, Lighthouse, bundle analysis.
- **Pre-commit Hooks:** Auto-fix and lint enforcement.
- **Route Mapping:** Automated route tree generation.
- **Audit Reports:** HTML dashboard for buyers and internal review.

## Scalability Notes
- Architecture supports new verticals without new engineering.
- Translation system enables rapid expansion into new languages.
- API layer supports partner integrations and automation.
