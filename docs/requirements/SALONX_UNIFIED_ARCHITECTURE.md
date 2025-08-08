# SalonX Unified System Architecture
## Complete Multi-Application Architecture Blueprint
### Version 1.0 - January 2025

---

## 📋 Document Metadata

```yaml
document:
  type: "Unified System Architecture"
  version: "1.0.0"
  status: "COMPLETE"
  created_date: "2025-01-28"
  last_modified: "2025-01-28"
  architects:
    - "SalonX CTO"
  scope:
    - "POS Tablet App (Flutter)"
    - "Web Admin Portal (Next.js)"
    - "Staff App (PWA)"
  references:
    - "salonx-tab.md"
    - "salonx-supabase-guide.md"
    - "staff-app-mvp-scope.md"
```

---

## 🎯 Executive Summary

SalonX is a comprehensive salon management ecosystem designed specifically for Japanese beauty salons. The system consists of three interconnected applications sharing a single Supabase backend with perfect multi-tenant isolation:

1. **POS Tablet App**: Flutter-based point-of-sale system for daily operations
2. **Web Admin Portal**: Next.js management dashboard for salon owners
3. **Staff App**: Progressive Web App for staff performance tracking and engagement

### Key Architectural Decisions
- **Supabase-First**: Leverage Backend-as-a-Service for rapid development
- **Real-time Sync**: Instant updates across all applications
- **Multi-tenant Isolation**: Row Level Security (RLS) ensures data segregation
- **Offline-First**: Tablet app works without internet connectivity
- **Japanese-First**: Built for Japanese business practices and cultural requirements

---

## 🏗️ High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Applications"
        subgraph "Tablet POS"
            FLUTTER[Flutter App]
            DRIFT[Drift SQLite]
            RIVERPOD[Riverpod State]
        end
        
        subgraph "Web Admin"
            NEXTJS[Next.js 14]
            SHADCN[Shadcn UI]
            REACT_QUERY[React Query]
        end
        
        subgraph "Staff App"
            PWA[Next.js PWA]
            MOBILE_UI[Mobile-First UI]
            SERVICE_WORKER[Service Worker]
        end
    end
    
    subgraph "Supabase Cloud"
        subgraph "Core Services"
            AUTH[Supabase Auth]
            DB[(PostgreSQL + RLS)]
            REALTIME[Realtime Server]
            STORAGE[Object Storage]
            EDGE[Edge Functions]
        end
        
        subgraph "Security Layer"
            RLS[Row Level Security]
            JWT[JWT Tokens]
            POLICIES[Access Policies]
        end
    end
    
    subgraph "External Services"
        RENDER[Render Hosting]
        APP_STORE[App Store]
        STRIPE[Stripe Billing]
        ADYEN[Adyen Payments]
        STAR[Star mPOP]
    end
    
    FLUTTER --> AUTH
    FLUTTER --> DB
    FLUTTER --> REALTIME
    FLUTTER --> STORAGE
    FLUTTER --> DRIFT
    
    NEXTJS --> AUTH
    NEXTJS --> DB
    NEXTJS --> REALTIME
    NEXTJS --> EDGE
    NEXTJS --> RENDER
    
    PWA --> AUTH
    PWA --> DB
    PWA --> REALTIME
    PWA --> SERVICE_WORKER
    
    DB --> RLS
    AUTH --> JWT
    RLS --> POLICIES
    
    FLUTTER --> APP_STORE
    FLUTTER --> STAR
    NEXTJS --> STRIPE
    FLUTTER --> ADYEN
```

---

## 🔄 Data Flow Architecture

```mermaid
graph LR
    subgraph "Configuration Flow"
        ADMIN[Web Admin] -->|Creates/Updates| CONFIG[System Config]
        CONFIG -->|Real-time Push| TABLET[Tablet POS]
        CONFIG -->|Real-time Push| STAFF[Staff App]
    end
    
    subgraph "Transaction Flow"
        TABLET -->|Creates| TRANS[Transactions]
        TRANS -->|Updates| INVENTORY[Inventory]
        TRANS -->|Updates| METRICS[Metrics]
        METRICS -->|Displays| ADMIN
        METRICS -->|Displays| STAFF
    end
    
    subgraph "Customer Flow"
        TABLET -->|Creates/Updates| CUSTOMERS[Customers]
        ADMIN -->|Views/Edits| CUSTOMERS
        STAFF -->|View Only| CUSTOMERS
        CUSTOMERS -->|Triggers| NOTIFICATIONS[Notifications]
    end
    
    subgraph "Real-time Sync"
        REALTIME_SERVER[Realtime Server] -->|WebSocket| TABLET
        REALTIME_SERVER -->|WebSocket| ADMIN
        REALTIME_SERVER -->|WebSocket| STAFF
    end
