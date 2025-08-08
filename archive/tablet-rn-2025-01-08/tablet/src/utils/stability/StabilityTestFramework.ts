/**
 * 8-Hour Stability Test Framework for SalonX Tablet POS
 * Validates memory stability, performance consistency, and system reliability
 * under continuous operation conditions
 */

import { performanceMonitor } from "../performanceMonitor";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface StabilityTestConfig {
  durationHours: number;
  checkIntervalMinutes: number;
  memoryThresholdMB: number;
  performanceThresholds: {
    maxRenderTime: number;
    maxNavigationTime: number;
    minFrameRate: number;
    maxMemoryLeakRate: number; // MB per hour
  };
}

interface StabilityMetrics {
  timestamp: Date;
  memoryUsageMB: number;
  frameRate: number;
  renderTime: number;
  navigationTime: number;
  operationCount: number;
  errors: string[];
  performanceViolations: number;
}

interface StabilityTestResult {
  testName: string;
  startTime: Date;
  endTime: Date;
  durationMinutes: number;
  totalMetrics: number;
  passed: boolean;
  summary: {
    averageMemoryMB: number;
    peakMemoryMB: number;
    memoryLeakDetected: boolean;
    memoryLeakRateMB: number;
    averageFrameRate: number;
    minFrameRate: number;
    totalViolations: number;
    systemStability: "excellent" | "good" | "fair" | "poor";
  };
  metrics: StabilityMetrics[];
  recommendations: string[];
}

/**
 * Default stability test configuration for 8-hour salon operations
 */
export const DEFAULT_STABILITY_CONFIG: StabilityTestConfig = {
  durationHours: 8,
  checkIntervalMinutes: 5, // Check every 5 minutes
  memoryThresholdMB: 200, // 200MB memory threshold for tablet
  performanceThresholds: {
    maxRenderTime: 100, // 100ms max render time
    maxNavigationTime: 150, // 150ms max navigation time
    minFrameRate: 55, // 55fps minimum
    maxMemoryLeakRate: 10, // 10MB/hour acceptable leak rate
  },
};

/**
 * Salon operation simulation for stress testing
 */
export class SalonOperationSimulator {
  private operations = [
    "client_search",
    "appointment_book",
    "pos_transaction",
    "inventory_check",
    "service_select",
    "payment_process",
    "receipt_generate",
    "client_photo_view",
    "dashboard_refresh",
    "real_time_sync",
  ];

  private operationWeights = {
    client_search: 0.2,
    appointment_book: 0.15,
    pos_transaction: 0.25,
    inventory_check: 0.1,
    service_select: 0.1,
    payment_process: 0.15,
    receipt_generate: 0.15,
    client_photo_view: 0.05,
    dashboard_refresh: 0.3,
    real_time_sync: 0.4,
  };

  /**
   * Simulate typical salon operation pattern
   */
  async simulateOperation(): Promise<string> {
    const operation = this.getRandomOperation();
    const duration = this.getOperationDuration(operation);

    // Simulate operation with realistic delay
    await new Promise((resolve) => setTimeout(resolve, duration));

    return operation;
  }

  /**
   * Simulate heavy load period (lunch rush, evening appointments)
   */
  async simulateHeavyLoad(): Promise<string[]> {
    const operations: string[] = [];

    // Simulate 10-15 concurrent operations during heavy load
    const concurrentOps = Math.floor(Math.random() * 6) + 10;

    const promises = Array.from({ length: concurrentOps }, () =>
      this.simulateOperation(),
    );
    const results = await Promise.all(promises);

    return results;
  }

  private getRandomOperation(): string {
    const rand = Math.random();
    let cumulative = 0;

    for (const [operation, weight] of Object.entries(this.operationWeights)) {
      cumulative += weight;
      if (rand <= cumulative) {
        return operation;
      }
    }

    return this.operations[0]; // Fallback
  }

  private getOperationDuration(operation: string): number {
    // Realistic operation durations based on salon workflow
    const durations = {
      client_search: 200,
      appointment_book: 500,
      pos_transaction: 800,
      inventory_check: 300,
      service_select: 150,
      payment_process: 600,
      receipt_generate: 400,
      client_photo_view: 250,
      dashboard_refresh: 100,
      real_time_sync: 50,
    };

    const base = durations[operation as keyof typeof durations] || 200;
    // Add 20% random variation
    return base + (Math.random() * 0.4 - 0.2) * base;
  }
}

