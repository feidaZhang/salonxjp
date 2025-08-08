# SalonXJP Production Deployment Master Guide
**Comprehensive Zero-Downtime Deployment Strategy for Japanese Salon Management System**

---

## 🎯 Executive Overview

This master guide consolidates all deployment, production operations, and infrastructure management for the SalonXJP ecosystem. It provides comprehensive procedures for deploying the complete multi-tenant salon management system with zero-downtime, cultural compliance validation, and enterprise-grade monitoring.

**System Architecture:**
- **Admin Portal**: Next.js 14 → Render deployment (web dashboard)
- **Tablet App**: React Native → EAS Build → App Store (iPad POS)
- **Database**: Supabase Cloud with multi-tenant RLS policies
- **Edge Functions**: Daily reports and receipt email automation
- **Monitoring**: Real-time performance and cultural compliance validation

**Critical Success Factors:**
- **Zero Downtime**: Blue-green deployment with automated rollback
- **Cultural Compliance**: Japanese terminology validation (お客様) in production
- **Performance Targets**: Admin <2s load, Tablet <3s cold start, Database <100ms
- **Security**: Multi-tenant isolation with perfect salon_id boundary enforcement
- **Professional Standards**: Zero Marvel references in production systems

---

## 🏗️ 1. Production Architecture Overview

### 1.1 System Components

```yaml
production_architecture:
  admin_portal:
    platform: "Render.com"
    technology: "Next.js 14 App Router"
    scaling: "Auto-scaling 2-10 instances"
    domains: ["admin.salonxjp.com", "www.admin.salonxjp.com"]
    cdn: "Render Global CDN"
    
  tablet_application:
    platform: "Apple App Store"
    technology: "React Native (EAS Build)"
    distribution: "TestFlight → App Store"
    deployment: "Over-the-air updates via Expo"
    
  database_backend:
    platform: "Supabase Cloud"
    technology: "PostgreSQL 15+ with RLS"
    scaling: "Managed auto-scaling"
    backups: "Point-in-time recovery (PITR)"
    
  edge_functions:
    platform: "Supabase Edge Functions"
    technology: "TypeScript Deno runtime"
    functions: ["daily-reports-generator", "send-receipt-email"]
    
  static_assets:
    platform: "Supabase Storage"
    technology: "S3-compatible storage"
    cdn: "Global CDN with image optimization"
    
  monitoring:
    performance: "Supabase Dashboard + Custom metrics"
    errors: "Error tracking and alerting"
    cultural: "Japanese terminology compliance monitoring"
    security: "Multi-tenant isolation validation"
```

### 1.2 Multi-Tenant Security Architecture

```sql
-- Perfect tenant isolation via RLS (Row Level Security)
-- All data automatically filtered by salon_id from JWT

-- Example: Clients table isolation
CREATE POLICY "Salon data isolation" ON clients
  FOR ALL USING (salon_id = auth.jwt() ->> 'salon_id');

-- JWT automatically includes salon_id from user profile
-- No manual filtering needed in application code
```

### 1.3 Performance Requirements

```yaml
performance_targets:
  admin_portal:
    page_load: "<2s (95th percentile)"
    api_response: "<200ms average"
    reports_generation: "<5s for monthly reports"
    
  tablet_application:
    cold_start: "<3s on iPad Mini"
    screen_transitions: "<300ms"
    offline_sync: "<500ms when reconnected"
    
  database_operations:
    simple_queries: "<50ms"
    complex_reports: "<200ms"
    real_time_sync: "<100ms latency"
    
  cultural_compliance:
    terminology_validation: "100% accuracy"
    japanese_formatting: "Zero tolerance errors"
    keigo_compliance: "Perfect politeness levels"
```

---

## 🌐 2. Admin Portal Deployment (Next.js to Render)

### 2.1 Pre-Deployment Checklist

```bash
# Critical validations before any production deployment
- [ ] All tests passing (>90% coverage)
- [ ] TypeScript strict mode with zero 'any' types
- [ ] Japanese cultural compliance validation (100% お客様 usage)
- [ ] Performance benchmarks met (<2s page loads)
- [ ] Security audit passed (multi-tenant isolation verified)
- [ ] No Marvel character references anywhere in codebase
- [ ] Environment variables properly configured
- [ ] Database migrations applied and tested
```

### 2.2 Render Configuration (render.yaml)

```yaml
# Production-optimized Render configuration
services:
  - type: web
    name: salonx-admin-production
    region: oregon  # US West for optimal Asia-Pacific latency
    plan: standard  # Production workload optimization
    runtime: node
    buildCommand: npm run build
    startCommand: npm start
    
    # Auto-scaling configuration
    autoDeploy: true
    scaling:
      minInstances: 2    # Always have 2 instances for high availability
      maxInstances: 10   # Scale up to 10 under load
      targetCPUPercent: 70
      targetMemoryPercent: 80
    
    # Environment variables
    envVars:
      - key: NODE_ENV
        value: production
      - key: NEXT_PUBLIC_SUPABASE_URL
        sync: false  # Set manually in Render dashboard
      - key: NEXT_PUBLIC_SUPABASE_ANON_KEY
        sync: false
      - key: NEXT_PUBLIC_JAPANESE_LOCALE
        value: ja-JP
      - key: NEXT_PUBLIC_TIMEZONE
        value: Asia/Tokyo
      - key: NEXT_PUBLIC_AUTH_BYPASS
        value: false  # CRITICAL: Never bypass auth in production
      - key: NEXT_TELEMETRY_DISABLED
        value: 1      # Disable Next.js telemetry for privacy
    
    # Security headers
    headers:
      - path: /*
        headers:
          X-Frame-Options: DENY
          X-Content-Type-Options: nosniff
          X-XSS-Protection: "1; mode=block"
          Referrer-Policy: strict-origin-when-cross-origin
          Strict-Transport-Security: "max-age=31536000; includeSubDomains"
          Content-Security-Policy: "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co"
      
      # Cache control for static assets
      - path: /_next/static/*
        headers:
          Cache-Control: "public, max-age=31536000, immutable"
    
    # Health checks
    healthCheckPath: /api/health
    healthCheck:
      interval: 30s
      timeout: 10s
      retries: 3
      startPeriod: 60s
```

### 2.3 Deployment Scripts

