# SalonX Production Deployment Guide

## 📋 Overview

This guide provides step-by-step instructions for deploying SalonX to production, including environment setup, database migrations, security configuration, and monitoring setup.

## 🏗️ Architecture Overview

```mermaid
graph TB
    subgraph "Production Infrastructure"
        subgraph "Render Platform"
            ADMIN[Next.js Admin Portal]
        end

        subgraph "Supabase Cloud"
            DB[(PostgreSQL + RLS)]
            AUTH[Supabase Auth]
            STORAGE[File Storage]
            REALTIME[Real-time Engine]
            EDGE[Edge Functions]
        end

        subgraph "App Store"
            TABLET[React Native Tablet App]
        end

        subgraph "External Services"
            SENDGRID[SendGrid Email]
            LINE[LINE Messaging API]
            MONITORING[Observability Stack]
        end
    end

    ADMIN --> DB
    ADMIN --> AUTH
    ADMIN --> REALTIME
    ADMIN --> SENDGRID

    TABLET --> DB
    TABLET --> AUTH
    TABLET --> STORAGE
    TABLET --> REALTIME

    EDGE --> DB
    EDGE --> SENDGRID
    EDGE --> LINE

    DB --> MONITORING
    ADMIN --> MONITORING
    TABLET --> MONITORING
```

## 🚀 Pre-Deployment Checklist

### Environment Requirements

- [ ] Supabase Pro account (for production features)
- [ ] Render account with credit card on file
- [ ] Apple Developer Program membership
- [ ] Domain name configured
- [ ] SSL certificates provisioned
- [ ] SendGrid API key configured
- [ ] LINE Messaging API credentials (optional)

### Code Quality Gates

- [ ] All TypeScript errors resolved
- [ ] ESLint warnings addressed
- [ ] 90%+ test coverage achieved
- [ ] Cultural compliance tests passing
- [ ] Security audit completed
- [ ] Performance benchmarks met

### Documentation Complete

- [ ] API documentation updated
- [ ] Database schema documented
- [ ] Environment variables documented
- [ ] Runbook procedures created

## 🗄️ Database Setup & Migration

### 1. Supabase Project Configuration

```bash
# Initialize Supabase project
supabase login
supabase projects create salonx-production --org-id your-org-id

# Link local project to production
supabase link --project-ref your-project-ref
```

### 2. Environment Variables Configuration

```bash
# Production Environment Variables (.env.production)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Email Configuration
SENDGRID_API_KEY=your-sendgrid-api-key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# LINE Integration (Optional)
LINE_CHANNEL_ACCESS_TOKEN=your-line-token
LINE_CHANNEL_SECRET=your-line-secret

# Monitoring
SENTRY_DSN=your-sentry-dsn
DATADOG_API_KEY=your-datadog-key

# Domain Configuration
NEXT_PUBLIC_BASE_URL=https://admin.yourdomain.com
NEXT_PUBLIC_TABLET_DEEP_LINK=salonx://
```

### 3. Database Migration Execution

```bash
# Apply all migrations to production
supabase db push --linked

# Verify migration status
supabase migration list

# Generate updated TypeScript types
supabase gen types typescript --linked > src/types/database.types.ts
```

### 4. Row Level Security Validation

```sql
-- Validate RLS policies are working correctly
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public';

-- Test multi-tenant isolation
SET request.jwt.claims TO '{"salon_id": "test-salon-id"}';
SELECT * FROM clients LIMIT 1; -- Should return empty or salon-specific data
```

### 5. Performance Optimization

```sql
-- Create strategic indexes for production
CREATE INDEX CONCURRENTLY idx_appointments_salon_date
ON appointments(salon_id, start_time)
WHERE status != 'cancelled';

CREATE INDEX CONCURRENTLY idx_clients_salon_search
ON clients(salon_id, family_name, given_name, phone);

CREATE INDEX CONCURRENTLY idx_transactions_salon_date
ON transactions(salon_id, created_at DESC)
WHERE status = 'completed';

-- Update table statistics
ANALYZE;
```

## 🌐 Web Admin Deployment (Render)

### 1. Repository Configuration

