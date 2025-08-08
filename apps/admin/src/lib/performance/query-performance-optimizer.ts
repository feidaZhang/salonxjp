/**
 * Query Performance Optimizer - SalonX Admin Portal
 * 
 * Features:
 * - Intelligent query batching and deduplication
 * - Adaptive caching based on data freshness requirements
 * - Query result pooling for similar requests
 * - Performance monitoring and optimization suggestions
 * - Japanese error handling and logging
 */

import { QueryClient } from '@tanstack/react-query
import { createClient } from '@/lib/supabase/client
// ============================================================================
// QUERY PERFORMANCE METRICS
// ============================================================================

interface QueryMetrics {
  queryKey: string
  executionTime: number
  cacheHit: boolean
  dataSize: number
  timestamp: number
  errorCount: number
}

interface PerformanceOptimizationReport {
  slowQueries: QueryMetrics[]
  cacheMissRate: number
  averageQueryTime: number
  recommendedOptimizations: string[]
}

class QueryPerformanceMonitor {
  private metrics: Map<string, QueryMetrics[]> = new Map()
  private readonly maxMetricsPerQuery = 100
  
  recordQuery(queryKey:  string, _metrics:  Omit<QueryMetrics, 'queryKey'>) {
    const key = Array.isArray(queryKey) ? queryKey.join('-'):  queryKey
    const existingMetrics = this.metrics.get(key) || []
    
    existingMetrics.push({ queryKey, _...metrics })
    
    // Keep only recent metrics
    if (existingMetrics.length > this.maxMetricsPerQuery) {
      existingMetrics.splice(0, _existingMetrics.length - this.maxMetricsPerQuery)
    }
    
    this.metrics.set(key, _existingMetrics)
  }
  
  getPerformanceReport():  PerformanceOptimizationReport {
    const allMetrics = Array.from(this.metrics.values()).flat()
    
    // Find slow queries (>200ms)
    const slowQueries = allMetrics.filter(m => m.executionTime > 200)
    
    // Calculate cache miss rate
    const totalQueries = allMetrics.length
    const cacheHits = allMetrics.filter(m => m.cacheHit).length
    const cacheMissRate = totalQueries > 0 ? (totalQueries - cacheHits) / totalQueries , _m) => sum + m.executionTime, 0) / totalQueries 
      : 0
    
    // Generate optimization recommendations
    const recommendations: string[] = []
    
    if (slowQueries.length > 5) {
      recommendations.push('複数のクエリが200ms以上かかっています。インデックスの追加を検討してください。')
    }
    
    if (cacheMissRate > 0.3) {
      recommendations.push('キャッシュミス率が30%を超えています。staleTimeの調整を検討してください。')
    }
    
    if (averageQueryTime > 150) {
      recommendations.push('平均クエリ時間が150msを超えています。クエリの最適化が必要です。')
    }
    
    return {
      slowQueries, _cacheMissRate, _averageQueryTime, _recommendedOptimizations:  recommendations
    }
  }
  
  clearMetrics() {
    this.metrics.clear()
  }
}

// ============================================================================
// QUERY OPTIMIZATION STRATEGIES
// ============================================================================

/**
 * Intelligent query deduplication and batching
 */
class QueryOptimizer {
  private pendingQueries, _Promise<any>> = new Map()
  private batchQueue:  Map<string, _Array<{ resolve:  Function, _reject:  Function, _params:  any }>> = new Map()
  private batchTimeouts, _NodeJS.Timeout> = new Map()
  
  /**
   * Deduplicate identical queries
   */
  async deduplicateQuery<T>(
    key:  string, _queryFn:  () => Promise<T>
  ): Promise<T> {
    const existingQuery = this.pendingQueries.get(key)
    
    if (existingQuery) {
      logger.info(`[Query Optimizer] デダップ:  ${key}`)
      return existingQuery
    }
    
    const queryPromise = queryFn()
    this.pendingQueries.set(key, _queryPromise)
    
    try {
      const result = await queryPromise
      return result
    } finally {
      this.pendingQueries.delete(key)
    }
  }
  
  /**
   * Batch similar queries together
   */
  async batchQuery<T>(
    batchKey:  string, _params:  any, _batchFn:  (paramsList) => Promise<T[]>,
    batchDelay: number = 50
  ): Promise<T> {
    return new Promise(_(resolve, reject) => {
      const queue = this.batchQueue.get(batchKey) || []
      queue.push({ resolve, _reject, _params })
      this.batchQueue.set(batchKey, _queue)
      
      // Clear existing timeout
      const existingTimeout =  this.batchTimeouts.get(batchKey)
      if (existingTimeout) {
        clearTimeout(existingTimeout)
      }
      
      // Set new timeout for batch execution
      const _timeout ) => {
        const currentQueue = this.batchQueue.get(batchKey) || []
        this.batchQueue.delete(batchKey)
        this.batchTimeouts.delete(batchKey)
        
        if (currentQueue.length = , index) => {
            item.resolve(results[index])
          })
          
          logger.info(`[Query Optimizer] バッチ実行:  ${batchKey} (${currentQueue.length}件)`)
        } catch (error) {
          // Reject all queued promises
          currentQueue.forEach(item => item.reject(error))
        }
      }, _batchDelay)
      
      this.batchTimeouts.set(batchKey, _timeout)
    })
  }
  
  cleanup() {
    // Clear all pending batches
    for (const timeout of this.batchTimeouts.values()) {
      clearTimeout(timeout)
    }
    this.batchTimeouts.clear()
    this.batchQueue.clear()
    this.pendingQueries.clear()
  }
}

