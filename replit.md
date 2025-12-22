# TripPlanner - AI-Powered Trip Planning Website

## Overview
An AI-powered trip planning platform focused exclusively on tourist attractions, must-see places, weather forecasts, currency conversion, curated YouTube video inspiration, and AI-generated itineraries. No flight or hotel booking - just pure destination discovery and trip planning.

## Current State
- Full-stack JavaScript application with Express backend and React frontend
- Using in-memory storage (MemStorage) for trip persistence
- OpenAI integration for AI-powered itinerary generation
- Mock data for weather, currency, and YouTube videos (ready for real API integration)
- SuggestedActivities component with curated must-try activities, adventures, food, and cultural sites

## Recent Changes
- December 22, 2025: Real QR code generation with PNG images (Step 5)
  - Using qrcode library to generate actual PNG images (400x400, high error correction)
  - Images saved to /public/qr/ directory with format: qr_{subdomain}_{shortCode}.png
  - Static file serving via /qr route for direct image access
  - Lazy regeneration: GET /qr-codes checks filesystem and regenerates missing images on-the-fly
  - New frontend: PartnerDashboard.tsx at /partner-dashboard route
    - Partner login/authentication with session persistence
    - QR code management: create, view, download
    - Analytics display: traffic sources, device breakdown
    - Supports future QR types: general, trip, event, program (add in generateQrSchema)
  - QR code download: Direct PNG download from /qr/{filename}.png
- December 22, 2025: Full analytics tracking system (Step 3)
  - New middleware: server/middleware/analyticsTracker.ts
    - Device detection (Mobile/Desktop/Tablet) from user agent
    - Traffic source detection (QR Code/Direct/Google Search/Social Media/Referral)
    - IP hashing for privacy
    - Updates partner analytics object with each visit
  - New endpoint: POST /api/analytics/track-partner
    - Validates partnerId with Zod schema
    - Tracks device, source, IP, page, referrer
    - Supports QR scan tracking with qrShortCode
    - Increments QR code scan count
  - Dashboard analytics now returns REAL data when available (falls back to fake demo data)
  - Analytics stored per-partner: totalVisits, totalScans, trafficSources, deviceBreakdown, events
- December 22, 2025: Extended partner data model and dashboard endpoints
  - Partner schema extended with: branding (typed), onboardingStatus, partnerQrCodes table
  - Onboarding tracking: qrPrinted, brandingUploaded, firstPlanCreated, setupCompleted
  - New dashboard endpoints:
    - GET /api/dashboard/:partnerId/analytics - Full analytics with traffic sources, device/geo breakdown
    - GET /api/dashboard/:partnerId/qr-codes - List all QR codes with scan statistics
    - POST /api/dashboard/:partnerId/generate-qr - Create new QR code with unique shortCode
    - POST /api/dashboard/:partnerId/onboarding/update - Update onboarding progress
  - Fake data generators: generateFakeAnalytics() simulates 30-day traffic patterns
  - QR codes: shortCode tracking, scan counts, daily scan stats
- December 22, 2025: Partner authentication backend system
  - Modular route structure: server/routes/partners.ts, dashboard.ts, analytics.ts
  - Partner account schema: partnerAccounts, partnerSessions tables
  - Secure bcrypt password hashing (10 salt rounds)
  - Session token authentication with 7-day expiry
  - Endpoints: POST /api/partners/register, /api/partners/login, GET /api/partners/me
  - Dashboard API: GET /api/dashboard/:partnerId/summary with real analytics
  - Analytics tracking: POST /api/analytics/track with Zod validation
  - Ready for database plugging and dashboard UI
- December 19, 2025: Scalable white-label partner subdomain system
  - Single source of truth: shared/partners.ts (used by both client and server)
  - Server-side middleware: server/partner-middleware.ts detects partner from subdomain/query param
  - API endpoints: GET /api/partner, GET /api/partners, GET /api/partners/:subdomain
  - Partner branding: Custom colors (HSL), logos, hero images, taglines, featured towns
  - Current partners: ATM (honeymoon), Otero Village (community), Santa Isabel (municipality)
  - Testing: Add ?partner={subdomain} to any URL to simulate partner branding
  - Documentation: docs/PARTNER_SETUP.md for full setup guide
  - Asset template: client/public/partners/template/ for new partner setup
- December 19, 2025: Fixed real-time sync persistence for collaborative trips
  - collaborationRoomId now initializes from localStorage on page load
  - collaborationRoomId is saved to localStorage with trip data
  - Added debug logging on client and server for sync troubleshooting
  - This ensures socket reconnects to correct room after page refresh/navigation
