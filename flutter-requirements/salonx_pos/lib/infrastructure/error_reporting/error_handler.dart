// SalonX POS Error Handler
// Centralized error handling with Japanese user-friendly messages

import 'dart:async';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:drift/drift.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

import 'sentry_service.dart';
import '../../core/constants/app_constants.dart';

/// Central error handler for the application
class ErrorHandler {
  ErrorHandler._();

  /// Initialize error handling
  static void initialize() {
    // Set up global error handlers
    FlutterError.onError = _handleFlutterError;
    PlatformDispatcher.instance.onError = _handlePlatformError;
    
    debugPrint('✅ Error handler initialized');
  }

  /// Handle Flutter framework errors
  static void _handleFlutterError(FlutterErrorDetails details) {
    // Log to console in debug mode
    if (kDebugMode) {
      FlutterError.presentError(details);
    }

    // Report to Sentry
    SentryService.captureError(
      error: details.exception,
      stackTrace: details.stack,
      context: 'flutter_framework',
      extra: {
        'library': details.library,
        'context': details.context?.toString(),
        'information_collector': details.informationCollector?.call(),
      },
    );
  }

  /// Handle platform errors (uncaught exceptions)
  static bool _handlePlatformError(Object error, StackTrace stack) {
    debugPrint('Platform error: $error');
    
    SentryService.captureError(
      error: error,
      stackTrace: stack,
      context: 'platform',
    );

    return true;
  }

  /// Handle and categorize different types of errors
  static Future<void> handleError({
    required dynamic error,
    StackTrace? stackTrace,
    required ErrorContext context,
    Map<String, dynamic>? metadata,
    bool showUserMessage = true,
    BuildContext? uiContext,
  }) async {
    final errorInfo = _categorizeError(error);
    
    // Log error details
    debugPrint('🚨 Error in ${context.name}: ${errorInfo.message}');
    
    // Add contextual breadcrumb
    await SentryService.addBreadcrumb(
      message: 'Error occurred in ${context.name}',
      category: 'error',
      data: {
        'error_type': errorInfo.type.name,
        'user_message': errorInfo.userMessage,
        ...?metadata,
      },
    );

    // Report to Sentry with appropriate level
    await SentryService.captureError(
      error: error,
      stackTrace: stackTrace ?? StackTrace.current,
      context: context.name,
      level: errorInfo.severity,
      extra: {
        'error_category': errorInfo.type.name,
        'user_friendly_message': errorInfo.userMessage,
        'suggested_action': errorInfo.suggestedAction,
        'is_recoverable': errorInfo.isRecoverable,
        ...?metadata,
      },
    );

    // Show user-friendly message if UI context available
    if (showUserMessage && uiContext != null) {
      _showErrorToUser(uiContext, errorInfo);
    }

    // Handle cultural compliance violations
    if (errorInfo.type == ErrorType.culturalCompliance) {
      await SentryService.reportCulturalViolation(
        violation: error.toString(),
        context: context.name,
        suggestedFix: errorInfo.suggestedAction,
        metadata: metadata,
      );
    }
  }

  /// Handle database errors
  static Future<void> handleDatabaseError({
    required dynamic error,
    StackTrace? stackTrace,
    required String operation,
    Map<String, dynamic>? metadata,
    BuildContext? uiContext,
  }) async {
    await handleError(
      error: error,
      stackTrace: stackTrace,
      context: ErrorContext.database,
      metadata: {
        'operation': operation,
        'error_source': 'drift_database',
        ...?metadata,
      },
      uiContext: uiContext,
    );
  }

  /// Handle network/API errors
  static Future<void> handleNetworkError({
    required dynamic error,
    StackTrace? stackTrace,
    String? endpoint,
    int? statusCode,
    Map<String, dynamic>? metadata,
    BuildContext? uiContext,
  }) async {
    await handleError(
      error: error,
      stackTrace: stackTrace,
      context: ErrorContext.network,
      metadata: {
        'endpoint': endpoint,
        'status_code': statusCode,
        'error_source': 'supabase_api',
        ...?metadata,
      },
      uiContext: uiContext,
    );
  }

