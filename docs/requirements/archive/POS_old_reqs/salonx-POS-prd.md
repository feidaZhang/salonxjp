# SalonX Product Requirements Document (PRD)
## Japanese Beauty Salon Management System

**Version**: 1.0
**Date**: January 2025
**Status**: MVP Development
**Target Launch**: February 2025
**Market**: Japan (200 beauty salons)

---

## 1. Executive Summary

### Product Vision
SalonX revolutionizes beauty salon operations in Japan by providing an integrated, real-time management system that eliminates paper-based processes, reduces operational inefficiencies, and enables data-driven decision making. Built specifically for Japanese beauty salons, it respects cultural norms while modernizing workflows.

### Problem Statement
Japanese beauty salons currently struggle with:
- **Paper-based appointment books** leading to double bookings and lost revenue
- **Manual inventory tracking** causing stockouts during service
- **Cash-only transactions** with error-prone manual reconciliation
- **No unified customer records** limiting personalized service
- **Lack of performance insights** preventing business optimization

### Solution
A tablet-first, cloud-synchronized salon management platform that provides:
- Real-time appointment management across multiple staff
- Digital client records with service history and photos
- Integrated POS with Japanese receipt formatting
- Automated inventory tracking with low-stock alerts
- Comprehensive business analytics in Japanese

---

## 2. Market Analysis

### Target Market
- **Primary**: Small to medium beauty salons (2-10 staff)
- **Geography**: Urban and suburban Japan
- **Initial Target**: 200 salons in Tokyo, Osaka, Nagoya
- **Expansion**: 2,000 salons nationwide by 2026

### User Personas

#### Persona 1: Salon Owner (経営者)
- **Name**: Tanaka Yuki (45, Female)
- **Tech Comfort**: Moderate
- **Pain Points**: 
  - Can't see real-time business performance
  - Difficult to manage multiple staff schedules
  - Inventory costs eating into profits
- **Goals**: 
  - Increase revenue by 20%
  - Reduce operational time by 30%
  - Make data-driven decisions

#### Persona 2: Senior Stylist (スタイリスト)
- **Name**: Suzuki Mei (32, Female)
- **Tech Comfort**: High
- **Pain Points**:
  - Paper cards get lost or damaged
  - Can't remember client preferences
  - Checkout process is slow
- **Goals**:
  - Provide personalized service
  - Reduce administrative work
  - Focus on creative work

#### Persona 3: Receptionist (受付)
- **Name**: Yamada Kenji (24, Male)
- **Tech Comfort**: Very High
- **Pain Points**:
  - Juggling phone and walk-ins
  - Manual appointment coordination
  - Cash handling errors
- **Goals**:
  - Efficient appointment booking
  - Accurate payment processing
  - Happy customers

---

## 3. Product Objectives & Success Metrics

### Business Objectives
1. **Acquisition**: Onboard 50 salons in first 3 months
2. **Activation**: 80% daily active usage within first week
3. **Revenue**: ¥500,000 MRR by month 6
4. **Retention**: 90% retention after 3 months

### Success Metrics (KPIs)

#### Usage Metrics
- Daily Active Users (DAU): >80%
- Appointments booked per day: >15
- POS transactions per day: >10
- Average session duration: >45 minutes

#### Business Metrics
- Appointment no-show reduction: 50%
- Inventory waste reduction: 30%
- Average transaction value increase: 15%
- Staff utilization improvement: 20%

#### Quality Metrics
- System uptime: 99.9%
- Sync latency: <1 second
- App crash rate: <0.1%
- Customer satisfaction: >4.5/5

---

## 4. Feature Requirements

### 4.1 MVP Features (Month 1)

#### Authentication & Onboarding
- **Email/password login** with persistent session
- **Role-based access** (Owner, Manager, Staff)
- **Salon setup wizard** in Japanese
- **Multi-device support** with real-time sync

#### Appointment Management
- **Calendar views**: Day, Week, Month
- **Multi-staff scheduling** with availability
- **Drag-and-drop rescheduling**
- **Service duration templates**
- **Appointment status tracking**
- **Real-time updates** across devices
- **Conflict prevention**

#### Client Management (カルテ)
- **Digital client cards** (replacing paper)
- **Service history** with dates and notes
- **Before/after photos** with privacy controls
- **Allergy/preference notes**
- **Search and filter** by name, phone, history
- **Visit frequency tracking**

