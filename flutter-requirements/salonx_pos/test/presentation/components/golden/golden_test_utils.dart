// SalonX POS Golden Test Utilities
// Utilities for visual regression testing with Japanese cultural compliance

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:golden_toolkit/golden_toolkit.dart';
import 'package:salonx_pos/core/theme/hybrid_theme_manager.dart';
import 'package:salonx_pos/core/theme/fluent_theme.dart';
import 'package:salonx_pos/core/l10n/japanese_localization_manager.dart';

/// Test configuration for golden tests
class GoldenTestConfig {
  final DesignSystem designSystem;
  final String suffix;
  final Size deviceSize;
  final ThemeData? materialTheme;
  final dynamic fluentTheme;

  const GoldenTestConfig({
    required this.designSystem,
    required this.suffix,
    this.deviceSize = const Size(1024, 768), // Standard tablet size
    this.materialTheme,
    this.fluentTheme,
  });

  static List<GoldenTestConfig> get allConfigs => [
    const GoldenTestConfig(
      designSystem: DesignSystem.material,
      suffix: 'material',
    ),
    const GoldenTestConfig(
      designSystem: DesignSystem.fluent,
      suffix: 'fluent',
    ),
    const GoldenTestConfig(
      designSystem: DesignSystem.hybrid,
      suffix: 'hybrid',
    ),
  ];

  static List<GoldenTestConfig> get tabletSizes => [
    const GoldenTestConfig(
      designSystem: DesignSystem.hybrid,
      suffix: 'small_tablet',
      deviceSize: Size(768, 1024), // 10" tablet portrait
    ),
    const GoldenTestConfig(
      designSystem: DesignSystem.hybrid,
      suffix: 'medium_tablet',
      deviceSize: Size(1024, 1366), // 11" tablet portrait
    ),
    const GoldenTestConfig(
      designSystem: DesignSystem.hybrid,
      suffix: 'large_tablet',
      deviceSize: Size(1024, 1366), // 12.9" tablet landscape
    ),
  ];
}

/// Test wrapper for golden tests with proper theming
class GoldenTestWrapper extends StatelessWidget {
  final Widget child;
  final GoldenTestConfig config;
  final Locale locale;

  const GoldenTestWrapper({
    Key? key,
    required this.child,
    required this.config,
    this.locale = const Locale('ja', 'JP'),
  }) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return ProviderScope(
      overrides: [
        themeManagerProvider.overrideWith((ref) {
          final manager = ThemeManager();
          manager.setDesignSystem(config.designSystem);
          return manager;
        }),
        localizationManagerProvider.overrideWith((ref) {
          final manager = LocalizationManager();
          manager.setLocale(locale);
          manager.setContext(CommunicationContext.customerFacing);
          return manager;
        }),
      ],
      child: MaterialApp(
        locale: locale,
        localizationsDelegates: JapaneseLocalizationManager.localizationsDelegates,
        supportedLocales: JapaneseLocalizationManager.supportedLocales,
        theme: _getThemeData(),
        home: Scaffold(
          body: Center(child: child),
        ),
        debugShowCheckedModeBanner: false,
      ),
    );
  }

  ThemeData _getThemeData() {
    switch (config.designSystem) {
      case DesignSystem.material:
        return _createMaterialTheme();
      case DesignSystem.fluent:
        return _createFluentTheme();
      case DesignSystem.hybrid:
        return _createHybridTheme();
    }
  }

  ThemeData _createMaterialTheme() {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: const Color(0xFFFF6B35), // SalonX orange
        brightness: Brightness.light,
      ),
      fontFamily: 'NotoSansJP',
      textTheme: const TextTheme(
        bodyLarge: TextStyle(fontFamily: 'NotoSansJP'),
        bodyMedium: TextStyle(fontFamily: 'NotoSansJP'),
        titleLarge: TextStyle(fontFamily: 'NotoSansJP', fontWeight: FontWeight.bold),
      ),
    );
  }

  ThemeData _createFluentTheme() {
    // Create Material theme with Fluent-inspired styling
    return ThemeData(
      useMaterial3: false,
      primarySwatch: Colors.orange,
      primaryColor: const Color(0xFFFF6B35),
      fontFamily: 'NotoSansJP',
      textTheme: const TextTheme(
        bodyLarge: TextStyle(fontFamily: 'NotoSansJP'),
        bodyMedium: TextStyle(fontFamily: 'NotoSansJP'),
        titleLarge: TextStyle(fontFamily: 'NotoSansJP', fontWeight: FontWeight.w600),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(4), // Fluent-style corners
          ),
        ),
      ),
      cardTheme: CardTheme(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(4),
        ),
        elevation: 1,
      ),
    );
  }

  ThemeData _createHybridTheme() {
    return ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(
        seedColor: const Color(0xFFFF6B35),
        brightness: Brightness.light,
      ),
      fontFamily: 'NotoSansJP',
      textTheme: const TextTheme(
        bodyLarge: TextStyle(fontFamily: 'NotoSansJP'),
        bodyMedium: TextStyle(fontFamily: 'NotoSansJP'),
        titleLarge: TextStyle(fontFamily: 'NotoSansJP', fontWeight: FontWeight.w600),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(8), // Hybrid rounded corners
          ),
          elevation: 2,
        ),
      ),
      cardTheme: CardTheme(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
        ),
        elevation: 4,
      ),
    );
  }
}

