// SalonX POS Japanese Cultural Compliance Tests
// Automated testing of Japanese cultural compliance throughout the codebase

import 'dart:io';
import 'package:flutter_test/flutter_test.dart';
import 'package:salonx_pos/core/l10n/japanese_localization_manager.dart';
import 'japanese_compliance_validator.dart';

void main() {
  group('Japanese Cultural Compliance Tests', () {
    late List<ComplianceViolation> violations;

    setUpAll(() async {
      // Scan entire codebase for compliance violations
      violations = await JapaneseComplianceValidator.validateCodebase();
    });

    test('Zero Critical Compliance Violations', () {
      final criticalViolations = violations
          .where((v) => v.level == ComplianceLevel.critical)
          .toList();

      if (criticalViolations.isNotEmpty) {
        final report = JapaneseComplianceValidator.generateReport(criticalViolations);
        fail('🚨 Critical cultural compliance violations found:\n\n$report');
      }

      expect(criticalViolations, isEmpty,
          reason: 'Critical violations must be fixed immediately for Japanese business compliance');
    });

    test('Customer Terminology Compliance (お客様)', () {
      // Test that all customer references use proper Japanese term
      final customerViolations = violations
          .where((v) => v.violationType == 'Forbidden Customer Term')
          .toList();

      expect(customerViolations, isEmpty,
          reason: 'All customer references must use "お客様" - no exceptions in Japanese business culture');
    });

    test('Japanese Currency Formatting Compliance', () {
      // Test that currency is formatted as ¥1,000 not $1,000 or 1000円
      final currencyViolations = violations
          .where((v) => v.violationType == 'Incorrect Currency Format')
          .toList();

      // Warning level acceptable for now, but should trend toward zero
      expect(currencyViolations.length, lessThan(10),
          reason: 'Currency should be formatted as ¥1,000 for Japanese users');
    });

    test('Japanese Date Format Compliance', () {
      // Test that dates use YYYY年MM月DD日 format in Japanese contexts
      final dateViolations = violations
          .where((v) => v.violationType == 'Incorrect Date Format')
          .toList();

      expect(dateViolations.length, lessThan(5),
          reason: 'Dates in Japanese context should use YYYY年MM月DD日 format');
    });

    test('Keigo (Politeness) Level Compliance', () {
      // Test that appropriate keigo is used for customer interactions
      final keigoViolations = violations
          .where((v) => v.violationType == 'Inappropriate Keigo Level')
          .toList();

      expect(keigoViolations.length, lessThan(3),
          reason: 'Customer interactions require proper keigo (politeness levels)');
    });

    test('Japanese Phone Number Format Compliance', () {
      // Test that phone numbers use XXX-XXXX-XXXX format
      final phoneViolations = violations
          .where((v) => v.violationType == 'Incorrect Phone Format')
          .toList();

      expect(phoneViolations.length, lessThan(5),
          reason: 'Japanese phone numbers should use dash separators');
    });

    test('Localization Coverage Assessment', () {
      // Test that UI elements support Japanese
      final localizationViolations = violations
          .where((v) => v.violationType == 'Missing Japanese Localization')
          .toList();

      // Suggestion level - track but don't fail build
      print('💡 Localization suggestions: ${localizationViolations.length}');
      expect(localizationViolations.length, lessThan(20),
          reason: 'UI elements should support Japanese localization');
    });

    test('Hardcoded English Text Detection', () {
      // Test for hardcoded English in UI components
      final hardcodedTextViolations = violations
          .where((v) => v.violationType == 'Hardcoded English Text')
          .toList();

      expect(hardcodedTextViolations.length, lessThan(15),
          reason: 'UI text should be localizable, not hardcoded');
    });

    test('Japanese Localization Manager Validation', () {
      // Test core localization functionality
      expect(JapaneseLocalizationManager.formatCurrency(1000), equals('¥1,000'));
      expect(JapaneseLocalizationManager.formatCurrency(1234567), equals('¥1,234,567'));
      
      expect(JapaneseLocalizationManager.formatJapaneseDate(DateTime(2024, 1, 15)), 
             equals('2024年1月15日'));
      
      expect(JapaneseLocalizationManager.formatJapanesePhoneNumber('09012345678'),
             equals('090-1234-5678'));
      
      expect(JapaneseLocalizationManager.getCustomerTerm(KeigoLevel.sonkeigo), 
             equals('お客様'));
    });

    test('Cultural Compliance Text Validation', () {
      // Test validation functions
      expect(JapaneseLocalizationManager.validateCulturalCompliance('お客様へのサービス'), isTrue);
      expect(JapaneseLocalizationManager.validateCulturalCompliance('customer service'), isFalse);
      expect(JapaneseLocalizationManager.validateCulturalCompliance('client management'), isFalse);
      expect(JapaneseLocalizationManager.validateCulturalCompliance('user interface'), isFalse);
      
      // Technical terms should be allowed
      expect(JapaneseLocalizationManager.validateCulturalCompliance('user_id field'), isTrue);
      expect(JapaneseLocalizationManager.validateCulturalCompliance('userName variable'), isTrue);
    });

    test('Keigo Context Appropriateness', () {
      // Test that correct keigo levels are assigned to contexts
      expect(JapaneseLocalizationManager.getKeigoLevel(CommunicationContext.customerFacing),
             equals(KeigoLevel.sonkeigo));
      expect(JapaneseLocalizationManager.getKeigoLevel(CommunicationContext.apologyRequired),
             equals(KeigoLevel.kenjougo));
      expect(JapaneseLocalizationManager.getKeigoLevel(CommunicationContext.internal),
             equals(KeigoLevel.teineigo));
    });

    test('Japanese Status Messages Compliance', () {
      final statusMessages = JapaneseLocalizationManager.getStatusMessages();
      
      // Verify key status messages are in Japanese
      expect(statusMessages['confirmed'], equals('確認済み'));
      expect(statusMessages['in_progress'], equals('施術中'));
      expect(statusMessages['completed'], equals('完了'));
      expect(statusMessages['cancelled'], equals('キャンセル'));
      
      // Ensure no English status messages
      for (final message in statusMessages.values) {
        expect(JapaneseLocalizationManager.isValidJapaneseText(message), isTrue,
               reason: 'Status messages must be in Japanese: $message');
      }
    });

    test('Payment Method Terminology Compliance', () {
      final paymentMethods = JapaneseLocalizationManager.getPaymentMethodMessages();
      
      expect(paymentMethods['cash'], equals('現金'));
      expect(paymentMethods['card'], equals('カード'));
      expect(paymentMethods['credit_card'], equals('クレジットカード'));
      expect(paymentMethods['qr_payment'], equals('QR決済'));
      
      // Verify all payment terms are in Japanese
      for (final term in paymentMethods.values) {
        expect(JapaneseLocalizationManager.isValidJapaneseText(term), isTrue,
               reason: 'Payment terms must be in Japanese: $term');
      }
    });

    test('Service Category Terminology Compliance', () {
      final serviceCategories = JapaneseLocalizationManager.getServiceCategoryMessages();
      
      expect(serviceCategories['haircut'], equals('カット'));
      expect(serviceCategories['coloring'], equals('カラー'));
      expect(serviceCategories['perm'], equals('パーマ'));
      expect(serviceCategories['treatment'], equals('トリートメント'));
      
      // Verify all service terms are in Japanese
      for (final term in serviceCategories.values) {
        expect(JapaneseLocalizationManager.isValidJapaneseText(term), isTrue,
               reason: 'Service terms must be in Japanese: $term');
      }
    });

    test('Duration Formatting Compliance', () {
      expect(JapaneseLocalizationManager.formatDuration(Duration(minutes: 30)), equals('30分'));
      expect(JapaneseLocalizationManager.formatDuration(Duration(minutes: 90)), equals('1時間30分'));
      expect(JapaneseLocalizationManager.formatDuration(Duration(hours: 2)), equals('2時間'));
    });

    test('Visit Count Formatting Compliance', () {
      expect(JapaneseLocalizationManager.formatVisitCount(1), equals('初回のご来店'));
      expect(JapaneseLocalizationManager.formatVisitCount(5), equals('5回目のご来店'));
      expect(JapaneseLocalizationManager.formatVisitCount(25), equals('25回目のご来店'));
    });

    test('Japanese Name Formatting Compliance', () {
      expect(JapaneseLocalizationManager.formatJapaneseName('田中', '太郎'), 
             equals('田中 太郎'));
      expect(JapaneseLocalizationManager.formatJapaneseName('田中', '太郎', includeHonorific: true), 
             equals('田中 太郎 様'));
    });

    test('Contextual Message Appropriateness', () {
      // Test loading messages for different contexts
      expect(JapaneseLocalizationManager.getLoadingMessage(CommunicationContext.customerFacing),
             equals('少々お待ちください...'));
      expect(JapaneseLocalizationManager.getLoadingMessage(CommunicationContext.internal),
             equals('読み込み中...'));
      expect(JapaneseLocalizationManager.getLoadingMessage(CommunicationContext.apologyRequired),
             equals('お待たせして申し訳ございません...'));

      // Test error messages for different contexts  
      expect(JapaneseLocalizationManager.getErrorMessage(CommunicationContext.customerFacing),
             equals('申し訳ございません、エラーが発生しました'));
      expect(JapaneseLocalizationManager.getErrorMessage(CommunicationContext.internal),
             equals('エラーが発生しました'));
    });

    tearDownAll(() async {
      // Generate and save compliance report
      if (violations.isNotEmpty) {
        final report = JapaneseComplianceValidator.generateReport(violations);
        await ComplianceScannerUtils.saveReportToFile(
          report, 
          'japanese_compliance_report_${DateTime.now().millisecondsSinceEpoch}.txt'
        );
        
        // Generate CSV for tracking
        final csvReport = ComplianceScannerUtils.generateCSVReport(violations);
        await ComplianceScannerUtils.saveReportToFile(
          csvReport,
          'japanese_compliance_violations_${DateTime.now().millisecondsSinceEpoch}.csv'
        );
      }
      
      // Print summary
      final criticalCount = violations.where((v) => v.level == ComplianceLevel.critical).length;
      final warningCount = violations.where((v) => v.level == ComplianceLevel.warning).length;
      final suggestionCount = violations.where((v) => v.level == ComplianceLevel.suggestion).length;
      
      print('\n🎌 Japanese Cultural Compliance Summary:');
      print('  🚨 Critical: $criticalCount (must fix immediately)');
      print('  ⚠️  Warning: $warningCount (should fix soon)');
      print('  💡 Suggestion: $suggestionCount (improvement opportunities)');
      print('  📝 Total: ${violations.length}');
      
      if (criticalCount == 0) {
        print('  ✅ No critical violations - ready for Japanese deployment!');
      }
    });
  });

  group('Real-world Compliance Scenarios', () {
    test('Appointment Creation Flow Compliance', () {
      // Test typical appointment creation text for compliance
      final appointmentTexts = [
        'お客様の予約を確認済みに変更しました',
        '田中 太郎 様の予約が完了いたしました',
        '2024年1月15日 14:30からのカット・カラーをお受けいたします',
        '料金: ¥8,000 (税込)',
      ];
      
      for (final text in appointmentTexts) {
        expect(JapaneseLocalizationManager.validateCulturalCompliance(text), isTrue,
               reason: 'Appointment text must be culturally compliant: $text');
      }
    });

    test('Payment Processing Flow Compliance', () {
      // Test payment processing messages for compliance
      final paymentTexts = [
        'お会計金額: ¥12,500',
        '現金でお支払いいただきありがとうございます',
         'お釣り: ¥2,500',
        'レシート番号: #2024-0115-001',
      ];
      
      for (final text in paymentTexts) {
        expect(JapaneseLocalizationManager.validateCulturalCompliance(text), isTrue,
               reason: 'Payment text must be culturally compliant: $text');
      }
    });

    test('Error Handling Flow Compliance', () {
      // Test error messages for cultural appropriateness
      final errorTexts = [
        '申し訳ございません、ネットワークエラーが発生しました',
        'お客様の情報が見つかりませんでした',
        '処理中にエラーが発生いたしました',
        '再度お試しください',
      ];
      
      for (final text in errorTexts) {
        expect(JapaneseLocalizationManager.validateCulturalCompliance(text), isTrue,
               reason: 'Error text must be culturally compliant and appropriately apologetic: $text');
      }
    });
  });

  group('Compliance Performance Tests', () {
    test('Compliance Scanning Performance', () async {
      final stopwatch = Stopwatch()..start();
      
      final violations = await JapaneseComplianceValidator.validateCodebase();
      
      stopwatch.stop();
      
      expect(stopwatch.elapsedMilliseconds, lessThan(30000), // 30 seconds max
             reason: 'Compliance scanning should complete within reasonable time');
             
      print('📊 Compliance scan completed in ${stopwatch.elapsedMilliseconds}ms');
      print('🔍 Scanned files and found ${violations.length} violations');
    });

    test('Minimum Compliance Check Performance', () async {
      final stopwatch = Stopwatch()..start();
      
      final meetsMinimum = await ComplianceScannerUtils.meetsMinimumCompliance();
      
      stopwatch.stop();
      
      expect(stopwatch.elapsedMilliseconds, lessThan(15000), // 15 seconds max
             reason: 'Quick compliance check should be fast');
             
      print('⚡ Quick compliance check: ${stopwatch.elapsedMilliseconds}ms');
      print('📋 Meets minimum compliance: $meetsMinimum');
    });
  });
}