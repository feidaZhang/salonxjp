// SalonX POS Sentry Error Reporting Service
// Production-ready error tracking with contextual information

import 'dart:async';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:sentry_flutter/sentry_flutter.dart';
import 'package:device_info_plus/device_info_plus.dart';
import 'package:package_info_plus/package_info_plus.dart';

import '../../core/constants/app_constants.dart';

class SentryService {
  SentryService._();

  static bool _isInitialized = false;
  static late PackageInfo _packageInfo;
  static Map<String, dynamic> _deviceInfo = {};

  /// Initialize Sentry error reporting
  static Future<void> initialize() async {
    if (_isInitialized) return;

    try {
      // Get app and device information
      await _loadAppAndDeviceInfo();

      await SentryFlutter.init(
        (options) {
          options.dsn = AppConstants.sentryDsn;
          options.environment = kDebugMode ? 'development' : 'production';
          options.release = '${_packageInfo.version}+${_packageInfo.buildNumber}';
          
          // Performance monitoring
          options.tracesSampleRate = kDebugMode ? 1.0 : 0.1;
          options.profilesSampleRate = kDebugMode ? 1.0 : 0.1;
          options.enableAutoSessionTracking = true;
          
          // Debug settings
          options.debug = kDebugMode;
          options.enablePrintBreadcrumbs = kDebugMode;
          
          // Platform-specific configurations
          if (Platform.isIOS) {
            options.enableAutoBreadcrumbTracking = true;
            options.enableAutoNativeBreadcrumbs = true;
            options.enableNativeCrashHandling = true;
            options.enableOutOfMemoryTracking = true;
          } else if (Platform.isAndroid) {
            options.enableAutoNativeBreadcrumbs = true;
            options.enableNativeCrashHandling = true;
            options.enableAnrTracking = true;
            options.enableOutOfMemoryTracking = true;
          }
          
          // Set default tags
          options.initialScope = (scope) {
            scope
              ..setTag('platform', Platform.operatingSystem)
              ..setTag('app_name', AppConstants.appName)
              ..setTag('app_version', _packageInfo.version)
              ..setTag('build_number', _packageInfo.buildNumber)
              ..setTag('flavor', kDebugMode ? 'debug' : 'release')
              ..setTag('locale', 'ja_JP')
              ..setContext('device', _deviceInfo)
              ..setLevel(SentryLevel.info);
          };
          
          // Configure beforeSend callback
          options.beforeSend = _beforeSendCallback;
          
          // Configure beforeBreadcrumb callback
          options.beforeBreadcrumb = _beforeBreadcrumbCallback;
        },
      );

      _isInitialized = true;
      debugPrint('✅ Sentry initialized successfully');
      
      // Log successful initialization
      await addBreadcrumb(
        message: 'Sentry service initialized',
        category: 'system',
        level: SentryLevel.info,
      );
      
    } catch (error, stackTrace) {
      debugPrint('❌ Sentry initialization failed: $error');
      // Don't rethrow - error reporting failure shouldn't crash the app
    }
  }

  /// Load application and device information
  static Future<void> _loadAppAndDeviceInfo() async {
    try {
      _packageInfo = await PackageInfo.fromPlatform();
      
      final deviceInfoPlugin = DeviceInfoPlugin();
      
      if (Platform.isAndroid) {
        final androidInfo = await deviceInfoPlugin.androidInfo;
        _deviceInfo = {
          'type': 'Android',
          'model': androidInfo.model,
          'brand': androidInfo.brand,
          'manufacturer': androidInfo.manufacturer,
          'version': androidInfo.version.release,
          'sdk_int': androidInfo.version.sdkInt,
          'board': androidInfo.board,
          'hardware': androidInfo.hardware,
          'is_physical_device': androidInfo.isPhysicalDevice,
        };
      } else if (Platform.isIOS) {
        final iosInfo = await deviceInfoPlugin.iosInfo;
        _deviceInfo = {
          'type': 'iOS',
          'model': iosInfo.model,
          'name': iosInfo.name,
          'system_name': iosInfo.systemName,
          'system_version': iosInfo.systemVersion,
          'machine': iosInfo.utsname.machine,
          'is_physical_device': iosInfo.isPhysicalDevice,
        };
      }
    } catch (e) {
      debugPrint('⚠️ Failed to load app/device info: $e');
    }
  }