```yaml
# render.yaml
services:
  - type: web
    name: salonx-admin
    env: node
    region: oregon
    plan: pro # Required for production workloads
    buildCommand: |
      cd apps/admin
      npm ci --production=false
      npm run build
    startCommand: |
      cd apps/admin
      npm start
    healthCheckPath: /api/health
    envVars:
      - key: NODE_ENV
        value: production
      - key: NEXT_PUBLIC_SUPABASE_URL
        fromService:
          type: web
          name: salonx-admin
          envVarKey: SUPABASE_URL
      - key: NEXT_PUBLIC_SUPABASE_ANON_KEY
        fromService:
          type: web
          name: salonx-admin
          envVarKey: SUPABASE_ANON_KEY
      - key: SUPABASE_SERVICE_ROLE_KEY
        sync: false # Marked as secret
```

### 2. Build Optimization

```typescript
// next.config.ts
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  poweredByHeader: false,
  compress: true,

  // Production optimizations
  swcMinify: true,
  experimental: {
    optimizeCss: true,
    optimizePackageImports: ["@supabase/supabase-js", "react-query"],
  },

  // Environment-specific settings
  env: {
    DEPLOYMENT_REGION: process.env.RENDER_REGION || "unknown",
    BUILD_TIME: new Date().toISOString(),
  },

  // Security headers
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline';",
          },
        ],
      },
    ];
  },

  // Redirect configuration
  async redirects() {
    return [
      {
        source: "/",
        destination: "/dashboard",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
```

### 3. Health Check Implementation

```typescript
// app/api/health/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const startTime = Date.now();

  try {
    // Database connectivity check
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );

    const { data, error } = await supabase.from("salons").select("id").limit(1);

    if (error) throw error;

    const responseTime = Date.now() - startTime;

    return NextResponse.json(
      {
        status: "healthy",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        responseTime: `${responseTime}ms`,
        environment: process.env.NODE_ENV,
        region: process.env.RENDER_REGION,
        buildTime: process.env.BUILD_TIME,
        checks: {
          database: "connected",
          memory: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        status: "unhealthy",
        error: error.message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
```

### 4. Deployment Script

```bash
#!/bin/bash
# scripts/deploy-admin.sh

set -euo pipefail

echo "🚀 Starting SalonX Admin deployment..."

# Build validation
echo "📋 Running pre-deployment checks..."
cd apps/admin

# Type checking
echo "🔍 Type checking..."
npm run type-check

# Linting
echo "🧹 Linting..."
npm run lint

# Testing
echo "🧪 Running tests..."
npm run test:ci

# Cultural compliance validation
echo "🎌 Cultural compliance check..."
npm run test:cultural

# Security audit
echo "🔒 Security audit..."
npm audit --audit-level=high

# Build
echo "🏗️ Building application..."
npm run build

# Upload to Render
echo "📤 Deploying to Render..."
# Render will handle the actual deployment via GitHub integration

echo "✅ Deployment completed successfully!"
echo "🌐 Admin portal: https://admin.yourdomain.com"
echo "📊 Health check: https://admin.yourdomain.com/api/health"
```

## 📱 Tablet App Deployment (App Store)

### 1. EAS Build Configuration

```json
// eas.json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "ios": {
        "resourceClass": "m1-medium"
      }
    },
    "preview": {
      "distribution": "internal",
      "ios": {
        "resourceClass": "m1-medium",
        "simulator": true
      }
    },
    "production": {
      "ios": {
        "resourceClass": "m1-medium",
        "autoIncrement": true
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "your-app-store-connect-app-id",
        "appleTeamId": "your-team-id"
      }
    }
  }
}
```

### 2. Production App Configuration

```javascript
// app.config.js
export default ({ config }) => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    ...config,
    name: "SalonX",
    slug: "salonx-tablet",
    version: "1.0.0",
    orientation: "landscape",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
      requireFullScreen: true,
      orientation: "landscape",
      bundleIdentifier: "com.yourcompany.salonx",
      buildNumber: "1",
      infoPlist: {
        NSCameraUsageDescription: "写真撮影のためカメラへのアクセスが必要です",
        NSFaceIDUsageDescription: "安全な認証のため Face ID を使用します",
      },
    },
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      environment: isProduction ? "production" : "development",
    },
    updates: {
      fallbackToCacheTimeout: 0,
      url: "https://u.expo.dev/your-project-id",
    },
    runtimeVersion: {
      policy: "sdkVersion",
    },
  };
};
```

### 3. Build and Submit Process