- December 19, 2025: Real-time collaborative trip planning with Socket.IO
  - Added Socket.IO server for real-time collaboration events (join-trip, create-item, update-item, delete-item, reorder-item)
  - Database schema: collabTrips, tripItems, tripEdits (audit), collabTripMembers, tripInviteTokens tables
  - Role-based permissions: admin (full access), traveler (create/edit/delete), viewer (read-only)
  - Fixed "travelers not able to edit" bug: new members now default to "traveler" role (can edit)
  - Trip creators automatically get "admin" role
  - Secure invite links: Admins create invite links with specific roles via authenticated REST endpoints
  - Invite tokens support: max uses, expiration, usage tracking, and revocation
  - Rate limiting: 100 requests per user per 60 seconds
  - Server-side role verification from database for all operations
  - Frontend useCollaborativeTrip hook receives role from server and applies permissions accordingly
  - API routes: collab-trips CRUD, invite link management, audit log export, read-only embeds
  - Zod validation on all collaborative trip REST endpoints
- December 19, 2025: Major feature expansion with multi-select travel styles, saved trips, and daily notes
  - Expanded travel style options to 10 choices with descriptions and multi-select (max 2)
  - Added SavedTrips page at /my-trips with search, management, and last 10 trips stored
  - Daily notes now persist in localStorage and reload properly from saved trips
  - Removed 10-mile search restriction - attractions now search all of Puerto Rico
  - Added region filter dropdown for filtering attractions by PR region
  - Activity cards are clickable for editing with full edit dialog
  - Complete Plan button saves trips to localStorage with proper day normalization
  - Fixed Set iteration TypeScript error with Array.from()
- December 18, 2025: Improved post-plan UX with collapsible sections and editable activities
  - Added GuidanceCard with clear instructions for users after plan creation
  - Refactored Plan.tsx to use Accordions for Weather, Currency, Activities, and Videos
  - Itinerary stays prominent at top, secondary info collapses into dropdowns
  - Added edit functionality: click pencil icon on any activity to modify details
  - Edit dialog allows changing title, location, time, duration, category, and description
  - Both AI-generated activities and custom stops can be edited
  - Activities re-sort chronologically after time edits
- December 18, 2025: Fixed Start Planning button and added custom stop feature
  - Start Planning button now uses onClick with navigate for reliable navigation
  - Added "Add Custom Stop" feature to itinerary builder with dialog form
  - Custom stops can be added to any day with title, location, time, duration, and category
  - Custom stops display with "Custom" badge and can be removed
  - Activities sorted chronologically using proper time parsing
  - Updated video thumbnails to use Puerto Rico-specific images
- December 18, 2025: Standardized all 78 municipality official website links
  - All websites now use consistent format: https://townname.pr.gov/
  - Fixed inconsistent URL formats (www., .gov.pr, etc.)
  - Links open in new tab with proper rel="noopener noreferrer"
- December 18, 2025: Added collaborative trip planning features
  - Trip invites with role persistence (viewer/editor) in invite body
  - New tables: trip_travelers, trip_invites, trip_days
  - API endpoints: POST /api/trips/:tripId/invite, POST /api/invites/accept, GET /api/trips/:tripId/travelers
  - Role-based access control for trip editing
- December 18, 2025: Added /api/suggestions endpoint with municipality catalog
  - Full 78 Puerto Rico municipality catalog with tagged attractions
  - Filter by tags: beach, hike, history, nature, culture, food, adventure
  - Search by municipality name, region, or attraction
- December 18, 2025: Added trip day date calculation
  - Dates attached to days based on start_date
  - Auto-generate trip length from start/end dates
  - API endpoints: GET/POST /api/trips/:tripId/days, PUT /api/days/:dayId/towns
- December 18, 2025: Added Admin Dashboard for managing advertising inquiries
  - New Admin page at /admin route
  - View all inquiries with date, name, email, subject, message
  - Update inquiry status (pending, reviewed, responded)
  - API endpoints: GET /api/admin/inquiries, PATCH /api/admin/inquiries/:id
- December 17, 2025: Removed flight/hotel comparison, added suggested activities
  - Removed FlightCard and HotelCard components (no booking features)
  - Added SuggestedActivities component with must-try activities, adventures, food, and cultural sites
  - Trip summary now shows duration, travelers, and departure city only
  - Focus shifted to tourist attractions and destination discovery