#### Point of Sale
- **Service sales** with preset prices
- **Product sales** with barcode scanning
- **Cash payment processing**
- **Japanese receipt printing** (Star mPOP)
- **Daily cash reconciliation**
- **Transaction history**

#### Inventory Management
- **Product catalog** with photos
- **Stock level tracking**
- **Low stock alerts** (customizable thresholds)
- **Stock adjustment** with reasons
- **Supplier information**
- **Barcode scanning** for quick entry

#### Basic Reporting
- **Daily sales summary**
- **Staff performance** (services, revenue)
- **Popular services ranking**
- **Client retention metrics**
- **Inventory turnover**

### 4.2 Phase 2 Features (Months 2-3)

#### Advanced Payments
- **Credit card processing** (Stripe/PayPay)
- **Split payments**
- **Deposit handling**
- **Refunds and exchanges**

#### Marketing Tools
- **LINE integration** for reminders
- **Email campaigns**
- **Birthday promotions**
- **Loyalty points system**
- **Referral tracking**

#### Advanced Analytics
- **Predictive booking patterns**
- **Seasonal trend analysis**
- **Customer lifetime value**
- **Staff productivity optimization**
- **Profit margin analysis**

### 4.3 Phase 3 Features (Months 4-6)

#### Multi-location Support
- **Chain management dashboard**
- **Cross-location reporting**
- **Staff sharing between locations**
- **Centralized inventory**

#### Accounting Integration
- **Freee accounting sync**
- **Tax report generation**
- **Expense tracking**
- **Payroll preparation**

#### Customer Portal
- **Online booking website**
- **Service menu display**
- **Staff profiles**
- **Review collection**

---

## 5. User Stories & Acceptance Criteria

### Epic 1: Appointment Booking

#### User Story 1.1
**As a** receptionist  
**I want to** quickly book appointments  
**So that** I can handle multiple customers efficiently

**Acceptance Criteria:**
- Can search and select client in <3 seconds
- Can see staff availability at a glance
- Can book appointment in <30 seconds
- Receives confirmation immediately
- Other staff see update within 1 second

#### User Story 1.2
**As a** stylist  
**I want to** see my daily schedule  
**So that** I can prepare for each client

**Acceptance Criteria:**
- Can view today's appointments on tablet
- Can see client history and preferences
- Can update appointment status
- Can add service notes during appointment
- Changes sync to reception immediately

### Epic 2: Client Management

#### User Story 2.1
**As a** stylist  
**I want to** record service details  
**So that** I can provide consistent service

**Acceptance Criteria:**
- Can add photos (before/after)
- Can record color formulas
- Can note allergies/sensitivities
- Can view history chronologically
- Data persists across devices

#### User Story 2.2
**As a** salon owner  
**I want to** understand client behavior  
**So that** I can improve retention

**Acceptance Criteria:**
- Can see visit frequency
- Can identify churned clients
- Can view average spend per client
- Can export client data
- Reports update daily

### Epic 3: Point of Sale

#### User Story 3.1
**As a** receptionist  
**I want to** process payments quickly  
**So that** clients don't wait

**Acceptance Criteria:**
- Can add services from appointment
- Can add retail products via barcode
- Can calculate change automatically
- Can print receipt in Japanese format
- Transaction completes in <1 minute

---

## 6. Technical Requirements