```

---

## 📱 Application Architecture Details

### 1. POS Tablet App (Flutter)

#### Technology Stack
```yaml
framework: Flutter 3.16+
state_management: Riverpod 2.4+
navigation: GoRouter 13.0+
local_database: Drift 2.14+
networking: Dio 5.4+
ui_design: Material + Fluent UI hybrid
offline_sync: Custom queue with Drift
```

#### Architecture Pattern
```mermaid
graph TD
    subgraph "Presentation Layer"
        SCREENS[Screens]
        WIDGETS[Widgets]
        PROVIDERS[Riverpod Providers]
    end
    
    subgraph "Domain Layer"
        USE_CASES[Use Cases]
        ENTITIES[Business Entities]
        REPOS_INTERFACE[Repository Interfaces]
    end
    
    subgraph "Data Layer"
        REPOS_IMPL[Repository Implementations]
        SUPABASE_CLIENT[Supabase Client]
        DRIFT_DB[Drift Database]
        SYNC_QUEUE[Offline Sync Queue]
    end
    
    SCREENS --> PROVIDERS
    PROVIDERS --> USE_CASES
    USE_CASES --> REPOS_INTERFACE
    REPOS_INTERFACE --> REPOS_IMPL
    REPOS_IMPL --> SUPABASE_CLIENT
    REPOS_IMPL --> DRIFT_DB
    DRIFT_DB --> SYNC_QUEUE
```

#### Key Features
- **Dashboard**: Real-time metrics, appointments, quick actions
- **Calendar**: Staff-based timeline view with drag-and-drop
- **CRM**: Digital Karute with photos, history, notes
- **POS**: Cash transactions, receipt printing, inventory deduction
- **Staff Management**: Schedules, performance, permissions
- **Offline Mode**: Full functionality without internet

---

### 2. Web Admin Portal (Next.js)

#### Technology Stack
```yaml
framework: Next.js 14.1.0
router: App Router
language: TypeScript 5.3
ui: Shadcn UI + Radix UI
styling: Tailwind CSS 3.4
state: React Query 5.0 + Zustand
charts: Recharts 2.10
forms: React Hook Form 7.48
validation: Zod 3.22
```

#### Architecture Pattern
```mermaid
graph TD
    subgraph "Frontend (Next.js App Router)"
        PAGES[App Routes]
        COMPONENTS[React Components]
        HOOKS[Custom Hooks]
        CACHE[React Query Cache]
    end
    
    subgraph "API Layer"
        API_ROUTES[API Routes]
        MIDDLEWARE[Middleware]
        AUTH_GUARD[Auth Guards]
    end
    
    subgraph "Data Layer"
        SUPABASE[Supabase Client]
        REDIS[Redis Cache]
        WEBSOCKET[WebSocket Manager]
    end
    
    PAGES --> COMPONENTS
    COMPONENTS --> HOOKS
    HOOKS --> CACHE
    CACHE --> API_ROUTES
    API_ROUTES --> MIDDLEWARE
    MIDDLEWARE --> AUTH_GUARD
    AUTH_GUARD --> SUPABASE
    API_ROUTES --> REDIS
    SUPABASE --> WEBSOCKET
```

#### Key Features
- **Owner-Only Access**: Simplified RLS for single role
- **Advanced Analytics**: Comprehensive business intelligence
- **Configuration Master**: All settings flow from Web Admin
- **Staff Management**: Complete team administration
- **Financial Reports**: Revenue, commissions, taxes
- **Real-time Monitoring**: Live tablet status and sync health

---

### 3. Staff App (PWA)

#### Technology Stack
```yaml
framework: Next.js 14 (PWA)
ui: Tailwind CSS + Custom Mobile Components
state: React Query + Context API
offline: Service Worker + IndexedDB
auth: Supabase Auth (shared JWT)
```

#### Architecture Pattern
```mermaid
graph TD
    subgraph "PWA Layer"
        SERVICE_WORKER[Service Worker]
        MANIFEST[Web App Manifest]
        INDEXEDDB[IndexedDB Cache]
    end
    
    subgraph "Application Layer"
        MOBILE_VIEWS[Mobile Views]
        MOBILE_COMPONENTS[Touch Components]
        MOBILE_HOOKS[Mobile Hooks]
    end
    
    subgraph "Data Layer"
        API_CLIENT[API Client]
        CACHE_MANAGER[Cache Manager]
        SYNC_ENGINE[Sync Engine]
    end
    
    SERVICE_WORKER --> INDEXEDDB
    MOBILE_VIEWS --> MOBILE_COMPONENTS
    MOBILE_COMPONENTS --> MOBILE_HOOKS
    MOBILE_HOOKS --> API_CLIENT
    API_CLIENT --> CACHE_MANAGER
    CACHE_MANAGER --> SYNC_ENGINE
    SYNC_ENGINE --> SERVICE_WORKER
