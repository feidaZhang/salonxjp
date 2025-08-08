/**
 * POS Performance Optimization Hook
 * Specialized for iPad 9th/10th generation (A13/A14 chips) with 8+ hour salon sessions
 * 
 * Performance Targets:
 * - All POS operations: <300ms
 * - Memory usage: <180MB for 8+ hour sessions
 * - 60fps during transactions
 * - Remote monitoring with zero user visibility
 */

import { useCallback, useEffect, useRef, useState } from 'react'
import { AppState, DeviceEventEmitter } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { memoryCache, MemoryOptimizer } from '../utils/memoryOptimization'
import { TelemetryUtils } from '../utils/remoteTelemetry'
import { performanceBenchmark, BenchmarkUtils } from '../utils/performanceBenchmark'
import { posCacheManager } from '../utils/posCacheManager'
import { usePerformanceGuard, useSafeTimer } from '../utils/performanceGuards'

interface POSPerformanceMetrics {
  transactionTime: number
  memoryUsage: number
  frameRate: number
  cacheHitRate: number
  networkLatency: number
  renderTime: number
  sessionUptime: number
  lastUpdate: Date
  deviceInfo: {
    model: string
    osVersion: string
    availableMemory: number
  }
}

interface POSOperationMetrics {
  operationType: 'payment' | 'product_search' | 'client_lookup' | 'calculation' | 'sync'
  duration: number
  memoryDelta: number
  success: boolean
  timestamp: Date
  details?: Record<string, any>
}

interface PerformanceAlert {
  type: 'memory' | 'transaction' | 'frame_rate' | 'cache' | 'network'
  severity: 'warning' | 'critical'
  message: string
  timestamp: Date
  metrics: Partial<POSPerformanceMetrics>
}

interface POSPerformanceOptions {
  enableRemoteMonitoring?: boolean
  memoryThreshold?: number // MB - iPad A13/A14 constraint
  transactionThreshold?: number // ms - POS operation limit
  alertsEndpoint?: string
  salonId?: string
  staffId?: string
  onAlert?: (alert: PerformanceAlert) => void
}

// iPad A13/A14 optimized thresholds for 8+ hour sessions
const IPAD_POS_THRESHOLDS = {
  maxMemoryUsage: 180, // MB - Conservative for 8+ hour sessions
  maxTransactionTime: 300, // ms - All POS operations
  minFrameRate: 55, // fps - Smooth 60fps target
  maxNetworkLatency: 1000, // ms - Network timeout
  minCacheHitRate: 0.8, // 80% cache efficiency
  memoryGrowthRate: 2, // MB/hour - Memory leak detection
} as const

/**
 * POS Performance Monitoring Hook
 * Optimized for salon workflows with long-running sessions
 */
