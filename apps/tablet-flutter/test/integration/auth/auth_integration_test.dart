// SalonX POS - Authentication Integration Tests
// Tests complete authentication flows and component integration

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:integration_test/integration_test.dart';

import 'package:salonx_pos/main.dart';
import 'package:salonx_pos/presentation/auth/screens/tablet_login_screen.dart';
import 'package:salonx_pos/presentation/auth/screens/password_recovery_screen.dart';

void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  
  group('Authentication Integration Tests', () {
    
    testWidgets('Complete login flow with demo credentials', (tester) async {
      // Launch the app
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: TabletLoginScreen(),
          ),
        ),
      );
      
      // Verify login screen loads
      expect(find.text('BeautyHubへログイン'), findsOneWidget);
      expect(find.text('サロン運営を革新するクラウドプラットフォーム'), findsOneWidget);
      
      // Verify split-screen layout
      expect(find.text('BeautyHub'), findsOneWidget); // Branding panel
      expect(find.text('インテリジェント予約管理システム'), findsOneWidget);
      
      // Find form fields
      final emailField = find.byType(TextFormField).first;
      final passwordField = find.byType(TextFormField).last;
      final loginButton = find.text('ログイン');
      
      expect(emailField, findsOneWidget);
      expect(passwordField, findsOneWidget);
      expect(loginButton, findsOneWidget);
      
      // Enter demo credentials
      await tester.enterText(emailField, 'admin@beautyhub.jp');
      await tester.enterText(passwordField, 'demo123');
      
      // Tap login button
      await tester.tap(loginButton);
      await tester.pumpAndSettle();
      
      // Should show loading state
      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      
      // Wait for login to complete (mock delay)
      await tester.pumpAndSettle(Duration(seconds: 3));
      
      // Should show error for now (since we don't have real backend)
      expect(find.text('申し訳ございません、ログインに失敗しました。'), findsOneWidget);
    });
    
    testWidgets('Password recovery flow', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: PasswordRecoveryScreen(),
          ),
        ),
      );
      
      // Verify password recovery screen
      expect(find.text('パスワードリセット'), findsOneWidget);
      expect(find.text('登録されたメールアドレスにリセットリンクを送信します'), findsOneWidget);
      
      // Find email field and submit button
      final emailField = find.byType(TextFormField);
      final submitButton = find.text('パスワードをリセット');
      
      expect(emailField, findsOneWidget);
      expect(submitButton, findsOneWidget);
      
      // Enter email
      await tester.enterText(emailField, 'test@example.com');
      
      // Tap submit
      await tester.tap(submitButton);
      await tester.pumpAndSettle();
      
      // Should show loading
      expect(find.byType(CircularProgressIndicator), findsOneWidget);
      
      // Wait for completion
      await tester.pumpAndSettle(Duration(seconds: 3));
      
      // Should show success message
      expect(find.text('パスワードリセットメールを送信しました。メールをご確認ください。'), findsOneWidget);
      expect(find.text('ログイン画面に戻る'), findsOneWidget);
    });
    
    testWidgets('Form validation works correctly', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: TabletLoginScreen(),
          ),
        ),
      );
      
      // Try to login without credentials
      final loginButton = find.text('ログイン');
      await tester.tap(loginButton);
      await tester.pumpAndSettle();
      
      // Should show validation errors
      expect(find.text('メールアドレスを入力してください'), findsOneWidget);
      expect(find.text('パスワードを入力してください'), findsOneWidget);
      
      // Enter invalid email
      final emailField = find.byType(TextFormField).first;
      await tester.enterText(emailField, 'invalid-email');
      await tester.tap(loginButton);
      await tester.pumpAndSettle();
      
      expect(find.text('有効なメールアドレスを入力してください'), findsOneWidget);
      
      // Enter short password
      final passwordField = find.byType(TextFormField).last;
      await tester.enterText(passwordField, '123');
      await tester.tap(loginButton);
      await tester.pumpAndSettle();
      
      expect(find.text('パスワードは6文字以上で入力してください'), findsOneWidget);
    });
    
    testWidgets('Demo account info is displayed', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: TabletLoginScreen(),
          ),
        ),
      );
      
      // Verify demo account info
      expect(find.text('デモアカウント:'), findsOneWidget);
      expect(find.text('Email: admin@beautyhub.jp'), findsOneWidget);
      expect(find.text('Password: demo123'), findsOneWidget);
    });
    
    testWidgets('Language toggle is present', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: TabletLoginScreen(),
          ),
        ),
      );
      
      // Verify language toggle
      expect(find.text('EN'), findsOneWidget);
      expect(find.byIcon(Icons.language), findsOneWidget);
    });
    
    testWidgets('Responsive layout adapts to screen size', (tester) async {
      // Test compact tablet size
      await tester.binding.setSurfaceSize(Size(800, 600));
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: TabletLoginScreen(),
          ),
        ),
      );
      
      // Should show responsive layout
      expect(find.text('BeautyHub'), findsOneWidget);
      expect(find.text('BeautyHubへログイン'), findsOneWidget);
      
      // Test large tablet size
      await tester.binding.setSurfaceSize(Size(1200, 800));
      await tester.pumpAndSettle();
      
      // Layout should adapt
      expect(find.text('BeautyHub'), findsOneWidget);
      expect(find.text('BeautyHubへログイン'), findsOneWidget);
      
      // Reset to default size
      await tester.binding.setSurfaceSize(null);
    });
    
    testWidgets('Password visibility toggle works', (tester) async {
      await tester.pumpWidget(
        ProviderScope(
          child: MaterialApp(
            home: TabletLoginScreen(),
          ),
        ),
      );
      
      // Find password field and visibility toggle
      final passwordField = find.byType(TextFormField).last;
      final visibilityToggle = find.byIcon(Icons.visibility);
      
      expect(passwordField, findsOneWidget);
      expect(visibilityToggle, findsOneWidget);
      
      // Enter password
      await tester.enterText(passwordField, 'test123');
      
      // Tap visibility toggle
      await tester.tap(visibilityToggle);
      await tester.pumpAndSettle();
      
      // Icon should change
      expect(find.byIcon(Icons.visibility_off), findsOneWidget);
      
      // Tap again to hide
      await tester.tap(find.byIcon(Icons.visibility_off));
      await tester.pumpAndSettle();
      
      // Should be back to visibility icon
      expect(find.byIcon(Icons.visibility), findsOneWidget);
    });
  });
}