```

#### Key Features
- **Commission Transparency**: Real-time earnings tracking
- **Client Management**: View assigned clients with Karute
- **Performance Dashboard**: Sales metrics and goals
- **Training Log**: Hour tracking by category
- **5-Star Reviews**: Customer feedback system
- **Digital Agreements**: Onboarding with e-signatures

---

## 🔐 Security & Multi-Tenant Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Supabase Auth
    participant JWT
    participant Database
    
    User->>App: Login Credentials
    App->>Supabase Auth: Authenticate
    Supabase Auth->>JWT: Generate Token with salon_id
    JWT->>App: Return JWT Token
    App->>Database: Query with JWT
    Database->>Database: Apply RLS with salon_id
    Database->>App: Return filtered data
    App->>User: Display salon-specific data
```

### Row Level Security (RLS) Strategy

```sql
-- Every table includes salon_id for isolation
CREATE TABLE appointments (
    id UUID PRIMARY KEY,
    salon_id UUID NOT NULL,
    -- other fields
);

-- RLS Policy automatically filters by salon
CREATE POLICY "Salon isolation" ON appointments
    FOR ALL USING (
        salon_id = (auth.jwt() ->> 'salon_id')::uuid
    );

-- Different access levels per application
CREATE POLICY "Owner full access" ON appointments
    FOR ALL USING (
        auth.jwt() ->> 'role' = 'owner'
    );

CREATE POLICY "Staff read own data" ON appointments
    FOR SELECT USING (
        staff_id = auth.uid()
    );
```

### Security Layers
1. **JWT Authentication**: Tokens include salon_id and role
2. **Row Level Security**: Automatic data filtering at database level
3. **Application Guards**: Additional validation in app layer
4. **Audit Logging**: All actions tracked with user context
5. **Device Management**: Staff app limited to 3 devices
6. **Data Encryption**: At rest and in transit

---

## 🔄 Real-time Synchronization

### WebSocket Channels

```typescript
// Channel naming convention
const channels = {
    // Configuration updates (Web Admin → All)
    config: `config:${salonId}`,
    
    // Appointment changes (Bidirectional)
    appointments: `appointments:${salonId}`,
    
    // Customer updates (Bidirectional)
    customers: `customers:${salonId}`,
    
    // Inventory changes (Bidirectional)
    inventory: `inventory:${salonId}`,
    
    // Staff presence (All apps)
    presence: `presence:${salonId}`,
    
    // Metrics updates (Tablet → Admin/Staff)
    metrics: `metrics:${salonId}`
};
```

### Event Flow

```mermaid
sequenceDiagram
    participant Tablet
    participant Realtime Server
    participant Web Admin
    participant Staff App
    
    Tablet->>Realtime Server: Create Appointment
    Realtime Server->>Realtime Server: Broadcast Event
    Realtime Server->>Web Admin: Update Calendar
    Realtime Server->>Staff App: Update Schedule
    
    Web Admin->>Realtime Server: Update Service Price
    Realtime Server->>Realtime Server: Broadcast Event
    Realtime Server->>Tablet: Update Catalog
    Realtime Server->>Staff App: Update Service List
```

### Conflict Resolution
- **Strategy**: Last-write-wins with audit trail
- **Priority**: Owner changes > Manager changes > Staff changes
- **Offline Queue**: Changes stored locally and synced when online
- **Notification**: Users alerted when data updated by others

---

## 📊 Database Architecture Overview

