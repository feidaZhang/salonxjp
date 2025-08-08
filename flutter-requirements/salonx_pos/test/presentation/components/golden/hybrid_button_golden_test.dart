// SalonX POS Hybrid Button Golden Tests
// Visual regression testing for hybrid button components across all design systems

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:golden_toolkit/golden_toolkit.dart';
import 'package:salonx_pos/presentation/components/hybrid/hybrid_button.dart';
import 'golden_test_utils.dart';

void main() {
  group('HybridButton Golden Tests', () {
    setUpAll(() async {
      await loadAppFonts(); // Load Noto Sans JP fonts for testing
    });

    testGoldens('Basic Button Types', (tester) async {
      final buttonTypes = [
        const HybridButton(
          text: 'プライマリ',
          type: HybridButtonType.primary,
        ),
        const HybridButton(
          text: 'セカンダリ',
          type: HybridButtonType.secondary,
        ),
        const HybridButton(
          text: 'アウトライン',
          type: HybridButtonType.outline,
        ),
        const HybridButton(
          text: 'テキスト',
          type: HybridButtonType.text,
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'button_types',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: buttonTypes.map((button) => Padding(
            padding: const EdgeInsets.all(8),
            child: button,
          )).toList(),
        ),
      );
    });

    testGoldens('Button Sizes', (tester) async {
      final buttonSizes = [
        const HybridButton(
          text: 'スモール',
          size: HybridButtonSize.small,
        ),
        const HybridButton(
          text: 'ミディアム',
          size: HybridButtonSize.medium,
        ),
        const HybridButton(
          text: 'ラージ',
          size: HybridButtonSize.large,
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'button_sizes',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: buttonSizes.map((button) => Padding(
            padding: const EdgeInsets.all(8),
            child: button,
          )).toList(),
        ),
      );
    });

    testGoldens('Button States', (tester) async {
      final buttonStates = [
        const HybridButton(
          text: '通常',
          type: HybridButtonType.primary,
        ),
        const HybridButton(
          text: '無効',
          type: HybridButtonType.primary,
          isEnabled: false,
        ),
        const HybridButton(
          text: '読み込み中',
          type: HybridButtonType.primary,
          isLoading: true,
          loadingText: '処理中...',
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'button_states',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: buttonStates.map((button) => Padding(
            padding: const EdgeInsets.all(8),
            child: button,
          )).toList(),
        ),
      );
    });

    testGoldens('Buttons with Icons', (tester) async {
      final buttonWithIcons = [
        const HybridButton(
          text: 'アイコン付き',
          type: HybridButtonType.primary,
          icon: Icons.add,
        ),
        const HybridButton(
          text: '保存',
          type: HybridButtonType.secondary,
          icon: Icons.save,
        ),
        const HybridButton(
          text: '削除',
          type: HybridButtonType.outline,
          icon: Icons.delete,
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'button_with_icons',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: buttonWithIcons.map((button) => Padding(
            padding: const EdgeInsets.all(8),
            child: button,
          )).toList(),
        ),
      );
    });

    testGoldens('Specialized Buttons', (tester) async {
      final specializedButtons = [
        const PrimaryActionButton(
          text: 'プライマリアクション',
          icon: Icons.check,
        ),
        const CashPaymentButton(),
        const CardPaymentButton(),
        const DangerActionButton(
          text: '危険なアクション',
          icon: Icons.warning,
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'specialized_buttons',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: specializedButtons.map((button) => Padding(
            padding: const EdgeInsets.all(8),
            child: button,
          )).toList(),
        ),
      );
    });

    testGoldens('Long Text Handling', (tester) async {
      await GoldenTestHelper.testAllDesignSystems(
        'button_long_text',
        const SizedBox(
          width: 200,
          child: HybridButton(
            text: 'これは非常に長いボタンテキストです',
            type: HybridButtonType.primary,
          ),
        ),
      );
    });

    testGoldens('Tablet Layout Variations', (tester) async {
      final tabletButtons = Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceEvenly,
            children: [
              const HybridButton(
                text: '現金支払い',
                type: HybridButtonType.primary,
                icon: Icons.payments,
              ),
              const HybridButton(
                text: 'カード支払い',
                type: HybridButtonType.secondary,
                icon: Icons.credit_card,
              ),
            ],
          ),
          const SizedBox(height: 16),
          const HybridButton(
            text: '取引完了',
            type: HybridButtonType.primary,
            size: HybridButtonSize.large,
            icon: Icons.check_circle,
          ),
        ],
      );

      await GoldenTestHelper.testAllTabletSizes(
        'tablet_button_layout',
        tabletButtons,
      );
    });

    testGoldens('Japanese vs English Locales', (tester) async {
      const buttonInBothLanguages = HybridButton(
        text: 'Button / ボタン',
        type: HybridButtonType.primary,
        icon: Icons.language,
      );

      await GoldenTestHelper.testBothLocales(
        'button_locales',
        buttonInBothLanguages,
      );
    });

    testGoldens('Payment Button Layout', (tester) async {
      final paymentLayout = Container(
        padding: const EdgeInsets.all(16),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            // Payment amount display
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                border: Border.all(color: Colors.grey.shade300),
                borderRadius: BorderRadius.circular(8),
              ),
              child: const Text(
                '¥12,500',
                style: TextStyle(
                  fontSize: 32,
                  fontWeight: FontWeight.bold,
                  fontFamily: 'NotoSansJP',
                ),
              ),
            ),
            const SizedBox(height: 24),
            // Payment method buttons
            Row(
              children: [
                const Expanded(
                  child: CashPaymentButton(),
                ),
                const SizedBox(width: 16),
                const Expanded(
                  child: CardPaymentButton(),
                ),
              ],
            ),
            const SizedBox(height: 16),
            // Action buttons
            Row(
              children: [
                Expanded(
                  child: HybridButton(
                    text: 'キャンセル',
                    type: HybridButtonType.outline,
                    onPressed: () {},
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: HybridButton(
                    text: '確定',
                    type: HybridButtonType.primary,
                    icon: Icons.check,
                    onPressed: () {},
                  ),
                ),
              ],
            ),
          ],
        ),
      );

      await GoldenTestHelper.testAllDesignSystems(
        'payment_button_layout',
        paymentLayout,
      );
    });

    testGoldens('Accessibility Focus States', (tester) async {
      // Create buttons in focused state for accessibility testing
      await GoldenTestHelper.testAllDesignSystems(
        'button_accessibility',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Focus(
              autofocus: true,
              child: const HybridButton(
                text: 'フォーカス中',
                type: HybridButtonType.primary,
              ),
            ),
            const SizedBox(height: 16),
            const HybridButton(
              text: '通常状態',
              type: HybridButtonType.secondary,
            ),
          ],
        ),
      );
    });
  });
}