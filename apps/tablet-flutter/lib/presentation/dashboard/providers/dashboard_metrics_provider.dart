// SalonX POS - Dashboard Metrics Provider
// State management for real-time salon metrics

import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../domain/auth/entities/secure_user.dart';
import '../../auth/providers/auth_provider.dart';
import '../../../infrastructure/performance/performance_monitor.dart';

// Dashboard metrics data model
class DashboardMetrics {
  final double todaysSales;
  final int todaysBookings;
  final int newClients;
  final double averageSpend;
  final DateTime lastUpdated;

  const DashboardMetrics({
    required this.todaysSales,
    required this.todaysBookings,
    required this.newClients,
    required this.averageSpend,
    required this.lastUpdated,
  });

  DashboardMetrics copyWith({
    double? todaysSales,
    int? todaysBookings,
    int? newClients,
    double? averageSpend,
    DateTime? lastUpdated,
  }) {
    return DashboardMetrics(
      todaysSales: todaysSales ?? this.todaysSales,
      todaysBookings: todaysBookings ?? this.todaysBookings,
      newClients: newClients ?? this.newClients,
      averageSpend: averageSpend ?? this.averageSpend,
      lastUpdated: lastUpdated ?? this.lastUpdated,
    );
  }

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is DashboardMetrics &&
          runtimeType == other.runtimeType &&
          todaysSales == other.todaysSales &&
          todaysBookings == other.todaysBookings &&
          newClients == other.newClients &&
          averageSpend == other.averageSpend;

  @override
  int get hashCode =>
      todaysSales.hashCode ^
      todaysBookings.hashCode ^
      newClients.hashCode ^
      averageSpend.hashCode;
}

// Dashboard metrics repository interface
abstract class DashboardMetricsRepository {
  Future<DashboardMetrics> getTodaysMetrics(String salonId);
  Future<DashboardMetrics> getMetricsForDate(String salonId, DateTime date);
  Stream<DashboardMetrics> watchTodaysMetrics(String salonId);
}

// Mock implementation for development/demo
class MockDashboardMetricsRepository implements DashboardMetricsRepository {
  @override
  Future<DashboardMetrics> getTodaysMetrics(String salonId) async {
    final timer = PerformanceMonitor().startTimer('dashboard_metrics_fetch');
    
    try {
      // Simulate API delay
      await Future.delayed(const Duration(milliseconds: 500));
      
      // Mock data - replace with actual Supabase queries
      final now = DateTime.now();
      return DashboardMetrics(
        todaysSales: 156800.0,
        todaysBookings: 12,
        newClients: 4,
        averageSpend: 13067.0,
        lastUpdated: now,
      );
    } finally {
      timer.stop();
    }
  }

  @override
  Future<DashboardMetrics> getMetricsForDate(String salonId, DateTime date) async {
    final timer = PerformanceMonitor().startTimer('dashboard_metrics_date_fetch');
    
    try {
      await Future.delayed(const Duration(milliseconds: 300));
      
      // Mock historical data
      return DashboardMetrics(
        todaysSales: 142300.0,
        todaysBookings: 11,
        newClients: 2,
        averageSpend: 12936.0,
        lastUpdated: date,
      );
    } finally {
      timer.stop();
    }
  }

  @override
  Stream<DashboardMetrics> watchTodaysMetrics(String salonId) async* {
    while (true) {
      yield await getTodaysMetrics(salonId);
      await Future.delayed(const Duration(minutes: 5)); // Refresh every 5 minutes
    }
  }
}

// Repository provider
final dashboardMetricsRepositoryProvider = Provider<DashboardMetricsRepository>((ref) {
  return MockDashboardMetricsRepository();
});

