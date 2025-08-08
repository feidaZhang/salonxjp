# Flutter Testing Strategy Matrix (TSM)
## Complete Testing Pyramid for SalonX

**Version**: 1.0
**Date**: January 2025
**Coverage Target**: >80%
**Stack**: Flutter + Mocktail + Patrol + Golden Tests

---

## 1. Testing Architecture Overview

### Testing Pyramid
```
         ╱╲
        ╱E2E╲       (5%)  - Critical user journeys
       ╱──────╲
      ╱ Widget ╲    (25%) - Component behavior
     ╱──────────╲
    ╱Integration ╲  (30%) - Feature flows
   ╱──────────────╲
  ╱   Unit Tests   ╲(40%) - Business logic
 ╱──────────────────╲
```

### Test Coverage Requirements
- **Unit Tests**: 90% coverage of business logic
- **Widget Tests**: All custom widgets
- **Integration Tests**: Core user flows
- **E2E Tests**: Critical business paths
- **Golden Tests**: All screens and states

---

## 2. Unit Testing

### Repository Tests
```dart
// test/features/calendar/data/appointment_repository_test.dart
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class MockSupabaseClient extends Mock implements SupabaseClient {}
class MockAppDatabase extends Mock implements AppDatabase {}

void main() {
  late AppointmentRepository repository;
  late MockSupabaseClient mockSupabase;
  late MockAppDatabase mockDatabase;
  
  setUp(() {
    mockSupabase = MockSupabaseClient();
    mockDatabase = MockAppDatabase();
    repository = AppointmentRepository(
      supabase: mockSupabase,
      database: mockDatabase,
    );
  });
  
  group('AppointmentRepository', () {
    group('getAppointments', () {
      test('should fetch appointments from Supabase when online', () async {
        // Arrange
        final testDate = DateTime(2025, 1, 27);
        final mockAppointments = [
          {
            'id': '123',
            'client_id': 'client1',
            'staff_id': 'staff1',
            'start_time': '2025-01-27T10:00:00Z',
            'end_time': '2025-01-27T11:00:00Z',
            'status': 'confirmed',
          },
        ];
        
        when(() => mockSupabase.from('appointments')).thenReturn(
          MockSupabaseQueryBuilder(),
        );
        when(() => MockSupabaseQueryBuilder().select(any()))
          .thenReturn(MockSupabaseQueryBuilder());
        when(() => MockSupabaseQueryBuilder().gte(any(), any()))
          .thenReturn(MockSupabaseQueryBuilder());
        when(() => MockSupabaseQueryBuilder().lt(any(), any()))
          .thenAnswer((_) async => mockAppointments);
        
        // Act
        final result = await repository.getAppointments(testDate);
        
        // Assert
        expect(result.length, equals(1));
        expect(result.first.id, equals('123'));
        verify(() => mockDatabase.cacheAppointments(any())).called(1);
      });
      
      test('should return cached data when offline', () async {
        // Arrange
        final testDate = DateTime(2025, 1, 27);
        final cachedAppointments = [
          Appointment(
            id: '123',
            clientId: 'client1',
            staffId: 'staff1',
            startTime: DateTime(2025, 1, 27, 10, 0),
            endTime: DateTime(2025, 1, 27, 11, 0),
            status: AppointmentStatus.confirmed,
          ),
        ];
        
        when(() => mockSupabase.from('appointments'))
          .thenThrow(Exception('Network error'));
        when(() => mockDatabase.getAppointmentsByDate(testDate))
          .thenAnswer((_) async => cachedAppointments);
        
        // Act
        final result = await repository.getAppointments(testDate);
        
        // Assert
        expect(result, equals(cachedAppointments));
        verifyNever(() => mockDatabase.cacheAppointments(any()));
      });
    });
    
    group('createAppointment', () {
      test('should create appointment and update services', () async {
        // Arrange
        final newAppointment = Appointment(
          clientId: 'client1',
          staffId: 'staff1',
          startTime: DateTime(2025, 1, 27, 14, 0),
          endTime: DateTime(2025, 1, 27, 15, 0),
          serviceIds: ['service1', 'service2'],
        );
        
        when(() => mockSupabase.from('appointments').insert(any()))
          .thenAnswer((_) async => {'id': 'new123'});
        when(() => mockSupabase.from('appointment_services').insert(any()))
          .thenAnswer((_) async => {});
        
        // Act
        final result = await repository.createAppointment(newAppointment);
        
        // Assert
        expect(result.id, equals('new123'));
        verify(() => mockSupabase.from('appointments').insert(any())).called(1);
        verify(() => mockSupabase.from('appointment_services').insert(any()))
          .called(1);
      });
    });
  });
}
```

