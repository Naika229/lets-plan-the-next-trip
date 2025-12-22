# TripPlanner - AI-Powered Trip Planning Website

## Overview
TripPlanner is an AI-powered platform designed for destination discovery and trip planning, focusing exclusively on tourist attractions, weather, currency, curated video inspiration, and AI-generated itineraries. It explicitly avoids flight and hotel booking functionalities. The platform supports white-labeling for partners, real-time collaborative trip planning, and provides comprehensive analytics for partner dashboards.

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

### Frontend (`client/src/`)
- **Framework**: React.
- **Pages**: Home, Plan, Destinations, SavedTrips, PartnerDashboard, Admin.
- **Components**: Modular and reusable components like TripPlannerForm, WeatherWidget, CurrencyConverter, YouTubeVideoGrid, ItineraryBuilder, TripSummary, SuggestedActivities, and OnboardingWizard.
- **UI/UX**: Airbnb-inspired design, mobile-first, responsive, and dark mode compatible.
- **Collaboration**: `useCollaborativeTrip` hook for real-time updates and role-based permissions.

### Backend (`server/`)
- **Framework**: Express.js.
- **API Endpoints**: Comprehensive set of endpoints for trip planning, data fetching, collaborative trips, partner management, and analytics.
- **Real-time Server**: Socket.IO for collaborative features, managing events like `join-trip`, `create-item`, `update-item`, `delete-item`, and `reorder-item`.
- **Authentication**: Secure bcrypt password hashing and session token authentication for partners.
- **Middleware**: Custom middleware for analytics tracking (device, traffic source, IP hashing) and partner detection.
- **Data Storage**: Initially uses in-memory storage (MemStorage); designed for database integration (Drizzle tables defined).

### Shared (`shared/`)
- **Schema**: TypeScript types, Zod validation schemas, and Drizzle ORM table definitions for consistent data models across client and server.
- **Partner Configuration**: Centralized configuration for partner details, branding, and subdomain handling.

### Key Features
- **AI Itinerary Generation**: OpenAI-powered personalized trip plans.
- **Collaborative Trip Planning**: Real-time multi-user editing with role-based access control and secure invite links.
- **White-Label Partner System**: Custom branding, subdomain support, and a dedicated partner dashboard for QR code management and analytics.
- **Comprehensive Analytics**: Tracks total visits, scans, traffic sources, device breakdown, and events per partner.
- **Dynamic Content**: Integration points for weather forecasts, currency conversion, and YouTube video curation.
- **Customizable Itinerary**: Users can add/edit custom stops, reorder activities, and save trips.
- **Municipality Catalog**: Detailed information on 78 Puerto Rico municipalities with tagged attractions and region filtering.
- **Admin Dashboard**: For managing advertising inquiries.

## External Dependencies
- **OpenAI API**: For AI-powered itinerary generation.
- **OpenWeatherMap API**: For weather data (`OWM_KEY`).
- **YouTube Data API**: For video content (`YOUTUBE_KEY`).
- **Socket.IO**: For real-time bidirectional communication.
- **Bcrypt**: For password hashing.
- **Zod**: For schema validation.
- **Drizzle ORM**: For defining database schemas (planned integration).
- **QR Code Library**: For generating QR code images.
- **External Comparison Links**: Google Flights, Skyscanner, Booking.com, Hotels.com, Airbnb, Weather.com, XE.com (for external reference, not direct integration).

## Admin Panel Configuration

The admin panel provides founder-level access to platform metrics. It is available at `/admin/admin.html`.

### Required Environment Variables:
- **ADMIN_EMAIL**: The admin's email address for login
- **ADMIN_PASSWORD_HASH**: A bcrypt hash of the admin password

### Generating Password Hash:
```bash
node -e "require('bcryptjs').hash('your-password', 10).then(console.log)"
```

### Security Features:
- JWT-based authentication with 24-hour token expiration
- bcrypt password verification (no plaintext passwords)
- Rate limiting: 5 failed attempts = 15-minute lockout
- No default credentials - must be configured via environment variables