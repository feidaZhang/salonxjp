// SalonX POS Performance Monitor
// Real-time performance tracking and optimization

import 'dart:async';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:sentry_flutter/sentry_flutter.dart';
import 'package:firebase_analytics/firebase_analytics.dart';

import '../constants/app_constants.dart';

class PerformanceMonitor {
  PerformanceMonitor._();

  static final _analytics = FirebaseAnalytics.instance;
  static final Map<String, Stopwatch> _activeOperations = {};
  static final Map<String, List<Duration>> _operationHistory = {};
  static bool _isInitialized = false;

  /// Initialize performance monitoring
  static Future<void> initialize() async {
    if (_isInitialized) return;

    try {
      // Start memory monitoring if in debug mode
      if (kDebugMode) {
        _startMemoryMonitoring();
      }

      // Initialize frame rate monitoring
      if (!kIsWeb) {
        WidgetsBinding.instance.addTimingsCallback(_onFrameTimings);
      }

      _isInitialized = true;
      debugPrint('✅ Performance monitoring initialized');
      
    } catch (error, stackTrace) {
      await Sentry.captureException(
        error,
        stackTrace: stackTrace,
        hint: Hint.withMap({'component': 'performance_monitor'}),
      );
    }
  }

  /// Track operation performance
  static Future<T> track<T>(
    String operation,
    Future<T> Function() task, {
    Map<String, dynamic>? metadata,
  }) async {
    final stopwatch = Stopwatch()..start();
    _activeOperations[operation] = stopwatch;

    try {
      final result = await task();
      stopwatch.stop();
      
      final duration = stopwatch.elapsed;
      _recordOperation(operation, duration, metadata);
      
      // Check if operation exceeded target
      _checkPerformanceTarget(operation, duration);
      
      return result;
      
    } catch (error, stackTrace) {
      stopwatch.stop();
      
      // Report error with performance context
      await Sentry.captureException(
        error,
        stackTrace: stackTrace,
        hint: Hint.withMap({
          'operation': operation,
          'duration_ms': stopwatch.elapsedMilliseconds,
          'metadata': metadata,
        }),
      );
      
      rethrow;
    } finally {
      _activeOperations.remove(operation);
    }
  }

  /// Track sync operation performance  
  static Future<T> trackSync<T>(
    String syncType,
    Future<T> Function() syncTask,
  ) async {
    return track(
      'sync_$syncType',
      syncTask,
      metadata: {'type': 'sync', 'sync_type': syncType},
    );
  }

  /// Track UI operation performance
  static Future<T> trackUI<T>(
    String uiOperation,
    Future<T> Function() uiTask,
  ) async {
    return track(
      'ui_$uiOperation',
      uiTask,
      metadata: {'type': 'ui', 'operation': uiOperation},
    );
  }

  /// Track database operation performance
  static Future<T> trackDatabase<T>(
    String dbOperation,
    Future<T> Function() dbTask,
  ) async {
    return track(
      'db_$dbOperation',
      dbTask,
      metadata: {'type': 'database', 'operation': dbOperation},
    );
  }

  /// Record operation performance data
  static void _recordOperation(
    String operation,
    Duration duration, [
    Map<String, dynamic>? metadata,
  ]) {
    // Store in history for trend analysis
    _operationHistory.putIfAbsent(operation, () => []).add(duration);
    
    // Keep only last 100 entries per operation
    final history = _operationHistory[operation]!;
    if (history.length > 100) {
      history.removeRange(0, history.length - 100);
    }

    // Log to analytics (only in production)
    if (!kDebugMode) {
      _analytics.logEvent('performance_operation', {
        'operation': operation,
        'duration_ms': duration.inMilliseconds,
        'success': true,
        ...?metadata,
      });
    }

    // Debug logging
    if (kDebugMode) {
      debugPrint('⏱️ Performance: $operation took ${duration.inMilliseconds}ms');
    }
  }

  /// Check if operation exceeded performance targets
  static void _checkPerformanceTarget(String operation, Duration duration) {
    final targetMap = {
      'sync_': AppConstants.syncLatencyTarget,
      'ui_search': AppConstants.searchResponseTarget,
      'ui_transition': AppConstants.uiTransitionTarget,
      'ui_': AppConstants.uiTransitionTarget,
      'db_': const Duration(milliseconds: 100),
    };

    Duration? target;
    for (final entry in targetMap.entries) {
      if (operation.startsWith(entry.key)) {
        target = entry.value;
        break;
      }
    }

    if (target != null && duration > target) {
      final warningMessage = 'Performance warning: $operation took '
          '${duration.inMilliseconds}ms (target: ${target.inMilliseconds}ms)';
      
      debugPrint('⚠️ $warningMessage');
      
      // Report to Sentry in production
      if (!kDebugMode) {
        Sentry.captureMessage(
          warningMessage,
          level: SentryLevel.warning,
        );
      }
    }
  }

