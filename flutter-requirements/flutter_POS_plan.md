# Flutter POS Tablet App Development Plan (REVISED)

## SalonX Japanese Beauty Salon System

**Version**: 2.0 (Bulletproof Edition)
**Duration**: 14-16 weeks (realistic timeline)
**Platform**: Flutter 3.16.0 (iPad + Android tablets)
**Architecture**: Clean Architecture + Riverpod + Supabase + Drift

---

## 🎯 Executive Summary

This revised plan addresses critical gaps identified in review:

- **Extended timeline** from 10 to 16 weeks for quality delivery
- **Comprehensive offline-first architecture** with detailed sync strategy
- **Continuous testing** integrated into every phase
- **Early hardware procurement** and integration testing
- **Performance monitoring** from day one
- **Robust error handling** and crash reporting

---

## 📋 Pre-Development Phase (Week 0)

**Goal**: Risk mitigation and critical validations

### Critical Tasks:

1. **Hardware Procurement**
   - Order Star Micronics mPOP (model 39650110)
   - Acquire test iPads and Android tablets
   - Set up barcode scanner hardware

2. **Proof of Concepts**
   - Build offline sync engine prototype
   - Test Star Micronics SDK integration
   - Validate Supabase RLS performance

3. **Technical Documentation**
   - Design data synchronization architecture
   - Define conflict resolution strategy
   - Create BSM test scenarios (156 cases)

4. **Environment Setup**
   - Configure development machines
   - Set up CI/CD pipeline with GitHub Actions
   - Install Sentry for error tracking

---

## Phase 1: Foundation & Infrastructure (Weeks 1-2)

**Goal**: Robust foundation with monitoring and testing

### Week 1 - Core Infrastructure

```yaml
deliverables:
  - Flutter project with clean architecture
  - Drift database schema with sync tables
  - Supabase project with RLS policies
  - Error reporting (Sentry) integration
  - Performance monitoring setup

testing:
  - Unit tests for database layer (>90% coverage)
  - RLS policy validation tests
  - Performance baseline measurements
```

### Week 2 - Design System & Localization

```yaml
deliverables:
  - Orange/White theme implementation
  - Japanese typography (Noto Sans JP)
  - Core UI components library
  - Japanese localization with proper keigo
  - Responsive tablet layouts

testing:
  - Widget tests for all components
  - Golden tests for design consistency
  - Japanese compliance validation
```

### Data Sync Architecture (Critical Component)

```dart
// Sync Queue Implementation
class SyncQueue {
  // Outbox table in Drift
  @DataClassName('SyncOperation')
  class SyncOperations extends Table {
    IntColumn get id => integer().autoIncrement()();
    TextColumn get operationType => text()(); // CREATE, UPDATE, DELETE
    TextColumn get tableName => text()();
    TextColumn get recordId => text()();
    TextColumn get payload => text()(); // JSON
    DateTimeColumn get createdAt => dateTime()();
    IntColumn get retryCount => integer().withDefault(const Constant(0))();
    BoolColumn get isSynced => boolean().withDefault(const Constant(false))();
  }

  // Conflict resolution with timestamps
  Future<void> resolveConflict(LocalRecord local, RemoteRecord remote) async {
    if (local.updatedAt.isAfter(remote.updatedAt)) {
      // Local wins - push to remote
      await pushToRemote(local);
    } else {
      // Remote wins - update local
      await updateLocal(remote);
      // Notify user of override
      NotificationService.show('データが更新されました');
    }
  }
}
```

---

## Phase 2: Authentication & Multi-tenancy (Weeks 3-4)

**Goal**: Secure, offline-capable authentication with perfect isolation

### Week 3 - Authentication System

```yaml
deliverables:
  - Supabase auth integration
  - Biometric authentication
  - Persistent session management
  - Offline authentication cache
  - Role-based access control

testing:
  - Auth flow integration tests
  - Session persistence tests
  - Offline auth validation
  - Security penetration tests
```

### Week 4 - Multi-tenant Architecture

