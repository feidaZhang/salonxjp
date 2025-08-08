# Flutter Technical Architecture Blueprint (TAB)
## SalonX Tablet POS Application

**Version**: 1.0
**Date**: January 2025
**Platform**: Flutter (iOS + Android)
**Target**: Japanese Beauty Salons

---

## 1. Architecture Overview

### Core Principles
- **Clean Architecture**: Separation of concerns with clear boundaries
- **Repository Pattern**: Abstract data sources from business logic
- **Dependency Injection**: Riverpod for IoC and state management
- **Type Safety**: Leverage Dart's strong typing with code generation
- **Real-time First**: Supabase real-time subscriptions for instant updates

### Layer Architecture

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

---

## 2. Technology Stack

### Core Dependencies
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
  star_micronics: ^2.0.0  # Receipt printer
  camera: ^0.10.5         # Barcode scanner
  local_auth: ^2.1.0      # Biometric (future)
  
  # UI Components
  flutter_slidable: ^3.0.0
  cached_network_image: ^3.3.0
  shimmer: ^3.0.0
  lottie: ^2.7.0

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

## 3. Project Structure

```
lib/
├── main.dart
├── app.dart
├── core/
│   ├── constants/
│   │   ├── app_colors.dart
│   │   ├── app_spacing.dart
│   │   └── app_text_styles.dart
│   ├── errors/
│   │   ├── failures.dart
│   │   └── exceptions.dart
│   ├── utils/
│   │   ├── formatters.dart
│   │   ├── validators.dart
│   │   └── japanese_utils.dart
│   └── widgets/
│       ├── buttons/
│       ├── inputs/
│       └── feedback/
│
├── features/
│   ├── auth/
│   │   ├── data/
│   │   │   ├── datasources/
│   │   │   ├── models/
│   │   │   └── repositories/
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   ├── repositories/
│   │   │   └── usecases/
│   │   └── presentation/
│   │       ├── providers/
│   │       ├── screens/
│   │       └── widgets/
│   │
│   ├── calendar/
│   ├── clients/
│   ├── inventory/
│   ├── pos/
│   └── reports/
│
├── infrastructure/
│   ├── database/
│   │   ├── drift/
│   │   └── dao/
│   ├── hardware/
│   │   ├── printer/
│   │   ├── scanner/
│   │   └── cash_drawer/
│   └── supabase/
│       ├── client.dart
│       └── realtime.dart
│
└── l10n/
    └── app_ja.arb
```

---

## 4. State Management (Riverpod)

### Provider Architecture

```dart
// Feature-level state provider
@riverpod
class CalendarController extends _$CalendarController {
  @override
  Future<CalendarState> build() async {
    // Subscribe to real-time updates
    ref.listen(supabaseRealtimeProvider, (_, __) {
      invalidateSelf();
    });
    
    final appointments = await ref.watch(
      appointmentRepositoryProvider
    ).getAppointments();
    
    return CalendarState(appointments: appointments);
  }
  
  Future<void> createAppointment(Appointment appointment) async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(() async {
      await ref.read(appointmentRepositoryProvider)
        .createAppointment(appointment);
      return build();
    });
  }
}

// Repository provider
@riverpod
AppointmentRepository appointmentRepository(AppointmentRepositoryRef ref) {
  return AppointmentRepositoryImpl(
    supabase: ref.watch(supabaseClientProvider),
    localDb: ref.watch(driftDatabaseProvider),
  );
}
```

### Provider Scoping
- **Global**: Auth, Supabase client, Database
- **Feature**: Controllers, Repositories
- **Screen**: Form states, UI states

---

## 5. Data Layer Architecture

### Drift Database Schema

```dart
@DataClassName('Appointment')
class Appointments extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get supabaseId => text().nullable()();
  TextColumn get clientId => text()();
  TextColumn get staffId => text()();
  DateTimeColumn get startTime => dateTime()();
  DateTimeColumn get endTime => dateTime()();
  TextColumn get serviceIds => text()(); // JSON array
  IntColumn get status => integer()();
  DateTimeColumn get createdAt => dateTime()();
  DateTimeColumn get updatedAt => dateTime()();
  BoolColumn get isSynced => boolean().withDefault(const Constant(false))();
}

@DriftDatabase(tables: [
  Appointments,
  Clients,
  Services,
  Products,
  Transactions,
  Staff,
])
class AppDatabase extends _$AppDatabase {
  AppDatabase() : super(_openConnection());
  
  @override
  int get schemaVersion => 1;
  
  // DAOs
  late final AppointmentDao appointmentDao = AppointmentDao(this);
  late final ClientDao clientDao = ClientDao(this);
  // ... other DAOs
}
```

