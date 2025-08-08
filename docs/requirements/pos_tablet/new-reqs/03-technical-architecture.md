# SalonX Technical Architecture
## Flutter + Supabase Multi-tenant System

---

## System Overview

### Architecture Principles
1. **Offline-First**: Full functionality without network
2. **Real-time Sync**: Instant updates across devices
3. **Multi-tenant Isolation**: Perfect data separation
4. **Event-Driven**: Reactive state management
5. **Security by Default**: RLS at database level

### High-Level Architecture
```
┌─────────────────────────────────────────────┐
│              Flutter Tablet App              │
│         (iOS/Android - Presentation)         │
├─────────────────────────────────────────────┤
│              Riverpod State Layer            │
│          (Business Logic & State)            │
├─────────────────────────────────────────────┤
│            Repository Pattern Layer          │
│         (Data Abstraction & Caching)         │
├──────────────────┬──────────────────────────┤
│   Drift SQLite   │   Supabase Client        │
│   (Local Cache)  │   (Remote Backend)        │
└──────────────────┴──────────────────────────┘
                   ↓
         ┌─────────────────────┐
         │   Supabase Cloud    │
         │  (PostgreSQL + RLS)  │
         └─────────────────────┘
```

---

## Technology Stack

### Frontend Stack
```yaml
framework: Flutter 3.16+
state_management: Riverpod 2.4+
navigation: GoRouter 13.0+
local_database: Drift 2.14+
ui_components: 
  - Material Design (base)
  - Fluent UI (styling)
  - Custom widgets
networking: Dio 5.4+
serialization: Freezed + JsonSerializable
```

### Backend Stack
```yaml
platform: Supabase
database: PostgreSQL 15+
authentication: Supabase Auth
real_time: Supabase Realtime
storage: Supabase Storage
functions: Edge Functions (Deno)
```

### DevOps Stack
```yaml
ci_cd: GitHub Actions
testing: Flutter Test + Patrol
monitoring: Sentry
analytics: Google Analytics
deployment:
  - iOS: App Store Connect
  - Android: Google Play Console
```

---

## Data Architecture

### Multi-Tenant Design
```sql
-- Every table has salon_id for isolation
CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  salon_id UUID NOT NULL REFERENCES salons(id),
  customer_id UUID REFERENCES customers(id),
  staff_id UUID REFERENCES users(id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  -- ... other fields
);

-- RLS Policy for automatic filtering
CREATE POLICY "Salon isolation" ON appointments
  FOR ALL USING (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
  );
```

### Database Schema Overview
```
salons
├── users (staff with roles)
├── customers
├── appointments
│   └── appointment_services
├── services
├── products
├── inventory
├── transactions
│   └── transaction_items
├── customer_photos
├── customer_notes
└── settings
```

### Role-Based Access Control
```typescript
enum UserRole {
  OWNER = 'owner',     // Full access
  MANAGER = 'manager', // Team management
  STYLIST = 'stylist'  // Individual access
}

// JWT Custom Claims
interface JWTClaims {
  sub: string;        // user_id
  salon_id: string;   // tenant identifier
  role: UserRole;     // access level
  email: string;
  exp: number;
}
```

---

## State Management Architecture

### Riverpod Provider Structure
```dart
// Global Providers
final supabaseClientProvider = Provider((ref) => Supabase.instance.client);
final driftDatabaseProvider = Provider((ref) => AppDatabase());
final currentUserProvider = StreamProvider((ref) => authStream);

// Feature Providers
@riverpod
class DashboardController extends _$DashboardController {
  @override
  Future<DashboardState> build() async {
    // Subscribe to real-time updates
    ref.listen(realtimeProvider, (_, __) => invalidateSelf());
    
    // Fetch data from repository
    final metrics = await ref.read(metricsRepositoryProvider).getToday();
    final appointments = await ref.read(appointmentRepositoryProvider).getUpcoming();
    
    return DashboardState(
      metrics: metrics,
      appointments: appointments,
    );
  }
}
```

### State Flow
```
User Action → Controller → Repository → Data Source → Backend
     ↑            ↓            ↓            ↓           ↓
     ←─ UI ←─ State ←─ Cache ←─ Transform ←─ Response ←─
```

---

## Offline Strategy

### Local Database (Drift)
```dart
@DataClassName('LocalAppointment')
class LocalAppointments extends Table {
  IntColumn get id => integer().autoIncrement()();
  TextColumn get remoteId => text().nullable()();
  TextColumn get salonId => text()();
  TextColumn get customerId => text()();
  TextColumn get staffId => text()();
  DateTimeColumn get startTime => dateTime()();
  DateTimeColumn get endTime => dateTime()();
  BoolColumn get isSynced => boolean().withDefault(const Constant(false))();
  BoolColumn get hasConflict => boolean().withDefault(const Constant(false))();
  DateTimeColumn get modifiedAt => dateTime()();
}
```

