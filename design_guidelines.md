# Design Guidelines: Trip Planning Platform

## Design Approach

**Hybrid Reference-Based Strategy**
- Primary inspiration: Airbnb (travel context, trust, visual hierarchy)
- Secondary influence: Notion (data organization, clean information architecture)
- Tertiary touch: Booking.com (search results, comparison tables)

**Core Design Principles**
1. Trust through clarity - clean layouts with authoritative data presentation
2. Visual inspiration balanced with functional efficiency
3. Mobile-first responsive design for on-the-go planning
4. Scannable information hierarchy for quick decision-making

## Typography System

**Font Stack**
- Primary: Inter (Google Fonts) - body text, data, forms
- Accent: Playfair Display - hero headlines, destination names

**Hierarchy**
- H1 (Hero): 3xl to 5xl, Playfair Display, font-bold
- H2 (Section Headers): 2xl to 3xl, Inter, font-semibold
- H3 (Subsections): xl to 2xl, Inter, font-semibold
- Body: base to lg, Inter, font-normal
- Caption/Meta: sm to base, Inter, font-medium
- Data/Numbers: lg to xl, Inter, font-semibold (for prices, temperatures, distances)

## Layout System

**Spacing Primitives**
- Primary units: 4, 6, 8, 12, 16 (p-4, mt-8, gap-6, py-16)
- Section padding: py-16 to py-24 (desktop), py-12 (mobile)
- Component gaps: gap-4 to gap-8
- Card padding: p-6 to p-8

**Grid Structure**
- Container: max-w-7xl with px-4 to px-6
- Search/Form sections: max-w-4xl centered
- Content grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Comparison tables: Responsive overflow with side-scroll on mobile

## Component Library

### Hero Section
- Full-width background image of popular travel destination
- Height: 70vh to 80vh
- Centered content with blurred-background overlay for text/CTA
- Search form prominently featured with inputs for destinations and dates
- Subtle gradient overlay for text readability

### Search & Input Forms
- Large, accessible input fields (min-h-12)
- Clear labels with helper text
- Autocomplete dropdowns for destinations
- Date pickers with calendar UI
- Multi-step form with progress indicator
- Sticky summary sidebar on desktop showing selections

### Data Display Cards
**Flight Cards**
- Airline logo + flight times + duration + price in single row
- Expandable details for layovers and baggage
- Compare checkbox for multi-selection
- Grid layout: 1 card per row (mobile), stacked presentation

**Hotel Cards**
- Large image (4:3 ratio) + name + star rating + price
- Quick stats: distance from center, amenities icons
- Grid: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)
- Hover state shows "View Details" overlay on image

**Weather Widgets**
- 7-day forecast horizontal scroll (mobile) or grid (desktop)
- Large temperature numbers, weather icons, precipitation %
- Compact daily view with expand for hourly details

### YouTube Video Section
- Masonry grid or horizontal carousel of video thumbnails
- Video cards: thumbnail + title + channel + duration
- Grid: 1 column (mobile), 2 columns (tablet), 3 columns (desktop)
- Click opens modal player or inline embed

### Itinerary Builder
- Day-by-day accordion layout
- Timeline visualization with icons for different activity types
- Drag-and-drop reordering capability
- Time blocks with activity name, location, estimated duration
- Budget tracking per day with running total

### Summary Dashboard
- Two-column layout: Left (itinerary overview), Right (totals and logistics)
- Key metrics in stat cards: total cost, travel time, days
- Safety alerts in highlighted callout boxes
- Downloadable PDF button prominent at top

### Navigation
- Sticky header with logo, main nav links, user account
- Breadcrumb trail for multi-step flows
- Progress indicator for search-to-plan journey
- Mobile: Hamburger menu with slide-out drawer

### Comparison Tables
- Side-by-side flight/hotel options
- Sticky header row when scrolling
- Highlight differences in specs/prices
- "Select" buttons in each column

### Trust Elements
- Partner logos footer strip
- Security badges near payment/booking
- User review snippets with star ratings
- "Recently booked" social proof notifications

## Responsive Behavior

**Breakpoints Strategy**
- Mobile-first base styles
- md: 768px (tablet landscape)
- lg: 1024px (desktop)
- xl: 1280px (wide desktop)

**Mobile Specific**
- Single-column layouts
- Bottom sheet modals instead of sidebars
- Sticky filter button with slide-up panel
- Horizontal scroll for date/weather widgets
- Collapsed accordion sections by default

## Images

**Required Images**
1. Hero Section: Large, high-quality destination landscape (beach, cityscape, mountains) - full-width, 70-80vh height
2. Hotel Cards: Property photos showcasing rooms and exterior
3. Destination Cards: Iconic landmarks and city views for inspiration
4. YouTube Thumbnails: Pulled from YouTube API
5. Trust Section: Partner airline/hotel logos

**Image Treatment**
- Hero: Subtle overlay gradient for text contrast
- Cards: 4:3 or 16:9 aspect ratios, object-cover fit
- Lazy loading for performance
- Responsive srcset for different viewports

## Accessibility
- ARIA labels on all interactive elements
- Keyboard navigation support throughout
- Focus states with visible outlines
- Sufficient contrast ratios maintained
- Screen reader friendly data tables

## Animations
**Minimal, Purposeful Motion**
- Smooth page transitions (fade)
- Subtle hover lifts on cards (translateY -2px)
- Loading skeletons for data fetching
- Accordion expand/collapse
- No parallax, no heavy scroll-triggered effects

This design creates a professional, trustworthy trip planning platform that balances visual inspiration with functional data presentation, optimized for conversion and user decision-making.