  /// Handle authentication errors
  static Future<void> handleAuthError({
    required dynamic error,
    StackTrace? stackTrace,
    String? authOperation,
    Map<String, dynamic>? metadata,
    BuildContext? uiContext,
  }) async {
    await handleError(
      error: error,
      stackTrace: stackTrace,
      context: ErrorContext.authentication,
      metadata: {
        'auth_operation': authOperation,
        'error_source': 'supabase_auth',
        ...?metadata,
      },
      uiContext: uiContext,
    );
  }

  /// Handle business logic errors
  static Future<void> handleBusinessError({
    required dynamic error,
    StackTrace? stackTrace,
    required String businessRule,
    Map<String, dynamic>? metadata,
    BuildContext? uiContext,
  }) async {
    await handleError(
      error: error,
      stackTrace: stackTrace,
      context: ErrorContext.businessLogic,
      metadata: {
        'business_rule': businessRule,
        'violation_type': 'business_constraint',
        ...?metadata,
      },
      uiContext: uiContext,
    );
  }

  /// Handle UI/presentation errors
  static Future<void> handleUIError({
    required dynamic error,
    StackTrace? stackTrace,
    required String widget,
    String? userAction,
    Map<String, dynamic>? metadata,
    BuildContext? uiContext,
  }) async {
    await handleError(
      error: error,
      stackTrace: stackTrace,
      context: ErrorContext.ui,
      metadata: {
        'widget': widget,
        'user_action': userAction,
        'error_source': 'ui_interaction',
        ...?metadata,
      },
      uiContext: uiContext,
    );
  }

  /// Handle sync errors
  static Future<void> handleSyncError({
    required dynamic error,
    StackTrace? stackTrace,
    required String syncOperation,
    String? tableName,
    Map<String, dynamic>? metadata,
    BuildContext? uiContext,
  }) async {
    await handleError(
      error: error,
      stackTrace: stackTrace,
      context: ErrorContext.sync,
      metadata: {
        'sync_operation': syncOperation,
        'table_name': tableName,
        'error_source': 'offline_sync',
        ...?metadata,
      },
      uiContext: uiContext,
    );
  }

  /// Categorize error and provide user-friendly information
  static ErrorInfo _categorizeError(dynamic error) {
    if (error is AuthException) {
      return _handleAuthException(error);
    } else if (error is PostgrestException) {
      return _handlePostgrestException(error);
    } else if (error is DriftWrappedException) {
      return _handleDriftException(error);
    } else if (error is FormatException) {
      return _handleFormatException(error);
    } else if (error is TimeoutException) {
      return _handleTimeoutException(error);
    } else if (error is CulturalComplianceException) {
      return _handleCulturalComplianceException(error);
    } else if (error is BusinessLogicException) {
      return _handleBusinessLogicException(error);
    } else if (error is ArgumentError) {
      return _handleArgumentError(error);
    } else if (error is StateError) {
      return _handleStateError(error);
    } else {
      return _handleGenericError(error);
    }
  }

  /// Handle Supabase auth exceptions
  static ErrorInfo _handleAuthException(AuthException error) {
    switch (error.message.toLowerCase()) {
      case 'invalid login credentials':
        return ErrorInfo(
          type: ErrorType.authentication,
          message: error.message,
          userMessage: 'ログイン情報が正しくありません。再度お試しください。',
          suggestedAction: 'メールアドレスとパスワードをご確認ください',
          severity: SentryLevel.warning,
          isRecoverable: true,
        );
      case 'email not confirmed':
        return ErrorInfo(
          type: ErrorType.authentication,
          message: error.message,
          userMessage: 'メールアドレスの確認が完了していません。',
          suggestedAction: 'メールをご確認の上、認証リンクをクリックしてください',
          severity: SentryLevel.info,
          isRecoverable: true,
        );
      default:
        return ErrorInfo(
          type: ErrorType.authentication,
          message: error.message,
          userMessage: '認証エラーが発生しました。',
          suggestedAction: 'しばらく時間をおいて再度お試しください',
          severity: SentryLevel.error,
          isRecoverable: true,
        );
    }
  }