### Sync Queue System
```dart
class SyncQueue {
  final Queue<SyncOperation> _operations = Queue();
  
  void addOperation(SyncOperation op) {
    _operations.add(op);
    if (isOnline) {
      _processSyncQueue();
    }
  }
  
  Future<void> _processSyncQueue() async {
    while (_operations.isNotEmpty) {
      final op = _operations.removeFirst();
      try {
        await _executeOperation(op);
      } catch (e) {
        // Retry logic with exponential backoff
        _operations.addFirst(op);
        await Future.delayed(Duration(seconds: op.retryCount * 2));
      }
    }
  }
}
```

### Conflict Resolution
```dart
enum ConflictResolution {
  LOCAL_WINS,   // User's changes take priority
  REMOTE_WINS,  // Server version takes priority
  MERGE,        // Attempt to merge changes
  MANUAL        // Require user intervention
}

class ConflictResolver {
  Future<T> resolve<T>(T local, T remote, DateTime localMod, DateTime remoteMod) {
    // Last-write-wins by default
    if (localMod.isAfter(remoteMod)) {
      return local;
    } else {
      return remote;
    }
  }
}
```

---

## Real-time Synchronization

### Supabase Realtime Channels
```dart
class RealtimeManager {
  final Map<String, RealtimeChannel> _channels = {};
  
  void subscribeToAppointments(String salonId) {
    final channel = supabase
      .channel('appointments:$salonId')
      .onPostgresChanges(
        event: PostgresChangeEvent.all,
        schema: 'public',
        table: 'appointments',
        filter: PostgresChangeFilter(
          type: PostgresChangeFilterType.eq,
          column: 'salon_id',
          value: salonId,
        ),
        callback: (payload) => _handleAppointmentChange(payload),
      )
      .onPresence(
        event: PresenceEvent.sync,
        callback: (_) => _syncPresence(),
      )
      .subscribe();
    
    _channels['appointments'] = channel;
  }
  
  void _handleAppointmentChange(PostgresChangePayload payload) {
    switch (payload.eventType) {
      case PostgresChangeEvent.insert:
        // Add to local cache
        break;
      case PostgresChangeEvent.update:
        // Update local cache
        break;
      case PostgresChangeEvent.delete:
        // Remove from local cache
        break;
    }
  }
}
```

### Optimistic Updates
```dart
Future<void> updateAppointment(Appointment appointment) async {
  // 1. Update UI immediately
  state = state.copyWith(
    appointments: state.appointments.map((a) =>
      a.id == appointment.id ? appointment : a
    ).toList(),
  );
  
  // 2. Update local cache
  await localDb.updateAppointment(appointment);
  
  // 3. Sync to server
  try {
    await supabase.from('appointments').update(appointment.toJson());
  } catch (e) {
    // 4. Rollback on failure
    state = previousState;
    await localDb.updateAppointment(previousAppointment);
    throw e;
  }
}
```

---

## Security Architecture

### Authentication Flow
```dart
class AuthService {
  Future<AuthResult> signIn(String email, String password) async {
    // 1. Authenticate with Supabase
    final response = await supabase.auth.signInWithPassword(
      email: email,
      password: password,
    );
    
    // 2. Fetch user profile with role
    final profile = await supabase
      .from('users')
      .select('*, salon:salons(*)')
      .eq('id', response.user!.id)
      .single();
    
    // 3. Store session securely
    await secureStorage.write(
      key: 'session',
      value: jsonEncode(response.session),
    );
    
    // 4. Configure RLS context
    final jwt = response.session!.accessToken;
    // JWT contains salon_id and role for RLS
    
    return AuthResult.success(profile);
  }
}
```

### Row Level Security (RLS)
```sql
-- Owner sees everything in their salon
CREATE POLICY owner_policy ON appointments
  FOR ALL USING (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
    AND EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role = 'owner'
    )
  );

-- Manager sees team appointments
CREATE POLICY manager_policy ON appointments
  FOR ALL USING (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
    AND EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()
      AND role IN ('owner', 'manager')
    )
  );

-- Stylist sees own appointments
CREATE POLICY stylist_policy ON appointments
  FOR SELECT USING (
    salon_id = (auth.jwt() ->> 'salon_id')::uuid
    AND staff_id = auth.uid()
  );
```

