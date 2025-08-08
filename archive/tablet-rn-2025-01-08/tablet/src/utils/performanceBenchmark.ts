/**
 * Performance Benchmarking Utilities
 * Comprehensive benchmarking suite for iPad A13/A14 POS systems
 * 
 * Benchmarks:
 * - Transaction processing speed
 * - Memory allocation patterns
 * - UI rendering performance
 * - Cache efficiency
 * - Network operations
 * - Component lifecycle performance
 */

import { performance } from 'perf_hooks'
import { InteractionManager } from 'react-native'
import { memoryCache } from './memoryOptimization'

interface BenchmarkResult {
  name: string
  duration: number
  memoryBefore: number
  memoryAfter: number
  memoryDelta: number
  success: boolean
  iterations: number
  averageDuration: number
  minDuration: number
  maxDuration: number
  standardDeviation: number
  timestamp: Date
  metadata?: Record<string, any>
}

interface BenchmarkSuite {
  suiteName: string
  results: BenchmarkResult[]
  totalDuration: number
  overallSuccess: boolean
  timestamp: Date
  deviceInfo: {
    model: string
    osVersion: string
    availableMemory: number
  }
}

interface BenchmarkOptions {
  iterations?: number
  warmupIterations?: number
  targetDuration?: number // ms - expected duration for pass/fail
  memoryThreshold?: number // MB - memory leak threshold
  includeWarmup?: boolean
  onProgress?: (progress: number, currentIteration: number) => void
  onResult?: (result: BenchmarkResult) => void
}

// Standard POS operation benchmarks with iPad A13/A14 targets
const POS_BENCHMARKS = {
  PAYMENT_PROCESSING: { target: 200, maxMemory: 5 }, // 200ms, 5MB max memory increase
  CLIENT_SEARCH: { target: 150, maxMemory: 2 },
  PRODUCT_LOOKUP: { target: 100, maxMemory: 1 },
  PRICE_CALCULATION: { target: 50, maxMemory: 0.5 },
  DATA_SYNC: { target: 500, maxMemory: 3 },
  SCREEN_NAVIGATION: { target: 100, maxMemory: 2 },
  COMPONENT_RENDER: { target: 16, maxMemory: 1 }, // 60fps target
  CACHE_OPERATIONS: { target: 10, maxMemory: 0.1 },
  NETWORK_REQUEST: { target: 1000, maxMemory: 1 },
  STATE_UPDATE: { target: 50, maxMemory: 0.5 }
} as const

/**
 * Performance Benchmark Runner
 */
class PerformanceBenchmark {
  private results: BenchmarkResult[] = []
  private currentSuite: BenchmarkSuite | null = null

  /**
   * Run a single benchmark
   */
  async runBenchmark<T>(
    name: string,
    operation: () => Promise<T> | T,
    options: BenchmarkOptions = {}
  ): Promise<BenchmarkResult> {
    const {
      iterations = 10,
      warmupIterations = 3,
      targetDuration,
      memoryThreshold,
      includeWarmup = true,
      onProgress,
      onResult
    } = options

    const durations: number[] = []
    let overallSuccess = true

    // Warmup iterations (not counted in results)
    if (includeWarmup) {
      for (let i = 0; i < warmupIterations; i++) {
        try {
          await this.runSingleIteration(operation)
        } catch (error) {
          console.warn(`Warmup iteration ${i + 1} failed:`, error)
        }
      }
    }

    // Force garbage collection before benchmark
    this.forceGarbageCollection()

    const memoryBefore = this.getMemoryUsage()
    let memoryAfter = memoryBefore

    // Main benchmark iterations
    for (let i = 0; i < iterations; i++) {
      try {
        const startTime = performance.now()
        await this.runSingleIteration(operation)
        const duration = performance.now() - startTime

        durations.push(duration)
        
        // Update memory measurement
        memoryAfter = Math.max(memoryAfter, this.getMemoryUsage())

        onProgress?.(((i + 1) / iterations) * 100, i + 1)
      } catch (error) {
        overallSuccess = false
        console.error(`Benchmark iteration ${i + 1} failed:`, error)
        durations.push(-1) // Mark as failed
      }
    }

    // Calculate statistics
    const validDurations = durations.filter(d => d >= 0)
    const averageDuration = validDurations.length > 0 ? 
      validDurations.reduce((sum, d) => sum + d, 0) / validDurations.length : 0
    const minDuration = validDurations.length > 0 ? Math.min(...validDurations) : 0
    const maxDuration = validDurations.length > 0 ? Math.max(...validDurations) : 0
    const standardDeviation = this.calculateStandardDeviation(validDurations, averageDuration)

    const memoryDelta = memoryAfter - memoryBefore

    // Determine success based on thresholds
    const durationSuccess = !targetDuration || averageDuration <= targetDuration
    const memorySuccess = !memoryThreshold || memoryDelta <= memoryThreshold
    const success = overallSuccess && durationSuccess && memorySuccess

    const result: BenchmarkResult = {
      name,
      duration: averageDuration,
      memoryBefore,
      memoryAfter,
      memoryDelta,
      success,
      iterations: validDurations.length,
      averageDuration,
      minDuration,
      maxDuration,
      standardDeviation,
      timestamp: new Date(),
      metadata: {
        targetDuration,
        memoryThreshold,
        durationSuccess,
        memorySuccess,
        allDurations: durations
      }
    }

    this.results.push(result)
    onResult?.(result)

    return result
  }

