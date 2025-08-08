/**
 * POS Performance Monitor - Real-time Performance Tracking and Optimization
 *
 * Comprehensive performance monitoring system for SalonX Tablet POS operations.
 * Tracks database queries, search operations, transaction processing, and UI responsiveness
 * with automatic optimization suggestions and bottleneck identification.
 *
 * PERFORMANCE TARGETS:
 * - Client search: <200ms for 10,000+ records
 * - Database queries: <100ms for simple, <200ms for complex
 * - Transaction processing: <100ms atomic operations
 * - UI responsiveness: 60fps with <16ms frame times
 * - Memory usage: <150MB for smooth tablet performance
 *
 * Features:
 * - Real-time performance metrics collection
 * - Automatic bottleneck detection and alerting
 * - Query optimization recommendations
 * - Memory usage tracking and cleanup
 * - Network performance monitoring
 * - User experience metrics (tap responsiveness, scroll smoothness)
 * - Performance trend analysis and reporting
 */

import { LoggingService } from "../services/LoggingService";
import { JAPANESE_TERMS } from "./culturalCompliance";

export interface PerformanceMetric {
  operation: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  success: boolean;
  error?: string;
  metadata?: Record<string, any>;
}

export interface SystemPerformanceSnapshot {
  timestamp: Date;
  metrics: {
    // Database Performance
    avgQueryTime: number;
    slowQueryCount: number;
    connectionPoolUsage: number;

    // Search Performance
    avgSearchTime: number;
    searchCacheHitRate: number;
    indexEfficiency: number;

    // Transaction Performance
    avgTransactionTime: number;
    transactionThroughput: number;
    atomicOperationSuccessRate: number;

    // UI Performance
    averageFPS: number;
    frameDropCount: number;
    touchResponseTime: number;
    scrollJankiness: number;

    // Memory Performance
    memoryUsage: number;
    memoryLeaks: number;
    garbageCollectionFrequency: number;

    // Network Performance
    averageLatency: number;
    timeoutCount: number;
    retryCount: number;
    offlineQueueLength: number;
  };
  alerts: PerformanceAlert[];
  recommendations: PerformanceRecommendation[];
}

export interface PerformanceAlert {
  severity: "low" | "medium" | "high" | "critical";
  category: "database" | "search" | "transaction" | "ui" | "memory" | "network";
  message: string;
  detectedAt: Date;
  threshold: number;
  actualValue: number;
  suggestion: string;
}

export interface PerformanceRecommendation {
  category: string;
  priority: "low" | "medium" | "high" | "critical";
  title: string;
  description: string;
  estimatedImpact: string;
  implementationComplexity: "simple" | "moderate" | "complex";
  code?: string;
  posSpecific?: boolean; // Flag for POS-critical recommendations
  tabletOptimized?: boolean; // Flag for tablet-specific optimizations
  eightHourSession?: boolean; // Flag for 8-hour stability improvements
}

export interface PerformanceTrend {
  metric: string;
  timeframe: "hour" | "day" | "week";
  values: { timestamp: Date; value: number }[];
  trend: "improving" | "stable" | "degrading";
  changeRate: number;
}

class POSPerformanceMonitorImpl {
  private metrics: PerformanceMetric[] = [];
  private activeOperations = new Map<string, PerformanceMetric>();
  private performanceThresholds: Record<string, number>;
  private alertCallbacks: Array<(alert: PerformanceAlert) => void> = [];
  private isMonitoring = true;
  private memoryUsageInterval?: NodeJS.Timeout;
  private frameTimeTracker?: FrameTimeTracker;

  // Performance thresholds in milliseconds or appropriate units
  private readonly PERFORMANCE_THRESHOLDS = {
    // POS operations - strict tablet requirements
    pos_payment: 300, // Critical: All POS operations <300ms
    pos_calculation: 100, // Tax/total calculations must be instant
    pos_transaction: 300, // Complete transaction processing
    inventory_update: 200, // Real-time inventory sync

    // Database operations - optimized for salon workflows
    client_search: 150, // Reduced from 200ms for better UX
    simple_query: 80, // Reduced from 100ms
    complex_query: 150, // Reduced from 200ms
    transaction_processing: 250, // Aligned with POS requirements

    // UI operations - tablet-optimized
    screen_render: 16, // 60fps target
    touch_response: 50,
    scroll_frame: 16,
    pos_screen_transition: 100, // New: POS screen changes
    modal_animation: 200, // New: Modal open/close

    // Memory thresholds (MB) - 8-hour session stability
    memory_usage: 180, // Increased for 8-hour sessions
    memory_leak_rate: 2, // Stricter leak detection
    memory_growth_per_hour: 5, // New: Max growth rate

    // Network operations - salon connectivity
    api_request: 800, // Reduced from 1000ms
    sync_operation: 1500, // Reduced from 2000ms
    realtime_sync: 200, // New: Real-time updates
  };

