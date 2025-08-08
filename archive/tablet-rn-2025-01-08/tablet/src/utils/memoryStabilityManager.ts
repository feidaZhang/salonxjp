/**
 * Memory Stability Manager for 8+ Hour Salon Sessions
 * Optimized for iPad tablet constraints with proactive memory management
 * Target: Stable memory usage <180MB with <5MB growth per hour
 */

import { POSPerformanceOptimizer } from "./posPerformanceMonitor";
import { posCacheManager } from "./posCacheManager";
import { CalculationPerformanceUtils } from "./posOptimizedCalculations";

export interface MemoryMetrics {
  used: number; // MB
  total: number; // MB
  available: number; // MB
  usage: number; // percentage
  jsHeapSize: number; // MB
  jsHeapSizeLimit: number; // MB
  timestamp: Date;
}

export interface MemoryAlert {
  type: "warning" | "critical" | "leak_detected";
  threshold: number; // MB
  currentUsage: number; // MB
  message: string;
  timestamp: Date;
  recommendedActions: string[];
}

export interface MemoryGrowthPattern {
  hourlyGrowthRate: number; // MB per hour
  projectedUsageIn8Hours: number; // MB
  isStableForSession: boolean;
  riskLevel: "low" | "medium" | "high" | "critical";
}

export interface SessionMemoryProfile {
  sessionStart: Date;
  sessionDuration: number; // hours
  initialMemory: number; // MB
  currentMemory: number; // MB
  peakMemory: number; // MB
  totalGrowth: number; // MB
  growthRate: number; // MB per hour
  garbageCollections: number;
  lastGarbageCollection: Date | null;
  isHealthy: boolean;
}

/**
 * Memory Leak Detection System
 */
class MemoryLeakDetector {
  private memoryHistory: MemoryMetrics[] = [];
  private maxHistorySize = 200; // Keep 200 samples (about 3+ hours at 1min intervals)
  private leakThreshold = 10; // MB growth without GC
  private consecutiveGrowthLimit = 15; // Alert after 15 consecutive increases

  /**
   * Analyze memory usage pattern for leaks
   */
  analyzeMemoryPattern(currentMetrics: MemoryMetrics): {
    hasLeak: boolean;
    confidence: number; // 0-100%
    leakRate: number; // MB per hour
    recommendations: string[];
  } {
    this.addMetrics(currentMetrics);

    if (this.memoryHistory.length < 10) {
      return {
        hasLeak: false,
        confidence: 0,
        leakRate: 0,
        recommendations: [],
      };
    }

    const recentSamples = this.memoryHistory.slice(-30); // Last 30 samples (30 minutes)
    const consecutiveGrowth = this.countConsecutiveGrowth(recentSamples);
    const growthRate = this.calculateGrowthRate(recentSamples);

    // Detect sustained memory growth
    const hasSustainedGrowth = consecutiveGrowth >= this.consecutiveGrowthLimit;
    const hasHighGrowthRate = growthRate > 5; // More than 5MB/hour

    const hasLeak = hasSustainedGrowth || hasHighGrowthRate;

    let confidence = 0;
    if (hasSustainedGrowth) confidence += 40;
    if (hasHighGrowthRate) confidence += 30;
    if (consecutiveGrowth > 20) confidence += 20;
    if (growthRate > 10) confidence += 10;

    const recommendations: string[] = [];
    if (hasLeak) {
      recommendations.push("強制ガベージコレクションの実行");
      recommendations.push("キャッシュのクリアまたは削減");
      if (consecutiveGrowth > 20) {
        recommendations.push("アプリケーションの再起動を検討");
      }
    }

    return {
      hasLeak,
      confidence: Math.min(100, confidence),
      leakRate: growthRate,
      recommendations,
    };
  }

  /**
   * Add metrics to history
   */
  private addMetrics(metrics: MemoryMetrics): void {
    this.memoryHistory.push(metrics);

    if (this.memoryHistory.length > this.maxHistorySize) {
      this.memoryHistory.shift();
    }
  }

