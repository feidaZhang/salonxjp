# SalonX Environment Setup & Configuration

## 📋 Overview

This guide provides comprehensive instructions for setting up development, staging, and production environments for SalonX, including secrets management, environment validation, and configuration best practices.

## 🏗️ Environment Architecture

```mermaid
graph LR
    subgraph "Development"
        DEV_LOCAL[Local Development]
        DEV_SUPABASE[Supabase Local]
        DEV_TABLET[Expo Dev Client]
    end

    subgraph "Staging"
        STG_RENDER[Render Preview]
        STG_SUPABASE[Supabase Staging]
        STG_TESTFLIGHT[TestFlight Beta]
    end

    subgraph "Production"
        PROD_RENDER[Render Production]
        PROD_SUPABASE[Supabase Production]
        PROD_APPSTORE[App Store]
    end

    DEV_LOCAL --> STG_RENDER
    STG_RENDER --> PROD_RENDER

    DEV_SUPABASE --> STG_SUPABASE
    STG_SUPABASE --> PROD_SUPABASE

    DEV_TABLET --> STG_TESTFLIGHT
    STG_TESTFLIGHT --> PROD_APPSTORE
```

## 🛠️ Development Environment Setup

### 1. Prerequisites Installation

```bash
# Node.js & Package Managers
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
nvm install 18
nvm use 18
npm install -g pnpm@8

# React Native Development (for Tablet)
npm install -g @expo/cli
npm install -g eas-cli

# Database Tools
npm install -g supabase@latest

# Code Quality Tools
npm install -g typescript@5
npm install -g eslint@8
npm install -g prettier@3
```

### 2. Local Environment Variables

```bash
# .env.local (Root)
NODE_ENV=development
NEXT_PUBLIC_ENV=development

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-local-service-role-key

# Development Bypass Features
NEXT_PUBLIC_AUTH_BYPASS=true
NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_SKIP_CULTURAL_VALIDATION=false  # Always validate culturally

# Logging & Debug
DEBUG=salonx:*
LOG_LEVEL=debug
ENABLE_QUERY_LOGGING=true

# Performance Monitoring (Disabled in Dev)
ENABLE_PERFORMANCE_MONITORING=false
ENABLE_ERROR_TRACKING=false
```

```bash
# apps/admin/.env.local
NEXT_PUBLIC_BASE_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api

# Development Email (Console Output)
EMAIL_PROVIDER=console
SENDGRID_API_KEY=disabled

# Development Authentication
NEXTAUTH_SECRET=your-dev-secret-32-chars-min
NEXTAUTH_URL=http://localhost:3000

# Japanese Localization
NEXT_PUBLIC_DEFAULT_LOCALE=ja
NEXT_PUBLIC_TIMEZONE=Asia/Tokyo
NEXT_PUBLIC_CURRENCY=JPY
```

```bash
# apps/tablet/.env
EXPO_PUBLIC_ENV=development
EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key

# Development Features
EXPO_PUBLIC_ENABLE_FLIPPER=true
EXPO_PUBLIC_ENABLE_DEV_MENU=true
EXPO_PUBLIC_MOCK_BIOMETRICS=true

# Performance
EXPO_PUBLIC_ENABLE_PERFORMANCE_MONITOR=true
EXPO_PUBLIC_LOG_LEVEL=debug
```

### 3. Local Supabase Setup

```bash
# Initialize Supabase locally
supabase init

# Start local services
supabase start

# Apply migrations
supabase db push

# Generate types
supabase gen types typescript --local > src/types/database.types.ts

# Seed development data
supabase db seed
```

### 4. Development Database Seed

