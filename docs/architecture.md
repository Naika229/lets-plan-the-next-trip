# TripPlanner Architecture Documentation

## Overview

TripPlanner is a multi-tenant SaaS platform for trip planning with white-label partner support. This document describes the system architecture, key components, and design decisions.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │   React App  │  │  Partner UI  │  │   Admin UI   │  │ Dashboard   │ │
│  │   (Public)   │  │(White-label) │  │   (HTML)     │  │   (React)   │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                            API LAYER                                     │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │                    Express.js Server                              │   │
│  │  ┌────────────────────────────────────────────────────────────┐  │   │
│  │  │                    Middleware Stack                         │  │   │
│  │  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐   │  │   │
│  │  │  │ Rate     │ │ Input    │ │ Tenant   │ │ JWT Auth     │   │  │   │
│  │  │  │ Limiter  │ │ Validator│ │ Resolver │ │ Middleware   │   │  │   │
│  │  │  └──────────┘ └──────────┘ └──────────┘ └──────────────┘   │  │   │
│  │  └────────────────────────────────────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          SERVICE LAYER                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐ │
│  │   Partner    │  │    Cache     │  │ Notification │  │   AI/ML     │ │
│  │   Service    │  │   Service    │  │   Service    │  │   Service   │ │
│  └──────────────┘  └──────────────┘  └──────────────┘  └─────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           DATA LAYER                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │  PostgreSQL  │  │    Redis     │  │ File Storage │                   │
│  │  (Drizzle)   │  │   (Cache)    │  │   (Assets)   │                   │
│  └──────────────┘  └──────────────┘  └──────────────┘                   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. Frontend Layer

- **React Application**: Main public-facing SPA with React Query for data fetching
- **Partner UI**: White-labeled version with custom branding per partner
- **Admin Panel**: Vanilla HTML/JS admin interface for platform management
- **Dashboard**: Partner dashboard for analytics and management

### 2. Middleware Stack

| Middleware | Purpose |
|------------|---------|
| Rate Limiter | Prevents abuse with configurable limits per tier |
| Input Validator | Sanitizes input, prevents XSS/SQL injection |
| Tenant Resolver | Resolves partner from JWT, hostname, or params |
| JWT Auth | Token-based authentication with scope checking |
| Error Handler | Consistent error formatting and logging |
| File Upload | MIME validation, size limits, malicious content detection |

### 3. Service Layer

- **Partner Service**: Centralized partner data access with caching
- **Cache Service**: In-memory cache with Redis interface for production
- **Notification Service**: Email/SMS notifications with provider abstraction
- **AI Service**: OpenAI integration for itinerary generation

### 4. Data Layer

- **PostgreSQL**: Primary database using Drizzle ORM
- **Redis**: Distributed caching and session storage (production)
- **File Storage**: Partner assets, uploaded media

## Multi-Tenancy

### Tenant Resolution Order

1. **JWT Token**: Highest priority for authenticated routes
2. **Hostname**: Subdomain (partner.domain.com) or custom domain
3. **Route Params**: `:partnerId` in URL
4. **Query Params**: `?partnerId=xxx` (fallback)

### Data Isolation

- All queries filter by `tenantId`
- Partner service enforces tenant boundaries
- JWT scope validation for cross-tenant access

## Configuration

### Launch Mode

When `LAUNCH_MODE=true`:
- Caching enabled for performance
- Rate limiting enforced
- Debug logs disabled
- Beta features hidden
- Stricter CORS rules

### Environment Variables

| Variable | Purpose |
|----------|---------|
| `SESSION_SECRET` | JWT signing secret |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection (optional) |
| `LAUNCH_MODE` | Enable production mode |
| `OPENAI_API_KEY` | AI itinerary generation |

## Scaling Considerations

### Horizontal Scaling

- Stateless middleware design
- Redis for distributed caching
- Database connection pooling
- Load balancer health endpoints

### Future Enhancements

1. **Database Sharding**: Per-tenant database isolation
2. **Geographic Distribution**: Multi-region deployment
3. **Kubernetes**: Container orchestration
4. **CDN Integration**: Static asset delivery

## Security

### Authentication

- JWT tokens with role-based scopes (admin, partner, user)
- Bcrypt password hashing
- Token refresh mechanism

### Input Validation

- XSS prevention via HTML entity encoding
- SQL injection pattern detection
- File upload content validation

### Rate Limiting

- Global, API, and auth-specific limits
- Per-tenant rate limiting
- Configurable windows and thresholds

## File Structure

```
├── client/src/           # React frontend
│   ├── components/       # Reusable UI components
│   ├── pages/            # Route pages
│   ├── hooks/            # Custom React hooks
│   └── lib/              # Utilities
├── server/               # Express backend
│   ├── config/           # Configuration
│   ├── middleware/       # Express middleware
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   └── storage.ts        # Data access
├── shared/               # Shared types/schemas
│   └── schema.ts         # Drizzle schema + Zod
├── public/               # Static assets
│   ├── admin/            # Admin panel
│   └── dashboard/        # Partner dashboard
├── data/                 # Configuration data
└── docs/                 # Documentation
```
