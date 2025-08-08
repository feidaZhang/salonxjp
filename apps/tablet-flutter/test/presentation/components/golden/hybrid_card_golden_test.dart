// SalonX POS Hybrid Card Golden Tests
// Visual regression testing for hybrid card components with Japanese cultural formatting

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:golden_toolkit/golden_toolkit.dart';
import 'package:salonx_pos/presentation/components/hybrid/hybrid_card.dart';
import 'golden_test_utils.dart';

void main() {
  group('HybridCard Golden Tests', () {
    setUpAll(() async {
      await loadAppFonts(); // Load Noto Sans JP fonts for testing
    });

    testGoldens('Basic Card Types', (tester) async {
      final cardTypes = [
        const HybridCard(
          title: '基本カード',
          subtitle: 'サブタイトル',
          child: Text('カード内容'),
        ),
        const HybridCard(
          title: 'アイコン付きカード',
          subtitle: 'アイコンがあります',
          leadingIcon: Icons.person,
          child: Text('アイコン付きの内容'),
        ),
        const HybridCard(
          title: '選択中カード',
          subtitle: '選択状態',
          isSelected: true,
          child: Text('選択されています'),
        ),
        const HybridCard(
          title: '無効カード',
          subtitle: '無効状態',
          isEnabled: false,
          child: Text('無効状態です'),
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'card_types',
        SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: cardTypes.map((card) => Padding(
              padding: const EdgeInsets.all(8),
              child: SizedBox(width: 300, child: card),
            )).toList(),
          ),
        ),
      );
    });

    testGoldens('Card Styles', (tester) async {
      final cardStyles = HybridCardStyle.values.map((style) => 
        HybridCard(
          title: 'スタイル: ${style.name}',
          style: style,
          child: Text('${style.name} スタイルのカード'),
        ),
      ).toList();

      await GoldenTestHelper.testAllDesignSystems(
        'card_styles',
        SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: cardStyles.map((card) => Padding(
              padding: const EdgeInsets.all(8),
              child: SizedBox(width: 300, child: card),
            )).toList(),
          ),
        ),
      );
    });

    testGoldens('Japanese Client Cards', (tester) async {
      final clientCards = [
        const JapaneseClientCard(
          clientName: '田中 太郎 様',
          phoneNumber: '090-1234-5678',
          totalVisits: 5,
          totalSpent: 25000,
          lastVisit: null,
        ),
        JapaneseClientCard(
          clientName: '佐藤 花子 様',
          phoneNumber: '03-1234-5678',
          totalVisits: 12,
          totalSpent: 85000,
          lastVisit: DateTime(2024, 1, 15),
        ),
        const JapaneseClientCard(
          clientName: '山田 次郎 様',
          totalVisits: 1,
          totalSpent: 8500,
          // First-time client, no phone or last visit
        ),
        const JapaneseClientCard(
          clientName: '高橋 三郎 様',
          phoneNumber: '090-9876-5432',
          totalVisits: 150,
          totalSpent: 1500000, // High-value client
          lastVisit: null,
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'japanese_client_cards',
        SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: clientCards.map((card) => Padding(
              padding: const EdgeInsets.all(8),
              child: SizedBox(width: 350, child: card),
            )).toList(),
          ),
        ),
      );
    });

    testGoldens('Japanese Appointment Cards', (tester) async {
      final appointmentCards = [
        JapaneseAppointmentCard(
          clientName: '田中 太郎 様',
          staffName: '佐藤 美容師',
          scheduledAt: DateTime(2024, 1, 15, 14, 30),
          serviceName: 'カット・カラー',
          duration: const Duration(minutes: 90),
          price: 8000,
          status: 'confirmed',
        ),
        JapaneseAppointmentCard(
          clientName: '山田 花子 様',
          staffName: '田中 スタイリスト',
          scheduledAt: DateTime(2024, 1, 16, 10, 0),
          serviceName: 'パーマ・トリートメント',
          duration: const Duration(minutes: 120),
          price: 12500,
          status: 'in_progress',
        ),
        JapaneseAppointmentCard(
          clientName: '鈴木 次郎 様',
          staffName: '高橋 アシスタント',
          scheduledAt: DateTime(2024, 1, 17, 16, 15),
          serviceName: 'カウンセリング',
          duration: const Duration(minutes: 30),
          status: 'scheduled',
          // No price for consultation
        ),
        JapaneseAppointmentCard(
          clientName: '伊藤 美咲 様',
          staffName: '鈴木 店長',
          scheduledAt: DateTime(2024, 1, 18, 11, 30),
          serviceName: 'フェイシャル・マッサージ',
          duration: const Duration(minutes: 75),
          price: 15000,
          status: 'completed',
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'japanese_appointment_cards',
        SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: appointmentCards.map((card) => Padding(
              padding: const EdgeInsets.all(8),
              child: SizedBox(width: 400, child: card),
            )).toList(),
          ),
        ),
      );
    });

    testGoldens('Appointment Status Variations', (tester) async {
      final statusMap = {
        'scheduled': '予約済み',
        'confirmed': '確認済み',
        'in_progress': '施術中',
        'completed': '完了',
        'cancelled': 'キャンセル',
        'no_show': '無断欠席',
      };

      final statusCards = statusMap.entries.map((entry) => 
        JapaneseAppointmentCard(
          clientName: 'テスト お客様',
          staffName: 'テスト スタッフ',
          scheduledAt: DateTime(2024, 1, 15, 14, 0),
          serviceName: 'テスト サービス',
          duration: const Duration(minutes: 60),
          price: 5000,
          status: entry.key,
        ),
      ).toList();

      await GoldenTestHelper.testAllDesignSystems(
        'appointment_status_cards',
        SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: statusCards.map((card) => Padding(
              padding: const EdgeInsets.all(8),
              child: SizedBox(width: 380, child: card),
            )).toList(),
          ),
        ),
      );
    });

    testGoldens('Currency Formatting Validation', (tester) async {
      final currencyTestCards = [
        const JapaneseClientCard(
          clientName: '小額テスト様',
          totalVisits: 1,
          totalSpent: 500, // Small amount
        ),
        const JapaneseClientCard(
          clientName: '通常テスト様',
          totalVisits: 10,
          totalSpent: 125000, // Normal amount
        ),
        const JapaneseClientCard(
          clientName: '高額テスト様',
          totalVisits: 50,
          totalSpent: 2500000, // Large amount
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'currency_formatting_cards',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: currencyTestCards.map((card) => Padding(
            padding: const EdgeInsets.all(8),
            child: SizedBox(width: 320, child: card),
          )).toList(),
        ),
      );
    });

    testGoldens('Long Text Handling', (tester) async {
      final longTextCards = [
        const HybridCard(
          title: GoldenTestData.longJapaneseText,
          child: Text('長いタイトルのテスト'),
        ),
        HybridCard(
          title: '長いコンテンツのテスト',
          child: Text(GoldenTestData.longJapaneseText),
        ),
        const JapaneseClientCard(
          clientName: '非常に長い名前のお客様テストケース様',
          phoneNumber: '090-1234-5678',
          totalVisits: 5,
          totalSpent: 25000,
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'long_text_cards',
        SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: longTextCards.map((card) => Padding(
              padding: const EdgeInsets.all(8),
              child: SizedBox(width: 300, child: card),
            )).toList(),
          ),
        ),
      );
    });

    testGoldens('Tablet Layout Grid', (tester) async {
      final gridCards = List.generate(6, (index) => 
        JapaneseClientCard(
          clientName: 'お客様 ${index + 1} 様',
          phoneNumber: '090-1234-567${index}',
          totalVisits: (index + 1) * 3,
          totalSpent: (index + 1) * 12500.0,
          lastVisit: DateTime(2024, 1, 15 - index),
        ),
      );

      await GoldenTestHelper.testAllTabletSizes(
        'tablet_card_grid',
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            childAspectRatio: 1.5,
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
          ),
          itemCount: gridCards.length,
          itemBuilder: (context, index) => gridCards[index],
        ),
      );
    });

    testGoldens('Card Interaction States', (tester) async {
      final interactionCards = [
        // Normal state
        const HybridCard(
          title: '通常状態',
          child: Text('通常のカード'),
        ),
        // Hover state simulation
        HybridCard(
          title: 'ホバー状態',
          style: HybridCardStyle.elevated, // Simulate elevated state
          child: const Text('ホバー中のカード'),
        ),
        // Pressed state simulation  
        const HybridCard(
          title: '押下状態',
          isSelected: true, // Use selected to simulate pressed
          child: Text('押下中のカード'),
        ),
        // Disabled state
        const HybridCard(
          title: '無効状態',
          isEnabled: false,
          child: Text('無効なカード'),
        ),
      ];

      await GoldenTestHelper.testAllDesignSystems(
        'card_interaction_states',
        Column(
          mainAxisSize: MainAxisSize.min,
          children: interactionCards.map((card) => Padding(
            padding: const EdgeInsets.all(8),
            child: SizedBox(width: 280, child: card),
          )).toList(),
        ),
      );
    });

    testGoldens('Japanese vs English Locales', (tester) async {
      final multilingualCard = JapaneseAppointmentCard(
        clientName: 'Tanaka Taro / 田中太郎',
        staffName: 'Stylist Sato / 佐藤美容師',
        scheduledAt: DateTime(2024, 1, 15, 14, 30),
        serviceName: 'Cut & Color / カット・カラー',
        duration: const Duration(minutes: 90),
        price: 8000,
        status: 'confirmed',
      );

      await GoldenTestHelper.testBothLocales(
        'card_locales',
        SizedBox(width: 400, child: multilingualCard),
      );
    });
  });
}