```sql
-- supabase/seed.sql
-- Development test data for Japanese salon

-- Insert test salon
INSERT INTO salons (id, name, address, phone, status) VALUES (
  'dev-salon-001',
  'テストサロン',
  '{
    "postalCode": "100-0001",
    "prefecture": "東京都",
    "city": "千代田区",
    "addressLine1": "千代田1-1-1",
    "addressLine2": "テストビル1F"
  }',
  '03-1234-5678',
  'active'
);

-- Insert test users
INSERT INTO users (id, salon_id, email, family_name, given_name, role, is_active) VALUES
  ('dev-user-owner', 'dev-salon-001', 'owner@test.salon', '田中', '太郎', 'owner', true),
  ('dev-user-manager', 'dev-salon-001', 'manager@test.salon', '佐藤', '花子', 'manager', true),
  ('dev-user-staff', 'dev-salon-001', 'staff@test.salon', '鈴木', '次郎', 'staff', true);

-- Insert test clients
INSERT INTO clients (salon_id, family_name, given_name, email, phone, address) VALUES
  ('dev-salon-001', '山田', '美咲', 'yamada@example.com', '090-1234-5678',
   '{"postalCode": "150-0001", "prefecture": "東京都", "city": "渋谷区", "addressLine1": "渋谷1-1-1"}'),
  ('dev-salon-001', '高橋', '一郎', 'takahashi@example.com', '090-2345-6789',
   '{"postalCode": "160-0001", "prefecture": "東京都", "city": "新宿区", "addressLine1": "新宿1-1-1"}');

-- Insert test services
INSERT INTO services (salon_id, name, description, duration, price, category) VALUES
  ('dev-salon-001', 'カット', 'ベーシックカット', 60, 3300, 'hair'),
  ('dev-salon-001', 'カラー', 'フルカラー', 120, 8800, 'hair'),
  ('dev-salon-001', 'パーマ', 'デジタルパーマ', 180, 12100, 'hair'),
  ('dev-salon-001', 'トリートメント', 'スペシャルトリートメント', 30, 2200, 'treatment');

-- Insert test products
INSERT INTO products (salon_id, name, price, cost, stock_quantity, low_stock_threshold) VALUES
  ('dev-salon-001', 'シャンプー', 2200, 1100, 50, 10),
  ('dev-salon-001', 'コンディショナー', 2200, 1100, 45, 10),
  ('dev-salon-001', 'ヘアオイル', 3300, 1650, 30, 5);
```

### 5. Development Validation Scripts

```bash
#!/bin/bash
# scripts/validate-dev-environment.sh

set -euo pipefail

echo "🔍 Validating development environment..."

# Check Node.js version
node_version=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$node_version" -lt 18 ]; then
    echo "❌ Node.js version must be 18 or higher"
    exit 1
fi
echo "✅ Node.js version: $(node --version)"

# Check pnpm installation
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is not installed"
    exit 1
fi
echo "✅ pnpm version: $(pnpm --version)"

# Check Supabase CLI
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed"
    exit 1
fi
echo "✅ Supabase CLI version: $(supabase --version)"

# Check local Supabase status
if ! supabase status | grep -q "API URL"; then
    echo "❌ Local Supabase is not running"
    echo "Run: supabase start"
    exit 1
fi
echo "✅ Local Supabase is running"

# Check environment variables
required_vars=(
    "NEXT_PUBLIC_SUPABASE_URL"
    "NEXT_PUBLIC_SUPABASE_ANON_KEY"
    "SUPABASE_SERVICE_ROLE_KEY"
)

for var in "${required_vars[@]}"; do
    if [ -z "${!var:-}" ]; then
        echo "❌ Environment variable $var is not set"
        exit 1
    fi
done
echo "✅ Required environment variables are set"

# Test database connectivity
cd apps/admin
if ! npm run db:test-connection &> /dev/null; then
    echo "❌ Database connection test failed"
    exit 1
fi
echo "✅ Database connection successful"

# Run cultural compliance validation
if ! npm run test:cultural-quick &> /dev/null; then
    echo "❌ Cultural compliance tests failed"
    exit 1
fi
echo "✅ Cultural compliance validation passed"

echo "🎉 Development environment is ready!"
```

## 🎭 Staging Environment Configuration

### 1. Staging Environment Variables

```bash
# Render Environment Variables (Staging)
NODE_ENV=staging
NEXT_PUBLIC_ENV=staging

# Supabase Staging
NEXT_PUBLIC_SUPABASE_URL=https://staging-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=staging-anon-key
SUPABASE_SERVICE_ROLE_KEY=staging-service-role-key

# Staging-specific Features
NEXT_PUBLIC_ENABLE_DEBUG_TOOLS=true
NEXT_PUBLIC_SHOW_BUILD_INFO=true
NEXT_PUBLIC_PERFORMANCE_MONITORING=true

# External Services (Staging Keys)
SENDGRID_API_KEY=staging-sendgrid-key
SENTRY_DSN=staging-sentry-dsn

# Rate Limiting (Relaxed for Testing)
API_RATE_LIMIT=2000
API_RATE_WINDOW=60

# Japanese Localization
NEXT_PUBLIC_DEFAULT_LOCALE=ja
NEXT_PUBLIC_TIMEZONE=Asia/Tokyo
NEXT_PUBLIC_CURRENCY=JPY
```

