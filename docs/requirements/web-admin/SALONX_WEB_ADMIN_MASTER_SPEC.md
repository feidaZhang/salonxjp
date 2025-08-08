# SalonX Web Admin Master Specification
## Version 1.0 - January 2025

---

## Executive Summary

### Product Vision
**"Command Center for Salon Excellence" (サロン経営の司令塔)**

SalonX Web Admin is the centralized management portal designed exclusively for Japanese salon owners. It serves as the single source of truth for business configuration, providing comprehensive analytics, staff management, and operational control. The system seamlessly integrates with the SalonX Tablet POS, creating a unified ecosystem for salon management.

### Target Users
- **Primary**: Salon Owners (オーナー) - Exclusive access
- **Secondary**: Future multi-location franchise owners
- **Geography**: Japan (primary), Asia-Pacific (expansion)

### Platform Strategy
- **Technology**: Next.js 14 App Router + TypeScript
- **UI Framework**: Shadcn UI with Tailwind CSS
- **Backend**: Supabase (shared with Tablet POS)
- **Deployment**: Render (Web hosting)
- **Real-time**: WebSocket for live synchronization

### Success Metrics
- 100% configuration accuracy across all tablets
- < 2 second page load times
- 99.9% uptime during business hours
- 30% reduction in administrative time
- 100% APPI compliance for data handling

---

## Product Positioning

### Market Problem
Japanese salon owners currently manage their businesses through:
- Multiple disconnected systems (POS, scheduling, inventory)
- Paper-based customer records (カルテ)
- Manual financial calculations and reporting
- Limited visibility into real-time performance
- No centralized configuration management

### Our Solution
SalonX Web Admin provides:
- **Unified Control Center**: Single dashboard for all salon operations
- **Real-time Synchronization**: Instant updates across all devices
- **Japanese-First Design**: Built for Japanese business practices
- **Comprehensive Analytics**: Data-driven decision making
- **Zero Training Required**: Intuitive interface matching Japanese workflows

### Unique Value Proposition
Unlike generic salon management systems, SalonX Web Admin:
1. **Owner-Focused**: Designed exclusively for business owners
2. **Source of Truth**: All configuration flows from Web Admin to tablets
3. **Japanese Compliance**: Built-in APPI compliance and Japanese tax handling
4. **Real-time Intelligence**: Live metrics and instant alerts
5. **Seamless Integration**: Perfect sync with Tablet POS

---

## Core Feature Set

### MVP Features (Priority 1)

#### 1. Dashboard & Analytics
**Purpose**: Provide comprehensive business intelligence

**Key Components**:
- **Real-time Metrics Dashboard**
  - Salon-wide performance metrics (superset of tablet dashboard)
  - Revenue, bookings, new customers, average spend
  - Staff utilization and capacity
  - Period comparisons (day/week/month/year)

- **Advanced Analytics**
  - Sales trends and forecasting
  - Customer retention analysis
  - Service popularity rankings
  - Staff performance metrics
  - Peak hour analysis
  - Revenue breakdown by category

#### 2. Staff Management
**Purpose**: Centralized team administration

**Key Features**:
- Staff profile management
- Onboarding workflow for new staff
- Schedule management with templates
- Shift patterns and recurring schedules
- Performance tracking and KPIs
- Commission calculations
- Role assignment (sync with tablet permissions)

#### 3. Service & Product Catalog
**Purpose**: Centralized menu management (Web Admin only)

**Key Features**:
- Service categories and items
- Pricing management with tax settings
- Duration and resource requirements
- Product inventory setup
- Description and notes
- Active/inactive status
- Display order configuration

#### 4. CRM & Customer Management
**Purpose**: Comprehensive customer insights

**Key Features**:
- Customer profiles with full history
- Photo galleries (before/after) - viewable/editable
- Service history and preferences
- Notes system with audit trail
- Spending patterns and lifetime value
- Category and tag management
- APPI-compliant data handling

#### 5. Calendar & Appointments
**Purpose**: Appointment oversight and management

**Key Features**:
- Multi-staff calendar view
- Appointment creation and editing
- Online booking management
- Availability configuration
- Booking rules and policies
- Conflict detection and resolution
- Real-time sync with tablets

#### 6. System Configuration
**Purpose**: Business setup and preferences

**Key Features**:
- Business profile and information
- Operating hours and holidays
- Tax configuration (10% consumption tax)
- Booking policies and rules
- Notification templates
- Receipt customization
- System preferences