### Data Encryption
```dart
class EncryptionService {
  final _algorithm = AES(Key.fromBase64(ENCRYPTION_KEY));
  
  String encryptSensitiveData(String plainText) {
    final encrypted = _algorithm.encrypt(
      Uint8List.fromList(plainText.codeUnits),
      iv: IV.fromSecureRandom(16),
    );
    return encrypted.base64;
  }
  
  String decryptSensitiveData(String encryptedText) {
    final encrypted = Encrypted.fromBase64(encryptedText);
    final decrypted = _algorithm.decrypt(encrypted, iv: iv);
    return String.fromCharCodes(decrypted);
  }
}
```

---

## Hardware Integration

### Star mPOP Printer
```dart
class PrinterService {
  final StarPrinter _printer;
  
  Future<void> connectPrinter() async {
    final devices = await StarPrinter.discovery(
      interfaceType: InterfaceType.bluetooth,
    );
    
    if (devices.isNotEmpty) {
      _printer = StarPrinter(devices.first);
      await _printer.connect();
    }
  }
  
  Future<void> printReceipt(Receipt receipt) async {
    final builder = StarDocumentBuilder()
      ..styleAlignment(StarAlignment.center)
      ..styleBold(true)
      ..actionPrintText(receipt.salonName)
      ..styleBold(false)
      ..actionPrintText('\n')
      ..actionPrintText('〒${receipt.postalCode}')
      ..actionPrintText('\nTEL: ${receipt.phone}')
      ..actionPrintText('\n' + '─' * 32 + '\n');
    
    // Add items
    for (final item in receipt.items) {
      builder.actionPrintText('${item.name} x${item.quantity}\n');
      builder.actionPrintText('¥${item.price}\n');
    }
    
    builder.actionCut(StarCutType.partial);
    await _printer.print(builder.build());
  }
}
```

### Barcode Scanner
```dart
class ScannerService {
  final CameraController _camera;
  final BarcodeScanner _scanner;
  
  Stream<String> scanBarcode() {
    return _camera.startImageStream()
      .asyncMap((image) => _processImage(image))
      .where((barcode) => barcode != null)
      .map((barcode) => barcode!);
  }
  
  Future<String?> _processImage(CameraImage image) async {
    final inputImage = _convertToInputImage(image);
    final barcodes = await _scanner.processImage(inputImage);
    return barcodes.firstOrNull?.rawValue;
  }
}
```

---

## Performance Optimization

### Lazy Loading Strategy
```dart
class LazyLoadController {
  static const PAGE_SIZE = 20;
  
  Future<List<T>> loadPage<T>(int page) async {
    final offset = page * PAGE_SIZE;
    
    // Check cache first
    final cached = await localDb.getPage(offset, PAGE_SIZE);
    if (cached.isNotEmpty && !isStale(cached)) {
      return cached;
    }
    
    // Fetch from server
    final response = await supabase
      .from(T.tableName)
      .select()
      .range(offset, offset + PAGE_SIZE - 1);
    
    // Update cache
    await localDb.cachePage(response);
    
    return response;
  }
}
```

### Image Optimization
```dart
class ImageService {
  Future<String> uploadAndOptimize(File image) async {
    // Compress image
    final compressed = await FlutterImageCompress.compressWithFile(
      image.absolute.path,
      minWidth: 1024,
      minHeight: 1024,
      quality: 85,
    );
    
    // Upload to Supabase Storage
    final fileName = '${DateTime.now().millisecondsSinceEpoch}.jpg';
    final response = await supabase.storage
      .from('customer-photos')
      .uploadBinary(fileName, compressed!);
    
    // Return public URL
    return supabase.storage
      .from('customer-photos')
      .getPublicUrl(fileName);
  }
}
```

### Memory Management
```dart
class CacheManager {
  final _cache = LRUCache<String, dynamic>(maxSize: 100);
  
  T? get<T>(String key) {
    final cached = _cache.get(key);
    if (cached != null && !isExpired(cached)) {
      return cached.data as T;
    }
    return null;
  }
  
  void set<T>(String key, T data, Duration ttl) {
    _cache.set(key, CacheEntry(
      data: data,
      expiry: DateTime.now().add(ttl),
    ));
  }
  
  void clearStale() {
    _cache.removeWhere((key, entry) => isExpired(entry));
  }
}
```

---

## Error Handling

### Global Error Boundary
```dart
class ErrorBoundary extends ConsumerWidget {
  final Widget child;
  
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return ErrorWidget.builder = (details) {
      // Log to Sentry
      Sentry.captureException(details.exception, stackTrace: details.stack);
      
      // Show user-friendly error
      return ErrorScreen(
        message: _getErrorMessage(details.exception),
        onRetry: () => ref.refresh(appStateProvider),
      );
    };
    
    return child;
  }
  
  String _getErrorMessage(dynamic error) {
    if (error is NetworkException) {
      return 'ネットワークエラーが発生しました';
    } else if (error is AuthException) {
      return 'ログインに失敗しました';
    } else {
      return '申し訳ございません、エラーが発生しました';
    }
  }
}
```