  /// Before send callback to filter and enrich events
  static SentryEvent? _beforeSendCallback(SentryEvent event, Hint hint) {
    // Don't send events in debug mode unless explicitly enabled
    if (kDebugMode && !AppConstants.enableSentryInDebug) {
      return null;
    }
    
    // Add Japanese locale context
    event = event.copyWith(
      contexts: event.contexts?.copyWith(
        culture: SentryCulture(
          name: 'ja-JP',
          displayName: 'Japanese (Japan)',
        ),
      ),
    );
    
    // Add salon context if available
    if (event.user?.id != null) {
      event = event.copyWith(
        tags: {
          ...?event.tags,
          'user_type': 'staff',
          'business_type': 'salon',
          'country': 'Japan',
        },
      );
    }
    
    return event;
  }

  /// Before breadcrumb callback to filter breadcrumbs
  static Breadcrumb? _beforeBreadcrumbCallback(Breadcrumb breadcrumb, Hint hint) {
    // Filter out sensitive information from breadcrumbs
    if (breadcrumb.data != null) {
      final filteredData = <String, dynamic>{};
      
      for (final entry in breadcrumb.data!.entries) {
        final key = entry.key.toLowerCase();
        
        // Skip sensitive fields
        if (key.contains('password') ||
            key.contains('pin') ||
            key.contains('token') ||
            key.contains('secret') ||
            key.contains('auth')) {
          filteredData[entry.key] = '[FILTERED]';
        } else {
          filteredData[entry.key] = entry.value;
        }
      }
      
      return breadcrumb.copyWith(data: filteredData);
    }
    
    return breadcrumb;
  }

  /// Set user context
  static Future<void> setUser({
    required String id,
    String? email,
    String? name,
    String? salonId,
    String? position,
    Map<String, dynamic>? extra,
  }) async {
    if (!_isInitialized) return;

    await Sentry.configureScope((scope) {
      scope.setUser(SentryUser(
        id: id,
        email: email,
        username: name,
        data: {
          'salon_id': salonId,
          'position': position,
          'locale': 'ja_JP',
          ...?extra,
        },
      ));
      
      // Set salon context
      if (salonId != null) {
        scope.setTag('salon_id', salonId);
        scope.setContext('salon', {
          'id': salonId,
          'user_position': position,
        });
      }
    });
    
    debugPrint('👤 Sentry user context set: $id');
  }

  /// Clear user context (on logout)
  static Future<void> clearUser() async {
    if (!_isInitialized) return;

    await Sentry.configureScope((scope) {
      scope.removeUser();
      scope.removeTag('salon_id');
      scope.removeContext('salon');
    });
    
    debugPrint('👤 Sentry user context cleared');
  }

  /// Capture error with context
  static Future<void> captureError({
    required dynamic error,
    StackTrace? stackTrace,
    String? context,
    Map<String, dynamic>? extra,
    SentryLevel level = SentryLevel.error,
    List<String>? tags,
  }) async {
    if (!_isInitialized) return;

    await Sentry.captureException(
      error,
      stackTrace: stackTrace,
      withScope: (scope) {
        scope.setLevel(level);
        
        if (context != null) {
          scope.setTag('context', context);
        }
        
        if (tags != null) {
          for (final tag in tags) {
            scope.setTag('custom_tag', tag);
          }
        }
        
        if (extra != null) {
          scope.setExtra('additional_info', extra);
        }
        
        // Add Japanese business context
        scope.setContext('business', {
          'type': 'salon',
          'country': 'Japan',
          'currency': 'JPY',
          'tax_rate': 0.10,
        });
      },
    );
    
    if (kDebugMode) {
      debugPrint('📨 Error captured by Sentry: ${error.toString()}');
    }
  }

