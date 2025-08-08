# SalonX Deployment Guide
## Production Deployment & Operations Manual

---

## Overview

This guide provides comprehensive instructions for deploying the SalonX POS tablet application to production, including environment setup, App Store submission, hardware configuration, and ongoing operations management.

---

## Pre-Deployment Checklist

### Code Quality Gates

```bash
# All checks must pass before deployment
✓ Flutter analyze: 0 issues
✓ Flutter test: 100% passing
✓ Code coverage: >80%
✓ Japanese compliance: 100%
✓ Security scan: No vulnerabilities
✓ Performance benchmarks: Met
✓ BSM scenarios: 156/156 passing
```

### Documentation Requirements

- [ ] API documentation complete
- [ ] User manual in Japanese
- [ ] Admin guide prepared
- [ ] Hardware setup guide
- [ ] Troubleshooting guide
- [ ] Release notes drafted

### Legal & Compliance

- [ ] Terms of Service updated
- [ ] Privacy Policy (APPI compliant)
- [ ] Software licenses verified
- [ ] Third-party attributions listed
- [ ] Export compliance checked

---

## Environment Configuration

### Development Environment

```yaml
# config/dev.yaml
environment: development
supabase:
  url: http://localhost:54321
  anon_key: ${DEV_SUPABASE_ANON_KEY}
  service_key: ${DEV_SUPABASE_SERVICE_KEY}

features:
  debug_mode: true
  mock_payments: true
  test_accounts: true
  
logging:
  level: debug
  console: true
  file: false
```

### Staging Environment

```yaml
# config/staging.yaml
environment: staging
supabase:
  url: https://staging-project.supabase.co
  anon_key: ${STAGING_SUPABASE_ANON_KEY}
  service_key: ${STAGING_SUPABASE_SERVICE_KEY}

features:
  debug_mode: false
  mock_payments: true
  test_accounts: false
  
logging:
  level: info
  console: false
  file: true
  sentry: true
```

### Production Environment

```yaml
# config/production.yaml
environment: production
supabase:
  url: https://prod-project.supabase.co
  anon_key: ${PROD_SUPABASE_ANON_KEY}
  service_key: ${PROD_SUPABASE_SERVICE_KEY}

features:
  debug_mode: false
  mock_payments: false
  test_accounts: false
  
logging:
  level: error
  console: false
  file: true
  sentry: true
  
monitoring:
  performance: true
  analytics: true
  crash_reporting: true
```

---

## Build & Release Process

### Flutter Build Configuration

```bash
# 1. Clean previous builds
flutter clean
rm -rf build/
rm -rf .dart_tool/

# 2. Get dependencies
flutter pub get

# 3. Generate code
flutter pub run build_runner build --delete-conflicting-outputs

# 4. Build for iOS (iPad only)
flutter build ios --release \
  --dart-define=ENVIRONMENT=production \
  --dart-define=SUPABASE_URL=$PROD_SUPABASE_URL \
  --dart-define=SUPABASE_ANON_KEY=$PROD_SUPABASE_ANON_KEY \
  --target-platform=ios-arm64 \
  --no-codesign

# 5. Archive for App Store
xcodebuild -workspace ios/Runner.xcworkspace \
  -scheme Runner \
  -configuration Release \
  -archivePath build/ios/archive/Runner.xcarchive \
  archive

# 6. Export IPA
xcodebuild -exportArchive \
  -archivePath build/ios/archive/Runner.xcarchive \
  -exportPath build/ios/ipa \
  -exportOptionsPlist ios/ExportOptions.plist
```

### Version Management

```dart
// pubspec.yaml
name: salonx
version: 1.0.0+1  # version+build_number

// Version naming convention
// Major.Minor.Patch+BuildNumber
// 1.0.0+1   - Initial release
// 1.0.1+2   - Bug fix
// 1.1.0+10  - Feature release
// 2.0.0+50  - Major release
```

---

## App Store Submission

### Apple Developer Account Setup

```yaml
account_requirements:
  type: Organization
  d_u_n_s: Required
  certificates:
    - iOS Distribution
    - Push Notification
  provisioning_profiles:
    - App Store Distribution
  app_id: com.salonx.pos
```

### App Store Connect Configuration

#### Basic Information
```yaml
app_name: "SalonX POS"
subtitle: "美容室向けPOSシステム"
category: Business
secondary_category: Productivity

bundle_id: com.salonx.pos
sku: SALONX_POS_2025

content_rights: No third-party content
made_for_kids: No
```