  /**
   * Count consecutive memory growth periods
   */
  private countConsecutiveGrowth(samples: MemoryMetrics[]): number {
    if (samples.length < 2) return 0;

    let consecutiveCount = 0;
    let maxConsecutive = 0;

    for (let i = 1; i < samples.length; i++) {
      if (samples[i].used > samples[i - 1].used) {
        consecutiveCount++;
        maxConsecutive = Math.max(maxConsecutive, consecutiveCount);
      } else {
        consecutiveCount = 0;
      }
    }

    return maxConsecutive;
  }

  /**
   * Calculate memory growth rate in MB per hour
   */
  private calculateGrowthRate(samples: MemoryMetrics[]): number {
    if (samples.length < 2) return 0;

    const firstSample = samples[0];
    const lastSample = samples[samples.length - 1];

    const memoryDelta = lastSample.used - firstSample.used;
    const timeDelta =
      lastSample.timestamp.getTime() - firstSample.timestamp.getTime();
    const hoursElapsed = timeDelta / (1000 * 60 * 60);

    return hoursElapsed > 0 ? memoryDelta / hoursElapsed : 0;
  }

  /**
   * Clear detection history
   */
  clearHistory(): void {
    this.memoryHistory = [];
  }

  /**
   * Get detection statistics
   */
  getDetectionStats(): {
    samplesCollected: number;
    historyDuration: number; // hours
    averageMemoryUsage: number; // MB
  } {
    if (this.memoryHistory.length === 0) {
      return {
        samplesCollected: 0,
        historyDuration: 0,
        averageMemoryUsage: 0,
      };
    }

    const totalMemory = this.memoryHistory.reduce((sum, m) => sum + m.used, 0);
    const averageMemoryUsage = totalMemory / this.memoryHistory.length;

    const firstSample = this.memoryHistory[0];
    const lastSample = this.memoryHistory[this.memoryHistory.length - 1];
    const historyDuration =
      (lastSample.timestamp.getTime() - firstSample.timestamp.getTime()) /
      (1000 * 60 * 60);

    return {
      samplesCollected: this.memoryHistory.length,
      historyDuration,
      averageMemoryUsage,
    };
  }
}

/**
 * Proactive Memory Cleanup System
 */
class ProactiveMemoryCleanup {
  private cleanupStrategies: Array<{
    name: string;
    execute: () => Promise<void>;
    priority: number;
    estimatedSavings: number; // MB
  }> = [];

  private isCleanupRunning = false;
  private lastCleanupTime: Date | null = null;
  private cleanupHistory: Array<{
    timestamp: Date;
    strategy: string;
    memorySaved: number;
    success: boolean;
  }> = [];

  constructor() {
    this.registerCleanupStrategies();
  }

  /**
   * Register all memory cleanup strategies
   */
  private registerCleanupStrategies(): void {
    // High priority cleanups (most effective)
    this.cleanupStrategies.push({
      name: "calculation_cache_cleanup",
      execute: async () => {
        CalculationPerformanceUtils.clearAllCaches();
      },
      priority: 9,
      estimatedSavings: 5,
    });

    this.cleanupStrategies.push({
      name: "pos_cache_moderate_cleanup",
      execute: async () => {
        await posCacheManager.cleanup("moderate");
      },
      priority: 8,
      estimatedSavings: 10,
    });

    // Medium priority cleanups
    this.cleanupStrategies.push({
      name: "force_garbage_collection",
      execute: async () => {
        if (global.gc) {
          global.gc();
        }
      },
      priority: 7,
      estimatedSavings: 8,
    });

    this.cleanupStrategies.push({
      name: "pos_cache_aggressive_cleanup",
      execute: async () => {
        await posCacheManager.cleanup("aggressive");
      },
      priority: 6,
      estimatedSavings: 15,
    });

    // Low priority cleanups (last resort)
    this.cleanupStrategies.push({
      name: "clear_all_caches",
      execute: async () => {
        await posCacheManager.clear();
        CalculationPerformanceUtils.clearAllCaches();
      },
      priority: 3,
      estimatedSavings: 20,
    });
  }

