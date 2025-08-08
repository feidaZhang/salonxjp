// SalonX POS Performance Monitor
// Real-time performance monitoring and alerting system

import 'dart:async';
import 'dart:collection';
import 'package:flutter/foundation.dart';

/// Performance monitoring service for SalonX POS
class PerformanceMonitor {
  static final PerformanceMonitor _instance = PerformanceMonitor._internal();
  factory PerformanceMonitor() => _instance;
  PerformanceMonitor._internal();

  final Map<String, PerformanceMetric> _metrics = {};
  final Queue<PerformanceEvent> _recentEvents = Queue();
  final List<PerformanceThreshold> _thresholds = [];
  final StreamController<PerformanceAlert> _alertController = StreamController.broadcast();

  /// Stream of performance alerts
  Stream<PerformanceAlert> get alerts => _alertController.stream;

  /// Initialize performance monitoring with baseline thresholds
  void initialize() {
    _setupBaselineThresholds();
    _startPeriodicReporting();
  }

  /// Record a performance measurement
  void recordMeasurement(String operation, Duration duration, {
    Map<String, dynamic>? metadata,
    String? category,
  }) {
    final event = PerformanceEvent(
      operation: operation,
      duration: duration,
      timestamp: DateTime.now(),
      metadata: metadata ?? {},
      category: category ?? 'general',
    );

    _recentEvents.add(event);
    _updateMetric(operation, duration, category: category);
    _checkThresholds(event);

    // Keep only recent events (last 1000)
    while (_recentEvents.length > 1000) {
      _recentEvents.removeFirst();
    }

    if (kDebugMode) {
      _logPerformanceEvent(event);
    }
  }

  /// Start timing an operation
  PerformanceTimer startTimer(String operation, {
    Map<String, dynamic>? metadata,
    String? category,
  }) {
    return PerformanceTimer._(
      operation: operation,
      metadata: metadata,
      category: category,
      monitor: this,
    );
  }

  /// Get current performance metrics
  Map<String, PerformanceMetric> getMetrics() => Map.from(_metrics);

  /// Get recent performance events
  List<PerformanceEvent> getRecentEvents({int? limit, String? category}) {
    var events = _recentEvents.toList();
    
    if (category != null) {
      events = events.where((e) => e.category == category).toList();
    }
    
    if (limit != null && events.length > limit) {
      events = events.take(limit).toList();
    }
    
    return events.reversed.toList(); // Most recent first
  }

  /// Add custom performance threshold
  void addThreshold(PerformanceThreshold threshold) {
    _thresholds.add(threshold);
  }

  /// Generate performance report
  PerformanceReport generateReport({Duration? timeWindow}) {
    final now = DateTime.now();
    final windowStart = timeWindow != null 
        ? now.subtract(timeWindow)
        : now.subtract(const Duration(hours: 1));

    final relevantEvents = _recentEvents
        .where((e) => e.timestamp.isAfter(windowStart))
        .toList();

    return PerformanceReport(
      timeWindow: timeWindow ?? const Duration(hours: 1),
      totalEvents: relevantEvents.length,
      categories: _generateCategoryReport(relevantEvents),
      slowestOperations: _getSlowestOperations(relevantEvents),
      averagePerformance: _calculateAveragePerformance(relevantEvents),
      thresholdViolations: _getThresholdViolations(relevantEvents),
      generatedAt: now,
    );
  }

  void _setupBaselineThresholds() {
    // Database operation thresholds
    _thresholds.addAll([
      PerformanceThreshold(
        name: 'Database Simple Query',
        pattern: RegExp(r'db_query_simple_.*'),
        maxDuration: const Duration(milliseconds: 50),
        severity: AlertSeverity.warning,
      ),
      PerformanceThreshold(
        name: 'Database Complex Query',
        pattern: RegExp(r'db_query_complex_.*'),
        maxDuration: const Duration(milliseconds: 200),
        severity: AlertSeverity.warning,
      ),
      PerformanceThreshold(
        name: 'Search Query',
        pattern: RegExp(r'search_.*'),
        maxDuration: const Duration(milliseconds: 100),
        severity: AlertSeverity.warning,
      ),
      PerformanceThreshold(
        name: 'POS Transaction',
        pattern: RegExp(r'pos_transaction_.*'),
        maxDuration: const Duration(milliseconds: 300),
        severity: AlertSeverity.warning,
      ),
      PerformanceThreshold(
        name: 'Sync Operation',
        pattern: RegExp(r'sync_.*'),
        maxDuration: const Duration(milliseconds: 1000),
        severity: AlertSeverity.warning,
      ),
      PerformanceThreshold(
        name: 'UI Render',
        pattern: RegExp(r'ui_render_.*'),
        maxDuration: const Duration(milliseconds: 16), // 60fps
        severity: AlertSeverity.critical,
      ),
      PerformanceThreshold(
        name: 'App Launch',
        pattern: RegExp(r'app_launch.*'),
        maxDuration: const Duration(seconds: 3),
        severity: AlertSeverity.critical,
      ),
    ]);
  }

