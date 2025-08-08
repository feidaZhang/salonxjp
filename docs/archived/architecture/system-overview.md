# SalonX System Architecture Overview

## 📋 Overview

SalonX is a comprehensive salon management system designed specifically for Japanese beauty salons. This document provides a detailed technical architecture overview, including system components, data flow, security measures, and scalability considerations.

## 🏗️ High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        TABLET[React Native Tablet App]
        ADMIN[Next.js Web Admin]
        MOBILE[Mobile Web Browser]
    end

    subgraph "API Gateway & CDN"
        CDN[Vercel Edge Network]
        RENDER[Render Load Balancer]
    end

    subgraph "Application Layer"
        NEXTJS[Next.js 14 Application]
        MIDDLEWARE[Authentication Middleware]
        API[API Routes]
    end

    subgraph "Backend as a Service"
        SUPABASE[Supabase Platform]
        AUTH[Supabase Auth]
        DATABASE[(PostgreSQL + RLS)]
        STORAGE[Supabase Storage]
        REALTIME[Realtime Engine]
        EDGE_FUNCTIONS[Edge Functions]
    end

    subgraph "External Services"
        SENDGRID[SendGrid Email]
        LINE[LINE Messaging API]
        MONITORING[Observability Stack]
        BACKUP[Automated Backups]
    end

    %% Client connections
    TABLET --> CDN
    ADMIN --> RENDER
    MOBILE --> CDN

    %% API Gateway routing
    CDN --> NEXTJS
    RENDER --> NEXTJS

    %% Application layer
    NEXTJS --> MIDDLEWARE
    MIDDLEWARE --> API
    API --> SUPABASE

    %% Supabase internal connections
    AUTH --> DATABASE
    REALTIME --> DATABASE
    EDGE_FUNCTIONS --> DATABASE

    %% External integrations
    EDGE_FUNCTIONS --> SENDGRID
    EDGE_FUNCTIONS --> LINE
    DATABASE --> MONITORING
    DATABASE --> BACKUP

    %% Styling
    classDef client fill:#e1f5fe
    classDef gateway fill:#f3e5f5
    classDef app fill:#e8f5e8
    classDef backend fill:#fff3e0
    classDef external fill:#fce4ec

    class TABLET,ADMIN,MOBILE client
    class CDN,RENDER gateway
    class NEXTJS,MIDDLEWARE,API app
    class SUPABASE,AUTH,DATABASE,STORAGE,REALTIME,EDGE_FUNCTIONS backend
    class SENDGRID,LINE,MONITORING,BACKUP external
```

## 🔧 Technology Stack

### Frontend Technologies

#### React Native Tablet Application

```typescript
// Technology Stack
{
  "platform": "React Native 0.73",
  "ui_framework": "React Native Elements",
  "navigation": "@react-navigation/native",
  "state_management": "React Query + React Context",
  "authentication": "@supabase/auth-helpers-react-native",
  "offline_storage": "@react-native-async-storage/async-storage",
  "biometric_auth": "expo-local-authentication",
  "secure_storage": "expo-secure-store",
  "camera": "expo-camera",
  "print": "expo-print"
}
```

#### Next.js Web Administration

```typescript
// Technology Stack
{
  "framework": "Next.js 14 (App Router)",
  "ui_framework": "Shadcn/UI + Tailwind CSS",
  "authentication": "@supabase/auth-helpers-nextjs",
  "state_management": "React Query + Zustand",
  "forms": "React Hook Form + Zod",
  "charts": "Recharts",
  "date_handling": "date-fns",
  "internationalization": "next-intl"
}
```

### Backend Technologies

#### Supabase Backend-as-a-Service

```typescript
// Supabase Stack
{
  "database": "PostgreSQL 15",
  "auth": "GoTrue (JWT-based)",
  "api": "PostgREST (Auto-generated REST API)",
  "realtime": "Phoenix Channels",
  "storage": "S3-compatible Object Storage",
  "edge_functions": "Deno Runtime",
  "security": "Row Level Security (RLS)"
}
```

#### Supporting Services

```typescript
// External Services
{
  "email": "SendGrid API v3",
  "messaging": "LINE Messaging API",
  "monitoring": "Supabase Analytics + Custom Metrics",
  "cdn": "Vercel Edge Network",
  "deployment": "Render Platform",
  "backup": "Supabase Automated Backups"
}
```

## 🏛️ Multi-Tenant Architecture

### Tenant Isolation Strategy

```mermaid
graph TB
    subgraph "Single Database - Multi-Tenant"
        subgraph "Salon A Data"
            SA_USERS[users]
            SA_CLIENTS[clients]
            SA_APPTS[appointments]
            SA_TRANS[transactions]
        end

        subgraph "Salon B Data"
            SB_USERS[users]
            SB_CLIENTS[clients]
            SB_APPTS[appointments]
            SB_TRANS[transactions]
        end

        subgraph "Shared Data"
            SALONS[salons]
            SERVICES[services]
            PRODUCTS[products]
        end

        subgraph "Row Level Security"
            RLS[RLS Policies]
        end
    end

    RLS --> SA_USERS
    RLS --> SA_CLIENTS
    RLS --> SA_APPTS
    RLS --> SA_TRANS
    RLS --> SB_USERS
    RLS --> SB_CLIENTS
    RLS --> SB_APPTS
    RLS --> SB_TRANS
