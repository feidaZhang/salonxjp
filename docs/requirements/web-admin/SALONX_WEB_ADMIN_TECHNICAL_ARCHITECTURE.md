# SalonX Web Admin Technical Architecture
## Version 1.0 - January 2025

---

## System Overview

### Architecture Principles
1. **Supabase-First**: Leverage BaaS features instead of custom backend
2. **Real-time by Default**: WebSocket connections for instant updates
3. **Owner-Only Access**: Simplified RLS policies for single role
4. **Source of Truth**: Configuration flows from Web Admin to tablets
5. **Performance First**: Optimized for Japanese network conditions
6. **Security by Design**: APPI compliance and data protection

### High-Level Architecture

```mermaid
graph TB
    subgraph "Web Admin Portal"
        NEXT[Next.js 14 App Router]
        UI[Shadcn UI Components]
        RQ[React Query Cache]
    end
    
    subgraph "Shared Backend (Supabase)"
        AUTH[Supabase Auth]
        DB[(PostgreSQL + RLS)]
        RT[Realtime Subscriptions]
        STORAGE[Object Storage]
        EDGE[Edge Functions]
    end
    
    subgraph "External Services"
        RENDER[Render Hosting]
        REDIS[Redis Cache]
        SENTRY[Sentry Monitoring]
    end
    
    subgraph "Tablet POS Fleet"
        TAB1[Tablet 1]
        TAB2[Tablet 2]
        TABN[Tablet N]
    end
    
    NEXT --> AUTH
    NEXT --> DB
    NEXT --> RT
    NEXT --> STORAGE
    NEXT --> EDGE
    NEXT --> REDIS
    NEXT --> SENTRY
    
    RT --> TAB1
    RT --> TAB2
    RT --> TABN
    
    NEXT --> RENDER
```

---

## Technology Stack

### Frontend Stack
```typescript
{
  "framework": "Next.js 14.1.0",
  "router": "App Router",
  "language": "TypeScript 5.3",
  "ui": "Shadcn UI + Radix UI",
  "styling": "Tailwind CSS 3.4",
  "state": "React Query 5.0 + Zustand",
  "charts": "Recharts 2.10",
  "forms": "React Hook Form 7.48",
  "validation": "Zod 3.22",
  "i18n": "next-intl 3.5"
}
```

### Backend Stack
```typescript
{
  "database": "Supabase (PostgreSQL 15)",
  "auth": "Supabase Auth",
  "storage": "Supabase Storage",
  "realtime": "Supabase Realtime",
  "functions": "Supabase Edge Functions (Deno)",
  "cache": "Redis (Upstash)",
  "hosting": "Render",
  "monitoring": "Sentry",
  "analytics": "Vercel Analytics"
}
```

---

## Database Architecture

### Schema Design

```sql
-- Owner-specific tables (Web Admin only)
CREATE TABLE owners (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    salon_id UUID REFERENCES salons(id),
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    language TEXT DEFAULT 'ja', -- ja or en
    created_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ
);

-- System configuration (managed from Web Admin)
CREATE TABLE system_config (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID REFERENCES salons(id),
    config_type TEXT NOT NULL, -- 'business', 'tax', 'booking', etc.
    config_data JSONB NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- Promotion campaigns
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID REFERENCES salons(id),
    name TEXT NOT NULL,
    description TEXT,
    discount_type TEXT CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value DECIMAL(10,2),
    start_date DATE,
    end_date DATE,
    auto_apply BOOLEAN DEFAULT false,
    conditions JSONB, -- Rules for auto-application
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    created_by UUID REFERENCES auth.users(id)
);

-- Analytics aggregations (materialized views)
CREATE MATERIALIZED VIEW daily_metrics AS
SELECT 
    salon_id,
    DATE(created_at) as date,
    COUNT(DISTINCT CASE WHEN type = 'transaction' THEN id END) as transactions,
    SUM(CASE WHEN type = 'transaction' THEN total_amount ELSE 0 END) as revenue,
    COUNT(DISTINCT CASE WHEN type = 'appointment' THEN id END) as appointments,
    COUNT(DISTINCT CASE WHEN type = 'new_customer' THEN id END) as new_customers
FROM events
GROUP BY salon_id, DATE(created_at);

-- Audit trail
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID REFERENCES salons(id),
    user_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    table_name TEXT,
    record_id UUID,
    old_data JSONB,
    new_data JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- System health metrics
CREATE TABLE system_health (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    salon_id UUID REFERENCES salons(id),
    tablet_id UUID,
    metric_type TEXT NOT NULL, -- 'connection', 'sync', 'performance'
    status TEXT NOT NULL, -- 'healthy', 'warning', 'critical'
    details JSONB,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Row Level Security (RLS) Policies

```sql
-- Owner-only access pattern
CREATE POLICY "Owners can manage their salon"
    ON salons
    FOR ALL
    USING (
        id IN (
            SELECT salon_id FROM owners 
            WHERE id = auth.uid()
        )
    );

