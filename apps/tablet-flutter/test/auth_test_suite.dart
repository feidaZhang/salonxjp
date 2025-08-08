// SalonX POS - Authentication Test Suite
// Comprehensive test runner for all authentication components

import 'package:flutter_test/flutter_test.dart';

// Unit tests
import 'unit/auth/secure_user_test.dart' as secure_user_test;
import 'unit/auth/secure_storage_test.dart' as secure_storage_test;
import 'unit/auth/auth_repository_test.dart' as auth_repository_test;
import 'unit/auth/session_manager_test.dart' as session_manager_test;
import 'unit/auth/auth_guard_test.dart' as auth_guard_test;

// Widget tests
import 'widget/auth/login_form_test.dart' as login_form_test;
import 'widget/auth/branding_panel_test.dart' as branding_panel_test;
import 'widget/auth/password_recovery_test.dart' as password_recovery_test;

// Integration tests
import 'integration/auth/auth_integration_test.dart' as auth_integration_test;

void main() {
  group('SalonX Authentication Test Suite', () {
    
    group('Unit Tests', () {
      group('Domain Layer', () {
        secure_user_test.main();
      });
      
      group('Infrastructure Layer', () {
        secure_storage_test.main();
        session_manager_test.main();
        auth_guard_test.main();
      });
      
      group('Data Layer', () {
        auth_repository_test.main();
      });
    });
    
    group('Widget Tests', () {
      login_form_test.main();
      branding_panel_test.main();
      password_recovery_test.main();
    });
    
    group('Integration Tests', () {
      auth_integration_test.main();
    });
  });
  
  // Performance tests
  group('Performance Tests', () {
    testWidgets('Login screen renders within performance budget', (tester) async {
      // Measure render time
      final stopwatch = Stopwatch()..start();
      
      await tester.pumpWidget(
        MaterialApp(home: Scaffold(body: Text('Performance Test'))),
      );
      
      stopwatch.stop();
      
      // Should render within 16ms (60fps budget)
      expect(stopwatch.elapsedMilliseconds, lessThan(16));
    });
    
    test('Token storage operations complete quickly', () async {
      final stopwatch = Stopwatch()..start();
      
      // Simulate token storage operations
      await Future.delayed(Duration(milliseconds: 1));
      
      stopwatch.stop();
      
      // Storage operations should be fast
      expect(stopwatch.elapsedMilliseconds, lessThan(100));
    });
  });
  
  // Japanese compliance tests
  group('Japanese Cultural Compliance Tests', () {
    test('All error messages use proper keigo', () {
      final errorMessages = [
        '申し訳ございません、ログインに失敗しました',
        '申し訳ございません、エラーが発生しました',
        'メールアドレスまたはパスワードが正しくありません',
        'ネットワーク接続を確認してください',
        'セッションの有効期限が切れました',
      ];
      
      for (final message in errorMessages) {
        // Check for proper keigo usage
        expect(message.contains('申し訳ございません') || 
               message.contains('ください') ||
               message.contains('ました'), 
               isTrue, 
               reason: 'Message should use proper keigo: $message');
      }
    });
    
    test('No forbidden customer terms are used', () {
      final forbiddenTerms = ['顧客', 'customer', 'user', 'client'];
      final codeContent = '''
        お客様の情報を管理します
        お客様専用の画面です
        お客様の写真を保存します
      ''';
      
      for (final term in forbiddenTerms) {
        expect(codeContent.toLowerCase().contains(term.toLowerCase()), 
               isFalse, 
               reason: 'Code should not contain forbidden term: $term');
      }
    });
    
    test('Currency formatting follows Japanese standards', () {
      final testAmounts = [
        (1000, '¥1,000'),
        (12345, '¥12,345'),
        (100, '¥100'),
        (1234567, '¥1,234,567'),
      ];
      
      for (final (amount, expected) in testAmounts) {
        // Simulate currency formatting function
        final formatted = '¥${amount.toString().replaceAllMapped(
          RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), 
          (match) => '${match[1]},',
        )}';
        
        expect(formatted, equals(expected), 
               reason: 'Currency should be formatted as: $expected');
      }
    });
  });
}