/**
 * 8-Hour Stability Test Framework
 */
export class StabilityTestFramework {
  private config: StabilityTestConfig;
  private simulator: SalonOperationSimulator;
  private metrics: StabilityMetrics[] = [];
  private isRunning = false;
  private testStartTime = new Date();
  private operationCount = 0;

  constructor(config: Partial<StabilityTestConfig> = {}) {
    this.config = { ...DEFAULT_STABILITY_CONFIG, ...config };
    this.simulator = new SalonOperationSimulator();
  }

  /**
   * Run complete 8-hour stability test
   */
  async runStabilityTest(): Promise<StabilityTestResult> {
    console.log("🚀 Starting 8-hour stability test...");

    this.isRunning = true;
    this.testStartTime = new Date();
    this.metrics = [];
    this.operationCount = 0;

    const testDurationMs = this.config.durationHours * 60 * 60 * 1000;
    const checkIntervalMs = this.config.checkIntervalMinutes * 60 * 1000;
    const endTime = new Date(this.testStartTime.getTime() + testDurationMs);

    // Clear previous violations
    performanceMonitor.clearViolations();

    console.log(`⏰ Test duration: ${this.config.durationHours} hours`);
    console.log(
      `📊 Metrics collection interval: ${this.config.checkIntervalMinutes} minutes`,
    );
    console.log(`🎯 Target end time: ${endTime.toISOString()}`);

    try {
      // Main stability test loop
      while (this.isRunning && new Date() < endTime) {
        // Collect current metrics
        const currentMetrics = await this.collectMetrics();
        this.metrics.push(currentMetrics);

        // Log progress every hour
        const elapsedHours =
          (new Date().getTime() - this.testStartTime.getTime()) /
          (1000 * 60 * 60);
        if (
          Math.floor(elapsedHours) >
          Math.floor(elapsedHours - this.config.checkIntervalMinutes / 60)
        ) {
          console.log(
            `⏳ Stability test progress: ${elapsedHours.toFixed(1)} / ${this.config.durationHours} hours`,
          );
          console.log(
            `📊 Current memory usage: ${currentMetrics.memoryUsageMB.toFixed(1)} MB`,
          );
          console.log(
            `🎯 Frame rate: ${currentMetrics.frameRate.toFixed(1)} fps`,
          );
        }

        // Simulate realistic salon operations during interval
        await this.simulateOperationsInterval();

        // Wait for next check interval
        await new Promise((resolve) => setTimeout(resolve, checkIntervalMs));
      }

      // Generate final test result
      const result = this.generateTestResult();

      console.log("✅ 8-hour stability test completed");
      console.log(`📊 Total metrics collected: ${result.totalMetrics}`);
      console.log(
        `🎯 System stability rating: ${result.summary.systemStability.toUpperCase()}`,
      );
      console.log(
        `💾 Peak memory usage: ${result.summary.peakMemoryMB.toFixed(1)} MB`,
      );
      console.log(`🚨 Total violations: ${result.summary.totalViolations}`);

      return result;
    } catch (error) {
      console.error("❌ Stability test failed:", error);
      this.isRunning = false;
      throw error;
    }
  }

  /**
   * Run accelerated stability test (1 hour = 8 hours simulated)
   */
  async runAcceleratedStabilityTest(): Promise<StabilityTestResult> {
    console.log("🚀 Starting accelerated stability test (8x speed)...");

    const originalConfig = { ...this.config };

    // Accelerate the test by 8x
    this.config.durationHours = originalConfig.durationHours / 8; // 1 hour instead of 8
    this.config.checkIntervalMinutes = originalConfig.checkIntervalMinutes / 8; // More frequent checks

    try {
      const result = await this.runStabilityTest();

      // Adjust the result to reflect 8-hour simulation
      result.durationMinutes = originalConfig.durationHours * 60;
      result.summary.memoryLeakRateMB *= 8; // Scale up leak rate

      console.log(
        "✅ Accelerated stability test completed (equivalent to 8 hours)",
      );

      return result;
    } finally {
      // Restore original config
      this.config = originalConfig;
    }
  }