-- System config: Owner read/write
CREATE POLICY "Owners manage system config"
    ON system_config
    FOR ALL
    USING (
        salon_id IN (
            SELECT salon_id FROM owners 
            WHERE id = auth.uid()
        )
    );

-- Audit logs: Owner read-only
CREATE POLICY "Owners view audit logs"
    ON audit_logs
    FOR SELECT
    USING (
        salon_id IN (
            SELECT salon_id FROM owners 
            WHERE id = auth.uid()
        )
    );

-- Shared tables with tablet (read/write)
CREATE POLICY "Owners manage appointments"
    ON appointments
    FOR ALL
    USING (
        salon_id IN (
            SELECT salon_id FROM owners 
            WHERE id = auth.uid()
        )
    );

-- Customer data with audit
CREATE POLICY "Owners manage customers with audit"
    ON customers
    FOR ALL
    USING (
        salon_id IN (
            SELECT salon_id FROM owners 
            WHERE id = auth.uid()
        )
    )
    WITH CHECK (
        -- Trigger audit log on modification
        salon_id IN (
            SELECT salon_id FROM owners 
            WHERE id = auth.uid()
        )
    );
```

---

## API Architecture

### API Structure

```typescript
// API Route Structure (Next.js App Router)
/app/api/
├── auth/
│   ├── login/route.ts
│   ├── logout/route.ts
│   └── session/route.ts
├── dashboard/
│   ├── metrics/route.ts
│   ├── analytics/route.ts
│   └── health/route.ts
├── staff/
│   ├── route.ts (GET, POST)
│   ├── [id]/route.ts (GET, PUT, DELETE)
│   ├── schedule/route.ts
│   └── performance/route.ts
├── services/
│   ├── route.ts
│   ├── [id]/route.ts
│   └── categories/route.ts
├── customers/
│   ├── route.ts
│   ├── [id]/route.ts
│   ├── [id]/photos/route.ts
│   └── [id]/notes/route.ts
├── appointments/
│   ├── route.ts
│   ├── [id]/route.ts
│   └── availability/route.ts
├── inventory/
│   ├── route.ts
│   ├── movements/route.ts
│   └── alerts/route.ts
├── campaigns/
│   ├── route.ts
│   ├── [id]/route.ts
│   └── performance/route.ts
├── reports/
│   ├── sales/route.ts
│   ├── customers/route.ts
│   ├── staff/route.ts
│   ├── tax/route.ts
│   └── export/route.ts
├── system/
│   ├── config/route.ts
│   ├── health/route.ts
│   ├── backup/route.ts
│   └── audit/route.ts
└── webhooks/
    ├── stripe/route.ts
    └── tablet-sync/route.ts
```

### API Middleware Stack

```typescript
// middleware.ts
import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs';

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = createMiddlewareClient({ req, res });

  // Check authentication
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session && req.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Check owner role
  if (session) {
    const { data: owner } = await supabase
      .from('owners')
      .select('id')
      .eq('id', session.user.id)
      .single();
    
    if (!owner) {
      return NextResponse.json(
        { error: 'Forbidden - Owner access only' },
        { status: 403 }
      );
    }
  }

  // Rate limiting
  const ip = req.ip || 'unknown';
  const rateLimit = await checkRateLimit(ip);
  
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429 }
    );
  }

  // CORS headers for tablet communication
  res.headers.set('Access-Control-Allow-Origin', '*');
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  
  return res;
}
```

---

## Real-time Synchronization

### WebSocket Architecture

```typescript
// Real-time subscription manager
class RealtimeManager {
  private subscriptions: Map<string, RealtimeChannel> = new Map();
  private supabase: SupabaseClient;