  /**
   * Execute memory cleanup based on current usage
   */
  async executeCleanup(
    currentMemory: number,
    targetMemory: number,
    urgencyLevel: "normal" | "urgent" | "critical" = "normal",
  ): Promise<{
    success: boolean;
    strategiesExecuted: string[];
    estimatedMemorySaved: number;
    actualMemorySaved?: number;
  }> {
    if (this.isCleanupRunning) {
      return {
        success: false,
        strategiesExecuted: [],
        estimatedMemorySaved: 0,
      };
    }

    this.isCleanupRunning = true;
    const memoryBefore = currentMemory;
    const memoryNeeded = currentMemory - targetMemory;

    try {
      return await POSPerformanceOptimizer.optimizeCalculation(async () => {
        const strategiesExecuted: string[] = [];
        let estimatedMemorySaved = 0;

        // Sort strategies by priority and urgency
        const sortedStrategies = this.cleanupStrategies
          .sort((a, b) => b.priority - a.priority)
          .filter((strategy) => {
            // In critical mode, execute all strategies
            if (urgencyLevel === "critical") return true;
            // In urgent mode, execute high and medium priority
            if (urgencyLevel === "urgent") return strategy.priority >= 6;
            // In normal mode, execute only high priority
            return strategy.priority >= 8;
          });

        // Execute strategies until we meet our target or exhaust options
        for (const strategy of sortedStrategies) {
          if (
            estimatedMemorySaved >= memoryNeeded &&
            urgencyLevel === "normal"
          ) {
            break;
          }

          try {
            await strategy.execute();
            strategiesExecuted.push(strategy.name);
            estimatedMemorySaved += strategy.estimatedSavings;

            // Record successful cleanup
            this.cleanupHistory.push({
              timestamp: new Date(),
              strategy: strategy.name,
              memorySaved: strategy.estimatedSavings,
              success: true,
            });

            // Small delay between strategies to allow memory to be freed
            await new Promise((resolve) => setTimeout(resolve, 100));
          } catch (error) {
            console.error(`Cleanup strategy ${strategy.name} failed:`, error);

            // Record failed cleanup
            this.cleanupHistory.push({
              timestamp: new Date(),
              strategy: strategy.name,
              memorySaved: 0,
              success: false,
            });
          }
        }

        this.lastCleanupTime = new Date();

        return {
          success: strategiesExecuted.length > 0,
          strategiesExecuted,
          estimatedMemorySaved,
        };
      }, "memory_cleanup");
    } finally {
      this.isCleanupRunning = false;
    }
  }

  /**
   * Get cleanup statistics
   */
  getCleanupStats(): {
    lastCleanup: Date | null;
    totalCleanups: number;
    successRate: number;
    averageMemorySaved: number;
    isCleanupRunning: boolean;
  } {
    const successfulCleanups = this.cleanupHistory.filter((c) => c.success);
    const totalMemorySaved = successfulCleanups.reduce(
      (sum, c) => sum + c.memorySaved,
      0,
    );

    return {
      lastCleanup: this.lastCleanupTime,
      totalCleanups: this.cleanupHistory.length,
      successRate:
        this.cleanupHistory.length > 0
          ? (successfulCleanups.length / this.cleanupHistory.length) * 100
          : 100,
      averageMemorySaved:
        successfulCleanups.length > 0
          ? totalMemorySaved / successfulCleanups.length
          : 0,
      isCleanupRunning: this.isCleanupRunning,
    };
  }
}

/**
 * Session Memory Monitor for Long-Running Salon Operations
 */
class SessionMemoryMonitor {
  private sessionProfile: SessionMemoryProfile;
  private monitoring = false;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private alertCallbacks: Array<(alert: MemoryAlert) => void> = [];

  // Memory thresholds for iPad tablets
  private readonly MEMORY_THRESHOLDS = {
    warning: 150, // MB
    critical: 180, // MB
    emergencyCleanup: 200, // MB
    hourlyGrowthWarning: 5, // MB per hour
    hourlyGrowthCritical: 10, // MB per hour
  };

  constructor(initialMemory: MemoryMetrics) {
    this.sessionProfile = {
      sessionStart: new Date(),
      sessionDuration: 0,
      initialMemory: initialMemory.used,
      currentMemory: initialMemory.used,
      peakMemory: initialMemory.used,
      totalGrowth: 0,
      growthRate: 0,
      garbageCollections: 0,
      lastGarbageCollection: null,
      isHealthy: true,
    };
  }