#### Localization (Japanese)
```yaml
japanese:
  name: "SalonX POS"
  subtitle: "美容室向けPOSシステム"
  description: |
    SalonX POSは、日本の美容室向けに特化した
    iPadベースのPOSシステムです。
    
    主な機能：
    • 予約管理
    • 顧客カルテ
    • 在庫管理
    • レジ機能
    • スタッフ管理
  
  keywords:
    - 美容室
    - POS
    - レジ
    - 予約管理
    - サロン管理
  
  support_url: https://salonx.jp/support
  privacy_url: https://salonx.jp/privacy
  marketing_url: https://salonx.jp
```

#### App Review Information
```yaml
review_contact:
  first_name: 太郎
  last_name: 山田
  email: review@salonx.jp
  phone: +81-3-1234-5678

demo_account:
  email: demo@salonx.jp
  password: ${DEMO_PASSWORD}
  notes: |
    Use demo salon account
    Test credit card: 4242-4242-4242-4242
    
review_notes: |
  This is a POS system for beauty salons.
  Requires iPad and Star mPOP printer.
  Japanese language only for MVP.
```

### Screenshots & App Preview

```yaml
screenshots:
  ipad_pro_12_9:
    - dashboard.png       # 2048 x 2732
    - calendar.png       # 2048 x 2732
    - customer_list.png  # 2048 x 2732
    - pos_screen.png     # 2048 x 2732
    - reports.png        # 2048 x 2732
    
app_preview:
  duration: 15-30 seconds
  format: .mp4
  resolution: 1200 x 1600
  features_shown:
    - Login flow
    - Dashboard overview
    - Appointment booking
    - Checkout process
```

### Submission Process

```bash
# 1. Validate app
xcrun altool --validate-app \
  -f build/ios/ipa/salonx.ipa \
  -t ios \
  --apiKey ${API_KEY} \
  --apiIssuer ${API_ISSUER}

# 2. Upload to App Store Connect
xcrun altool --upload-app \
  -f build/ios/ipa/salonx.ipa \
  -t ios \
  --apiKey ${API_KEY} \
  --apiIssuer ${API_ISSUER}

# 3. Submit for review via App Store Connect
```

---

## Supabase Production Setup

### Database Configuration

```sql
-- Production optimizations
ALTER DATABASE postgres SET statement_timeout = '30s';
ALTER DATABASE postgres SET idle_in_transaction_session_timeout = '60s';

-- Connection pooling
ALTER DATABASE postgres SET max_connections = 100;

-- Performance tuning
ALTER DATABASE postgres SET shared_buffers = '256MB';
ALTER DATABASE postgres SET effective_cache_size = '1GB';
ALTER DATABASE postgres SET work_mem = '4MB';

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_stat_statements";
```

### Security Configuration

```sql
-- RLS enforcement
ALTER TABLE salons ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Audit logging
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  table_name TEXT NOT NULL,
  operation TEXT NOT NULL,
  user_id UUID,
  salon_id UUID,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- API rate limiting
CREATE OR REPLACE FUNCTION check_rate_limit()
RETURNS TRIGGER AS $$
BEGIN
  -- Implement rate limiting logic
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
```

### Backup Strategy

```yaml
backup_configuration:
  frequency: Daily at 02:00 JST
  retention:
    daily: 7 days
    weekly: 4 weeks
    monthly: 12 months
  
  point_in_time_recovery: 7 days
  
  disaster_recovery:
    rpo: 1 hour  # Recovery Point Objective
    rto: 4 hours # Recovery Time Objective
```

---

## Hardware Setup

### Star mPOP Configuration

```typescript
interface StarMPOPSetup {
  model: 'mPOP FVP10';
  connection: 'Bluetooth';
  
  pairing: {
    1: 'Enable Bluetooth on iPad';
    2: 'Power on mPOP (hold power 3 seconds)';
    3: 'Press pair button on mPOP';
    4: 'Select "Star mPOP" in iPad Bluetooth settings';
    5: 'Enter PIN if prompted (default: 1234)';
  };
  
  settings: {
    paperWidth: 58;  // mm
    autocut: true;
    cashDrawer: {
      enabled: true;
      openOnPayment: true;
    };
    buzzer: {
      enabled: true;
      volume: 'medium';
    };
  };
}
```

### Network Requirements