  /// Handle Supabase API exceptions
  static ErrorInfo _handlePostgrestException(PostgrestException error) {
    if (error.code == '23505') { // Unique constraint violation
      return ErrorInfo(
        type: ErrorType.database,
        message: error.message,
        userMessage: '既に登録済みの情報です。',
        suggestedAction: '別の値を入力してください',
        severity: SentryLevel.warning,
        isRecoverable: true,
      );
    } else if (error.code == '23503') { // Foreign key violation
      return ErrorInfo(
        type: ErrorType.database,
        message: error.message,
        userMessage: '関連するデータが見つかりません。',
        suggestedAction: '必要なデータを先に作成してください',
        severity: SentryLevel.warning,
        isRecoverable: true,
      );
    } else {
      return ErrorInfo(
        type: ErrorType.database,
        message: error.message,
        userMessage: 'データベースエラーが発生しました。',
        suggestedAction: 'システム管理者にお問い合わせください',
        severity: SentryLevel.error,
        isRecoverable: false,
      );
    }
  }

  /// Handle Drift database exceptions
  static ErrorInfo _handleDriftException(DriftWrappedException error) {
    return ErrorInfo(
      type: ErrorType.database,
      message: error.message,
      userMessage: 'ローカルデータベースエラーが発生しました。',
      suggestedAction: 'アプリを再起動してください',
      severity: SentryLevel.error,
      isRecoverable: true,
    );
  }

  /// Handle format exceptions
  static ErrorInfo _handleFormatException(FormatException error) {
    return ErrorInfo(
      type: ErrorType.validation,
      message: error.message,
      userMessage: '入力形式が正しくありません。',
      suggestedAction: '正しい形式で入力してください',
      severity: SentryLevel.warning,
      isRecoverable: true,
    );
  }

  /// Handle timeout exceptions
  static ErrorInfo _handleTimeoutException(TimeoutException error) {
    return ErrorInfo(
      type: ErrorType.network,
      message: error.message ?? 'Operation timed out',
      userMessage: '通信がタイムアウトしました。',
      suggestedAction: 'インターネット接続をご確認の上、再度お試しください',
      severity: SentryLevel.warning,
      isRecoverable: true,
    );
  }

  /// Handle cultural compliance exceptions
  static ErrorInfo _handleCulturalComplianceException(CulturalComplianceException error) {
    return ErrorInfo(
      type: ErrorType.culturalCompliance,
      message: error.message,
      userMessage: '日本のビジネス慣行に適合しない内容が含まれています。',
      suggestedAction: 'お客様に適切な敬語を使用してください',
      severity: SentryLevel.warning,
      isRecoverable: true,
    );
  }

  /// Handle business logic exceptions
  static ErrorInfo _handleBusinessLogicException(BusinessLogicException error) {
    return ErrorInfo(
      type: ErrorType.businessLogic,
      message: error.message,
      userMessage: error.userMessage,
      suggestedAction: error.suggestedAction ?? 'システム管理者にお問い合わせください',
      severity: SentryLevel.warning,
      isRecoverable: error.isRecoverable,
    );
  }

  /// Handle argument errors
  static ErrorInfo _handleArgumentError(ArgumentError error) {
    return ErrorInfo(
      type: ErrorType.validation,
      message: error.message,
      userMessage: '入力値に問題があります。',
      suggestedAction: '入力内容をご確認ください',
      severity: SentryLevel.warning,
      isRecoverable: true,
    );
  }

  /// Handle state errors
  static ErrorInfo _handleStateError(StateError error) {
    return ErrorInfo(
      type: ErrorType.system,
      message: error.message,
      userMessage: 'システムの状態に問題があります。',
      suggestedAction: 'アプリを再起動してください',
      severity: SentryLevel.error,
      isRecoverable: true,
    );
  }

  /// Handle generic errors
  static ErrorInfo _handleGenericError(dynamic error) {
    return ErrorInfo(
      type: ErrorType.system,
      message: error.toString(),
      userMessage: '予期しないエラーが発生しました。',
      suggestedAction: 'しばらく時間をおいて再度お試しください',
      severity: SentryLevel.error,
      isRecoverable: false,
    );
  }