### Retry Logic
```dart
class RetryService {
  Future<T> executeWithRetry<T>(
    Future<T> Function() operation, {
    int maxAttempts = 3,
    Duration delay = const Duration(seconds: 1),
  }) async {
    int attempt = 0;
    
    while (attempt < maxAttempts) {
      try {
        return await operation();
      } catch (e) {
        attempt++;
        if (attempt >= maxAttempts) rethrow;
        
        // Exponential backoff
        await Future.delayed(delay * pow(2, attempt - 1));
      }
    }
    
    throw MaxRetriesExceededException();
  }
}
```

---

## Monitoring & Analytics

### Error Tracking (Sentry)
```dart
void main() async {
  await SentryFlutter.init(
    (options) {
      options.dsn = SENTRY_DSN;
      options.environment = kReleaseMode ? 'production' : 'development';
      options.tracesSampleRate = 0.3;
      options.beforeSend = (event, hint) {
        // Remove sensitive data
        event.user = null;
        event.contexts.remove('app');
        return event;
      };
    },
    appRunner: () => runApp(SalonXApp()),
  );
}
```

### Performance Monitoring
```dart
class PerformanceMonitor {
  void trackScreenLoad(String screenName) {
    final transaction = Sentry.startTransaction(
      'screen-load',
      'ui.load',
    );
    
    // Track widget build time
    WidgetsBinding.instance.addPostFrameCallback((_) {
      transaction.finish();
      
      // Send to analytics
      analytics.logEvent('screen_view', {
        'screen_name': screenName,
        'load_time': transaction.endTimestamp - transaction.startTimestamp,
      });
    });
  }
}
```

---

## Testing Strategy

### Unit Testing
```dart
test('should calculate tax correctly', () {
  final calculator = TaxCalculator();
  expect(calculator.calculate(1000), equals(1100)); // 10% tax
});
```

### Widget Testing
```dart
testWidgets('Dashboard shows metrics', (tester) async {
  await tester.pumpWidget(
    ProviderScope(
      overrides: [
        dashboardControllerProvider.overrideWith(() => mockController),
      ],
      child: MaterialApp(home: DashboardScreen()),
    ),
  );
  
  expect(find.text('¥156,800'), findsOneWidget);
  expect(find.text('12'), findsOneWidget); // bookings
});
```

### Integration Testing
```dart
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  
  testWidgets('Complete appointment flow', (tester) async {
    await tester.pumpAndSettle();
    
    // Navigate to calendar
    await tester.tap(find.byIcon(Icons.calendar_today));
    await tester.pumpAndSettle();
    
    // Create appointment
    await tester.tap(find.text('10:00'));
    await tester.pumpAndSettle();
    
    // Fill form
    await tester.enterText(find.byKey(Key('customer_search')), '山田');
    await tester.tap(find.text('山田 太郎'));
    
    // Confirm
    await tester.tap(find.text('予約確定'));
    await tester.pumpAndSettle();
    
    expect(find.text('予約が完了しました'), findsOneWidget);
  });
}
```

---

## Deployment Architecture

### Build Configuration
```yaml
# iOS Build
flutter build ios --release \
  --dart-define=SUPABASE_URL=$SUPABASE_URL \
  --dart-define=SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY \
  --obfuscate \
  --split-debug-info=build/symbols

# Android Build  
flutter build apk --release \
  --dart-define=SUPABASE_URL=$SUPABASE_URL \
  --dart-define=SUPABASE_ANON_KEY=$SUPABASE_ANON_KEY \
  --split-per-abi
```

### CI/CD Pipeline
```yaml
name: Deploy
on:
  push:
    tags:
      - 'v*'

jobs:
  deploy:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v3
      - uses: subosito/flutter-action@v2
      - run: flutter test
      - run: flutter build ios --release
      - run: flutter build appbundle --release
      - uses: actions/upload-artifact@v3
```

---

## Scalability Considerations

### Database Optimization
- Indexes on frequently queried columns
- Partitioning for large tables
- Connection pooling
- Read replicas for reports

### Caching Strategy
- CDN for static assets
- Redis for session data
- Local SQLite for offline
- Memory cache for frequent data

### Load Balancing
- Supabase handles automatically
- Regional deployments for latency
- Auto-scaling based on load

---

## Security Checklist

- [ ] All API calls over HTTPS
- [ ] JWT tokens expire after 1 hour
- [ ] Refresh tokens rotate on use
- [ ] RLS policies on all tables
- [ ] Input validation on all forms
- [ ] SQL injection protection
- [ ] XSS prevention
- [ ] CSRF tokens for state-changing operations
- [ ] Audit logs for sensitive operations
- [ ] Regular security updates
- [ ] Penetration testing before launch