// Main dashboard metrics provider
final dashboardMetricsProvider = FutureProvider.autoDispose<DashboardMetrics>((ref) async {
  final repository = ref.watch(dashboardMetricsRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }
      return await repository.getTodaysMetrics(user!.salonId);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

// Real-time dashboard metrics stream provider
final dashboardMetricsStreamProvider = StreamProvider.autoDispose<DashboardMetrics>((ref) {
  final repository = ref.watch(dashboardMetricsRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) {
      if (user?.salonId == null) {
        return Stream.error('No salon context available');
      }
      return repository.watchTodaysMetrics(user.salonId);
    },
    loading: () => Stream.error('Authentication loading'),
    error: (error, stack) => Stream.error('Authentication error: $error'),
  );
});

// Historical metrics provider
final historicalMetricsProvider = FutureProvider.autoDispose.family<DashboardMetrics, DateTime>((ref, date) async {
  final repository = ref.watch(dashboardMetricsRepositoryProvider);
  final authState = ref.watch(authStateProvider);
  
  return authState.when(
    data: (user) async {
      if (user?.salonId == null) {
        throw Exception('No salon context available');
      }
      return await repository.getMetricsForDate(user.salonId, date);
    },
    loading: () => throw Exception('Authentication loading'),
    error: (error, stack) => throw Exception('Authentication error: $error'),
  );
});

// Metrics comparison provider (today vs yesterday)
final metricsComparisonProvider = FutureProvider.autoDispose<MetricsComparison>((ref) async {
  final today = DateTime.now();
  final yesterday = today.subtract(const Duration(days: 1));
  
  final todayMetrics = await ref.watch(dashboardMetricsProvider.future);
  final yesterdayMetrics = await ref.watch(historicalMetricsProvider(yesterday).future);
  
  return MetricsComparison(
    today: todayMetrics,
    yesterday: yesterdayMetrics,
  );
});

// Metrics comparison data model
class MetricsComparison {
  final DashboardMetrics today;
  final DashboardMetrics yesterday;

  const MetricsComparison({
    required this.today,
    required this.yesterday,
  });

  double get salesChange {
    if (yesterday.todaysSales == 0) return 0.0;
    return ((today.todaysSales - yesterday.todaysSales) / yesterday.todaysSales) * 100;
  }

  double get bookingsChange {
    if (yesterday.todaysBookings == 0) return 0.0;
    return ((today.todaysBookings - yesterday.todaysBookings) / yesterday.todaysBookings) * 100;
  }

  double get newClientsChange {
    if (yesterday.newClients == 0) return 0.0;
    return ((today.newClients - yesterday.newClients) / yesterday.newClients) * 100;
  }

  double get averageSpendChange {
    if (yesterday.averageSpend == 0) return 0.0;
    return ((today.averageSpend - yesterday.averageSpend) / yesterday.averageSpend) * 100;
  }

  String formatChange(double change) {
    final sign = change >= 0 ? '+' : '';
    return '$sign${change.toStringAsFixed(1)}%';
  }

  String formatSalesChange() => formatChange(salesChange);
  String formatBookingsChange() => '+${(today.todaysBookings - yesterday.todaysBookings).round()}';
  String formatNewClientsChange() => '+${(today.newClients - yesterday.newClients).round()}';
  String formatAverageSpendChange() => formatChange(averageSpendChange);
}

// Metrics refresh controller
final metricsRefreshControllerProvider = StateNotifierProvider<MetricsRefreshController, bool>((ref) {
  return MetricsRefreshController(ref);
});

class MetricsRefreshController extends StateNotifier<bool> {
  final Ref _ref;
  
  MetricsRefreshController(this._ref) : super(false);

  Future<void> refreshMetrics() async {
    if (state) return; // Already refreshing
    
    state = true;
    
    try {
      // Invalidate all metrics providers to force refresh
      _ref.invalidate(dashboardMetricsProvider);
      _ref.invalidate(metricsComparisonProvider);
      
      // Wait for the refresh to complete
      await _ref.read(dashboardMetricsProvider.future);
    } catch (e) {
      // Handle error - metrics providers will handle specific errors
      rethrow;
    } finally {
      state = false;
    }
  }
}

// Metrics cache provider for offline support
final metricsCacheProvider = StateNotifierProvider<MetricsCacheController, DashboardMetrics?>((ref) {
  return MetricsCacheController();
});

class MetricsCacheController extends StateNotifier<DashboardMetrics?> {
  MetricsCacheController() : super(null);

  void cacheMetrics(DashboardMetrics metrics) {
    state = metrics;
  }

  DashboardMetrics? getCachedMetrics() {
    return state;
  }

  void clearCache() {
    state = null;
  }

  bool get hasCachedData => state != null;
  
  bool get isCacheStale {
    if (state == null) return true;
    final now = DateTime.now();
    final cacheAge = now.difference(state!.lastUpdated);
    return cacheAge.inMinutes > 10; // Consider stale after 10 minutes
  }
}

// Metrics with cache fallback provider
final metricsWithCacheProvider = FutureProvider.autoDispose<DashboardMetrics>((ref) async {
  final cacheController = ref.watch(metricsCacheProvider.notifier);
  
  try {
    // Try to get fresh data
    final metrics = await ref.watch(dashboardMetricsProvider.future);
    
    // Cache the fresh data
    cacheController.cacheMetrics(metrics);
    
    return metrics;
  } catch (e) {
    // If fresh data fails, try cached data
    final cachedMetrics = cacheController.getCachedMetrics();
    if (cachedMetrics != null) {
      return cachedMetrics;
    }
    
    // If no cached data available, rethrow the error
    rethrow;
  }
});

// Auto-refresh timer provider
final autoRefreshTimerProvider = StreamProvider.autoDispose<int>((ref) {
  return Stream.periodic(
    const Duration(minutes: 5), // Refresh every 5 minutes
    (count) => count,
  ).asyncMap((_) async {
    // Trigger metrics refresh
    await ref.read(metricsRefreshControllerProvider.notifier).refreshMetrics();
    return DateTime.now().millisecondsSinceEpoch;
  });
});

// Provider to check if metrics are loading
final isMetricsLoadingProvider = Provider.autoDispose<bool>((ref) {
  final metricsAsync = ref.watch(dashboardMetricsProvider);
  final refreshing = ref.watch(metricsRefreshControllerProvider);
  
  return metricsAsync.isLoading || refreshing;
});

// Provider to get metrics error
final metricsErrorProvider = Provider.autoDispose<String?>((ref) {
  final metricsAsync = ref.watch(dashboardMetricsProvider);
  
  return metricsAsync.when(
    data: (_) => null,
    loading: () => null,
    error: (error, _) => error.toString(),
  );
});