#### 7. Inventory Management
**Purpose**: Stock tracking and control

**Key Features**:
- Real-time stock levels
- Automatic deduction from POS sales
- Movement history and tracking
- Stock adjustment tools
- Low stock alerts
- Category organization

#### 8. Data Import & Migration (MVP Feature)
**Purpose**: Streamline salon onboarding with bulk data import

**Key Features**:
- CSV/Excel template downloads with Japanese headers
- Bulk import capabilities:
  - Customers (お客様) with full profile data
  - Staff members with roles and commission rates
  - Service catalog with pricing and duration
  - Product inventory with stock levels
- Real-time validation with Japanese error messages
- Progress tracking for large file imports
- Import history and audit logs
- Rollback capability on critical errors
- UTF-8 encoding support for Japanese text
- Duplicate detection and merge options

#### 9. Promotions & Campaign Management
**Purpose**: Centralized discount and promotion control

**Key Features**:
- Campaign creation and scheduling
- Discount rules (percentage/fixed amount)
- Auto-apply rules for tablet POS
- Campaign performance tracking
- ROI analysis in analytics
- Customer segment targeting

#### 10. Reporting System
**Purpose**: Comprehensive business reporting

**Critical Reports**:
- Daily/Monthly/Yearly sales reports
- Staff commission calculations
- Tax reports for Japanese filing
- Customer lifetime value analysis
- Inventory movement reports
- Service performance reports
- Financial statements (P&L, Cash Flow)
- Custom report builder

#### 11. System Health Monitoring
**Purpose**: Proactive system management

**Key Features**:
- Tablet connection status dashboard
- Real-time sync health monitoring
- Critical issue alerts
- Performance metrics
- Error logs and diagnostics
- Network status
- Data usage tracking

### Post-MVP Features (Priority 2)

#### Phase 2 Enhancements (Q2 2025)
- Email/SMS integration (SendGrid)
- LINE messaging integration
- Advanced financial forecasting
- Multi-location support
- Franchise management tools
- API access for third-party integrations

#### Phase 3 Enhancements (Q3 2025)
- AI-powered insights and recommendations
- Predictive analytics
- Automated marketing campaigns
- Integration with Kanzashi (reservation system)
- Integration with accounting software (Freee)
- Customer loyalty program management

---

## User Access Model

### Owner-Only Access
**Rationale**: Simplified permission model for MVP

**Owner Capabilities**:
- Full system access and control
- All configuration and settings
- Complete analytics and reports
- Financial data and calculations
- Staff management and scheduling
- Customer data with audit trails
- System health monitoring
- Data backup and export

**Security Measures**:
- Two-factor authentication required
- Session timeout after 30 minutes inactivity
- IP whitelist option
- Audit trail for all actions
- Encrypted data transmission

---

## Integration Architecture

### Tablet POS Integration
**Bidirectional Sync**:
- Appointments (create/edit on both)
- Staff schedules (edit on both)
- Customer notes and photos
- Transaction data (read-only from tablet)

**Web Admin → Tablet (One-way)**:
- Service and product catalog
- System configuration
- Business settings
- Promotion campaigns
- Booking policies

**Tablet → Web Admin (One-way)**:
- Transaction records
- Inventory deductions
- Customer interactions
- Performance metrics

### Real-time Synchronization
- WebSocket connections for instant updates
- Event-driven architecture
- Conflict resolution (last-write-wins)
- Offline queue for resilience
- Sync status indicators

---

## Technical Requirements

### Performance Targets
- **Page Load**: < 2 seconds initial, < 500ms subsequent
- **API Response**: < 200ms for queries
- **Real-time Sync**: < 1 second propagation
- **Report Generation**: < 5 seconds for monthly reports
- **Uptime**: 99.9% availability

### Browser Support
- Chrome 90+ (primary)
- Safari 14+ (Mac users)
- Edge 90+ (Windows users)
- Firefox 88+ (secondary)

### Responsive Design
- **Primary**: Desktop (1920x1080)
- **Secondary**: Laptop (1366x768)
- **Mobile**: Responsive for owner's phone (quick checks)

### Security & Compliance
- **APPI Compliance**: Japanese privacy law
- **SSL/TLS**: Encrypted connections
- **Data Residency**: Tokyo region servers
- **Backup**: Daily automated backups
- **Audit Trail**: All data modifications logged

---