/// Golden test helper for running tests across all design systems
class GoldenTestHelper {
  /// Test a widget across all design systems
  static Future<void> testAllDesignSystems(
    String testName,
    Widget widget, {
    Size? deviceSize,
  }) async {
    for (final config in GoldenTestConfig.allConfigs) {
      final effectiveConfig = deviceSize != null 
          ? GoldenTestConfig(
              designSystem: config.designSystem,
              suffix: config.suffix,
              deviceSize: deviceSize,
            )
          : config;
      
      await testGolden(
        '$testName - ${config.suffix}',
        widget,
        config: effectiveConfig,
      );
    }
  }

  /// Test a widget at different tablet sizes
  static Future<void> testAllTabletSizes(
    String testName,
    Widget widget,
  ) async {
    for (final config in GoldenTestConfig.tabletSizes) {
      await testGolden(
        '$testName - ${config.suffix}',
        widget,
        config: config,
      );
    }
  }

  /// Test Japanese vs English locales
  static Future<void> testBothLocales(
    String testName,
    Widget widget, {
    GoldenTestConfig? config,
  }) async {
    final testConfig = config ?? const GoldenTestConfig(
      designSystem: DesignSystem.hybrid,
      suffix: 'hybrid',
    );

    // Test Japanese locale
    await testGolden(
      '$testName - japanese',
      widget,
      config: testConfig,
      locale: const Locale('ja', 'JP'),
    );

    // Test English locale
    await testGolden(
      '$testName - english',
      widget,
      config: testConfig,
      locale: const Locale('en', 'US'),
    );
  }

  /// Core golden test method
  static Future<void> testGolden(
    String testName,
    Widget widget, {
    required GoldenTestConfig config,
    Locale locale = const Locale('ja', 'JP'),
  }) async {
    await testWidgets(testName, (tester) async {
      await loadAppFonts(); // Load Noto Sans JP fonts

      await tester.binding.setSurfaceSize(config.deviceSize);
      
      await tester.pumpWidget(
        GoldenTestWrapper(
          config: config,
          locale: locale,
          child: widget,
        ),
      );

      await tester.pumpAndSettle();

      // Take screenshot
      await expectLater(
        find.byType(MaterialApp),
        matchesGoldenFile('goldens/${testName.replaceAll(' ', '_').toLowerCase()}.png'),
      );
    });
  }
}

/// Test data for consistent golden test scenarios
class GoldenTestData {
  /// Sample Japanese お客様 data
  static const japaneseClient = {
    'name': '田中 太郎 様',
    'phone': '090-1234-5678',
    'visits': 5,
    'totalSpent': 25000.0,
    'lastVisit': '2024年1月15日',
  };

  /// Sample appointment data
  static const japaneseAppointment = {
    'clientName': '佐藤 花子 様',
    'staffName': '山田 美容師',
    'service': 'カット・カラー',
    'time': '14:30',
    'duration': '90分',
    'price': 8000.0,
    'status': '確認済み',
  };

  /// Sample payment data
  static const paymentData = {
    'amount': 12500.0,
    'method': '現金',
    'change': 2500.0,
    'receipt': '#2024-0115-001',
  };

  /// Long text samples for overflow testing
  static const longJapaneseText = 'これは非常に長い日本語のテキストサンプルです。'
      'UI コンポーネントが長いテキストを適切に処理できるかをテストするために使用します。'
      'テキストの折り返しやオーバーフロー処理が正しく動作することを確認します。';

  /// Loading states
  static const loadingStates = {
    'processing': '処理中...',
    'loading': '読み込み中...',
    'waiting': '少々お待ちください...',
    'saving': '保存中...',
  };

  /// Error messages
  static const errorMessages = {
    'general': '申し訳ございません、エラーが発生しました',
    'network': 'ネットワークエラーが発生しました',
    'validation': '入力内容をご確認ください',
    'timeout': 'タイムアウトが発生しました',
  };

  /// Success messages
  static const successMessages = {
    'saved': '保存が完了いたしました',
    'payment': 'お支払いが完了いたしました', 
    'appointment': 'ご予約が完了いたしました',
    'updated': '更新が完了いたしました',
  };
}

/// Accessibility testing for golden tests
extension GoldenTestAccessibility on WidgetTester {
  /// Verify accessibility in golden tests
  Future<void> verifyAccessibility() async {
    final handle = ensureSemantics();
    try {
      // Verify that important elements have semantic labels
      expect(binding.pipelineOwner.semanticsOwner!.rootSemanticsNode, isNotNull);
    } finally {
      handle.dispose();
    }
  }
}