```yaml
network_requirements:
  internet:
    minimum_speed: '10 Mbps'
    recommended: '50 Mbps'
    latency: '<100ms'
    
  wifi:
    standard: '802.11ac or newer'
    security: 'WPA2/WPA3'
    band: '5GHz recommended'
    
  ports:
    https: 443
    websocket: 443
    
  domains_whitelist:
    - '*.supabase.co'
    - '*.supabase.io'
    - 'salonx.jp'
    - 'api.stripe.com'  # Future
```

---

## Monitoring & Observability

### Application Monitoring

```dart
// Sentry configuration
import 'package:sentry_flutter/sentry_flutter.dart';

Future<void> main() async {
  await SentryFlutter.init(
    (options) {
      options.dsn = const String.fromEnvironment('SENTRY_DSN');
      options.environment = const String.fromEnvironment('ENVIRONMENT');
      options.tracesSampleRate = 0.2;
      options.attachScreenshot = true;
      options.attachViewHierarchy = true;
      
      // Japanese error grouping
      options.beforeSend = (event, hint) {
        // Group similar Japanese errors
        return event;
      };
    },
    appRunner: () => runApp(MyApp()),
  );
}
```

### Performance Monitoring

```dart
// Performance tracking
class PerformanceMonitor {
  static void trackScreenLoad(String screen) {
    final transaction = Sentry.startTransaction(
      'screen-load',
      'navigation',
    );
    
    // Track metrics
    transaction.setData('screen', screen);
    transaction.setMeasurement(
      'app.memory',
      ProcessInfo.currentRss / 1024 / 1024,
      unit: SentryMeasurementUnit.megabyte,
    );
    
    transaction.finish();
  }
  
  static void trackApiCall(String endpoint, Duration duration) {
    Sentry.metrics.timing(
      'api.response_time',
      value: duration.inMilliseconds,
      unit: DurationSentryMeasurementUnit.milliSecond,
      tags: {'endpoint': endpoint},
    );
  }
}
```

### Health Checks

```typescript
// API health check endpoint
app.get('/health', (req, res) => {
  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    checks: {
      database: checkDatabase(),
      storage: checkStorage(),
      cache: checkCache(),
      printer: checkPrinter(),
    }
  };
  
  const allHealthy = Object.values(health.checks)
    .every(check => check.status === 'healthy');
    
  res.status(allHealthy ? 200 : 503).json(health);
});
```

---

## Rollout Strategy

### Phased Rollout

```yaml
phase_1_pilot:
  duration: 2 weeks
  salons: 3
  features: Core MVP
  support: On-site
  
phase_2_beta:
  duration: 4 weeks
  salons: 10
  features: All MVP features
  support: Remote + chat
  
phase_3_general:
  duration: Ongoing
  salons: All
  features: Full release
  support: Standard
```

### Beta Testing Process

```yaml
beta_testing:
  recruitment:
    - Select diverse salon types
    - Different sizes (1-20 staff)
    - Various locations
    
  onboarding:
    - Hardware delivery
    - Setup assistance
    - Training session (2 hours)
    - Test data migration
    
  feedback_collection:
    - Daily check-ins (Week 1)
    - Weekly surveys
    - Bug reporting channel
    - Feature request tracking
    
  success_metrics:
    - <5 critical bugs
    - >90% feature adoption
    - <10 support tickets/salon
    - >4.0 satisfaction score
```

---

## Troubleshooting Guide

### Common Issues

```yaml
connection_issues:
  symptom: "Cannot connect to server"
  checks:
    - Internet connectivity
    - Supabase service status
    - API key validity
    - Network firewall
  solution: |
    1. Check WiFi connection
    2. Restart app
    3. Clear cache
    4. Contact support

printer_issues:
  symptom: "Printer not responding"
  checks:
    - Bluetooth enabled
    - Printer powered on
    - Paper loaded
    - Bluetooth pairing
  solution: |
    1. Re-pair Bluetooth
    2. Restart printer
    3. Update printer firmware
    4. Check paper roll

sync_issues:
  symptom: "Data not syncing"
  checks:
    - Online status
    - Sync queue
    - Conflict errors
    - Storage space
  solution: |
    1. Force sync
    2. Clear offline cache
    3. Re-login
    4. Contact support
```

### Support Escalation

```yaml
level_1_self_service:
  - In-app help
  - FAQ database
  - Video tutorials
  - Community forum

level_2_chat_support:
  - Business hours: 9:00-18:00 JST
  - Response time: <5 minutes
  - Languages: Japanese

level_3_phone_support:
  - Critical issues only
  - 24/7 availability
  - Response time: <30 minutes
  - Direct engineer access

level_4_on_site:
  - Hardware failures
  - Data recovery
  - Major incidents
  - Within 48 hours
```