  /// Get performance statistics for operation
  static PerformanceStats? getStats(String operation) {
    final history = _operationHistory[operation];
    if (history == null || history.isEmpty) return null;

    final durations = history.map((d) => d.inMilliseconds).toList();
    durations.sort();

    return PerformanceStats(
      operation: operation,
      count: durations.length,
      averageDurationMs: durations.reduce((a, b) => a + b) / durations.length,
      medianDurationMs: durations[durations.length ~/ 2].toDouble(),
      p95DurationMs: durations[(durations.length * 0.95).round() - 1].toDouble(),
      minDurationMs: durations.first.toDouble(),
      maxDurationMs: durations.last.toDouble(),
    );
  }

  /// Get all performance statistics
  static Map<String, PerformanceStats> getAllStats() {
    final stats = <String, PerformanceStats>{};
    for (final operation in _operationHistory.keys) {
      final operationStats = getStats(operation);
      if (operationStats != null) {
        stats[operation] = operationStats;
      }
    }
    return stats;
  }

  /// Start memory monitoring (debug only)
  static void _startMemoryMonitoring() {
    if (!kDebugMode) return;

    Timer.periodic(const Duration(minutes: 1), (timer) async {
      try {
        // Get memory info on supported platforms
        if (Platform.isAndroid || Platform.isIOS) {
          final memoryInfo = await _getMemoryInfo();
          if (memoryInfo != null) {
            debugPrint('💾 Memory: ${memoryInfo['used']}MB used, '
                '${memoryInfo['free']}MB free');
            
            // Check for memory leaks
            if (memoryInfo['used'] > 300) {
              debugPrint('⚠️ High memory usage detected: ${memoryInfo['used']}MB');
            }
          }
        }
      } catch (e) {
        // Ignore memory monitoring errors
      }
    });
  }

  /// Get memory information
  static Future<Map<String, int>?> _getMemoryInfo() async {
    try {
      if (Platform.isAndroid) {
        const channel = MethodChannel('salonx_pos/memory');
        final result = await channel.invokeMethod('getMemoryInfo');
        return Map<String, int>.from(result);
      }
    } catch (e) {
      // Ignore platform-specific errors
    }
    return null;
  }

  /// Handle frame timing callback
  static void _onFrameTimings(List<FrameTiming> timings) {
    if (!kDebugMode) return;

    for (final timing in timings) {
      final buildDuration = timing.buildDuration.inMilliseconds;
      final rasterDuration = timing.rasterDuration.inMilliseconds;
      
      // Check for frame drops (> 16.67ms for 60fps)
      if (buildDuration > 16 || rasterDuration > 16) {
        debugPrint('🎨 Frame drop: build=${buildDuration}ms, raster=${rasterDuration}ms');
      }
    }
  }

  /// Generate performance report
  static String generateReport() {
    final buffer = StringBuffer();
    buffer.writeln('📊 SalonX POS Performance Report');
    buffer.writeln('=' * 40);
    
    final allStats = getAllStats();
    if (allStats.isEmpty) {
      buffer.writeln('No performance data available');
      return buffer.toString();
    }

    // Sort by average duration (slowest first)
    final sortedStats = allStats.entries.toList()
      ..sort((a, b) => b.value.averageDurationMs.compareTo(a.value.averageDurationMs));

    for (final entry in sortedStats) {
      final stats = entry.value;
      buffer.writeln('${stats.operation}:');
      buffer.writeln('  Count: ${stats.count}');
      buffer.writeln('  Average: ${stats.averageDurationMs.toStringAsFixed(1)}ms');
      buffer.writeln('  Median: ${stats.medianDurationMs.toStringAsFixed(1)}ms');
      buffer.writeln('  P95: ${stats.p95DurationMs.toStringAsFixed(1)}ms');
      buffer.writeln('  Range: ${stats.minDurationMs.toStringAsFixed(1)}-${stats.maxDurationMs.toStringAsFixed(1)}ms');
      buffer.writeln();
    }

    return buffer.toString();
  }

  /// Clear performance history
  static void clearHistory() {
    _operationHistory.clear();
    debugPrint('🗑️ Performance history cleared');
  }

  /// Check if monitoring is initialized
  static bool get isInitialized => _isInitialized;
}

/// Performance statistics data class
class PerformanceStats {
  const PerformanceStats({
    required this.operation,
    required this.count,
    required this.averageDurationMs,
    required this.medianDurationMs,
    required this.p95DurationMs,
    required this.minDurationMs,
    required this.maxDurationMs,
  });

  final String operation;
  final int count;
  final double averageDurationMs;
  final double medianDurationMs;
  final double p95DurationMs;
  final double minDurationMs;
  final double maxDurationMs;

  @override
  String toString() {
    return 'PerformanceStats(operation: $operation, '
        'avg: ${averageDurationMs.toStringAsFixed(1)}ms, '
        'count: $count)';
  }
}