### Use Case Tests
```dart
// test/features/calendar/domain/usecases/check_availability_test.dart
void main() {
  late CheckAvailabilityUseCase useCase;
  late MockAppointmentRepository mockRepository;
  
  setUp(() {
    mockRepository = MockAppointmentRepository();
    useCase = CheckAvailabilityUseCase(mockRepository);
  });
  
  test('should return available slots excluding existing appointments', () async {
    // Arrange
    final testDate = DateTime(2025, 1, 27);
    final existingAppointments = [
      Appointment(
        startTime: DateTime(2025, 1, 27, 10, 0),
        endTime: DateTime(2025, 1, 27, 11, 0),
      ),
      Appointment(
        startTime: DateTime(2025, 1, 27, 14, 0),
        endTime: DateTime(2025, 1, 27, 15, 0),
      ),
    ];
    
    when(() => mockRepository.getAppointments(testDate))
      .thenAnswer((_) async => existingAppointments);
    
    // Act
    final availableSlots = await useCase.execute(
      date: testDate,
      staffId: 'staff1',
      duration: 60, // minutes
    );
    
    // Assert
    expect(availableSlots.any((slot) => slot.hour == 10), isFalse);
    expect(availableSlots.any((slot) => slot.hour == 14), isFalse);
    expect(availableSlots.any((slot) => slot.hour == 9), isTrue);
    expect(availableSlots.any((slot) => slot.hour == 12), isTrue);
  });
}
```

### Validator Tests
```dart
// test/core/utils/validators_test.dart
void main() {
  group('Japanese Validators', () {
    test('should validate Japanese phone numbers', () {
      expect(JapaneseValidators.isValidPhone('090-1234-5678'), isTrue);
      expect(JapaneseValidators.isValidPhone('03-1234-5678'), isTrue);
      expect(JapaneseValidators.isValidPhone('0120-123-456'), isTrue);
      expect(JapaneseValidators.isValidPhone('123-456'), isFalse);
      expect(JapaneseValidators.isValidPhone('abc-defg-hijk'), isFalse);
    });
    
    test('should validate postal codes', () {
      expect(JapaneseValidators.isValidPostalCode('123-4567'), isTrue);
      expect(JapaneseValidators.isValidPostalCode('1234567'), isTrue);
      expect(JapaneseValidators.isValidPostalCode('12-34567'), isFalse);
      expect(JapaneseValidators.isValidPostalCode('abc-defg'), isFalse);
    });
    
    test('should validate katakana', () {
      expect(JapaneseValidators.isKatakana('ヤマダタロウ'), isTrue);
      expect(JapaneseValidators.isKatakana('ヤマダ　タロウ'), isTrue);
      expect(JapaneseValidators.isKatakana('山田太郎'), isFalse);
      expect(JapaneseValidators.isKatakana('Yamada'), isFalse);
    });
  });
}
```

---

## 3. Widget Testing

### Component Tests
```dart
// test/widgets/metric_card_test.dart
void main() {
  group('MetricCard', () {
    testWidgets('displays title, value and icon', (tester) async {
      // Arrange & Act
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: MetricCard(
              title: "Today's Sales",
              value: '156,800',
              suffix: '¥',
              icon: Icons.attach_money,
              change: '+12.5%',
            ),
          ),
        ),
      );
      
      // Assert
      expect(find.text("Today's Sales"), findsOneWidget);
      expect(find.text('156,800'), findsOneWidget);
      expect(find.text('¥'), findsOneWidget);
      expect(find.text('+12.5%'), findsOneWidget);
      expect(find.byIcon(Icons.attach_money), findsOneWidget);
    });
    
    testWidgets('shows positive change in green', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: MetricCard(
              title: 'Bookings',
              value: '12',
              change: '+3',
            ),
          ),
        ),
      );
      
      final changeText = tester.widget<Text>(find.text('+3'));
      expect(changeText.style?.color, equals(AppColors.success));
    });
    
    testWidgets('shows negative change in red', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: MetricCard(
              title: 'Cancellations',
              value: '2',
              change: '-1',
            ),
          ),
        ),
      );
      
      final changeText = tester.widget<Text>(find.text('-1'));
      expect(changeText.style?.color, equals(AppColors.error));
    });
  });
}
```