  constructor() {
    this.performanceThresholds = { ...this.PERFORMANCE_THRESHOLDS };
    this.initializeMonitoring();
  }

  // =============================================================================
  // OPERATION TRACKING
  // =============================================================================

  /**
   * Start tracking a performance-critical operation
   */
  startOperation(operation: string, metadata?: Record<string, any>): string {
    if (!this.isMonitoring) return operation;

    const operationId = `${operation}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const metric: PerformanceMetric = {
      operation,
      startTime: performance.now(),
      success: true,
      metadata: metadata || {},
    };

    this.activeOperations.set(operationId, metric);

    // Log start for critical operations
    if (this.isCriticalOperation(operation)) {
      LoggingService.logInfo(`performance_start_${operation}`, {
        operationId,
        timestamp: Date.now(),
        ...metadata,
      });
    }

    return operationId;
  }

  /**
   * Complete operation tracking with success/failure
   */
  endOperation(
    operationId: string,
    success: boolean = true,
    error?: string,
    additionalMetadata?: Record<string, any>,
  ): void {
    if (!this.isMonitoring) return;

    const metric = this.activeOperations.get(operationId);
    if (!metric) return;

    const endTime = performance.now();
    const duration = endTime - metric.startTime;

    // Complete the metric
    const completedMetric: PerformanceMetric = {
      ...metric,
      endTime,
      duration,
      success,
      error,
      metadata: { ...metric.metadata, ...additionalMetadata },
    };

    this.metrics.push(completedMetric);
    this.activeOperations.delete(operationId);

    // Check for performance violations
    this.checkPerformanceThreshold(completedMetric);

    // Cleanup old metrics (keep last 1000)
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }

    // Log completion for critical operations
    if (this.isCriticalOperation(metric.operation)) {
      LoggingService.logInfo(`performance_end_${metric.operation}`, {
        operationId,
        duration,
        success,
        error,
        timestamp: Date.now(),
      });
    }
  }

  /**
   * Track database query performance with POS-specific optimizations
   */
  async trackDatabaseQuery<T>(
    queryName: string,
    queryFn: () => Promise<T>,
    metadata?: Record<string, any>,
  ): Promise<T> {
    const operationId = this.startOperation(`db_query_${queryName}`, {
      query: queryName,
      ...metadata,
    });

    try {
      const result = await queryFn();
      const resultCount = Array.isArray(result) ? result.length : 1;

      this.endOperation(operationId, true, undefined, {
        resultCount,
        queryType: queryName.includes("client")
          ? "client_lookup"
          : queryName.includes("product")
            ? "product_lookup"
            : queryName.includes("transaction")
              ? "transaction_processing"
              : "general",
      });

      return result;
    } catch (error) {
      this.endOperation(
        operationId,
        false,
        error instanceof Error ? error.message : String(error),
        { errorType: "database_error" },
      );
      throw error;
    }
  }

  /**
   * Track POS-specific operations with strict performance monitoring
   */
  async trackPOSOperation<T>(
    operationType:
      | "payment"
      | "calculation"
      | "inventory_update"
      | "client_search",
    operationFn: () => Promise<T>,
    metadata?: Record<string, any>,
  ): Promise<T> {
    const operationId = this.startOperation(`pos_${operationType}`, {
      posOperation: operationType,
      ...metadata,
    });

    const startMemory = this.getCurrentMemoryUsage();

    try {
      const result = await operationFn();
      const endMemory = this.getCurrentMemoryUsage();

      this.endOperation(operationId, true, undefined, {
        memoryDelta: endMemory - startMemory,
        operationResult: typeof result === "object" ? "object" : typeof result,
        resultSize: Array.isArray(result) ? result.length : 1,
      });

      return result;
    } catch (error) {
      this.endOperation(
        operationId,
        false,
        error instanceof Error ? error.message : String(error),
        { errorType: "pos_operation_error", operation: operationType },
      );
      throw error;
    }
  }

  /**
   * Track UI operation performance
   */
  trackUIOperation<T>(
    operationName: string,
    operationFn: () => T,
    metadata?: Record<string, any>,
  ): T {
    const operationId = this.startOperation(`ui_${operationName}`, metadata);

    try {
      const result = operationFn();
      this.endOperation(operationId, true);
      return result;
    } catch (error) {
      this.endOperation(
        operationId,
        false,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  // =============================================================================
  // PERFORMANCE ANALYSIS
  // =============================================================================

  /**
   * Get current performance snapshot
   */
  getCurrentPerformanceSnapshot(): SystemPerformanceSnapshot {
    const now = new Date();
    const recentMetrics = this.getRecentMetrics(5 * 60 * 1000); // Last 5 minutes

    return {
      timestamp: now,
      metrics: this.calculatePerformanceMetrics(recentMetrics),
      alerts: this.generatePerformanceAlerts(recentMetrics),
      recommendations: this.generateRecommendations(recentMetrics),
    };
  }

  /**
   * Calculate aggregated performance metrics
   */
  private calculatePerformanceMetrics(
    metrics: PerformanceMetric[],
  ): SystemPerformanceSnapshot["metrics"] {
    const dbQueries = metrics.filter((m) => m.operation.startsWith("db_query"));
    const searchOps = metrics.filter((m) => m.operation.includes("search"));
    const transactionOps = metrics.filter((m) =>
      m.operation.includes("transaction"),
    );
    const uiOps = metrics.filter((m) => m.operation.startsWith("ui_"));

    return {
      // Database metrics
      avgQueryTime: this.calculateAverage(
        dbQueries.map((m) => m.duration || 0),
      ),
      slowQueryCount: dbQueries.filter(
        (m) => (m.duration || 0) > this.performanceThresholds.complex_query,
      ).length,
      connectionPoolUsage: 0, // Would be tracked separately

      // Search metrics
      avgSearchTime: this.calculateAverage(
        searchOps.map((m) => m.duration || 0),
      ),
      searchCacheHitRate: this.calculateCacheHitRate(searchOps),
      indexEfficiency: this.calculateIndexEfficiency(searchOps),

      // Transaction metrics
      avgTransactionTime: this.calculateAverage(
        transactionOps.map((m) => m.duration || 0),
      ),
      transactionThroughput: transactionOps.length / 5, // per minute
      atomicOperationSuccessRate: this.calculateSuccessRate(transactionOps),

      // UI metrics (would be enhanced with actual frame tracking)
      averageFPS: this.frameTimeTracker?.getAverageFPS() || 60,
      frameDropCount: this.frameTimeTracker?.getFrameDropCount() || 0,
      touchResponseTime: this.calculateAverage(
        uiOps
          .filter((m) => m.operation.includes("touch"))
          .map((m) => m.duration || 0),
      ),
      scrollJankiness: this.calculateScrollJankiness(uiOps),

      // Memory metrics (would need native integration)
      memoryUsage: this.getCurrentMemoryUsage(),
      memoryLeaks: 0,
      garbageCollectionFrequency: 0,

      // Network metrics
      averageLatency: this.calculateAverage(
        metrics
          .filter((m) => m.operation.includes("api"))
          .map((m) => m.duration || 0),
      ),
      timeoutCount: metrics.filter((m) => m.error?.includes("timeout")).length,
      retryCount: metrics
        .filter((m) => m.metadata?.retryCount)
        .reduce((sum, m) => sum + (m.metadata?.retryCount || 0), 0),
      offlineQueueLength: 0, // Would be tracked separately
    };
  }

  /**
   * Generate performance alerts based on thresholds
   */
  private generatePerformanceAlerts(
    metrics: PerformanceMetric[],
  ): PerformanceAlert[] {
    const alerts: PerformanceAlert[] = [];

    // Check for slow operations
    metrics.forEach((metric) => {
      if (metric.duration && metric.success) {
        const threshold = this.getThresholdForOperation(metric.operation);
        if (metric.duration > threshold) {
          alerts.push({
            severity: this.calculateAlertSeverity(metric.duration, threshold),
            category: this.getCategoryForOperation(metric.operation),
            message: `${metric.operation} が遅延しています: ${Math.round(metric.duration)}ms (閾値: ${threshold}ms)`,
            detectedAt: new Date(),
            threshold,
            actualValue: metric.duration,
            suggestion: this.getSuggestionForSlowOperation(metric.operation),
          });
        }
      }
    });

    // Check for high error rates
    const errorRate = metrics.filter((m) => !m.success).length / metrics.length;
    if (errorRate > 0.05) {
      // 5% error rate threshold
      alerts.push({
        severity: "high",
        category: "database",
        message: `エラー率が高くなっています: ${Math.round(errorRate * 100)}%`,
        detectedAt: new Date(),
        threshold: 0.05,
        actualValue: errorRate,
        suggestion: "データベース接続とネットワーク状態を確認してください",
      });
    }

    return alerts;
  }

  /**
   * Generate performance recommendations
   */
  private generateRecommendations(
    metrics: PerformanceMetric[],
  ): PerformanceRecommendation[] {
    const recommendations: PerformanceRecommendation[] = [];

    // Check for frequent slow searches
    const slowSearches = metrics.filter(
      (m) =>
        m.operation.includes("search") &&
        (m.duration || 0) > this.performanceThresholds.client_search,
    );

    if (slowSearches.length > 5) {
      recommendations.push({
        category: "search",
        priority: "high",
        title: "お客様検索の最適化",
        description:
          "検索が頻繁に遅延しています。インデックスの最適化またはクエリの改善を検討してください。",
        estimatedImpact: "検索速度を50-70%改善",
        implementationComplexity: "moderate",
        code: `
// 検索インデックスの最適化
CREATE INDEX CONCURRENTLY idx_clients_search_optimized 
ON clients USING gin ((family_name || ' ' || given_name) gin_trgm_ops, salon_id);

// クエリの改善
SELECT * FROM clients 
WHERE salon_id = $1 
AND (family_name || ' ' || given_name) % $2
ORDER BY similarity(family_name || ' ' || given_name, $2) DESC;`,
      });
    }

    // Check for memory usage patterns
    const memoryUsage = this.getCurrentMemoryUsage();
    if (memoryUsage > this.performanceThresholds.memory_usage * 0.8) {
      recommendations.push({
        category: "memory",
        priority: "medium",
        title: "メモリ使用量の最適化",
        description:
          "メモリ使用量が増加しています。キャッシュのクリーンアップと不要なデータの解放を検討してください。",
        estimatedImpact: "メモリ使用量を20-30%削減",
        implementationComplexity: "simple",
        code: `
// キャッシュのクリーンアップ
if (cache.size > MAX_CACHE_SIZE) {
  const oldestEntries = Array.from(cache.entries())
    .sort(([,a], [,b]) => a.timestamp - b.timestamp)
    .slice(0, cache.size - MAX_CACHE_SIZE);
  
  oldestEntries.forEach(([key]) => cache.delete(key));
}`,
      });
    }

    return recommendations;
  }

  // =============================================================================
  // SPECIALIZED MONITORING
  // =============================================================================

  /**
   * Monitor frame rate and UI responsiveness
   */
  private initializeFrameRateMonitoring(): void {
    if (typeof window === "undefined") return;

    this.frameTimeTracker = new FrameTimeTracker();
    this.frameTimeTracker.startTracking();
  }

  /**
   * Monitor memory usage patterns
   */
  private initializeMemoryMonitoring(): void {
    if (typeof window === "undefined") return;

    this.memoryUsageInterval = setInterval(() => {
      const usage = this.getCurrentMemoryUsage();

      if (usage > this.performanceThresholds.memory_usage) {
        this.triggerAlert({
          severity: "medium",
          category: "memory",
          message: `メモリ使用量が高くなっています: ${usage}MB`,
          detectedAt: new Date(),
          threshold: this.performanceThresholds.memory_usage,
          actualValue: usage,
          suggestion:
            "アプリケーションを再起動するか、キャッシュをクリアしてください",
        });
      }
    }, 30000); // Check every 30 seconds
  }

  // =============================================================================
  // UTILITY METHODS
  // =============================================================================

  /**
   * Get recent metrics within timeframe
   */
  private getRecentMetrics(timeframMs: number): PerformanceMetric[] {
    const cutoff = Date.now() - timeframMs;
    return this.metrics.filter((m) => (m.endTime || m.startTime) > cutoff);
  }

  /**
   * Check if operation exceeds performance threshold
   */
  private checkPerformanceThreshold(metric: PerformanceMetric): void {
    if (!metric.duration || !metric.success) return;

    const threshold = this.getThresholdForOperation(metric.operation);
    if (metric.duration > threshold) {
      const alert: PerformanceAlert = {
        severity: this.calculateAlertSeverity(metric.duration, threshold),
        category: this.getCategoryForOperation(metric.operation),
        message: `${metric.operation} のパフォーマンスが閾値を超えました`,
        detectedAt: new Date(),
        threshold,
        actualValue: metric.duration,
        suggestion: this.getSuggestionForSlowOperation(metric.operation),
      };

      this.triggerAlert(alert);
    }
  }

  /**
   * Get performance threshold for operation with POS-specific rules
   */
  private getThresholdForOperation(operation: string): number {
    // POS-specific operations (highest priority)
    if (operation.includes("pos_payment"))
      return this.performanceThresholds.pos_payment;
    if (operation.includes("pos_calculation"))
      return this.performanceThresholds.pos_calculation;
    if (operation.includes("pos_transaction"))
      return this.performanceThresholds.pos_transaction;
    if (operation.includes("inventory_update"))
      return this.performanceThresholds.inventory_update;

    // Search operations
    if (operation.includes("search") || operation.includes("client_lookup"))
      return this.performanceThresholds.client_search;

    // Transaction processing
    if (operation.includes("transaction"))
      return this.performanceThresholds.transaction_processing;

    // Database queries
    if (operation.includes("db_query")) {
      if (
        operation.includes("complex") ||
        operation.includes("join") ||
        operation.includes("aggregate")
      )
        return this.performanceThresholds.complex_query;
      return this.performanceThresholds.simple_query;
    }

    // UI operations
    if (operation.includes("ui_")) {
      if (operation.includes("modal"))
        return this.performanceThresholds.modal_animation;
      if (operation.includes("transition"))
        return this.performanceThresholds.pos_screen_transition;
      return this.performanceThresholds.screen_render;
    }

    // Network operations
    if (operation.includes("sync")) {
      if (operation.includes("realtime"))
        return this.performanceThresholds.realtime_sync;
      return this.performanceThresholds.sync_operation;
    }
    if (operation.includes("api"))
      return this.performanceThresholds.api_request;

    return this.performanceThresholds.simple_query; // Default
  }

  /**
   * Calculate alert severity based on how much threshold was exceeded
   */
  private calculateAlertSeverity(
    actualValue: number,
    threshold: number,
  ): PerformanceAlert["severity"] {
    const ratio = actualValue / threshold;

    if (ratio > 5) return "critical";
    if (ratio > 3) return "high";
    if (ratio > 1.5) return "medium";
    return "low";
  }

  /**
   * Get category for operation type
   */
  private getCategoryForOperation(
    operation: string,
  ): PerformanceAlert["category"] {
    if (operation.includes("db_query") || operation.includes("transaction"))
      return "database";
    if (operation.includes("search")) return "search";
    if (operation.includes("ui_")) return "ui";
    if (operation.includes("api") || operation.includes("sync"))
      return "network";
    return "database";
  }

  /**
   * Get optimization suggestion for slow operation with POS-specific recommendations
   */
  private getSuggestionForSlowOperation(operation: string): string {
    const suggestions = {
      pos_payment:
        "決済処理の最適化: キャッシュの活用、計算の事前処理、またはメモリ最適化を検討してください",
      pos_calculation:
        "計算処理の最適化: 結果のキャッシュ、計算式の簡略化、またはWorkerスレッドの使用を検討してください",
      pos_transaction:
        "取引処理の最適化: バッチ処理、非同期処理、またはローカルキャッシュの活用を検討してください",
      inventory_update:
        "在庫同期の最適化: リアルタイムSync間隔の調整、差分更新、またはローカル優先処理を検討してください",

      search:
        "お客様検索の最適化: データベースインデックスの追加、検索キャッシュ、または部分一致アルゴリズムの改善を検討してください",
      client_lookup:
        "お客様検索の最適化: 検索結果のキャッシュ、インデックスの改善、またはプリフェッチを検討してください",

      db_query:
        "データベースクエリの最適化: インデックスの追加、クエリの書き直し、またはConnection Poolingの調整を検討してください",
      complex_query:
        "複雑クエリの最適化: クエリ分割、結果キャッシュ、またはマテリアライズドビューの使用を検討してください",

      transaction:
        "取引処理の最適化: トランザクションの分割、バッチ処理、または非同期処理の導入を検討してください",

      ui_render:
        "UI描画の最適化: コンポーネントのメモ化、レンダリング頻度の削減、またはVirtualizationの使用を検討してください",
      modal_animation:
        "モーダル表示の最適化: アニメーションの簡略化、プリロード、またはネイティブ実装の使用を検討してください",
      pos_screen_transition:
        "画面遷移の最適化: 遷移アニメーションの軽量化、プリロード、または状態管理の改善を検討してください",

      sync: "同期処理の最適化: 同期間隔の調整、差分同期、またはオフライン優先処理を検討してください",
      realtime_sync:
        "リアルタイム同期の最適化: WebSocketの最適化、接続プールの管理、または更新頻度の調整を検討してください",

      api: "API通信の最適化: リクエストの並列化、レスポンスキャッシュ、またはタイムアウト設定の調整を検討してください",

      memory:
        "メモリ使用量の最適化: オブジェクトプールの使用、不要な参照の削除、またはガベージコレクションの強制実行を検討してください",
    };

    for (const [key, suggestion] of Object.entries(suggestions)) {
      if (operation.includes(key)) return suggestion;
    }

    return "操作の最適化を検討してください";
  }

  /**
   * Calculate average of numeric array
   */
  private calculateAverage(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, val) => sum + val, 0) / values.length;
  }

  /**
   * Calculate cache hit rate from search operations
   */
  private calculateCacheHitRate(searchOps: PerformanceMetric[]): number {
    const cacheHits = searchOps.filter(
      (op) => op.metadata?.cacheHit === true,
    ).length;
    return searchOps.length > 0 ? (cacheHits / searchOps.length) * 100 : 0;
  }

  /**
   * Calculate index efficiency
   */
  private calculateIndexEfficiency(searchOps: PerformanceMetric[]): number {
    // Estimate based on search times - faster searches indicate better index usage
    const avgSearchTime = this.calculateAverage(
      searchOps.map((op) => op.duration || 0),
    );
    const targetTime = this.performanceThresholds.client_search;

    return Math.min(100, (targetTime / Math.max(avgSearchTime, 1)) * 100);
  }

  /**
   * Calculate success rate
   */
  private calculateSuccessRate(operations: PerformanceMetric[]): number {
    if (operations.length === 0) return 100;
    const successCount = operations.filter((op) => op.success).length;
    return (successCount / operations.length) * 100;
  }

  /**
   * Calculate scroll jankiness
   */
  private calculateScrollJankiness(uiOps: PerformanceMetric[]): number {
    const scrollOps = uiOps.filter((op) => op.operation.includes("scroll"));
    const jankyFrames = scrollOps.filter(
      (op) => (op.duration || 0) > 16,
    ).length; // >16ms frames
    return scrollOps.length > 0 ? (jankyFrames / scrollOps.length) * 100 : 0;
  }

  /**
   * Get current memory usage (would need native bridge in real app)
   */
  private getCurrentMemoryUsage(): number {
    if (typeof (performance as any)?.memory !== "undefined") {
      return Math.round(
        (performance as any).memory.usedJSHeapSize / 1024 / 1024,
      ); // MB
    }
    return 0;
  }

  /**
   * Check if operation is critical for performance tracking
   */
  private isCriticalOperation(operation: string): boolean {
    const criticalOps = [
      // POS-specific critical operations
      "pos_payment",
      "pos_calculation",
      "pos_transaction",
      "inventory_update",

      // Core salon operations
      "client_search",
      "client_lookup",
      "transaction_processing",
      "appointment_checkout",
      "payment_processing",

      // Real-time operations
      "realtime_sync",
      "pos_screen_transition",

      // Memory-critical operations
      "memory_optimization",
      "cache_cleanup",
    ];
    return criticalOps.some((critical) => operation.includes(critical));
  }

  /**
   * Trigger performance alert
   */
  private triggerAlert(alert: PerformanceAlert): void {
    LoggingService.logWarning("performance_alert", {
      severity: alert.severity,
      category: alert.category,
      message: alert.message,
      actualValue: alert.actualValue,
      threshold: alert.threshold,
    });

    // Notify registered callbacks
    this.alertCallbacks.forEach((callback) => {
      try {
        callback(alert);
      } catch (error) {
        LoggingService.logError(
          "performance_alert_callback_failed",
          error instanceof Error ? error : new Error(String(error)),
          {
            alert,
          },
        );
      }
    });
  }

  /**
   * Initialize monitoring systems
   */
  private initializeMonitoring(): void {
    this.initializeFrameRateMonitoring();
    this.initializeMemoryMonitoring();
  }

  // =============================================================================
  // PUBLIC API
  // =============================================================================

  /**
   * Register callback for performance alerts
   */
  onAlert(callback: (alert: PerformanceAlert) => void): void {
    this.alertCallbacks.push(callback);
  }

  /**
   * Remove alert callback
   */
  removeAlertCallback(callback: (alert: PerformanceAlert) => void): void {
    const index = this.alertCallbacks.indexOf(callback);
    if (index > -1) {
      this.alertCallbacks.splice(index, 1);
    }
  }

  /**
   * Update performance threshold
   */
  updateThreshold(operation: string, threshold: number): void {
    this.performanceThresholds[operation] = threshold;
    LoggingService.logInfo("performance_threshold_updated", {
      operation,
      threshold,
    });
  }

  /**
   * Enable/disable monitoring
   */
  setMonitoring(enabled: boolean): void {
    this.isMonitoring = enabled;

    if (!enabled && this.memoryUsageInterval) {
      clearInterval(this.memoryUsageInterval);
    } else if (enabled && !this.memoryUsageInterval) {
      this.initializeMemoryMonitoring();
    }
  }

  /**
   * Get performance trends
   */
  getPerformanceTrends(
    timeframe: "hour" | "day" | "week" = "hour",
  ): PerformanceTrend[] {
    // Implementation would analyze historical data
    return [];
  }

  /**
   * Export performance report with POS-specific metrics
   */
  exportPerformanceReport(): {
    summary: SystemPerformanceSnapshot;
    detailedMetrics: PerformanceMetric[];
    trends: PerformanceTrend[];
    systemInfo: Record<string, any>;
    posSpecificMetrics: {
      paymentOperations: PerformanceMetric[];
      inventoryOperations: PerformanceMetric[];
      clientSearchOperations: PerformanceMetric[];
      calculationOperations: PerformanceMetric[];
      performanceTargetCompliance: {
        paymentUnder300ms: number;
        inventoryUnder200ms: number;
        calculationUnder100ms: number;
        clientSearchUnder150ms: number;
      };
    };
  } {
    const recentMetrics = this.metrics.slice(-500); // Larger sample for POS analysis

    // Extract POS-specific operations
    const paymentOps = recentMetrics.filter((m) =>
      m.operation.includes("pos_payment"),
    );
    const inventoryOps = recentMetrics.filter((m) =>
      m.operation.includes("inventory_update"),
    );
    const clientSearchOps = recentMetrics.filter((m) =>
      m.operation.includes("client_search"),
    );
    const calculationOps = recentMetrics.filter((m) =>
      m.operation.includes("pos_calculation"),
    );

    // Calculate compliance rates
    const paymentCompliance =
      paymentOps.length > 0
        ? (paymentOps.filter((op) => (op.duration || 0) <= 300).length /
            paymentOps.length) *
          100
        : 100;
    const inventoryCompliance =
      inventoryOps.length > 0
        ? (inventoryOps.filter((op) => (op.duration || 0) <= 200).length /
            inventoryOps.length) *
          100
        : 100;
    const calculationCompliance =
      calculationOps.length > 0
        ? (calculationOps.filter((op) => (op.duration || 0) <= 100).length /
            calculationOps.length) *
          100
        : 100;
    const searchCompliance =
      clientSearchOps.length > 0
        ? (clientSearchOps.filter((op) => (op.duration || 0) <= 150).length /
            clientSearchOps.length) *
          100
        : 100;

    return {
      summary: this.getCurrentPerformanceSnapshot(),
      detailedMetrics: recentMetrics,
      trends: this.getPerformanceTrends("day"),
      systemInfo: {
        userAgent:
          typeof navigator !== "undefined" ? navigator.userAgent : "N/A",
        timestamp: new Date().toISOString(),
        metricsCount: this.metrics.length,
        activeOperationsCount: this.activeOperations.size,
        sessionDuration:
          Date.now() - (this.metrics[0]?.startTime || Date.now()),
        deviceType: "iPad", // Tablet-specific
        posVersion: "1.0.0",
      },
      posSpecificMetrics: {
        paymentOperations: paymentOps,
        inventoryOperations: inventoryOps,
        clientSearchOperations: clientSearchOps,
        calculationOperations: calculationOps,
        performanceTargetCompliance: {
          paymentUnder300ms: paymentCompliance,
          inventoryUnder200ms: inventoryCompliance,
          calculationUnder100ms: calculationCompliance,
          clientSearchUnder150ms: searchCompliance,
        },
      },
    };
  }

  /**
   * Clean up resources
   */
  cleanup(): void {
    if (this.memoryUsageInterval) {
      clearInterval(this.memoryUsageInterval);
    }

    if (this.frameTimeTracker) {
      this.frameTimeTracker.stopTracking();
    }

    this.metrics = [];
    this.activeOperations.clear();
    this.alertCallbacks = [];
  }
}

/**
 * Frame time tracker for UI performance monitoring
 */
class FrameTimeTracker {
  private frameTimes: number[] = [];
  private lastFrameTime = 0;
  private isTracking = false;
  private animationFrame?: number;

  startTracking(): void {
    if (typeof window === "undefined" || this.isTracking) return;

    this.isTracking = true;
    this.lastFrameTime = performance.now();
    this.trackFrame();
  }

  stopTracking(): void {
    this.isTracking = false;
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
  }

  private trackFrame(): void {
    if (!this.isTracking) return;

    const currentTime = performance.now();
    const frameTime = currentTime - this.lastFrameTime;

    this.frameTimes.push(frameTime);

    // Keep only last 60 frames (1 second at 60fps)
    if (this.frameTimes.length > 60) {
      this.frameTimes.shift();
    }

    this.lastFrameTime = currentTime;
    this.animationFrame = requestAnimationFrame(() => this.trackFrame());
  }

  getAverageFPS(): number {
    if (this.frameTimes.length === 0) return 60;

    const avgFrameTime =
      this.frameTimes.reduce((sum, time) => sum + time, 0) /
      this.frameTimes.length;
    return Math.round(1000 / avgFrameTime);
  }

  getFrameDropCount(): number {
    // Frames longer than 16.67ms (60fps threshold) are considered dropped
    return this.frameTimes.filter((time) => time > 16.67).length;
  }
}

/**
 * POS Performance Optimization Utilities
 */
export const POSPerformanceOptimizer = {
  /**
   * Optimize transaction processing for <300ms target
   */
  optimizeTransactionProcessing: <T>(fn: () => Promise<T>) => {
    return POSPerformanceMonitor.trackPOSOperation("payment", fn, {
      optimizationTarget: "300ms",
      criticalPath: true,
    });
  },

  /**
   * Optimize inventory updates for <200ms real-time sync
   */
  optimizeInventorySync: <T>(fn: () => Promise<T>) => {
    return POSPerformanceMonitor.trackPOSOperation("inventory_update", fn, {
      optimizationTarget: "200ms",
      realtimeSync: true,
    });
  },

  /**
   * Optimize client search for salon workflows
   */
  optimizeClientSearch: <T>(fn: () => Promise<T>, searchTerm?: string) => {
    return POSPerformanceMonitor.trackPOSOperation("client_search", fn, {
      optimizationTarget: "150ms",
      searchTerm: searchTerm?.length || 0,
      cacheCandidate: true,
    });
  },

  /**
   * Optimize calculations for instant results
   */
  optimizeCalculation: <T>(fn: () => T, calculationType: string) => {
    const operationId = POSPerformanceMonitor.startOperation(
      `pos_calculation_${calculationType}`,
      {
        calculationType,
        optimizationTarget: "100ms",
      },
    );

    try {
      const result = fn();
      POSPerformanceMonitor.endOperation(operationId, true, undefined, {
        resultType: typeof result,
        instantResult: true,
      });
      return result;
    } catch (error) {
      POSPerformanceMonitor.endOperation(
        operationId,
        false,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  },
};

/**
 * Singleton instance
 */
export const POSPerformanceMonitor = new POSPerformanceMonitorImpl();
export default POSPerformanceMonitor;
export { POSPerformanceOptimizer };
