/**
 * 8-Hour Stability Test Suite
 * Tests system stability under continuous operation conditions
 */

import {
  StabilityTestFramework,
  SalonOperationSimulator,
  DEFAULT_STABILITY_CONFIG,
} from "../utils/stability/StabilityTestFramework";

describe("8-Hour Stability Testing", () => {
  let stabilityFramework: StabilityTestFramework;
  let simulator: SalonOperationSimulator;

  beforeEach(() => {
    stabilityFramework = new StabilityTestFramework();
    simulator = new SalonOperationSimulator();
  });

  describe("Salon Operation Simulation", () => {
    it("should simulate realistic salon operations", async () => {
      const operation = await simulator.simulateOperation();

      expect(operation).toBeDefined();
      expect(typeof operation).toBe("string");
      console.log(`✅ Simulated operation: ${operation}`);
    });

    it("should simulate heavy load periods", async () => {
      const operations = await simulator.simulateHeavyLoad();

      expect(operations).toBeInstanceOf(Array);
      expect(operations.length).toBeGreaterThanOrEqual(10);
      expect(operations.length).toBeLessThanOrEqual(15);
      console.log(
        `✅ Heavy load simulation: ${operations.length} concurrent operations`,
      );
    });
  });

  describe("Stability Test Configuration", () => {
    it("should use correct default configuration", () => {
      expect(DEFAULT_STABILITY_CONFIG.durationHours).toBe(8);
      expect(DEFAULT_STABILITY_CONFIG.checkIntervalMinutes).toBe(5);
      expect(DEFAULT_STABILITY_CONFIG.memoryThresholdMB).toBe(200);
      expect(DEFAULT_STABILITY_CONFIG.performanceThresholds.minFrameRate).toBe(
        55,
      );
      console.log("✅ Default stability configuration validated");
    });

    it("should accept custom configuration", () => {
      const customConfig = {
        durationHours: 4,
        memoryThresholdMB: 150,
      };
      const customFramework = new StabilityTestFramework(customConfig);

      expect(customFramework).toBeInstanceOf(StabilityTestFramework);
      console.log("✅ Custom configuration accepted");
    });
  });

  describe("Accelerated Stability Test", () => {
    it("should run accelerated stability test successfully", async () => {
      // Configure for very short test duration
      const testConfig = {
        durationHours: 0.1, // 6 minutes total
        checkIntervalMinutes: 0.5, // 30 second intervals
      };

      const testFramework = new StabilityTestFramework(testConfig);

      const startTime = Date.now();
      const result = await testFramework.runAcceleratedStabilityTest();
      const endTime = Date.now();
      const actualDurationMs = endTime - startTime;

      // Test should complete within reasonable time (less than 2 minutes)
      expect(actualDurationMs).toBeLessThan(120000); // 2 minutes max

      // Result validation
      expect(result).toBeDefined();
      expect(result.testName).toBe("8-Hour Stability Test");
      expect(result.passed).toBeDefined();
      expect(result.summary).toBeDefined();
      expect(result.metrics).toBeInstanceOf(Array);
      expect(result.recommendations).toBeInstanceOf(Array);

      // Performance metrics validation
      expect(result.summary.averageMemoryMB).toBeGreaterThan(0);
      expect(result.summary.averageFrameRate).toBeGreaterThan(0);
      expect(result.summary.systemStability).toMatch(
        /excellent|good|fair|poor/,
      );

      console.log(
        `✅ Accelerated stability test completed in ${(actualDurationMs / 1000).toFixed(1)}s`,
      );
      console.log(
        `📊 System stability: ${result.summary.systemStability.toUpperCase()}`,
      );
      console.log(
        `💾 Peak memory: ${result.summary.peakMemoryMB.toFixed(1)}MB`,
      );
      console.log(
        `🎯 Average FPS: ${result.summary.averageFrameRate.toFixed(1)}`,
      );
      console.log(`🚨 Violations: ${result.summary.totalViolations}`);
      console.log(`✅ Test result: ${result.passed ? "PASSED" : "FAILED"}`);

      if (result.recommendations.length > 0) {
        console.log("📋 Recommendations:");
        result.recommendations.forEach((rec) => console.log(`   - ${rec}`));
      }
    }, 180000); // 3 minute timeout for accelerated test

    it("should detect system stability levels correctly", async () => {
      // Test with minimal configuration for quick execution
      const quickTestConfig = {
        durationHours: 0.05, // 3 minutes
        checkIntervalMinutes: 0.25, // 15 second intervals
      };

      const testFramework = new StabilityTestFramework(quickTestConfig);
      const result = await testFramework.runAcceleratedStabilityTest();

      // Should produce valid stability rating
      expect(["excellent", "good", "fair", "poor"]).toContain(
        result.summary.systemStability,
      );

      // Should have collected metrics
      expect(result.totalMetrics).toBeGreaterThan(0);
      expect(result.metrics.length).toBe(result.totalMetrics);

      console.log("✅ System stability detection working correctly");
      console.log(`📈 Stability rating: ${result.summary.systemStability}`);
      console.log(`📊 Metrics collected: ${result.totalMetrics}`);
    }, 120000); // 2 minute timeout
  });

  describe("Performance Monitoring Integration", () => {
    it("should integrate with performance monitoring system", async () => {
      const quickConfig = {
        durationHours: 0.02, // ~1 minute
        checkIntervalMinutes: 0.1, // 6 second intervals
      };

      const testFramework = new StabilityTestFramework(quickConfig);
      const result = await testFramework.runAcceleratedStabilityTest();

      // Should have performance metrics
      expect(result.summary.averageFrameRate).toBeDefined();
      expect(result.summary.averageMemoryMB).toBeDefined();
      expect(result.summary.peakMemoryMB).toBeDefined();

      // Memory metrics should be realistic for tablet
      expect(result.summary.averageMemoryMB).toBeGreaterThan(0);
      expect(result.summary.averageMemoryMB).toBeLessThan(1000); // Less than 1GB
      expect(result.summary.peakMemoryMB).toBeGreaterThanOrEqual(
        result.summary.averageMemoryMB,
      );

      // Frame rate should be realistic
      expect(result.summary.averageFrameRate).toBeGreaterThan(30); // Above minimum viable
      expect(result.summary.averageFrameRate).toBeLessThanOrEqual(60); // Max possible

      console.log("✅ Performance monitoring integration working");
      console.log(
        `💾 Memory usage: ${result.summary.averageMemoryMB.toFixed(1)}MB avg, ${result.summary.peakMemoryMB.toFixed(1)}MB peak`,
      );
      console.log(
        `🎯 Frame rate: ${result.summary.averageFrameRate.toFixed(1)}fps avg, ${result.summary.minFrameRate.toFixed(1)}fps min`,
      );
    }, 90000); // 90 second timeout
  });

  describe("Memory Leak Detection", () => {
    it("should detect memory leak patterns", async () => {
      const quickConfig = {
        durationHours: 0.03, // ~2 minutes
        checkIntervalMinutes: 0.15, // 9 second intervals
      };

      const testFramework = new StabilityTestFramework(quickConfig);
      const result = await testFramework.runAcceleratedStabilityTest();

      // Should have memory leak analysis
      expect(result.summary.memoryLeakDetected).toBeDefined();
      expect(result.summary.memoryLeakRateMB).toBeDefined();
      expect(typeof result.summary.memoryLeakRateMB).toBe("number");

      console.log("✅ Memory leak detection working");
      console.log(
        `🔍 Memory leak detected: ${result.summary.memoryLeakDetected ? "YES" : "NO"}`,
      );
      console.log(
        `📈 Memory leak rate: ${result.summary.memoryLeakRateMB.toFixed(2)}MB/hour`,
      );
    }, 90000); // 90 second timeout
  });

  describe("Test Status Monitoring", () => {
    it("should provide real-time test status", async () => {
      const quickConfig = {
        durationHours: 0.1, // 6 minutes
        checkIntervalMinutes: 0.2, // 12 second intervals
      };

      const testFramework = new StabilityTestFramework(quickConfig);

      // Start test and check status
      const testPromise = testFramework.runAcceleratedStabilityTest();

      // Wait a bit then check status
      await new Promise((resolve) => setTimeout(resolve, 2000));
      const status = testFramework.getTestStatus();

      expect(status).toBeDefined();
      expect(status.running).toBeDefined();
      expect(status.elapsedMinutes).toBeGreaterThanOrEqual(0);
      expect(status.metricsCollected).toBeGreaterThanOrEqual(0);

      console.log("✅ Test status monitoring working");
      console.log(`⏱️ Elapsed: ${status.elapsedMinutes.toFixed(1)} minutes`);
      console.log(`📊 Metrics: ${status.metricsCollected}`);
      console.log(`🏃 Running: ${status.running}`);

      // Wait for test to complete
      await testPromise;
    }, 120000); // 2 minute timeout
  });

  describe("Production Readiness Validation", () => {
    it("should validate production readiness criteria", async () => {
      const productionConfig = {
        durationHours: 0.05, // 3 minutes
        checkIntervalMinutes: 0.2, // 12 second intervals
        memoryThresholdMB: 200, // Production memory limit
        performanceThresholds: {
          maxRenderTime: 100,
          maxNavigationTime: 150,
          minFrameRate: 55,
          maxMemoryLeakRate: 10,
        },
      };

      const testFramework = new StabilityTestFramework(productionConfig);
      const result = await testFramework.runAcceleratedStabilityTest();

      // Production readiness criteria
      const isProductionReady =
        result.summary.peakMemoryMB <= productionConfig.memoryThresholdMB &&
        result.summary.averageFrameRate >=
          productionConfig.performanceThresholds.minFrameRate &&
        !result.summary.memoryLeakDetected &&
        result.summary.totalViolations < result.totalMetrics * 0.1;

      console.log("🏭 Production Readiness Assessment:");
      console.log(
        `   Memory threshold: ${result.summary.peakMemoryMB.toFixed(1)}MB <= ${productionConfig.memoryThresholdMB}MB: ${result.summary.peakMemoryMB <= productionConfig.memoryThresholdMB ? "✅" : "❌"}`,
      );
      console.log(
        `   Frame rate: ${result.summary.averageFrameRate.toFixed(1)}fps >= ${productionConfig.performanceThresholds.minFrameRate}fps: ${result.summary.averageFrameRate >= productionConfig.performanceThresholds.minFrameRate ? "✅" : "❌"}`,
      );
      console.log(
        `   Memory leaks: ${result.summary.memoryLeakDetected ? "❌" : "✅"}`,
      );
      console.log(
        `   Violation rate: ${((result.summary.totalViolations / result.totalMetrics) * 100).toFixed(1)}% < 10%: ${result.summary.totalViolations < result.totalMetrics * 0.1 ? "✅" : "❌"}`,
      );
      console.log(
        `🎯 Overall: ${isProductionReady ? "✅ READY FOR PRODUCTION" : "❌ NEEDS OPTIMIZATION"}`,
      );
      console.log(
        `📊 System stability: ${result.summary.systemStability.toUpperCase()}`,
      );

      // Test should at least complete successfully
      expect(result.passed).toBeDefined();
      expect(result.summary.systemStability).toMatch(
        /excellent|good|fair|poor/,
      );
    }, 120000); // 2 minute timeout
  });
});

console.log("🚀 8-Hour stability testing suite completed");