```bash
#!/bin/bash
# scripts/deploy-tablet.sh

set -euo pipefail

echo "📱 Starting Tablet App deployment..."

cd apps/tablet

# Pre-build validation
echo "📋 Running pre-deployment checks..."

# Type checking
echo "🔍 Type checking..."
npx tsc --noEmit

# Testing
echo "🧪 Running tests..."
npm run test:ci

# Cultural compliance
echo "🎌 Cultural compliance validation..."
npm run test:cultural

# BSM scenario validation
echo "🎯 BSM scenario validation..."
npm run test:bsm

# Build for iOS
echo "🏗️ Building iOS app..."
eas build --platform ios --profile production

# Submit to App Store
echo "📤 Submitting to App Store..."
eas submit --platform ios --profile production

echo "✅ Tablet app deployment completed!"
echo "📋 Check App Store Connect for review status"
```

## 🔧 Environment Configuration

### Supabase Production Settings

```sql
-- Production-specific database settings
ALTER SYSTEM SET shared_preload_libraries = 'pg_stat_statements';
ALTER SYSTEM SET log_statement = 'mod';
ALTER SYSTEM SET log_min_duration_statement = 1000;

-- Connection pooling
ALTER SYSTEM SET max_connections = 100;
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';

-- Performance tuning for salon workloads
ALTER SYSTEM SET random_page_cost = 1.1;
ALTER SYSTEM SET effective_io_concurrency = 200;
```

### Authentication Configuration

```javascript
// Supabase Dashboard Settings
{
  "SITE_URL": "https://admin.yourdomain.com",
  "ADDITIONAL_REDIRECT_URLS": [
    "https://admin.yourdomain.com/auth/callback",
    "salonx://auth/callback"
  ],
  "JWT_EXPIRY": 3600,
  "REFRESH_TOKEN_ROTATION_ENABLED": true,
  "SESSION_TIMEOUT": 28800, // 8 hours for salon shifts
  "PASSWORD_MIN_LENGTH": 8,
  "PASSWORD_REQUIRE_SPECIAL": true
}
```

## 🔐 Security Configuration

### 1. Database Security

```sql
-- Enable Row Level Security on all tables
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

-- Create security audit function
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_log (
    table_name,
    operation,
    old_values,
    new_values,
    salon_id,
    user_id,
    created_at
  ) VALUES (
    TG_TABLE_NAME,
    TG_OP,
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP != 'DELETE' THEN to_jsonb(NEW) ELSE NULL END,
    COALESCE(NEW.salon_id, OLD.salon_id),
    auth.uid(),
    NOW()
  );

  RETURN CASE
    WHEN TG_OP = 'DELETE' THEN OLD
    ELSE NEW
  END;
END;
$$ LANGUAGE plpgsql;

-- Apply audit triggers to sensitive tables
CREATE TRIGGER transactions_audit_trigger
  AFTER INSERT OR UPDATE OR DELETE ON transactions
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();
```

### 2. API Security Headers

```typescript
// middleware.ts - Enhanced security
import { NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Security headers
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Rate limiting headers
  response.headers.set("X-RateLimit-Limit", "1000");
  response.headers.set("X-RateLimit-Window", "60");

  return response;
}
```

### 3. Environment Secrets Management

```bash
# Render Dashboard - Environment Variables
SUPABASE_SERVICE_ROLE_KEY=xxxx # Secret, not visible in build logs
SENDGRID_API_KEY=xxxx # Secret
DATADOG_API_KEY=xxxx # Secret

# Expo EAS Secrets
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value "https://..."
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "eyJ..."
```

## 📊 Monitoring & Observability

### 1. Application Monitoring

```typescript
// lib/monitoring.ts
import { createClient } from "@supabase/supabase-js";

class ProductionMonitoring {
  private supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  async logPerformanceMetric(metric: {
    operation: string;
    duration: number;
    salon_id: string;
    success: boolean;
    error?: string;
  }) {
    await this.supabase.from("performance_metrics").insert({
      ...metric,
      timestamp: new Date().toISOString(),
      environment: "production",
    });
  }

  async logBusinessMetric(metric: {
    event: string;
    value: number;
    salon_id: string;
    metadata?: Record<string, any>;
  }) {
    await this.supabase.from("business_metrics").insert({
      ...metric,
      timestamp: new Date().toISOString(),
    });
  }
}

// Usage
const monitoring = new ProductionMonitoring();

// Track API response times
const start = Date.now();
try {
  const result = await processTransaction(transactionData);
  await monitoring.logPerformanceMetric({
    operation: "process_transaction",
    duration: Date.now() - start,
    salon_id: salonId,
    success: true,
  });
} catch (error) {
  await monitoring.logPerformanceMetric({
    operation: "process_transaction",
    duration: Date.now() - start,
    salon_id: salonId,
    success: false,
    error: error.message,
  });
}
```