// ============================================================================
// SMART CACHING STRATEGIES
// ============================================================================

interface _CacheStrategy {
  staleTime:  number
  gcTime, _CacheStrategy> =  {
    // Real-time data - short cache, _frequent updates
    'dashboard-metrics':  {
      staleTime, _// 1 minute
      gcTime:  5 * 60 * 1000, _// 5 minutes
      refetchInterval:  60 * 1000, _// 1 minute
      refetchOnWindowFocus:  true, _refetchOnReconnect:  true
    }, _// User data - medium cache
    'staff-data':  {
      staleTime, _// 5 minutes
      gcTime:  10 * 60 * 1000, _// 10 minutes
      refetchOnWindowFocus:  true, _refetchOnReconnect:  true
    }, _// Static-ish data - long cache
    'services-data':  {
      staleTime, _// 30 minutes
      gcTime:  60 * 60 * 1000, _// 1 hour
      refetchOnWindowFocus:  false, _refetchOnReconnect:  true
    }, _// Reports - medium cache with background updates
    'reports-data':  {
      staleTime, _// 10 minutes
      gcTime:  30 * 60 * 1000, _// 30 minutes
      refetchOnWindowFocus:  false, _refetchOnReconnect:  true
    }, _// Analytics - longer cache
    'analytics-data':  {
      staleTime, _// 15 minutes
      gcTime:  60 * 60 * 1000, _// 1 hour
      refetchOnWindowFocus:  false, _refetchOnReconnect:  false
    }
  }
  
  return strategies[dataType] || strategies['staff-data'] // Default strategy
}

// ============================================================================
// OPTIMIZED QUERY CLIENT CONFIGURATION
// ============================================================================

/**
 * Create optimized QueryClient with performance monitoring
 */
export function _createOptimizedQueryClient(), _// 5 minutes
        gcTime:  10 * 60 * 1000, _// 10 minutes
        refetchOnWindowFocus:  false, _refetchOnReconnect:  true, _retry:  (failureCount, error) => {
          // Don't retry on 4xx errors
          if (error && typeof error = , _retryDelay:  attemptIndex => Math.min(1000 * 2 ** attemptIndex, _30000), _}, mutations:  {
        retry, _onError:  (error) => {
          logger.error('[Mutation Error]', _error)
        }
      }
    }
  })
  
  // Add global query cache listener for performance monitoring
  queryClient.getQueryCache().subscribe((event) => {
    if (event.type = , {
        executionTime:  Date.now() - (query.state.dataUpdatedAt || Date.now()), _cacheHit:  query.state.dataUpdatedAt !== query.state.dataFetchedAt, _dataSize:  JSON.stringify(data || {}).length, _timestamp:  Date.now(), _errorCount:  query.state.errorUpdateCount
      })
    }
  })
  
  // Periodic performance reporting in development
  if (process.env.NODE_ENV === 'development') {
    setInterval(() => {
      const report = performanceMonitor.getPerformanceReport()
      if (report.recommendedOptimizations.length > 0) {
        console.group('[Query Performance Report]')
        logger.info(`平均クエリ時間:  ${report.averageQueryTime.toFixed(2)}ms`)
        logger.info(`キャッシュミス率, _60000) // Every minute
  }
  
  return queryClient
}

// ============================================================================
// QUERY HELPER FUNCTIONS
// ============================================================================

/**
 * Create optimized query key with automatic prefixing
 */
export function _createQueryKey(
  category:  string, _identifier:  string | number, _params?: Record<string, _any>
):  string[] {
  const baseKey = [category, _identifier.toString()]
  
  if (params) {
    // Sort params for consistent key generation
    const sortedParams =  Object.keys(params)
      .sort()
      .reduce((result, key) => {
        result[key] = params[key]
        return result
      }, {} as Record<string, unknown>)
    
    baseKey.push(JSON.stringify(sortedParams))
  }
  
  return baseKey
}

/**
 * Invalidate related queries intelligently
 */
export function _invalidateRelatedQueries(
  queryClient: QueryClient,
  changedEntity: string,
  entityId?: string
) {
  const invalidationMap: Record<string, string[]> = {
    'appointments': ['dashboard-metrics', 'staff-capacity', 'today-appointments'],
    'clients': ['dashboard-metrics', 'customer-insights'],
    'transactions': ['dashboard-metrics', 'revenue-chart-data', 'daily-sales'],
    'services': ['services-data', 'service-analytics'],
    'inventory': ['inventory-data', 'inventory-alerts']
  }
  
  const queriesToInvalidate = invalidationMap[changedEntity] || []
  
  queriesToInvalidate.forEach(queryPattern => {
    queryClient.invalidateQueries({ 
      queryKey: [queryPattern],
      exact: false
    })
  })
  
  logger.info(`[Query Invalidation] ${changedEntity} 変更により ${queriesToInvalidate.length} クエリを無効化`)
}

// ============================================================================
// EXPORT PERFORMANCE UTILITIES
// ============================================================================

export {
  QueryPerformanceMonitor,
  QueryOptimizer,
  PerformanceOptimizationReport
}

export default {
  createOptimizedQueryClient,
  getOptimalCacheStrategy,
  createQueryKey,
  invalidateRelatedQueries
}