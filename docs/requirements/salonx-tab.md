# SalonX Technical Architecture Blueprint (TAB)

## 📋 Document Metadata

```yaml
document:
  type: "Technical Architecture Blueprint"
  version: "1.0.0"
  status: "DRAFT"
  created_date: "2024-01-28"
  last_modified: "2024-01-28"
  architects:
    - "Kuraude - CTO"
  references:
    pis: "SalonX MVP Specification"
    diagrams: "Lovable Screenshots"
  ai_instructions: "Generate Supabase-first architecture with React Native and Next.js"
```

## 1️⃣ ARCHITECTURAL VISION

### Design Philosophy
SalonX embraces a Supabase-first architecture that leverages Backend-as-a-Service for rapid development while maintaining flexibility for custom business logic. We prioritize real-time synchronization between tablet and web interfaces, ensuring salon operations continue seamlessly. The architecture favors simplicity and speed-to-market over complex microservices, using Supabase's built-in features wherever possible.

### Key Architectural Principles
1. **Supabase-Native**: Use Supabase features (Auth, RLS, Realtime) instead of building custom
2. **Offline-First**: Tablet app must handle intermittent connectivity gracefully
3. **Real-Time Sync**: Changes reflect immediately across all connected devices
4. **Security by Default**: Row Level Security on all tables, no client-side secrets

### Architecture Style
```yaml
style:
  primary: "Backend-as-a-Service (BaaS)"
  patterns:
    - "Event-driven via Supabase Realtime"
    - "Repository pattern for data access"
    - "Component-based UI architecture"
  rationale: "Fastest path to production with minimal backend maintenance"
```

## 2️⃣ SYSTEM OVERVIEW

### 2.1 High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        TABLET[React Native Tablet App]
        ADMIN[Next.js Web Admin]
    end
    
    subgraph "Supabase Cloud"
        AUTH[Supabase Auth]
        DB[(PostgreSQL + RLS)]
        STORAGE[Supabase Storage]
        REALTIME[Realtime Subscriptions]
        EDGE[Edge Functions]
    end
    
    subgraph "External Services"
        RENDER[Render Hosting]
        ADYEN[Adyen API - Future]
    end
    
    TABLET --> AUTH
    TABLET --> DB
    TABLET --> STORAGE
    TABLET --> REALTIME
    
    ADMIN --> AUTH
    ADMIN --> DB
    ADMIN --> REALTIME
    ADMIN --> EDGE
    
    EDGE --> DB
    ADMIN --> RENDER
```

### 2.2 Component Inventory

```yaml
components:
  frontend:
    - name: "tablet-app"
      type: "Mobile App"
      technology: "Flutter 3.16+"
      deployment: "App Store"
      key_libraries:
        - "supabase_flutter"
        - "flutter_riverpod"
        - "drift"
        - "go_router"
        - "flutter_hooks"
      
    - name: "admin-portal"
      type: "Web Application"
      technology: "Next.js 14 App Router"
      deployment: "Render"
      key_libraries:
        - "@supabase/ssr"
        - "shadcn/ui"
        - "react-query"
        - "recharts"
        
  backend:
    - name: "database"
      type: "PostgreSQL"
      technology: "Supabase Postgres 15"
      features:
        - "Row Level Security"
        - "Generated columns"
        - "Triggers for audit"
        
    - name: "edge-functions"
      type: "Serverless Functions"
      technology: "Deno Deploy"
      functions:
        - "daily-reports"
        - "subscription-webhook"
        - "data-export"
        - "data-import"  # CSV/Excel import processing
        
  storage:
    - name: "client-photos"
      type: "Object Storage"
      technology: "Supabase Storage"
      structure: "/{salon_id}/{client_id}/{timestamp}_{filename}"
```

## 3️⃣ DATA ARCHITECTURE

### 3.1 Database Design Principles

```yaml
database_patterns:
  multi_tenancy:
    strategy: "Row Level Security"
    isolation: "salon_id on every table"
    
  audit_trail:
    implementation: "Triggers + audit_logs table"
    retention: "Indefinite"
    
  soft_deletes:
    strategy: "is_deleted flag"
    reason: "Maintain referential integrity"
    
  optimistic_locking:
    implementation: "updated_at timestamp comparison"
    conflict_resolution: "Last write wins with UI notification"
```

### 3.2 RLS Policy Strategy

```sql
-- Example RLS policies for appointments table
CREATE POLICY "Users can view their salon's appointments"
ON appointments FOR SELECT
USING (auth.jwt() ->> 'salon_id' = salon_id::text);

CREATE POLICY "Staff can create appointments for their salon"
ON appointments FOR INSERT
WITH CHECK (
  auth.jwt() ->> 'salon_id' = salon_id::text
  AND auth.jwt() ->> 'role' IN ('owner', 'manager', 'staff')
);

