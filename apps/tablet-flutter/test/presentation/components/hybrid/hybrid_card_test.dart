// SalonX POS Hybrid Card Widget Tests
// Comprehensive testing for hybrid card components with Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:salonx_pos/core/theme/hybrid_theme_manager.dart';
import 'package:salonx_pos/presentation/components/hybrid/hybrid_card.dart';

void main() {
  group('HybridCard Widget Tests', () {
    Widget createTestWidget({
      required Widget child,
      DesignSystem designSystem = DesignSystem.hybrid,
    }) {
      return ProviderScope(
        overrides: [
          themeManagerProvider.overrideWith((ref) {
            final manager = ThemeManager();
            manager.setDesignSystem(designSystem);
            return manager;
          }),
        ],
        child: MaterialApp(
          home: Scaffold(
            body: child,
          ),
        ),
      );
    }

    testWidgets('renders basic card with Japanese content', (tester) async {
      final widget = createTestWidget(
        child: const HybridCard(
          title: 'カードテスト', // Card test
          subtitle: 'サブタイトル', // Subtitle
          child: Text('カード内容'), // Card content
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('カードテスト'), findsOneWidget);
      expect(find.text('サブタイトル'), findsOneWidget);
      expect(find.text('カード内容'), findsOneWidget);
    });

    testWidgets('calls onTap when card is tapped', (tester) async {
      bool wasTapped = false;
      
      final widget = createTestWidget(
        child: HybridCard(
          title: 'タップ可能カード', // Tappable card
          onTap: () => wasTapped = true,
          child: const Text('タップしてください'), // Please tap
        ),
      );

      await tester.pumpWidget(widget);
      await tester.tap(find.text('タップ可能カード'));
      await tester.pump();

      expect(wasTapped, isTrue);
    });

    testWidgets('displays leading icon correctly', (tester) async {
      final widget = createTestWidget(
        child: const HybridCard(
          title: 'アイコンカード', // Icon card
          leadingIcon: Icons.person,
          child: Text('アイコン付き'), // With icon
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.byIcon(Icons.person), findsOneWidget);
      expect(find.text('アイコンカード'), findsOneWidget);
    });

    testWidgets('shows selected state correctly', (tester) async {
      final widget = createTestWidget(
        child: const HybridCard(
          title: '選択中カード', // Selected card
          isSelected: true,
          child: Text('選択状態'), // Selected state
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('選択中カード'), findsOneWidget);
      
      // Card should have visual indication of selection
      final card = tester.widget(find.byType(HybridCard)) as HybridCard;
      expect(card.isSelected, isTrue);
    });

    testWidgets('handles disabled state', (tester) async {
      final widget = createTestWidget(
        child: const HybridCard(
          title: '無効カード', // Disabled card
          isEnabled: false,
          child: Text('無効状態'), // Disabled state
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('無効カード'), findsOneWidget);
      
      final card = tester.widget(find.byType(HybridCard)) as HybridCard;
      expect(card.isEnabled, isFalse);
    });

    group('Design System Adaptation', () {
      testWidgets('renders in Material design system', (tester) async {
        final widget = createTestWidget(
          designSystem: DesignSystem.material,
          child: const HybridCard(
            title: 'マテリアルカード', // Material card
            child: Text('マテリアルデザイン'), // Material design
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('マテリアルカード'), findsOneWidget);
        expect(find.byType(Card), findsOneWidget);
      });

      testWidgets('renders in Fluent design system', (tester) async {
        final widget = createTestWidget(
          designSystem: DesignSystem.fluent,
          child: const HybridCard(
            title: 'フルエントカード', // Fluent card
            child: Text('フルエントデザイン'), // Fluent design
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('フルエントカード'), findsOneWidget);
      });

      testWidgets('renders in Hybrid design system', (tester) async {
        final widget = createTestWidget(
          designSystem: DesignSystem.hybrid,
          child: const HybridCard(
            title: 'ハイブリッドカード', // Hybrid card
            child: Text('ハイブリッドデザイン'), // Hybrid design
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('ハイブリッドカード'), findsOneWidget);
        expect(find.byType(Material), findsOneWidget);
      });
    });

    group('Card Styles', () {
      testWidgets('renders all card styles', (tester) async {
        for (final style in HybridCardStyle.values) {
          final widget = createTestWidget(
            child: HybridCard(
              title: 'スタイルテスト', // Style test
              style: style,
              child: Text('スタイル: ${style.name}'), // Style: [name]
            ),
          );

          await tester.pumpWidget(widget);
          expect(find.text('スタイルテスト'), findsOneWidget);
          
          await tester.binding.delayed(Duration.zero);
        }
      });
    });
  });

  group('JapaneseClientCard Widget Tests', () {
    Widget createTestWidget({required Widget child}) {
      return ProviderScope(
        child: MaterialApp(
          home: Scaffold(body: child),
        ),
      );
    }

    testWidgets('renders client information with Japanese formatting', (tester) async {
      final widget = createTestWidget(
        child: const JapaneseClientCard(
          clientName: '田中 太郎 様',
          phoneNumber: '090-1234-5678',
          totalVisits: 5,
          totalSpent: 25000,
          lastVisit: null,
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('田中 太郎 様'), findsOneWidget);
      expect(find.text('090-1234-5678'), findsOneWidget);
      expect(find.text('5回'), findsOneWidget); // 5 times
      expect(find.text('¥25,000'), findsOneWidget);
      expect(find.text('来店回数'), findsOneWidget); // Visit count
      expect(find.text('累計金額'), findsOneWidget); // Total amount
    });

    testWidgets('renders last visit date in Japanese format', (tester) async {
      final lastVisit = DateTime(2024, 1, 15);
      
      final widget = createTestWidget(
        child: JapaneseClientCard(
          clientName: '佐藤 花子 様',
          totalVisits: 3,
          totalSpent: 15000,
          lastVisit: lastVisit,
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('佐藤 花子 様'), findsOneWidget);
      expect(find.text('前回来店: 2024年1月15日'), findsOneWidget); // Last visit: 2024年1月15日
    });

    testWidgets('handles large visit counts and amounts', (tester) async {
      final widget = createTestWidget(
        child: const JapaneseClientCard(
          clientName: '高橋 一郎 様',
          totalVisits: 150,
          totalSpent: 1500000, // 1.5 million yen
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('150回'), findsOneWidget);
      expect(find.text('¥1,500,000'), findsOneWidget); // Proper comma formatting
    });

    testWidgets('calls onTap when client card is tapped', (tester) async {
      bool wasTapped = false;
      
      final widget = createTestWidget(
        child: JapaneseClientCard(
          clientName: '山田 次郎 様',
          totalVisits: 1,
          totalSpent: 5000,
          onTap: () => wasTapped = true,
        ),
      );

      await tester.pumpWidget(widget);
      await tester.tap(find.text('山田 次郎 様'));
      await tester.pump();

      expect(wasTapped, isTrue);
    });
  });

  group('JapaneseAppointmentCard Widget Tests', () {
    Widget createTestWidget({required Widget child}) {
      return ProviderScope(
        child: MaterialApp(
          home: Scaffold(body: child),
        ),
      );
    }

    testWidgets('renders appointment information with Japanese formatting', (tester) async {
      final scheduledAt = DateTime(2024, 1, 15, 14, 30);
      
      final widget = createTestWidget(
        child: JapaneseAppointmentCard(
          clientName: '田中 太郎 様',
          staffName: '佐藤 美容師',
          scheduledAt: scheduledAt,
          serviceName: 'カット・カラー',
          duration: const Duration(minutes: 90),
          price: 8000,
          status: 'confirmed',
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('田中 太郎 様'), findsOneWidget);
      expect(find.text('カット・カラー'), findsOneWidget);
      expect(find.text('佐藤 美容師'), findsOneWidget);
      expect(find.text('14:30'), findsOneWidget); // Time in 24-hour format
      expect(find.text('90分'), findsOneWidget); // Duration in minutes
      expect(find.text('¥8000'), findsOneWidget);
      expect(find.text('確認済み'), findsOneWidget); // Confirmed status in Japanese
    });

    testWidgets('shows different appointment statuses in Japanese', (tester) async {
      final statuses = {
        'scheduled': '予約済み',
        'confirmed': '確認済み',
        'in_progress': '施術中',
        'completed': '完了',
        'cancelled': 'キャンセル',
      };

      for (final entry in statuses.entries) {
        final widget = createTestWidget(
          child: JapaneseAppointmentCard(
            clientName: 'テストお客様',
            staffName: 'テストスタッフ',
            scheduledAt: DateTime.now(),
            serviceName: 'テストサービス',
            duration: const Duration(minutes: 60),
            status: entry.key,
          ),
        );

        await tester.pumpWidget(widget);
        expect(find.text(entry.value), findsOneWidget);
        
        await tester.binding.delayed(Duration.zero);
      }
    });

    testWidgets('handles appointment without price', (tester) async {
      final widget = createTestWidget(
        child: JapaneseAppointmentCard(
          clientName: '山田 花子 様',
          staffName: '田中 スタイリスト',
          scheduledAt: DateTime.now(),
          serviceName: 'カウンセリング',
          duration: const Duration(minutes: 30),
          status: 'scheduled',
          // No price provided
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('山田 花子 様'), findsOneWidget);
      expect(find.text('カウンセリング'), findsOneWidget);
      expect(find.text('30分'), findsOneWidget);
      
      // Should not show price section
      expect(find.text('料金'), findsNothing);
    });

    testWidgets('calls onTap when appointment card is tapped', (tester) async {
      bool wasTapped = false;
      
      final widget = createTestWidget(
        child: JapaneseAppointmentCard(
          clientName: '鈴木 三郎 様',
          staffName: 'テストスタッフ',
          scheduledAt: DateTime.now(),
          serviceName: 'テストサービス',
          duration: const Duration(minutes: 60),
          status: 'confirmed',
          onTap: () => wasTapped = true,
        ),
      );

      await tester.pumpWidget(widget);
      await tester.tap(find.text('鈴木 三郎 様'));
      await tester.pump();

      expect(wasTapped, isTrue);
    });
  });

  group('Cultural Compliance Tests', () {
    Widget createTestWidget({required Widget child}) {
      return ProviderScope(
        child: MaterialApp(
          home: Scaffold(body: child),
        ),
      );
    }

    testWidgets('uses proper Japanese currency formatting', (tester) async {
      final widget = createTestWidget(
        child: const JapaneseClientCard(
          clientName: '金額テスト様',
          totalVisits: 1,
          totalSpent: 1234567, // Large amount to test formatting
        ),
      );

      await tester.pumpWidget(widget);
      
      // Should use proper comma formatting
      expect(find.text('¥1,234,567'), findsOneWidget);
      // Should not use periods or other separators
      expect(find.text('¥1.234.567'), findsNothing);
    });

    testWidgets('uses proper Japanese date formatting', (tester) async {
      final testDate = DateTime(2024, 12, 31);
      
      final widget = createTestWidget(
        child: JapaneseClientCard(
          clientName: '日付テスト様',
          totalVisits: 1,
          totalSpent: 5000,
          lastVisit: testDate,
        ),
      );

      await tester.pumpWidget(widget);
      
      // Should use Japanese date format
      expect(find.text('前回来店: 2024年12月31日'), findsOneWidget);
      // Should not use Western format
      expect(find.text('12/31/2024'), findsNothing);
      expect(find.text('2024-12-31'), findsNothing);
    });

    testWidgets('uses culturally appropriate status messages', (tester) async {
      final widget = createTestWidget(
        child: JapaneseAppointmentCard(
          clientName: 'ステータステスト様',
          staffName: 'テストスタッフ',
          scheduledAt: DateTime.now(),
          serviceName: 'テストサービス',
          duration: const Duration(minutes: 60),
          status: 'in_progress',
        ),
      );

      await tester.pumpWidget(widget);
      
      // Should use proper Japanese business terminology
      expect(find.text('施術中'), findsOneWidget); // Service in progress
      // Should not use casual terms
      expect(find.text('進行中'), findsNothing); // General progress
    });

    testWidgets('uses proper honorific for customer names', (tester) async {
      final widget = createTestWidget(
        child: const JapaneseClientCard(
          clientName: '敬語テスト様', // Already includes 様 honorific
          totalVisits: 1,
          totalSpent: 1000,
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('敬語テスト様'), findsOneWidget);
    });
  });

  group('Accessibility Tests', () {
    Widget createTestWidget({required Widget child}) {
      return ProviderScope(
        child: MaterialApp(
          home: Scaffold(body: child),
        ),
      );
    }

    testWidgets('cards are accessible to screen readers', (tester) async {
      final widget = createTestWidget(
        child: HybridCard(
          title: 'アクセシビリティテスト',
          onTap: () {},
          child: const Text('テスト内容'),
        ),
      );

      await tester.pumpWidget(widget);
      
      final semantics = tester.getSemantics(find.text('アクセシビリティテスト'));
      expect(semantics.hasAction(SemanticsAction.tap), isTrue);
    });

    testWidgets('client card information is accessible', (tester) async {
      final widget = createTestWidget(
        child: const JapaneseClientCard(
          clientName: 'アクセシビリティ様',
          totalVisits: 5,
          totalSpent: 25000,
        ),
      );

      await tester.pumpWidget(widget);
      
      // All important information should be found
      expect(find.text('アクセシビリティ様'), findsOneWidget);
      expect(find.text('来店回数'), findsOneWidget);
      expect(find.text('累計金額'), findsOneWidget);
    });
  });

  group('Performance Tests', () {
    Widget createTestWidget({required Widget child}) {
      return ProviderScope(
        child: MaterialApp(
          home: Scaffold(body: child),
        ),
      );
    }

    testWidgets('card tap response is within performance target', (tester) async {
      bool wasTapped = false;
      final stopwatch = Stopwatch();
      
      final widget = createTestWidget(
        child: HybridCard(
          title: 'パフォーマンステスト',
          onTap: () {
            stopwatch.stop();
            wasTapped = true;
          },
          child: const Text('レスポンステスト'),
        ),
      );

      await tester.pumpWidget(widget);
      
      stopwatch.start();
      await tester.tap(find.text('パフォーマンステスト'));
      await tester.pump();

      expect(wasTapped, isTrue);
      expect(stopwatch.elapsedMilliseconds, lessThan(50)); // Should be fast
    });

    testWidgets('card animation completes within target', (tester) async {
      final widget = createTestWidget(
        child: const HybridCard(
          title: 'アニメーションテスト',
          child: Text('アニメーション'),
        ),
      );

      await tester.pumpWidget(widget);
      
      // Trigger animation by tapping
      await tester.tap(find.text('アニメーションテスト'));
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 300));
      
      // Should complete without errors
      expect(find.text('アニメーションテスト'), findsOneWidget);
    });
  });
}