### Form Field Tests
```dart
// test/widgets/japanese_text_field_test.dart
void main() {
  group('JapaneseTextField', () {
    testWidgets('accepts only katakana when isKanaOnly is true', (tester) async {
      final controller = TextEditingController();
      
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: JapaneseTextField(
              label: 'Name (Kana)',
              controller: controller,
              isKanaOnly: true,
            ),
          ),
        ),
      );
      
      // Try to enter mixed text
      await tester.enterText(find.byType(TextFormField), 'ヤマダ太郎Yamada');
      
      // Only katakana should remain
      expect(controller.text, equals('ヤマダ'));
    });
    
    testWidgets('shows required indicator when isRequired is true', (tester) async {
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: JapaneseTextField(
              label: 'Client Name',
              controller: TextEditingController(),
              isRequired: true,
            ),
          ),
        ),
      );
      
      expect(find.text('Client Name'), findsOneWidget);
      expect(find.text(' *'), findsOneWidget);
      
      final asterisk = tester.widget<Text>(find.text(' *'));
      expect(asterisk.style?.color, equals(AppColors.error));
    });
  });
}
```

---

## 4. Integration Testing

### Feature Flow Tests
```dart
// test/integration/appointment_booking_flow_test.dart
void main() {
  late MockSupabaseClient mockSupabase;
  
  setUpAll(() {
    mockSupabase = MockSupabaseClient();
    // Setup mock responses
  });
  
  testWidgets('Complete appointment booking flow', (tester) async {
    // Setup app with mocked dependencies
    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          supabaseClientProvider.overrideWithValue(mockSupabase),
        ],
        child: SalonXApp(),
      ),
    );
    
    // Navigate to calendar
    await tester.tap(find.text('カレンダー'));
    await tester.pumpAndSettle();
    
    // Tap on available time slot
    await tester.tap(find.text('10:00'));
    await tester.pumpAndSettle();
    
    // Fill appointment form
    expect(find.text('新規予約'), findsOneWidget);
    
    // Select client
    await tester.tap(find.text('顧客を選択'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('山田 太郎'));
    await tester.pumpAndSettle();
    
    // Select service
    await tester.tap(find.text('サービスを選択'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('カット'));
    await tester.pumpAndSettle();
    
    // Confirm booking
    await tester.tap(find.text('予約を確定'));
    await tester.pumpAndSettle();
    
    // Verify success
    expect(find.text('予約が完了しました'), findsOneWidget);
    
    // Verify appointment appears in calendar
    expect(find.text('山田 太郎'), findsOneWidget);
    expect(find.text('カット'), findsOneWidget);
  });
}
```

### Repository Integration Tests
```dart
// test/integration/client_repository_integration_test.dart
void main() {
  late ClientRepository repository;
  late SupabaseClient supabase;
  
  setUpAll(() async {
    // Use test Supabase instance
    supabase = SupabaseClient(
      'http://localhost:54321',
      'test-anon-key',
    );
    
    repository = ClientRepository(supabase: supabase);
    
    // Seed test data
    await seedTestData();
  });
  
  tearDownAll(() async {
    await cleanupTestData();
  });
  
  test('should create client with photo upload', () async {
    // Create test photo file
    final photo = File('test/fixtures/test_photo.jpg');
    
    // Create client
    final client = await repository.createClient(
      name: '田中 花子',
      nameKana: 'タナカ ハナコ',
      phone: '090-1234-5678',
      email: 'hanako@example.com',
      photo: photo,
    );
    
    // Verify client created
    expect(client.id, isNotEmpty);
    expect(client.name, equals('田中 花子'));
    
    // Verify photo uploaded
    expect(client.photoUrl, isNotEmpty);
    expect(client.photoUrl, contains('client-photos'));
    
    // Verify can fetch client
    final fetchedClient = await repository.getClient(client.id);
    expect(fetchedClient, equals(client));
  });
  
  test('should handle concurrent updates correctly', () async {
    final client = await repository.createClient(
      name: 'Test Client',
      nameKana: 'テスト',
    );
    
    // Simulate concurrent updates from multiple tablets
    final future1 = repository.updateClient(
      client.id,
      phone: '080-1111-1111',
    );
    
    final future2 = repository.updateClient(
      client.id,
      email: 'new@example.com',
    );
    
    await Future.wait([future1, future2]);
    
    // Verify both updates applied
    final updated = await repository.getClient(client.id);
    expect(updated.phone, equals('080-1111-1111'));
    expect(updated.email, equals('new@example.com'));
  });
}
```