  /**
   * Run a single iteration of the operation
   */
  private async runSingleIteration<T>(operation: () => Promise<T> | T): Promise<T> {
    return new Promise((resolve, reject) => {
      InteractionManager.runAfterInteractions(async () => {
        try {
          const result = await operation()
          resolve(result)
        } catch (error) {
          reject(error)
        }
      })
    })
  }

  /**
   * Run standard POS benchmark suite
   */
  async runPOSBenchmarkSuite(
    operations: {
      paymentProcessing?: () => Promise<any>
      clientSearch?: () => Promise<any>
      productLookup?: () => Promise<any>
      priceCalculation?: () => Promise<any>
      dataSync?: () => Promise<any>
      screenNavigation?: () => Promise<any>
      componentRender?: () => Promise<any>
      cacheOperations?: () => Promise<any>
      networkRequest?: () => Promise<any>
      stateUpdate?: () => Promise<any>
    },
    onProgress?: (progress: number, currentBenchmark: string) => void
  ): Promise<BenchmarkSuite> {
    const suiteName = `POS Performance Suite - ${new Date().toISOString()}`
    const suiteStartTime = performance.now()
    this.currentSuite = {
      suiteName,
      results: [],
      totalDuration: 0,
      overallSuccess: true,
      timestamp: new Date(),
      deviceInfo: await this.getDeviceInfo()
    }

    const benchmarks = [
      { name: 'Payment Processing', operation: operations.paymentProcessing, config: POS_BENCHMARKS.PAYMENT_PROCESSING },
      { name: 'Client Search', operation: operations.clientSearch, config: POS_BENCHMARKS.CLIENT_SEARCH },
      { name: 'Product Lookup', operation: operations.productLookup, config: POS_BENCHMARKS.PRODUCT_LOOKUP },
      { name: 'Price Calculation', operation: operations.priceCalculation, config: POS_BENCHMARKS.PRICE_CALCULATION },
      { name: 'Data Sync', operation: operations.dataSync, config: POS_BENCHMARKS.DATA_SYNC },
      { name: 'Screen Navigation', operation: operations.screenNavigation, config: POS_BENCHMARKS.SCREEN_NAVIGATION },
      { name: 'Component Render', operation: operations.componentRender, config: POS_BENCHMARKS.COMPONENT_RENDER },
      { name: 'Cache Operations', operation: operations.cacheOperations, config: POS_BENCHMARKS.CACHE_OPERATIONS },
      { name: 'Network Request', operation: operations.networkRequest, config: POS_BENCHMARKS.NETWORK_REQUEST },
      { name: 'State Update', operation: operations.stateUpdate, config: POS_BENCHMARKS.STATE_UPDATE }
    ].filter((benchmark): benchmark is NonNullable<typeof benchmark> & { operation: NonNullable<typeof benchmark['operation']> } => 
      benchmark != null && benchmark.operation != null
    ) // Only run provided operations

    for (let i = 0; i < benchmarks.length; i++) {
      const { name, operation, config } = benchmarks[i]!
      
      onProgress?.(((i) / benchmarks.length) * 100, name)

      if (operation) {
        const result = await this.runBenchmark(name, operation, {
          targetDuration: config.target,
          memoryThreshold: config.maxMemory,
          iterations: 20,
          warmupIterations: 5,
          onProgress: (progress) => {
            const overallProgress = ((i + progress / 100) / benchmarks.length) * 100
            onProgress?.(overallProgress, name)
          }
        })

        this.currentSuite.results.push(result)
        
        if (!result.success) {
          this.currentSuite.overallSuccess = false
        }
      }
    }

    this.currentSuite.totalDuration = performance.now() - suiteStartTime
    onProgress?.(100, 'Complete')

    return this.currentSuite
  }