### 2. Staging Deployment Configuration

```yaml
# .github/workflows/deploy-staging.yml
name: Deploy to Staging

on:
  push:
    branches: [develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: "npm"

      - name: Install dependencies
        run: |
          cd apps/admin
          npm ci

      - name: Type checking
        run: |
          cd apps/admin
          npm run type-check

      - name: Linting
        run: |
          cd apps/admin
          npm run lint

      - name: Cultural compliance tests
        run: |
          cd apps/admin
          npm run test:cultural

      - name: Unit tests
        run: |
          cd apps/admin
          npm run test:ci

      - name: Build application
        run: |
          cd apps/admin
          npm run build
        env:
          NEXT_PUBLIC_ENV: staging

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    steps:
      - name: Deploy to Render
        uses: render-deploy-action@v1.0.1
        with:
          service-id: ${{ secrets.RENDER_STAGING_SERVICE_ID }}
          api-key: ${{ secrets.RENDER_API_KEY }}
```

### 3. Staging Database Migration

```bash
#!/bin/bash
# scripts/deploy-staging-db.sh

set -euo pipefail

echo "📊 Deploying staging database..."

# Link to staging project
supabase link --project-ref $SUPABASE_STAGING_PROJECT_REF

# Run migrations
supabase db push --linked

# Seed staging data
supabase db seed --linked

# Generate updated types
supabase gen types typescript --linked > apps/admin/src/types/database.types.ts

# Validate RLS policies
echo "🔒 Validating RLS policies..."
supabase db test --linked

echo "✅ Staging database deployment complete"
```

## 🚀 Production Environment Configuration

### 1. Production Environment Variables

```bash
# Render Environment Variables (Production)
NODE_ENV=production
NEXT_PUBLIC_ENV=production

# Supabase Production
NEXT_PUBLIC_SUPABASE_URL=https://prod-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=prod-anon-key
SUPABASE_SERVICE_ROLE_KEY=prod-service-role-key  # SECRET

# Security Configuration
NEXT_PUBLIC_ENABLE_DEBUG_TOOLS=false
NEXT_PUBLIC_SHOW_BUILD_INFO=false
SESSION_TIMEOUT=28800  # 8 hours
JWT_EXPIRY=3600  # 1 hour

# External Services (Production Keys)
SENDGRID_API_KEY=prod-sendgrid-key  # SECRET
LINE_CHANNEL_ACCESS_TOKEN=prod-line-token  # SECRET
LINE_CHANNEL_SECRET=prod-line-secret  # SECRET

# Monitoring & Observability
SENTRY_DSN=prod-sentry-dsn  # SECRET
DATADOG_API_KEY=prod-datadog-key  # SECRET
NEW_RELIC_LICENSE_KEY=prod-newrelic-key  # SECRET

# Performance & Scaling
API_RATE_LIMIT=1000
API_RATE_WINDOW=60
ENABLE_CACHING=true
CACHE_TTL=300

# Domain Configuration
NEXT_PUBLIC_BASE_URL=https://admin.salonx.jp
NEXT_PUBLIC_ADMIN_DOMAIN=admin.salonx.jp
ALLOWED_ORIGINS=https://admin.salonx.jp,salonx://

# Japanese Business Configuration
NEXT_PUBLIC_DEFAULT_LOCALE=ja
NEXT_PUBLIC_TIMEZONE=Asia/Tokyo
NEXT_PUBLIC_CURRENCY=JPY
TAX_RATE=0.10  # 10% consumption tax
```

### 2. Secrets Management Strategy