### Platform Requirements
- **Primary**: iPad (9th gen or newer)
- **Secondary**: Android tablets (8"+)
- **Orientation**: Landscape primary, portrait supported
- **Offline**: No offline support required for MVP
- **Network**: Requires stable internet connection

### Performance Requirements
- **App launch**: <2 seconds
- **Screen load**: <1 second
- **Sync latency**: <1 second
- **Search results**: <500ms
- **Memory usage**: <300MB active

### Integration Requirements
- **Payment**: Cash only for MVP (Adyen future)
- **Printer**: Star Micronics mPOP
- **Accounting**: Freee (Phase 2)
- **Marketing**: LINE Business (Phase 2)
- **Email**: SendGrid for notifications

### Compliance Requirements
- **Data Privacy**: APPI compliant (個人情報保護法)
- **Data Retention**: 5 years for tax records
- **Receipt Format**: Japanese tax law compliant
- **Encryption**: All data encrypted at rest and in transit

---

## 7. Design Requirements

### Visual Design
- **Theme**: Clean, modern, professional
- **Primary Color**: Orange (#E67E22)
- **Typography**: Noto Sans JP
- **Spacing**: 8px grid system
- **Icons**: Material Design outlined

### UX Principles
1. **Efficiency First**: Common tasks in <3 taps
2. **Visual Feedback**: Every action has immediate response
3. **Error Prevention**: Validate before destructive actions
4. **Japanese Context**: Proper IME, date formats, name ordering
5. **Accessibility**: High contrast, readable fonts

### Device-Specific Requirements
- **iPad**: Optimize for landscape, use full screen
- **Android**: Support various screen sizes
- **Responsive**: Adapt layout for orientation changes
- **Touch Targets**: Minimum 44x44 points

---

## 8. Constraints & Assumptions

### Constraints
- **Budget**: ¥5M for MVP development
- **Timeline**: 4 weeks to MVP launch
- **Team**: 1 developer + AI assistance
- **Language**: Japanese UI (English admin)
- **Geography**: Japan only for Year 1

### Assumptions
- Salons have WiFi and tablets
- Staff comfortable with basic tablet usage
- Salons willing to pay ¥10,000-30,000/month
- Star Micronics printers readily available
- No regulatory changes affecting requirements

### Dependencies
- Supabase service availability
- Apple App Store approval process
- Star Micronics SDK stability
- Payment provider API availability (Phase 2)

---

## 9. Risks & Mitigation

### Technical Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Real-time sync failures | High | Medium | Implement retry logic, status indicators |
| Printer compatibility issues | High | Low | Thorough testing, fallback to email receipts |
| App Store rejection | High | Medium | Follow guidelines strictly, have backup distribution |
| Database scaling issues | Medium | Low | Use Supabase auto-scaling, monitor usage |

### Business Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Slow adoption | High | Medium | Free trial period, hands-on training |
| Competition from Line Works | High | Medium | Focus on salon-specific features |
| Price sensitivity | Medium | High | Tiered pricing, ROI calculator |
| Support overhead | Medium | Medium | In-app help, video tutorials |

---

## 10. Launch Strategy

### MVP Launch (Week 4)
1. **Soft launch**: 5 beta salons
2. **Feedback collection**: Daily for 1 week
3. **Critical fixes**: 3-day sprint
4. **Public launch**: 50 salon target

### Go-to-Market
1. **Direct sales**: Visit salons in-person
2. **Partnerships**: Beauty supply distributors
3. **Content marketing**: YouTube tutorials
4. **Referral program**: 2 months free for referrals

### Success Criteria for MVP
- [ ] 10 salons actively using daily
- [ ] <5 critical bugs reported
- [ ] 80% task completion rate
- [ ] 4+ star rating from users
- [ ] ¥100,000 in transactions processed

---

## 11. Post-MVP Roadmap

### Month 2-3: Stability & Polish
- Performance optimization
- Bug fixes from user feedback
- UI/UX improvements
- Additional reports

### Month 4-6: Growth Features
- Payment processing
- LINE integration
- Advanced analytics
- Multi-location support

### Month 7-12: Scale
- National expansion
- Enterprise features
- API for integrations
- Mobile app for customers

---

## Appendix A: Competitive Analysis

| Feature | SalonX | Square | Reservia | Hot Pepper |
|---------|--------|---------|----------|------------|
| Real-time sync | ✅ | ✅ | ❌ | ❌ |
| Japanese receipts | ✅ | ❌ | ✅ | N/A |
| Inventory | ✅ | ✅ | ❌ | ❌ |
| Client photos | ✅ | ❌ | ❌ | ❌ |
| Multi-staff | ✅ | ✅ | ✅ | ✅ |
| Price/month | ¥20,000 | ¥30,000 | ¥15,000 | ¥50,000 |

---

## Appendix B: Sample User Flows

### Appointment Booking Flow
1. Tap calendar → Select time slot
2. Search client → Select or create new
3. Choose services → Confirm duration
4. Assign staff → Check availability
5. Confirm booking → See instant update

### Payment Processing Flow
1. Select appointment → Load services
2. Add products → Scan barcodes
3. Apply discounts → Calculate total
4. Enter cash received → Show change
5. Print receipt → Complete transaction