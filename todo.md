# ComedyTracker - Project TODO

## Core Features

### Authentication & User Management
- [x] User authentication with Manus OAuth
- [x] User profile with location preferences
- [x] User dashboard with personalized content

### Comedian Management
- [x] Comedian profiles with bio, image, social links
- [x] Follow/unfollow functionality
- [x] Comedian search and filtering

### Event Management
- [x] Event listings with comprehensive details
- [x] Event search by date, location, comedian, venue
- [x] Venue management with geolocation

### Location-Based Features
- [x] Radius search for events near user
- [x] Geolocation detection
- [x] Service area filtering

### Ticket Integration
- [x] External ticket site redirect (Ticketmaster, Eventbrite links)
- [x] Ticket purchase tracking
- [x] Ticket availability display

### Notifications
- [x] Reminder system for followed comedian events
- [x] Notification preferences in dashboard
- [x] Upcoming show alerts

### Social Media Virality Hotlist
- [x] Trending comedians based on engagement metrics
- [x] Up-and-coming talent discovery
- [x] Social media data integration (mock data for MVP)

### Admin Panel
- [x] Add/edit/delete events
- [x] Manage comedian profiles
- [x] Manage venues
- [x] View user statistics

### UI/UX
- [x] Responsive design (mobile + desktop)
- [x] Landing page with featured events
- [x] Event discovery page with filters
- [x] Comedian profile pages
- [x] User dashboard
- [x] Hotlist page for trending comedians

## Database Schema
- [x] Users table (extends existing)
- [x] Comedians table
- [x] Events table
- [x] Venues table
- [x] UserFollows table
- [x] TicketPurchases table
- [x] Notifications table

## API Endpoints
- [x] Comedian CRUD operations
- [x] Event CRUD operations
- [x] User follows management
- [x] Location-based event search
- [x] Notification management
- [x] Admin operations

## Testing
- [x] Unit tests for core procedures
- [x] Demo data seeding


## Automation Features (New)

### Real Event Data Integration
- [x] Integrate Ticketmaster Discovery API for comedy events
- [x] Auto-sync events from Ticketmaster to database
- [x] Map Ticketmaster data to our event schema

### Social Media Score Automation
- [x] Create social media data fetching service
- [x] Auto-update comedian trending scores
- [x] Track engagement metrics from public sources

### Scheduled Jobs
- [x] Daily job to fetch new events from Ticketmaster
- [x] Weekly job to update social/trending scores
- [x] Notification job for followed comedian shows
- [x] Admin dashboard for job status monitoring
- [x] Unit tests for automation features (25 tests passing)


## Real Social Media API Integration (New)

### Twitter/X API
- [x] Implement Twitter API v2 integration
- [x] Fetch follower counts and recent tweet engagement
- [x] Track mentions and hashtag usage

### Instagram API
- [x] Implement Instagram Graph API integration (placeholder - requires business OAuth)
- [x] Fetch follower counts and engagement metrics (using estimates)
- [x] Track post interactions (using estimates)

### YouTube API
- [x] Implement YouTube Data API v3 integration
- [x] Fetch subscriber counts and video stats
- [x] Track channel growth and engagement

### TikTok API
- [x] Implement TikTok API integration
- [x] Fetch follower counts and video metrics
- [x] Track viral content and engagement

### Integration
- [x] Update socialMedia service to use real APIs
- [x] Add API key configuration in admin panel
- [x] Create fallback for missing API keys
- [x] Unit tests for social media integrations (50 tests passing)