---

## 5. E2E Testing with Patrol

### Critical User Journeys
```dart
// test/e2e/daily_operations_test.dart
import 'package:patrol/patrol.dart';

void main() {
  patrolTest(
    'Complete daily salon operations',
    ($) async {
      // Launch app
      await $.pumpWidgetAndSettle(SalonXApp());
      
      // Login
      await $(#emailField).enterText('owner@salon.com');
      await $(#passwordField).enterText('password123');
      await $(#loginButton).tap();
      
      // Wait for dashboard
      await $.waitUntilVisible(find.text('Welcome Back'));
      
      // Check daily metrics
      expect($(#todaysSales).text, contains('¥'));
      expect($(#todaysBookings).text, isNotEmpty);
      
      // Navigate to calendar
      await $(Icons.calendar_today_outlined).tap();
      
      // Create appointment
      await $(#addAppointmentButton).tap();
      await $(#clientSearchField).enterText('山田');
      await $.native.tap(Selector(text: '山田 太郎'));
      await $(#serviceDropdown).tap();
      await $.native.tap(Selector(text: 'カット & カラー'));
      await $(#confirmButton).tap();
      
      // Process payment
      await $(Icons.shopping_cart_outlined).tap();
      await $(#addServiceButton).tap();
      await $.native.tap(Selector(text: 'カット & カラー'));
      await $(#addProductButton).tap();
      await $.native.tap(Selector(text: 'シャンプー'));
      await $(#checkoutButton).tap();
      
      // Enter cash received
      await $(#cashReceivedField).enterText('10000');
      await $(#processPaymentButton).tap();
      
      // Print receipt
      await $.waitUntilVisible(find.text('印刷しますか？'));
      await $(#printButton).tap();
      
      // Verify transaction completed
      expect($(#changeAmount).text, contains('¥'));
      
      // Check inventory update
      await $(Icons.inventory_outlined).tap();
      await $(#searchField).enterText('シャンプー');
      
      // Verify stock decreased
      final stockText = $(#stockCount).text;
      expect(int.parse(stockText), lessThan(initialStock));
      
      // End of day report
      await $(Icons.assessment_outlined).tap();
      await $(#dailyReportButton).tap();
      
      // Verify report data
      expect($(#totalSales).text, isNotEmpty);
      expect($(#transactionCount).text, equals('1'));
    },
    config: PatrolTestConfig(
      appName: 'SalonX',
      bundleId: 'com.salonx.app',
      androidAppName: 'com.salonx.app',
    ),
  );
}
```

### Multi-Device Sync Test
```dart
// test/e2e/multi_device_sync_test.dart
void main() {
  patrolTest(
    'Real-time sync between multiple tablets',
    ($) async {
      // Device 1: Create appointment
      await $.pumpWidgetAndSettle(SalonXApp());
      await loginAsStaff($, 'staff1@salon.com');
      
      await $(Icons.calendar_today_outlined).tap();
      await createAppointment($,
        clientName: 'Test Client',
        time: '14:00',
        service: 'カット',
      );
      
      // Device 2: Should see appointment immediately
      // This would run on a second device/emulator
      await $.pumpWidgetAndSettle(SalonXApp());
      await loginAsStaff($, 'staff2@salon.com');
      
      await $(Icons.calendar_today_outlined).tap();
      
      // Verify appointment visible
      await $.waitUntilVisible(
        find.text('Test Client'),
        timeout: const Duration(seconds: 2),
      );
      expect($(#appointment14_00).text, contains('カット'));
      
      // Device 2: Update appointment status
      await $(#appointment14_00).tap();
      await $(#statusDropdown).tap();
      await $.native.tap(Selector(text: '施術中'));
      await $(#saveButton).tap();
      
      // Device 1: Should see status update
      // Switch back to device 1 context
      await $.waitUntilVisible(
        find.text('施術中'),
        timeout: const Duration(seconds: 2),
      );
    },
  );
}
```

---

## 6. Golden Testing