```

### RLS Policy Implementation

```sql
-- Example RLS Policy for Multi-Tenant Isolation
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
  );

-- Automatic salon_id injection in queries
-- No manual filtering required in application code
SELECT * FROM clients; -- Automatically filtered by RLS
```

### JWT Token Structure

```json
{
  "aud": "authenticated",
  "exp": 1691234567,
  "sub": "user-uuid",
  "email": "staff@salon.example.com",
  "phone": "090-1234-5678",
  "app_metadata": {
    "provider": "email",
    "providers": ["email"]
  },
  "user_metadata": {
    "salon_id": "salon-uuid",
    "user_role": "staff",
    "family_name": "田中",
    "given_name": "花子",
    "permissions": ["pos:operate", "clients:read"]
  },
  "role": "authenticated",
  "aal": "aal1",
  "amr": ["pwd"],
  "session_id": "session-uuid"
}
```

## 🗄️ Database Architecture

### Core Schema Design

```mermaid
erDiagram
    salons ||--o{ users : "has many"
    salons ||--o{ clients : "has many"
    salons ||--o{ services : "has many"
    salons ||--o{ products : "has many"

    users ||--o{ appointments : "staff assigned"
    clients ||--o{ appointments : "books"
    services ||--o{ appointments : "includes"

    appointments ||--|| transactions : "generates"
    transactions ||--o{ transaction_items : "contains"

    services ||--o{ transaction_items : "service item"
    products ||--o{ transaction_items : "product item"

    salons {
        uuid id PK
        text name
        jsonb address
        text phone
        text email
        jsonb business_hours
        text status
        timestamp created_at
        timestamp updated_at
    }

    users {
        uuid id PK
        uuid salon_id FK
        text email
        text family_name
        text given_name
        text phone
        user_role role
        jsonb permissions
        boolean is_active
        timestamp created_at
        timestamp updated_at
    }

    clients {
        uuid id PK
        uuid salon_id FK
        text family_name
        text given_name
        text email
        text phone
        jsonb address
        date date_of_birth
        text notes
        timestamp created_at
        timestamp updated_at
    }

    appointments {
        uuid id PK
        uuid salon_id FK
        uuid client_id FK
        uuid staff_id FK
        uuid service_id FK
        timestamp start_time
        timestamp end_time
        appointment_status status
        text notes
        decimal total_amount
        timestamp created_at
        timestamp updated_at
    }

    transactions {
        uuid id PK
        uuid salon_id FK
        uuid appointment_id FK
        uuid staff_id FK
        decimal subtotal_amount
        decimal tax_amount
        decimal total_amount
        payment_method payment_method
        payment_status status
        text receipt_number
        timestamp created_at
        timestamp completed_at
    }
```

### Performance Optimization

#### Strategic Indexes

```sql
-- High-performance indexes for salon workloads
CREATE INDEX CONCURRENTLY idx_appointments_salon_date_staff
ON appointments(salon_id, start_time::date, staff_id)
WHERE status != 'cancelled';

CREATE INDEX CONCURRENTLY idx_clients_salon_search
ON clients(salon_id, family_name, given_name, phone);

CREATE INDEX CONCURRENTLY idx_transactions_salon_date_staff
ON transactions(salon_id, created_at DESC, staff_id)
WHERE status = 'completed';

-- GIN index for full-text search (client names)
CREATE INDEX CONCURRENTLY idx_clients_search_vector
ON clients USING gin(
  to_tsvector('japanese', family_name || ' ' || given_name)
);
```

#### Materialized Views for Reporting

```sql
-- Daily salon metrics (refreshed hourly)
CREATE MATERIALIZED VIEW salon_daily_metrics AS
SELECT
  salon_id,
  DATE(created_at) as metric_date,
  COUNT(*) as total_appointments,
  COUNT(*) FILTER (WHERE status = 'completed') as completed_appointments,
  SUM(total_amount) FILTER (WHERE status = 'completed') as total_revenue,
  COUNT(DISTINCT client_id) as unique_clients,
  AVG(total_amount) FILTER (WHERE status = 'completed') as avg_transaction_value
FROM appointments
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY salon_id, DATE(created_at);

-- Auto-refresh every hour
SELECT cron.schedule(
  'refresh-daily-metrics',
  '0 * * * *',
  'REFRESH MATERIALIZED VIEW salon_daily_metrics;'
);
```

## 🔄 Real-time Synchronization

### Supabase Realtime Architecture

```mermaid
graph TB
    subgraph "Client Applications"
        TABLET_A[Tablet App A]
        TABLET_B[Tablet App B]
        WEB_ADMIN[Web Admin]
    end

    subgraph "Supabase Realtime"
        PHOENIX[Phoenix Channels]
        WEBSOCKET[WebSocket Connections]
        POSTGRES_CDC[PostgreSQL CDC]
    end

    subgraph "Database Changes"
        DB_INSERT[INSERT Events]
        DB_UPDATE[UPDATE Events]
        DB_DELETE[DELETE Events]
    end

    DATABASE[(PostgreSQL)] --> POSTGRES_CDC
    POSTGRES_CDC --> PHOENIX
    PHOENIX --> WEBSOCKET

    WEBSOCKET --> TABLET_A
    WEBSOCKET --> TABLET_B
    WEBSOCKET --> WEB_ADMIN

    TABLET_A --> DATABASE
    TABLET_B --> DATABASE
    WEB_ADMIN --> DATABASE

    DATABASE --> DB_INSERT
    DATABASE --> DB_UPDATE
    DATABASE --> DB_DELETE
```

### Real-time Channel Configuration

```typescript
// Appointment real-time synchronization
const setupAppointmentSync = (salonId: string) => {
  const appointmentChannel = supabase
    .channel(`appointments:${salonId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "appointments",
        // RLS automatically filters to salon
      },
      (payload) => {
        handleAppointmentChange(payload);
      },
    )
    .subscribe();

  return appointmentChannel;
};

// Real-time POS transaction sync
const setupTransactionSync = (salonId: string) => {
  const transactionChannel = supabase
    .channel(`transactions:${salonId}`)
    .on(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "transactions",
      },
      (payload) => {
        updateDashboardMetrics(payload.new);
        playTransactionSound();
      },
    )
    .subscribe();

  return transactionChannel;
};
```

## 🔐 Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User as Staff User
    participant Tablet as Tablet App
    participant Auth as Supabase Auth
    participant DB as PostgreSQL
    participant Admin as Admin Portal

    User->>Tablet: Login (email/password)
    Tablet->>Auth: signInWithPassword()
    Auth->>DB: Verify credentials
    DB-->>Auth: User data + salon_id
    Auth-->>Tablet: JWT token + user metadata

    Note over Tablet: Token includes salon_id for RLS

    Tablet->>DB: Query appointments
    Note over DB: RLS filters by token.salon_id
    DB-->>Tablet: Salon-specific data only

    User->>Tablet: Enable biometric auth
    Tablet->>Tablet: Store token securely

    Note over User,Tablet: Subsequent logins
    User->>Tablet: Biometric authentication
    Tablet->>Tablet: Retrieve stored token
    Tablet->>Auth: Verify/refresh token
    Auth-->>Tablet: Updated token
```

### Row Level Security Policies

```sql
-- Comprehensive RLS policies for all tables

-- Users table - users can only see salon colleagues
CREATE POLICY "Users salon isolation" ON users
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Clients table - perfect isolation
CREATE POLICY "Clients salon isolation" ON clients
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Appointments with staff-level permissions
CREATE POLICY "Appointments salon isolation" ON appointments
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid)
  WITH CHECK (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
    AND (
      (auth.jwt() ->> 'user_role') IN ('owner', 'manager')
      OR staff_id = auth.uid()
    )
  );

-- Transactions with audit trail
CREATE POLICY "Transactions salon isolation" ON transactions
  FOR ALL USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

-- Services and products - read-only for staff
CREATE POLICY "Services salon isolation" ON services
  FOR SELECT USING (salon_id = (auth.jwt() ->> 'salon_id')::uuid);

CREATE POLICY "Services management" ON services
  FOR INSERT, UPDATE, DELETE USING (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
    AND (auth.jwt() ->> 'user_role') IN ('owner', 'manager')
  );
```

### API Security

```typescript
// Middleware security layer
export async function middleware(request: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req: request, res });

  // Verify authentication
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: "認証が必要です" }, { status: 401 });
  }

  // Validate salon context
  const salonId = session.user.user_metadata.salon_id;
  if (!salonId) {
    return NextResponse.json(
      { error: "サロン情報が無効です" },
      { status: 403 },
    );
  }

  // Add security headers
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-XSS-Protection", "1; mode=block");

  // Rate limiting headers
  res.headers.set("X-RateLimit-Limit", "1000");
  res.headers.set("X-RateLimit-Window", "60");

  // Add user context to headers
  res.headers.set("x-user-id", session.user.id);
  res.headers.set("x-salon-id", salonId);
  res.headers.set("x-user-role", session.user.user_metadata.user_role);

  return res;
}
```

## 📈 Performance Optimization

### Application Performance

#### React Query Optimization

```typescript
// Optimized query configuration for salon workloads
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Salon data changes frequently, balance freshness with performance
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,

      // Smart refetch for salon operations
      refetchOnMount: (query) => {
        // Always refetch critical real-time data
        const criticalQueries = ["appointments", "transactions", "pos-data"];
        return criticalQueries.some((key) =>
          query.queryKey.some((k) => typeof k === "string" && k.includes(key)),
        );
      },
    },
    mutations: {
      // Optimistic updates for POS operations
      onMutate: async (variables) => {
        // Cancel outgoing refetches
        await queryClient.cancelQueries(["salon-data"]);

        // Snapshot previous value
        const previousData = queryClient.getQueryData(["salon-data"]);

        // Optimistically update
        queryClient.setQueryData(["salon-data"], (old) =>
          applyOptimisticUpdate(old, variables),
        );

        return { previousData };
      },
      onError: (err, variables, context) => {
        // Rollback on error
        if (context?.previousData) {
          queryClient.setQueryData(["salon-data"], context.previousData);
        }
      },
    },
  },
});
```

#### Database Query Optimization

```sql
-- Query performance analysis
EXPLAIN (ANALYZE, BUFFERS)
SELECT
  a.id,
  a.start_time,
  a.end_time,
  c.family_name,
  c.given_name,
  s.name as service_name,
  u.family_name as staff_name
FROM appointments a
JOIN clients c ON a.client_id = c.id
JOIN services s ON a.service_id = s.id
JOIN users u ON a.staff_id = u.id
WHERE a.salon_id = $1
  AND a.start_time::date = CURRENT_DATE
  AND a.status != 'cancelled'
ORDER BY a.start_time;

-- Expected performance: < 5ms for 100 appointments
-- Index usage: idx_appointments_salon_date_staff
```

### Caching Strategy

#### Multi-Layer Caching

```typescript
// Comprehensive caching architecture
interface CacheConfig {
  browser: {
    // Browser cache for static assets
    staticAssets: "1 year";
    apiResponses: "5 minutes";
    userPreferences: "local storage";
  };
  edge: {
    // Vercel Edge cache for Next.js
    pages: "1 hour";
    api: "5 minutes";
    images: "1 day";
  };
  application: {
    // React Query cache
    appointments: "5 minutes";
    clients: "10 minutes";
    services: "30 minutes";
    reports: "1 hour";
  };
  database: {
    // PostgreSQL query cache
    connectionPool: 20;
    preparedStatements: true;
    queryCache: "auto";
  };
}

// Smart cache invalidation
const invalidateCache = (operation: string, data: any) => {
  switch (operation) {
    case "appointment_created":
      queryClient.invalidateQueries(["appointments", data.salon_id]);
      queryClient.invalidateQueries(["dashboard", data.salon_id]);
      break;
    case "transaction_completed":
      queryClient.invalidateQueries(["transactions", data.salon_id]);
      queryClient.invalidateQueries(["daily-metrics", data.salon_id]);
      break;
    case "client_updated":
      queryClient.invalidateQueries(["clients", data.salon_id]);
      break;
  }
};
```

## 📊 Monitoring & Observability

### Performance Metrics

```typescript
// Custom performance monitoring
interface PerformanceMetrics {
  // Application metrics
  apiResponseTime: number  // Target: < 200ms
  pageLoadTime: number     // Target: < 2s
  realTimeLatency: number  // Target: < 100ms

  // Business metrics
  dailyTransactions: number
  averageTransactionValue: number
  systemUptime: number     // Target: > 99.9%

  // User experience metrics
  appStartTime: number     // Target: < 3s (tablet)
  searchResponseTime: number // Target: < 500ms
  posTransactionTime: number // Target: < 30s
}

// Real-time monitoring dashboard
const MonitoringDashboard = () => {
  const metrics = useRealtimeMetrics()

  return (
    <div className="grid grid-cols-4 gap-4">
      <MetricCard
        title="平均レスポンス時間"
        value={`${metrics.apiResponseTime}ms`}
        target="< 200ms"
        status={metrics.apiResponseTime < 200 ? 'healthy' : 'warning'}
      />
      <MetricCard
        title="本日の取引件数"
        value={metrics.dailyTransactions}
        trend={metrics.transactionTrend}
      />
      <MetricCard
        title="システム稼働率"
        value={`${metrics.systemUptime}%`}
        target="> 99.9%"
        status={metrics.systemUptime > 99.9 ? 'healthy' : 'critical'}
      />
      <MetricCard
        title="平均取引時間"
        value={`${metrics.posTransactionTime}s`}
        target="< 30s"
        status={metrics.posTransactionTime < 30 ? 'healthy' : 'warning'}
      />
    </div>
  )
}
```

### Error Tracking & Alerting

```typescript
// Comprehensive error tracking
interface ErrorTracking {
  // Client-side errors
  javascriptErrors: {
    source: "tablet" | "admin" | "mobile";
    errorMessage: string;
    stackTrace: string;
    userId: string;
    salonId: string;
    timestamp: Date;
    userAgent: string;
  };

  // Server-side errors
  apiErrors: {
    endpoint: string;
    httpStatus: number;
    errorCode: string;
    duration: number;
    salonId: string;
    timestamp: Date;
  };

  // Business logic errors
  businessErrors: {
    operation: string;
    errorType: "validation" | "business_rule" | "data_integrity";
    context: Record<string, any>;
    salonId: string;
    affectedRecords: string[];
  };
}

// Automated alerting
const alertingRules = [
  {
    condition: "api_response_time > 1000ms",
    severity: "warning",
    notification: "slack + email",
  },
  {
    condition: "error_rate > 5%",
    severity: "critical",
    notification: "slack + email + sms",
  },
  {
    condition: "pos_transaction_failures > 3",
    severity: "critical",
    notification: "immediate escalation",
  },
  {
    condition: "database_connection_failures > 0",
    severity: "critical",
    notification: "immediate escalation",
  },
];
```

## 🚀 Scalability & Growth

### Horizontal Scaling Strategy

```mermaid
graph TB
    subgraph "Current Architecture (1-100 Salons)"
        RENDER_SINGLE[Single Render Instance]
        SUPABASE_SINGLE[Single Supabase Project]
    end

    subgraph "Scale Phase 1 (100-500 Salons)"
        RENDER_MULTI[Multiple Render Instances]
        SUPABASE_REGIONS[Regional Supabase Projects]
        LOAD_BALANCER[Global Load Balancer]
    end

    subgraph "Scale Phase 2 (500-2000 Salons)"
        EDGE_COMPUTE[Edge Compute Functions]
        SUPABASE_CLUSTER[Supabase Cluster]
        CDN_GLOBAL[Global CDN]
        READ_REPLICAS[(Read Replicas)]
    end

    subgraph "Scale Phase 3 (2000+ Salons)"
        MICROSERVICES[Microservices Architecture]
        DB_SHARDING[(Database Sharding)]
        EVENT_STREAMING[Event Streaming]
        CACHING[Distributed Caching]
    end
```

### Performance Targets by Scale

```typescript
interface ScalabilityTargets {
  phase1: {
    // 1-100 salons
    concurrent_users: 500;
    api_response_time: "< 200ms";
    database_connections: 100;
    storage_size: "10GB";
    monthly_cost: "$500";
  };

  phase2: {
    // 100-500 salons
    concurrent_users: 2500;
    api_response_time: "< 300ms";
    database_connections: 500;
    storage_size: "100GB";
    monthly_cost: "$2000";
  };

  phase3: {
    // 500-2000 salons
    concurrent_users: 10000;
    api_response_time: "< 500ms";
    database_connections: 2000;
    storage_size: "1TB";
    monthly_cost: "$8000";
  };

  phase4: {
    // 2000+ salons
    concurrent_users: 50000;
    api_response_time: "< 1s";
    database_connections: "pooled";
    storage_size: "10TB+";
    monthly_cost: "$25000+";
  };
}
```

## 🔄 Disaster Recovery & Business Continuity

### Backup Strategy

```typescript
interface BackupStrategy {
  // Database backups
  database: {
    frequency: "continuous"; // Point-in-time recovery
    retention: "30 days";
    location: "multi-region";
    encryption: "AES-256";
    testing: "weekly";
  };

  // File storage backups
  storage: {
    frequency: "daily";
    retention: "90 days";
    location: "cross-region";
    versioning: true;
  };

  // Application backups
  application: {
    deployment_snapshots: "every release";
    configuration: "versioned in git";
    secrets: "encrypted vault";
  };

  // Recovery targets
  rto: "4 hours"; // Recovery Time Objective
  rpo: "15 minutes"; // Recovery Point Objective
}
```

### Incident Response Plan

```mermaid
graph TD
    INCIDENT[Incident Detected] --> ASSESS[Assess Severity]

    ASSESS --> MINOR{Minor Issue?}
    ASSESS --> MAJOR{Major Issue?}
    ASSESS --> CRITICAL{Critical Issue?}

    MINOR --> LOG[Log & Monitor]
    MAJOR --> TEAM[Notify Team]
    CRITICAL --> ESCALATE[Emergency Escalation]

    TEAM --> INVESTIGATE[Investigate & Fix]
    ESCALATE --> IMMEDIATE[Immediate Response]

    INVESTIGATE --> RESOLVE[Resolve Issue]
    IMMEDIATE --> FAILOVER[Activate Failover]

    RESOLVE --> MONITOR[Monitor Recovery]
    FAILOVER --> COMMUNICATE[Customer Communication]

    MONITOR --> POSTMORTEM[Post-mortem Analysis]
    COMMUNICATE --> RESTORE[Restore Services]

    RESTORE --> POSTMORTEM
    POSTMORTEM --> IMPROVE[Improve Systems]
```

This comprehensive architecture documentation provides the foundation for understanding, maintaining, and scaling the SalonX system while ensuring reliability, security, and performance for Japanese salon operations.