### Core Business Tables
```mermaid
erDiagram
    SALONS ||--o{ USERS : has
    SALONS ||--o{ CLIENTS : has
    SALONS ||--o{ SERVICES : offers
    SALONS ||--o{ PRODUCTS : sells
    SALONS ||--o{ APPOINTMENTS : manages
    
    USERS ||--o{ APPOINTMENTS : handles
    CLIENTS ||--o{ APPOINTMENTS : books
    APPOINTMENTS ||--o{ TRANSACTIONS : generates
    TRANSACTIONS ||--o{ TRANSACTION_ITEMS : contains
    
    SERVICES ||--o{ TRANSACTION_ITEMS : included_in
    PRODUCTS ||--o{ TRANSACTION_ITEMS : included_in
    PRODUCTS ||--o{ INVENTORY : tracked_in
    
    CLIENTS ||--o{ CLIENT_PHOTOS : has
    CLIENTS ||--o{ CLIENT_NOTES : has
```

### Staff App Extensions
```mermaid
erDiagram
    USERS ||--o| STAFF_APP_ACCESS : has
    USERS ||--o{ STAFF_APP_SESSIONS : creates
    USERS ||--o{ COMMISSION_CALCULATIONS : earns
    USERS ||--o{ STAFF_REVIEWS : receives
    USERS ||--o{ STAFF_TRAINING_LOG : records
    USERS ||--o{ STAFF_NOTIFICATIONS : receives
    
    SALONS ||--o{ COMMISSION_RULES : defines
    COMMISSION_RULES ||--o{ COMMISSION_CALCULATIONS : applies_to
    
    STAFF_REVIEWS ||--o| STAFF_REVIEW_STATS : aggregates_to
    
    STAFF_APP_ACCESS ||--o{ STAFF_APP_AUDIT_LOG : tracks
```

---

## 🚀 Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        subgraph "Supabase Cloud"
            PROD_DB[(Production DB)]
            PROD_AUTH[Production Auth]
            PROD_STORAGE[Production Storage]
        end
        
        subgraph "Application Hosting"
            RENDER_ADMIN[Render - Web Admin]
            RENDER_STAFF[Render - Staff App]
            APP_STORE_PROD[App Store - Tablet]
        end
        
        subgraph "External Services"
            STRIPE_PROD[Stripe Production]
            ADYEN_PROD[Adyen Production]
        end
    end
    
    subgraph "Staging Environment"
        STAGING_DB[(Staging DB)]
        STAGING_APPS[Staging Apps]
    end
    
    subgraph "Development"
        LOCAL_DB[(Local Supabase)]
        LOCAL_APPS[Local Apps]
    end
    
    LOCAL_APPS --> LOCAL_DB
    STAGING_APPS --> STAGING_DB
    RENDER_ADMIN --> PROD_DB
    RENDER_STAFF --> PROD_DB
    APP_STORE_PROD --> PROD_DB
```

### Deployment Strategy
- **Web Admin**: Continuous deployment to Render on main branch
- **Staff App**: Staged rollout via Render with A/B testing
- **Tablet App**: App Store release with TestFlight beta
- **Database**: Supabase managed with migration scripts
- **Monitoring**: Sentry for errors, Vercel Analytics for usage

---

## 🎌 Japanese Business Requirements

### Cultural Compliance
```typescript
const JAPANESE_REQUIREMENTS = {
    // Customer terminology (CRITICAL)
    customer_reference: 'お客様', // Never use 顧客, client, user
    
    // Date/time formatting
    date_format: 'YYYY年MM月DD日（曜日）',
    time_format: 'HH:mm', // 24-hour format
    
    // Currency
    currency_format: '¥#,###',
    tax_calculation: 'consumption_tax_10%',
    
    // Name order
    name_format: '{family_name} {given_name} 様',
    
    // Business practices
    receipt_required: true,
    cash_primary_payment: true,
    detailed_service_records: true
};
```

### Compliance Matrix

| Requirement | POS Tablet | Web Admin | Staff App |
|------------|------------|-----------|-----------|
| お客様 terminology | ✅ Required | ✅ Required | ✅ Required |
| Japanese date format | ✅ Required | ✅ Required | ✅ Required |
| Name order (Family first) | ✅ Required | ✅ Required | ✅ Required |
| 10% consumption tax | ✅ Auto-calc | ✅ Display | ✅ Display |
| Keigo (polite language) | ✅ All text | ✅ All text | ✅ All text |
| APPI compliance | ✅ Built-in | ✅ Built-in | ✅ Built-in |

---

## 📈 Performance Targets

### Application-Specific Targets

| Metric | POS Tablet | Web Admin | Staff App |
|--------|------------|-----------|-----------|
| Cold Start | < 3 seconds | < 2 seconds | < 2 seconds |
| Page/Screen Load | < 300ms | < 500ms | < 400ms |
| API Response | < 200ms | < 200ms | < 300ms |
| Real-time Sync | < 500ms | < 500ms | < 1 second |
| Offline Capability | Full | Read-only | Read-only |
| Concurrent Users | 10/salon | 2/salon | 20/salon |

### Database Performance
- Simple queries: < 50ms
- Complex queries: < 200ms
- Real-time subscriptions: < 100ms latency
- Write operations: < 100ms

---

## 🔄 Data Sync Priority Matrix

```mermaid
graph LR
    subgraph "Critical (Real-time)"
        APPOINTMENTS[Appointments]
        AVAILABILITY[Staff Availability]
        TRANSACTIONS[Transactions]
    end
    
    subgraph "High (< 1 min)"
        INVENTORY[Inventory Levels]
        CUSTOMERS[Customer Updates]
        METRICS[Dashboard Metrics]
    end
    
    subgraph "Medium (< 5 min)"
        REVIEWS[Staff Reviews]
        COMMISSION[Commission Calcs]
        PHOTOS[Customer Photos]
    end
    
    subgraph "Low (< 15 min)"
        REPORTS[Analytics Reports]
        LOGS[Audit Logs]
        BACKUPS[Data Backups]
    end