### 2. Real-time Alerts

```sql
-- Create alerting function
CREATE OR REPLACE FUNCTION check_system_health()
RETURNS void AS $$
DECLARE
  failed_transactions_count integer;
  slow_queries_count integer;
BEGIN
  -- Check for failed transactions in last 5 minutes
  SELECT COUNT(*) INTO failed_transactions_count
  FROM transactions
  WHERE status = 'failed'
    AND created_at > NOW() - INTERVAL '5 minutes';

  IF failed_transactions_count > 10 THEN
    PERFORM net.http_post(
      'https://hooks.slack.com/services/your/webhook/url',
      '{"text": "🚨 High transaction failure rate detected: ' || failed_transactions_count || ' failures in last 5 minutes"}'
    );
  END IF;

  -- Check for slow queries
  SELECT COUNT(*) INTO slow_queries_count
  FROM pg_stat_statements
  WHERE mean_exec_time > 1000; -- Queries taking >1 second

  IF slow_queries_count > 5 THEN
    PERFORM net.http_post(
      'https://hooks.slack.com/services/your/webhook/url',
      '{"text": "🐌 Slow queries detected: ' || slow_queries_count || ' queries averaging >1s"}'
    );
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Schedule health checks every 5 minutes
SELECT cron.schedule('system-health-check', '*/5 * * * *', 'SELECT check_system_health();');
```

### 3. Dashboard Metrics

```typescript
// Real-time metrics dashboard
const MetricsDashboard = () => {
  const [metrics, setMetrics] = useState(null)

  useEffect(() => {
    const channel = supabase
      .channel('system-metrics')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'performance_metrics'
      }, (payload) => {
        updateMetrics(payload.new)
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  return (
    <div className="grid grid-cols-4 gap-4">
      <MetricCard
        title="API Response Time"
        value={`${metrics?.avgResponseTime || 0}ms`}
        trend={metrics?.responseTimeTrend || 0}
      />
      <MetricCard
        title="Active Salons"
        value={metrics?.activeSalons || 0}
        trend={metrics?.activeSalonsTrend || 0}
      />
      <MetricCard
        title="Transactions/Hour"
        value={metrics?.transactionsPerHour || 0}
        trend={metrics?.transactionsTrend || 0}
      />
      <MetricCard
        title="Error Rate"
        value={`${metrics?.errorRate || 0}%`}
        trend={-metrics?.errorRateTrend || 0}
      />
    </div>
  )
}
```

## 🔄 Backup & Disaster Recovery

### 1. Database Backups

```bash
#!/bin/bash
# scripts/backup-database.sh

# Daily automated backups
pg_dump \
  --host=db.your-project.supabase.co \
  --port=5432 \
  --username=postgres \
  --dbname=postgres \
  --format=custom \
  --file=salonx-backup-$(date +%Y%m%d_%H%M%S).dump

# Upload to S3 for long-term storage
aws s3 cp salonx-backup-*.dump s3://your-backup-bucket/database/

# Retention policy (keep last 30 days)
find . -name "salonx-backup-*.dump" -mtime +30 -delete
```

### 2. Disaster Recovery Plan

```yaml
# disaster-recovery-runbook.md
Recovery Time Objective (RTO): 4 hours
Recovery Point Objective (RPO): 1 hour

## Incident Response Procedures

### Database Failure
1. Switch to Supabase read replicas
2. Contact Supabase support immediately
3. Restore from latest backup if needed
4. Update DNS to point to recovery instance

### Application Failure
1. Check Render dashboard for build/runtime errors
2. Rollback to previous deployment if needed
3. Scale up resources if performance issue
4. Enable maintenance mode if extended downtime

### Complete Infrastructure Failure
1. Deploy to backup region (us-east-1)
2. Restore database from S3 backup
3. Update DNS records
4. Communicate with affected salons
```

### 3. Health Check Automation

