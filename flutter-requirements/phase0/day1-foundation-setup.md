# Day 1: Foundation Setup (Phase 0)

**Date**: January 2025  
**Duration**: 8 hours  
**Status**: IN PROGRESS

## Morning Session (4 hours)

### 1. Flutter Development Environment Setup

#### Prerequisites Installation Required

```bash
# 1. Install Flutter 3.16.0
# Download from: https://docs.flutter.dev/get-started/install
# Ensure PATH includes flutter/bin

# 2. Verify installation
flutter doctor
flutter --version  # Should show 3.16.0

# 3. Enable platforms
flutter config --enable-ios
flutter config --enable-android

# 4. Install dependencies
flutter pub deps
flutter pub get
```

#### Development Tools Setup

```yaml
recommended_tools:
  ide:
    - "VS Code with Flutter/Dart extensions"
    - "Android Studio with Flutter plugin"
  testing_devices:
    - "iOS Simulator (iPad 9th gen)"
    - 'Android Emulator (Tablet 10")'
```

### 2. Project Initialization

#### Clean Architecture Project Structure

```bash
# Initialize Flutter project
flutter create --platforms=ios,android --template=app salonx_pos_flutter
cd salonx_pos_flutter

# Create clean architecture structure
mkdir -p lib/{core,features,infrastructure,l10n}
mkdir -p lib/core/{constants,errors,utils,widgets}
mkdir -p lib/core/widgets/{buttons,inputs,feedback}
mkdir -p lib/features/{auth,calendar,clients,inventory,pos,reports}
mkdir -p lib/infrastructure/{database,hardware,supabase}
mkdir -p lib/infrastructure/hardware/{printer,scanner,cash_drawer}
mkdir -p lib/infrastructure/database/{drift,dao}

# Test structure
mkdir -p test/{unit,widget,integration}
mkdir -p test/fixtures
```

### 3. Core Dependencies Setup

#### pubspec.yaml Configuration

```yaml
name: salonx_pos_flutter
description: SalonX POS Tablet Application for Japanese Beauty Salons
version: 1.0.0+1
publish_to: "none"

environment:
  sdk: ">=3.2.0 <4.0.0"
  flutter: "3.16.0"

dependencies:
  flutter:
    sdk: flutter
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

  # Hardware (Phase 0 testing)
  camera: ^0.10.5
  google_mlkit_barcode_scanning: ^0.5.0

  # UI Components
  flutter_slidable: ^3.0.0
  cached_network_image: ^3.3.0
  shimmer: ^3.0.0
  lottie: ^2.7.0

dev_dependencies:
  flutter_test:
    sdk: flutter

  # Code Generation
  build_runner: ^2.4.0
  freezed: ^2.4.0
  json_serializable: ^6.7.0
  drift_dev: ^2.14.0
  riverpod_generator: ^2.3.0

  # Testing
  mocktail: ^1.0.0
  patrol: ^3.3.0
  golden_toolkit: ^0.15.0

  # Linting
  very_good_analysis: ^5.1.0

flutter:
  uses-material-design: true
  generate: true

  assets:
    - assets/images/
    - assets/lottie/

  fonts:
    - family: NotoSansJP
      fonts:
        - asset: fonts/NotoSansJP-Regular.ttf
        - asset: fonts/NotoSansJP-Medium.ttf
          weight: 500
        - asset: fonts/NotoSansJP-Bold.ttf
          weight: 700
```

### 4. Version Control Setup

#### Git Configuration

```bash
# Initialize git repository
git init
git remote add origin https://github.com/your-org/salonx-pos-flutter.git

# Create .gitignore
cat > .gitignore << EOF
# Flutter/Dart
.dart_tool/
.packages
.pub-cache/
.pub/
build/
flutter_*.png

# Android
android/local.properties
android/keystore.properties
android/.gradle
android/captures/
android/gradlew
android/gradlew.bat
android/wrapper/gradle-wrapper.jar

# iOS
ios/Runner.xcodeproj/project.xcworkspace/
ios/Runner.xcworkspace/
ios/Flutter/Flutter.framework/
ios/Flutter/Flutter.podspec
ios/Podfile.lock
ios/.symlinks/

# Environment variables
.env
.env.local
.env.production

# IDE
.vscode/
.idea/
*.iml

# OS
.DS_Store
Thumbs.db

# Test coverage
coverage/
test/coverage_helper_test.dart

# Secrets
*.pem
*.p12
*.keystore
EOF

# Initial commit
git add .
git commit -m "feat: Initial Flutter project setup with clean architecture

- Clean architecture project structure
- Core dependencies configured
- Japanese localization ready
- Hardware integration prepared
- Testing framework setup"
```

## Afternoon Session (4 hours)

### 5. CI/CD Pipeline Setup

#### GitHub Actions Workflow

```yaml
# .github/workflows/flutter.yml
name: Flutter CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.16.0"
          channel: "stable"

      - name: Install dependencies
        run: flutter pub get

      - name: Verify formatting
        run: dart format --output=none --set-exit-if-changed .

      - name: Analyze project source
        run: flutter analyze

      - name: Run tests
        run: flutter test --coverage

      - name: Upload coverage reports to Codecov
        uses: codecov/codecov-action@v3
        with:
          file: coverage/lcov.info

  build:
    runs-on: ubuntu-latest
    needs: test
    if: github.ref == 'refs/heads/main'

    steps:
      - uses: actions/checkout@v4
      - uses: subosito/flutter-action@v2
        with:
          flutter-version: "3.16.0"
          channel: "stable"

      - name: Install dependencies
        run: flutter pub get

      - name: Build APK
        run: flutter build apk --release

      - name: Upload APK
        uses: actions/upload-artifact@v4
        with:
          name: release-apk
          path: build/app/outputs/flutter-apk/app-release.apk
```

