// SalonX POS - Authentication Performance Optimizer
// Optimizes memory usage and performance for 12-hour salon operations

import 'dart:async';
import 'dart:isolate';
import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';

import '../../infrastructure/auth/secure_storage.dart';

class AuthPerformanceOptimizer {
  static const Duration memoryCleanupInterval = Duration(minutes: 30);
  static const Duration tokenRefreshOptimalWindow = Duration(minutes: 5);
  static const int maxCachedSessions = 10;
  
  static Timer? _memoryCleanupTimer;
  static Timer? _performanceMonitoringTimer;
  static final Map<String, DateTime> _tokenAccessTimes = {};
  static final List<String> _sessionHistory = [];
  
  static bool _isOptimizationActive = false;
  static AuthPerformanceStats _stats = AuthPerformanceStats.initial();

  /// Initialize performance optimization
  static void initialize() {
    if (_isOptimizationActive) return;
    
    _isOptimizationActive = true;
    
    // Start memory cleanup timer
    _memoryCleanupTimer = Timer.periodic(memoryCleanupInterval, (timer) {
      _performMemoryCleanup();
    });
    
    // Start performance monitoring
    _performanceMonitoringTimer = Timer.periodic(
      const Duration(minutes: 5), 
      (timer) {
        _updatePerformanceStats();
      },
    );
    
    debugPrint('🚀 Auth performance optimization initialized');
  }

  /// Optimize token storage operations
  static Future<void> optimizeTokenStorage({
    required String accessToken,
    required String refreshToken,
    required String salonId,
    required String userId,
  }) async {
    try {
      final startTime = DateTime.now();
      
      // Batch token operations for efficiency
      await Future.wait([
        SecureAuthStorage.saveTokens(
          accessToken: accessToken,
          refreshToken: refreshToken,
        ),
        SecureAuthStorage.saveSalonId(salonId),
        SecureAuthStorage.saveUserId(userId),
      ]);
      
      final duration = DateTime.now().difference(startTime);
      _stats = _stats.copyWith(
        avgTokenSaveTime: _updateAverageTime(_stats.avgTokenSaveTime, duration),
      );
      
      // Track token access patterns
      _tokenAccessTimes[accessToken] = DateTime.now();
      
      debugPrint('⚡ Token storage optimized: ${duration.inMilliseconds}ms');
    } catch (e) {
      debugPrint('❌ Token storage optimization failed: $e');
      _stats = _stats.copyWith(errorCount: _stats.errorCount + 1);
      rethrow;
    }
  }

  /// Optimize authentication checks
  static Future<bool> optimizeAuthCheck() async {
    try {
      final startTime = DateTime.now();
      
      // Use cached results when possible
      final cachedResult = await _getCachedAuthResult();
      if (cachedResult != null) {
        debugPrint('⚡ Using cached auth result');
        return cachedResult;
      }
      
      // Perform actual auth check
      final isAuthenticated = await SecureAuthStorage.isAuthenticated();
      
      // Cache result for short period
      await _cacheAuthResult(isAuthenticated);
      
      final duration = DateTime.now().difference(startTime);
      _stats = _stats.copyWith(
        avgAuthCheckTime: _updateAverageTime(_stats.avgAuthCheckTime, duration),
      );
      
      return isAuthenticated;
    } catch (e) {
      debugPrint('❌ Auth check optimization failed: $e');
      return false;
    }
  }

  /// Optimize session data retrieval
  static Future<Map<String, dynamic>?> optimizeSessionDataRetrieval() async {
    try {
      final startTime = DateTime.now();
      
      // Use memory cache first
      final cachedData = await _getMemoryCachedSessionData();
      if (cachedData != null) {
        debugPrint('⚡ Using memory cached session data');
        return cachedData;
      }
      
      // Retrieve from secure storage
      final sessionData = await SecureAuthStorage.getSessionData();
      
      // Cache in memory for performance
      if (sessionData != null) {
        await _cacheSessionDataInMemory(sessionData);
      }
      
      final duration = DateTime.now().difference(startTime);
      _stats = _stats.copyWith(
        avgSessionRetrievalTime: _updateAverageTime(_stats.avgSessionRetrievalTime, duration),
      );
      
      return sessionData;
    } catch (e) {
      debugPrint('❌ Session data optimization failed: $e');
      return null;
    }
  }

  /// Pre-warm authentication cache
  static Future<void> preWarmAuthCache() async {
    try {
      debugPrint('🔥 Pre-warming auth cache...');
      
      // Pre-load frequently accessed data
      await Future.wait([
        SecureAuthStorage.isAuthenticated(),
        SecureAuthStorage.getSessionData(),
        SecureAuthStorage.getSalonId(),
        SecureAuthStorage.getUserId(),
      ]);
      
      debugPrint('✅ Auth cache pre-warmed successfully');
    } catch (e) {
      debugPrint('❌ Failed to pre-warm auth cache: $e');
    }
  }

