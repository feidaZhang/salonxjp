# SalonX Implementation Roadmap
## 8-Week MVP Development Plan

---

## Overview

This roadmap outlines the 8-week sprint to deliver the SalonX MVP, focusing on core POS functionality with cash payments, appointment management, and customer relationship management for Japanese beauty salons.

---

## Team Structure

### Core Team Requirements
- **Flutter Developer** (1-2): Mobile app development
- **Backend Developer** (1): Supabase configuration
- **UI/UX Designer** (1): Design refinement
- **QA Engineer** (1): Testing and quality assurance
- **Product Owner** (1): Requirements and stakeholder management
- **Project Manager** (1): Coordination and delivery

### Extended Team (Part-time)
- **Japanese Translator**: UI text and documentation
- **Business Analyst**: Japanese salon workflow expert
- **DevOps Engineer**: Deployment and CI/CD

---

## Week 1-2: Foundation & Infrastructure

### Week 1: Project Setup & Architecture
**Goal**: Establish development environment and core architecture

#### Day 1-2: Environment Setup
- [ ] Create GitHub repository with branch protection
- [ ] Setup Flutter project structure
- [ ] Configure Supabase project
- [ ] Setup CI/CD pipeline (GitHub Actions)
- [ ] Configure development, staging, production environments

#### Day 3-4: Database Schema
- [ ] Create all database tables in Supabase
- [ ] Implement RLS policies for multi-tenant isolation
- [ ] Setup database migrations system
- [ ] Create seed data for development
- [ ] Test multi-tenant data isolation

#### Day 5: Authentication System
- [ ] Implement Supabase Auth integration
- [ ] Create login/logout flow
- [ ] Setup role-based access (owner, manager, stylist)
- [ ] Implement secure session management
- [ ] Add biometric authentication support

### Week 2: Core Infrastructure
**Goal**: Complete foundational systems

#### Day 1-2: State Management & Navigation
- [ ] Setup Riverpod providers structure
- [ ] Implement GoRouter navigation
- [ ] Create app shell with collapsible sidebar
- [ ] Setup route guards for authentication
- [ ] Implement deep linking support

#### Day 3-4: Local Database & Sync
- [ ] Setup Drift local database
- [ ] Implement offline queue system
- [ ] Create sync manager for real-time updates
- [ ] Setup conflict resolution strategy
- [ ] Test offline/online transitions

#### Day 5: UI Theme & Components
- [ ] Implement Fluent UI + Material hybrid theme
- [ ] Create base component library
- [ ] Setup Japanese font configuration
- [ ] Implement responsive layout system
- [ ] Create loading and error states

**Deliverables Week 1-2**:
- ✅ Working authentication system
- ✅ Database with RLS configured
- ✅ Basic navigation structure
- ✅ Offline-capable architecture
- ✅ Component library foundation

---

## Week 3-4: Core Features - Dashboard & Calendar

### Week 3: Dashboard Implementation
**Goal**: Complete dashboard with real-time metrics

#### Day 1-2: Dashboard Layout
- [ ] Create dashboard screen structure
- [ ] Implement 4 metric cards (Sales, Bookings, New Clients, Average)
- [ ] Add upcoming appointments widget
- [ ] Create staff capacity indicators
- [ ] Implement quick actions bar

#### Day 3-4: Real-time Data
- [ ] Connect dashboard to Supabase
- [ ] Implement real-time subscriptions
- [ ] Create data aggregation queries
- [ ] Add automatic refresh logic
- [ ] Implement error handling

#### Day 5: Dashboard Polish
- [ ] Add loading skeletons
- [ ] Implement pull-to-refresh
- [ ] Create empty states
- [ ] Add metric trend calculations
- [ ] Performance optimization

### Week 4: Calendar & Appointments
**Goal**: Complete timeline calendar with drag-and-drop

#### Day 1-2: Calendar View
- [ ] Create timeline grid component
- [ ] Implement staff rows
- [ ] Add time slot divisions
- [ ] Create appointment blocks
- [ ] Add current time indicator

#### Day 3-4: Appointment Management
- [ ] Implement appointment creation
- [ ] Add drag-and-drop rescheduling
- [ ] Create conflict detection
- [ ] Add appointment details modal
- [ ] Implement status updates

#### Day 5: Calendar Features
- [ ] Add date navigation
- [ ] Implement filters (staff, service)
- [ ] Create different view modes
- [ ] Add real-time sync
- [ ] Test multi-device updates

**Deliverables Week 3-4**:
- ✅ Fully functional dashboard
- ✅ Timeline calendar view
- ✅ Appointment CRUD operations
- ✅ Real-time synchronization
- ✅ Drag-and-drop scheduling

