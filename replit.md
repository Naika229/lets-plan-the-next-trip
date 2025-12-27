# TripPlanner - AI-Powered Trip Planning Website

## Overview
TripPlanner is an AI-powered platform for destination discovery and trip planning, exclusively focused on tourist attractions, weather, currency, curated video inspiration, and AI-generated itineraries. It supports white-labeling for partners, real-time collaborative trip planning, and provides comprehensive analytics for partner dashboards. The platform explicitly avoids flight and hotel booking functionalities.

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
- **Multi-Tenant Isolation**: Strict partner/enterprise segregation with entity definitions properly scoped via foreign keys (partnerId/brandId), preventing cross-tenant data exposure.

### Multi-Tenant Security Architecture
- **Entity Scoping**: All tenant-specific entities include `partnerId` or `brandId` foreign keys.
- **Storage Layer**: Collaborative storage methods accept optional `partnerId` for tenant validation.
- **Middleware Helpers**: `validateTenantAccess()`, `getTenantFilter()`, `enforceTenantScope()` in `server/middleware/tenantResolver.ts`.
- **Auth Context**: JWT payload includes `partnerId`; `req.tenantId` is set from multiple sources.
- **Partner Users**: Unique constraint on (partnerId, email) allows same email across different tenants.

### Frontend (`client/src/`)
- **Framework**: React.
- **UI/UX**: Airbnb-inspired design, mobile-first, responsive, and dark mode compatible.
- **Collaboration**: `useCollaborativeTrip` hook for real-time updates and role-based permissions.

### Backend (`server/`)
- **Framework**: Express.js.
- **Real-time Server**: Socket.IO for collaborative features.
- **Authentication**: Secure bcrypt password hashing and session token authentication for partners.
- **Middleware**: Custom middleware for analytics tracking and partner detection.
- **Data Storage**: Designed for database integration (Drizzle tables defined) with initial in-memory storage.

### Shared (`shared/`)
- **Schema**: TypeScript types, Zod validation schemas, and Drizzle ORM table definitions for consistent data models.
- **Partner Configuration**: Centralized configuration for partner details, branding, and subdomain handling.

### Key Features
- **AI Itinerary Generation**: OpenAI-powered personalized trip plans.
- **Collaborative Trip Planning**: Real-time multi-user editing with role-based access control.
- **White-Label Partner System**: Custom branding, subdomain support, and a dedicated partner dashboard.
- **Comprehensive Analytics**: Tracks visits, scans, traffic sources, device breakdown, and events per partner.
- **Dynamic Content**: Integration points for weather forecasts, currency conversion, and YouTube video curation.
- **Customizable Itinerary**: Users can add/edit custom stops, reorder activities, and save trips.
- **Municipality Catalog**: Detailed information on 78 Puerto Rico municipalities with tagged attractions.
- **Admin Dashboard**: For managing advertising inquiries.
- **Billing & Subscription System**: Includes a billing engine for managing partner subscriptions with defined tiers and API endpoints.
- **Trial Management System**: Automated trial system with feature gating and upsell prompts.
- **Notification System**: Comprehensive notification system with placeholder logic for email/SMS.
- **SEO Infrastructure**: Comprehensive SEO support for partner pages, including meta tags, structured data, bilingual SEO, and partner-specific optimizations.
- **i18n Translation Diff Tool**: Script for maintaining bilingual (EN/ES) translation parity.

### Testing Infrastructure
- **Playwright Test Suite**: Comprehensive coverage including route validation, bilingual content verification, component rendering, theme system, multi-tenant, and accessibility tests.

## External Dependencies
- **OpenAI API**: For AI-powered itinerary generation.
- **OpenWeatherMap API**: For weather data.
- **YouTube Data API**: For video content.
- **Socket.IO**: For real-time bidirectional communication.
- **Bcrypt**: For password hashing.
- **Zod**: For schema validation.
- **Drizzle ORM**: For defining database schemas (planned integration).
- **QR Code Library**: For generating QR code images.