## Japanese Market Requirements

### Language Support
- **Primary**: Japanese interface
- **Secondary**: English toggle for international owners
- **Terminology**: Industry-standard Japanese terms
- **Date/Time**: Japanese format (2025年1月27日)
- **Currency**: JPY with proper formatting (¥1,234,567)

### Business Process Alignment
- Japanese fiscal year (April to March)
- Consumption tax handling (10% standard)
- Japanese receipt format requirements
- Staff scheduling patterns (shift-based)
- Customer privacy expectations (APPI)

### Cultural Considerations
- Respectful customer references (お客様)
- Appropriate staff honorifics (さん)
- Seasonal business patterns
- Gift certificate handling
- Point card systems

---

## Data Management

### Backup & Recovery
- **Automated Backups**: Daily at 2 AM JST
- **Manual Backup**: On-demand trigger
- **Retention**: 30 days rolling backup
- **Export Formats**: CSV, JSON, PDF
- **Recovery Time**: < 1 hour RTO

### Data Ownership
- **Customer Data**: Salon owns all customer data
- **Configuration**: Exportable at any time
- **Portability**: APPI-compliant data export
- **Deletion**: Right to be forgotten support

### Audit Trail
- User actions logged with timestamp
- Data modifications tracked
- Login/logout events recorded
- Report generation logged
- Export activities tracked
- Retention: 7 years (Japanese tax law)

---

## Success Criteria

### Business Metrics
- **Adoption**: 100% of salon owners using weekly
- **Time Savings**: 2+ hours per week on admin tasks
- **Error Reduction**: 90% fewer configuration mistakes
- **Decision Speed**: 50% faster business decisions
- **Revenue Impact**: 15% increase through better insights

### Technical Metrics
- **Performance**: All pages load < 2 seconds
- **Reliability**: 99.9% uptime achieved
- **Sync Success**: 99.5% first-attempt sync
- **User Satisfaction**: NPS score > 50
- **Support Tickets**: < 5% of users per month

### Compliance Metrics
- **APPI Compliance**: 100% adherent
- **Data Security**: Zero breaches
- **Audit Trail**: 100% coverage
- **Backup Success**: 100% daily completion

---

## Risk Management

### Technical Risks
- **Mitigation**: Comprehensive testing, staging environment
- **Performance**: CDN and caching strategies
- **Scalability**: Horizontal scaling ready
- **Security**: Regular security audits

### Business Risks
- **User Adoption**: Intuitive UI, comprehensive onboarding
- **Competition**: Unique Japanese features
- **Market Changes**: Flexible architecture

### Compliance Risks
- **APPI**: Regular compliance audits
- **Tax Changes**: Configurable tax system
- **Data Sovereignty**: Local data storage

---

## Implementation Timeline

### Phase 1: Foundation (Weeks 1-2)
- Project setup and infrastructure
- Authentication system (owner-only)
- Basic navigation and layout
- Dashboard framework

### Phase 2: Core Features (Weeks 3-4)
- Service & product catalog
- Staff management
- System configuration
- Real-time sync setup

### Phase 3: Operations (Weeks 5-6)
- CRM & customer management
- Calendar & appointments
- Inventory management
- Analytics implementation

### Phase 4: Intelligence (Weeks 7-8)
- Reporting system
- Promotions & campaigns
- System health monitoring
- Testing and optimization

---

## Future Vision

### Year 1 Goals
- 500+ salons using the platform
- Multi-location support launched
- LINE integration completed
- AI insights in beta

### Year 2 Goals
- 2000+ salons on platform
- International expansion (SEA)
- Full automation suite
- Marketplace for services

### Long-term Vision
- Industry-leading platform for Japanese salons
- Ecosystem of integrated services
- AI-powered business optimization
- Global expansion with localization

---

## Appendices

### A. Glossary of Terms
- **お客様 (Okyakusama)**: Honored customer
- **カルテ (Karute)**: Customer record card
- **スタッフ (Staff)**: Salon employees
- **予約 (Yoyaku)**: Appointment/booking
- **在庫 (Zaiko)**: Inventory
- **売上 (Uriage)**: Sales/revenue

### B. Competitive Analysis
- Current solutions lack Japanese focus
- No unified admin + POS systems
- Opportunity for market leadership

### C. Reference Documents
- Original BeautyHub requirements
- SalonX Tablet POS specifications
- BSM test scenarios
- Japanese compliance guide