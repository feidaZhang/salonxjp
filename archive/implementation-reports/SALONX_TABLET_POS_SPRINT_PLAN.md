# SalonX Tablet POS Implementation Guide
**Complete Sprint-Based Roadmap for Building a Production-Ready Tablet POS**

---

## 🎯 Executive Overview

This guide provides **strategic sprint planning** for rebuilding the SalonX Tablet POS based on comprehensive analysis of the failed previous implementation. Follow this roadmap to build a production-ready system **3-4x faster** while avoiding all architectural pitfalls.

### Key Principles:
- **Simplicity Over Engineering**: React Native + Expo, not bare workflow complexity
- **Japanese-First Design**: Cultural compliance and proper terminology (お客様)
- **Multi-Tenant Security**: Salon isolation from day one with RLS policies
- **Real-Time Sync**: Live appointment and transaction updates
- **Offline-Ready**: Queue-based sync for network interruptions
- **90% Test Coverage**: TDD approach with comprehensive testing
- **iPad Optimized**: Responsive design for all iPad form factors

### Technology Stack:
- **Frontend**: React Native (Expo), TypeScript, React Native Paper
- **Backend**: Supabase (PostgreSQL + Auth + Realtime)
- **State**: Zustand for simplicity
- **Navigation**: React Navigation (Drawer for tablets)
- **Testing**: Jest + React Native Testing Library

---

## 📋 Pre-Development Checklist

### 1. Environment Setup
```bash
# Required tools
node --version  # v20+ required
npm --version   # v10+ required
expo --version  # Latest Expo CLI

# Install global dependencies
npm install -g expo-cli eas-cli
npm install -g typescript jest

# Apple Developer Account
# - App ID: com.salonx.tablet
# - Development certificates configured
```

### 2. Supabase Project Setup
```bash
# Project Details
Project Name: salonx-tablet-pos
Database: Copy schema from /Users/jonathansoh/Desktop/SalonX/00002_complete_schema.sql

# Required Environment Variables
EXPO_PUBLIC_SUPABASE_URL=https://[project-ref].supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_APP_ENV=development
```