```

---

## 🚦 System Health Monitoring

```mermaid
graph TD
    subgraph "Monitoring Stack"
        SENTRY[Sentry Error Tracking]
        ANALYTICS[Vercel Analytics]
        SUPABASE_METRICS[Supabase Metrics]
        CUSTOM_DASHBOARD[Custom Health Dashboard]
    end
    
    subgraph "Metrics Tracked"
        ERRORS[Error Rates]
        PERFORMANCE[Performance Metrics]
        USAGE[Usage Statistics]
        SYNC_HEALTH[Sync Status]
    end
    
    subgraph "Alerts"
        ERROR_ALERTS[Error Threshold]
        PERFORMANCE_ALERTS[Performance Degradation]
        SYNC_ALERTS[Sync Failures]
        CAPACITY_ALERTS[Capacity Warnings]
    end
    
    SENTRY --> ERRORS
    ANALYTICS --> USAGE
    SUPABASE_METRICS --> PERFORMANCE
    CUSTOM_DASHBOARD --> SYNC_HEALTH
    
    ERRORS --> ERROR_ALERTS
    PERFORMANCE --> PERFORMANCE_ALERTS
    SYNC_HEALTH --> SYNC_ALERTS
    USAGE --> CAPACITY_ALERTS
```

---

## 🔮 Future Architecture Considerations

### Phase 2 Enhancements (Q2 2025)
- **Payment Integration**: Adyen for card/IC payments
- **LINE Integration**: Customer messaging
- **AI Recommendations**: Service suggestions
- **Multi-location**: Franchise support

### Scalability Planning
- **Database Sharding**: Ready for 1000+ salons
- **CDN Integration**: Static asset optimization
- **Microservices**: Extract compute-heavy operations
- **Event Sourcing**: Complete audit trail

### Technology Migrations
- **Flutter Web**: Unified codebase consideration
- **GraphQL**: API consolidation
- **Kubernetes**: Container orchestration
- **Data Lake**: Advanced analytics

---

## 📚 Related Documentation

1. **Database Schema**: `SALONX_COMPLETE_DATABASE_SCHEMA.sql`
2. **Supabase Guide**: `SALONX_SUPABASE_COMPLETE_GUIDE.md`
3. **Data Sync Spec**: `SALONX_DATA_SYNC_SPECIFICATION.md`
4. **API Contracts**: `SALONX_API_CONTRACTS.md`
5. **Staff Integration**: `SALONX_STAFF_APP_INTEGRATION.md`

---

## ✅ Architecture Checklist

### Security
- [ ] Multi-tenant isolation via RLS
- [ ] JWT-based authentication
- [ ] Audit logging enabled
- [ ] APPI compliance implemented
- [ ] Device management for staff

### Performance
- [ ] Offline capability for tablet
- [ ] Real-time sync < 500ms
- [ ] Page loads < 2 seconds
- [ ] Database queries optimized
- [ ] CDN for static assets

### Japanese Compliance
- [ ] お客様 terminology enforced
- [ ] Date/time formatting correct
- [ ] Name order (family first)
- [ ] 10% tax calculation
- [ ] Keigo language used

### Integration
- [ ] Supabase backend connected
- [ ] Real-time channels configured
- [ ] External services integrated
- [ ] Monitoring deployed
- [ ] Backup strategy implemented

---

*This architecture document serves as the single source of truth for the SalonX system design and should be updated as the system evolves.*