```yaml
deliverables:
  - RLS policy implementation
  - Tenant context management
  - Salon switching for multi-location
  - Audit logging system
  - Data isolation verification

testing:
  - Multi-tenant isolation tests
  - Cross-tenant security validation
  - Audit trail verification
  - Performance under multi-tenant load
```

---

## Phase 3: Dashboard & Real-time (Weeks 5-6)

**Goal**: Responsive dashboard with optimized real-time updates

### Week 5 - Navigation & Layout

```yaml
deliverables:
  - Tablet-optimized sidebar navigation
  - Responsive layout system
  - go_router implementation
  - Offline mode indicators
  - User profile management

testing:
  - Navigation flow tests
  - Responsive layout tests
  - Portrait/landscape transition tests
  - Accessibility compliance
```

### Week 6 - Dashboard & Real-time

```yaml
deliverables:
  - Metric cards with calculations
  - Real-time Supabase subscriptions
  - Optimistic UI updates
  - Staff presence tracking
  - Performance monitoring dashboard

testing:
  - Real-time sync tests
  - Multi-device update tests
  - Performance profiling (60fps target)
  - Load testing with multiple connections
```

---

## Phase 4: Calendar & Appointments (Weeks 7-9)

**Goal**: Conflict-free appointment system with smooth UX

### Week 7 - Calendar Views

```yaml
deliverables:
  - Month/week/day calendar views
  - Staff filtering system
  - Time slot visualization
  - Japanese date formatting
  - Responsive calendar layouts

testing:
  - Calendar navigation tests
  - Date calculation tests
  - UI performance tests (60fps scrolling)
  - Golden tests for calendar states
```

### Week 8 - Appointment Management

```yaml
deliverables:
  - Appointment CRUD operations
  - Service selection with duration
  - Conflict detection algorithm
  - Drag-and-drop rescheduling
  - Walk-in appointment support

testing:
  - Conflict detection unit tests
  - Appointment flow integration tests
  - Concurrent booking tests
  - Drag-and-drop UI tests
```

### Week 9 - Sync & Notifications

```yaml
deliverables:
  - Real-time appointment sync
  - Offline appointment queue
  - Appointment reminders
  - Cancellation handling
  - Waitlist management

testing:
  - Offline/online sync tests
  - Notification delivery tests
  - Multi-device conflict resolution
  - End-to-end booking flows
```

---

## Phase 5: Client Management (Weeks 10-11)

**Goal**: Complete CRM with privacy-compliant data handling

### Week 10 - Client Database

```yaml
deliverables:
  - Fast client search (<200ms)
  - Client detail views with tabs
  - Visit history tracking
  - Tag system implementation
  - Duplicate prevention logic

testing:
  - Search performance tests
  - Large dataset tests (1000+ clients)
  - Japanese name search tests
  - Privacy compliance validation
```

### Week 11 - Photos & Notes

```yaml
deliverables:
  - Supabase Storage integration
  - Photo capture and compression
  - Before/after comparisons
  - Digital karute system
  - Note templates

testing:
  - Photo upload/download tests
  - Storage quota management tests
  - Note encryption validation
  - UI performance with images
```

---

## Phase 6: POS & Hardware (Weeks 12-13)

**Goal**: Robust POS with reliable hardware integration

### Week 12 - POS Interface

```yaml
deliverables:
  - Three-panel POS layout
  - Service/product selection
  - Discount management
  - Payment method selection
  - Calculator interface

testing:
  - POS flow integration tests
  - Calculation accuracy tests
  - UI responsiveness tests
  - Golden tests for POS states
```

### Week 13 - Hardware & Transactions

```yaml
deliverables:
  - Star Micronics mPOP integration
  - Receipt printing (Japanese format)
  - Cash drawer management
  - Barcode scanner integration
  - Atomic transaction processing

testing:
  - Hardware connectivity tests
  - Receipt printing validation
  - Transaction atomicity tests
  - Daily reconciliation tests
  - Failure recovery tests
```

---

## Phase 7: Inventory & Alerts (Week 14)

