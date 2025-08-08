# Phase 0: Pre-Development Week (Risk Mitigation & Validation)

## 🎯 Executive Summary

**Duration**: 5-7 days  
**Goal**: De-risk critical technical challenges before full development  
**Focus**: Offline sync engine, camera-based barcode scanning, Supabase RLS validation  
**Note**: Star Micronics SDK testing DEFERRED to Phase 6 (POS implementation)

---

## 📦 Hardware & Environment Strategy

### Hardware Procurement (Day 1)

- **Star Micronics mPOP**: Order for delivery (NO SDK testing in Phase 0)
- **Barcode Scanner**: Camera-based only - no hardware scanner needed
- **Test Devices**:
  - iPad 9th gen (primary)
  - Android tablet 10" (secondary)

### Development Environment

```yaml
flutter_version: 3.16.0
dart_version: 3.2.0
ide: VS Code or Android Studio
platforms:
  - iOS 12.0+ (iPad)
  - Android 21+ (tablets)
```

---

## 📅 Day-by-Day Implementation Plan

### Day 1: Foundation Setup

**Duration**: 8 hours

**Morning (4 hours)**

1. Configure Flutter development environment
2. Initialize project with clean architecture
3. Set up version control (Git)
4. Configure test devices

**Afternoon (4 hours)**

1. Set up CI/CD pipeline (GitHub Actions)
2. Configure Sentry error tracking
3. Install core dependencies
4. Order Star Micronics mPOP hardware

**Deliverables**:

- ✅ Development environment operational
- ✅ Basic Flutter project structure
- ✅ CI/CD pipeline running
- ✅ Hardware ordered (2-3 day shipping)

---

### Days 2-3: Offline Sync Engine PoC (CRITICAL)

**Duration**: 16 hours total

#### Database Schema Implementation

```dart
// Drift local database tables
@DataClassName('SyncOperation')
class SyncOperations extends Table {
  TextColumn get id => text()();
  TextColumn get salonId => text()();
  TextColumn get tableName => text()();
  TextColumn get operationType => text()(); // CREATE, UPDATE, DELETE
  TextColumn get recordId => text()();
  TextColumn get dataSnapshot => text()(); // JSON
  IntColumn get createdAt => integer()();
  IntColumn get retryCount => integer().withDefault(const Constant(0))();
  TextColumn get lastError => text().nullable()();
  TextColumn get status => text().withDefault(const Constant('PENDING'))();
  IntColumn get priority => integer().withDefault(const Constant(0))();

  @override
  Set<Column> get primaryKey => {id};
}

@DataClassName('SyncConflict')
class SyncConflicts extends Table {
  TextColumn get id => text()();
  TextColumn get syncOperationId => text().references(SyncOperations, #id)();
  TextColumn get localData => text()(); // JSON snapshot
  TextColumn get serverData => text()(); // JSON snapshot
  TextColumn get resolutionStrategy => text()();
  IntColumn get resolvedAt => integer().nullable()();
  BoolColumn get autoResolved => boolean().withDefault(const Constant(false))();
}
```

#### Conflict Resolution Implementation

```dart
class ConflictResolver {
  static final Map<String, ConflictResolution> tableStrategies = {
    'appointments': ConflictResolution.manualReview,
    'clients': ConflictResolution.fieldLevelMerge,
    'inventory': ConflictResolution.lastWriteWins,
    'pos_transactions': ConflictResolution.firstWriteWins,
  };

  // Priority levels from configuration
  static final Map<String, int> syncPriorities = {
    'pos_transactions': 100,  // Highest priority
    'appointments': 80,
    'clients': 60,
    'inventory': 40,
  };
}
```

#### Validation Tests (Day 3)

1. **Multi-tenant isolation** (CRITICAL)
   - Create 2 test salons
   - Verify zero data bleed between tenants
   - Confirm RLS policies work with sync

2. **Concurrent updates**
   - Two tablets update same record
   - Verify conflict resolution
   - Test field-level merge

3. **Network resilience**
   - 5-minute outage simulation
   - Exponential backoff verification
   - Queue persistence test

4. **Atomic transactions**
   - POS sale with inventory updates
   - Network failure during transaction
   - Verify all-or-nothing completion

**Success Criteria**:

- ✅ < 500ms sync latency when online
- ✅ Zero data loss during offline periods
- ✅ 100% tenant isolation verified
- ✅ Conflict resolution working correctly

---

### Day 4: Camera-Based Barcode Scanning

**Duration**: 8 hours

#### Implementation

```yaml
dependencies:
  google_mlkit_barcode_scanning: ^0.5.0
  camera: ^0.10.5

configuration:
  formats:
    - EAN-13 (JAN codes in Japan)
    - EAN-8
    - Code128
    - QR Code
```

#### Camera Scanner Service

```dart
class BarcodeScannerService {
  final barcodeScanner = BarcodeScanner(
    formats: [
      BarcodeFormat.ean13,  // Japanese JAN codes
      BarcodeFormat.ean8,
      BarcodeFormat.code128,
      BarcodeFormat.qrCode,
    ],
  );

  Stream<String> scanBarcode() async* {
    // ML Kit processing with performance optimization
    // Haptic feedback on successful scan
    // Duplicate prevention logic
    // Japanese UI overlay (バーコードをスキャン中...)
  }
}
```

#### Testing Scenarios

1. Scan speed validation (< 1 second)
2. Japanese barcode formats (JAN-13)
3. Low light conditions
4. Multiple barcode types
5. Cultural compliance (Japanese UI text)