  constructor(supabase: SupabaseClient) {
    this.supabase = supabase;
    this.initializeSubscriptions();
  }

  private initializeSubscriptions() {
    // Dashboard metrics
    this.subscribeToMetrics();
    
    // Tablet status
    this.subscribeToTabletHealth();
    
    // Configuration changes
    this.subscribeToConfig();
    
    // Appointment updates
    this.subscribeToAppointments();
  }

  private subscribeToMetrics() {
    const channel = this.supabase
      .channel('metrics')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'transactions'
        },
        (payload) => {
          this.handleMetricUpdate(payload);
        }
      )
      .subscribe();
    
    this.subscriptions.set('metrics', channel);
  }

  private subscribeToTabletHealth() {
    const channel = this.supabase
      .channel('tablet-health')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'system_health'
        },
        (payload) => {
          this.handleHealthUpdate(payload);
        }
      )
      .subscribe();
    
    this.subscriptions.set('tablet-health', channel);
  }

  private handleMetricUpdate(payload: any) {
    // Update dashboard in real-time
    queryClient.invalidateQueries(['dashboard', 'metrics']);
    
    // Show notification for significant changes
    if (payload.new.total_amount > 100000) {
      toast.success('大口売上が記録されました！');
    }
  }

  private handleHealthUpdate(payload: any) {
    if (payload.new.status === 'critical') {
      toast.error(`タブレット ${payload.new.tablet_id} で問題が発生しました`);
    }
  }
}
```

### Event Flow

```yaml
Web Admin → Tablet:
  - Configuration updates
  - Service/product changes
  - Campaign activation
  - Schedule modifications
  - System settings

Tablet → Web Admin:
  - Transaction completion
  - Inventory updates
  - Customer interactions
  - Performance metrics
  - Health status

Bidirectional:
  - Appointments
  - Staff schedules
  - Customer notes
```

---

## Authentication & Security

### Authentication Flow

```typescript
// Supabase Auth configuration
export const authConfig = {
  providers: ['email'],
  redirectTo: `${process.env.NEXT_PUBLIC_URL}/dashboard`,
  authOptions: {
    redirectTo: `${process.env.NEXT_PUBLIC_URL}/dashboard`,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  },
  sessionConfig: {
    // 30 minutes inactivity timeout
    inactivityTimeout: 30 * 60 * 1000,
    // 8 hours maximum session
    maxSessionTime: 8 * 60 * 60 * 1000
  }
};

// Two-factor authentication
interface TwoFactorAuth {
  async setupTOTP(userId: string): Promise<{
    secret: string;
    qrCode: string;
  }>;
  
  async verifyTOTP(
    userId: string, 
    token: string
  ): Promise<boolean>;
  
  async enableTwoFactor(
    userId: string,
    backupCodes: string[]
  ): Promise<void>;
}
```

### Security Measures

```typescript
// Security middleware
export const securityHeaders = {
  'Content-Security-Policy': `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    connect-src 'self' wss://*.supabase.co https://*.supabase.co;
  `,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

// Input validation
import { z } from 'zod';

export const customerSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().optional(),
  phone: z.string().regex(/^[0-9-]+$/),
  notes: z.string().max(1000),
  tags: z.array(z.string()).max(10)
});

// SQL injection prevention (Supabase handles this)
// XSS prevention (React handles this)
// CSRF protection (Next.js built-in)
```

---

## Caching Strategy

### Multi-level Cache Architecture

```typescript
// 1. Browser Cache (React Query)
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: false,
      refetchOnReconnect: 'always'
    }
  }
});

// 2. Edge Cache (Vercel/Render)
export const config = {
  revalidate: 60, // ISR: 60 seconds
  headers: {
    'Cache-Control': 's-maxage=60, stale-while-revalidate'
  }
};