```bash
#!/bin/bash
# scripts/deploy-admin.sh - Production deployment automation

set -euo pipefail

# Configuration
DEPLOYMENT_ID="deploy-$(date +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"
LOG_FILE="logs/deployment-${DEPLOYMENT_ID}.log"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "🚀 Starting SalonXJP Admin Portal deployment: $DEPLOYMENT_ID"

# 1. Pre-deployment validation
log "📋 Running pre-deployment validation..."

# Validate environment variables
if [[ "$NEXT_PUBLIC_AUTH_BYPASS" == "true" ]]; then
    log "❌ ERROR: Auth bypass enabled in production!"
    exit 1
fi

# Run cultural compliance tests (CRITICAL)
log "🎌 Validating Japanese cultural compliance..."
npm run test:cultural || exit 1

# Run type checking
log "🔍 Running TypeScript type checking..."
npm run type-check || exit 1

# Run production tests
log "🧪 Running production test suite..."
npm run test:production || exit 1

# 2. Build application
log "🏗️ Building production application..."
NODE_ENV=production npm run build || exit 1

# 3. Performance validation
log "⚡ Validating performance benchmarks..."
node scripts/performance-validation.js || exit 1

# 4. Deploy to Render
log "🚀 Deploying to Render production..."

if [[ -n "${RENDER_API_KEY:-}" ]]; then
    # API-based deployment with monitoring
    response=$(curl -s -w "\n%{http_code}" \
        -X POST \
        -H "Authorization: Bearer $RENDER_API_KEY" \
        -H "Content-Type: application/json" \
        "https://api.render.com/v1/services/salonx-admin-production/deploys" \
        -d '{}')
    
    http_code=$(echo "$response" | tail -n1)
    
    if [[ "$http_code" == "201" ]]; then
        deploy_id=$(echo "$response" | head -n -1 | jq -r '.id')
        log "✅ Deployment triggered: $deploy_id"
        
        # Monitor deployment progress
        timeout=1200  # 20 minutes
        elapsed=0
        
        while [ $elapsed -lt $timeout ]; do
            status=$(curl -s \
                -H "Authorization: Bearer $RENDER_API_KEY" \
                "https://api.render.com/v1/services/salonx-admin-production/deploys/$deploy_id" | \
                jq -r '.status')
            
            case "$status" in
                "live")
                    log "🎉 Deployment completed successfully!"
                    break
                    ;;
                "build_failed"|"deploy_failed")
                    log "❌ Deployment failed: $status"
                    exit 1
                    ;;
                *)
                    log "⏳ Deployment in progress: $status"
                    ;;
            esac
            
            sleep 30
            elapsed=$((elapsed + 30))
        done
    else
        log "❌ Failed to trigger deployment: HTTP $http_code"
        exit 1
    fi
fi

# 5. Post-deployment validation
log "🔍 Running post-deployment health checks..."

SERVICE_URL="https://salonx-admin-production.onrender.com"

# Health check with cultural compliance validation
health_check() {
    response=$(curl -s -w "\n%{http_code}" "$SERVICE_URL/api/health/detailed")
    http_code=$(echo "$response" | tail -n1)
    
    if [[ "$http_code" == "200" ]]; then
        log "✅ Health check passed"
        
        # Validate cultural compliance endpoint
        cultural_response=$(curl -s "$SERVICE_URL/api/health/cultural-compliance")
        if echo "$cultural_response" | grep -q "お客様"; then
            log "✅ Cultural compliance validated"
        else
            log "❌ Cultural compliance validation failed"
            return 1
        fi
        
        return 0
    else
        log "❌ Health check failed: HTTP $http_code"
        return 1
    fi
}

# Wait for service to be healthy
health_timeout=300
health_elapsed=0

while [ $health_elapsed -lt $health_timeout ]; do
    if health_check; then
        break
    else
        log "⏳ Waiting for service to become healthy..."
        sleep 15
        health_elapsed=$((health_elapsed + 15))
    fi
done

if [ $health_elapsed -ge $health_timeout ]; then
    log "❌ Service failed to become healthy within timeout"
    exit 1
fi

log "🎉 Admin Portal deployment completed successfully!"
log "📊 Service URL: $SERVICE_URL"
log "📝 Deployment ID: $DEPLOYMENT_ID"
```

### 2.4 Environment Configuration

```bash
# Production environment variables (Render dashboard configuration)

# Core application
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://admin.salonxjp.com

# Supabase configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# Japanese cultural settings
NEXT_PUBLIC_JAPANESE_LOCALE=ja-JP
NEXT_PUBLIC_TIMEZONE=Asia/Tokyo
NEXT_PUBLIC_CURRENCY_CODE=JPY

# Security (CRITICAL)
NEXT_PUBLIC_AUTH_BYPASS=false  # Must be false in production
JWT_SECRET=your-jwt-secret

# Performance monitoring
NEXT_PUBLIC_PERFORMANCE_MONITORING=true
NEXT_TELEMETRY_DISABLED=1

# Error tracking
SENTRY_DSN=your-sentry-dsn
SENTRY_ORG=salonxjp
SENTRY_PROJECT=admin-portal

# Email notifications (via Supabase Edge Functions)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=noreply@salonxjp.com
SMTP_PASS=your-app-password
```

---

## 📱 3. Tablet App Deployment (React Native to App Store)

### 3.1 EAS Build Configuration

```json
{
  "expo": {
    "name": "SalonX POS",
    "slug": "salonx-pos",
    "version": "1.0.0",
    "orientation": "landscape",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash-icon.png",
      "resizeMode": "contain",
      "backgroundColor": "#2E7D32"
    },
    "platforms": ["ios"],
    "ios": {
      "bundleIdentifier": "com.salonxjp.pos",
      "buildNumber": "1",
      "supportsTablet": true,
      "requireFullScreen": true,
      "config": {
        "usesNonExemptEncryption": false
      }
    },
    "assetBundlePatterns": [
      "**/*"
    ]
  },
  "build": {
    "preview": {
      "ios": {
        "simulator": true
      }
    },
    "production": {
      "ios": {
        "distribution": "store"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@salonxjp.com",
        "ascAppId": "your-app-store-connect-id",
        "appleTeamId": "your-team-id"
      }
    }
  }
}
```

### 3.2 Tablet Deployment Pipeline

```bash
#!/bin/bash
# scripts/deploy-tablet.sh - React Native tablet deployment

set -euo pipefail

DEPLOYMENT_ID="tablet-deploy-$(date +%Y%m%d-%H%M%S)"
LOG_FILE="logs/tablet-deployment-${DEPLOYMENT_ID}.log"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "📱 Starting SalonX Tablet POS deployment: $DEPLOYMENT_ID"

# 1. Pre-deployment validation
log "📋 Validating tablet application..."

# Cultural compliance validation (CRITICAL for Japanese market)
log "🎌 Running Japanese cultural compliance tests..."
npm run test:cultural || exit 1

# BSM (Business Specification Matrix) validation
log "📊 Running BSM scenario tests..."
npm run test:bsm || exit 1

# Performance validation for iPad hardware
log "⚡ Running iPad performance tests..."
npm run test:performance:ipad || exit 1

# 2. Build for different environments
log "🏗️ Building tablet application..."

# Development build for internal testing
log "🔨 Creating development build..."
eas build --platform ios --profile development --non-interactive

# TestFlight build for stakeholder testing
log "✈️ Creating TestFlight build..."
eas build --platform ios --profile preview --non-interactive

# Production build for App Store
log "🏪 Creating App Store production build..."
eas build --platform ios --profile production --non-interactive

# 3. Cultural compliance validation on device
log "📲 Testing cultural compliance on iPad..."

# Deploy to TestFlight for validation
eas submit --platform ios --profile preview

# Wait for TestFlight processing
log "⏳ Waiting for TestFlight processing..."
sleep 300  # 5 minutes for Apple processing

# 4. Automated cultural testing
log "🧪 Running automated cultural tests on TestFlight build..."

# Test Japanese terminology
node scripts/test-cultural-compliance.js --platform=testflight

# Test currency formatting
node scripts/test-currency-formatting.js --platform=testflight

# Test date/time formatting
node scripts/test-japanese-datetime.js --platform=testflight

# 5. Production deployment to App Store
log "🚀 Deploying to App Store..."

# Submit to App Store Connect
eas submit --platform ios --profile production --auto

log "📱 Tablet deployment pipeline completed!"
log "📋 Next steps:"
log "  1. Monitor TestFlight for stakeholder feedback"
log "  2. Complete App Store Connect metadata"
log "  3. Submit for App Store review"
log "  4. Monitor cultural compliance metrics"
```

### 3.3 Over-the-Air Updates Configuration

```typescript
// src/services/UpdateManager.ts
import * as Updates from 'expo-updates'
import { Alert } from 'react-native'

export class UpdateManager {
  private static instance: UpdateManager

  static getInstance() {
    if (!UpdateManager.instance) {
      UpdateManager.instance = new UpdateManager()
    }
    return UpdateManager.instance
  }

  async checkForUpdates() {
    try {
      const update = await Updates.checkForUpdateAsync()
      
      if (update.isAvailable) {
        Alert.alert(
          'アップデートが利用可能です',
          'アプリを最新バージョンに更新しますか？',
          [
            {
              text: 'キャンセル',
              style: 'cancel'
            },
            {
              text: 'アップデート',
              onPress: this.performUpdate
            }
          ]
        )
      }
    } catch (error) {
      console.error('Update check failed:', error)
    }
  }

  private async performUpdate() {
    try {
      await Updates.fetchUpdateAsync()
      
      Alert.alert(
        'アップデート完了',
        'アプリを再起動してアップデートを適用します',
        [
          {
            text: '再起動',
            onPress: () => Updates.reloadAsync()
          }
        ]
      )
    } catch (error) {
      Alert.alert(
        'アップデートエラー',
        'アップデートに失敗しました。後でもう一度お試しください。'
      )
    }
  }
}
```

