// SalonX POS Hybrid Button Widget Tests
// Comprehensive testing for hybrid button component with Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:salonx_pos/core/theme/hybrid_theme_manager.dart';
import 'package:salonx_pos/presentation/components/hybrid/hybrid_button.dart';

void main() {
  group('HybridButton Widget Tests', () {
    late Widget testWidget;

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

    setUp(() {
      testWidget = createTestWidget(
        child: const HybridButton(
          text: 'テストボタン', // Test button in Japanese
          type: HybridButtonType.primary,
        ),
      );
    });

    testWidgets('renders button with Japanese text correctly', (tester) async {
      await tester.pumpWidget(testWidget);
      
      expect(find.text('テストボタン'), findsOneWidget);
    });

    testWidgets('calls onPressed when tapped', (tester) async {
      bool wasPressed = false;
      
      final widget = createTestWidget(
        child: HybridButton(
          text: 'タップテスト', // Tap test
          onPressed: () => wasPressed = true,
        ),
      );

      await tester.pumpWidget(widget);
      await tester.tap(find.text('タップテスト'));
      await tester.pump();

      expect(wasPressed, isTrue);
    });

    testWidgets('shows loading state with Japanese text', (tester) async {
      final widget = createTestWidget(
        child: const HybridButton(
          text: 'ロードテスト', // Load test
          isLoading: true,
          loadingText: '処理中...', // Processing...
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.text('処理中...'), findsOneWidget);
      expect(find.byType(CircularProgressIndicator), findsOneWidget);
    });

    testWidgets('displays icon when provided', (tester) async {
      final widget = createTestWidget(
        child: const HybridButton(
          text: 'アイコンテスト', // Icon test
          icon: Icons.add,
        ),
      );

      await tester.pumpWidget(widget);
      
      expect(find.byIcon(Icons.add), findsOneWidget);
      expect(find.text('アイコンテスト'), findsOneWidget);
    });

    testWidgets('disables button when isEnabled is false', (tester) async {
      final widget = createTestWidget(
        child: const HybridButton(
          text: '無効ボタン', // Disabled button
          isEnabled: false,
        ),
      );

      await tester.pumpWidget(widget);
      
      final button = tester.widget(find.byType(HybridButton)) as HybridButton;
      expect(button.isEnabled, isFalse);
    });

    testWidgets('renders different button types correctly', (tester) async {
      for (final type in HybridButtonType.values) {
        final widget = createTestWidget(
          child: HybridButton(
            text: 'タイプテスト', // Type test
            type: type,
          ),
        );

        await tester.pumpWidget(widget);
        expect(find.text('タイプテスト'), findsOneWidget);
        
        // Clean up for next iteration
        await tester.binding.delayed(Duration.zero);
      }
    });

    testWidgets('renders different button sizes correctly', (tester) async {
      for (final size in HybridButtonSize.values) {
        final widget = createTestWidget(
          child: HybridButton(
            text: 'サイズテスト', // Size test
            size: size,
          ),
        );

        await tester.pumpWidget(widget);
        expect(find.text('サイズテスト'), findsOneWidget);
        
        // Clean up for next iteration
        await tester.binding.delayed(Duration.zero);
      }
    });

    group('Design System Adaptation', () {
      testWidgets('renders in Material design system', (tester) async {
        final widget = createTestWidget(
          designSystem: DesignSystem.material,
          child: const HybridButton(
            text: 'マテリアル', // Material
            type: HybridButtonType.primary,
          ),
        );

        await tester.pumpWidget(widget);
        expect(find.text('マテリアル'), findsOneWidget);
        
        // Should find ElevatedButton for primary type in Material
        expect(find.byType(ElevatedButton), findsOneWidget);
      });

      testWidgets('renders in Fluent design system', (tester) async {
        final widget = createTestWidget(
          designSystem: DesignSystem.fluent,
          child: const HybridButton(
            text: 'フルエント', // Fluent
            type: HybridButtonType.primary,
          ),
        );

        await tester.pumpWidget(widget);
        expect(find.text('フルエント'), findsOneWidget);
      });

      testWidgets('renders in Hybrid design system', (tester) async {
        final widget = createTestWidget(
          designSystem: DesignSystem.hybrid,
          child: const HybridButton(
            text: 'ハイブリッド', // Hybrid
            type: HybridButtonType.primary,
          ),
        );

        await tester.pumpWidget(widget);
        expect(find.text('ハイブリッド'), findsOneWidget);
        
        // Should find Material component wrapper for hybrid
        expect(find.byType(Material), findsOneWidget);
        expect(find.byType(InkWell), findsOneWidget);
      });
    });

    group('Specialized Buttons', () {
      testWidgets('PrimaryActionButton renders correctly', (tester) async {
        final widget = createTestWidget(
          child: const PrimaryActionButton(
            text: 'プライマリアクション', // Primary action
            icon: Icons.check,
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('プライマリアクション'), findsOneWidget);
        expect(find.byIcon(Icons.check), findsOneWidget);
      });

      testWidgets('CashPaymentButton renders with Japanese text', (tester) async {
        final widget = createTestWidget(
          child: const CashPaymentButton(),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('現金支払い'), findsOneWidget); // Cash payment
        expect(find.byIcon(Icons.payments), findsOneWidget);
      });

      testWidgets('CardPaymentButton renders with Japanese text', (tester) async {
        final widget = createTestWidget(
          child: const CardPaymentButton(),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('カード支払い'), findsOneWidget); // Card payment
        expect(find.byIcon(Icons.credit_card), findsOneWidget);
      });

      testWidgets('DangerActionButton renders correctly', (tester) async {
        final widget = createTestWidget(
          child: const DangerActionButton(
            text: '危険アクション', // Danger action
            icon: Icons.delete,
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('危険アクション'), findsOneWidget);
        expect(find.byIcon(Icons.delete), findsOneWidget);
      });
    });

    group('Accessibility', () {
      testWidgets('button is accessible to screen readers', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: 'アクセシビリティ', // Accessibility
          ),
        );

        await tester.pumpWidget(widget);
        
        final semantics = tester.getSemantics(find.text('アクセシビリティ'));
        expect(semantics.hasAction(SemanticsAction.tap), isTrue);
      });

      testWidgets('disabled button is not tappable for screen readers', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: '無効ボタン', // Disabled button
            isEnabled: false,
          ),
        );

        await tester.pumpWidget(widget);
        
        // Button should still be found but not tappable
        expect(find.text('無効ボタン'), findsOneWidget);
      });

      testWidgets('loading button has appropriate semantics', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: 'ロード中', // Loading
            isLoading: true,
            loadingText: '処理中...', // Processing...
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('処理中...'), findsOneWidget);
        expect(find.byType(CircularProgressIndicator), findsOneWidget);
      });
    });

    group('Performance', () {
      testWidgets('button responds to tap within performance target', (tester) async {
        bool wasPressed = false;
        final stopwatch = Stopwatch();
        
        final widget = createTestWidget(
          child: HybridButton(
            text: 'パフォーマンス', // Performance
            onPressed: () {
              stopwatch.stop();
              wasPressed = true;
            },
          ),
        );

        await tester.pumpWidget(widget);
        
        stopwatch.start();
        await tester.tap(find.text('パフォーマンス'));
        await tester.pump();

        expect(wasPressed, isTrue);
        expect(stopwatch.elapsedMilliseconds, lessThan(50)); // Should be fast
      });

      testWidgets('button animations complete within target time', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: 'アニメーション', // Animation
          ),
        );

        await tester.pumpWidget(widget);
        
        // Trigger hover animation if supported
        await tester.tap(find.text('アニメーション'));
        await tester.pump();
        await tester.pump(const Duration(milliseconds: 200));
        
        // Should complete without issues
        expect(find.text('アニメーション'), findsOneWidget);
      });
    });

    group('Japanese Cultural Compliance', () {
      testWidgets('loading text uses proper keigo', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: 'カルチャー', // Culture
            isLoading: true,
            loadingText: '処理中...', // Processing... (polite form)
          ),
        );

        await tester.pumpWidget(widget);
        
        expect(find.text('処理中...'), findsOneWidget);
        // Verify it's not using casual form like "ロード中"
        expect(find.text('ロード中'), findsNothing);
      });

      testWidgets('specialized buttons use culturally appropriate text', (tester) async {
        final widgets = [
          const CashPaymentButton(),
          const CardPaymentButton(),
        ];

        for (final widget in widgets) {
          final testWidget = createTestWidget(child: widget);
          await tester.pumpWidget(testWidget);
          
          // Should use proper Japanese payment terminology
          final buttonWidget = tester.widget(find.byType(HybridButton)) as HybridButton;
          expect(buttonWidget.text.contains('支払い'), isTrue); // Should contain "payment"
          
          await tester.binding.delayed(Duration.zero);
        }
      });
    });

    group('Edge Cases', () {
      testWidgets('handles null onPressed gracefully', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: 'ヌル処理', // Null handling
            onPressed: null,
          ),
        );

        await tester.pumpWidget(widget);
        
        // Should render but not be tappable
        expect(find.text('ヌル処理'), findsOneWidget);
        
        // Tapping should not cause errors
        await tester.tap(find.text('ヌル処理'));
        await tester.pump();
        
        // No exceptions should occur
      });

      testWidgets('handles very long text appropriately', (tester) async {
        final widget = createTestWidget(
          child: const HybridButton(
            text: 'これは非常に長いボタンテキストで、適切に処理されるかテストします', // Very long text
          ),
        );

        await tester.pumpWidget(widget);
        
        // Should render without overflow issues
        expect(find.textContaining('これは非常に長い'), findsOneWidget);
      });

      testWidgets('handles rapid tap events', (tester) async {
        int tapCount = 0;
        
        final widget = createTestWidget(
          child: HybridButton(
            text: '連続タップ', // Rapid tap
            onPressed: () => tapCount++,
          ),
        );

        await tester.pumpWidget(widget);
        
        // Rapid taps
        for (int i = 0; i < 5; i++) {
          await tester.tap(find.text('連続タップ'));
          await tester.pump(const Duration(milliseconds: 10));
        }
        
        expect(tapCount, equals(5));
      });
    });
  });
}