// 3. Redis Cache (Upstash)
class RedisCache {
  private redis: Redis;
  
  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }
  
  async set<T>(
    key: string, 
    value: T, 
    ttl: number = 3600
  ): Promise<void> {
    await this.redis.setex(
      key,
      ttl,
      JSON.stringify(value)
    );
  }
  
  async invalidate(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}

// 4. Database Query Optimization
CREATE INDEX idx_transactions_salon_date 
  ON transactions(salon_id, created_at DESC);
CREATE INDEX idx_appointments_salon_date 
  ON appointments(salon_id, start_time);
CREATE INDEX idx_customers_salon_search 
  ON customers(salon_id, name, phone);
```

---

## Performance Optimization

### Frontend Optimization

```typescript
// Code splitting
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Reports = lazy(() => import('./pages/Reports'));
const Analytics = lazy(() => import('./pages/Analytics'));

// Image optimization
import Image from 'next/image';

<Image
  src={customerPhoto}
  alt="Customer"
  width={200}
  height={200}
  loading="lazy"
  placeholder="blur"
/>

// Bundle optimization
module.exports = {
  webpack: (config) => {
    config.optimization.splitChunks = {
      chunks: 'all',
      cacheGroups: {
        default: false,
        vendors: false,
        vendor: {
          name: 'vendor',
          chunks: 'all',
          test: /node_modules/,
          priority: 20
        },
        common: {
          name: 'common',
          minChunks: 2,
          chunks: 'async',
          priority: 10,
          reuseExistingChunk: true,
          enforce: true
        }
      }
    };
    return config;
  }
};
```

### Backend Optimization

```sql
-- Materialized views for analytics
CREATE MATERIALIZED VIEW monthly_revenue AS
SELECT 
    salon_id,
    DATE_TRUNC('month', created_at) as month,
    SUM(total_amount) as revenue,
    COUNT(*) as transaction_count,
    AVG(total_amount) as avg_transaction
FROM transactions
GROUP BY salon_id, DATE_TRUNC('month', created_at);

-- Refresh strategy
CREATE OR REPLACE FUNCTION refresh_materialized_views()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY daily_metrics;
    REFRESH MATERIALIZED VIEW CONCURRENTLY monthly_revenue;
END;
$$ LANGUAGE plpgsql;

-- Schedule refresh
SELECT cron.schedule(
    'refresh-views',
    '0 * * * *', -- Every hour
    'SELECT refresh_materialized_views();'
);
```

---

## Monitoring & Observability

### Application Monitoring

```typescript
// Sentry configuration
import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
  integrations: [
    new Sentry.BrowserTracing(),
    new Sentry.Replay()
  ],
  beforeSend(event, hint) {
    // Filter sensitive data
    if (event.user) {
      delete event.user.email;
    }
    return event;
  }
});

// Performance monitoring
export function measurePerformance(name: string) {
  const start = performance.now();
  
  return () => {
    const duration = performance.now() - start;
    
    // Log to monitoring service
    analytics.track('Performance', {
      metric: name,
      duration,
      timestamp: new Date().toISOString()
    });
    
    // Alert if slow
    if (duration > 1000) {
      Sentry.captureMessage(
        `Slow operation: ${name} took ${duration}ms`,
        'warning'
      );
    }
  };
}
```

### System Health Monitoring

```typescript
// Health check endpoint
export async function GET() {
  const checks = {
    database: await checkDatabase(),
    redis: await checkRedis(),
    storage: await checkStorage(),
    tablets: await checkTablets()
  };
  
  const healthy = Object.values(checks).every(c => c.status === 'healthy');
  
  return NextResponse.json({
    status: healthy ? 'healthy' : 'degraded',
    checks,
    timestamp: new Date().toISOString()
  }, {
    status: healthy ? 200 : 503
  });
}