---

## Post-Deployment Verification

### Smoke Tests

```bash
# Critical path testing
✓ User can login
✓ Dashboard loads
✓ Create appointment
✓ Process payment
✓ Print receipt
✓ Data syncs

# Performance verification
✓ App launch: <2 seconds
✓ Screen transition: <300ms
✓ Search response: <500ms
✓ Print time: <2 seconds
```

### Production Metrics

```yaml
monitoring_dashboard:
  real_time:
    - Active users
    - Transaction volume
    - Error rate
    - API latency
    
  daily_reports:
    - Total transactions
    - Revenue processed
    - New customers
    - System uptime
    
  alerts:
    - Error rate >1%
    - Response time >1s
    - Disk usage >80%
    - Failed transactions
```

---

## Maintenance Windows

### Scheduled Maintenance

```yaml
regular_maintenance:
  frequency: Monthly
  day: First Sunday
  time: 02:00-04:00 JST
  
  activities:
    - Security patches
    - Database optimization
    - Log rotation
    - Backup verification
    
  notification:
    - 1 week advance notice
    - 24 hour reminder
    - In-app banner
    - Email notification
```

### Emergency Procedures

```yaml
incident_response:
  severity_levels:
    P1: # Complete outage
      response: 15 minutes
      escalation: Immediate
      communication: Every 30 minutes
      
    P2: # Major feature broken
      response: 30 minutes
      escalation: 1 hour
      communication: Every hour
      
    P3: # Minor feature issue
      response: 2 hours
      escalation: 4 hours
      communication: Daily
      
    P4: # Cosmetic issue
      response: Next business day
      escalation: As needed
      communication: Weekly
```

---

## Security Operations

### Security Monitoring

```yaml
security_monitoring:
  authentication:
    - Failed login attempts
    - Unusual login locations
    - Session hijacking attempts
    
  authorization:
    - Privilege escalation
    - Unauthorized data access
    - RLS policy violations
    
  data_protection:
    - SQL injection attempts
    - XSS attempts
    - Data exfiltration
    
  compliance:
    - APPI violations
    - Audit log tampering
    - Consent management
```

### Incident Response Plan

```yaml
security_incident:
  detection:
    - Automated alerts
    - User reports
    - Security scans
    
  containment:
    - Isolate affected systems
    - Disable compromised accounts
    - Block malicious IPs
    
  investigation:
    - Analyze logs
    - Identify root cause
    - Assess impact
    
  recovery:
    - Patch vulnerabilities
    - Restore from backup
    - Reset credentials
    
  post_incident:
    - Document lessons learned
    - Update security measures
    - Notify affected users
    - Regulatory reporting
```

---

## Documentation Maintenance

### Keep Updated

- [ ] API documentation with each release
- [ ] User manual for new features
- [ ] Hardware compatibility list
- [ ] Known issues and workarounds
- [ ] Performance benchmarks
- [ ] Security advisories

### Version Control

```bash
docs/
├── v1.0.0/
│   ├── user-manual-ja.pdf
│   ├── admin-guide-ja.pdf
│   └── api-reference.md
├── v1.1.0/
│   ├── release-notes.md
│   ├── migration-guide.md
│   └── new-features.md
└── latest -> v1.1.0/
```

---

## Success Metrics

### Launch Success Criteria

- [ ] 3 pilot salons operational
- [ ] <1% crash rate
- [ ] >99.5% uptime
- [ ] <5 critical bugs
- [ ] >4.5/5 user satisfaction
- [ ] 100% Japanese compliance
- [ ] All BSM scenarios passing
- [ ] Hardware integration working

### Ongoing Success Metrics

- Monthly Active Users (MAU)
- Daily Active Users (DAU)
- Transaction success rate
- Average response time
- Customer satisfaction (CSAT)
- Net Promoter Score (NPS)
- Support ticket volume
- Feature adoption rate

---

## Contact Information

### Development Team
- Tech Lead: dev-lead@salonx.jp
- DevOps: devops@salonx.jp
- QA Lead: qa@salonx.jp

### Support Team
- Support: support@salonx.jp
- Emergency: emergency@salonx.jp
- Phone: 03-1234-5678

### External Partners
- Supabase Support: support@supabase.io
- Star Micronics: support@star-m.jp
- Apple Developer: developer.apple.com/support