### Screen Golden Tests
```dart
// test/golden/dashboard_golden_test.dart
import 'package:golden_toolkit/golden_toolkit.dart';

void main() {
  group('Dashboard Golden Tests', () {
    testGoldens('Dashboard renders correctly', (tester) async {
      // Setup
      final builder = DeviceBuilder()
        ..addScenario(
          name: 'Default state',
          widget: DashboardScreen(
            metrics: DashboardMetrics(
              todaysSales: 156800,
              todaysBookings: 12,
              newClients: 4,
              averageSpend: 13067,
            ),
          ),
        )
        ..addScenario(
          name: 'Empty state',
          widget: DashboardScreen(
            metrics: DashboardMetrics.empty(),
          ),
        )
        ..addScenario(
          name: 'Loading state',
          widget: DashboardScreen(
            isLoading: true,
          ),
        );
      
      // Act
      await tester.pumpDeviceBuilder(builder);
      
      // Assert
      await screenMatchesGolden(tester, 'dashboard_states');
    });
    
    testGoldens('Dashboard on different devices', (tester) async {
      final widget = DashboardScreen(
        metrics: mockMetrics,
      );
      
      final builder = DeviceBuilder()
        ..addScenario(
          name: 'iPad 9th gen',
          widget: widget,
          onCreate: (scenarioWidgetKey) async {
            await tester.binding.setSurfaceSize(
              const Size(1620, 2160), // iPad 9th gen
            );
          },
        )
        ..addScenario(
          name: 'iPad Pro 12.9',
          widget: widget,
          onCreate: (scenarioWidgetKey) async {
            await tester.binding.setSurfaceSize(
              const Size(2048, 2732), // iPad Pro 12.9"
            );
          },
        )
        ..addScenario(
          name: 'Android Tablet',
          widget: widget,
          onCreate: (scenarioWidgetKey) async {
            await tester.binding.setSurfaceSize(
              const Size(1600, 2560), // Generic 10" Android
            );
          },
        );
      
      await tester.pumpDeviceBuilder(builder);
      await screenMatchesGolden(tester, 'dashboard_devices');
    });
  });
}
```

### Component Golden Tests
```dart
// test/golden/components_golden_test.dart
void main() {
  group('Component Golden Tests', () {
    testGoldens('Appointment item states', (tester) async {
      final builder = GoldenBuilder.grid(
        columns: 2,
        widthToHeightRatio: 2,
      )
        ..addScenario(
          'Confirmed',
          AppointmentItem(
            appointment: Appointment(
              clientName: '山田 太郎',
              serviceName: 'カット & カラー',
              staffName: '田中 美容',
              startTime: DateTime(2025, 1, 27, 10, 0),
              status: AppointmentStatus.confirmed,
            ),
          ),
        )
        ..addScenario(
          'In Progress',
          AppointmentItem(
            appointment: Appointment(
              clientName: '佐藤 花子',
              serviceName: 'パーマ',
              staffName: '鈴木 良子',
              startTime: DateTime(2025, 1, 27, 14, 0),
              status: AppointmentStatus.inProgress,
            ),
          ),
        )
        ..addScenario(
          'Completed',
          AppointmentItem(
            appointment: Appointment(
              clientName: '高橋 次郎',
              serviceName: 'カット',
              staffName: '山田 一郎',
              startTime: DateTime(2025, 1, 27, 16, 0),
              status: AppointmentStatus.completed,
            ),
          ),
        )
        ..addScenario(
          'Cancelled',
          AppointmentItem(
            appointment: Appointment(
              clientName: '伊藤 美咲',
              serviceName: 'トリートメント',
              staffName: '佐々木 健',
              startTime: DateTime(2025, 1, 27, 18, 0),
              status: AppointmentStatus.cancelled,
            ),
          ),
        );
      
      await tester.pumpWidgetBuilder(
        builder.build(),
        surfaceSize: const Size(800, 600),
      );
      
      await screenMatchesGolden(tester, 'appointment_items');
    });
  });
}
```

---

## 7. Performance Testing