---

## 🗄️ 4. Database Deployment (Supabase Migrations & RLS)

### 4.1 Migration Strategy

```bash
#!/bin/bash
# scripts/deploy-database.sh - Supabase database deployment

set -euo pipefail

ENVIRONMENT=${1:-production}
LOG_FILE="logs/database-deployment-$(date +%Y%m%d-%H%M%S).log"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$LOG_FILE"
}

log "🗄️ Starting Supabase database deployment to $ENVIRONMENT"

# 1. Pre-migration validation
log "📋 Validating database state..."

# Check current migration status
supabase migration list --debug

# Validate RLS policies
log "🔒 Validating Row Level Security policies..."
supabase db test --debug

# 2. Backup current database (production only)
if [[ "$ENVIRONMENT" == "production" ]]; then
    log "💾 Creating database backup..."
    
    # Create point-in-time backup
    BACKUP_NAME="pre-deployment-$(date +%Y%m%d-%H%M%S)"
    
    # Supabase automatically creates backups, but we log the restoration point
    log "📋 Backup restoration point: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
fi

# 3. Apply migrations
log "⬆️ Applying database migrations..."

# Apply all pending migrations
supabase db push --debug

# Verify migrations applied successfully
MIGRATION_STATUS=$(supabase migration list --debug | grep -c "Applied")
log "✅ Applied $MIGRATION_STATUS migrations successfully"

# 4. Validate multi-tenant security
log "🔒 Validating multi-tenant isolation..."

# Test RLS policies
cat > /tmp/rls-test.sql << 'EOF'
-- Test salon isolation
DO $$
DECLARE
    test_salon_1 UUID := gen_random_uuid();
    test_salon_2 UUID := gen_random_uuid();
    test_user_1 UUID := gen_random_uuid();
    test_user_2 UUID := gen_random_uuid();
BEGIN
    -- Create test salons
    INSERT INTO salons (id, name) VALUES 
        (test_salon_1, 'Test Salon 1'),
        (test_salon_2, 'Test Salon 2');
    
    -- Create test users
    INSERT INTO users (id, salon_id, role) VALUES 
        (test_user_1, test_salon_1, 'owner'),
        (test_user_2, test_salon_2, 'owner');
    
    -- Test client isolation (should only see own salon's clients)
    -- This will fail if RLS is not working correctly
    PERFORM assert_salon_isolation();
    
    RAISE NOTICE 'Multi-tenant isolation test passed';
END $$;
EOF

psql "$SUPABASE_DB_URL" -f /tmp/rls-test.sql || exit 1

# 5. Performance optimization
log "⚡ Applying performance optimizations..."

# Update table statistics
supabase db rpc analyze_tables

# Check for missing indexes
supabase db rpc check_performance_indexes

# 6. Edge Functions deployment
log "🌐 Deploying Edge Functions..."

# Deploy daily reports function
supabase functions deploy daily-reports-generator --debug

# Deploy receipt email function
supabase functions deploy send-receipt-email --debug

# 7. Post-deployment validation
log "🔍 Running post-deployment validation..."

# Test database connectivity
supabase db test --debug

# Validate cultural compliance in database
cat > /tmp/cultural-test.sql << 'EOF'
-- Validate Japanese cultural compliance in database
SELECT 
    table_name,
    column_name,
    data_type
FROM information_schema.columns
WHERE table_schema = 'public'
    AND (column_name LIKE '%customer%' 
         OR column_name LIKE '%client%' 
         OR column_name LIKE '%user%')
    AND table_name NOT IN ('auth.users');
    
-- Should return no results - we use お客様 terminology
EOF

CULTURAL_VIOLATIONS=$(psql "$SUPABASE_DB_URL" -t -f /tmp/cultural-test.sql | wc -l)
if [[ $CULTURAL_VIOLATIONS -gt 0 ]]; then
    log "❌ Cultural compliance violations found in database schema"
    exit 1
fi

log "🎉 Database deployment completed successfully!"
log "📊 Database URL: $SUPABASE_URL"
log "🔒 RLS policies: Active and validated"
log "⚡ Performance: Optimized"
log "🎌 Cultural compliance: 100%"
```

### 4.2 RLS Policy Validation

```sql
-- scripts/validate-rls-policies.sql
-- Comprehensive RLS validation for multi-tenant isolation

-- Test 1: Salon isolation for clients table
DO $$
DECLARE
    salon1_id UUID := gen_random_uuid();
    salon2_id UUID := gen_random_uuid();
    user1_id UUID := gen_random_uuid();
    user2_id UUID := gen_random_uuid();
    client_count INTEGER;
BEGIN
    -- Setup test data
    INSERT INTO salons (id, name) VALUES 
        (salon1_id, 'Test Salon 1'),
        (salon2_id, 'Test Salon 2');
        
    INSERT INTO users (id, salon_id, role) VALUES 
        (user1_id, salon1_id, 'owner'),
        (user2_id, salon2_id, 'owner');
        
    INSERT INTO clients (salon_id, family_name, given_name) VALUES 
        (salon1_id, '田中', '太郎'),
        (salon2_id, '佐藤', '花子');
    
    -- Test isolation: User 1 should only see Salon 1's clients
    SET request.jwt.claims = json_build_object(
        'sub', user1_id::text,
        'salon_id', salon1_id::text
    )::text;
    
    SELECT COUNT(*) INTO client_count FROM clients;
    
    IF client_count != 1 THEN
        RAISE EXCEPTION 'RLS isolation failed: Expected 1 client, got %', client_count;
    END IF;
    
    RAISE NOTICE '✅ RLS isolation test passed';
    
    -- Cleanup
    DELETE FROM clients WHERE salon_id IN (salon1_id, salon2_id);
    DELETE FROM users WHERE id IN (user1_id, user2_id);
    DELETE FROM salons WHERE id IN (salon1_id, salon2_id);
END $$;

-- Test 2: Cross-tenant data leakage prevention
DO $$
DECLARE
    salon_a UUID := gen_random_uuid();
    salon_b UUID := gen_random_uuid();
    user_a UUID := gen_random_uuid();
    leaked_data INTEGER;
BEGIN
    -- Setup cross-tenant scenario
    INSERT INTO salons (id, name) VALUES 
        (salon_a, 'Salon A'),
        (salon_b, 'Salon B');
        
    INSERT INTO users (id, salon_id, role) VALUES 
        (user_a, salon_a, 'staff');
        
    INSERT INTO appointments (salon_id, client_name, service_name) VALUES 
        (salon_b, '秘密のお客様', 'VIP Service');
    
    -- User A should NOT see Salon B's appointments
    SET request.jwt.claims = json_build_object(
        'sub', user_a::text,
        'salon_id', salon_a::text
    )::text;
    
    SELECT COUNT(*) INTO leaked_data FROM appointments 
    WHERE client_name = '秘密のお客様';
    
    IF leaked_data > 0 THEN
        RAISE EXCEPTION 'Data leakage detected: User saw % cross-tenant records', leaked_data;
    END IF;
    
    RAISE NOTICE '✅ Cross-tenant isolation test passed';
    
    -- Cleanup
    DELETE FROM appointments WHERE salon_id IN (salon_a, salon_b);
    DELETE FROM users WHERE id = user_a;
    DELETE FROM salons WHERE id IN (salon_a, salon_b);
END $$;

-- Test 3: Performance validation for RLS queries
EXPLAIN (ANALYZE, BUFFERS) 
SELECT * FROM clients 
WHERE salon_id = auth.jwt() ->> 'salon_id'
LIMIT 100;

-- Should use index scan, not sequential scan
-- Query execution time should be < 10ms for 10K records
```