```typescript
// lib/secrets.ts - Production secrets management
import { createClient } from "@supabase/supabase-js";

interface SecretsConfig {
  supabase: {
    url: string;
    anonKey: string;
    serviceRoleKey: string;
  };
  email: {
    sendgridApiKey: string;
    fromAddress: string;
  };
  line: {
    channelAccessToken: string;
    channelSecret: string;
  };
  monitoring: {
    sentryDsn: string;
    datadogApiKey: string;
  };
}

class SecretsManager {
  private static instance: SecretsManager;
  private secrets: SecretsConfig | null = null;

  private constructor() {}

  static getInstance(): SecretsManager {
    if (!SecretsManager.instance) {
      SecretsManager.instance = new SecretsManager();
    }
    return SecretsManager.instance;
  }

  async loadSecrets(): Promise<SecretsConfig> {
    if (this.secrets) return this.secrets;

    // In production, secrets come from environment variables
    if (process.env.NODE_ENV === "production") {
      this.secrets = {
        supabase: {
          url: this.requireEnv("NEXT_PUBLIC_SUPABASE_URL"),
          anonKey: this.requireEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
          serviceRoleKey: this.requireEnv("SUPABASE_SERVICE_ROLE_KEY"),
        },
        email: {
          sendgridApiKey: this.requireEnv("SENDGRID_API_KEY"),
          fromAddress: this.requireEnv("FROM_EMAIL_ADDRESS"),
        },
        line: {
          channelAccessToken: this.requireEnv("LINE_CHANNEL_ACCESS_TOKEN"),
          channelSecret: this.requireEnv("LINE_CHANNEL_SECRET"),
        },
        monitoring: {
          sentryDsn: this.requireEnv("SENTRY_DSN"),
          datadogApiKey: this.requireEnv("DATADOG_API_KEY"),
        },
      };
    } else {
      // Development/staging - load from local files or environment
      this.secrets = await this.loadDevelopmentSecrets();
    }

    return this.secrets;
  }

  private requireEnv(key: string): string {
    const value = process.env[key];
    if (!value) {
      throw new Error(`Required environment variable ${key} is not set`);
    }
    return value;
  }

  private async loadDevelopmentSecrets(): Promise<SecretsConfig> {
    // Development secrets from .env.local files
    return {
      supabase: {
        url: process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321",
        anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "dev-anon-key",
        serviceRoleKey:
          process.env.SUPABASE_SERVICE_ROLE_KEY || "dev-service-key",
      },
      email: {
        sendgridApiKey: "disabled",
        fromAddress: "dev@localhost",
      },
      line: {
        channelAccessToken: "disabled",
        channelSecret: "disabled",
      },
      monitoring: {
        sentryDsn: "",
        datadogApiKey: "",
      },
    };
  }

  getSupabaseConfig() {
    if (!this.secrets) throw new Error("Secrets not loaded");
    return this.secrets.supabase;
  }

  getEmailConfig() {
    if (!this.secrets) throw new Error("Secrets not loaded");
    return this.secrets.email;
  }
}

export const secretsManager = SecretsManager.getInstance();
```

### 3. Environment Validation