### Widget Performance Tests
```dart
// test/performance/list_performance_test.dart
void main() {
  testWidgets('Large client list scrolls smoothly', (tester) async {
    // Generate 1000 clients
    final clients = List.generate(
      1000,
      (i) => Client(
        id: 'client$i',
        name: 'Client $i',
        nameKana: 'クライアント $i',
        phone: '090-0000-${i.toString().padLeft(4, '0')}',
      ),
    );
    
    await tester.pumpWidget(
      MaterialApp(
        home: ClientListScreen(clients: clients),
      ),
    );
    
    // Measure frame rendering during scroll
    final frameTimings = <Duration>[];
    tester.binding.addTimingsCallback((timings) {
      for (final timing in timings) {
        frameTimings.add(timing.totalSpan);
      }
    });
    
    // Perform scroll
    await tester.fling(
      find.byType(ListView),
      const Offset(0, -5000),
      2000,
    );
    await tester.pumpAndSettle();
    
    // Verify smooth scrolling (60 fps = 16.67ms per frame)
    final averageFrameTime = frameTimings.reduce((a, b) => a + b) ~/ 
      frameTimings.length;
    
    expect(
      averageFrameTime.inMilliseconds,
      lessThan(20), // Allow some margin
      reason: 'Scrolling should maintain close to 60fps',
    );
  });
}
```

---

## 8. Test Data & Fixtures

### Test Data Factory
```dart
// test/fixtures/test_data_factory.dart
class TestDataFactory {
  static Salon createSalon({
    String? id,
    String? name,
  }) {
    return Salon(
      id: id ?? const Uuid().v4(),
      name: name ?? 'テストサロン',
      phone: '03-1234-5678',
      address: '東京都渋谷区1-2-3',
      postalCode: '150-0001',
    );
  }
  
  static Client createClient({
    String? id,
    String? name,
    String? nameKana,
  }) {
    return Client(
      id: id ?? const Uuid().v4(),
      name: name ?? '山田 太郎',
      nameKana: nameKana ?? 'ヤマダ タロウ',
      phone: '090-1234-5678',
      email: 'yamada@example.com',
    );
  }
  
  static Appointment createAppointment({
    DateTime? startTime,
    AppointmentStatus? status,
  }) {
    final start = startTime ?? DateTime.now().add(const Duration(hours: 1));
    return Appointment(
      id: const Uuid().v4(),
      clientId: 'client1',
      staffId: 'staff1',
      startTime: start,
      endTime: start.add(const Duration(hours: 1)),
      status: status ?? AppointmentStatus.confirmed,
      services: [
        Service(name: 'カット', price: 5000),
      ],
    );
  }
  
  static Transaction createTransaction({
    int? totalAmount,
    PaymentMethod? paymentMethod,
  }) {
    return Transaction(
      id: const Uuid().v4(),
      totalAmount: totalAmount ?? 10000,
      taxAmount: ((totalAmount ?? 10000) * 0.1).round(),
      paymentMethod: paymentMethod ?? PaymentMethod.cash,
      items: [
        TransactionItem(
          type: ItemType.service,
          name: 'カット',
          quantity: 1,
          unitPrice: 5000,
        ),
        TransactionItem(
          type: ItemType.product,
          name: 'シャンプー',
          quantity: 1,
          unitPrice: 3000,
        ),
      ],
    );
  }
}
```

---

## 9. Test Execution & CI/CD

### Test Commands
```bash
# Run all tests
flutter test

# Run with coverage
flutter test --coverage

# Run specific test file
flutter test test/unit/appointment_repository_test.dart

# Run golden tests
flutter test --update-goldens # Update
flutter test test/golden/ # Verify

# Run integration tests
flutter test integration_test/

# Run E2E tests with Patrol
patrol test

# Run performance tests
flutter drive --target=test_driver/app.dart
```

### GitHub Actions CI
```yaml
# .github/workflows/test.yml
name: Test Suite

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: macos-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
        with:
          flutter-version: '3.16.0'
      
      - name: Install dependencies
        run: flutter pub get
      
      - name: Analyze code
        run: flutter analyze
      
      - name: Run tests
        run: flutter test --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          file: coverage/lcov.info
      
      - name: Run golden tests
        run: flutter test test/golden/
      
      - name: Build iOS
        run: flutter build ios --release --no-codesign
      
      - name: Build Android
        run: flutter build apk --release

  e2e:
    runs-on: macos-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Flutter
        uses: subosito/flutter-action@v2
      
      - name: Setup Patrol
        run: |
          dart pub global activate patrol_cli
          patrol doctor
      
      - name: Run E2E tests
        run: patrol test --target integration_test/e2e/
```

---

## Implementation Timeline

- **Week 1**: Unit tests for repositories & use cases
- **Week 2**: Widget tests for all components
- **Week 3**: Integration & E2E tests
- **Week 4**: Golden tests & performance testing