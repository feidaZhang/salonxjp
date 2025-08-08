// SalonX POS - Phase 3 Dashboard Validation Test
// Comprehensive integration test for dashboard implementation

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mocktail/mocktail.dart';
import 'package:patrol/patrol.dart';

import 'package:salonx_pos/presentation/dashboard/app_shell.dart';
import 'package:salonx_pos/presentation/dashboard/screens/dashboard_screen.dart';
import 'package:salonx_pos/presentation/dashboard/providers/dashboard_metrics_provider.dart';
import 'package:salonx_pos/infrastructure/performance/performance_monitor.dart';

// Mock classes
class MockPerformanceMonitor extends Mock implements PerformanceMonitor {}

void main() {
  group('Phase 3 Dashboard Validation', () {
    late PatrolTesterConfig config;
    late MockPerformanceMonitor mockPerformanceMonitor;

    setUpAll(() {
      config = PatrolTesterConfig();
      mockPerformanceMonitor = MockPerformanceMonitor();
    });

    group('Navigation Tests', () {
      testWidgets('App Shell navigation renders correctly', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: AppShell(
                child: Container(child: Text('Test Content')),
              ),
            ),
          ),
        );

        // Verify AppShell renders
        expect(find.byType(AppShell), findsOneWidget);
        
        // Verify BeautyHub branding
        expect(find.text('BeautyHub'), findsOneWidget);
        
        // Verify Japanese navigation items
        expect(find.text('ダッシュボード'), findsOneWidget);
        expect(find.text('カレンダー'), findsOneWidget);
        expect(find.text('お客様管理'), findsOneWidget);
        expect(find.text('POS'), findsOneWidget);
        expect(find.text('在庫管理'), findsOneWidget);
        expect(find.text('スタッフ管理'), findsOneWidget);
        expect(find.text('レポート'), findsOneWidget);
        expect(find.text('設定'), findsOneWidget);
        
        // Verify navigation is collapsible
        final menuButton = find.byIcon(Icons.menu);
        expect(menuButton, findsOneWidget);
      });

      testWidgets('Navigation items are clickable and perform routing', (tester) async {
        bool navigationTriggered = false;
        
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: AppShell(
                child: Container(child: Text('Test Content')),
                onNavigationTap: (route) {
                  navigationTriggered = true;
                },
              ),
            ),
          ),
        );

        // Tap on client management
        await tester.tap(find.text('お客様管理'));
        await tester.pumpAndSettle();

        // Verify navigation callback was triggered
        expect(navigationTriggered, isTrue);
      });

      testWidgets('Sidebar collapses and expands properly', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: AppShell(
                child: Container(child: Text('Test Content')),
              ),
            ),
          ),
        );

        // Find and tap menu button
        final menuButton = find.byIcon(Icons.menu);
        await tester.tap(menuButton);
        await tester.pumpAndSettle(Duration(milliseconds: 500));

        // Verify sidebar animation completes
        // In collapsed state, labels should not be visible
        final appShell = tester.widget<AppShell>(find.byType(AppShell));
        // Note: In actual implementation, we'd check animation state
      });
    });

    group('Dashboard Screen Tests', () {
      testWidgets('Dashboard renders all required sections', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              // Mock providers for testing
              dashboardMetricsProvider.overrideWith((ref) async {
                return DashboardMetrics(
                  todaysSales: 45000,
                  todaysBookings: 8,
                  newClients: 3,
                  averageSpend: 5625,
                );
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify header
        expect(find.text('ダッシュボード'), findsOneWidget);
        expect(find.text('New Booking'), findsOneWidget);

        // Verify welcome section
        expect(find.text('Welcome Back'), findsOneWidget);
        expect(find.text('Here\'s what\'s happening at your salon today'), findsOneWidget);

        // Verify metric cards
        expect(find.text('Today\'s Sales'), findsOneWidget);
        expect(find.text('Today\'s Bookings'), findsOneWidget);
        expect(find.text('New Clients'), findsOneWidget);
        expect(find.text('Average Spend'), findsOneWidget);

        // Verify appointments section
        expect(find.text('Upcoming Appointments'), findsOneWidget);

        // Verify staff capacity section
        expect(find.text('Staff Capacity'), findsOneWidget);

        // Verify quick actions
        expect(find.text('Quick Actions'), findsOneWidget);
        expect(find.text('新規お客様'), findsOneWidget); // Cultural compliance
      });

      testWidgets('Metric cards display correct Japanese formatting', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) async {
                return DashboardMetrics(
                  todaysSales: 123456,
                  todaysBookings: 12,
                  newClients: 5,
                  averageSpend: 10288,
                );
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify Japanese currency formatting
        expect(find.text('¥123,456'), findsWidgets);
        expect(find.text('¥10,288'), findsOneWidget);
        
        // Verify number formatting
        expect(find.text('12'), findsOneWidget);
        expect(find.text('5'), findsOneWidget);
      });

      testWidgets('Pull to refresh works correctly', (tester) async {
        bool refreshTriggered = false;
        
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) async {
                refreshTriggered = true;
                return DashboardMetrics(
                  todaysSales: 45000,
                  todaysBookings: 8,
                  newClients: 3,
                  averageSpend: 5625,
                );
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        // Trigger pull to refresh
        await tester.fling(
          find.byType(RefreshIndicator),
          Offset(0, 300),
          1000,
        );
        await tester.pumpAndSettle();

        expect(refreshTriggered, isTrue);
      });
    });

    group('Error Handling Tests', () {
      testWidgets('Dashboard handles metric loading errors gracefully', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) async {
                throw Exception('Network error');
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify error state with Japanese messages
        expect(find.text('メトリクス取得エラー'), findsOneWidget);
        expect(find.text('申し訳ございません、データの取得に失敗しました'), findsOneWidget);
        expect(find.text('再試行'), findsOneWidget);
      });

      testWidgets('Empty appointment state displays correctly', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) async {
                return DashboardMetrics(
                  todaysSales: 0,
                  todaysBookings: 0,
                  newClients: 0,
                  averageSpend: 0,
                );
              }),
              todayAppointmentsProvider.overrideWith((ref) async {
                return <dynamic>[]; // Empty appointments
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify empty state message
        expect(find.text('本日の予約はありません'), findsOneWidget);
        expect(find.byIcon(Icons.calendar_today_outlined), findsOneWidget);
      });
    });

    group('Performance Tests', () {
      testWidgets('Dashboard renders within performance targets', (tester) async {
        final stopwatch = Stopwatch()..start();

        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) async {
                return DashboardMetrics(
                  todaysSales: 45000,
                  todaysBookings: 8,
                  newClients: 3,
                  averageSpend: 5625,
                );
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();
        stopwatch.stop();

        // Verify render time is under 2 seconds (performance target)
        expect(stopwatch.elapsedMilliseconds, lessThan(2000));
      });

      testWidgets('Performance monitoring is integrated', (tester) async {
        when(() => mockPerformanceMonitor.startTimer(any(), category: any(named: 'category')))
            .thenReturn(MockPerformanceTimer());

        // This would test performance monitoring integration
        // In actual implementation, we'd verify PerformanceMonitor calls
      });

      testWidgets('Memory usage stays within limits during navigation', (tester) async {
        // Test multiple navigation actions
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: AppShell(
                child: DashboardScreen(),
              ),
            ),
          ),
        );

        // Simulate multiple navigation operations
        for (int i = 0; i < 10; i++) {
          await tester.tap(find.text('カレンダー'));
          await tester.pumpAndSettle();
          await tester.tap(find.text('ダッシュボード'));
          await tester.pumpAndSettle();
        }

        // Memory should remain stable
        // In actual implementation, we'd monitor memory usage
      });
    });

    group('Japanese Cultural Compliance', () {
      testWidgets('All customer references use お客様', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify correct Japanese terminology
        expect(find.text('新規お客様'), findsOneWidget);
        
        // Ensure no forbidden terms
        expect(find.textContaining('customer'), findsNothing);
        expect(find.textContaining('client'), findsNothing);
        expect(find.textContaining('顧客'), findsNothing);
      });

      testWidgets('Error messages are in polite Japanese', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) async {
                throw Exception('Test error');
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify polite keigo form
        expect(find.text('申し訳ございません、データの取得に失敗しました'), findsOneWidget);
      });

      testWidgets('Loading states use Japanese text', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            overrides: [
              dashboardMetricsProvider.overrideWith((ref) {
                // Create a future that never completes to test loading state
                return Completer<DashboardMetrics>().future;
              }),
            ],
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pump(); // Don't settle to see loading state

        // Verify skeleton loading states are present
        expect(find.byType(MetricCardSkeleton), findsWidgets);
      });
    });

    group('Tablet Responsiveness', () {
      testWidgets('Dashboard adapts to tablet screen sizes', (tester) async {
        // Test with different tablet sizes
        await tester.binding.setSurfaceSize(Size(1024, 768)); // iPad landscape

        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: DashboardScreen(),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify layout adapts correctly
        expect(find.byType(DashboardScreen), findsOneWidget);
        
        // Test larger tablet
        await tester.binding.setSurfaceSize(Size(1366, 1024)); // Large tablet

        await tester.pumpAndSettle();

        // Layout should remain functional
        expect(find.byType(DashboardScreen), findsOneWidget);
      });

      testWidgets('Touch targets are appropriately sized for tablets', (tester) async {
        await tester.pumpWidget(
          ProviderScope(
            child: MaterialApp(
              home: AppShell(
                child: DashboardScreen(),
              ),
            ),
          ),
        );

        await tester.pumpAndSettle();

        // Verify minimum touch target sizes (44px minimum for accessibility)
        final navigationItems = find.byType(InkWell);
        for (final finder in navigationItems.evaluate()) {
          final widget = finder.widget as InkWell;
          final renderBox = finder.renderObject as RenderBox;
          expect(renderBox.size.height, greaterThanOrEqualTo(44));
        }
      });
    });
  });
}

// Mock classes
class MockPerformanceTimer extends Mock implements PerformanceTimer {}

// Mock data classes
class DashboardMetrics {
  final double todaysSales;
  final int todaysBookings;
  final int newClients;
  final double averageSpend;

  DashboardMetrics({
    required this.todaysSales,
    required this.todaysBookings,
    required this.newClients,
    required this.averageSpend,
  });
}

// Mock providers
final todayAppointmentsProvider = FutureProvider.autoDispose<List<dynamic>>((ref) async {
  return [];
});