### 6. Error Tracking Setup (Sentry)

#### Sentry Configuration

```dart
// lib/core/monitoring/sentry_service.dart
import 'package:flutter/material.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

class SentryService {
  static Future<void> initialize() async {
    await SentryFlutter.init(
      (options) {
        options.dsn = const String.fromEnvironment(
          'SENTRY_DSN',
          defaultValue: '', // Will be set in CI/CD
        );

        options.environment = const String.fromEnvironment(
          'ENV',
          defaultValue: 'development',
        );

        // Japanese salon context
        options.beforeSend = (SentryEvent event, {dynamic hint}) {
          // Filter out development errors
          if (options.environment == 'development') {
            return null;
          }

          // Add salon context to errors
          event = event.copyWith(
            tags: {
              ...?event.tags,
              'platform': 'tablet',
              'market': 'japan',
              'feature': 'pos',
            },
          );

          return event;
        };

        options.tracesSampleRate = 0.1;
        options.attachStacktrace = true;
        options.enableUserInteractionTracing = true;
      },
    );
  }

  static Future<void> captureException(
    dynamic exception,
    dynamic stackTrace, {
    Map<String, dynamic>? extras,
  }) async {
    await Sentry.captureException(
      exception,
      stackTrace: stackTrace,
      withScope: (scope) {
        if (extras != null) {
          scope.setExtras(extras);
        }

        // Always include Japanese context
        scope.setTag('locale', 'ja_JP');
        scope.setTag('timezone', 'Asia/Tokyo');
      },
    );
  }
}
```

### 7. Core Configuration Files

#### Environment Configuration

```dart
// lib/core/config/environment.dart
import 'package:riverpod_annotation/riverpod_annotation.dart';

part 'environment.g.dart';

@freezed
class Environment with _$Environment {
  const factory Environment.development({
    required String supabaseUrl,
    required String supabaseAnonKey,
    @Default(true) bool debugMode,
  }) = _Development;

  const factory Environment.staging({
    required String supabaseUrl,
    required String supabaseAnonKey,
    @Default(false) bool debugMode,
  }) = _Staging;

  const factory Environment.production({
    required String supabaseUrl,
    required String supabaseAnonKey,
    @Default(false) bool debugMode,
  }) = _Production;
}

@riverpod
Environment environment(EnvironmentRef ref) {
  const env = String.fromEnvironment('ENV', defaultValue: 'development');

  return switch (env) {
    'production' => const Environment.production(
      supabaseUrl: String.fromEnvironment('SUPABASE_URL'),
      supabaseAnonKey: String.fromEnvironment('SUPABASE_ANON_KEY'),
    ),
    'staging' => const Environment.staging(
      supabaseUrl: String.fromEnvironment('SUPABASE_URL_STAGING'),
      supabaseAnonKey: String.fromEnvironment('SUPABASE_ANON_KEY_STAGING'),
    ),
    _ => const Environment.development(
      supabaseUrl: 'http://localhost:54321',
      supabaseAnonKey: 'local-development-key',
    ),
  };
}
```

### 8. Hardware Procurement

#### Star Micronics mPOP Order

```yaml
hardware_order:
  device: "Star Micronics mPOP (Model: 39650110)"
  supplier: "Star Micronics Official Store"
  shipping: "Express 2-3 days"
  cost: "¥45,000 - ¥55,000"

  specifications:
    printer: "58mm thermal printer"
    cash_drawer: "5 bill slots, 4 coin slots"
    connection: "Bluetooth Low Energy"
    power: "Built-in rechargeable battery"

  note: "SDK testing DEFERRED to Phase 6 - focus on sync engine in Phase 0"
```

## Deliverables Checklist

### ✅ Completed Today

- [ ] Flutter development environment verification
- [ ] Project initialized with clean architecture
- [ ] Core dependencies configured in pubspec.yaml
- [ ] Git repository setup with proper .gitignore
- [ ] CI/CD pipeline configured (GitHub Actions)
- [ ] Sentry error tracking setup
- [ ] Environment configuration implemented
- [ ] Star Micronics mPOP hardware ordered

### Success Criteria

- [ ] `flutter doctor` shows no issues
- [ ] Project builds successfully: `flutter build apk --debug`
- [ ] All dependencies resolve: `flutter pub get`
- [ ] CI/CD pipeline passes on first push
- [ ] Hardware ordered with 2-3 day delivery confirmed

### Next Steps (Day 2)

Tomorrow we begin the **CRITICAL** offline sync engine implementation:

1. **Drift database schema** for sync operations, conflicts, and metadata
2. **Conflict resolution engine** with table-specific strategies
3. **Multi-tenant isolation testing** with 100% data segregation
4. **Network resilience validation** with 5-minute outage simulation

## Risk Assessment

| Risk                    | Impact | Status     | Mitigation                    |
| ----------------------- | ------ | ---------- | ----------------------------- |
| Flutter not installed   | HIGH   | IDENTIFIED | Install Flutter 3.16.0 first  |
| Hardware delivery delay | MEDIUM | MITIGATED  | Testing deferred to Phase 6   |
| CI/CD complexity        | LOW    | PLANNED    | GitHub Actions template ready |
| Environment setup       | LOW    | PLANNED    | Clear documentation provided  |

## Time Tracking

- **Environment Setup**: 2 hours
- **Project Structure**: 1 hour
- **Dependencies**: 1 hour
- **CI/CD Setup**: 2 hours
- **Configuration**: 1 hour
- **Hardware Order**: 1 hour

**Total**: 8 hours (on schedule)

---

**Status**: Day 1 preparation complete. Ready for Flutter installation and project initialization.
