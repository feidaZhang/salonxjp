/**
 * Performance Optimization Hook - Week 4 POS Core Integration
 * Comprehensive performance monitoring and optimization for iPad POS operations
 * Integrates with mobile-app-developer's cash payment interface
 * 
 * Features:
 * - Real-time performance monitoring (<300ms POS operations)
 * - Memory management for 8+ hour sessions (<180MB sustained)
 * - Automatic optimization triggers
 * - Remote telemetry reporting (non-user-visible)
 * - Performance benchmarking
 * - FlatList optimization for product/service grids (60fps target)
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { InteractionManager, Dimensions, DeviceEventEmitter } from 'react-native'
import { useUnifiedPerformance, FlatListOptimizer, RemoteReporting } from '../utils/performance'
import { posBenchmark } from '../utils/performance/POSBenchmark'
import { usePOSPerformance } from './usePOSPerformance'

// Legacy interface for backward compatibility (removed - unused)

// Enhanced interface for Week 4 POS Core
interface PerformanceOptimizationConfig {
  salonId?: string
  staffId?: string
  enableRemoteReporting?: boolean
  enableAutoOptimization?: boolean
  benchmarkOnStartup?: boolean
  reportingEndpoint?: string
  // Legacy options for backward compatibility
  enableFpsMonitoring?: boolean
  memoryThreshold?: number
  frameTimeThreshold?: number
  onPerformanceIssue?: (issue: string, severity: 'warning' | 'critical') => void
}

interface PerformanceStatus {
  isHealthy: boolean
  memoryUsage: number
  memoryThreshold: number
  averageOperationTime: number
  operationThreshold: number
  frameRate: number
  frameRateTarget: number
  networkLatency: number
  alerts: Array<{
    type: string
    severity: 'warning' | 'critical'
    message: string
    timestamp: Date
  }>
  // Legacy metrics for backward compatibility
  renderTime: number
  lastUpdate: Date
}

interface OptimizationActions {
  optimizeMemory: (priority?: 'low' | 'medium' | 'high' | 'critical') => Promise<void>
  optimizeCache: () => void
  runBenchmark: () => Promise<any>
  clearAlerts: () => void
  forceGarbageCollection: () => void
  getPerformanceReport: () => any
  // Legacy methods
  optimizedUpdate: (updateFn: () => void) => void
  debouncedUpdate: (updateFn: () => void, delay?: number) => (...args: any[]) => void
  throttledUpdate: (updateFn: () => void, limit?: number) => (...args: any[]) => void
}

/**
 * Enhanced Performance Optimization Hook - Week 4 POS Core
 * Provides comprehensive performance monitoring and optimization for iPad POS operations
 */