```typescript
// lib/environment-validation.ts
interface EnvironmentConfig {
  nodeEnv: "development" | "staging" | "production";
  supabaseUrl: string;
  baseUrl: string;
  enableDebugTools: boolean;
  enablePerformanceMonitoring: boolean;
  apiRateLimit: number;
  sessionTimeout: number;
}

class EnvironmentValidator {
  validate(): EnvironmentConfig {
    const nodeEnv = this.validateNodeEnv();

    return {
      nodeEnv,
      supabaseUrl: this.validateSupabaseUrl(),
      baseUrl: this.validateBaseUrl(),
      enableDebugTools: this.validateDebugTools(nodeEnv),
      enablePerformanceMonitoring: this.validatePerformanceMonitoring(nodeEnv),
      apiRateLimit: this.validateApiRateLimit(),
      sessionTimeout: this.validateSessionTimeout(),
    };
  }

  private validateNodeEnv(): "development" | "staging" | "production" {
    const nodeEnv = process.env.NODE_ENV;
    if (
      !nodeEnv ||
      !["development", "staging", "production"].includes(nodeEnv)
    ) {
      throw new Error("NODE_ENV must be development, staging, or production");
    }
    return nodeEnv as "development" | "staging" | "production";
  }

  private validateSupabaseUrl(): string {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!url) {
      throw new Error("NEXT_PUBLIC_SUPABASE_URL is required");
    }
    if (!url.startsWith("https://") && !url.startsWith("http://localhost")) {
      throw new Error("NEXT_PUBLIC_SUPABASE_URL must be HTTPS in production");
    }
    return url;
  }

  private validateBaseUrl(): string {
    const url = process.env.NEXT_PUBLIC_BASE_URL;
    if (!url) {
      throw new Error("NEXT_PUBLIC_BASE_URL is required");
    }
    return url;
  }

  private validateDebugTools(nodeEnv: string): boolean {
    if (nodeEnv === "production") {
      const debugEnabled =
        process.env.NEXT_PUBLIC_ENABLE_DEBUG_TOOLS === "true";
      if (debugEnabled) {
        console.warn("⚠️  Debug tools are enabled in production");
      }
      return false; // Force disable in production
    }
    return process.env.NEXT_PUBLIC_ENABLE_DEBUG_TOOLS === "true";
  }

  private validatePerformanceMonitoring(nodeEnv: string): boolean {
    return nodeEnv !== "development";
  }

  private validateApiRateLimit(): number {
    const limit = parseInt(process.env.API_RATE_LIMIT || "1000");
    if (limit < 100 || limit > 10000) {
      throw new Error("API_RATE_LIMIT must be between 100 and 10000");
    }
    return limit;
  }

  private validateSessionTimeout(): number {
    const timeout = parseInt(process.env.SESSION_TIMEOUT || "28800");
    if (timeout < 3600 || timeout > 86400) {
      throw new Error("SESSION_TIMEOUT must be between 1 hour and 24 hours");
    }
    return timeout;
  }

  validateCulturalCompliance() {
    const locale = process.env.NEXT_PUBLIC_DEFAULT_LOCALE;
    if (locale !== "ja") {
      throw new Error(
        'NEXT_PUBLIC_DEFAULT_LOCALE must be "ja" for Japanese compliance',
      );
    }

    const timezone = process.env.NEXT_PUBLIC_TIMEZONE;
    if (timezone !== "Asia/Tokyo") {
      throw new Error('NEXT_PUBLIC_TIMEZONE must be "Asia/Tokyo"');
    }

    const currency = process.env.NEXT_PUBLIC_CURRENCY;
    if (currency !== "JPY") {
      throw new Error('NEXT_PUBLIC_CURRENCY must be "JPY"');
    }
  }
}

// Initialize and validate environment on startup
const validator = new EnvironmentValidator();
export const environmentConfig = validator.validate();

// Validate Japanese cultural compliance
validator.validateCulturalCompliance();
```

### 4. Production Readiness Checklist

```bash
#!/bin/bash
# scripts/production-readiness-check.sh

set -euo pipefail

echo "🎯 Production Readiness Checklist"

# Environment validation
echo "🔍 Environment Validation"
node -e "require('./lib/environment-validation.js')" || exit 1
echo "✅ Environment configuration valid"

# Security checks
echo "🔒 Security Validation"
npm audit --audit-level=high || exit 1
echo "✅ No high severity vulnerabilities"

# Type checking
echo "📝 Type Safety"
cd apps/admin && npx tsc --noEmit || exit 1
cd ../tablet && npx tsc --noEmit || exit 1
echo "✅ No TypeScript errors"

# Test coverage
echo "🧪 Test Coverage"
cd apps/admin
coverage=$(npm run test:coverage --silent | grep "Lines" | awk '{print $3}' | sed 's/%//')
if [ "$coverage" -lt 90 ]; then
    echo "❌ Test coverage is $coverage%, minimum 90% required"
    exit 1
fi
echo "✅ Test coverage: $coverage%"

# Cultural compliance
echo "🎌 Cultural Compliance"
npm run test:cultural || exit 1
echo "✅ Cultural compliance validated"

# Performance benchmarks
echo "⚡ Performance Benchmarks"
npm run test:performance || exit 1
echo "✅ Performance benchmarks met"

# Database migration validation
echo "🗄️  Database Migration Validation"
supabase db test --linked || exit 1
echo "✅ Database migrations validated"

# Build test
echo "🏗️  Build Validation"
npm run build || exit 1
echo "✅ Production build successful"

echo "🎉 Production readiness check complete!"
echo "Ready for deployment to production 🚀"
```