---

## 🌍 5. Environment Configuration Management

### 5.1 Environment Matrix

```yaml
environments:
  development:
    purpose: "Local development with mock data"
    database: "Local Supabase instance"
    auth_bypass: true  # Development convenience
    japanese_strict: false  # Allow mixed terminology for dev
    performance_monitoring: false
    
  staging:
    purpose: "Pre-production validation"
    database: "Supabase staging project"
    auth_bypass: false
    japanese_strict: true  # Full cultural compliance
    performance_monitoring: true
    
  production:
    purpose: "Live salon operations"
    database: "Supabase production project"
    auth_bypass: false  # NEVER bypass in production
    japanese_strict: true  # Zero tolerance
    performance_monitoring: true
    error_tracking: true
    cultural_monitoring: true
```

### 5.2 Configuration Validation Scripts

```bash
#!/bin/bash
# scripts/validate-environment.sh - Environment validation

ENVIRONMENT=${1:-development}

validate_admin_config() {
    echo "🌐 Validating Admin Portal configuration for $ENVIRONMENT..."
    
    case $ENVIRONMENT in
        production)
            if [[ "$NEXT_PUBLIC_AUTH_BYPASS" == "true" ]]; then
                echo "❌ CRITICAL: Auth bypass enabled in production!"
                exit 1
            fi
            
            if [[ -z "$NEXT_PUBLIC_SUPABASE_URL" ]]; then
                echo "❌ CRITICAL: Missing Supabase URL"
                exit 1
            fi
            
            echo "✅ Production configuration validated"
            ;;
        staging)
            if [[ "$NEXT_PUBLIC_AUTH_BYPASS" == "true" ]]; then
                echo "⚠️  WARNING: Auth bypass in staging (should be false)"
            fi
            echo "✅ Staging configuration validated"
            ;;
        development)
            echo "✅ Development configuration validated"
            ;;
    esac
}

validate_tablet_config() {
    echo "📱 Validating Tablet App configuration for $ENVIRONMENT..."
    
    # Check app.config.js for proper environment settings
    node -e "
        const config = require('./app.config.js');
        const env = '$ENVIRONMENT';
        
        if (env === 'production' && config.expo.extra?.authBypass === true) {
            console.error('❌ CRITICAL: Auth bypass in production tablet app');
            process.exit(1);
        }
        
        if (!config.expo.extra?.supabaseUrl) {
            console.error('❌ CRITICAL: Missing Supabase URL in tablet config');
            process.exit(1);
        }
        
        console.log('✅ Tablet configuration validated');
    "
}

validate_database_config() {
    echo "🗄️ Validating Database configuration for $ENVIRONMENT..."
    
    # Test database connection
    supabase status || exit 1
    
    # Validate RLS is enabled
    RLS_COUNT=$(supabase db rpc count_rls_policies)
    if [[ $RLS_COUNT -lt 10 ]]; then
        echo "❌ CRITICAL: Insufficient RLS policies ($RLS_COUNT found)"
        exit 1
    fi
    
    echo "✅ Database configuration validated ($RLS_COUNT RLS policies active)"
}

# Run all validations
validate_admin_config
validate_tablet_config
validate_database_config

echo "🎉 Environment $ENVIRONMENT validated successfully!"
```

---

## 🔄 6. CI/CD Pipeline Setup

### 6.1 GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: SalonXJP Deployment Pipeline

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '18'
  DEPLOYMENT_ENVIRONMENT: ${{ github.ref == 'refs/heads/main' && 'production' || 'staging' }}