  /// Capture message
  static Future<void> captureMessage(
    String message, {
    SentryLevel level = SentryLevel.info,
    String? context,
    Map<String, dynamic>? extra,
  }) async {
    if (!_isInitialized) return;

    await Sentry.captureMessage(
      message,
      level: level,
      withScope: (scope) {
        if (context != null) {
          scope.setTag('context', context);
        }
        
        if (extra != null) {
          scope.setExtra('additional_info', extra);
        }
      },
    );
    
    if (kDebugMode) {
      debugPrint('📨 Message captured by Sentry: $message');
    }
  }

  /// Add breadcrumb
  static Future<void> addBreadcrumb({
    required String message,
    String? category,
    SentryLevel level = SentryLevel.info,
    Map<String, dynamic>? data,
  }) async {
    if (!_isInitialized) return;

    await Sentry.addBreadcrumb(
      Breadcrumb(
        message: message,
        category: category,
        level: level,
        timestamp: DateTime.now(),
        data: data,
      ),
    );
  }

  /// Start performance transaction
  static ISentryTransaction startTransaction({
    required String name,
    required String operation,
    String? description,
    Map<String, dynamic>? data,
  }) {
    if (!_isInitialized) {
      return NoOpSentryTransaction();
    }

    return Sentry.startTransaction(
      name,
      operation,
      description: description,
      bindToScope: true,
    )..setData('custom_data', data ?? {});
  }

  /// Track database operation performance
  static Future<T> trackDatabaseOperation<T>(
    String operation,
    Future<T> Function() task, {
    Map<String, dynamic>? metadata,
  }) async {
    final transaction = startTransaction(
      name: 'db_$operation',
      operation: 'database',
      description: 'Database operation: $operation',
      data: metadata,
    );

    try {
      final result = await task();
      transaction.setStatus(const SpanStatus.ok());
      return result;
    } catch (error, stackTrace) {
      transaction.setStatus(const SpanStatus.internalError());
      await captureError(
        error: error,
        stackTrace: stackTrace,
        context: 'database',
        extra: {'operation': operation, ...?metadata},
      );
      rethrow;
    } finally {
      await transaction.finish();
    }
  }

  /// Track network operation performance
  static Future<T> trackNetworkOperation<T>(
    String operation,
    Future<T> Function() task, {
    String? url,
    Map<String, dynamic>? metadata,
  }) async {
    final transaction = startTransaction(
      name: 'network_$operation',
      operation: 'http',
      description: 'Network operation: $operation',
      data: {'url': url, ...?metadata},
    );

    try {
      final result = await task();
      transaction.setStatus(const SpanStatus.ok());
      return result;
    } catch (error, stackTrace) {
      transaction.setStatus(const SpanStatus.internalError());
      await captureError(
        error: error,
        stackTrace: stackTrace,
        context: 'network',
        extra: {'operation': operation, 'url': url, ...?metadata},
      );
      rethrow;
    } finally {
      await transaction.finish();
    }
  }

  /// Track UI operation performance
  static Future<T> trackUIOperation<T>(
    String operation,
    Future<T> Function() task, {
    Map<String, dynamic>? metadata,
  }) async {
    final transaction = startTransaction(
      name: 'ui_$operation',
      operation: 'ui',
      description: 'UI operation: $operation',
      data: metadata,
    );

    try {
      final result = await task();
      transaction.setStatus(const SpanStatus.ok());
      return result;
    } catch (error, stackTrace) {
      transaction.setStatus(const SpanStatus.internalError());
      await captureError(
        error: error,
        stackTrace: stackTrace,
        context: 'ui',
        extra: {'operation': operation, ...?metadata},
      );
      rethrow;
    } finally {
      await transaction.finish();
    }
  }

  /// Report Japanese cultural compliance violation
  static Future<void> reportCulturalViolation({
    required String violation,
    required String context,
    String? suggestedFix,
    Map<String, dynamic>? metadata,
  }) async {
    await captureMessage(
      'Cultural compliance violation: $violation',
      level: SentryLevel.warning,
      context: 'cultural_compliance',
      extra: {
        'violation_type': violation,
        'violation_context': context,
        'suggested_fix': suggestedFix,
        'locale': 'ja_JP',
        'compliance_standard': 'japanese_business_practices',
        ...?metadata,
      },
    );
  }