export const usePerformanceOptimization = (
  config: PerformanceOptimizationConfig = {}
): [PerformanceStatus, OptimizationActions] => {
  const {
    salonId,
    staffId,
    enableRemoteReporting = true,
    enableAutoOptimization = true,
    benchmarkOnStartup = false,
    reportingEndpoint,
    // Legacy options for backward compatibility
    enableFpsMonitoring = true,
    memoryThreshold = 180, // Updated to iPad A13/A14 target
    frameTimeThreshold = 16,
    onPerformanceIssue
  } = config

  // Core performance monitoring systems
  const unifiedPerformance = useUnifiedPerformance({ salonId, staffId })
  const posPerformance = usePOSPerformance({
    enableRemoteMonitoring: enableRemoteReporting,
    salonId,
    staffId,
    alertsEndpoint: reportingEndpoint
  })

  // Enhanced state management
  const [performanceStatus, _setPerformanceStatus] = useState<PerformanceStatus>({
    isHealthy: true,
    memoryUsage: 0,
    memoryThreshold: memoryThreshold,
    averageOperationTime: 0,
    operationThreshold: 300,
    frameRate: 60,
    frameRateTarget: 60,
    networkLatency: 0,
    alerts: [],
    // Legacy metrics
    renderTime: 0,
    lastUpdate: new Date()
  })

  const [isInitialized, _setIsInitialized] = useState(false)
  const alertsRef = useRef<PerformanceStatus['alerts']>([])
  const remoteReportingCleanupRef = useRef<(() => void) | null>(null)

  // Legacy refs for backward compatibility
  const frameCountRef = useRef(0)
  const lastFrameTimeRef = useRef(performance.now())

  // Initialize comprehensive performance monitoring
  useEffect(() => {
    if (isInitialized) return

    const initializePerformanceMonitoring = async () => {
      try {
        console.log('🚀 Initializing Enhanced Performance Optimization System')
        console.log(`📊 Salon: ${salonId}, Staff: ${staffId}`)
        
        // Setup enhanced event listeners
        setupPerformanceEventListeners()
        
        // Setup remote reporting if enabled
        if (enableRemoteReporting && reportingEndpoint) {
          remoteReportingCleanupRef.current = RemoteReporting.setupAutomaticReporting(
            reportingEndpoint,
            salonId || 'unknown',
            staffId || 'unknown',
            600000 // 10 minutes
          )
        }

        // Run startup benchmark if enabled
        if (benchmarkOnStartup) {
          setTimeout(async () => {
            try {
              await runBenchmark()
              console.log('✅ Startup benchmark completed')
            } catch (error) {
              console.warn('Startup benchmark failed:', error instanceof Error ? error.message : String(error))
            }
          }, 5000) // Delay to avoid interfering with app startup
        }

        // Setup legacy frame rate monitoring for backward compatibility
        if (enableFpsMonitoring) {
          setupLegacyFrameRateMonitoring()
        }

        // Update initial status
        updatePerformanceStatus()
        
        setIsInitialized(true)
        console.log('✅ Enhanced Performance Optimization System initialized')
        
      } catch (error) {
        console.error('Failed to initialize performance monitoring:', error instanceof Error ? error.message : String(error))
      }
    }

    initializePerformanceMonitoring()

    return () => {
      cleanupPerformanceMonitoring()
    }
  }, [salonId, staffId, enableRemoteReporting, reportingEndpoint, benchmarkOnStartup, enableFpsMonitoring])

  // Setup enhanced performance event listeners
  const setupPerformanceEventListeners = useCallback(() => {
    // Performance violations
    const performanceViolationListener = DeviceEventEmitter.addListener(
      'performanceAlert',
      (alertData: any) => {
        const alert = {
          type: 'performance',
          severity: alertData.event.severity === 'critical' ? 'critical' as const : 'warning' as const,
          message: `${alertData.event.type} took ${alertData.event.duration.toFixed(2)}ms`,
          timestamp: new Date()
        }
        
        addAlert(alert)
        
        // Legacy callback for backward compatibility
        if (onPerformanceIssue) {
          onPerformanceIssue(alert.message, alert.severity)
        }
        
        if (enableAutoOptimization && alert.severity === 'critical') {
          triggerAutoOptimization('performance_violation')
        }
      }
    )

    // Memory pressure alerts
    const memoryPressureListener = DeviceEventEmitter.addListener(
      'memoryPressure',
      (pressureData: any) => {
        const alert = {
          type: 'memory',
          severity: pressureData.severity === 'critical' ? 'critical' as const : 'warning' as const,
          message: `Memory usage: ${pressureData.memoryUsage.toFixed(1)}MB`,
          timestamp: new Date()
        }
        
        addAlert(alert)
        updatePerformanceStatus()
        
        // Legacy callback for backward compatibility
        if (onPerformanceIssue) {
          onPerformanceIssue(alert.message, alert.severity)
        }
        
        if (enableAutoOptimization) {
          triggerAutoOptimization('memory_pressure')
        }
      }
    )

    // POS operation violations
    const posViolationListener = DeviceEventEmitter.addListener(
      'posPerformanceViolation',
      (operation: any) => {
        const alert = {
          type: 'pos_operation',
          severity: operation.severity === 'critical' ? 'critical' as const : 'warning' as const,
          message: `${operation.operationName} took ${operation.duration.toFixed(2)}ms`,
          timestamp: new Date()
        }
        
        addAlert(alert)
        
        // Legacy callback for backward compatibility
        if (onPerformanceIssue) {
          onPerformanceIssue(alert.message, alert.severity)
        }
        
        if (enableAutoOptimization && alert.severity === 'critical') {
          triggerAutoOptimization('pos_operation')
        }
      }
    )

    return () => {
      performanceViolationListener.remove()
      memoryPressureListener.remove()
      posViolationListener.remove()
    }
  }, [enableAutoOptimization, onPerformanceIssue])

  // Setup legacy frame rate monitoring for backward compatibility
  const setupLegacyFrameRateMonitoring = useCallback(() => {
    let animationFrameId: number
    let intervalId: NodeJS.Timeout

    const measureFrameRate = () => {
      const currentTime = performance.now()
      const timeDiff = currentTime - lastFrameTimeRef.current
      
      if (timeDiff >= 1000) { // Update every second
        const fps = Math.round((frameCountRef.current * 1000) / timeDiff)
        
        setPerformanceStatus(prev => ({
          ...prev,
          frameRate: fps,
          lastUpdate: new Date()
        }))

        // Check for performance issues (legacy support)
        if (fps < 55 && onPerformanceIssue) {
          onPerformanceIssue(`Frame rate dropped to ${fps}fps`, fps < 30 ? 'critical' : 'warning')
        }

        frameCountRef.current = 0
        lastFrameTimeRef.current = currentTime
      }

      frameCountRef.current++
      animationFrameId = requestAnimationFrame(measureFrameRate)
    }

    // Memory monitoring (legacy support)
    const monitorMemory = () => {
      try {
        if ('memory' in performance) {
          const memoryInfo = (performance as any).memory
          const usedMB = memoryInfo?.usedJSHeapSize ? memoryInfo.usedJSHeapSize / (1024 * 1024) : 0
        
        setPerformanceStatus(prev => ({
          ...prev,
          memoryUsage: usedMB
        }))

          if (usedMB > memoryThreshold && onPerformanceIssue) {
            onPerformanceIssue(`Memory usage: ${usedMB.toFixed(1)}MB`, usedMB > memoryThreshold * 1.5 ? 'critical' : 'warning')
          }
        }
      } catch (error) {
        console.warn('Memory monitoring error:', error)
      }
    }

    animationFrameId = requestAnimationFrame(measureFrameRate)
    intervalId = setInterval(monitorMemory, 5000) // Check memory every 5 seconds

    return () => {
      cancelAnimationFrame(animationFrameId)
      clearInterval(intervalId)
    }
  }, [memoryThreshold, onPerformanceIssue])

  // Helper functions for enhanced monitoring
  const addAlert = useCallback((alert: PerformanceStatus['alerts'][0]) => {
    alertsRef.current = [alert, ...alertsRef.current.slice(0, 9)] // Keep last 10 alerts
    updatePerformanceStatus()
  }, [])

  const triggerAutoOptimization = useCallback(async (trigger: string) => {
    console.log(`🔧 Auto-optimization triggered by: ${trigger}`)
    
    try {
      let priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
      
      if (trigger === 'memory_pressure') {
        priority = 'high'
      } else if (trigger === 'performance_violation') {
        priority = 'critical'
      }
      
      await optimizeMemory(priority)
      optimizeCache()
      
      console.log('✅ Auto-optimization completed')
      
    } catch (error) {
      console.error('Auto-optimization failed:', error instanceof Error ? error.message : String(error))
    }
  }, [])

  const updatePerformanceStatus = useCallback(() => {
    unifiedPerformance.getPerformanceSummary()
    const posMetrics = posPerformance.metrics
    
    setPerformanceStatus(prev => ({
      ...prev,
      isHealthy: posPerformance.isHealthy && alertsRef.current.filter(a => a.severity === 'critical').length === 0,
      memoryUsage: posMetrics.memoryUsage || prev.memoryUsage,
      averageOperationTime: posMetrics.transactionTime || prev.averageOperationTime,
      frameRate: posMetrics.frameRate || prev.frameRate,
      networkLatency: posMetrics.networkLatency || prev.networkLatency,
      alerts: [...alertsRef.current],
      lastUpdate: new Date()
    }))
  }, [unifiedPerformance, posPerformance])

  // Enhanced optimization actions
  const optimizeMemory = useCallback(async (priority: 'low' | 'medium' | 'high' | 'critical' = 'medium') => {
    try {
      console.log(`🧹 Optimizing memory (priority: ${priority})`)
      const actions = unifiedPerformance.optimizeMemory(priority)
      setTimeout(updatePerformanceStatus, 1000)
      return actions
    } catch (error) {
      console.error('Memory optimization failed:', error instanceof Error ? error.message : String(error))
      throw error
    }
  }, [unifiedPerformance, updatePerformanceStatus])

  const optimizeCache = useCallback(() => {
    try {
      console.log('🗄️ Optimizing cache')
      unifiedPerformance.optimizeCache()
      if (__DEV__ && global.gc) {
        global.gc()
      }
      console.log('✅ Cache optimization completed')
    } catch (error) {
      console.error('Cache optimization failed:', error instanceof Error ? error.message : String(error))
    }
  }, [unifiedPerformance])

  const runBenchmark = useCallback(async () => {
    try {
      console.log('🏃‍♂️ Running performance benchmark')
      const benchmarkResult = await posBenchmark.runComprehensiveBenchmark()
      console.log(`🏆 Benchmark completed with score: ${benchmarkResult.overallScore.toFixed(1)}/100`)
      
      // Add benchmark alerts for critical issues
      const criticalIssues = benchmarkResult.results.filter(r => r.severity === 'critical')
      criticalIssues.forEach(issue => {
        addAlert({
          type: 'benchmark',
          severity: 'critical',
          message: `Benchmark failed: ${issue.testName}`,
          timestamp: new Date()
        })
      })
      
      return benchmarkResult
    } catch (error) {
      console.error('Benchmark failed:', error instanceof Error ? error.message : String(error))
      throw error
    }
  }, [addAlert])

  const clearAlerts = useCallback(() => {
    alertsRef.current = []
    updatePerformanceStatus()
  }, [updatePerformanceStatus])

  const forceGarbageCollection = useCallback(() => {
    if (__DEV__ && global.gc) {
      global.gc()
      console.log('🗑️ Forced garbage collection')
      setTimeout(updatePerformanceStatus, 500)
    }
  }, [updatePerformanceStatus])

  const getPerformanceReport = useCallback(() => {
    const summary = unifiedPerformance.getPerformanceSummary()
    return {
      status: performanceStatus,
      summary,
      benchmark: posBenchmark.getBenchmarkSummary(),
      configuration: config,
      timestamp: new Date()
    }
  }, [unifiedPerformance, performanceStatus, config])

  const cleanupPerformanceMonitoring = useCallback(() => {
    if (remoteReportingCleanupRef.current) {
      remoteReportingCleanupRef.current()
    }
  }, [])

  // Legacy optimized update function (backward compatibility)
  const optimizedUpdate = useCallback((updateFn: () => void) => {
    InteractionManager.runAfterInteractions(() => {
      const startTime = performance.now()
      updateFn()
      const endTime = performance.now()
      const renderTime = endTime - startTime

      setPerformanceStatus(prev => ({
        ...prev,
        renderTime,
        lastUpdate: new Date()
      }))

      if (renderTime > frameTimeThreshold && onPerformanceIssue) {
        onPerformanceIssue(`Slow render: ${renderTime.toFixed(1)}ms`, renderTime > frameTimeThreshold * 2 ? 'critical' : 'warning')
      }
    })
  }, [frameTimeThreshold, onPerformanceIssue])

  // Debounced update for frequent operations
  const debouncedUpdate = useCallback((updateFn: () => void, delay: number = 300) => {
    const timeoutRef = useRef<NodeJS.Timeout>()
    
    return (...args: any[]) => {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = setTimeout(() => updateFn.apply(null, args), delay)
    }
  }, [])

  // Throttled update for high-frequency operations
  const throttledUpdate = useCallback((updateFn: () => void, limit: number = 100) => {
    const inThrottle = useRef(false)
    
    return (...args: any[]) => {
      if (!inThrottle.current) {
        updateFn.apply(null, args)
        inThrottle.current = true
        setTimeout(() => {
          inThrottle.current = false
        }, limit)
      }
    }
  }, [])

  // Return enhanced performance status and actions
  return [
    performanceStatus,
    {
      // Enhanced POS Core actions
      optimizeMemory,
      optimizeCache,
      runBenchmark,
      clearAlerts,
      forceGarbageCollection,
      getPerformanceReport,
      
      // Legacy methods for backward compatibility
      optimizedUpdate,
      debouncedUpdate,
      throttledUpdate
    }
  ]
}