**Goal**: Real-time inventory with automated alerts

```yaml
deliverables:
  - Product management system
  - Barcode scanning for products
  - Stock movement tracking
  - Low stock alerts
  - Stock take functionality
  - Inventory reports

testing:
  - Stock calculation tests
  - Concurrent deduction tests
  - Alert trigger tests
  - Barcode scan accuracy tests
  - Inventory sync tests
```

---

## Phase 8: Testing & Optimization (Week 15)

**Goal**: Comprehensive testing and performance tuning

```yaml
deliverables:
  - Complete BSM test suite (156 scenarios)
  - Performance optimization
  - Memory leak fixes
  - App size reduction
  - Crash handling improvements

testing:
  - Full regression test suite
  - Load testing (100+ concurrent users)
  - Hardware stress testing
  - Security penetration testing
  - Japanese compliance validation
```

---

## Phase 9: UAT & Production (Week 16)

**Goal**: Production deployment with user validation

```yaml
deliverables:
  - User acceptance testing
  - Bug fixes from UAT
  - Production environment setup
  - Staff training materials
  - Deployment documentation
  - App Store preparation

testing:
  - UAT with real salon staff
  - Production smoke tests
  - Rollback procedure validation
  - Monitoring system verification
  - Final performance benchmarks
```

---

## 🔒 Critical Success Factors

### Performance Targets (Enhanced)

```yaml
startup:
  cold_start: < 2s (improved from 3s)
  warm_start: < 500ms

responsiveness:
  frame_rate: 60fps consistent
  ui_transitions: < 100ms
  search_results: < 200ms
  data_sync: < 500ms

memory:
  idle: < 150MB
  active: < 300MB
  peak: < 500MB
```

### Offline Capabilities

```yaml
core_features:
  - 100% functionality offline
  - Automatic sync queue
  - Conflict resolution
  - Clear offline indicators

sync_recovery:
  - < 30s to sync when online
  - Atomic sync operations
  - Automatic retry with backoff
  - User notification of conflicts
```

### Testing Coverage

```yaml
unit_tests: > 90%
widget_tests: > 80%
integration_tests: Critical paths
e2e_tests: 20 key scenarios
golden_tests: All screens
performance_tests: Continuous
```

---

## 🚨 Risk Mitigation Strategies

### High Priority Risks

1. **Hardware Integration**
   - Mitigation: Early procurement, continuous testing
   - Fallback: Software-only mode for non-critical features

2. **Offline Sync Complexity**
   - Mitigation: PoC in week 0, dedicated sync engineer
   - Fallback: Simplified last-write-wins with user alerts

3. **Timeline Slippage**
   - Mitigation: 2-week buffer, daily standups
   - Fallback: Phased release (core features first)

### Continuous Monitoring

```dart
// Performance tracking from day one
class PerformanceMonitor {
  static final _analytics = FirebaseAnalytics.instance;
  static final _sentry = Sentry.instance;

  static Future<T> track<T>(
    String operation,
    Future<T> Function() task,
  ) async {
    final stopwatch = Stopwatch()..start();

    try {
      final result = await task();
      final duration = stopwatch.elapsedMilliseconds;

      // Log to analytics
      _analytics.logEvent('performance', {
        'operation': operation,
        'duration_ms': duration,
        'success': true,
      });

      // Alert on slow operations
      if (duration > 200) {
        _sentry.captureMessage(
          'Slow operation: $operation took ${duration}ms',
          level: SentryLevel.warning,
        );
      }

      return result;
    } catch (error, stackTrace) {
      // Report errors
      _sentry.captureException(error, stackTrace);
      rethrow;
    }
  }
}
```

---

## 📊 Quality Gates

### Per-Phase Checklist

- [ ] Unit tests written and passing (>90%)
- [ ] Integration tests for critical paths
- [ ] Performance profiling completed
- [ ] Japanese compliance validated
- [ ] Security review passed
- [ ] Code review completed
- [ ] Documentation updated
- [ ] Demo to stakeholders

### Final Release Criteria