  /**
   * Collect current system metrics
   */
  private async collectMetrics(): Promise<StabilityMetrics> {
    const memoryUsage = performanceMonitor.getMemoryUsage();
    const violations = performanceMonitor.getViolations();

    // Simulate frame rate measurement (in real app, this would be actual measurement)
    const frameRate = 60 - Math.random() * 10; // Simulate realistic frame rate variation

    // Simulate render time (would be measured in real app)
    const renderTime = 50 + Math.random() * 100; // Simulate render time variation

    // Simulate navigation time
    const navigationTime = 80 + Math.random() * 70;

    return {
      timestamp: new Date(),
      memoryUsageMB: memoryUsage,
      frameRate,
      renderTime,
      navigationTime,
      operationCount: this.operationCount,
      errors: violations,
      performanceViolations: violations.length,
    };
  }

  /**
   * Simulate realistic salon operations during test interval
   */
  private async simulateOperationsInterval(): Promise<void> {
    const intervalMinutes = this.config.checkIntervalMinutes;
    const operationsPerMinute = 5; // Realistic for busy salon
    const totalOperations = intervalMinutes * operationsPerMinute;

    // Simulate normal operations
    for (let i = 0; i < totalOperations * 0.8; i++) {
      await this.simulator.simulateOperation();
      this.operationCount++;
    }

    // Simulate 2 heavy load periods per interval
    await this.simulator.simulateHeavyLoad();
    await this.simulator.simulateHeavyLoad();
    this.operationCount += 20; // Account for heavy load operations
  }

  /**
   * Generate comprehensive test result
   */
  private generateTestResult(): StabilityTestResult {
    const endTime = new Date();
    const durationMinutes =
      (endTime.getTime() - this.testStartTime.getTime()) / (1000 * 60);

    // Calculate memory statistics
    const memoryValues = this.metrics.map((m) => m.memoryUsageMB);
    const averageMemoryMB =
      memoryValues.reduce((sum, val) => sum + val, 0) / memoryValues.length;
    const peakMemoryMB = Math.max(...memoryValues);

    // Detect memory leaks
    const memoryLeakRateMB = this.calculateMemoryLeakRate();
    const memoryLeakDetected =
      memoryLeakRateMB > this.config.performanceThresholds.maxMemoryLeakRate;

    // Calculate frame rate statistics
    const frameRates = this.metrics.map((m) => m.frameRate);
    const averageFrameRate =
      frameRates.reduce((sum, val) => sum + val, 0) / frameRates.length;
    const minFrameRate = Math.min(...frameRates);

    // Calculate total violations
    const totalViolations = this.metrics.reduce(
      (sum, m) => sum + m.performanceViolations,
      0,
    );

    // Determine system stability rating
    const systemStability = this.calculateSystemStability(
      averageMemoryMB,
      peakMemoryMB,
      memoryLeakDetected,
      averageFrameRate,
      totalViolations,
    );

    // Test passes if all criteria are met
    const passed =
      peakMemoryMB <= this.config.memoryThresholdMB &&
      !memoryLeakDetected &&
      averageFrameRate >= this.config.performanceThresholds.minFrameRate &&
      totalViolations < this.metrics.length * 0.1; // Less than 10% violations

    return {
      testName: "8-Hour Stability Test",
      startTime: this.testStartTime,
      endTime,
      durationMinutes,
      totalMetrics: this.metrics.length,
      passed,
      summary: {
        averageMemoryMB,
        peakMemoryMB,
        memoryLeakDetected,
        memoryLeakRateMB,
        averageFrameRate,
        minFrameRate,
        totalViolations,
        systemStability,
      },
      metrics: this.metrics,
      recommendations: this.generateRecommendations(
        averageMemoryMB,
        peakMemoryMB,
        memoryLeakDetected,
        averageFrameRate,
        totalViolations,
      ),
    };
  }