/**
 * Hook for lazy loading components with performance consideration
 */
export const useLazyComponent = <T>(
  componentLoader: () => Promise<T>,
  dependencies: any[] = []
) => {
  const [component, _setComponent] = useState<T | null>(null)
  const [isLoading, _setIsLoading] = useState(false)
  const [error, _setError] = useState<Error | null>(null)

  useEffect(() => {
    let isMounted = true
    setIsLoading(true)
    setError(null)

    InteractionManager.runAfterInteractions(async () => {
      try {
        const loadedComponent = await componentLoader()
        if (isMounted) {
          setComponent(loadedComponent)
        }
      } catch (err) {
        if (isMounted) {
          setError(err as Error)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    })

    return () => {
      isMounted = false
    }
  }, dependencies)

  return { component, isLoading, error }
}

/**
 * Hook for virtualized list optimization
 */
export const useVirtualizedList = (
  data: any[],
  itemHeight: number,
  windowHeight: number = Dimensions.get('window').height
) => {
  const [visibleRange, _setVisibleRange] = useState({ start: 0, end: Math.ceil(windowHeight / itemHeight) })
  const [scrollOffset, _setScrollOffset] = useState(0)

  const updateVisibleRange = useCallback((offset: number) => {
    const start = Math.floor(offset / itemHeight)
    const end = Math.min(data.length - 1, start + Math.ceil(windowHeight / itemHeight) + 1)
    
    setVisibleRange({ start, end })
    setScrollOffset(offset)
  }, [data.length, itemHeight, windowHeight])

  const visibleData = data.slice(visibleRange.start, visibleRange.end + 1)

  return {
    visibleData,
    visibleRange,
    updateVisibleRange,
    scrollOffset,
    totalHeight: data.length * itemHeight
  }
}

/**
 * Hook for optimized image loading
 */
export const useOptimizedImage = (uri: string, priority: 'low' | 'normal' | 'high' = 'normal') => {
  const [isLoaded, _setIsLoaded] = useState(false)
  const [error, _setError] = useState<Error | null>(null)
  const imageRef = useRef<any>(null)

  useEffect(() => {
    const loadImage = () => {
      const image = new Image()
      imageRef.current = image
      
      image.onload = () => {
        setIsLoaded(true)
        setError(null)
      }
      
      image.onerror = (_err) => {
        setError(new Error('Failed to load image'))
      }

      // Prioritize loading based on priority
      const loadDelay = priority === 'high' ? 0 : priority === 'normal' ? 100 : 500
      
      setTimeout(() => {
        image.src = uri
      }, loadDelay)
    }

    InteractionManager.runAfterInteractions(loadImage)

    return () => {
      if (imageRef.current) {
        imageRef.current.onload = null
        imageRef.current.onerror = null
      }
    }
  }, [uri, priority])

  return { isLoaded, error }
}

/**
 * Hook for batch updates to minimize re-renders
 */
export const useBatchedUpdates = <T>(initialState: T) => {
  const [state, _setState] = useState<T>(initialState)
  const pendingUpdatesRef = useRef<Partial<T>[]>([])
  const batchTimeoutRef = useRef<NodeJS.Timeout>()

  const batchUpdate = useCallback((update: Partial<T>) => {
    pendingUpdatesRef.current.push(update)
    
    clearTimeout(batchTimeoutRef.current)
    batchTimeoutRef.current = setTimeout(() => {
      if (pendingUpdatesRef.current.length > 0) {
        setState(prevState => {
          const newState = { ...prevState }
          pendingUpdatesRef.current.forEach(update => {
            Object.assign(newState, update)
          })
          pendingUpdatesRef.current = []
          return newState
        })
      }
    }, 16) // Batch at 60fps
  }, [])

  const flushUpdates = useCallback(() => {
    clearTimeout(batchTimeoutRef.current)
    if (pendingUpdatesRef.current.length > 0) {
      setState(prevState => {
        const newState = { ...prevState }
        pendingUpdatesRef.current.forEach(update => {
          Object.assign(newState, update)
        })
        pendingUpdatesRef.current = []
        return newState
      })
    }
  }, [])

  return { state, batchUpdate, flushUpdates }
}

/**
 * HOC for performance monitoring
 */
export const withPerformanceMonitoring = <P extends object>(
  Component: React.ComponentType<P>,
  componentName: string
) => {
  const WrappedComponent = React.forwardRef<any, P>((props, ref) => {
    const renderStartTime = useRef(0)
    
    useEffect(() => {
      renderStartTime.current = performance.now()
      
      return () => {
        const renderTime = performance.now() - renderStartTime.current
        if (__DEV__ && renderTime > 16) {
          console.warn(`${componentName} took ${renderTime.toFixed(2)}ms to render`)
        }
      }
    })

    return React.createElement(Component, { ...props, ref })
  })
  
  WrappedComponent.displayName = `withPerformanceMonitoring(${componentName})`
  return WrappedComponent
}

/**
 * FlatList optimization hook for product/service grids
 * Provides optimized props and performance monitoring for large lists
 */
export function useFlatListOptimization(
  listName: string,
  itemCount: number,
  measurePerformance: boolean = true
) {
  const renderCountRef = useRef(0)

  const optimizedProps = FlatListOptimizer.getOptimizedProps(itemCount)
  
  const measureRender = useCallback(<T>(renderFunction: () => T): T => {
    if (!measurePerformance) return renderFunction()
    
    renderCountRef.current++
    return FlatListOptimizer.measureRenderPerformance(
      `${listName}_render_${renderCountRef.current}`,
      renderFunction
    )
  }, [listName, measurePerformance])

  return {
    optimizedProps,
    measureRender,
    renderCount: renderCountRef.current
  }
}

/**
 * Transaction performance monitoring hook
 * Specialized for POS transaction workflows
 */
export function useTransactionPerformance(salonId?: string, staffId?: string) {
  const { startTransaction, completeTransaction, measureOperation } = useUnifiedPerformance({
    salonId,
    staffId
  })

  const [activeTransaction, _setActiveTransaction] = useState<string | null>(null)
  const transactionStartRef = useRef<number>(0)

  const startPOSTransaction = useCallback((transactionType: string = 'pos_transaction') => {
    const txnId = startTransaction(`${transactionType}_${Date.now()}`)
    setActiveTransaction(txnId)
    transactionStartRef.current = performance.now()
    
    return txnId
  }, [startTransaction])

  const completePOSTransaction = useCallback((
    success: boolean = true,
    errorMessage?: string,
    metadata?: Record<string, any>
  ) => {
    if (!activeTransaction) return null

    const duration = performance.now() - transactionStartRef.current
    const result = completeTransaction(success, errorMessage, metadata)
    
    setActiveTransaction(null)
    
    console.log(`💳 Transaction completed in ${duration.toFixed(2)}ms (${success ? 'SUCCESS' : 'FAILED'})`)
    
    return result
  }, [activeTransaction, completeTransaction])

  const measureTransactionStep = useCallback(async <T>(
    stepName: string,
    operation: () => Promise<T>,
    metadata?: Record<string, any>
  ): Promise<T> => {
    return measureOperation(`transaction_step_${stepName}`, operation, {
      transactionId: activeTransaction,
      ...metadata
    })
  }, [measureOperation, activeTransaction])

  return {
    startPOSTransaction,
    completePOSTransaction,
    measureTransactionStep,
    activeTransaction,
    isTransactionActive: activeTransaction !== null
  }
}

// Export additional utilities
export { FlatListOptimizer, RemoteReporting }
export type { PerformanceStatus, OptimizationActions, PerformanceOptimizationConfig }

// Default export for backward compatibility
export default usePerformanceOptimization