jobs:
  # Job 1: Validation & Testing
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: TypeScript validation
        run: npm run type-check
      
      - name: Japanese cultural compliance tests
        run: npm run test:cultural
        
      - name: BSM scenario validation
        run: npm run test:bsm
      
      - name: Performance benchmarks
        run: npm run test:performance
      
      - name: Security audit
        run: npm audit --audit-level high

  # Job 2: Admin Portal Deployment
  deploy-admin:
    needs: validate
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
        
      - name: Build admin portal
        run: npm run build:admin
        
      - name: Deploy to Render
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
        run: ./scripts/deploy-admin.sh

  # Job 3: Database Migration
  migrate-database:
    needs: validate
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Supabase CLI
        uses: supabase/setup-cli@v1
        
      - name: Apply database migrations
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
          SUPABASE_DB_PASSWORD: ${{ secrets.SUPABASE_DB_PASSWORD }}
        run: ./scripts/deploy-database.sh production

  # Job 4: Edge Functions Deployment
  deploy-functions:
    needs: [validate, migrate-database]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Supabase CLI
        uses: supabase/setup-cli@v1
        
      - name: Deploy Edge Functions
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
        run: |
          supabase functions deploy daily-reports-generator
          supabase functions deploy send-receipt-email

  # Job 5: Post-deployment validation
  validate-deployment:
    needs: [deploy-admin, migrate-database, deploy-functions]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Health check
        run: |
          curl -f https://salonx-admin-production.onrender.com/api/health
          
      - name: Cultural compliance check
        run: |
          response=$(curl -s https://salonx-admin-production.onrender.com/api/health/cultural)
          if ! echo "$response" | grep -q "お客様"; then
            echo "❌ Cultural compliance check failed"
            exit 1
          fi
          echo "✅ Cultural compliance validated"
      
      - name: Performance validation
        run: |
          load_time=$(curl -w "%{time_total}" -o /dev/null -s https://salonx-admin-production.onrender.com)
          if (( $(echo "$load_time > 2.0" | bc -l) )); then
            echo "❌ Page load time exceeded 2s: ${load_time}s"
            exit 1
          fi
          echo "✅ Performance target met: ${load_time}s"
```

### 6.2 Quality Gates Configuration

```yaml
# .github/quality-gates.yml
quality_gates:
  code_quality:
    typescript_strict: true
    no_any_types: true
    eslint_errors: 0
    eslint_warnings: 0
    
  testing:
    unit_test_coverage: 90  # 90% minimum
    cultural_compliance: 100  # 100% お客様 usage
    bsm_scenarios: 100  # All 156 BSM scenarios pass
    performance_benchmarks: 100  # All targets met
    
  security:
    vulnerability_scan: "no-high-critical"
    rls_policies: "all-enabled"
    multi_tenant_isolation: "perfect"
    
  performance:
    admin_page_load: 2000  # < 2s
    tablet_cold_start: 3000  # < 3s
    database_queries: 100  # < 100ms
    
  cultural_compliance:
    japanese_terminology: 100  # 100% accuracy
    currency_formatting: 100  # ¥ with 税込
    date_formatting: 100  # YYYY年MM月DD日
    keigo_compliance: 100  # Proper politeness levels
```

---

## 📊 7. Production Monitoring & Alerting

### 7.1 Performance Monitoring Dashboard

```typescript
// lib/monitoring/ProductionDashboard.ts
export class ProductionMonitoringDashboard {
  private metrics: Map<string, number> = new Map()
  
  // Performance metrics tracking
  trackPageLoad(page: string, duration: number) {
    this.metrics.set(`page_load_${page}`, duration)
    
    // Alert if page load exceeds 2s
    if (duration > 2000) {
      this.sendAlert({
        type: 'performance',
        severity: 'warning',
        message: `Page ${page} loaded in ${duration}ms (target: <2000ms)`,
        timestamp: new Date().toISOString()
      })
    }
  }
  
  // Cultural compliance monitoring
  validateCulturalCompliance(text: string, context: string) {
    const forbiddenTerms = ['顧客', 'customer', 'user', 'client']
    const violations = forbiddenTerms.filter(term => 
      text.toLowerCase().includes(term.toLowerCase())
    )
    
    if (violations.length > 0) {
      this.sendAlert({
        type: 'cultural',
        severity: 'critical',
        message: `Cultural compliance violation in ${context}: ${violations.join(', ')}`,
        details: { text, violations },
        timestamp: new Date().toISOString()
      })
    }
  }
  
  // Multi-tenant isolation monitoring
  validateTenantIsolation(query: string, userId: string, expectedSalonId: string) {
    // Log all data access for audit
    console.log({
      event: 'data_access',
      user_id: userId,
      expected_salon_id: expectedSalonId,
      query: query,
      timestamp: new Date().toISOString()
    })
    
    // Validate salon_id is included in all queries
    if (!query.includes('salon_id') && !query.includes('RLS')) {
      this.sendAlert({
        type: 'security',
        severity: 'critical',
        message: 'Potential RLS bypass detected',
        details: { query, userId, expectedSalonId },
        timestamp: new Date().toISOString()
      })
    }
  }
  
  private async sendAlert(alert: any) {
    // Send to multiple channels for critical alerts
    if (alert.severity === 'critical') {
      await Promise.all([
        this.sendToSlack(alert),
        this.sendToEmail(alert),
        this.sendToPagerDuty(alert)
      ])
    } else {
      await this.sendToSlack(alert)
    }
  }
}
```

### 7.2 Alerting Configuration

```yaml
# monitoring/alerts.yml
alerting_rules:
  performance_alerts:
    - name: "slow_page_load"
      condition: "page_load_time > 2000"
      severity: "warning"
      message: "Page load time exceeded 2s target"
      
    - name: "high_error_rate"
      condition: "error_rate > 1%"
      severity: "critical"
      message: "Error rate exceeded 1% threshold"
      
    - name: "low_availability"
      condition: "availability < 99.5%"
      severity: "critical"
      message: "Service availability below 99.5%"
  
  cultural_alerts:
    - name: "terminology_violation"
      condition: "forbidden_terms_detected"
      severity: "critical"
      message: "Japanese cultural compliance violation detected"
      escalation: "immediate"
      
    - name: "currency_formatting"
      condition: "incorrect_currency_format"
      severity: "warning"
      message: "Currency not displayed as ¥ with 税込"
      
    - name: "keigo_compliance"
      condition: "inappropriate_politeness"
      severity: "warning"
      message: "Keigo politeness level inappropriate"
  
  security_alerts:
    - name: "rls_bypass_attempt"
      condition: "query_without_salon_filter"
      severity: "critical"
      message: "Potential RLS bypass detected"
      escalation: "immediate"
      
    - name: "cross_tenant_access"
      condition: "salon_boundary_violation"
      severity: "critical"
      message: "Cross-tenant data access attempt"
      escalation: "immediate"
      
    - name: "auth_bypass_production"
      condition: "auth_bypass_enabled && environment == production"
      severity: "critical"
      message: "Authentication bypass enabled in production"
      escalation: "immediate"
  
  business_alerts:
    - name: "transaction_failure_spike"
      condition: "transaction_failure_rate > 5%"
      severity: "warning"
      message: "High transaction failure rate detected"
      
    - name: "appointment_sync_delay"
      condition: "appointment_sync_latency > 1000"
      severity: "warning"
      message: "Appointment synchronization delayed"

notification_channels:
  slack:
    webhook_url: "${SLACK_WEBHOOK_URL}"
    channels:
      critical: "#salonx-critical-alerts"
      warning: "#salonx-alerts"
      cultural: "#salonx-cultural-compliance"
      
  email:
    smtp_config:
      host: "smtp.gmail.com"
      port: 587
      user: "alerts@salonxjp.com"
    recipients:
      critical: ["devops@salonxjp.com", "cto@salonxjp.com"]
      cultural: ["cultural-team@salonxjp.com"]
      
  pagerduty:
    service_key: "${PAGERDUTY_SERVICE_KEY}"
    escalation_policy: "salonx-production-escalation"
```

---

## 🔄 8. Rollback & Recovery Procedures

### 8.1 Automated Rollback System

```bash
#!/bin/bash
# scripts/emergency-rollback.sh - Emergency rollback procedures

set -euo pipefail

COMPONENT=${1:-all}  # admin, tablet, database, all
ROLLBACK_TARGET=${2:-previous}  # previous, specific-version, timestamp
EMERGENCY_CONTACT="devops@salonxjp.com"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
    # Also send to monitoring
    curl -X POST "$MONITORING_WEBHOOK" -d "{\"message\": \"$1\", \"timestamp\": \"$(date -u +%Y-%m-%dT%H:%M:%SZ)\"}"
}

emergency_notification() {
    local message="$1"
    
    # Send immediate notifications
    curl -X POST "$SLACK_EMERGENCY_WEBHOOK" \
        -d "{\"text\": \"🚨 EMERGENCY ROLLBACK: $message\", \"channel\": \"#salonx-emergencies\"}"
    
    # Email notification
    echo "$message" | mail -s "🚨 SalonX Emergency Rollback" "$EMERGENCY_CONTACT"
}

rollback_admin_portal() {
    log "🔄 Rolling back Admin Portal..."
    
    if [[ -n "${RENDER_API_KEY:-}" ]]; then
        # Get previous successful deployment
        PREVIOUS_DEPLOY=$(curl -s \
            -H "Authorization: Bearer $RENDER_API_KEY" \
            "https://api.render.com/v1/services/salonx-admin-production/deploys?limit=10" | \
            jq -r '.[] | select(.status == "live") | .id' | head -2 | tail -1)
        
        if [[ -n "$PREVIOUS_DEPLOY" ]]; then
            log "⏪ Rolling back to deployment: $PREVIOUS_DEPLOY"
            
            # Trigger rollback
            curl -X POST \
                -H "Authorization: Bearer $RENDER_API_KEY" \
                "https://api.render.com/v1/services/salonx-admin-production/deploys/$PREVIOUS_DEPLOY/rollback"
            
            log "✅ Admin Portal rollback initiated"
        else
            log "❌ No previous deployment found for rollback"
            exit 1
        fi
    else
        log "❌ Missing Render API key - manual rollback required"
        exit 1
    fi
}

rollback_database() {
    log "🗄️ Rolling back database..."
    
    case $ROLLBACK_TARGET in
        previous)
            # Rollback to previous migration
            LAST_MIGRATION=$(supabase migration list | tail -2 | head -1 | awk '{print $1}')
            log "⏪ Rolling back to migration: $LAST_MIGRATION"
            supabase migration down --target "$LAST_MIGRATION"
            ;;
        timestamp)
            # Point-in-time recovery (requires timestamp)
            if [[ -z "${ROLLBACK_TIMESTAMP:-}" ]]; then
                log "❌ Timestamp required for PITR rollback"
                exit 1
            fi
            
            log "⏪ Performing point-in-time recovery to: $ROLLBACK_TIMESTAMP"
            # Note: PITR requires Supabase support for production databases
            log "⚠️  PITR requires manual intervention through Supabase dashboard"
            ;;
    esac
}

rollback_edge_functions() {
    log "🌐 Rolling back Edge Functions..."
    
    # Redeploy functions from previous commit
    PREVIOUS_COMMIT=$(git log --oneline -2 | tail -1 | awk '{print $1}')
    
    git checkout "$PREVIOUS_COMMIT" -- supabase/functions/
    
    supabase functions deploy daily-reports-generator
    supabase functions deploy send-receipt-email
    
    git checkout HEAD -- supabase/functions/
    
    log "✅ Edge Functions rolled back to commit: $PREVIOUS_COMMIT"
}

