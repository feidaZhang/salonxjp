# SalonX POS Flutter - Phase 0 PoC

**Version**: 1.0.0  
**Phase**: 0 (Pre-Development Risk Mitigation)  
**Target**: Japanese Beauty Salons  
**Platform**: Flutter (iOS + Android Tablets)

---

## 🎯 Phase 0 Objectives

This is the **Phase 0 Proof of Concept** for the SalonX POS system, focusing on validating the highest-risk technical challenges before full development:

1. **Offline Sync Engine** - Conflict resolution and multi-tenant isolation
2. **Camera Barcode Scanner** - Japanese barcode formats (JAN-13)
3. **Supabase RLS Performance** - Multi-tenant queries <100ms
4. **Real-time Integration** - WebSocket synchronization

## 🏗️ Architecture

### Clean Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                  Presentation Layer                       │
│         (Widgets, Screens, Controllers)                   │
├─────────────────────────────────────────────────────────┤
│                   Application Layer                       │
│           (Use Cases, Business Logic)                     │
├─────────────────────────────────────────────────────────┤
│                    Domain Layer                          │
│          (Entities, Repository Interfaces)                │
├─────────────────────────────────────────────────────────┤
│                Infrastructure Layer                       │
│     (Repository Impl, APIs, Database, Hardware)           │
└─────────────────────────────────────────────────────────┘
```

### Technology Stack

- **Framework**: Flutter 3.16.0
- **State Management**: Riverpod + Code Generation
- **Database**: Drift (SQLite) + Supabase (PostgreSQL)
- **Navigation**: GoRouter
- **Hardware**: Camera + Google ML Kit (Phase 0)
- **Error Tracking**: Sentry with Japanese context

## 🚀 Getting Started

### Prerequisites

```bash
# Flutter 3.16.0
flutter doctor
flutter --version

# Dependencies
flutter pub get

# Code generation
flutter pub run build_runner build
```

### Development Commands

```bash
# Run on tablet
flutter run --device-id <device>

# Build for testing
flutter build apk --debug
flutter build ios --debug --no-codesign

# Testing
flutter test
flutter test --coverage

# Code generation
flutter pub run build_runner watch
```

### Project Structure

```
lib/
├── main.dart                 # App entry point
├── core/                     # Core utilities
│   ├── config/
│   │   └── environment.dart  # Environment config
│   ├── monitoring/
│   │   └── sentry_service.dart # Error tracking
│   ├── constants/            # App constants
│   ├── errors/              # Error handling
│   └── widgets/             # Reusable widgets
├── features/                # Feature modules
│   ├── auth/               # Authentication
│   ├── calendar/           # Appointment calendar
│   ├── clients/            # Client management
│   ├── inventory/          # Stock management
│   └── pos/                # Point of sale
└── infrastructure/         # External concerns
    ├── database/           # Drift database
    ├── hardware/           # Hardware interfaces
    └── supabase/           # Backend client
```

## 🧪 Phase 0 Testing Strategy

### Critical Validations

1. **Multi-tenant Isolation**
   - Create 2 test salons
   - Verify zero data cross-contamination
   - RLS policy enforcement

2. **Offline Sync Engine**
   - Network outage simulation (5 minutes)
   - Conflict resolution testing
   - Atomic transaction integrity

3. **Camera Barcode Scanner**
   - Japanese JAN-13 barcode formats
   - Performance <1 second scan time
   - Low light condition testing

4. **Performance Benchmarks**
   - Sync latency <500ms
   - RLS queries <100ms
   - Cold start <3 seconds

### Test Commands

```bash
# Unit tests
flutter test test/unit/

# Widget tests
flutter test test/widget/

# Integration tests
flutter test test/integration/

# Golden tests
flutter test --update-goldens
```

## 🎌 Japanese Localization

### Cultural Compliance

- **Customer terminology**: `お客様` (never 顧客, customer, client)
- **Currency format**: `¥1,000` with comma separators
- **Date format**: `YYYY年MM月DD日`
- **Error messages**: Polite keigo form `申し訳ございません`
- **Name order**: Family name first

### Text Input

- **IME support**: Japanese keyboard optimization
- **Kana validation**: Katakana-only fields where appropriate
- **Auto-formatting**: Name fields with proper spacing

## 🔧 Development Environment

### VS Code Extensions

- Flutter
- Dart
- GitLens
- Better Comments
- Error Lens

### Android Studio Plugins

- Flutter Plugin
- Dart Plugin
- Rainbow Brackets

### Device Testing

- **iPad 9th Generation** (primary)
- **Android Tablet 10"** (secondary)
- **Simulator/Emulator** (development)

## 📊 Success Criteria

### Phase 0 Requirements

- [ ] **Offline sync functional** - Zero data loss during outages
- [ ] **Multi-tenant isolation** - 100% data segregation proven
- [ ] **Camera scanning** - <1s scan time for JAN codes
- [ ] **RLS performance** - <100ms complex queries
- [ ] **Real-time sync** - <500ms propagation latency

### Performance Targets

- **Cold Start**: <3 seconds (tablet)
- **UI Smoothness**: 60fps maintained
- **Memory Usage**: <150MB idle
- **Network Efficiency**: Optimistic UI updates

## 🚨 Risk Mitigation

| Risk                    | Impact   | Status  | Mitigation                    |
| ----------------------- | -------- | ------- | ----------------------------- |
| Offline sync complexity | CRITICAL | TESTING | Simplified PoC implementation |
| Camera performance      | HIGH     | TESTING | ML Kit optimization           |
| RLS query speed         | CRITICAL | TESTING | Index optimization            |
| Multi-tenant isolation  | CRITICAL | TESTING | Comprehensive test scenarios  |

## 📝 Phase 0 Deliverables

1. **Foundation Setup** ✅
   - Flutter project initialized
   - Clean architecture structure
   - CI/CD pipeline configured

2. **Sync Engine PoC** (Days 2-3)
   - Drift database schema
   - Conflict resolution engine
   - Multi-tenant validation

3. **Camera Scanner** (Day 4)
   - ML Kit integration
   - Japanese barcode support
   - Performance optimization

4. **RLS Validation** (Day 5)
   - Query performance testing
   - Data isolation verification
   - Real-time subscription testing

5. **Integration Testing** (Days 6-7)
   - End-to-end workflow
   - Error recovery testing
   - Go/No-Go assessment

## 🔗 Related Documentation

- [Phase 0 Implementation Plan](./phase0/README.md)
- [Sync Engine Architecture](./phase0/docs/sync-architecture.md)
- [BSM Test Matrix](../salonx-bsm.md)
- [Technical Architecture Blueprint](../flutter-tab.md)

---

**Next Steps**: Upon successful Phase 0 validation, proceed to Phase 1 (Authentication & Core Features) of the 16-week development plan.