## 🔧 Configuration Management

### 1. Feature Flags

```typescript
// lib/feature-flags.ts
interface FeatureFlags {
  enableBiometricAuth: boolean;
  enableLineIntegration: boolean;
  enableAdvancedReporting: boolean;
  enablePerformanceMonitoring: boolean;
  enableDebugMode: boolean;
  enableMaintenanceMode: boolean;
}

export const getFeatureFlags = (): FeatureFlags => {
  const env = process.env.NODE_ENV || "development";

  const flags: FeatureFlags = {
    enableBiometricAuth: process.env.NEXT_PUBLIC_ENABLE_BIOMETRIC === "true",
    enableLineIntegration: process.env.NEXT_PUBLIC_ENABLE_LINE === "true",
    enableAdvancedReporting: env !== "development",
    enablePerformanceMonitoring: env === "production",
    enableDebugMode: env === "development",
    enableMaintenanceMode: process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true",
  };

  // Validate flag combinations
  if (flags.enableDebugMode && env === "production") {
    console.warn("⚠️  Debug mode enabled in production");
  }

  return flags;
};

export const featureFlags = getFeatureFlags();
```

### 2. Runtime Configuration

```typescript
// lib/runtime-config.ts
interface RuntimeConfig {
  database: {
    maxConnections: number;
    queryTimeout: number;
    enableQueryLogging: boolean;
  };
  cache: {
    enabled: boolean;
    ttl: number;
    redisUrl?: string;
  };
  rateLimit: {
    windowMs: number;
    maxRequests: number;
    skipSuccessfulRequests: boolean;
  };
  monitoring: {
    enableMetrics: boolean;
    enableTracing: boolean;
    sampleRate: number;
  };
}

export const getRuntimeConfig = (): RuntimeConfig => {
  const env = process.env.NODE_ENV || "development";

  return {
    database: {
      maxConnections: parseInt(process.env.DB_MAX_CONNECTIONS || "20"),
      queryTimeout: parseInt(process.env.DB_QUERY_TIMEOUT || "30000"),
      enableQueryLogging:
        env === "development" || process.env.ENABLE_QUERY_LOGGING === "true",
    },
    cache: {
      enabled: process.env.ENABLE_CACHING === "true",
      ttl: parseInt(process.env.CACHE_TTL || "300"),
      redisUrl: process.env.REDIS_URL,
    },
    rateLimit: {
      windowMs: parseInt(process.env.API_RATE_WINDOW || "60") * 1000,
      maxRequests: parseInt(process.env.API_RATE_LIMIT || "1000"),
      skipSuccessfulRequests: false,
    },
    monitoring: {
      enableMetrics: env === "production",
      enableTracing: env === "production",
      sampleRate: parseFloat(process.env.MONITORING_SAMPLE_RATE || "0.1"),
    },
  };
};

export const runtimeConfig = getRuntimeConfig();
```

### 3. Environment-Specific Middleware

```typescript
// middleware/environment-middleware.ts
import { NextRequest, NextResponse } from "next/server";
import { environmentConfig, featureFlags } from "@/lib/environment-validation";

export function environmentMiddleware(request: NextRequest) {
  // Maintenance mode check
  if (featureFlags.enableMaintenanceMode) {
    if (!request.nextUrl.pathname.startsWith("/maintenance")) {
      return NextResponse.redirect(new URL("/maintenance", request.url));
    }
  }

  // Add environment headers
  const response = NextResponse.next();
  response.headers.set("X-Environment", environmentConfig.nodeEnv);
  response.headers.set("X-Build-Time", process.env.BUILD_TIME || "unknown");

  // Development-specific headers
  if (environmentConfig.nodeEnv === "development") {
    response.headers.set("X-Debug-Mode", "enabled");
    response.headers.set(
      "Cache-Control",
      "no-cache, no-store, must-revalidate",
    );
  }

  // Production security headers
  if (environmentConfig.nodeEnv === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains",
    );
    response.headers.set("X-Content-Type-Options", "nosniff");
    response.headers.set("X-Frame-Options", "DENY");
  }

  return response;
}
```

This comprehensive environment setup guide ensures proper configuration management across all deployment stages while maintaining Japanese cultural compliance and security best practices.