- [ ] All BSM scenarios passing (156/156)
- [ ] Performance targets met
- [ ] Zero critical bugs
- [ ] Hardware integration verified
- [ ] UAT sign-off received
- [ ] Production deployment tested
- [ ] Rollback plan validated
- [ ] Monitoring alerts configured

---

## 📁 Project Structure

```
salonx_pos/
├── lib/
│   ├── main.dart
│   ├── app.dart
│   ├── core/
│   │   ├── constants/
│   │   │   ├── app_colors.dart
│   │   │   ├── app_spacing.dart
│   │   │   └── app_text_styles.dart
│   │   ├── errors/
│   │   │   ├── failures.dart
│   │   │   └── exceptions.dart
│   │   ├── utils/
│   │   │   ├── formatters.dart
│   │   │   ├── validators.dart
│   │   │   └── japanese_utils.dart
│   │   └── widgets/
│   │       ├── buttons/
│   │       ├── inputs/
│   │       └── feedback/
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── data/
│   │   │   ├── domain/
│   │   │   └── presentation/
│   │   ├── calendar/
│   │   ├── clients/
│   │   ├── inventory/
│   │   ├── pos/
│   │   └── reports/
│   │
│   ├── infrastructure/
│   │   ├── database/
│   │   │   ├── drift/
│   │   │   └── dao/
│   │   ├── hardware/
│   │   │   ├── printer/
│   │   │   ├── scanner/
│   │   │   └── cash_drawer/
│   │   └── supabase/
│   │       ├── client.dart
│   │       └── realtime.dart
│   │
│   └── l10n/
│       └── app_ja.arb
│
├── test/
│   ├── unit/
│   ├── widget/
│   ├── integration/
│   └── fixtures/
│
├── test_driver/
│   └── e2e/
│
└── golden_test/
    └── goldens/
```

---

## 📦 Key Dependencies

```yaml
dependencies:
  # Core
  flutter: 3.16.0
  flutter_localizations:
    sdk: flutter

  # State Management
  flutter_riverpod: ^2.4.0
  riverpod_annotation: ^2.3.0

  # Navigation
  go_router: ^13.0.0

  # Database
  drift: ^2.14.0
  sqlite3_flutter_libs: ^0.5.0

  # Backend
  supabase_flutter: ^2.0.0

  # Networking
  dio: ^5.4.0
  retrofit: ^4.0.0

  # Serialization
  freezed_annotation: ^2.4.0
  json_annotation: ^4.8.0

  # Utilities
  collection: ^1.18.0
  intl: ^0.18.0

  # Hardware
  star_micronics: ^2.0.0 # Receipt printer
  camera: ^0.10.5 # Barcode scanner
  local_auth: ^2.1.0 # Biometric

  # UI Components
  flutter_slidable: ^3.0.0
  cached_network_image: ^3.3.0
  shimmer: ^3.0.0
  lottie: ^2.7.0

  # Monitoring
  sentry_flutter: ^7.14.0
  firebase_analytics: ^10.7.0

dev_dependencies:
  # Code Generation
  build_runner: ^2.4.0
  freezed: ^2.4.0
  json_serializable: ^6.7.0
  drift_dev: ^2.14.0
  riverpod_generator: ^2.3.0

  # Testing
  flutter_test:
    sdk: flutter
  mocktail: ^1.0.0
  patrol: ^3.3.0
  golden_toolkit: ^0.15.0

  # Linting
  very_good_analysis: ^5.1.0
```

---

## Summary of Improvements

This bulletproof plan addresses all critical concerns:

1. **Realistic timeline** extended to 16 weeks with buffers
2. **Detailed sync architecture** with conflict resolution
3. **Continuous testing** integrated into every phase
4. **Early hardware validation** in week 0
5. **Comprehensive monitoring** from day one
6. **Robust error handling** with Sentry integration
7. **Performance profiling** throughout development
8. **Clear quality gates** for each phase

The plan now provides a solid foundation for building a production-ready Flutter POS system that meets all technical requirements while maintaining Japanese cultural compliance.