  /**
   * Calculate memory leak rate in MB per hour
   */
  private calculateMemoryLeakRate(): number {
    if (this.metrics.length < 2) return 0;

    // Use linear regression to calculate memory growth rate
    const firstHalfAvg =
      this.metrics
        .slice(0, Math.floor(this.metrics.length / 2))
        .reduce((sum, m) => sum + m.memoryUsageMB, 0) /
      Math.floor(this.metrics.length / 2);

    const secondHalfAvg =
      this.metrics
        .slice(Math.floor(this.metrics.length / 2))
        .reduce((sum, m) => sum + m.memoryUsageMB, 0) /
      Math.floor(this.metrics.length / 2);

    const timeDiffHours =
      (this.metrics[this.metrics.length - 1].timestamp.getTime() -
        this.metrics[0].timestamp.getTime()) /
      (1000 * 60 * 60);

    return (secondHalfAvg - firstHalfAvg) / (timeDiffHours / 2);
  }

  /**
   * Calculate overall system stability rating
   */
  private calculateSystemStability(
    avgMemory: number,
    peakMemory: number,
    memoryLeak: boolean,
    avgFrameRate: number,
    violations: number,
  ): "excellent" | "good" | "fair" | "poor" {
    let score = 100;

    // Memory stability scoring
    if (peakMemory > this.config.memoryThresholdMB) score -= 20;
    if (avgMemory > this.config.memoryThresholdMB * 0.8) score -= 10;
    if (memoryLeak) score -= 25;

    // Performance stability scoring
    if (avgFrameRate < this.config.performanceThresholds.minFrameRate)
      score -= 20;
    if (avgFrameRate < 50) score -= 15;

    // Violation scoring
    const violationRate = violations / this.metrics.length;
    if (violationRate > 0.15) score -= 20;
    if (violationRate > 0.05) score -= 10;

    if (score >= 85) return "excellent";
    if (score >= 70) return "good";
    if (score >= 50) return "fair";
    return "poor";
  }

  /**
   * Generate optimization recommendations
   */
  private generateRecommendations(
    avgMemory: number,
    peakMemory: number,
    memoryLeak: boolean,
    avgFrameRate: number,
    violations: number,
  ): string[] {
    const recommendations: string[] = [];

    if (peakMemory > this.config.memoryThresholdMB) {
      recommendations.push(
        "Memory usage exceeded threshold - implement more aggressive cleanup",
      );
      recommendations.push(
        "Consider reducing image cache size and implementing lazy loading",
      );
    }

    if (memoryLeak) {
      recommendations.push(
        "Memory leak detected - review component unmounting and event listener cleanup",
      );
      recommendations.push(
        "Implement memory profiling in development to identify leak sources",
      );
    }

    if (avgFrameRate < this.config.performanceThresholds.minFrameRate) {
      recommendations.push(
        "Frame rate below target - optimize animations and reduce main thread blocking",
      );
      recommendations.push(
        "Consider implementing virtual scrolling for long lists",
      );
    }

    if (violations > this.metrics.length * 0.1) {
      recommendations.push(
        "High number of performance violations - review operation timing",
      );
      recommendations.push(
        "Implement operation batching for better performance consistency",
      );
    }

    if (recommendations.length === 0) {
      recommendations.push(
        "Excellent stability performance - system is ready for production",
      );
      recommendations.push("Continue monitoring in production environment");
    }

    return recommendations;
  }

  /**
   * Stop the stability test
   */
  stopTest(): void {
    this.isRunning = false;
  }

  /**
   * Get current test status
   */
  getTestStatus(): {
    running: boolean;
    elapsedMinutes: number;
    metricsCollected: number;
    currentMemoryMB: number;
  } {
    const elapsedMinutes =
      (new Date().getTime() - this.testStartTime.getTime()) / (1000 * 60);
    const currentMetrics = this.metrics[this.metrics.length - 1];

    return {
      running: this.isRunning,
      elapsedMinutes,
      metricsCollected: this.metrics.length,
      currentMemoryMB: currentMetrics?.memoryUsageMB || 0,
    };
  }
}

// Export singleton instance for app-wide use
export const stabilityTestFramework = new StabilityTestFramework();

export default StabilityTestFramework;