  /// Show error message to user
  static void _showErrorToUser(BuildContext context, ErrorInfo errorInfo) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text(
          'エラー',
          style: TextStyle(
            color: AppConstants.errorColor,
            fontWeight: FontWeight.bold,
          ),
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(errorInfo.userMessage),
            if (errorInfo.suggestedAction != null) ...[
              const SizedBox(height: 16),
              Text(
                '対処方法:',
                style: const TextStyle(fontWeight: FontWeight.bold),
              ),
              Text(errorInfo.suggestedAction!),
            ],
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('OK'),
          ),
          if (errorInfo.isRecoverable)
            TextButton(
              onPressed: () {
                Navigator.of(context).pop();
                // Could add retry logic here
              },
              child: const Text('再試行'),
            ),
        ],
      ),
    );
  }

  /// Create error boundary widget
  static Widget createErrorBoundary({
    required Widget child,
    Widget? fallback,
    Function(dynamic error, StackTrace stackTrace)? onError,
  }) {
    return ErrorBoundary(
      child: child,
      fallback: fallback,
      onError: onError,
    );
  }
}

/// Error boundary widget
class ErrorBoundary extends StatefulWidget {
  const ErrorBoundary({
    super.key,
    required this.child,
    this.fallback,
    this.onError,
  });

  final Widget child;
  final Widget? fallback;
  final Function(dynamic error, StackTrace stackTrace)? onError;

  @override
  State<ErrorBoundary> createState() => _ErrorBoundaryState();
}

class _ErrorBoundaryState extends State<ErrorBoundary> {
  bool _hasError = false;
  dynamic _error;
  StackTrace? _stackTrace;

  @override
  void initState() {
    super.initState();
    
    // Set up error zone
    runZonedGuarded(
      () {}, 
      (error, stackTrace) {
        if (mounted) {
          setState(() {
            _hasError = true;
            _error = error;
            _stackTrace = stackTrace;
          });
          
          widget.onError?.call(error, stackTrace);
          
          ErrorHandler.handleError(
            error: error,
            stackTrace: stackTrace,
            context: ErrorContext.ui,
            showUserMessage: false,
          );
        }
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_hasError) {
      return widget.fallback ?? _buildDefaultErrorWidget();
    }
    
    return widget.child;
  }

  Widget _buildDefaultErrorWidget() {
    return Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(
              Icons.error_outline,
              size: 64,
              color: AppConstants.errorColor,
            ),
            const SizedBox(height: 16),
            const Text(
              'エラーが発生しました',
              style: TextStyle(
                fontSize: 18,
                fontWeight: FontWeight.bold,
              ),
            ),
            const SizedBox(height: 8),
            const Text(
              'アプリを再起動してください',
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 24),
            ElevatedButton(
              onPressed: () {
                setState(() {
                  _hasError = false;
                  _error = null;
                  _stackTrace = null;
                });
              },
              child: const Text('再試行'),
            ),
          ],
        ),
      ),
    );
  }
}

/// Error context enumeration
enum ErrorContext {
  authentication('authentication'),
  database('database'),
  network('network'),
  ui('ui'),
  sync('sync'),
  businessLogic('business_logic'),
  culturalCompliance('cultural_compliance'),
  performance('performance'),
  system('system');

  const ErrorContext(this.name);
  final String name;
}

/// Error type enumeration
enum ErrorType {
  authentication,
  database,
  network,
  validation,
  businessLogic,
  culturalCompliance,
  ui,
  sync,
  performance,
  system,
}

/// Error information data class
class ErrorInfo {
  const ErrorInfo({
    required this.type,
    required this.message,
    required this.userMessage,
    this.suggestedAction,
    required this.severity,
    required this.isRecoverable,
  });

  final ErrorType type;
  final String message;
  final String userMessage;
  final String? suggestedAction;
  final SentryLevel severity;
  final bool isRecoverable;
}

/// Custom exception for cultural compliance violations
class CulturalComplianceException implements Exception {
  const CulturalComplianceException(this.message);
  final String message;
  
  @override
  String toString() => 'CulturalComplianceException: $message';
}

/// Custom exception for business logic violations
class BusinessLogicException implements Exception {
  const BusinessLogicException(
    this.message, {
    required this.userMessage,
    this.suggestedAction,
    this.isRecoverable = true,
  });

  final String message;
  final String userMessage;
  final String? suggestedAction;
  final bool isRecoverable;
  
  @override
  String toString() => 'BusinessLogicException: $message';
}