- December 17, 2025: UI Label Updates & All 50 US States
  - Changed labels from "Selected" to "Suggested" for flights, hotels, and itinerary
  - Cost breakdown now shows "Estimated Cost Breakdown (USD)"
  - Weather displays in degrees Fahrenheit (°F)
  - Added all 50 US states with major cities/destinations to explore options
  - Travel style now allows selecting up to 2 styles instead of 1
  - Removed "Ready to Plan Your Dream Trip?" section from home page
  - Improved AI itinerary error handling with fallback generation
- December 17, 2025: Destination stats and video categories
  - Added DestinationStats popup showing crime level, population, fun facts, famous food, must-see places when adding destinations
  - Inspiration page now has tabs for All/Travel/Food/Places video categories
  - Contact page simplified to "Advertise with Us" form only with "What is your proposal?" field
- December 17, 2025: Expanded city search to 200+ destinations
  - Added comprehensive list of cities with airports across USA and globally
  - Cities organized by region: Puerto Rico (featured), USA, Canada, Mexico/Caribbean, Central/South America, Europe, Middle East, Asia, Australia/Pacific, Africa
  - Search now supports city name, country, and airport code (e.g., "JFK", "LAX")
  - Added external comparison links: flights to Google Flights/Skyscanner, hotels to Booking.com/Hotels.com/Airbnb, weather to Weather.com, currency to XE.com
- December 17, 2025: Initial implementation complete
  - Built all frontend components with Airbnb-inspired design
  - Implemented backend API endpoints for trip planning
  - Added AI-powered itinerary generation with OpenAI
  - Created comprehensive data schema with Drizzle tables

## Project Architecture

### Frontend (`client/src/`)
- **Pages**: Home (landing with hero), Plan (trip planner), Destinations (browse destinations)
- **Components**: Header, Footer, TripPlannerForm, WeatherWidget, CurrencyConverter, YouTubeVideoGrid, ItineraryBuilder, TripSummary, SuggestedActivities
- **Design**: Following design_guidelines.md - Inter/Playfair Display fonts, mobile-first responsive, dark mode support

### Backend (`server/`)
- **routes.ts**: All API endpoints for trip planning, data fetching, collaborative trips
- **socket.ts**: Socket.IO server for real-time collaboration
- **storage.ts**: In-memory storage for users and saved trips
- **openai-helper.ts**: AI-powered itinerary generation

### Shared (`shared/`)
- **schema.ts**: TypeScript types, Zod validation schemas, Drizzle tables

## Key API Endpoints
- `POST /api/plan-trip` - Main trip planning endpoint (aggregates all data)
- `GET /api/weather/:city` - Weather forecast
- `GET /api/currency/:destination` - Currency rates
- `GET /api/videos/:destination` - YouTube videos
- `POST /api/export/pdf` - Export trip as PDF
- `GET /api/admin/inquiries` - Get all advertising inquiries
- `PATCH /api/admin/inquiries/:id` - Update inquiry status

### Collaborative Trip API
- `POST /api/collab-trips` - Create new collaborative trip
- `GET /api/collab-trips/:tripId` - Get trip with items and members
- `GET /api/collab-trips/partner/:partnerCode` - Get trip by QR/partner code
- `GET /api/embed/:tripId` - Read-only embed view for hotels/resorts
- `GET /api/collab-trips/:tripId/audit-logs` - Get audit logs
- `GET /api/collab-trips/:tripId/audit-logs/export` - Download audit logs as JSON
- `POST /api/collab-trips/:tripId/members` - Add member to trip
- `PATCH /api/collab-trips/:tripId/members/:memberId` - Update member role
- `POST /api/collab-trips/:tripId/generate-qr` - Generate QR join link

### Socket.IO Events (Real-time)
- `join-trip` - Join a trip room (server derives role from database)
- `create-item` - Add activity/lodging/note/task to trip
- `update-item` - Modify item content or position
- `delete-item` - Remove item from trip
- `reorder-item` - Change item position/day

## User Preferences
- Design follows Airbnb-inspired visual hierarchy
- Inter for body text, Playfair Display for headings
- Mobile-first responsive approach
- Dark mode support with proper color tokens

## API Keys Required (for live data)
- `OWM_KEY` - OpenWeatherMap API key for weather data
- `YOUTUBE_KEY` - YouTube Data API for video content

## Running the Project
The workflow `Start application` runs `npm run dev` which starts Express + Vite on port 5000.