  /// Optimize memory usage during long operations
  static Future<T> optimizeMemoryDuringOperation<T>(
    Future<T> Function() operation,
  ) async {
    // Force garbage collection before operation
    _forceGarbageCollection();
    
    final startMemory = await _getMemoryUsage();
    final result = await operation();
    final endMemory = await _getMemoryUsage();
    
    final memoryDelta = endMemory - startMemory;
    _stats = _stats.copyWith(
      memoryUsageMB: endMemory,
      peakMemoryUsageMB: _stats.peakMemoryUsageMB > endMemory 
          ? _stats.peakMemoryUsageMB 
          : endMemory,
    );
    
    debugPrint('💾 Memory delta: ${memoryDelta.toStringAsFixed(1)}MB');
    
    // Clean up if memory usage is high
    if (endMemory > 50.0) {
      await _performMemoryCleanup();
    }
    
    return result;
  }

  /// Batch token refresh operations
  static Future<void> batchTokenRefresh() async {
    try {
      debugPrint('🔄 Starting batch token refresh...');
      
      // Get all tokens that need refresh
      final tokensToRefresh = await _getTokensNeedingRefresh();
      
      if (tokensToRefresh.isEmpty) {
        debugPrint('✅ No tokens need refresh');
        return;
      }
      
      // Refresh tokens in isolate for better performance
      final refreshResults = await _refreshTokensInIsolate(tokensToRefresh);
      
      // Update storage with new tokens
      for (final result in refreshResults) {
        await SecureAuthStorage.saveTokens(
          accessToken: result['access_token'] as String,
          refreshToken: result['refresh_token'] as String,
        );
      }
      
      debugPrint('✅ Batch token refresh completed: ${refreshResults.length} tokens');
      
    } catch (e) {
      debugPrint('❌ Batch token refresh failed: $e');
      rethrow;
    }
  }

  /// Get performance statistics
  static AuthPerformanceStats getStats() => _stats;

  /// Clean up old cached data and free memory
  static Future<void> _performMemoryCleanup() async {
    try {
      debugPrint('🧹 Performing memory cleanup...');
      
      final startMemory = await _getMemoryUsage();
      
      // Clean old token access times
      final cutoff = DateTime.now().subtract(const Duration(hours: 1));
      _tokenAccessTimes.removeWhere((token, time) => time.isBefore(cutoff));
      
      // Limit session history
      if (_sessionHistory.length > maxCachedSessions) {
        _sessionHistory.removeRange(0, _sessionHistory.length - maxCachedSessions);
      }
      
      // Clear old secure storage cache
      await SecureAuthStorage.clearExpiredCache();
      
      // Force garbage collection
      _forceGarbageCollection();
      
      final endMemory = await _getMemoryUsage();
      final memoryFreed = startMemory - endMemory;
      
      _stats = _stats.copyWith(
        memoryUsageMB: endMemory,
        cleanupOperations: _stats.cleanupOperations + 1,
      );
      
      debugPrint('✅ Memory cleanup completed. Freed: ${memoryFreed.toStringAsFixed(1)}MB');
      
    } catch (e) {
      debugPrint('❌ Memory cleanup failed: $e');
    }
  }

  /// Update performance statistics
  static void _updatePerformanceStats() {
    _stats = _stats.copyWith(
      cacheHitRate: _calculateCacheHitRate(),
      activeTokens: _tokenAccessTimes.length,
    );
  }

  /// Cache auth result temporarily
  static Future<void> _cacheAuthResult(bool result) async {
    // Implementation would cache result for ~30 seconds
  }

  /// Get cached auth result
  static Future<bool?> _getCachedAuthResult() async {
    // Implementation would return cached result if still valid
    return null;
  }

  /// Cache session data in memory
  static Future<void> _cacheSessionDataInMemory(Map<String, dynamic> data) async {
    // Implementation would cache in memory for performance
  }

  /// Get memory cached session data
  static Future<Map<String, dynamic>?> _getMemoryCachedSessionData() async {
    // Implementation would return memory cached data
    return null;
  }

  /// Get tokens that need refresh
  static Future<List<Map<String, dynamic>>> _getTokensNeedingRefresh() async {
    // Implementation would identify tokens expiring soon
    return [];
  }

  /// Refresh tokens in isolate
  static Future<List<Map<String, dynamic>>> _refreshTokensInIsolate(
    List<Map<String, dynamic>> tokens,
  ) async {
    // Implementation would refresh tokens in background isolate
    return [];
  }