**Deliverables**:

- ✅ Working camera scanner
- ✅ Japanese barcode support
- ✅ Performance < 1s scan time
- ✅ UI with Japanese text overlay

---

### Day 5: Supabase RLS Performance Validation

**Duration**: 8 hours

#### Test Scenarios

1. **Multi-tenant Query Isolation** (CRITICAL)

   ```sql
   -- Simulate 100 concurrent users from 10 different salons
   -- Monitor for any cross-tenant data leakage
   ```

2. **Performance Benchmarks**
   - Simple queries: < 50ms
   - Complex joins: < 200ms
   - Real-time updates: < 500ms
   - Batch operations: < 2s for 100 records

3. **Real-time Subscriptions**

   ```dart
   // Test real-time with RLS
   final channel = supabase
     .channel('appointments:$salonId')
     .on(PostgresChangeEvent.all, /* ... */);
   ```

4. **Cultural Data Handling**
   - Japanese date format: `YYYY年MM月DD日`
   - Currency format: `¥1,000`
   - Customer names with `様` honorific

**Validation Script**:

```dart
Future<void> validateRLSIsolation() async {
  // Create test data for 10 salons
  final salons = await createTestSalons(10);

  // Simulate concurrent operations
  final futures = salons.map((salon) async {
    final client = createSupabaseClient(salon.credentials);

    // Attempt to query all salons' data
    final result = await client
      .from('appointments')
      .select('*');

    // Verify only own salon data returned
    expect(result.every((r) => r['salon_id'] == salon.id), isTrue);
  });

  await Future.wait(futures);
}
```

---

### Days 6-7: Integration & Risk Assessment

**Duration**: 16 hours total

#### Day 6: End-to-End Integration

1. **Complete sync flow test**
   - Create appointment offline
   - Scan product barcode
   - Process sale transaction
   - Go online and verify sync

2. **Performance profiling**
   - Memory usage monitoring
   - Frame rate analysis (60fps target)
   - Battery consumption test

3. **Error recovery testing**
   - Partial sync failures
   - Auth token expiry
   - Network timeout handling

#### Day 7: Documentation & Go/No-Go Decision

**PoC Findings Report** (`docs/phase0-poc-report.md`)

```markdown
# Phase 0 PoC Findings Report

## Executive Summary

- Offline sync: ✅ PASSED
- Camera scanning: ✅ PASSED
- RLS performance: ✅ PASSED
- Overall risk level: LOW

## Key Metrics

- Sync latency: 450ms (target < 500ms)
- Scan speed: 0.8s (target < 1s)
- RLS queries: 45ms average (target < 50ms)
- Tenant isolation: 100% verified

## Architectural Decisions

1. Conflict resolution: Table-specific strategies
2. Sync priority: Transaction-first approach
3. Camera scanning: ML Kit selected over alternatives

## Risks & Mitigations

[Detailed risk analysis]

## Go/No-Go Recommendation

✅ PROCEED to Phase 1
```

---

## 🎯 Success Criteria Checklist

### Critical (Must Pass All)

- [ ] Offline sync engine functional
- [ ] Zero cross-tenant data leakage
- [ ] Atomic transaction integrity
- [ ] Conflict resolution working

### High Priority (Must Pass 80%)

- [ ] Camera scanning < 1s
- [ ] RLS queries < 200ms
- [ ] Network resilience proven
- [ ] Japanese format compliance

### Performance Targets

- [ ] Sync latency < 500ms
- [ ] Cold start < 3s
- [ ] 60fps UI maintained
- [ ] Memory < 150MB idle

---

## 🚨 Risk Mitigation Matrix

| Risk                      | Impact   | Mitigation           | Fallback              |
| ------------------------- | -------- | -------------------- | --------------------- |
| Offline sync complexity   | CRITICAL | Simplified PoC first | Server-side queue     |
| Camera scan performance   | HIGH     | ML Kit optimization  | Manual barcode entry  |
| RLS performance issues    | CRITICAL | Query optimization   | Client-side filtering |
| Sync maintenance overhead | MEDIUM   | Clean documentation  | Simplify architecture |

---

## 📁 Deliverables

### Directory Structure

```
phase0/
├── poc-sync-engine/          # Sync engine PoC code
├── poc-barcode-scanner/      # Camera scanner implementation
├── test-results/             # Performance benchmarks
├── docs/
│   ├── phase0-poc-report.md # Final findings report
│   ├── sync-architecture.md # Detailed sync design
│   └── risk-assessment.md   # Risk analysis
└── scripts/
    ├── rls-validation.dart   # RLS testing scripts
    └── performance-tests.dart # Benchmark scripts
```

### Status Tracking

- [ ] Day 1: Foundation Setup
- [ ] Days 2-3: Sync Engine PoC
- [ ] Day 4: Camera Scanning
- [ ] Day 5: RLS Validation
- [ ] Day 6: Integration
- [ ] Day 7: Assessment

---

## Summary

This Phase 0 plan focuses on validating the highest-risk technical challenges:

1. **Offline sync engine** with conflict resolution
2. **Camera-based barcode scanning** for inventory
3. **Supabase RLS performance** for multi-tenant security
4. **End-to-end integration** testing

The plan defers lower-risk implementations (Star Micronics SDK) to later phases while proving the core architecture works. Success criteria are clear and measurable, with comprehensive risk mitigation strategies.
