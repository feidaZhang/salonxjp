// SalonX POS Error Constants
// Error handling and reporting configuration

import 'package:flutter/material.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

class ErrorConstants {
  ErrorConstants._();

  // Error Colors
  static const Color errorColor = Color(0xFFE53E3E);
  static const Color warningColor = Color(0xFFF56500);
  static const Color successColor = Color(0xFF38A169);
  static const Color infoColor = Color(0xFF3182CE);

  // Error Messages in Japanese
  static const String defaultErrorMessage = '申し訳ございません、エラーが発生しました';
  static const String networkErrorMessage = 'インターネット接続をご確認ください';
  static const String authErrorMessage = '認証に失敗しました';
  static const String validationErrorMessage = '入力内容をご確認ください';
  static const String databaseErrorMessage = 'データの保存に失敗しました';
  static const String syncErrorMessage = '同期に失敗しました';
  static const String permissionErrorMessage = '権限がありません';
  static const String timeoutErrorMessage = '操作がタイムアウトしました';
  static const String unexpectedErrorMessage = '予期しないエラーが発生しました';

  // Error Actions in Japanese
  static const String retryAction = '再試行';
  static const String contactSupportAction = 'サポートにお問い合わせください';
  static const String checkSettingsAction = '設定を確認してください';
  static const String restartAppAction = 'アプリを再起動してください';
  static const String checkConnectionAction = '接続をご確認ください';

  // Sentry Configuration
  static const bool enableSentryInDebug = bool.fromEnvironment(
    'ENABLE_SENTRY_IN_DEBUG',
    defaultValue: false,
  );

  // Error Reporting Settings
  static const Duration errorReportTimeout = Duration(seconds: 10);
  static const int maxErrorReportsPerSession = 50;
  static const int maxBreadcrumbsPerError = 100;

  // Cultural Compliance Error Messages
  static const String culturalViolationMessage = '日本のビジネス慣行に適合しない内容が含まれています';
  static const String customerTermViolation = 'お客様という敬語を使用してください';
  static const String keigoViolation = '適切な敬語を使用してください';

  // Error Severity Levels
  static const Map<String, SentryLevel> severityLevels = {
    'debug': SentryLevel.debug,
    'info': SentryLevel.info,
    'warning': SentryLevel.warning,
    'error': SentryLevel.error,
    'fatal': SentryLevel.fatal,
  };

  // Recoverable Error Types
  static const List<Type> recoverableErrors = [
    FormatException,
    TimeoutException,
  ];

  // Non-Critical Error Types (don't show to user)
  static const List<String> nonCriticalErrorPatterns = [
    'http',
    'network',
    'timeout',
    'connection',
    'cache',
  ];
}