  /**
   * Run memory stress test
   */
  async runMemoryStressTest(
    targetMemoryMB: number = 150,
    duration: number = 60000, // 1 minute
    onProgress?: (progress: number, currentMemory: number) => void
  ): Promise<BenchmarkResult> {
    const startTime = performance.now()
    const memoryBefore = this.getMemoryUsage()
    let maxMemory = memoryBefore
    let success = true

    const interval = setInterval(() => {
      const currentMemory = this.getMemoryUsage()
      maxMemory = Math.max(maxMemory, currentMemory)
      
      const elapsed = performance.now() - startTime
      const progress = (elapsed / duration) * 100
      
      onProgress?.(Math.min(progress, 100), currentMemory)

      // Check if memory exceeded threshold
      if (currentMemory > targetMemoryMB) {
        success = false
      }
    }, 1000)

    // Create memory pressure
    const memoryPressureData: any[] = []
    const pressureInterval = setInterval(() => {
      // Allocate memory to simulate real usage
      const data = new Array(1000).fill(0).map(() => ({
        id: Math.random(),
        data: new Array(100).fill(Math.random()),
        timestamp: Date.now()
      }))
      memoryPressureData.push(...data)

      // Cleanup old data to prevent indefinite growth
      if (memoryPressureData.length > 10000) {
        memoryPressureData.splice(0, 5000)
      }
    }, 100)

    // Wait for test duration
    await new Promise(resolve => setTimeout(resolve, duration))

    clearInterval(interval)
    clearInterval(pressureInterval)

    const totalDuration = performance.now() - startTime
    const memoryAfter = this.getMemoryUsage()

    return {
      name: 'Memory Stress Test',
      duration: totalDuration,
      memoryBefore,
      memoryAfter,
      memoryDelta: memoryAfter - memoryBefore,
      success: success && memoryAfter <= targetMemoryMB,
      iterations: 1,
      averageDuration: totalDuration,
      minDuration: totalDuration,
      maxDuration: totalDuration,
      standardDeviation: 0,
      timestamp: new Date(),
      metadata: {
        targetMemoryMB,
        maxMemoryReached: maxMemory,
        memoryThresholdExceeded: !success
      }
    }
  }

  /**
   * Run cache performance benchmark
   */
  async runCacheBenchmark(
    itemCount: number = 1000,
    accessPattern: 'sequential' | 'random' | 'lru' = 'random'
  ): Promise<BenchmarkResult> {
    const startTime = performance.now()
    const memoryBefore = this.getMemoryUsage()

    // Populate cache
    const items = Array.from({ length: itemCount }, (_, i) => ({
      key: `item_${i}`,
      data: {
        id: i,
        name: `Item ${i}`,
        data: new Array(100).fill(Math.random()),
        timestamp: Date.now()
      }
    }))

    // Populate cache
    for (const item of items) {
      memoryCache.set(item.key, item.data, 'medium')
    }

    // Access pattern test
    const accessCount = itemCount * 2
    let hits = 0
    let misses = 0

    for (let i = 0; i < accessCount; i++) {
      let key: string

      switch (accessPattern) {
        case 'sequential':
          key = `item_${i % itemCount}`
          break
        case 'lru':
          // Access items in LRU pattern (older items less likely)
          key = `item_${Math.floor(itemCount * Math.pow(Math.random(), 2))}`
          break
        case 'random':
        default:
          key = `item_${Math.floor(Math.random() * itemCount)}`
          break
      }

      const result = memoryCache.get(key)
      if (result) {
        hits++
      } else {
        misses++
      }
    }

    const totalDuration = performance.now() - startTime
    const memoryAfter = this.getMemoryUsage()
    const hitRate = hits / (hits + misses)

    // Clear cache
    memoryCache.clear()

    return {
      name: `Cache Benchmark (${accessPattern})`,
      duration: totalDuration,
      memoryBefore,
      memoryAfter,
      memoryDelta: memoryAfter - memoryBefore,
      success: hitRate > 0.8 && totalDuration < itemCount, // 80% hit rate, <1ms per item
      iterations: accessCount,
      averageDuration: totalDuration / accessCount,
      minDuration: 0,
      maxDuration: 0,
      standardDeviation: 0,
      timestamp: new Date(),
      metadata: {
        itemCount,
        accessPattern,
        hits,
        misses,
        hitRate,
        averageAccessTime: totalDuration / accessCount
      }
    }
  }

  /**
   * Calculate standard deviation
   */
  private calculateStandardDeviation(values: number[], mean: number): number {
    if (values.length <= 1) return 0

    const squaredDifferences = values.map(value => Math.pow(value - mean, 2))
    const avgSquaredDiff = squaredDifferences.reduce((sum, diff) => sum + diff, 0) / values.length
    return Math.sqrt(avgSquaredDiff)
  }