  /**
   * Update session profile with new memory metrics
   */
  updateProfile(metrics: MemoryMetrics): void {
    const now = new Date();
    const sessionHours =
      (now.getTime() - this.sessionProfile.sessionStart.getTime()) /
      (1000 * 60 * 60);

    // Update profile
    this.sessionProfile.sessionDuration = sessionHours;
    this.sessionProfile.currentMemory = metrics.used;
    this.sessionProfile.peakMemory = Math.max(
      this.sessionProfile.peakMemory,
      metrics.used,
    );
    this.sessionProfile.totalGrowth =
      metrics.used - this.sessionProfile.initialMemory;

    // Calculate growth rate
    if (sessionHours > 0) {
      this.sessionProfile.growthRate =
        this.sessionProfile.totalGrowth / sessionHours;
    }

    // Update health status
    this.sessionProfile.isHealthy = this.assessSessionHealth();

    // Check for alerts
    this.checkForAlerts(metrics);
  }

  /**
   * Assess overall session health
   */
  private assessSessionHealth(): boolean {
    const { currentMemory, growthRate, sessionDuration } = this.sessionProfile;

    // Critical memory usage
    if (currentMemory >= this.MEMORY_THRESHOLDS.critical) {
      return false;
    }

    // Excessive growth rate
    if (growthRate >= this.MEMORY_THRESHOLDS.hourlyGrowthCritical) {
      return false;
    }

    // Projected memory usage in 8-hour session
    if (sessionDuration > 0) {
      const projectedUsage = currentMemory + growthRate * (8 - sessionDuration);
      if (projectedUsage >= this.MEMORY_THRESHOLDS.critical) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check for memory alerts
   */
  private checkForAlerts(metrics: MemoryMetrics): void {
    const alerts: MemoryAlert[] = [];

    // Current usage alerts
    if (metrics.used >= this.MEMORY_THRESHOLDS.critical) {
      alerts.push({
        type: "critical",
        threshold: this.MEMORY_THRESHOLDS.critical,
        currentUsage: metrics.used,
        message: `メモリ使用量が危険レベルに達しています: ${metrics.used.toFixed(1)}MB`,
        timestamp: new Date(),
        recommendedActions: [
          "即座にメモリクリーンアップを実行",
          "アプリケーションの再起動を検討",
          "不要なデータのクリア",
        ],
      });
    } else if (metrics.used >= this.MEMORY_THRESHOLDS.warning) {
      alerts.push({
        type: "warning",
        threshold: this.MEMORY_THRESHOLDS.warning,
        currentUsage: metrics.used,
        message: `メモリ使用量が警告レベルです: ${metrics.used.toFixed(1)}MB`,
        timestamp: new Date(),
        recommendedActions: [
          "メモリクリーンアップの実行",
          "キャッシュの削減",
          "パフォーマンス監視の強化",
        ],
      });
    }

    // Growth rate alerts
    const { growthRate } = this.sessionProfile;
    if (growthRate >= this.MEMORY_THRESHOLDS.hourlyGrowthCritical) {
      alerts.push({
        type: "leak_detected",
        threshold: this.MEMORY_THRESHOLDS.hourlyGrowthCritical,
        currentUsage: growthRate,
        message: `メモリリークの可能性があります: ${growthRate.toFixed(1)}MB/時の増加率`,
        timestamp: new Date(),
        recommendedActions: [
          "メモリリークの調査",
          "アプリケーション状態のリセット",
          "開発チームへの報告",
        ],
      });
    } else if (growthRate >= this.MEMORY_THRESHOLDS.hourlyGrowthWarning) {
      alerts.push({
        type: "warning",
        threshold: this.MEMORY_THRESHOLDS.hourlyGrowthWarning,
        currentUsage: growthRate,
        message: `メモリ増加率が高くなっています: ${growthRate.toFixed(1)}MB/時`,
        timestamp: new Date(),
        recommendedActions: [
          "メモリ使用状況の監視",
          "定期的なメモリクリーンアップ",
        ],
      });
    }

    // Trigger alert callbacks
    alerts.forEach((alert) => {
      this.alertCallbacks.forEach((callback) => {
        try {
          callback(alert);
        } catch (error) {
          console.error("Memory alert callback failed:", error);
        }
      });
    });
  }

  /**
   * Get memory growth projection
   */
  getGrowthProjection(): MemoryGrowthPattern {
    const { growthRate, sessionDuration, currentMemory } = this.sessionProfile;

    const projectedUsageIn8Hours =
      currentMemory + growthRate * (8 - sessionDuration);
    const isStableForSession =
      projectedUsageIn8Hours < this.MEMORY_THRESHOLDS.critical;

    let riskLevel: MemoryGrowthPattern["riskLevel"] = "low";
    if (projectedUsageIn8Hours >= this.MEMORY_THRESHOLDS.critical) {
      riskLevel = "critical";
    } else if (projectedUsageIn8Hours >= this.MEMORY_THRESHOLDS.warning) {
      riskLevel = "high";
    } else if (growthRate >= this.MEMORY_THRESHOLDS.hourlyGrowthWarning) {
      riskLevel = "medium";
    }

    return {
      hourlyGrowthRate: growthRate,
      projectedUsageIn8Hours,
      isStableForSession,
      riskLevel,
    };
  }

  /**
   * Register alert callback
   */
  onAlert(callback: (alert: MemoryAlert) => void): void {
    this.alertCallbacks.push(callback);
  }

  /**
   * Remove alert callback
   */
  removeAlertCallback(callback: (alert: MemoryAlert) => void): void {
    const index = this.alertCallbacks.indexOf(callback);
    if (index > -1) {
      this.alertCallbacks.splice(index, 1);
    }
  }

  /**
   * Get current session profile
   */
  getSessionProfile(): SessionMemoryProfile {
    return { ...this.sessionProfile };
  }
}

/**
 * Main Memory Stability Manager
 */
export class MemoryStabilityManager {
  private leakDetector: MemoryLeakDetector;
  private cleanup: ProactiveMemoryCleanup;
  private sessionMonitor: SessionMemoryMonitor | null = null;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private isMonitoring = false;

  // Monitoring frequency (1 minute intervals for balance of accuracy vs performance)
  private readonly MONITORING_INTERVAL = 60 * 1000; // 1 minute

  constructor() {
    this.leakDetector = new MemoryLeakDetector();
    this.cleanup = new ProactiveMemoryCleanup();

    // Initialize session monitoring
    const initialMetrics = this.getCurrentMemoryMetrics();
    if (initialMetrics) {
      this.sessionMonitor = new SessionMemoryMonitor(initialMetrics);
    }
  }

  /**
   * Start memory monitoring for long session
   */
  startMonitoring(): void {
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;

    this.monitoringInterval = setInterval(() => {
      this.performMonitoringCycle();
    }, this.MONITORING_INTERVAL);

    console.log("Memory stability monitoring started for 8+ hour session");
  }

  /**
   * Stop memory monitoring
   */
  stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    this.isMonitoring = false;
    console.log("Memory stability monitoring stopped");
  }

  /**
   * Perform single monitoring cycle
   */
  private async performMonitoringCycle(): Promise<void> {
    try {
      const currentMetrics = this.getCurrentMemoryMetrics();
      if (!currentMetrics) return;

      // Update session monitoring
      this.sessionMonitor?.updateProfile(currentMetrics);

      // Analyze for memory leaks
      const leakAnalysis =
        this.leakDetector.analyzeMemoryPattern(currentMetrics);

      if (leakAnalysis.hasLeak && leakAnalysis.confidence > 70) {
        console.warn(
          `Memory leak detected with ${leakAnalysis.confidence}% confidence`,
        );

        // Trigger proactive cleanup
        await this.cleanup.executeCleanup(
          currentMetrics.used,
          150, // Target memory in MB
          leakAnalysis.confidence > 90 ? "critical" : "urgent",
        );
      }

      // Automatic cleanup based on usage thresholds
      if (currentMetrics.used > 150) {
        await this.cleanup.executeCleanup(
          currentMetrics.used,
          130, // Target reduction to 130MB
          currentMetrics.used > 180 ? "critical" : "normal",
        );
      }
    } catch (error) {
      console.error("Memory monitoring cycle failed:", error);
    }
  }

  /**
   * Get current memory metrics
   */
  private getCurrentMemoryMetrics(): MemoryMetrics | null {
    try {
      // Use performance.memory if available (Chrome/WebView)
      const perfMemory = (performance as any).memory;
      if (perfMemory) {
        const jsHeapSize = perfMemory.usedJSHeapSize / (1024 * 1024); // Convert to MB
        const jsHeapSizeLimit = perfMemory.totalJSHeapSize / (1024 * 1024);

        return {
          used: jsHeapSize,
          total: jsHeapSizeLimit,
          available: jsHeapSizeLimit - jsHeapSize,
          usage: (jsHeapSize / jsHeapSizeLimit) * 100,
          jsHeapSize,
          jsHeapSizeLimit,
          timestamp: new Date(),
        };
      }

      // Fallback estimation for React Native
      // This would be enhanced with native bridge in production
      return {
        used: 120, // Estimated current usage
        total: 300, // Estimated total available
        available: 180,
        usage: 40,
        jsHeapSize: 120,
        jsHeapSizeLimit: 300,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error("Failed to get memory metrics:", error);
      return null;
    }
  }

  /**
   * Force immediate memory optimization
   */
  async forceMemoryOptimization(): Promise<{
    success: boolean;
    memoryBefore: number;
    memoryAfter: number;
    memorySaved: number;
    actionsExecuted: string[];
  }> {
    const beforeMetrics = this.getCurrentMemoryMetrics();
    if (!beforeMetrics) {
      return {
        success: false,
        memoryBefore: 0,
        memoryAfter: 0,
        memorySaved: 0,
        actionsExecuted: [],
      };
    }

    const cleanupResult = await this.cleanup.executeCleanup(
      beforeMetrics.used,
      100, // Aggressive target
      "critical",
    );

    // Wait for cleanup to take effect
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const afterMetrics = this.getCurrentMemoryMetrics();
    const memorySaved =
      beforeMetrics.used - (afterMetrics?.used || beforeMetrics.used);

    return {
      success: cleanupResult.success,
      memoryBefore: beforeMetrics.used,
      memoryAfter: afterMetrics?.used || beforeMetrics.used,
      memorySaved,
      actionsExecuted: cleanupResult.strategiesExecuted,
    };
  }

  /**
   * Get comprehensive memory status
   */
  getMemoryStatus(): {
    currentMetrics: MemoryMetrics | null;
    sessionProfile: SessionMemoryProfile | null;
    growthProjection: MemoryGrowthPattern | null;
    leakDetectionStats: ReturnType<MemoryLeakDetector["getDetectionStats"]>;
    cleanupStats: ReturnType<ProactiveMemoryCleanup["getCleanupStats"]>;
    isMonitoring: boolean;
  } {
    return {
      currentMetrics: this.getCurrentMemoryMetrics(),
      sessionProfile: this.sessionMonitor?.getSessionProfile() || null,
      growthProjection: this.sessionMonitor?.getGrowthProjection() || null,
      leakDetectionStats: this.leakDetector.getDetectionStats(),
      cleanupStats: this.cleanup.getCleanupStats(),
      isMonitoring: this.isMonitoring,
    };
  }

  /**
   * Register memory alert callback
   */
  onMemoryAlert(callback: (alert: MemoryAlert) => void): void {
    this.sessionMonitor?.onAlert(callback);
  }

  /**
   * Check if memory usage is stable for 8-hour session
   */
  isStableForLongSession(): boolean {
    const projection = this.sessionMonitor?.getGrowthProjection();
    return projection?.isStableForSession ?? true;
  }

  /**
   * Cleanup resources
   */
  cleanup(): void {
    this.stopMonitoring();
    this.leakDetector.clearHistory();
  }
}

// Export singleton instance
export const memoryStabilityManager = new MemoryStabilityManager();

// Export types and classes
export type {
  MemoryMetrics,
  MemoryAlert,
  MemoryGrowthPattern,
  SessionMemoryProfile,
};

export { MemoryStabilityManager };