---

## Week 5-6: CRM & Customer Management

### Week 5: Customer List & Search
**Goal**: Complete customer management system

#### Day 1-2: Customer List Views
- [ ] Create list/grid/table views
- [ ] Implement search functionality
- [ ] Add filtering and sorting
- [ ] Create customer cards
- [ ] Implement pagination

#### Day 3-4: Customer Registration
- [ ] Create new customer form
- [ ] Add Japanese input validation
- [ ] Implement duplicate detection
- [ ] Create quick registration flow
- [ ] Add consent management

#### Day 5: Customer Data Management
- [ ] Implement customer categories
- [ ] Add tag system
- [ ] Create bulk operations
- [ ] Implement export functionality
- [ ] Add data validation

### Week 6: Customer Karute (Digital Cards)
**Goal**: Complete comprehensive customer profiles

#### Day 1-2: Karute Modal Structure
- [ ] Create tabbed modal interface
- [ ] Implement Overview tab with stats
- [ ] Add personal information section
- [ ] Create preferences tracking
- [ ] Implement quick stats display

#### Day 3: Photos & History
- [ ] Create Photos tab with gallery
- [ ] Implement photo upload from camera
- [ ] Add Service History tab
- [ ] Create service timeline view
- [ ] Link appointments to history

#### Day 4-5: Notes & Current Session
- [ ] Implement Notes tab with rich text
- [ ] Add staff attribution to notes
- [ ] Create Current Session tab
- [ ] Implement session timer
- [ ] Add service checklist

**Deliverables Week 5-6**:
- ✅ Customer search and filtering
- ✅ Customer registration flow
- ✅ Digital Karute system
- ✅ Photo management
- ✅ Service history tracking
- ✅ Notes and preferences

---

## Week 7: POS & Staff Management

### Day 1-3: POS System
**Goal**: Complete checkout system with cash payments

#### POS Core Features
- [ ] Create POS main screen
- [ ] Implement customer/staff selection
- [ ] Create service/product catalogs
- [ ] Add items to transaction
- [ ] Implement pricing calculations

#### Discount Management
- [ ] Create discount selector component
- [ ] Implement preset discount buttons (10%, 20%, 30%, ¥500, ¥1000)
- [ ] Add custom discount entry with number pad
- [ ] Implement per-item discount application
- [ ] Create discount validation (100% cap)
- [ ] Add discount edit/remove functionality
- [ ] Implement discount display in summary

#### Payment Processing
- [ ] Create cash payment flow
- [ ] Implement change calculation
- [ ] Add receipt generation with discount details
- [ ] Connect to Star mPOP printer
- [ ] Test cash drawer integration
- [ ] Format receipts with discount information

#### Transaction Management
- [ ] Implement transaction history
- [ ] Add void functionality (reverses discounts)
- [ ] Create suspend/resume feature
- [ ] Implement daily reconciliation
- [ ] Add transaction reports with discount analytics
- [ ] Create discount usage reports by staff

### Day 4-5: Staff Management
**Goal**: Basic staff administration

#### Staff Features
- [ ] Create staff grid view
- [ ] Implement role management
- [ ] Add performance metrics display
- [ ] Create basic schedule view
- [ ] Implement staff profiles

**Deliverables Week 7**:
- ✅ Complete POS system with discount management
- ✅ Per-item discount application
- ✅ Cash payment processing
- ✅ Receipt printing with discount details
- ✅ Discount usage reporting
- ✅ Staff management basics
- ✅ Role-based permissions

---

## Week 8: Testing, Polish & Deployment

### Day 1-2: Integration Testing
**Goal**: Ensure all features work together

- [ ] End-to-end testing of complete workflows
- [ ] Multi-device synchronization testing
- [ ] Offline/online transition testing
- [ ] Performance testing with large datasets
- [ ] Security and permission testing

### Day 3: Japanese Compliance
**Goal**: Complete cultural adaptation

- [ ] Japanese terminology audit
- [ ] Date/time format verification
- [ ] Currency display validation
- [ ] Error message localization
- [ ] Receipt format compliance

### Day 4: Bug Fixes & Optimization
**Goal**: Production readiness

- [ ] Critical bug fixes
- [ ] Performance optimization
- [ ] Memory leak detection
- [ ] Database query optimization
- [ ] UI responsiveness improvements

### Day 5: Deployment Preparation
**Goal**: Ready for production launch

- [ ] Production environment setup
- [ ] App store assets preparation
- [ ] Documentation finalization
- [ ] Training materials creation
- [ ] Beta testing with 3 salons