  /**
   * Force garbage collection
   */
  private forceGarbageCollection(): void {
    if (__DEV__ && global.gc) {
      global.gc()
    }
  }

  /**
   * Get current memory usage
   */
  private getMemoryUsage(): number {
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory
      return memoryInfo.usedJSHeapSize / (1024 * 1024) // MB
    }
    return 0
  }

  /**
   * Get device information
   */
  private async getDeviceInfo(): Promise<any> {
    return {
      model: 'iPad',
      osVersion: '17.0',
      availableMemory: this.getMemoryUsage()
    }
  }

  /**
   * Get all benchmark results
   */
  getResults(): BenchmarkResult[] {
    return [...this.results]
  }

  /**
   * Get current suite
   */
  getCurrentSuite(): BenchmarkSuite | null {
    return this.currentSuite
  }

  /**
   * Generate benchmark report
   */
  generateReport(): string {
    if (!this.currentSuite) return 'No benchmark suite available'

    const { suiteName, results, totalDuration, overallSuccess, timestamp, deviceInfo } = this.currentSuite

    let report = `# ${suiteName}\n`
    report += `**Date:** ${timestamp.toISOString()}\n`
    report += `**Device:** ${deviceInfo.model} (${deviceInfo.osVersion})\n`
    report += `**Total Duration:** ${totalDuration.toFixed(2)}ms\n`
    report += `**Overall Success:** ${overallSuccess ? '✅ PASS' : '❌ FAIL'}\n\n`

    report += `## Results Summary\n\n`
    report += `| Benchmark | Duration (ms) | Target (ms) | Memory (MB) | Status |\n`
    report += `|-----------|---------------|-------------|-------------|--------|\n`

    for (const result of results) {
      const target = result.metadata?.['targetDuration'] || 'N/A'
      const status = result.success ? '✅ PASS' : '❌ FAIL'
      report += `| ${result.name} | ${result.averageDuration.toFixed(2)} | ${target} | ${result.memoryDelta.toFixed(2)} | ${status} |\n`
    }

    report += `\n## Detailed Results\n\n`
    
    for (const result of results) {
      report += `### ${result.name}\n`
      report += `- **Average Duration:** ${result.averageDuration.toFixed(2)}ms\n`
      report += `- **Min/Max:** ${result.minDuration.toFixed(2)}ms / ${result.maxDuration.toFixed(2)}ms\n`
      report += `- **Standard Deviation:** ${result.standardDeviation.toFixed(2)}ms\n`
      report += `- **Memory Delta:** ${result.memoryDelta.toFixed(2)}MB\n`
      report += `- **Iterations:** ${result.iterations}\n`
      report += `- **Success:** ${result.success ? '✅' : '❌'}\n\n`
    }

    return report
  }

  /**
   * Clear all results
   */
  clear(): void {
    this.results = []
    this.currentSuite = null
  }
}

/**
 * Global benchmark instance
 */
export const performanceBenchmark = new PerformanceBenchmark()

/**
 * Benchmark utilities
 */
export const BenchmarkUtils = {
  /**
   * Quick POS operation benchmark
   */
  async benchmarkPOSOperation<T>(
    _name: string,
    operation: () => Promise<T> | T,
    expectedDuration: number = 300
  ): Promise<{ success: boolean; duration: number; result: T }> {
    const startTime = performance.now()
    
    try {
      const result = await operation()
      const duration = performance.now() - startTime
      const success = duration <= expectedDuration

      return { success, duration, result }
    } catch (error) {
      const duration = performance.now() - startTime
      throw { success: false, duration, error }
    }
  },

  /**
   * Memory leak detection
   */
  async detectMemoryLeak(
    operation: () => Promise<void> | void,
    iterations: number = 100,
    maxMemoryIncrease: number = 5 // MB
  ): Promise<{ hasLeak: boolean; memoryIncrease: number }> {
    const initialMemory = performanceBenchmark['getMemoryUsage']()
    
    for (let i = 0; i < iterations; i++) {
      await operation()
      
      // Force GC periodically
      if (i % 10 === 0) {
        performanceBenchmark['forceGarbageCollection']()
      }
    }

    // Final GC
    performanceBenchmark['forceGarbageCollection']()
    await new Promise(resolve => setTimeout(resolve, 100))

    const finalMemory = performanceBenchmark['getMemoryUsage']()
    const memoryIncrease = finalMemory - initialMemory
    const hasLeak = memoryIncrease > maxMemoryIncrease

    return { hasLeak, memoryIncrease }
  }
}

export type { BenchmarkResult, BenchmarkSuite, BenchmarkOptions }
export { POS_BENCHMARKS }