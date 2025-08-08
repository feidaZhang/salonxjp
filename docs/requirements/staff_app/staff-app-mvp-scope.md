# BeautyHub Staff App - Simplified MVP Scope

## Overview

This document outlines the simplified MVP scope for the BeautyHub Staff App, noting key differences from the original PRDs.

## Technology Stack

- **Frontend**: Next.js 14 (App Router) as PWA
- **Styling**: Tailwind CSS  
- **Database**: Shared Supabase instance with BeautyHub
- **Hosting**: Render.com (free tier)
- **Auth**: Supabase Auth with JWT

## Simplified Features

### ✅ Included in MVP

1. **Authentication & Access Control**
   - Staff invitation by salon owner
   - Digital agreement signing
   - Device management (3 device limit)

2. **Dashboard & Performance**  
   - Real-time sales tracking
   - Commission transparency (% and amounts shown)
   - Monthly/daily views
   - Simple notifications

3. **Commission Tracking**
   - Flexible rules per salon
   - Service & product commissions
   - Tier bonuses
   - Full calculation transparency

4. **Client Management**
   - View assigned clients only
   - Access to digital Karute
   - LINE redirect for messaging
   - **NEW: 5-star review system**

5. **Training Log**
   - Simple hour tracking by category
   - No XP or levels
   - Basic reporting

### ❌ Removed from Original PRDs

1. **All Gamification Elements**
   - No XP system
   - No levels or progression
   - No achievement badges  
   - No skill trees
   - No streaks or challenges

2. **Complex Features**
   - No team competitions
   - No learning marketplace
   - No automated insights
   - No predictive analytics

3. **Shift Management** 
   - Simplified to view-only
   - No swap requests in MVP
   - No complex scheduling

## Key Implementation Notes

### Database Changes
- Extended existing BeautyHub database
- Added staff-specific tables
- Implemented Row Level Security
- No separate database needed

### Integration Points
1. **POS Webhooks** - Real-time transaction updates
2. **Shared Supabase** - Direct database access
3. **LINE Integration** - Simple redirect (no API)

### Security Measures
- JWT authentication
- Audit logging all access
- No bulk export capabilities
- Optional watermarking (if simple)

### Performance Targets
- Support 50 concurrent users per salon
- Hourly data refresh
- Offline view-only mode
- <1 second load times

## Development Priorities

### Phase 1 (Core)
1. Authentication flow
2. Dashboard with commission display
3. Basic client list
4. Review display

### Phase 2 (Enhanced)
1. Commission calculation details
2. Training log
3. Profile management
4. Notifications

### Future Considerations
- Gamification can be added later
- Shift management enhancement
- Advanced analytics
- Native mobile apps

## Success Metrics

- 80% daily active usage
- 100% commission accuracy
- <1s page load times
- Zero security incidents

## Next Steps

1. Set up Next.js project with PWA config
2. Implement Supabase schema extensions
3. Create webhook endpoints
4. Build authentication flow
5. Develop dashboard components
6. Test with sample salon data
7. Deploy to Render
8. Beta test with 5-10 salons

---

*This simplified scope focuses on core value: transparency and empowerment through clear commission tracking and client management, while removing complexity that could delay launch.*