  /// Report performance issue
  static Future<void> reportPerformanceIssue({
    required String operation,
    required Duration actualDuration,
    required Duration expectedDuration,
    Map<String, dynamic>? metadata,
  }) async {
    await captureMessage(
      'Performance issue: $operation took ${actualDuration.inMilliseconds}ms (expected: ${expectedDuration.inMilliseconds}ms)',
      level: SentryLevel.warning,
      context: 'performance',
      extra: {
        'operation': operation,
        'actual_duration_ms': actualDuration.inMilliseconds,
        'expected_duration_ms': expectedDuration.inMilliseconds,
        'performance_ratio': actualDuration.inMilliseconds / expectedDuration.inMilliseconds,
        ...?metadata,
      },
    );
  }

  /// Set custom tag
  static Future<void> setTag(String key, String value) async {
    if (!_isInitialized) return;

    await Sentry.configureScope((scope) {
      scope.setTag(key, value);
    });
  }

  /// Set custom context
  static Future<void> setContext(String key, Map<String, dynamic> context) async {
    if (!_isInitialized) return;

    await Sentry.configureScope((scope) {
      scope.setContext(key, context);
    });
  }

  /// Get current transaction
  static ISentryTransaction? getCurrentTransaction() {
    if (!_isInitialized) return null;
    return Sentry.getSpan();
  }

  /// Flush pending events
  static Future<void> flush() async {
    if (!_isInitialized) return;
    await Sentry.flush();
  }

  /// Close Sentry
  static Future<void> close() async {
    if (!_isInitialized) return;
    await Sentry.close();
    _isInitialized = false;
    debugPrint('🔌 Sentry service closed');
  }

  /// Check if Sentry is initialized
  static bool get isInitialized => _isInitialized;

  /// Get app version
  static String get appVersion => _packageInfo.version;

  /// Get build number
  static String get buildNumber => _packageInfo.buildNumber;
}

/// No-op transaction for when Sentry is not initialized
class NoOpSentryTransaction implements ISentryTransaction {
  @override
  ISentrySpan startChild(String operation, {String? description}) {
    return NoOpSentrySpan();
  }

  @override
  Future<void> finish([SpanStatus? status]) async {}

  @override
  void setStatus(SpanStatus status) {}

  @override
  void setData(String key, dynamic value) {}

  @override
  void setTag(String key, String value) {}

  @override
  void removeData(String key) {}

  @override
  void removeTag(String key) {}

  @override
  SpanContext get context => SpanContext(operation: 'noop');

  @override
  DateTime get startTimestamp => DateTime.now();

  @override
  DateTime? get endTimestamp => null;

  @override
  String get description => 'No-op transaction';

  @override
  SpanStatus? get status => null;

  @override
  Map<String, String> get tags => {};

  @override
  Map<String, dynamic> get data => {};

  @override
  bool get finished => false;

  @override
  SentryTraceHeader toSentryTrace() => SentryTraceHeader.fromSpan(this);

  @override
  Map<String, dynamic> toJson() => {};
}

/// No-op span for when Sentry is not initialized
class NoOpSentrySpan implements ISentrySpan {
  @override
  ISentrySpan startChild(String operation, {String? description}) {
    return NoOpSentrySpan();
  }

  @override
  Future<void> finish([SpanStatus? status]) async {}

  @override
  void setStatus(SpanStatus status) {}

  @override
  void setData(String key, dynamic value) {}

  @override
  void setTag(String key, String value) {}

  @override
  void removeData(String key) {}

  @override
  void removeTag(String key) {}

  @override
  SpanContext get context => SpanContext(operation: 'noop');

  @override
  DateTime get startTimestamp => DateTime.now();

  @override
  DateTime? get endTimestamp => null;

  @override
  String get description => 'No-op span';

  @override
  SpanStatus? get status => null;

  @override
  Map<String, String> get tags => {};

  @override
  Map<String, dynamic> get data => {};

  @override
  bool get finished => false;

  @override
  SentryTraceHeader toSentryTrace() => SentryTraceHeader.fromSpan(this);

  @override
  Map<String, dynamic> toJson() => {};
}