  void _updateMetric(String operation, Duration duration, {String? category}) {
    final key = category != null ? '${category}_$operation' : operation;
    
    if (!_metrics.containsKey(key)) {
      _metrics[key] = PerformanceMetric(
        operation: operation,
        category: category ?? 'general',
      );
    }
    
    _metrics[key]!.addMeasurement(duration);
  }

  void _checkThresholds(PerformanceEvent event) {
    for (final threshold in _thresholds) {
      if (threshold.pattern.hasMatch(event.operation) && 
          event.duration > threshold.maxDuration) {
        
        final alert = PerformanceAlert(
          threshold: threshold,
          event: event,
          severity: threshold.severity,
          message: 'Operation "${event.operation}" exceeded threshold: '
                  '${event.duration.inMilliseconds}ms > ${threshold.maxDuration.inMilliseconds}ms',
        );
        
        _alertController.add(alert);
        
        if (kDebugMode) {
          debugPrint('🚨 Performance Alert: ${alert.message}');
        }
      }
    }
  }

  void _logPerformanceEvent(PerformanceEvent event) {
    final durationMs = event.duration.inMilliseconds;
    final emoji = durationMs < 50 ? '✅' : durationMs < 200 ? '⚠️' : '🔴';
    
    debugPrint('$emoji Performance: ${event.operation} - ${durationMs}ms');
    
    if (event.metadata.isNotEmpty) {
      debugPrint('  📊 Metadata: ${event.metadata}');
    }
  }

  void _startPeriodicReporting() {
    Timer.periodic(const Duration(minutes: 5), (timer) {
      if (kDebugMode) {
        final report = generateReport(timeWindow: const Duration(minutes: 5));
        _logPerformanceReport(report);
      }
    });
  }

  void _logPerformanceReport(PerformanceReport report) {
    debugPrint('\n📊 Performance Report (${report.timeWindow.inMinutes}min):');
    debugPrint('  Total Events: ${report.totalEvents}');
    
    if (report.thresholdViolations.isNotEmpty) {
      debugPrint('  🚨 Threshold Violations: ${report.thresholdViolations.length}');
    }
    
    debugPrint('  📈 Average Performance: ${report.averagePerformance.inMilliseconds}ms');
    
    if (report.slowestOperations.isNotEmpty) {
      debugPrint('  🐌 Slowest Operations:');
      for (final op in report.slowestOperations.take(3)) {
        debugPrint('    • ${op.operation}: ${op.duration.inMilliseconds}ms');
      }
    }
    
    debugPrint('  📂 By Category:');
    report.categories.forEach((category, metrics) {
      final avgMs = metrics.averageDuration.inMilliseconds;
      debugPrint('    • $category: ${metrics.count} ops, ${avgMs}ms avg');
    });
    
    debugPrint('');
  }

  Map<String, CategoryMetrics> _generateCategoryReport(List<PerformanceEvent> events) {
    final Map<String, List<PerformanceEvent>> byCategory = {};
    
    for (final event in events) {
      byCategory.putIfAbsent(event.category, () => []).add(event);
    }
    
    return byCategory.map((category, categoryEvents) {
      final durations = categoryEvents.map((e) => e.duration).toList();
      durations.sort((a, b) => a.compareTo(b));
      
      final totalDuration = durations.fold<Duration>(
        Duration.zero, 
        (sum, duration) => sum + duration,
      );
      
      return MapEntry(category, CategoryMetrics(
        count: categoryEvents.length,
        totalDuration: totalDuration,
        averageDuration: Duration(
          microseconds: totalDuration.inMicroseconds ~/ categoryEvents.length,
        ),
        medianDuration: durations[durations.length ~/ 2],
        p95Duration: durations[(durations.length * 0.95).floor()],
      ));
    });
  }

  List<PerformanceEvent> _getSlowestOperations(List<PerformanceEvent> events) {
    final sortedEvents = events.toList()
      ..sort((a, b) => b.duration.compareTo(a.duration));
    
    return sortedEvents.take(10).toList();
  }

  Duration _calculateAveragePerformance(List<PerformanceEvent> events) {
    if (events.isEmpty) return Duration.zero;
    
    final totalDuration = events.fold<Duration>(
      Duration.zero, 
      (sum, event) => sum + event.duration,
    );
    
    return Duration(
      microseconds: totalDuration.inMicroseconds ~/ events.length,
    );
  }

  List<PerformanceEvent> _getThresholdViolations(List<PerformanceEvent> events) {
    final violations = <PerformanceEvent>[];
    
    for (final event in events) {
      for (final threshold in _thresholds) {
        if (threshold.pattern.hasMatch(event.operation) && 
            event.duration > threshold.maxDuration) {
          violations.add(event);
          break;
        }
      }
    }
    
    return violations;
  }

