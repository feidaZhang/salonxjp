/**
 * Performance Monitoring System - Main Export
 * Comprehensive iPad POS performance optimization for Week 4 POS Core
 * 
 * Provides unified interface for:
 * - Performance monitoring and alerting
 * - Memory profiling and optimization
 * - POS operation metrics and benchmarking
 * - Remote telemetry reporting (non-user-visible)
 * 
 * Integration with mobile-app-developer's cash payment interface
 */

export { PerformanceMonitor, performanceMonitor } from './PerformanceMonitor'
export { MemoryProfiler, memoryProfiler } from './MemoryProfiler'
export { POSMetrics, posMetrics } from './POSMetrics'

export type {
  PerformanceConfig,
  PerformanceThresholds,
  PerformanceEvent,
  PerformanceSummary,
  DeviceInfo
} from './PerformanceMonitor'

export type {
  MemoryProfilerConfig,
  MemorySnapshot,
  MemoryLeak,
  MemoryPressureEvent,
  MemoryOptimizationAction,
  MemoryReport
} from './MemoryProfiler'

export type {
  POSMetricsConfig,
  POSOperation,
  TransactionMetrics,
  CacheMetrics,
  POSPerformanceSummary,
  PerformanceAlerts
} from './POSMetrics'

// Re-export commonly used utilities
export {
  usePerformanceMonitoring,
  withPerformanceMonitoring,
  measurePerformance
} from '../performanceMonitor'

export {
  TABLET_PERFORMANCE_THRESHOLDS
} from '../performanceMonitor'

export {
  usePOSPerformance,
  IPAD_POS_THRESHOLDS
} from '../../hooks/usePOSPerformance'

/**
 * Unified Performance Monitoring Hook for POS Operations
 * Integrates all three monitoring systems for comprehensive tracking
 */
import { useEffect, useCallback, useRef } from 'react'
import { DeviceEventEmitter } from 'react-native'
import { performanceMonitor } from './PerformanceMonitor'
import { memoryProfiler } from './MemoryProfiler'
import { posMetrics } from './POSMetrics'

interface UnifiedPerformanceConfig {
  salonId?: string
  staffId?: string
  enableRemoteReporting?: boolean
  sessionId?: string
}