### Repository Pattern

```dart
abstract class AppointmentRepository {
  Future<List<Appointment>> getAppointments(DateTime date);
  Future<Appointment> createAppointment(Appointment appointment);
  Future<void> updateAppointment(Appointment appointment);
  Future<void> deleteAppointment(String id);
  Stream<List<Appointment>> watchAppointments(DateTime date);
}

class AppointmentRepositoryImpl implements AppointmentRepository {
  final SupabaseClient _supabase;
  final AppDatabase _localDb;
  
  @override
  Future<List<Appointment>> getAppointments(DateTime date) async {
    try {
      // Try online first
      final response = await _supabase
        .from('appointments')
        .select()
        .gte('start_time', date.startOfDay)
        .lte('start_time', date.endOfDay);
      
      // Cache locally
      await _localDb.appointmentDao.cacheAppointments(response);
      
      return response.map(Appointment.fromJson).toList();
    } catch (e) {
      // Fallback to local
      return _localDb.appointmentDao.getAppointments(date);
    }
  }
}
```

---

## 6. Real-time Synchronization

### Supabase Real-time Setup

```dart
class RealtimeManager {
  final SupabaseClient _supabase;
  final Map<String, RealtimeChannel> _channels = {};
  
  void subscribeToAppointments({
    required String salonId,
    required void Function(PostgresChangePayload) onInsert,
    required void Function(PostgresChangePayload) onUpdate,
    required void Function(PostgresChangePayload) onDelete,
  }) {
    final channel = _supabase.channel('appointments:$salonId')
      .onPostgresChanges(
        event: PostgresChangeEvent.insert,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: onInsert,
      )
      .onPostgresChanges(
        event: PostgresChangeEvent.update,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: onUpdate,
      )
      .onPostgresChanges(
        event: PostgresChangeEvent.delete,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: onDelete,
      )
      .subscribe();
    
    _channels['appointments'] = channel;
  }
  
  void dispose() {
    for (final channel in _channels.values) {
      _supabase.removeChannel(channel);
    }
  }
}
```

---

## 7. Hardware Integration Layer

### Printer Service

```dart
abstract class PrinterService {
  Future<bool> connect();
  Future<void> printReceipt(Receipt receipt);
  Future<void> openCashDrawer();
  Stream<PrinterStatus> watchStatus();
}

class StarMicronicsService implements PrinterService {
  final StarPrinter _printer;
  
  @override
  Future<void> printReceipt(Receipt receipt) async {
    final builder = StarXpandDocument();
    
    // Japanese receipt format
    builder
      ..addPrinter(
        StarPrinter(
          align: StarAlign.center,
          text: receipt.salonName,
          emphasis: StarEmphasis.bold,
        ),
      )
      ..addPrinter(
        StarPrinter(
          text: '〒${receipt.postalCode}',
        ),
      )
      ..addPrinter(
        StarPrinter(
          text: receipt.address,
        ),
      )
      ..addPrinter(
        StarPrinter(
          text: 'TEL: ${receipt.phone}',
        ),
      )
      ..addPrinter(StarPrinter.cut());
    
    await _printer.print(builder.build());
  }
}
```

### Scanner Service

```dart
abstract class ScannerService {
  Stream<String> scanBarcode();
  Future<void> startScanning();
  Future<void> stopScanning();
}

class CameraScannerService implements ScannerService {
  final CameraController _controller;
  final BarcodeScanner _scanner;
  
  @override
  Stream<String> scanBarcode() {
    return _controller.startImageStream()
      .asyncMap((image) => _scanner.processImage(image))
      .where((barcode) => barcode != null)
      .map((barcode) => barcode!);
  }
}
```

---

## 8. Navigation & Routing

```dart
final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);
  
  return GoRouter(
    initialLocation: '/dashboard',
    debugLogDiagnostics: true,
    refreshListenable: authState,
    redirect: (context, state) {
      final isAuthenticated = authState.isAuthenticated;
      final isAuthRoute = state.matchedLocation == '/login';
      
      if (!isAuthenticated && !isAuthRoute) {
        return '/login';
      }
      if (isAuthenticated && isAuthRoute) {
        return '/dashboard';
      }
      return null;
    },
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const DashboardScreen(),
          ),
          GoRoute(
            path: '/calendar',
            builder: (context, state) => const CalendarScreen(),
          ),
          GoRoute(
            path: '/clients',
            builder: (context, state) => const ClientsScreen(),
            routes: [
              GoRoute(
                path: ':id',
                builder: (context, state) => ClientDetailScreen(
                  clientId: state.pathParameters['id']!,
                ),
              ),
            ],
          ),
          GoRoute(
            path: '/pos',
            builder: (context, state) => const POSScreen(),
          ),
        ],
      ),
    ],
  );
});
```