  void dispose() {
    _alertController.close();
  }
}

/// Timer for measuring operation performance
class PerformanceTimer {
  final String operation;
  final Map<String, dynamic>? metadata;
  final String? category;
  final PerformanceMonitor monitor;
  final Stopwatch _stopwatch;

  PerformanceTimer._({
    required this.operation,
    this.metadata,
    this.category,
    required this.monitor,
  }) : _stopwatch = Stopwatch()..start();

  /// Stop the timer and record the measurement
  void stop({Map<String, dynamic>? additionalMetadata}) {
    _stopwatch.stop();
    
    final allMetadata = <String, dynamic>{};
    if (metadata != null) allMetadata.addAll(metadata!);
    if (additionalMetadata != null) allMetadata.addAll(additionalMetadata);
    
    monitor.recordMeasurement(
      operation,
      _stopwatch.elapsed,
      metadata: allMetadata.isNotEmpty ? allMetadata : null,
      category: category,
    );
  }

  /// Get elapsed time without stopping the timer
  Duration get elapsed => _stopwatch.elapsed;
}

/// Performance metric aggregation
class PerformanceMetric {
  final String operation;
  final String category;
  final List<Duration> _measurements = [];
  late DateTime _lastUpdated;

  PerformanceMetric({
    required this.operation,
    required this.category,
  }) : _lastUpdated = DateTime.now();

  void addMeasurement(Duration duration) {
    _measurements.add(duration);
    _lastUpdated = DateTime.now();
    
    // Keep only recent measurements (last 100)
    while (_measurements.length > 100) {
      _measurements.removeAt(0);
    }
  }

  int get count => _measurements.length;
  DateTime get lastUpdated => _lastUpdated;
  
  Duration get averageDuration {
    if (_measurements.isEmpty) return Duration.zero;
    
    final total = _measurements.fold<Duration>(
      Duration.zero, 
      (sum, duration) => sum + duration,
    );
    
    return Duration(microseconds: total.inMicroseconds ~/ _measurements.length);
  }
  
  Duration get minDuration => _measurements.isEmpty 
      ? Duration.zero 
      : _measurements.reduce((a, b) => a < b ? a : b);
  
  Duration get maxDuration => _measurements.isEmpty 
      ? Duration.zero 
      : _measurements.reduce((a, b) => a > b ? a : b);
}

/// Individual performance event
class PerformanceEvent {
  final String operation;
  final Duration duration;
  final DateTime timestamp;
  final Map<String, dynamic> metadata;
  final String category;

  const PerformanceEvent({
    required this.operation,
    required this.duration,
    required this.timestamp,
    required this.metadata,
    required this.category,
  });
}

/// Performance threshold configuration
class PerformanceThreshold {
  final String name;
  final RegExp pattern;
  final Duration maxDuration;
  final AlertSeverity severity;

  const PerformanceThreshold({
    required this.name,
    required this.pattern,
    required this.maxDuration,
    required this.severity,
  });
}

/// Performance alert
class PerformanceAlert {
  final PerformanceThreshold threshold;
  final PerformanceEvent event;
  final AlertSeverity severity;
  final String message;
  final DateTime timestamp;

  PerformanceAlert({
    required this.threshold,
    required this.event,
    required this.severity,
    required this.message,
  }) : timestamp = DateTime.now();
}

/// Alert severity levels
enum AlertSeverity { info, warning, critical }

/// Category performance metrics
class CategoryMetrics {
  final int count;
  final Duration totalDuration;
  final Duration averageDuration;
  final Duration medianDuration;
  final Duration p95Duration;

  const CategoryMetrics({
    required this.count,
    required this.totalDuration,
    required this.averageDuration,
    required this.medianDuration,
    required this.p95Duration,
  });
}

/// Performance report
class PerformanceReport {
  final Duration timeWindow;
  final int totalEvents;
  final Map<String, CategoryMetrics> categories;
  final List<PerformanceEvent> slowestOperations;
  final Duration averagePerformance;
  final List<PerformanceEvent> thresholdViolations;
  final DateTime generatedAt;

  const PerformanceReport({
    required this.timeWindow,
    required this.totalEvents,
    required this.categories,
    required this.slowestOperations,
    required this.averagePerformance,
    required this.thresholdViolations,
    required this.generatedAt,
  });
}

/// Extension for easy performance monitoring
extension PerformanceMonitoringExtension on Future<T> Function() {
  /// Execute function with performance monitoring
  Future<T> withPerformanceMonitoring(
    String operation, {
    Map<String, dynamic>? metadata,
    String? category,
  }) async {
    final timer = PerformanceMonitor().startTimer(
      operation,
      metadata: metadata,
      category: category,
    );
    
    try {
      final result = await this();
      timer.stop();
      return result;
    } catch (e) {
      timer.stop(additionalMetadata: {'error': e.toString()});
      rethrow;
    }
  }
}