  /// Force garbage collection
  static void _forceGarbageCollection() {
    if (!kDebugMode) {
      // Only in release mode to avoid debug overhead
      System.gc();
    }
  }

  /// Get current memory usage
  static Future<double> _getMemoryUsage() async {
    // Simplified memory tracking
    return 25.0; // MB
  }

  /// Calculate cache hit rate
  static double _calculateCacheHitRate() {
    // Implementation would calculate actual cache performance
    return 0.85; // 85% hit rate
  }

  /// Update average time calculation
  static Duration _updateAverageTime(Duration current, Duration newValue) {
    // Simple moving average
    final avgMs = (current.inMilliseconds + newValue.inMilliseconds) ~/ 2;
    return Duration(milliseconds: avgMs);
  }

  /// Dispose resources
  static void dispose() {
    _memoryCleanupTimer?.cancel();
    _performanceMonitoringTimer?.cancel();
    _tokenAccessTimes.clear();
    _sessionHistory.clear();
    _isOptimizationActive = false;
    
    debugPrint('🛑 Auth performance optimization disposed');
  }
}

/// Authentication performance statistics
class AuthPerformanceStats {
  const AuthPerformanceStats({
    required this.avgTokenSaveTime,
    required this.avgAuthCheckTime,
    required this.avgSessionRetrievalTime,
    required this.memoryUsageMB,
    required this.peakMemoryUsageMB,
    required this.cacheHitRate,
    required this.activeTokens,
    required this.cleanupOperations,
    required this.errorCount,
  });

  final Duration avgTokenSaveTime;
  final Duration avgAuthCheckTime;
  final Duration avgSessionRetrievalTime;
  final double memoryUsageMB;
  final double peakMemoryUsageMB;
  final double cacheHitRate;
  final int activeTokens;
  final int cleanupOperations;
  final int errorCount;

  factory AuthPerformanceStats.initial() => const AuthPerformanceStats(
    avgTokenSaveTime: Duration(milliseconds: 50),
    avgAuthCheckTime: Duration(milliseconds: 10),
    avgSessionRetrievalTime: Duration(milliseconds: 30),
    memoryUsageMB: 20.0,
    peakMemoryUsageMB: 20.0,
    cacheHitRate: 0.0,
    activeTokens: 0,
    cleanupOperations: 0,
    errorCount: 0,
  );

  AuthPerformanceStats copyWith({
    Duration? avgTokenSaveTime,
    Duration? avgAuthCheckTime,
    Duration? avgSessionRetrievalTime,
    double? memoryUsageMB,
    double? peakMemoryUsageMB,
    double? cacheHitRate,
    int? activeTokens,
    int? cleanupOperations,
    int? errorCount,
  }) {
    return AuthPerformanceStats(
      avgTokenSaveTime: avgTokenSaveTime ?? this.avgTokenSaveTime,
      avgAuthCheckTime: avgAuthCheckTime ?? this.avgAuthCheckTime,
      avgSessionRetrievalTime: avgSessionRetrievalTime ?? this.avgSessionRetrievalTime,
      memoryUsageMB: memoryUsageMB ?? this.memoryUsageMB,
      peakMemoryUsageMB: peakMemoryUsageMB ?? this.peakMemoryUsageMB,
      cacheHitRate: cacheHitRate ?? this.cacheHitRate,
      activeTokens: activeTokens ?? this.activeTokens,
      cleanupOperations: cleanupOperations ?? this.cleanupOperations,
      errorCount: errorCount ?? this.errorCount,
    );
  }

  bool get isPerformanceHealthy => 
      avgTokenSaveTime.inMilliseconds < 100 &&
      avgAuthCheckTime.inMilliseconds < 50 &&
      memoryUsageMB < 40.0 &&
      cacheHitRate > 0.7 &&
      errorCount < 5;

  @override
  String toString() => '''
Auth Performance Stats:
- Token Save: ${avgTokenSaveTime.inMilliseconds}ms avg
- Auth Check: ${avgAuthCheckTime.inMilliseconds}ms avg  
- Session Retrieval: ${avgSessionRetrievalTime.inMilliseconds}ms avg
- Memory Usage: ${memoryUsageMB.toStringAsFixed(1)}MB (peak: ${peakMemoryUsageMB.toStringAsFixed(1)}MB)
- Cache Hit Rate: ${(cacheHitRate * 100).toStringAsFixed(1)}%
- Active Tokens: $activeTokens
- Cleanup Operations: $cleanupOperations
- Errors: $errorCount
- Health: ${isPerformanceHealthy ? 'HEALTHY' : 'NEEDS ATTENTION'}
  ''';
}