CREATE POLICY "Only managers can update appointments"
ON appointments FOR UPDATE
USING (
  auth.jwt() ->> 'salon_id' = salon_id::text
  AND auth.jwt() ->> 'role' IN ('owner', 'manager')
);
```

### 3.3 Real-time Sync Architecture

```yaml
realtime_channels:
  appointments:
    channel: "appointments:{salon_id}"
    events: ["INSERT", "UPDATE", "DELETE"]
    filters: "start_time >= NOW() - INTERVAL '1 day'"
    
  inventory:
    channel: "inventory:{salon_id}"
    events: ["UPDATE"]
    filters: "current_stock <= minimum_stock"
    
  transactions:
    channel: "transactions:{salon_id}:{date}"
    events: ["INSERT"]
    filters: "created_at::date = CURRENT_DATE"
```

## 4️⃣ SECURITY ARCHITECTURE

### 4.1 Authentication Flow

```yaml
auth_flow:
  login:
    - step: "Email/password submission"
    - step: "Supabase Auth validation"
    - step: "JWT issued with custom claims"
    - step: "Device fingerprint stored (tablet)"
    
  jwt_claims:
    - user_id: "UUID"
    - salon_id: "UUID"
    - role: "owner|manager|staff"
    - permissions: "string[]"
    
  session_management:
    tablet: "12 hour sliding window"
    admin: "8 hour absolute"
    refresh: "Automatic before expiry"
```

### 4.2 Data Security Layers

```yaml
security_layers:
  transport:
    - "TLS 1.3 minimum"
    - "Certificate pinning (tablet app)"
    
  storage:
    - "Encrypted at rest (Supabase default)"
    - "Client photos access via signed URLs"
    - "PII field encryption (future)"
    
  application:
    - "Input validation on all forms"
    - "SQL injection prevented by Supabase client"
    - "XSS prevention via React"
    
  audit:
    - "All data access logged"
    - "Failed auth attempts tracked"
    - "Unusual patterns alerting"
```

## 5️⃣ INTEGRATION ARCHITECTURE

### 5.1 Supabase Edge Functions

```typescript
// Example edge function structure
interface EdgeFunctionDefinitions {
  '/functions/v1/daily-report': {
    method: 'POST';
    auth: 'required';
    schedule: '0 2 * * *'; // 2 AM daily
    input: { salon_id: string; date: string };
    output: { 
      sales_total: number;
      appointments_count: number;
      new_clients: number;
    };
  };
  
  '/functions/v1/export-data': {
    method: 'POST';
    auth: 'required';
    rateLimit: '10/hour';
    input: { 
      salon_id: string;
      data_type: 'clients' | 'transactions';
      format: 'csv' | 'json';
    };
    output: { download_url: string };
  };
}
```

### 5.2 External Integration Points

```yaml
integrations:
  payment_mvp:
    method: "Cash Only"
    features:
      - "Cash drawer integration"
      - "Receipt printing"
      - "Daily cash reconciliation"
    implementation: "Sprint 3 (Weeks 5-6)"
    
  payment_phase2:
    provider: "Adyen"
    integration_type: "SDK"
    implementation: "Q2 2025"
    features:
      - "Card payments"
      - "Digital wallets"
      - "Split payments"
    
  analytics:
    provider: "Mixpanel/Amplitude"
    events:
      - "appointment_created"
      - "payment_completed"
      - "client_added"
    implementation: "Client-side SDK"
    
  error_tracking:
    provider: "Sentry"
    platforms: ["Flutter", "Next.js"]
    features:
      - "Error boundaries"
      - "Performance monitoring"
      - "User feedback"
```

## 6️⃣ DEPLOYMENT ARCHITECTURE

### 6.1 Infrastructure

```yaml
deployment:
  tablet_app:
    build: "Flutter Build"
    distribution: "App Store / Google Play"
    updates: "Over-the-air updates for critical fixes"
    
  web_admin:
    platform: "Render"
    region: "Oregon (US West)"
    plan: "Standard"
    features:
      - "Auto-deploy from main"
      - "Preview environments"
      - "Custom domain + SSL"
      
  database:
    provider: "Supabase"
    region: "Northeast Asia (Tokyo)"
    plan: "Pro"
    backup: "Daily automated"
    
  monitoring:
    uptime: "Render built-in"
    logs: "Supabase dashboard"
    alerts: "Email + Slack"