---

## 9. Error Handling Strategy

```dart
// Failure types
abstract class Failure {
  final String message;
  final String? code;
  
  const Failure(this.message, {this.code});
}

class NetworkFailure extends Failure {
  const NetworkFailure() : super('ネットワークエラーが発生しました');
}

class ServerFailure extends Failure {
  const ServerFailure() : super('サーバーエラーが発生しました');
}

class CacheFailure extends Failure {
  const CacheFailure() : super('データの読み込みに失敗しました');
}

// Result type
typedef Result<T> = Either<Failure, T>;

// Use case with error handling
class GetAppointmentsUseCase {
  final AppointmentRepository _repository;
  
  Future<Result<List<Appointment>>> execute(DateTime date) async {
    try {
      final appointments = await _repository.getAppointments(date);
      return Right(appointments);
    } on NetworkException {
      return const Left(NetworkFailure());
    } on ServerException {
      return const Left(ServerFailure());
    } catch (e) {
      return Left(Failure('予期しないエラーが発生しました: $e'));
    }
  }
}
```

---

## 10. Performance Optimization

### Build Optimization
```yaml
# flutter build apk/ipa flags
build_flags:
  - "--release"
  - "--obfuscate"
  - "--split-debug-info=build/debug"
  - "--tree-shake-icons"
  - "--split-per-abi"  # Android only
```

### Widget Optimization
- Use `const` constructors everywhere possible
- Implement `AutomaticKeepAliveClientMixin` for tabs
- Use `ListView.builder` for long lists
- Implement pagination for data lists
- Cache images with `CachedNetworkImage`

### State Optimization
- Use `select` for granular rebuilds
- Implement `family` providers for parameterized state
- Use `autoDispose` for temporary state
- Implement proper disposal in controllers

---

## 11. Security Considerations

### Authentication
- Persistent login with secure token storage
- Token refresh before expiry
- Role-based access control (owner, manager, staff)

### Data Protection
- All API calls over HTTPS
- Sensitive data encrypted in local database
- No PII in logs or analytics
- Secure storage for auth tokens

### Japanese Compliance
- APPI (個人情報保護法) compliance
- Proper data retention policies
- User consent for data collection

---

## 12. Development Workflow

### Code Generation
```bash
# Run build runner
flutter pub run build_runner build --delete-conflicting-outputs

# Watch mode for development
flutter pub run build_runner watch
```

### Pre-commit Hooks
```bash
#!/bin/bash
# .git/hooks/pre-commit

# Format code
flutter format lib/ test/

# Analyze code
flutter analyze

# Run tests
flutter test
```

### Environment Configuration
```dart
// lib/core/config/env.dart
@riverpod
Environment environment(EnvironmentRef ref) {
  const env = String.fromEnvironment('ENV', defaultValue: 'dev');
  
  return switch (env) {
    'prod' => Environment.production(
      supabaseUrl: const String.fromEnvironment('SUPABASE_URL'),
      supabaseAnonKey: const String.fromEnvironment('SUPABASE_ANON_KEY'),
    ),
    'staging' => Environment.staging(
      supabaseUrl: const String.fromEnvironment('SUPABASE_URL'),
      supabaseAnonKey: const String.fromEnvironment('SUPABASE_ANON_KEY'),
    ),
    _ => Environment.development(
      supabaseUrl: 'http://localhost:54321',
      supabaseAnonKey: 'local-anon-key',
    ),
  };
}
```

---

## Implementation Priority

1. **Phase 1 (Week 1)**: Core infrastructure
   - Project setup & dependencies
   - Database schema & DAOs
   - Supabase integration
   - Basic navigation

2. **Phase 2 (Week 2)**: Essential features
   - Authentication flow
   - Dashboard
   - Calendar with real-time sync
   - Client management

3. **Phase 3 (Week 3)**: Business features
   - POS transactions
   - Receipt printing
   - Inventory tracking
   - Basic reports

4. **Phase 4 (Week 4)**: Polish & testing
   - UI refinements
   - Comprehensive testing
   - Performance optimization
   - Deployment preparation