export const usePOSPerformance = (options: POSPerformanceOptions = {}) => {
  const {
    enableRemoteMonitoring = true,
    memoryThreshold = IPAD_POS_THRESHOLDS.maxMemoryUsage,
    transactionThreshold = IPAD_POS_THRESHOLDS.maxTransactionTime,
    alertsEndpoint,
    salonId,
    staffId,
    onAlert
  } = options

  const [metrics, _setMetrics] = useState<POSPerformanceMetrics>({
    transactionTime: 0,
    memoryUsage: 0,
    frameRate: 60,
    cacheHitRate: 1.0,
    networkLatency: 0,
    renderTime: 0,
    sessionUptime: 0,
    lastUpdate: new Date(),
    deviceInfo: {
      model: 'iPad',
      osVersion: '17.0',
      availableMemory: 0
    }
  })

  const [alerts, _setAlerts] = useState<PerformanceAlert[]>([])
  const sessionStartRef = useRef<Date>(new Date())
  const frameCountRef = useRef(0)
  const lastFrameTimeRef = useRef(performance.now())
  const operationHistoryRef = useRef<POSOperationMetrics[]>([])
  const memoryCheckpointsRef = useRef<{ time: Date; usage: number }[]>([])
  const cacheStatsRef = useRef({ hits: 0, misses: 0 })

  // Performance guard integration
  const { trackResource } = usePerformanceGuard('POSPerformance')
  const { setInterval: safeSetInterval, clearInterval: safeClearInterval } = useSafeTimer()

  // Initialize session monitoring
  useEffect(() => {
    sessionStartRef.current = new Date()
    
    // Load cached performance data
    loadPerformanceHistory()
    
    // Setup monitoring intervals with performance guards
    const intervals = setupMonitoringIntervals()
    
    // Setup app state monitoring
    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange)
    
    // Register with performance guards
    const untrackResources = intervals.map((interval, index) => 
      trackResource(`monitoring_interval_${index}`, () => safeClearInterval(interval))
    )
    
    return () => {
      intervals.forEach(safeClearInterval)
      appStateSubscription?.remove()
      untrackResources.forEach(cleanup => cleanup())
      savePerformanceHistory()
    }
  }, [])

  /**
   * Load performance history from storage
   */
  const loadPerformanceHistory = async () => {
    try {
      const stored = await AsyncStorage.getItem('pos_performance_history')
      if (stored) {
        const history = JSON.parse(stored)
        operationHistoryRef.current = history.operations || []
        memoryCheckpointsRef.current = history.checkpoints || []
        cacheStatsRef.current = history.cache || { hits: 0, misses: 0 }
      }
    } catch (error) {
      console.warn('Failed to load performance history:', error)
    }
  }

  /**
   * Save performance history to storage
   */
  const savePerformanceHistory = async () => {
    try {
      const history = {
        operations: operationHistoryRef.current.slice(-1000), // Keep last 1000 operations
        checkpoints: memoryCheckpointsRef.current.slice(-100), // Keep last 100 checkpoints
        cache: cacheStatsRef.current,
        sessionEnd: new Date()
      }
      await AsyncStorage.setItem('pos_performance_history', JSON.stringify(history))
    } catch (error) {
      console.warn('Failed to save performance history:', error)
    }
  }

  /**
   * Setup monitoring intervals with performance guards
   */
  const setupMonitoringIntervals = () => {
    const intervals: NodeJS.Timeout[] = []

    // Memory monitoring - every 30 seconds
    intervals.push(safeSetInterval(monitorMemoryUsage, 30000))

    // Frame rate monitoring - continuous with cleanup tracking
    const frameMonitor = startFrameRateMonitoring()
    
    // Network latency check - every 2 minutes
    intervals.push(safeSetInterval(checkNetworkLatency, 120000))

    // Session uptime update - every minute
    intervals.push(safeSetInterval(updateSessionMetrics, 60000))

    // Memory leak detection - every 5 minutes
    intervals.push(safeSetInterval(detectMemoryLeaks, 300000))

    // Cache management - every 3 minutes
    intervals.push(safeSetInterval(manageCachePerformance, 180000))

    // Remote telemetry - every 10 minutes
    if (enableRemoteMonitoring) {
      intervals.push(safeSetInterval(sendTelemetry, 600000))
    }

    // Performance benchmarking - every 30 minutes (background)
    intervals.push(safeSetInterval(runBackgroundBenchmarks, 1800000))

    return [...intervals, frameMonitor]
  }

  /**
   * Monitor memory usage with iPad-specific optimizations
   */
  const monitorMemoryUsage = useCallback(() => {
    const memoryUsage = MemoryOptimizer.getMemoryUsage()
    if (!memoryUsage) return

    const usedMB = memoryUsage.used
    const totalMB = memoryUsage.total
    
    // Record checkpoint
    memoryCheckpointsRef.current.push({
      time: new Date(),
      usage: usedMB
    })

    // Keep only last 100 checkpoints
    if (memoryCheckpointsRef.current.length > 100) {
      memoryCheckpointsRef.current = memoryCheckpointsRef.current.slice(-100)
    }

    setMetrics(prev => ({
      ...prev,
      memoryUsage: usedMB,
      deviceInfo: {
        ...prev.deviceInfo,
        availableMemory: totalMB
      }
    }))

    // Alert on memory threshold
    if (usedMB > memoryThreshold) {
      createAlert({
        type: 'memory',
        severity: usedMB > memoryThreshold * 1.2 ? 'critical' : 'warning',
        message: `Memory usage: ${usedMB.toFixed(1)}MB exceeds threshold ${memoryThreshold}MB`,
        timestamp: new Date(),
        metrics: { memoryUsage: usedMB }
      })

      // Trigger memory optimization
      triggerMemoryOptimization()
    }

    // Send telemetry for remote monitoring
    if (enableRemoteMonitoring && salonId && staffId) {
      TelemetryUtils.trackSystemHealth(usedMB, metrics.frameRate, metrics.networkLatency, salonId, staffId)
    }
  }, [memoryThreshold, enableRemoteMonitoring, salonId, staffId, metrics.frameRate, metrics.networkLatency])

  /**
   * Start frame rate monitoring optimized for 60fps
   */
  const startFrameRateMonitoring = useCallback(() => {
    let animationFrameId: number

    const measureFrameRate = () => {
      const currentTime = performance.now()
      const timeDiff = currentTime - lastFrameTimeRef.current
      
      if (timeDiff >= 1000) { // Update every second
        const fps = Math.round((frameCountRef.current * 1000) / timeDiff)
        
        setMetrics(prev => ({
          ...prev,
          frameRate: fps,
          lastUpdate: new Date()
        }))

        // Alert on low frame rate
        if (fps < IPAD_POS_THRESHOLDS.minFrameRate) {
          createAlert({
            type: 'frame_rate',
            severity: fps < 45 ? 'critical' : 'warning',
            message: `Frame rate dropped to ${fps}fps (target: 60fps)`,
            timestamp: new Date(),
            metrics: { frameRate: fps }
          })
        }

        frameCountRef.current = 0
        lastFrameTimeRef.current = currentTime
      }

      frameCountRef.current++
      animationFrameId = requestAnimationFrame(measureFrameRate)
    }

    animationFrameId = requestAnimationFrame(measureFrameRate)

    return () => {
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId)
      }
    }
  }, [])

  /**
   * Check network latency for real-time features
   */
  const checkNetworkLatency = useCallback(async () => {
    const startTime = performance.now()
    
    try {
      // Ping a lightweight endpoint
      await fetch('https://api.supabase.co/ping', { 
        method: 'HEAD',
        cache: 'no-cache'
      })
      
      const latency = performance.now() - startTime
      
      setMetrics(prev => ({
        ...prev,
        networkLatency: latency
      }))

      if (latency > IPAD_POS_THRESHOLDS.maxNetworkLatency) {
        createAlert({
          type: 'network',
          severity: latency > IPAD_POS_THRESHOLDS.maxNetworkLatency * 1.5 ? 'critical' : 'warning',
          message: `Network latency: ${latency.toFixed(0)}ms is high`,
          timestamp: new Date(),
          metrics: { networkLatency: latency }
        })
      }
    } catch (error) {
      createAlert({
        type: 'network',
        severity: 'critical',
        message: 'Network connectivity lost',
        timestamp: new Date(),
        metrics: { networkLatency: -1 }
      })
    }
  }, [])

  /**
   * Update session metrics
   */
  const updateSessionMetrics = useCallback(() => {
    const uptime = Date.now() - sessionStartRef.current.getTime()
    
    setMetrics(prev => ({
      ...prev,
      sessionUptime: uptime / 1000, // Convert to seconds
      lastUpdate: new Date()
    }))
  }, [])

  /**
   * Detect memory leaks by analyzing growth patterns
   */
  const detectMemoryLeaks = useCallback(() => {
    if (memoryCheckpointsRef.current.length < 5) return

    const recent = memoryCheckpointsRef.current.slice(-5)
    const growthRate = (recent[4].usage - recent[0].usage) / 
                      ((recent[4].time.getTime() - recent[0].time.getTime()) / (1000 * 60 * 60)) // MB per hour

    if (growthRate > IPAD_POS_THRESHOLDS.memoryGrowthRate) {
      createAlert({
        type: 'memory',
        severity: 'warning',
        message: `Memory growth rate: ${growthRate.toFixed(1)}MB/hour indicates potential leak`,
        timestamp: new Date(),
        metrics: { memoryUsage: recent[4].usage }
      })
    }
  }, [])

  /**
   * Measure POS operation performance
   */
  const measurePOSOperation = useCallback(<T,>(
    operation: () => Promise<T>,
    operationType: POSOperationMetrics['operationType'],
    details?: Record<string, any>
  ): Promise<T> => {
    return (async () => {
      const startTime = performance.now()
      const startMemory = metrics.memoryUsage

      try {
        const result = await operation()
        const duration = performance.now() - startTime
        const memoryDelta = metrics.memoryUsage - startMemory

        // Record operation
        const operationMetric: POSOperationMetrics = {
          operationType,
          duration,
          memoryDelta,
          success: true,
          timestamp: new Date(),
          details
        }

        operationHistoryRef.current.push(operationMetric)
        
        // Keep only last 500 operations
        if (operationHistoryRef.current.length > 500) {
          operationHistoryRef.current = operationHistoryRef.current.slice(-500)
        }

        // Update metrics
        setMetrics(prev => ({
          ...prev,
          transactionTime: duration,
          renderTime: duration
        }))

        // Alert on slow operations
        if (duration > transactionThreshold) {
          createAlert({
            type: 'transaction',
            severity: duration > transactionThreshold * 1.5 ? 'critical' : 'warning',
            message: `${operationType} took ${duration.toFixed(0)}ms (limit: ${transactionThreshold}ms)`,
            timestamp: new Date(),
            metrics: { transactionTime: duration }
          })
        }

        return result
      } catch (error) {
        const duration = performance.now() - startTime
        
        // Record failed operation
        operationHistoryRef.current.push({
          operationType,
          duration,
          memoryDelta: 0,
          success: false,
          timestamp: new Date(),
          details: { error: error?.toString(), ...details }
        })

        throw error
      }
    })()
  }, [metrics.memoryUsage, transactionThreshold])

  /**
   * Track cache performance
   */
  const trackCacheHit = useCallback((hit: boolean) => {
    if (hit) {
      cacheStatsRef.current.hits++
    } else {
      cacheStatsRef.current.misses++
    }

    const total = cacheStatsRef.current.hits + cacheStatsRef.current.misses
    const hitRate = total > 0 ? cacheStatsRef.current.hits / total : 1.0

    setMetrics(prev => ({
      ...prev,
      cacheHitRate: hitRate
    }))

    if (hitRate < IPAD_POS_THRESHOLDS.minCacheHitRate && total > 50) {
      createAlert({
        type: 'cache',
        severity: 'warning',
        message: `Cache hit rate: ${(hitRate * 100).toFixed(1)}% is below target ${(IPAD_POS_THRESHOLDS.minCacheHitRate * 100)}%`,
        timestamp: new Date(),
        metrics: { cacheHitRate: hitRate }
      })
    }
  }, [])

  /**
   * Create performance alert
   */
  const createAlert = useCallback((alert: PerformanceAlert) => {
    setAlerts(prev => [...prev.slice(-9), alert]) // Keep last 10 alerts
    
    // Trigger callback
    onAlert?.(alert)

    // Emit event for remote monitoring
    if (enableRemoteMonitoring) {
      DeviceEventEmitter.emit('posPerformanceAlert', {
        ...alert,
        salonId,
        staffId,
        sessionUptime: metrics.sessionUptime
      })
    }
  }, [enableRemoteMonitoring, onAlert, salonId, staffId, metrics.sessionUptime])

  /**
   * Send telemetry data
   */
  const sendTelemetry = useCallback(async () => {
    if (!enableRemoteMonitoring || !alertsEndpoint) return

    try {
      const telemetryData = {
        salonId,
        staffId,
        metrics,
        alerts: alerts.slice(-5), // Last 5 alerts
        operationSummary: getOperationSummary(),
        timestamp: new Date(),
        deviceInfo: {
          ...metrics.deviceInfo,
          sessionUptime: metrics.sessionUptime
        }
      }

      // Send non-blocking telemetry
      fetch(alertsEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(telemetryData)
      }).catch(error => {
        console.warn('Telemetry failed:', error)
      })
    } catch (error) {
      console.warn('Telemetry error:', error)
    }
  }, [enableRemoteMonitoring, alertsEndpoint, salonId, staffId, metrics, alerts])

  /**
   * Get operation performance summary
   */
  const getOperationSummary = useCallback(() => {
    const recent = operationHistoryRef.current.slice(-100)
    
    const summary = recent.reduce((acc, op) => {
      if (!acc[op.operationType]) {
        acc[op.operationType] = {
          count: 0,
          totalDuration: 0,
          avgDuration: 0,
          successRate: 0,
          successCount: 0
        }
      }
      
      acc[op.operationType].count++
      acc[op.operationType].totalDuration += op.duration
      if (op.success) acc[op.operationType].successCount++
      
      return acc
    }, {} as Record<string, any>)

    // Calculate averages
    Object.values(summary).forEach((stat: any) => {
      stat.avgDuration = stat.totalDuration / stat.count
      stat.successRate = stat.successCount / stat.count
    })

    return summary
  }, [])

  /**
   * Handle app state changes
   */
  const handleAppStateChange = useCallback((nextAppState: string) => {
    if (nextAppState === 'background') {
      savePerformanceHistory()
    } else if (nextAppState === 'active') {
      // Reset frame monitoring after returning from background
      frameCountRef.current = 0
      lastFrameTimeRef.current = performance.now()
    }
  }, [])

  /**
   * Force garbage collection (development only)
   */
  const forceGarbageCollection = useCallback(() => {
    if (__DEV__ && global.gc) {
      global.gc()
      
      // Re-measure memory after GC
      setTimeout(monitorMemoryUsage, 100)
    }
  }, [monitorMemoryUsage])

  /**
   * Trigger memory optimization when threshold exceeded
   */
  const triggerMemoryOptimization = useCallback(() => {
    // Force garbage collection
    MemoryOptimizer.forceGarbageCollection()
    
    // Clear cache with moderate strategy
    posCacheManager.cleanup('moderate')
    
    // Clear memory cache
    memoryCache.clear()
    
    console.warn('Memory optimization triggered')
  }, [])

  /**
   * Manage cache performance
   */
  const manageCachePerformance = useCallback(() => {
    const cacheStats = posCacheManager.getStats()
    
    setMetrics(prev => ({
      ...prev,
      cacheHitRate: cacheStats.hitRate
    }))

    // Alert on poor cache performance
    if (cacheStats.hitRate < IPAD_POS_THRESHOLDS.minCacheHitRate && cacheStats.totalRequests > 100) {
      createAlert({
        type: 'cache',
        severity: 'warning',
        message: `Cache hit rate: ${(cacheStats.hitRate * 100).toFixed(1)}% below target`,
        timestamp: new Date(),
        metrics: { cacheHitRate: cacheStats.hitRate }
      })
    }
  }, [])

  /**
   * Run background performance benchmarks
   */
  const runBackgroundBenchmarks = useCallback(async () => {
    try {
      // Only run benchmarks during idle periods
      const timeSinceActivity = Date.now() - Date.now() // Would track actual activity
      if (timeSinceActivity < 60000) return // Skip if active in last minute

      // Run lightweight benchmarks
      const memoryTest = await BenchmarkUtils.detectMemoryLeak(
        () => {
          // Simulate typical POS operations
          const data = Array.from({ length: 100 }, (_, i) => ({ id: i, data: Math.random() }))
          posCacheManager.set(`benchmark_${i}`, data, 'calculations', 'low')
        },
        10,
        2 // 2MB max increase
      )

      if (memoryTest.hasLeak) {
        createAlert({
          type: 'memory',
          severity: 'warning',
          message: `Background benchmark detected memory leak: ${memoryTest.memoryIncrease.toFixed(1)}MB`,
          timestamp: new Date(),
          metrics: { memoryUsage: memoryTest.memoryIncrease }
        })
      }
    } catch (error) {
      console.warn('Background benchmark failed:', error)
    }
  }, [])

  /**
   * Clear cache and reset metrics
   */
  const clearCache = useCallback(() => {
    cacheStatsRef.current = { hits: 0, misses: 0 }
    posCacheManager.clear()
    setMetrics(prev => ({
      ...prev,
      cacheHitRate: 1.0
    }))
  }, [])

  /**
   * Run comprehensive performance benchmark
   */
  const runPerformanceBenchmark = useCallback(async () => {
    const operations = {
      paymentProcessing: async () => {
        // Simulate payment calculation
        const calculation = { subtotal: 1000, tax: 100, total: 1100 }
        await new Promise(resolve => setTimeout(resolve, 50))
        return calculation
      },
      clientSearch: async () => {
        // Simulate client search
        await new Promise(resolve => setTimeout(resolve, 100))
        return [{ id: 1, name: '田中太郎' }]
      },
      cacheOperations: async () => {
        // Test cache performance
        const key = 'benchmark_cache_test'
        posCacheManager.set(key, { test: 'data' }, 'calculations')
        return await posCacheManager.get(key, 'calculations')
      }
    }

    return await performanceBenchmark.runPOSBenchmarkSuite(operations)
  }, [])

  return {
    // Performance metrics
    metrics,
    alerts,
    
    // Operation measurement
    measurePOSOperation,
    trackCacheHit,
    
    // Manual controls
    forceGarbageCollection,
    clearCache,
    triggerMemoryOptimization,
    
    // Benchmarking
    runPerformanceBenchmark,
    
    // Utilities
    getOperationSummary,
    isHealthy: alerts.filter(a => a.severity === 'critical').length === 0
  }
}

export type { POSPerformanceMetrics, POSOperationMetrics, PerformanceAlert }
export { IPAD_POS_THRESHOLDS }