```

### 6.2 CI/CD Pipeline

```yaml
pipeline:
  tablet:
    trigger: "Tag push (v*)"
    steps:
      - "Install dependencies"
      - "Run TypeScript checks"
      - "Run Jest tests"
      - "Build with EAS"
      - "Submit to TestFlight"
      
  admin:
    trigger: "Push to main"
    steps:
      - "Install dependencies"
      - "Run linting"
      - "Run tests"
      - "Build Next.js"
      - "Deploy to Render"
      
  database:
    trigger: "Push to main"
    steps:
      - "Run migrations locally"
      - "Test RLS policies"
      - "Apply to staging"
      - "Manual approval"
      - "Apply to production"
```

## 7️⃣ PERFORMANCE OPTIMIZATION

### 7.1 Caching Strategy

```yaml
caching_layers:
  tablet_app:
    - layer: "React Query"
      ttl: "5 minutes default"
      invalidation: "On mutation"
      
    - layer: "AsyncStorage"
      data: "User preferences, offline queue"
      
  web_admin:
    - layer: "Next.js Cache"
      strategy: "ISR for reports"
      ttl: "1 hour"
      
    - layer: "React Query"
      ttl: "1 minute for live data"
      
  database:
    - layer: "PostgreSQL Query Cache"
      optimization: "Prepared statements"
      
    - layer: "Indexes"
      strategy: "Cover common queries"
```

### 7.2 Performance Targets

```yaml
performance_sla:
  tablet_app:
    cold_start: "<3s"
    navigation: "<100ms"
    data_sync: "<500ms"
    
  web_admin:
    page_load: "<2s"
    api_response: "<200ms"
    report_generation: "<5s"
    
  database:
    simple_query: "<50ms"
    complex_query: "<200ms"
    bulk_operation: "<30s for 1000 records"
```

## 8️⃣ DEVELOPMENT WORKFLOW

### 8.1 Local Development Setup

```bash
# Prerequisites
- Node.js 18+
- pnpm 8+
- Supabase CLI
- iOS Simulator / Android Emulator

# Setup commands
git clone [repo]
cd salonx
pnpm install
supabase start # Local Supabase
pnpm dev:tablet # Start tablet app
pnpm dev:admin # Start admin portal
```

### 8.2 Code Organization

```yaml
monorepo_structure:
  apps:
    tablet:
      - src/
        - components/    # UI components
        - screens/       # Screen components
        - navigation/    # Navigation config
        - services/      # API calls
        - providers/     # Riverpod providers
        - utils/         # Helpers
        
    admin:
      - src/
        - app/          # App router pages
        - components/   # UI components
        - lib/          # Utilities
        - hooks/        # Custom hooks
        
  packages:
    shared-types:     # TypeScript interfaces
    supabase-client:  # Configured client
    ui-theme:         # Shared styling
```

## 📥 Data Migration Strategy

### CSV/Excel Import System
```yaml
import_location: "Web Admin Portal"
access_path: "System Configuration → Data Import"

supported_formats:
  - CSV (UTF-8 with BOM)
  - Excel (.xlsx)
  - TSV

templates:
  customers:
    required: ["姓", "名", "電話番号"]
    optional: ["メール", "生年月日", "備考"]
    
  staff:
    required: ["姓", "名", "メール", "役職"]
    optional: ["歩合率", "開始日"]
    
  services:
    required: ["カテゴリー", "サービス名", "価格"]
    optional: ["所要時間", "説明"]
    
  products:
    required: ["商品名", "価格", "在庫数"]
    optional: ["SKU", "再注文点"]

features:
  - Template downloads with Japanese headers
  - Real-time validation
  - Progress tracking for large imports
  - Rollback on errors
  - Import history audit log
```

## 🔄 Offline Sync & Conflict Resolution

### Conflict Resolution Strategy
```yaml
strategy: "Last-Write-Wins (MVP)"

implementation:
  offline_storage: "Drift (SQLite)"
  sync_queue: "Ordered by timestamp"
  
conflict_handling:
  appointments:
    current: "Last-write-wins"
    future: "Prompt for manual resolution"
    
  inventory:
    current: "Last-write-wins"
    future: "Sum quantity changes"
    
  customer_data:
    current: "Last-write-wins"
    future: "Merge non-conflicting fields"

notifications:
  - Type: "Toast notification"
  - Message: "データが更新されました"
  - Action: "Review in sync log"
```

## 🎯 AI IMPLEMENTATION COMMANDS

```bash
# Generate Supabase schema with RLS
ai generate supabase-schema --with-rls --multi-tenant

# Create Flutter screens from designs
ai generate screens --source ./lovable-designs --framework flutter

# Generate Next.js admin pages
ai generate admin-pages --framework nextjs --ui shadcn

# Create API integration layer
ai generate api-client --source supabase --typed
```

## 📊 Success Metrics

- Database queries <100ms p95
- Zero data conflicts in real-time sync
- 100% type coverage
- <1% crash rate
- 4.5+ App Store rating