### 3. Project Initialization
```bash
# Create Expo project
npx create-expo-app salonx-tablet --template blank-typescript
cd salonx-tablet

# Install core dependencies
npx expo install react-native-paper react-native-vector-icons
npx expo install @react-navigation/native @react-navigation/drawer
npx expo install @supabase/supabase-js
npx expo install zustand react-hook-form date-fns

# Install dev dependencies
npm install --save-dev @testing-library/react-native jest-expo
npm install --save-dev @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

---

## 🏗️ Sprint Implementation Roadmap

### Sprint 0: Foundation & Architecture (Week 1)
**Goal**: Establish solid technical foundation and development environment

#### Key Deliverables:
- **Database Integration**: Types from existing schema, Supabase client setup
- **Theme System**: React Native Paper configuration with Japanese fonts
- **State Management**: Zustand stores for app state and POS cart
- **Navigation Structure**: Drawer navigation optimized for tablets
- **Utility Functions**: Currency, date, and name formatters (Japanese standards)
- **Error Handling**: Comprehensive error system with user-friendly Japanese messages
- **Testing Framework**: Jest configuration with 90% coverage target

#### Technical Decisions:
- Expo Managed Workflow (not bare) for simplicity
- React Native Paper for UI consistency
- Zustand over Redux for state simplicity
- Comprehensive TypeScript (no `any` types)

#### Success Criteria:
- [ ] App launches on iPad simulator
- [ ] Supabase connection verified
- [ ] Navigation between empty screens works
- [ ] All TypeScript compiles without errors
- [ ] Test framework configured and running

---

### Sprint 1: Authentication & Multi-Tenancy (Week 2)
**Goal**: Secure authentication with proper salon isolation

#### Key Deliverables:
- **Login System**: Staff login with email/password
- **Multi-Tenant Context**: Automatic salon_id injection in all queries
- **Session Management**: Support for shared tablet devices
- **Staff Quick Switch**: Fast staff switching without full logout
- **Row Level Security**: Integration with Supabase RLS policies
- **Auth Guards**: Protect screens requiring authentication

#### Architecture Components:
- `TenantProvider` context for salon isolation
- `SessionManager` for device-shared authentication
- `AuthGuard` HOC for protected routes
- Base API service with automatic tenant filtering

#### Success Criteria:
- [ ] Staff can log in with real credentials
- [ ] All database queries automatically filtered by salon_id
- [ ] Multiple staff can use same tablet
- [ ] Session expires appropriately (8 hours)
- [ ] Unauthorized access blocked

---

### Sprint 2: Dashboard & Navigation (Week 3)
**Goal**: Main dashboard with responsive iPad layout

#### Key Deliverables:
- **Responsive Dashboard**: Cards layout adapting to orientation
- **Real-Time Metrics**: Today's sales, appointments, client count
- **Quick Actions**: Navigate to POS, appointments, clients
- **Staff Schedule**: Current day staff availability
- **Navigation Drawer**: Always-visible on tablets
- **Loading States**: Professional loading indicators throughout

#### UI Components:
- `DashboardScreen` with metric cards
- `TodaySummaryCard` with real-time data
- `UpcomingAppointmentsCard` showing next 5 appointments
- `QuickActionsCard` for common tasks
- Responsive grid system for tablet layouts

#### Success Criteria:
- [ ] Dashboard shows real salon data
- [ ] Layout adapts to iPad Pro/Air/Mini
- [ ] Real-time updates when appointments change
- [ ] Navigation drawer works smoothly
- [ ] All metric calculations accurate

---

### Sprint 3: POS Transaction System (Weeks 4-5)
**Goal**: Complete point-of-sale system with cash payments

#### Key Deliverables:
- **Service Selection**: Grid of services with categories
- **Shopping Cart**: Add/remove items, quantity management
- **Price Calculation**: Subtotal, 10% tax, discounts
- **Cash Payment**: Amount received, change calculation
- **Receipt Generation**: Formatted receipts with salon branding
- **Transaction History**: Recent transactions with search
- **Staff Assignment**: Services assigned to specific staff

#### Core Components:
- `POSScreen` with service grid and cart
- `ServiceGrid` with category filtering
- `CartSummary` with tax calculations
- `PaymentModal` for cash transactions
- `ReceiptModal` for transaction completion
- POS store for cart state management

#### Business Logic:
- Japanese tax compliance (10% consumption tax)
- Service pricing with staff commission tracking
- Transaction records with audit trail
- Inventory updates for product sales

#### Success Criteria:
- [ ] Can select services and add to cart
- [ ] Tax calculated correctly (¥1,000 → ¥1,100)
- [ ] Cash payment flow completes transaction
- [ ] Receipts generate with proper formatting
- [ ] All transactions saved to database
- [ ] Staff commissions calculated

---

### Sprint 4: Appointment Management (Weeks 6-7)
**Goal**: Full appointment booking and management system

#### Key Deliverables:
- **Calendar View**: Monthly/weekly/daily appointment views
- **Appointment Booking**: Create new appointments with conflict detection
- **Client Selection**: Search and select existing clients
- **Service Assignment**: Multiple services per appointment
- **Staff Scheduling**: Prevent double-booking staff
- **Appointment Status**: Confirmed, completed, cancelled, no-show
- **Real-Time Sync**: Live updates across all devices

#### Technical Components:
- `AppointmentCalendar` with native calendar library
- `CreateAppointmentModal` with form validation
- `ClientSearchModal` with debounced search
- `AppointmentCard` with status indicators
- Real-time subscriptions for live updates

#### Business Rules:
- Minimum 30-minute appointment slots
- 15-minute buffer between appointments
- Staff availability checking
- Client conflict prevention
- Japanese date/time formatting

#### Success Criteria:
- [ ] Calendar displays all appointments correctly
- [ ] Can create appointments without conflicts
- [ ] Client search works efficiently
- [ ] Appointment status updates reflect everywhere
- [ ] Real-time updates work across tablets
- [ ] Japanese date formats used throughout

---

### Sprint 5: Client Management (Week 8)
**Goal**: Comprehensive customer (お客様) management system

#### Key Deliverables:
- **Client Search**: Fast search by name, phone, email
- **Client Profiles**: Complete customer information
- **Visit History**: Past appointments and services
- **Client Notes**: Private staff notes and preferences
- **New Client Registration**: Quick registration during appointments
- **Client Photos**: Before/after service photos
- **Favorite Services**: Track preferred treatments

#### Data Management:
- Client name formatting (Family name first)
- Phone number formatting (XXX-XXXX-XXXX)
- Birthday tracking for marketing
- Visit frequency analytics
- Spending history
- Service preferences

#### Success Criteria:
- [ ] Client search returns results under 300ms
- [ ] Client profiles show complete history
- [ ] New clients can be registered quickly
- [ ] All text uses お客様 (not 顧客 or customer)
- [ ] Visit history shows accurate data
- [ ] Photo upload and storage works

---

### Sprint 6: Production Polish & Deployment (Week 9)
**Goal**: Production-ready app with performance optimization

#### Key Deliverables:
- **Performance Optimization**: FlatList virtualization, image caching
- **Error Handling**: Comprehensive error boundaries and retry logic
- **Offline Support**: Queue transactions when offline
- **Security Audit**: Penetration testing and vulnerability assessment
- **Japanese Localization**: Complete cultural compliance review
- **Device Testing**: Testing on actual iPad hardware
- **Production Build**: Optimized build for App Store distribution

#### Quality Assurance:
- Load testing with 100+ concurrent users
- Memory leak detection and resolution
- Battery usage optimization
- Network failure recovery testing
- Japanese text rendering verification
- Accessibility compliance

#### Deployment Preparation:
- App Store Connect configuration
- Distribution certificate setup
- Production environment variables
- Monitoring and analytics integration
- Crash reporting configuration

#### Success Criteria:
- [ ] App performs smoothly with 500+ appointments
- [ ] Offline mode queues transactions correctly  
- [ ] No memory leaks after 8 hours of use
- [ ] Japanese text renders perfectly
- [ ] Production build passes all tests
- [ ] Ready for App Store submission

---

## 🛡️ Security & Compliance Requirements

### Multi-Tenant Isolation
```sql
-- All tables must have RLS policies
CREATE POLICY "salon_isolation" ON table_name
FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');

