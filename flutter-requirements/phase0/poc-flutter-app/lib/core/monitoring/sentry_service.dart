// Sentry Error Tracking Service for SalonX POS
// Handles error reporting with Japanese salon context

import 'package:flutter/foundation.dart';
import 'package:sentry_flutter/sentry_flutter.dart';

/// Service for handling error tracking and performance monitoring
/// Optimized for Japanese salon operations with contextual tagging
class SentryService {
  /// Initialize Sentry with Japanese salon context
  static Future<void> initialize() async {
    await SentryFlutter.init(
      (options) {
        // DSN from environment (set in CI/CD)
        options.dsn = const String.fromEnvironment(
          'SENTRY_DSN',
          defaultValue: '', // Empty for development
        );
        
        // Environment tagging
        options.environment = const String.fromEnvironment(
          'ENV',
          defaultValue: 'development',
        );
        
        // Release version
        options.release = const String.fromEnvironment(
          'APP_VERSION',
          defaultValue: '1.0.0-dev',
        );
        
        // Japanese salon context filter
        options.beforeSend = (SentryEvent event, {dynamic hint}) {
          // Skip development errors
          if (options.environment == 'development') {
            return null;
          }
          
          // Add salon-specific context
          event = event.copyWith(
            tags: {
              ...?event.tags,
              'platform': 'tablet',
              'market': 'japan',
              'industry': 'beauty_salon',
              'device_type': 'pos_terminal',
              'locale': 'ja_JP',
              'timezone': 'Asia/Tokyo',
            },
            contexts: {
              ...?event.contexts,
              'business': <String, dynamic>{
                'type': 'beauty_salon',
                'country': 'japan',
                'currency': 'JPY',
                'tax_rate': '10%',
              },
            },
          );
          
          return event;
        };
        
        // Performance monitoring
        options.tracesSampleRate = kDebugMode ? 0.0 : 0.1;
        options.profilesSampleRate = kDebugMode ? 0.0 : 0.1;
        
        // Additional options for tablet POS
        options.attachStacktrace = true;
        options.enableUserInteractionTracing = !kDebugMode;
        options.enableAutoSessionTracking = true;
        options.sendDefaultPii = false; // Privacy compliance
        
        // Custom fingerprinting for salon-specific errors
        options.beforeBreadcrumb = (Breadcrumb breadcrumb, {dynamic hint}) {
          // Filter sensitive information from breadcrumbs
          if (breadcrumb.message?.contains('password') == true ||
              breadcrumb.message?.contains('token') == true) {
            return breadcrumb.copyWith(
              message: '[REDACTED - SENSITIVE DATA]',
            );
          }
          
          return breadcrumb;
        };
      },
    );
  }
  
  /// Capture exception with salon context
  static Future<void> captureException(
    dynamic exception,
    dynamic stackTrace, {
    Map<String, dynamic>? extras,
    String? feature,
    String? salonId,
    String? userId,
  }) async {
    await Sentry.captureException(
      exception,
      stackTrace: stackTrace,
      withScope: (scope) {
        // Add extra context
        if (extras != null) {
          scope.setExtras(extras);
        }
        
        // Feature context
        if (feature != null) {
          scope.setTag('feature', feature);
          scope.setContext('feature_context', <String, dynamic>{
            'name': feature,
            'timestamp': DateTime.now().toIso8601String(),
          });
        }
        
        // Salon context (for multi-tenant debugging)
        if (salonId != null) {
          scope.setTag('salon_id', salonId);
          scope.setContext('salon_context', <String, dynamic>{
            'salon_id': salonId,
            'tenant_type': 'beauty_salon',
          });
        }
        
        // User context (non-PII)
        if (userId != null) {
          scope.setUser(SentryUser(
            id: userId,
            // Don't include email or name for privacy
          ));
        }
        
        // Always include Japanese business context
        scope.setTag('locale', 'ja_JP');
        scope.setTag('timezone', 'Asia/Tokyo');
        scope.setContext('japanese_context', <String, dynamic>{
          'currency': '¥',
          'date_format': 'YYYY年MM月DD日',
          'business_hours': '09:00-19:00',
          'consumption_tax': '10%',
        });
      },
    );
  }
  
  /// Capture business logic errors with structured context
  static Future<void> captureBusinessError(
    String errorType,
    String message, {
    Map<String, dynamic>? businessContext,
    String? feature,
    String? salonId,
  }) async {
    await Sentry.captureMessage(
      message,
      level: SentryLevel.error,
      withScope: (scope) {
        scope.setTag('error_type', 'business_logic');
        scope.setTag('business_error_type', errorType);
        
        if (feature != null) {
          scope.setTag('feature', feature);
        }
        
        if (salonId != null) {
          scope.setTag('salon_id', salonId);
        }
        
        if (businessContext != null) {
          scope.setContext('business_error', businessContext);
        }
      },
    );
  }
  
  /// Add breadcrumb for user actions in salon workflow
  static void addBreadcrumb({
    required String message,
    String? category,
    Map<String, dynamic>? data,
    SentryLevel level = SentryLevel.info,
  }) {
    Sentry.addBreadcrumb(
      Breadcrumb(
        message: message,
        category: category ?? 'user_action',
        level: level,
        data: {
          'timestamp': DateTime.now().toIso8601String(),
          'timezone': 'Asia/Tokyo',
          ...?data,
        },
      ),
    );
  }
  
  /// Set user context for salon staff
  static void setStaffContext({
    required String staffId,
    required String role,
    String? salonId,
  }) {
    Sentry.configureScope((scope) {
      scope.setUser(SentryUser(
        id: staffId,
        data: <String, dynamic>{
          'role': role,
          'salon_id': salonId,
          'user_type': 'salon_staff',
        },
      ));
      
      scope.setTag('user_role', role);
      if (salonId != null) {
        scope.setTag('salon_id', salonId);
      }
    });
  }
  
  /// Clear user context (on logout)
  static void clearContext() {
    Sentry.configureScope((scope) {
      scope.removeUser();
      scope.clear();
    });
  }
  
  /// Start transaction for performance monitoring
  static ISentrySpan startTransaction(
    String name,
    String operation, {
    String? description,
  }) {
    return Sentry.startTransaction(
      name,
      operation,
      description: description,
    );
  }
  
  /// Performance monitoring for critical salon operations
  static Future<T> measurePerformance<T>(
    String operation,
    Future<T> Function() function, {
    Map<String, dynamic>? data,
  }) async {
    final transaction = startTransaction(operation, 'salon_operation');
    
    try {
      if (data != null) {
        transaction.setData('operation_data', data);
      }
      
      final result = await function();
      transaction.setStatus(const SpanStatus.ok());
      return result;
    } catch (error, stackTrace) {
      transaction.throwable = error;
      transaction.setStatus(const SpanStatus.internalError());
      
      await captureException(
        error,
        stackTrace,
        feature: operation,
        extras: data,
      );
      
      rethrow;
    } finally {
      await transaction.finish();
    }
  }
}