**Deliverables Week 8**:
- ✅ Fully tested application
- ✅ Japanese compliance verified
- ✅ Performance optimized
- ✅ Production deployment ready
- ✅ Documentation complete

---

## Quality Gates

### Week 2 Checkpoint
- [ ] Authentication working
- [ ] Database accessible
- [ ] Basic navigation functional
- [ ] CI/CD pipeline running

### Week 4 Checkpoint
- [ ] Dashboard displaying real data
- [ ] Calendar operations working
- [ ] Real-time sync verified
- [ ] Offline mode functional

### Week 6 Checkpoint
- [ ] Customer management complete
- [ ] Karute system functional
- [ ] Photo upload working
- [ ] Search performing well

### Week 8 Final Gate
- [ ] All features integrated
- [ ] Japanese compliance passed
- [ ] Performance targets met
- [ ] Security audit passed
- [ ] Beta feedback positive

---

## Risk Management

### High Risk Items
1. **Hardware Integration (Star mPOP)**
   - Mitigation: Start testing Week 3
   - Fallback: Manual receipt option

2. **Real-time Sync Performance**
   - Mitigation: Load testing Week 4
   - Fallback: Polling mechanism

3. **Japanese Compliance**
   - Mitigation: Weekly reviews
   - Fallback: Extended localization sprint

### Medium Risk Items
1. **Offline Sync Conflicts**
   - Mitigation: Extensive testing
   - Strategy: Last-write-wins

2. **Multi-tenant Data Isolation**
   - Mitigation: Security audit Week 4
   - Strategy: RLS enforcement

---

## Success Metrics

### Technical Metrics
- App launch time: < 2 seconds
- Screen transitions: < 200ms
- Search results: < 500ms
- Sync latency: < 1 second
- Crash rate: < 0.1%

### Functional Metrics
- All 156 BSM scenarios passing
- 90% code coverage
- Zero critical bugs
- 100% Japanese compliance

### Business Metrics
- 3 beta salons onboarded
- 90% feature adoption
- < 5 support tickets during beta
- 4.5+ star rating from testers

---

## Post-MVP Roadmap (Future)

### Version 1.1 (Month 3-4)
- Adyen payment integration
- Advanced reporting
- Email/SMS notifications
- Inventory management
- Customer loyalty program

### Version 1.2 (Month 5-6)
- AI recommendations
- Predictive analytics
- Multi-location support
- Advanced staff scheduling
- Marketing automation

### Version 2.0 (Month 7-12)
- LINE integration
- Facial recognition
- Voice commands
- AR hair simulation
- Blockchain receipts

---

## Communication Plan

### Daily Standups
- Time: 9:00 AM JST
- Duration: 15 minutes
- Format: Yesterday/Today/Blockers

### Weekly Reviews
- Fridays 4:00 PM JST
- Demo completed features
- Review upcoming work
- Address risks

### Stakeholder Updates
- Bi-weekly progress reports
- Feature demonstrations
- Feedback sessions
- Risk escalations

---

## Tools & Resources

### Development Tools
- **IDE**: VS Code / Android Studio
- **Version Control**: GitHub
- **Project Management**: Jira/Linear
- **Communication**: Slack
- **Design**: Figma

### Testing Tools
- **Unit Testing**: Flutter Test
- **E2E Testing**: Patrol
- **Performance**: Flutter DevTools
- **Monitoring**: Sentry

### Documentation
- **API Docs**: Swagger/Postman
- **Code Docs**: DartDoc
- **User Docs**: GitBook
- **Videos**: Loom

---

## Budget Considerations

### Infrastructure Costs (Monthly)
- Supabase: $25-$599 (based on usage)
- GitHub: $4 per user
- Sentry: $26
- CI/CD: $0 (GitHub Actions free tier)

### Third-party Services
- Star mPOP: ¥35,000 (one-time)
- Adyen: 3.6% + ¥10 per transaction (future)
- App Store: $99/year
- Play Store: $25 (one-time)

---

## Definition of Done

### Feature Complete
- [ ] Code reviewed and approved
- [ ] Unit tests written (>90% coverage)
- [ ] Integration tests passing
- [ ] Documentation updated
- [ ] Japanese text verified

### Sprint Complete
- [ ] All stories accepted
- [ ] No critical bugs
- [ ] Performance targets met
- [ ] Demo prepared
- [ ] Retrospective completed

### Release Ready
- [ ] All tests passing
- [ ] Security scan clean
- [ ] Performance validated
- [ ] Documentation complete
- [ ] Stakeholder approval