-- Required on every table:
-- clients, appointments, transactions, services, etc.
```

### Japanese Cultural Compliance
```typescript
// REQUIRED terminology
const REQUIRED_TERMS = {
  customer: 'お客様',  // Never use 顧客 or customer
  staff: 'スタッフ',
  appointment: '予約',
  service: 'サービス',
  receipt: 'レシート'
};

// Japanese formatting standards
const formatCustomerName = (familyName: string, givenName: string) => 
  `${familyName} ${givenName}お客様`;

const formatCurrency = (amount: number) => 
  `¥${amount.toLocaleString('ja-JP')} (税込)`;
```

### Performance Requirements
- App launch: < 2 seconds
- Screen transitions: < 300ms
- Database queries: < 500ms
- Search results: < 300ms
- Real-time updates: < 1 second

---

## 🧪 Testing Strategy

### Test Coverage Requirements
- **90% minimum** code coverage
- Unit tests for all business logic
- Integration tests for database operations
- E2E tests for critical user flows
- Performance tests for large datasets

### Critical Test Scenarios
1. **POS Flow**: Select services → Add to cart → Process payment → Generate receipt
2. **Appointment Flow**: Search client → Select service → Book appointment → Confirm
3. **Multi-Tenant**: Ensure salon A cannot see salon B's data
4. **Real-Time**: Appointment created on tablet A appears on tablet B
5. **Offline**: Queue transactions when offline, sync when online
6. **Japanese**: All customer-facing text uses proper terminology

### Test Framework Setup
```javascript
// jest.config.js
module.exports = {
  preset: 'jest-expo',
  collectCoverage: true,
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    }
  }
};
```

---

## 🚀 Production Deployment Checklist

### Pre-Launch Requirements
- [ ] All 6 sprints completed and tested
- [ ] 90%+ test coverage achieved
- [ ] Security audit passed
- [ ] Performance benchmarks met
- [ ] Japanese cultural review completed
- [ ] App Store guidelines compliance verified

### Environment Configuration
```bash
# Production environment variables
EXPO_PUBLIC_SUPABASE_URL=https://production-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=production-anon-key
EXPO_PUBLIC_APP_ENV=production

# Monitoring and analytics
EXPO_PUBLIC_SENTRY_DSN=https://...
EXPO_PUBLIC_ANALYTICS_KEY=...
```

### Post-Launch Monitoring
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- User analytics (Mixpanel)
- Database performance (Supabase Dashboard)
- Real-time sync health checks

---

## 📚 Key Resources & Documentation

### Database Schema
- Primary schema: `/Users/jonathansoh/Desktop/SalonX/00002_complete_schema.sql`
- Type definitions: `/Users/jonathansoh/Desktop/SalonX/database.types.ts`

### Design Standards
- UI Library: React Native Paper (Material Design 3)
- Japanese fonts: System fonts with proper rendering
- Spacing: 8px grid system (4, 8, 16, 24, 32px)
- Colors: Material Design palette with Japanese cultural sensitivity

### Dependencies Reference
```json
{
  "react-native": "0.74.x",
  "expo": "~51.0.x",
  "react-native-paper": "^5.12.x",
  "@supabase/supabase-js": "^2.45.x",
  "zustand": "^4.5.x",
  "@react-navigation/native": "^6.1.x",
  "@react-navigation/drawer": "^6.7.x"
}
```

### Common Patterns
- All database queries must include `salon_id` filtering
- Use `useQuery` for data fetching with proper error handling
- Format all currency as `¥X,XXX (税込)`
- Use `お客様` for all customer references
- Implement loading states for all async operations

---

**Total Timeline: 9 weeks**  
**Expected Outcome: Production-ready SalonX Tablet POS with 90%+ test coverage**  
**Success Metrics: Handles 1000+ daily transactions across multiple salons**

This guide provides the strategic roadmap. Use Claude Code for tactical implementation of each sprint's detailed tasks.