// Tablet monitoring
async function checkTablets() {
  const tablets = await supabase
    .from('system_health')
    .select('*')
    .gte('recorded_at', new Date(Date.now() - 5 * 60 * 1000));
  
  const issues = tablets.data?.filter(t => t.status !== 'healthy') || [];
  
  return {
    status: issues.length === 0 ? 'healthy' : 'warning',
    connected: tablets.data?.length || 0,
    issues: issues.length
  };
}
```

---

## Deployment Architecture

### Infrastructure

```yaml
Production Environment:
  Hosting: Render
  Region: Oregon (US West) - with CDN for Japan
  Plan: Standard ($25/month)
  
  Database: Supabase
  Region: Tokyo (ap-northeast-1)
  Plan: Pro ($25/month)
  
  Redis: Upstash
  Region: Tokyo
  Plan: Pay-as-you-go
  
  CDN: Cloudflare
  Edge Locations: Tokyo, Osaka
  
  Monitoring: Sentry
  Plan: Team ($26/month)
```

### CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm ci
      - run: npm run test
      - run: npm run lint
      - run: npm run type-check

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Deploy to Render
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
        run: |
          curl -X POST \
            -H "Authorization: Bearer $RENDER_API_KEY" \
            https://api.render.com/v1/services/${{ secrets.SERVICE_ID }}/deploys
```

---

## Disaster Recovery

### Backup Strategy

```typescript
// Automated backup system
class BackupManager {
  async performBackup(): Promise<BackupResult> {
    const timestamp = new Date().toISOString();
    
    // 1. Database backup
    const dbBackup = await this.backupDatabase(timestamp);
    
    // 2. Storage backup
    const storageBackup = await this.backupStorage(timestamp);
    
    // 3. Configuration backup
    const configBackup = await this.backupConfig(timestamp);
    
    // 4. Store backup metadata
    await this.storeBackupMetadata({
      timestamp,
      database: dbBackup,
      storage: storageBackup,
      config: configBackup
    });
    
    return {
      success: true,
      timestamp,
      size: dbBackup.size + storageBackup.size + configBackup.size
    };
  }
  
  async restore(backupId: string): Promise<RestoreResult> {
    // Restoration logic
  }
}
```

### Recovery Procedures

```yaml
RTO (Recovery Time Objective): 1 hour
RPO (Recovery Point Objective): 24 hours

Disaster Scenarios:
  1. Database Corruption:
     - Switch to replica
     - Restore from backup
     - Replay transaction logs
     
  2. Service Outage:
     - Failover to backup region
     - Update DNS
     - Notify users
     
  3. Data Breach:
     - Isolate affected systems
     - Restore clean backup
     - Reset all credentials
     - Audit trail analysis
```

---

## Security Compliance

### APPI Compliance

```typescript
// Personal Information Protection
interface APPICompliance {
  // Data minimization
  collectMinimumData(): void;
  
  // Purpose limitation
  enforceDataUsagePurpose(): void;
  
  // Accuracy
  allowDataCorrection(): void;
  
  // Security measures
  encryptSensitiveData(): void;
  
  // Transparency
  providePrivacyNotice(): void;
  
  // Data subject rights
  handleDataExportRequest(): Promise<ExportedData>;
  handleDataDeletionRequest(): Promise<void>;
  
  // Audit trail
  logDataAccess(userId: string, action: string): void;
}
```

---

## Technical Specifications

### API Response Format

```typescript
// Standard response format
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    timestamp: string;
    requestId: string;
    version: string;
  };
}

// Pagination
interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    hasMore: boolean;
  };
}
```

### Error Codes

```typescript
enum ErrorCode {
  // Authentication
  AUTH_INVALID_CREDENTIALS = 'AUTH001',
  AUTH_SESSION_EXPIRED = 'AUTH002',
  AUTH_TWO_FACTOR_REQUIRED = 'AUTH003',
  
  // Authorization
  AUTHZ_FORBIDDEN = 'AUTHZ001',
  AUTHZ_OWNER_ONLY = 'AUTHZ002',
  
  // Validation
  VAL_INVALID_INPUT = 'VAL001',
  VAL_MISSING_REQUIRED = 'VAL002',
  
  // Business Logic
  BIZ_DUPLICATE_ENTRY = 'BIZ001',
  BIZ_CONFLICT = 'BIZ002',
  BIZ_LIMIT_EXCEEDED = 'BIZ003',
  
  // System
  SYS_INTERNAL_ERROR = 'SYS001',
  SYS_DATABASE_ERROR = 'SYS002',
  SYS_EXTERNAL_SERVICE = 'SYS003'
}
```