validate_rollback() {
    log "🔍 Validating rollback success..."
    
    # Health checks
    if ! curl -f https://salonx-admin-production.onrender.com/api/health; then
        log "❌ Admin Portal health check failed after rollback"
        return 1
    fi
    
    # Database connectivity
    if ! supabase db test; then
        log "❌ Database connectivity test failed after rollback"
        return 1
    fi
    
    # Cultural compliance check
    response=$(curl -s https://salonx-admin-production.onrender.com/api/health/cultural)
    if ! echo "$response" | grep -q "お客様"; then
        log "❌ Cultural compliance check failed after rollback"
        return 1
    fi
    
    log "✅ Rollback validation successful"
    return 0
}

# Main rollback execution
case $COMPONENT in
    admin)
        rollback_admin_portal
        ;;
    database)
        rollback_database
        ;;
    functions)
        rollback_edge_functions
        ;;
    all)
        rollback_admin_portal
        rollback_edge_functions
        # Database rollback requires manual approval for production
        log "⚠️  Database rollback requires manual approval - skipping"
        ;;
    *)
        log "❌ Invalid component: $COMPONENT (options: admin, database, functions, all)"
        exit 1
        ;;
esac

# Validate rollback
if validate_rollback; then
    emergency_notification "Rollback completed successfully for $COMPONENT"
    log "🎉 Emergency rollback completed successfully"
else
    emergency_notification "Rollback validation failed for $COMPONENT - manual intervention required"
    log "❌ Rollback validation failed - manual intervention required"
    exit 1
fi
```

### 8.2 Recovery Procedures

```bash
#!/bin/bash
# scripts/disaster-recovery.sh - Comprehensive disaster recovery

RECOVERY_TYPE=${1:-full}  # partial, full, data-only
BACKUP_SOURCE=${2:-latest}  # latest, timestamp, manual

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
}

# Full system recovery procedure
full_system_recovery() {
    log "🚨 Starting full system recovery..."
    
    # 1. Restore database from backup
    log "📂 Restoring database from backup..."
    
    if [[ "$BACKUP_SOURCE" == "latest" ]]; then
        # Use Supabase automatic backup restoration
        log "⏪ Restoring from latest automatic backup..."
        # Note: Requires Supabase dashboard intervention for production
        log "📞 Contact Supabase support for backup restoration"
    fi
    
    # 2. Redeploy applications
    log "🚀 Redeploying applications..."
    
    # Admin portal
    ./scripts/deploy-admin.sh production
    
    # Edge functions
    ./scripts/deploy-database.sh production
    
    # 3. Validate cultural compliance
    log "🎌 Validating cultural compliance..."
    npm run test:cultural:production
    
    # 4. Performance validation
    log "⚡ Running performance validation..."
    npm run test:performance:production
    
    # 5. Multi-tenant isolation check
    log "🔒 Validating multi-tenant isolation..."
    ./scripts/validate-rls-policies.sh production
    
    log "✅ Full system recovery completed"
}

# Data integrity validation
validate_data_integrity() {
    log "🔍 Validating data integrity post-recovery..."
    
    # Check for data corruption
    psql "$SUPABASE_DB_URL" << 'EOF'
-- Validate referential integrity
DO $$
BEGIN
    -- Check for orphaned clients
    IF EXISTS (
        SELECT 1 FROM clients c
        LEFT JOIN salons s ON c.salon_id = s.id
        WHERE s.id IS NULL
    ) THEN
        RAISE EXCEPTION 'Data integrity violation: Orphaned clients detected';
    END IF;
    
    -- Check for orphaned appointments
    IF EXISTS (
        SELECT 1 FROM appointments a
        LEFT JOIN clients c ON a.client_id = c.id
        WHERE c.id IS NULL
    ) THEN
        RAISE EXCEPTION 'Data integrity violation: Orphaned appointments detected';
    END IF;
    
    -- Validate cultural compliance in data
    IF EXISTS (
        SELECT 1 FROM clients
        WHERE customer_name ~ '(customer|client|user)'
    ) THEN
        RAISE EXCEPTION 'Cultural compliance violation: Forbidden terminology in data';
    END IF;
    
    RAISE NOTICE 'Data integrity validation passed';
END $$;
EOF
    
    log "✅ Data integrity validation completed"
}

# Execute recovery based on type
case $RECOVERY_TYPE in
    full)
        full_system_recovery
        validate_data_integrity
        ;;
    partial)
        log "⚠️  Partial recovery - specify component to recover"
        ;;
    data-only)
        log "📂 Data-only recovery not yet implemented"
        ;;
    *)
        log "❌ Invalid recovery type: $RECOVERY_TYPE"
        exit 1
        ;;
esac
```

---

## ✅ 9. Production Validation Checklist

### 9.1 Pre-Deployment Validation

```yaml
pre_deployment_checklist:
  code_quality:
    - [ ] All TypeScript errors resolved (zero 'any' types)
    - [ ] ESLint passing with zero errors/warnings
    - [ ] All tests passing (>90% coverage)
    - [ ] Security vulnerabilities addressed
    - [ ] Performance benchmarks met
    
  japanese_cultural_compliance:
    - [ ] 100% お客様 terminology usage validated
    - [ ] Currency formatting: ¥ with 税込 notation
    - [ ] Date formatting: YYYY年MM月DD日
    - [ ] Error messages in appropriate keigo
    - [ ] No forbidden terms (顧客, customer, client, user)
    
  security_validation:
    - [ ] RLS policies enabled on all tables
    - [ ] Multi-tenant isolation tested and verified
    - [ ] Authentication bypass disabled in production
    - [ ] Sensitive data properly encrypted
    - [ ] API endpoints secured
    
  performance_validation:
    - [ ] Admin portal loads in <2s
    - [ ] Database queries execute in <100ms
    - [ ] Tablet app cold start in <3s
    - [ ] Real-time sync latency <500ms
    - [ ] Memory usage optimized
    
  database_validation:
    - [ ] All migrations applied successfully
    - [ ] RLS policies active and tested
    - [ ] Indexes optimized for performance
    - [ ] Edge Functions deployed and functional
    - [ ] Backup strategy configured
```

### 9.2 Post-Deployment Validation

```bash
#!/bin/bash
# scripts/production-validation.sh - Comprehensive post-deployment validation

set -euo pipefail

VALIDATION_LOG="logs/production-validation-$(date +%Y%m%d-%H%M%S).log"

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1" | tee -a "$VALIDATION_LOG"
}

# Health check validation
validate_health_endpoints() {
    log "🏥 Validating health endpoints..."
    
    # Admin portal health
    if curl -f https://admin.salonxjp.com/api/health; then
        log "✅ Admin portal health check passed"
    else
        log "❌ Admin portal health check failed"
        return 1
    fi
    
    # Database connectivity
    if curl -f https://admin.salonxjp.com/api/health/database; then
        log "✅ Database connectivity validated"
    else
        log "❌ Database connectivity failed"
        return 1
    fi
    
    # Edge Functions
    if curl -f https://admin.salonxjp.com/api/health/functions; then
        log "✅ Edge Functions operational"
    else
        log "❌ Edge Functions validation failed"
        return 1
    fi
}