export function useUnifiedPerformance(config: UnifiedPerformanceConfig = {}) {
  const sessionIdRef = useRef<string>()
  const transactionIdRef = useRef<string>()
  
  useEffect(() => {
    // Initialize unified monitoring
    sessionIdRef.current = config.sessionId || `unified_${Date.now()}`
    
    console.log('🚀 Unified Performance Monitoring initialized')
    console.log(`📊 Session: ${sessionIdRef.current}`)
    
    return () => {
      // Cleanup on unmount
      console.log('📊 Unified Performance Monitoring cleanup')
    }
  }, [config.sessionId])

  // Start a POS transaction with full monitoring
  const startTransaction = useCallback((transactionId?: string) => {
    const txnId = transactionId || `txn_${Date.now()}`
    transactionIdRef.current = txnId
    
    // Initialize transaction in POS metrics
    posMetrics.startTransaction(txnId)
    
    // Start performance monitoring for the transaction
    performanceMonitor.startOperation(txnId, 'payment', {
      transactionId: txnId,
      salonId: config.salonId,
      staffId: config.staffId
    })
    
    return txnId
  }, [config.salonId, config.staffId])

  // Complete transaction with comprehensive reporting
  const completeTransaction = useCallback((
    success: boolean = true,
    errorMessage?: string,
    paymentInfo?: any
  ) => {
    if (!transactionIdRef.current) return null

    // Complete POS metrics transaction
    const posTransaction = posMetrics.completeTransaction(success, errorMessage, paymentInfo)
    
    // End performance monitoring
    const performanceEvent = performanceMonitor.endOperation(transactionIdRef.current, {
      success,
      errorMessage,
      paymentInfo
    })
    
    transactionIdRef.current = undefined
    
    return {
      posTransaction,
      performanceEvent,
      sessionId: sessionIdRef.current
    }
  }, [])

  // Measure POS operation with all monitoring systems
  const measureOperation = useCallback(async <T>(
    operationName: string,
    operation: () => Promise<T>,
    metadata: Record<string, any> = {}
  ): Promise<T> => {
    const startTime = performance.now()
    
    try {
      // Use performance monitor for detailed timing
      const result = await performanceMonitor.measurePOSOperation(
        operationName,
        operation,
        metadata
      )
      
      const duration = performance.now() - startTime
      
      // Record in POS metrics
      posMetrics.recordOperation(operationName, duration, true, metadata)
      
      return result
    } catch (error) {
      const duration = performance.now() - startTime
      
      // Record failure in POS metrics
      posMetrics.recordOperation(operationName, duration, false, {
        ...metadata,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
      
      throw error
    }
  }, [])

  // Measure synchronous calculations
  const measureCalculation = useCallback(<T>(
    calculationName: string,
    calculation: () => T,
    metadata: Record<string, any> = {}
  ): T => {
    return performanceMonitor.measureCalculation(calculationName, calculation, metadata)
  }, [])

  // Get comprehensive performance summary
  const getPerformanceSummary = useCallback(() => {
    return {
      performance: performanceMonitor.getPerformanceSummary(),
      memory: memoryProfiler.generateMemoryReport(),
      pos: posMetrics.generatePerformanceReport(),
      recommendations: [
        ...performanceMonitor.getOptimizationRecommendations(),
        ...memoryProfiler.generateMemoryReport().recommendations
      ]
    }
  }, [])

  // Force memory optimization
  const optimizeMemory = useCallback((priority: 'low' | 'medium' | 'high' | 'critical' = 'medium') => {
    return memoryProfiler.triggerOptimization('manual', priority)
  }, [])

  // Optimize POS cache
  const optimizeCache = useCallback(() => {
    posMetrics.optimizeOperationCache()
  }, [])

  return {
    // Transaction management
    startTransaction,
    completeTransaction,
    
    // Operation measurement
    measureOperation,
    measureCalculation,
    
    // Performance insights
    getPerformanceSummary,
    
    // Manual optimization
    optimizeMemory,
    optimizeCache,
    
    // Session info
    sessionId: sessionIdRef.current
  }
}

/**
 * Performance optimization utilities for FlatList and large data sets
 */
export const FlatListOptimizer = {
  /**
   * Optimized props for service/product grids targeting 60fps
   */
  getOptimizedProps: (itemCount: number) => ({
    // Essential performance props for iPad
    removeClippedSubviews: itemCount > 20,
    maxToRenderPerBatch: itemCount > 100 ? 10 : 20,
    windowSize: itemCount > 100 ? 5 : 10,
    initialNumToRender: Math.min(itemCount, 20),
    updateCellsBatchingPeriod: 50,
    
    // Memory optimization
    getItemLayout: (data: any[], index: number) => ({
      length: 80, // Standard item height
      offset: 80 * index,
      index
    }),
    
    // Performance monitoring
    onScrollBeginDrag: () => {
      performanceMonitor.startOperation('flatlist_scroll', 'navigation', {
        itemCount,
        type: 'scroll_start'
      })
    },
    
    onMomentumScrollEnd: () => {
      performanceMonitor.endOperation('flatlist_scroll', {
        type: 'scroll_end'
      })
    }
  }),

  /**
   * Measure FlatList render performance
   */
  measureRenderPerformance: <T>(
    listName: string,
    renderFunction: () => T
  ): T => {
    return performanceMonitor.measureCalculation(
      `flatlist_render_${listName}`,
      renderFunction,
      { component: 'FlatList', operation: 'render' }
    )
  }
}

/**
 * Remote performance reporting utilities (non-user-visible)
 */
export const RemoteReporting = {
  /**
   * Send performance report to monitoring endpoint
   */
  sendPerformanceReport: async (endpoint: string, salonId: string, staffId: string) => {
    try {
      const summary = {
        performance: performanceMonitor.getPerformanceSummary(),
        memory: memoryProfiler.generateMemoryReport(),
        pos: posMetrics.generatePerformanceReport(),
        timestamp: new Date(),
        salonId,
        staffId
      }

      // Non-blocking remote reporting
      fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(summary)
      }).catch(error => {
        console.warn('Remote reporting failed:', error)
      })
    } catch (error) {
      console.warn('Failed to send performance report:', error)
    }
  },

  /**
   * Setup automatic performance reporting
   */
  setupAutomaticReporting: (
    endpoint: string, 
    salonId: string, 
    staffId: string, 
    intervalMs: number = 600000 // 10 minutes
  ) => {
    const interval = setInterval(() => {
      RemoteReporting.sendPerformanceReport(endpoint, salonId, staffId)
    }, intervalMs)

    return () => clearInterval(interval)
  }
}

/**
 * Development utilities for performance debugging
 */
export const DevTools = {
  /**
   * Log performance violations to console (development only)
   */
  enableConsoleLogging: () => {
    if (__DEV__) {
      DeviceEventEmitter.addListener('performanceEvent', (event) => {
        if (event.exceededThreshold) {
          console.warn(`⚠️ Performance: ${event.type} took ${event.duration.toFixed(2)}ms`)
        }
      })

      DeviceEventEmitter.addListener('memoryPressure', (event) => {
        console.warn(`🧠 Memory: ${event.memoryUsage.toFixed(1)}MB (${event.severity})`)
      })

      DeviceEventEmitter.addListener('posPerformanceViolation', (operation) => {
        console.warn(`💳 POS: ${operation.operationName} violated threshold`)
      })
    }
  },

  /**
   * Get detailed performance debugging info
   */
  getDebugInfo: () => ({
    performance: performanceMonitor.getPerformanceSummary(),
    memory: {
      current: memoryProfiler.getCurrentMemoryUsage(),
      peak: memoryProfiler.getPeakMemoryUsage()
    },
    pos: posMetrics.getOperationStatistics(),
    timestamp: new Date()
  })
}