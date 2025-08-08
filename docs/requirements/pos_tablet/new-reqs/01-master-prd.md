# SalonX Master Product Requirements Document
## Version 1.0 - January 2025

---

## Executive Summary

### Product Vision
**"Omotenashi meets Technology" (おもてなし × テクノロジー)**

SalonX is a comprehensive tablet-based POS system designed specifically for Japanese beauty salons. We believe that the essence of Japanese beauty salons - the meticulous attention to detail, personalized service, and pursuit of perfection - should be enhanced, not replaced, by technology.

### Target Market
- **Primary**: Small to medium Japanese beauty salons (2-20 staff)
- **Secondary**: Individual stylists and beauty professionals
- **Geography**: Japan (initial), Asia-Pacific (expansion)

### Platform Strategy
- **Primary**: iPad (9th gen and newer)
- **Secondary**: Android tablets (8" and larger)
- **Technology**: Flutter for cross-platform development
- **Backend**: Supabase for real-time data and authentication

### Success Metrics
- 90% reduction in appointment double-bookings
- 50% faster checkout process
- 30% improvement in client retention
- 100% Japanese cultural compliance
- 99.9% uptime during business hours

---

## Product Scope & Roadmap

### MVP Features (v1.0 - 8 Weeks)

#### 1. Dashboard
- 4 key metric cards showing daily performance
- Upcoming appointments list with status indicators
- Staff capacity visualization
- Quick action buttons for common tasks

#### 2. Timeline Calendar
- Staff-row based timeline view
- 30-minute time slots
- Color-coded appointments by service type
- Drag-and-drop rescheduling
- Real-time multi-device sync

#### 3. Customer Relationship Management (CRM)
- Multiple view modes (List, Grid, Table, Kanban)
- Customer Karute (Digital Cards) with tabs:
  - Overview with stats and preferences
  - Photos (before/after)
  - Service History
  - Notes
  - Current Session
- Search and filtering capabilities
- Category management

#### 4. Point of Sale (POS)
- Client and staff selection
- Service and product catalog
- Cash payment processing (MVP)
- Receipt printing via Star mPOP
- Transaction history
- Suspend/resume capability

#### 5. Staff Management
- Grid view with performance metrics
- Role-based access control
- Schedule management
- Contact information
- Performance tracking

#### 6. Navigation & UI
- Collapsible sidebar (expanded/minimized modes)
- User context display
- Japanese-first interface
- Responsive tablet layout

#### 7. Core Infrastructure
- Offline-first architecture
- Real-time synchronization
- Multi-tenant data isolation
- Japanese compliance

### Post-MVP Features (v1.1 - Q2 2025)

#### Payment Integration
- Adyen integration for:
  - Credit/Debit cards
  - IC Cards (Suica, PASMO)
  - QR payments (PayPay, LINE Pay)
- Split payment support
- Refund processing

#### Advanced Features
- Email/SMS notifications
- Advanced reporting and analytics
- Inventory management with reorder points
- Customer loyalty programs
- Automated appointment reminders

### Future Roadmap (v2.0+ - Q3 2025)

#### Integration & Intelligence
- LINE integration for customer communication
- AI-powered service recommendations
- Predictive scheduling
- Advanced inventory with supplier management
- Multi-location support
- Franchise management tools

---

## User Roles & Permissions

### Owner (オーナー)
**Full System Access**
- All features and settings
- Financial reports and analytics
- Staff management and payroll
- System configuration
- Data export/import (CSV/Excel via Web Admin)
- Multi-location overview

### Manager (マネージャー)
**Team Management Access**
- Team scheduling and management
- Performance reports for team
- Customer management
- Inventory management
- Cannot access: Financial settings, owner reports

### Stylist (スタイリスト)
**Individual Access**
- Own schedule and appointments
- Own client list and notes
- Service completion
- Product sales
- Cannot access: Reports, other staff data, settings

---

## Core Features Detailed

### Dashboard Specifications
**Purpose**: Provide at-a-glance view of salon performance

**Metrics Cards**:
1. **Today's Sales (本日の売上)**
   - Real-time total with tax
   - Percentage change from yesterday
   - Click-through to detailed breakdown

2. **Today's Bookings (本日の予約)**
   - Count of confirmed appointments
   - New vs returning clients
   - Click-through to calendar

3. **New Clients (新規顧客)**
   - Count for current day
   - Trend indicator
   - Click-through to CRM

4. **Average Spend (平均単価)**
   - Per-transaction average
   - 7-day rolling average comparison
   - Click-through to analytics

### Calendar Specifications
**Purpose**: Manage appointments with visual timeline

**Key Features**:
- **Timeline View**: 09:00-21:00 default range
- **Staff Rows**: One row per staff member
- **Appointment Blocks**: 
  - Blue: Cut (カット)
  - Pink: Color (カラー)
  - Green: Treatment (トリートメント)
  - Purple: Perm (パーマ)
- **Interactions**:
  - Click empty slot: Create appointment
  - Click appointment: View/edit details
  - Drag appointment: Reschedule
  - Long press: Context menu

### CRM Specifications
**Purpose**: Comprehensive customer management

**Customer Karute Features**:
- **Digital Card System**: Replace paper cards
- **Photo Management**: Before/after galleries
- **Preference Tracking**: Hair type, allergies, preferences
- **Service History**: Complete treatment record
- **Notes System**: Staff observations with attribution
- **Statistics**: Visit frequency, spending patterns

### POS Specifications
**Purpose**: Streamline checkout process with flexible discount management

**Transaction Flow**:
1. Select or search customer
2. Select servicing staff member
3. Add services and products
4. Apply per-item discounts (percentage or fixed amount)
5. Review itemized breakdown with discounts
6. Process payment (Cash for MVP)
7. Print receipt with discount details
8. Update inventory automatically

**Discount Features (MVP)**:
- **Per-Item Discounts**: Apply different discounts to each service/product
- **Discount Types**: Percentage (10%, 20%, 30%) or fixed amount (¥500, ¥1000)
- **Entry Methods**: Preset buttons + custom number pad entry
- **Maximum Cap**: Discounts limited to 100% (free service)
- **Edit/Void**: Modify discounts before finalizing, void entire transaction
- **Display Format**: Detailed breakdown showing original price, discount, and final amount
- **Reporting**: Track discount usage by staff, type, and time period

---

## Technical Requirements

### Performance Targets
- **App Launch**: < 2 seconds cold start
- **Screen Transition**: < 200ms
- **Search Results**: < 500ms
- **Data Sync**: < 1 second for updates
- **Offline Mode**: Full functionality for core features

### Security & Compliance
- **APPI Compliance**: Japanese privacy law
- **PCI DSS**: For payment processing (v1.1)
- **Data Encryption**: At rest and in transit
- **Role-Based Access**: Enforced at database level
- **Audit Logging**: All transactions tracked

### Device Requirements
- **iPad**: iOS 12.0+ (9th gen minimum)
- **Android**: API 21+ (3GB RAM minimum)
- **Storage**: 500MB app + 1GB data
- **Network**: 4G/WiFi for sync

### Hardware Integration
- **Printer**: Star Micronics mPOP
- **Scanner**: Device camera for barcodes
- **Cash Drawer**: Via mPOP
- **Payment Terminal**: Adyen (v1.1)

---

## Japanese Cultural Requirements

### Language & Terminology
- **Customer Reference**: Always お客様 in UI
- **Staff Honorifics**: Appropriate usage of さん/様
- **Date Format**: 2025年1月27日（月）
- **Time Format**: 24-hour (14:30)
- **Currency**: ¥ with thousand separators

### Business Process Alignment
- **Appointment Buffer**: 10-minute cleanup time
- **Service Combinations**: Common packages
- **Payment Methods**: Cash-first approach
- **Receipt Format**: Detailed Japanese format
- **Privacy**: Strict customer data protection

---

## Success Criteria

### Adoption Metrics
- **Target**: 200 salons in Year 1
- **Retention**: 90% after 3 months
- **Daily Active**: 85% of licensed users
- **NPS Score**: 50+

### Business Impact
- **Revenue Increase**: 15% average per salon
- **Time Savings**: 2 hours/day on admin
- **Error Reduction**: 90% fewer booking conflicts
- **Customer Satisfaction**: 20% improvement

### Technical Metrics
- **Uptime**: 99.9% during business hours
- **Sync Success**: 99.5% first attempt
- **Crash Rate**: < 0.1%
- **Support Tickets**: < 5% of users/month

---

## Risk Mitigation

### Technical Risks
- **Offline Scenarios**: Full local functionality
- **Data Loss**: Multiple backup strategies
- **Sync Conflicts**: Last-write-wins with audit
- **Performance**: Continuous monitoring

### Business Risks
- **Adoption Resistance**: Extensive training program
- **Competition**: Unique Japanese features
- **Pricing Sensitivity**: Flexible pricing tiers
- **Support Scaling**: Self-service resources

### Compliance Risks
- **Data Privacy**: APPI compliance audit
- **Payment Security**: PCI DSS certification
- **Tax Regulations**: Automatic updates
- **Export Controls**: Data portability

---

## Implementation Timeline

### Phase 1: Foundation (Weeks 1-2)
- Project setup and architecture
- Database schema and RLS
- Authentication system
- Basic navigation

### Phase 2: Core Features (Weeks 3-4)
- Dashboard implementation
- Calendar with real-time sync
- Basic CRM structure

### Phase 3: Business Logic (Weeks 5-6)
- POS implementation
- Customer Karute system
- Staff management

### Phase 4: Polish & Launch (Weeks 7-8)
- Japanese compliance audit
- Performance optimization
- Beta testing program
- Production deployment

---

## Appendices

### A. Glossary of Terms
- **Karute (カルテ)**: Customer record card
- **Okyakusama (お客様)**: Honored customer
- **Omotenashi (おもてなし)**: Japanese hospitality
- **RLS**: Row Level Security
- **mPOP**: Mobile Point of Purchase device

### B. Competitive Analysis
- Current solutions lack Japanese cultural understanding
- Most are Western products with translation
- Opportunity for native Japanese solution

### C. User Personas
1. **Tanaka-san (Owner)**: Needs business insights
2. **Sato-san (Manager)**: Needs team coordination
3. **Yamada-san (Stylist)**: Needs efficiency tools

### D. Reference Documents
- Old BeautyHub requirements (7 epics)
- UI mockups and wireframes
- Technical architecture blueprint
- Japanese compliance guide