# Cultural compliance validation
validate_cultural_compliance() {
    log "🎌 Validating cultural compliance in production..."
    
    # Test Japanese terminology
    response=$(curl -s https://admin.salonxjp.com/api/health/cultural)
    
    if echo "$response" | grep -q "お客様"; then
        log "✅ お客様 terminology validated"
    else
        log "❌ Cultural compliance failed - お客様 not found"
        return 1
    fi
    
    # Test currency formatting
    currency_response=$(curl -s https://admin.salonxjp.com/api/test/currency-format)
    
    if echo "$currency_response" | grep -q "¥.*税込"; then
        log "✅ Currency formatting validated (¥ with 税込)"
    else
        log "❌ Currency formatting incorrect"
        return 1
    fi
    
    # Test date formatting
    date_response=$(curl -s https://admin.salonxjp.com/api/test/date-format)
    
    if echo "$date_response" | grep -qE "[0-9]{4}年[0-9]{1,2}月[0-9]{1,2}日"; then
        log "✅ Date formatting validated (YYYY年MM月DD日)"
    else
        log "❌ Date formatting incorrect"
        return 1
    fi
}

# Performance validation
validate_performance() {
    log "⚡ Validating performance metrics..."
    
    # Page load time test
    load_time=$(curl -w "%{time_total}" -o /dev/null -s https://admin.salonxjp.com)
    
    if (( $(echo "$load_time < 2.0" | bc -l) )); then
        log "✅ Page load time: ${load_time}s (target: <2s)"
    else
        log "❌ Page load time exceeded: ${load_time}s"
        return 1
    fi
    
    # API response time test
    api_time=$(curl -w "%{time_total}" -o /dev/null -s https://admin.salonxjp.com/api/health)
    
    if (( $(echo "$api_time < 0.2" | bc -l) )); then
        log "✅ API response time: ${api_time}s (target: <0.2s)"
    else
        log "❌ API response time exceeded: ${api_time}s"
        return 1
    fi
}

# Multi-tenant isolation validation
validate_tenant_isolation() {
    log "🔒 Validating multi-tenant isolation..."
    
    # Test RLS policies (requires API endpoint)
    rls_test=$(curl -s https://admin.salonxjp.com/api/test/rls-isolation)
    
    if echo "$rls_test" | grep -q "isolation_verified"; then
        log "✅ Multi-tenant isolation validated"
    else
        log "❌ Multi-tenant isolation validation failed"
        return 1
    fi
}

# Security validation
validate_security() {
    log "🛡️ Validating security configuration..."
    
    # Check security headers
    headers_check=$(curl -I https://admin.salonxjp.com 2>/dev/null | grep -c "X-Frame-Options\|X-Content-Type-Options\|Strict-Transport-Security")
    
    if [[ $headers_check -ge 3 ]]; then
        log "✅ Security headers present"
    else
        log "❌ Missing security headers"
        return 1
    fi
    
    # Verify HTTPS redirect
    http_redirect=$(curl -I http://admin.salonxjp.com 2>/dev/null | grep -c "Location.*https")
    
    if [[ $http_redirect -ge 1 ]]; then
        log "✅ HTTPS redirect configured"
    else
        log "❌ HTTPS redirect not configured"
        return 1
    fi
}

# Execute all validations
main() {
    log "🚀 Starting production validation suite..."
    
    validate_health_endpoints || exit 1
    validate_cultural_compliance || exit 1
    validate_performance || exit 1
    validate_tenant_isolation || exit 1
    validate_security || exit 1
    
    log "🎉 All production validations passed!"
    log "📊 Validation report saved to: $VALIDATION_LOG"
    
    # Send success notification
    curl -X POST "$SLACK_WEBHOOK" \
        -d "{\"text\": \"✅ Production deployment validated successfully\", \"channel\": \"#salonx-deployments\"}"
}

main "$@"
```

---

## 🔧 10. Maintenance & Updates

### 10.1 Regular Maintenance Schedule

```yaml
maintenance_schedule:
  daily:
    - Database performance monitoring
    - Error log analysis
    - Cultural compliance alerts review
    - Security scan updates
    
  weekly:
    - Performance benchmark review
    - Database optimization (VACUUM, ANALYZE)
    - Backup validation
    - Dependency security updates
    
  monthly:
    - Comprehensive performance review
    - Cultural compliance audit
    - Multi-tenant isolation assessment
    - Disaster recovery drill
    
  quarterly:
    - Security penetration testing
    - Architecture review
    - Performance optimization planning
    - Business continuity planning
```

### 10.2 Update Deployment Strategy

```bash
#!/bin/bash
# scripts/maintenance-update.sh - Regular maintenance updates

UPDATE_TYPE=${1:-patch}  # patch, minor, major
MAINTENANCE_WINDOW=${2:-low-traffic}  # low-traffic, scheduled, emergency

log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $1"
}

# Determine optimal maintenance window (JST - Japan Standard Time)
get_maintenance_window() {
    current_hour_jst=$(TZ='Asia/Tokyo' date +%H)
    
    # Optimal window: 2-6 AM JST (lowest salon activity)
    if [[ $current_hour_jst -ge 2 && $current_hour_jst -le 6 ]]; then
        echo "optimal"
    elif [[ $current_hour_jst -ge 23 || $current_hour_jst -le 1 ]]; then
        echo "acceptable"
    else
        echo "high-traffic"
    fi
}

# Security updates (can be applied during business hours)
apply_security_updates() {
    log "🔒 Applying security updates..."
    
    # Update dependencies
    npm audit fix --force
    
    # Apply security patches
    npm update --depth=0
    
    # Validate security
    npm audit --audit-level high
    
    log "✅ Security updates applied"
}

# Performance optimizations
apply_performance_updates() {
    log "⚡ Applying performance optimizations..."
    
    # Database optimization
    supabase db rpc analyze_performance
    supabase db rpc vacuum_analyze
    
    # Update performance monitoring
    curl -X POST "$PERFORMANCE_API/update-benchmarks"
    
    log "✅ Performance optimizations applied"
}

# Cultural compliance updates
update_cultural_compliance() {
    log "🎌 Updating cultural compliance rules..."
    
    # Update terminology validation
    npm run update:cultural-terms
    
    # Validate existing content
    npm run test:cultural:audit
    
    log "✅ Cultural compliance updated"
}

# Execute maintenance based on type
case $UPDATE_TYPE in
    patch)
        apply_security_updates
        apply_performance_updates
        ;;
    minor)
        # Includes new features - requires testing window
        window=$(get_maintenance_window)
        if [[ "$window" != "high-traffic" ]]; then
            apply_security_updates
            apply_performance_updates
            update_cultural_compliance
            
            # Deploy updates
            ./scripts/deploy-admin.sh staging
            ./scripts/deploy-database.sh staging
        else
            log "⏰ High traffic period - scheduling maintenance for optimal window"
            # Schedule for 3 AM JST
            echo "0 3 * * * $0 $UPDATE_TYPE low-traffic" | crontab -
        fi
        ;;
    major)
        log "⚠️  Major updates require manual review and approval"
        log "📋 Create deployment plan and schedule maintenance window"
        ;;
esac
```

---

## 📋 11. Emergency Procedures & Contacts

### 11.1 Escalation Matrix

```yaml
emergency_contacts:
  level_1_critical:
    description: "System down, data loss, security breach"
    contacts:
      - role: "DevOps Lead"
        name: "Primary Contact"
        email: "devops@salonxjp.com"
        phone: "+81-XX-XXXX-XXXX"
        availability: "24/7"
        
      - role: "CTO"
        name: "Secondary Contact"  
        email: "cto@salonxjp.com"
        phone: "+81-XX-XXXX-XXXX"
        availability: "24/7"
  
  level_2_high:
    description: "Performance degradation, cultural compliance violations"
    contacts:
      - role: "Engineering Manager"
        email: "engineering@salonxjp.com"
        availability: "Business hours + on-call rotation"
        
      - role: "Cultural Compliance Officer"
        email: "cultural@salonxjp.com"
        availability: "Business hours"
  
  level_3_medium:
    description: "Feature issues, minor performance problems"
    contacts:
      - role: "Development Team"
        email: "dev@salonxjp.com"
        availability: "Business hours"
        
      - role: "QA Team"
        email: "qa@salonxjp.com"
        availability: "Business hours"

emergency_procedures:
  system_outage:
    immediate_actions:
      - "Activate emergency rollback procedures"
      - "Notify all Level 1 contacts"
      - "Post status update to status page"
      - "Begin root cause analysis"
    
    communication_plan:
      - "Update status page every 15 minutes"
      - "Send customer notifications if outage >30 minutes"
      - "Prepare detailed incident report"
  
  security_incident:
    immediate_actions:
      - "Isolate affected systems"
      - "Preserve evidence/logs"
      - "Notify security team and CTO"
      - "Begin security assessment"
    
    investigation_steps:
      - "Analyze access logs"
      - "Check multi-tenant isolation"
      - "Validate data integrity"
      - "Document security impact"
  
  cultural_compliance_violation:
    immediate_actions:
      - "Document violation details"
      - "Assess customer impact"
      - "Prepare corrective measures"
      - "Notify cultural compliance officer"
    
    corrective_measures:
      - "Update content immediately"
      - "Retrain team on standards"
      - "Review approval processes"
      - "Implement additional validations"
```

### 11.2 Communication Templates

```yaml
incident_communication_templates:
  system_outage:
    status_page: |
      🚨 Service Disruption Notice
      
      We are currently experiencing technical difficulties with the SalonX system.
      Our engineering team is actively working to resolve the issue.
      
      Affected Services: [List services]
      Estimated Resolution: [Time estimate]
      
      We apologize for the inconvenience and will provide updates every 15 minutes.
      
  security_incident:
    customer_notification: |
      重要なセキュリティ通知 - Important Security Notice
      
      SalonX システムにおいて、セキュリティインシデントが発生いたしました。
      We have identified a security incident affecting the SalonX system.
      
      お客様のデータの安全性を最優先に対応しております。
      We are prioritizing the security of your data above all else.
      
      詳細については追ってご連絡いたします。
      We will provide additional details as our investigation progresses.
      
  cultural_compliance:
    correction_notice: |
      文化的配慮に関する修正のお知らせ
      
      この度、当システム内の表記において、
      日本の文化的配慮に欠ける内容がございました。
      
      直ちに修正を行い、再発防止策を実施いたします。
      
      お客様にご迷惑をおかけし、深くお詫び申し上げます。
```

---

## 🎯 Success Metrics & KPIs

### 12.1 Deployment Success Metrics

```yaml
deployment_kpis:
  reliability:
    deployment_success_rate: ">99.5%"
    rollback_frequency: "<1% of deployments"
    mean_time_to_recovery: "<5 minutes"
    zero_downtime_achievement: "100%"
    
  performance:
    admin_portal_load_time: "<2s (95th percentile)"
    tablet_app_cold_start: "<3s on iPad Mini"
    database_query_time: "<100ms average"
    real_time_sync_latency: "<500ms"
    
  cultural_compliance:
    terminology_accuracy: "100% (お客様 usage)"
    currency_format_compliance: "100% (¥ with 税込)"
    date_format_compliance: "100% (YYYY年MM月DD日)"
    keigo_appropriateness: "100%"
    
  security:
    multi_tenant_isolation: "Perfect (zero cross-tenant access)"
    rls_policy_coverage: "100% of tables"
    security_scan_pass_rate: "100%"
    vulnerability_remediation: "<24 hours"
    
  business_continuity:
    availability_target: "99.9% uptime"
    backup_success_rate: "100%"
    disaster_recovery_rto: "<1 hour"
    disaster_recovery_rpo: "<15 minutes"
```

### 12.2 Monitoring Dashboard

```typescript
// lib/monitoring/DeploymentDashboard.ts
export class DeploymentDashboard {
  private metrics = {
    deployments: {
      total: 0,
      successful: 0,
      failed: 0,
      rolledBack: 0
    },
    performance: {
      adminPortalLoadTime: [],
      tabletColdStart: [],
      databaseQueryTime: [],
      realtimeSyncLatency: []
    },
    cultural: {
      terminologyViolations: 0,
      currencyFormatErrors: 0,
      dateFormatErrors: 0,
      keigoViolations: 0
    },
    security: {
      rlsPolicyViolations: 0,
      crossTenantAttempts: 0,
      authBypassAttempts: 0,
      vulnerabilitiesFound: 0
    }
  }
  
  // Real-time deployment monitoring
  trackDeployment(deployment: DeploymentEvent) {
    this.metrics.deployments.total++
    
    if (deployment.status === 'success') {
      this.metrics.deployments.successful++
    } else if (deployment.status === 'failed') {
      this.metrics.deployments.failed++
    } else if (deployment.status === 'rolled_back') {
      this.metrics.deployments.rolledBack++
    }
    
    // Calculate success rate
    const successRate = (this.metrics.deployments.successful / this.metrics.deployments.total) * 100
    
    // Alert if success rate drops below 99.5%
    if (successRate < 99.5) {
      this.sendAlert({
        type: 'deployment_reliability',
        severity: 'critical',
        message: `Deployment success rate dropped to ${successRate.toFixed(1)}%`,
        threshold: 99.5,
        actual: successRate
      })
    }
  }
  
  // Generate deployment report
  generateReport() {
    return {
      summary: {
        totalDeployments: this.metrics.deployments.total,
        successRate: (this.metrics.deployments.successful / this.metrics.deployments.total) * 100,
        failureRate: (this.metrics.deployments.failed / this.metrics.deployments.total) * 100,
        rollbackRate: (this.metrics.deployments.rolledBack / this.metrics.deployments.total) * 100
      },
      performance: {
        averageLoadTime: this.calculateAverage(this.metrics.performance.adminPortalLoadTime),
        averageColdStart: this.calculateAverage(this.metrics.performance.tabletColdStart),
        averageQueryTime: this.calculateAverage(this.metrics.performance.databaseQueryTime)
      },
      compliance: {
        culturalComplianceScore: this.calculateCulturalScore(),
        securityComplianceScore: this.calculateSecurityScore()
      }
    }
  }
  
  private calculateCulturalScore(): number {
    const totalViolations = 
      this.metrics.cultural.terminologyViolations +
      this.metrics.cultural.currencyFormatErrors +
      this.metrics.cultural.dateFormatErrors +
      this.metrics.cultural.keigoViolations
    
    // 100% compliance required - any violation reduces score significantly
    return totalViolations === 0 ? 100 : Math.max(0, 100 - (totalViolations * 25))
  }
  
  private calculateSecurityScore(): number {
    const totalViolations =
      this.metrics.security.rlsPolicyViolations +
      this.metrics.security.crossTenantAttempts +
      this.metrics.security.authBypassAttempts +
      this.metrics.security.vulnerabilitiesFound
    
    return totalViolations === 0 ? 100 : Math.max(0, 100 - (totalViolations * 20))
  }
}
```

---

## 🎉 Conclusion

This comprehensive deployment master guide provides the complete framework for deploying and maintaining the SalonXJP multi-tenant salon management system with zero-downtime, perfect cultural compliance, and enterprise-grade reliability.

**Key Success Factors:**

1. **Zero-Downtime Deployments**: Blue-green strategies with automated rollback
2. **Cultural Compliance**: 100% Japanese terminology validation with zero tolerance
3. **Multi-Tenant Security**: Perfect salon_id isolation with comprehensive RLS policies
4. **Performance Excellence**: Sub-2s admin loads, sub-3s tablet starts, sub-100ms queries
5. **Professional Standards**: Zero Marvel references with business-focused naming
6. **Comprehensive Monitoring**: Real-time performance, cultural, and security validation

**Production-Ready Architecture:**
- Admin Portal: Next.js 14 on Render with auto-scaling
- Tablet App: React Native with App Store distribution
- Database: Supabase Cloud with multi-tenant RLS
- Monitoring: Real-time alerts with escalation procedures
- Recovery: Automated rollback with disaster recovery

This guide ensures the SalonXJP system meets the highest standards for Japanese business operations while maintaining enterprise-grade reliability and security throughout its production lifecycle.

**Remember**: Every deployment must pass all validation gates - cultural compliance, performance benchmarks, security audits, and multi-tenant isolation verification. No exceptions.