```typescript
// Automated health checks
const runHealthChecks = async () => {
  const checks = [
    checkDatabaseConnectivity,
    checkAuthenticationService,
    checkRealtimeSubscriptions,
    checkExternalAPIs,
    checkStorageService,
  ];

  const results = await Promise.allSettled(checks.map((check) => check()));

  const failedChecks = results
    .map((result, index) => ({ result, check: checks[index].name }))
    .filter(({ result }) => result.status === "rejected");

  if (failedChecks.length > 0) {
    await sendAlert({
      level: "critical",
      message: `Health checks failed: ${failedChecks.map((c) => c.check).join(", ")}`,
      details: failedChecks,
    });
  }
};

// Run every minute
setInterval(runHealthChecks, 60000);
```

## 🚨 Incident Response

### Alert Levels

```typescript
interface Alert {
  level: "info" | "warning" | "critical";
  component: "database" | "api" | "auth" | "realtime" | "external";
  message: string;
  salon_id?: string;
  metadata?: Record<string, any>;
}

const sendAlert = async (alert: Alert) => {
  // Log to database
  await supabase.from("system_alerts").insert({
    ...alert,
    created_at: new Date().toISOString(),
  });

  // Critical alerts go to Slack immediately
  if (alert.level === "critical") {
    await fetch(process.env.SLACK_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `🚨 CRITICAL: ${alert.message}`,
        channel: "#salonx-alerts",
      }),
    });
  }
};
```

### Recovery Scripts

```bash
#!/bin/bash
# scripts/emergency-recovery.sh

echo "🚨 Emergency recovery initiated..."

# 1. Scale up resources immediately
curl -X POST "https://api.render.com/v1/services/srv-xxx/scale" \
  -H "Authorization: Bearer $RENDER_API_KEY" \
  -d '{"instances": 3}'

# 2. Enable maintenance mode
echo "NEXT_PUBLIC_MAINTENANCE_MODE=true" >> .env.production

# 3. Clear all caches
redis-cli FLUSHALL

# 4. Restart services
curl -X POST "https://api.render.com/v1/services/srv-xxx/restart" \
  -H "Authorization: Bearer $RENDER_API_KEY"

# 5. Send status update
curl -X POST $SLACK_WEBHOOK_URL \
  -d '{"text": "🔄 Emergency recovery procedures initiated. Services restarting..."}'

echo "✅ Emergency recovery completed. Monitor status dashboard."
```

## 📈 Performance Optimization

### Database Query Optimization

```sql
-- Identify slow queries
SELECT
  query,
  calls,
  total_exec_time,
  mean_exec_time,
  stddev_exec_time
FROM pg_stat_statements
WHERE mean_exec_time > 100
ORDER BY mean_exec_time DESC
LIMIT 10;

-- Optimize for salon workloads
CREATE INDEX CONCURRENTLY idx_appointments_today
ON appointments(salon_id, start_time::date, status)
WHERE start_time::date = CURRENT_DATE;

-- Materialized view for dashboard metrics
CREATE MATERIALIZED VIEW salon_daily_metrics AS
SELECT
  salon_id,
  DATE(created_at) as metric_date,
  COUNT(*) as total_appointments,
  SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed_appointments,
  SUM(total_amount) as total_revenue
FROM appointments
WHERE created_at >= CURRENT_DATE - INTERVAL '90 days'
GROUP BY salon_id, DATE(created_at);

-- Refresh daily metrics at midnight
SELECT cron.schedule('refresh-daily-metrics', '0 0 * * *', 'REFRESH MATERIALIZED VIEW salon_daily_metrics;');
```

### Application Performance Monitoring

```typescript
// Performance monitoring middleware
export const performanceMiddleware = (req: NextRequest) => {
  const start = performance.now();

  return new Promise((resolve) => {
    const originalEnd = res.end;
    res.end = function (...args) {
      const duration = performance.now() - start;

      // Log slow requests
      if (duration > 1000) {
        console.warn(
          `Slow request: ${req.method} ${req.url} took ${duration}ms`,
        );

        // Store performance metrics
        supabase.from("performance_logs").insert({
          method: req.method,
          url: req.url,
          duration,
          timestamp: new Date().toISOString(),
          user_agent: req.headers["user-agent"],
          salon_id: req.headers["x-salon-id"],
        });
      }

      originalEnd.apply(this, args);
      resolve(undefined);
    };
  });
};
```

This comprehensive production deployment guide ensures SalonX is deployed with enterprise-grade reliability, security, and monitoring capabilities suitable for Japanese salon operations.
