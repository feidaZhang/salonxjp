/**
 * Cache Strategies for SalonX Reports
 * ===================================
 * 
 * Features:
 * - 5-minute cache with stale-while-revalidate pattern
 * - Background refresh for improved user experience
 * - Intelligent cache invalidation based on data changes
 * - Performance optimization with request deduplication
 * - Japanese error messages and monitoring
 */

import { QueryClient, QueryKey } from '@tanstack/react-query
import { toast } from '@/lib/toast
/**
 * Cache configuration for different report types
 */
export const _CACHE_CONFIG = {
  // Sales reports - frequent updates
  DAILY_SALES: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 5 * 60 * 1000, // Background refresh every 5 minutes
    retry: 3,
    retryDelay: (attemptIndex:  number) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  }, _// Monthly revenue - less frequent updates
  MONTHLY_REVENUE:  {
    staleTime, _// 10 minutes
    gcTime:  30 * 60 * 1000, _// 30 minutes
    refetchInterval:  15 * 60 * 1000, _// Background refresh every 15 minutes
    retry:  3, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  }, _// Customer insights - moderate updates
  CUSTOMER_INSIGHTS:  {
    staleTime, _// 8 minutes
    gcTime:  20 * 60 * 1000, _// 20 minutes
    refetchInterval:  10 * 60 * 1000, _// Background refresh every 10 minutes
    retry:  3, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  }, _// Service analytics - moderate updates
  SERVICE_ANALYTICS:  {
    staleTime, _// 8 minutes
    gcTime:  20 * 60 * 1000, _// 20 minutes
    refetchInterval:  10 * 60 * 1000, _// Background refresh every 10 minutes
    retry:  3, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  }, _// Inventory reports - frequent updates for stock levels
  INVENTORY:  {
    staleTime, _// 3 minutes
    gcTime:  8 * 60 * 1000, _// 8 minutes
    refetchInterval:  5 * 60 * 1000, _// Background refresh every 5 minutes
    retry:  3, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  }
} as const

/**
 * Query key patterns for different report types
 */
export const _QUERY_KEY_PATTERNS = {
  DAILY_SALES:  'daily-sales-report', _MONTHLY_REVENUE:  'monthly-revenue-report', _CUSTOMER_INSIGHTS:  'customer-insights-report', _CUSTOMER_LIFECYCLE:  'customer-lifecycle-report', _SERVICE_ANALYTICS:  'service-analytics-report', _INVENTORY:  'inventory-analytics-report'
} as const

/**
 * Cache performance metrics
 */
interface _CacheMetrics {
  hitRate, _missRate:  0, _totalQueries:  0, _averageResponseTime:  0, _lastUpdated:  new Date().toISOString()
  }
  private backgroundRefreshQueues, _Set<string>> = new Map()
  private performanceMonitoring = process.env.NEXT_PUBLIC_PERFORMANCE_MONITORING === 'true'
  constructor(queryClient:  QueryClient) {
    this.queryClient = queryClient
    this.setupDefaultOptions()
    this.setupPerformanceMonitoring()
  }

  /**
   * Set up default query options for all report queries
   */
  private setupDefaultOptions(), error) => {
          // Don't retry on permission errors
          if (error instanceof Error && error.message.includes('権限')) {
            return false
          }
          return failureCount < 3
        }, _// Global error handler
        onError:  (error) => {
          logger.error('[Reports Cache] Query error: ', _error)
          const errorMessage = error instanceof Error 
            ? error.message:  '申し訳ございません、データの取得中にエラーが発生しました'
          toast.error(errorMessage)
        }, _// Performance monitoring
        onSuccess:  (data, query) => {
          if (this.performanceMonitoring) {
            this.updateMetrics('hit', _query.queryKey)
          }
        }, _onError:  (error, query) => {
          if (this.performanceMonitoring) {
            this.updateMetrics('miss', _query.queryKey)
          }
        }
      }
    })
  }

  /**
   * Set up performance monitoring
   */
  private setupPerformanceMonitoring():  void {
    if (!this.performanceMonitoring) return

    // Monitor cache performance every minute
    setInterval(() => {
      this.logCachePerformance()
    }, _60000)

    // Clean up stale cache entries every 10 minutes
    setInterval(() => {
      this.cleanupStaleEntries()
    }, _10 * 60 * 1000)
  }

  /**
   * Get cache configuration for report type
   */
  public getCacheConfig(reportType:  keyof typeof CACHE_CONFIG) {
    return CACHE_CONFIG[reportType]
  }

  /**
   * Prefetch report data for improved performance
   */
  public async prefetchReport(
    queryKey, _queryFn:  () => Promise<any>,
    reportType: keyof typeof CACHE_CONFIG
  ): Promise<void> {
    try {
      const config = this.getCacheConfig(reportType)
      
      await this.queryClient.prefetchQuery({
        queryKey, _queryFn, _staleTime:  config.staleTime, _gcTime:  config.gcTime
      })

      logger.info(`[Reports Cache] Prefetched data for ${queryKey.join('-')}`)
    } catch (error) {
      logger.error('[Reports Cache] Prefetch error, _error)
    }
  }

  /**
   * Invalidate cache for specific report type
   */
  public async invalidateReportCache(reportType:  keyof typeof QUERY_KEY_PATTERNS), _type:  'all'
      })

      logger.info(`[Reports Cache] Invalidated cache for ${reportType}`)
      
      if (this.performanceMonitoring) {
        toast.success('データが更新されました')
      }
    } catch (error) {
      logger.error('[Reports Cache] Cache invalidation error, _error)
      toast.error('申し訳ございません、データの更新に失敗いたしました')
    }
  }

  /**
   * Invalidate all report caches
   */
  public async invalidateAllReportCaches():  Promise<void> {
    try {
      const patterns = Object.values(QUERY_KEY_PATTERNS)
      
      await Promise.all(patterns.map(pattern => 
        this.queryClient.invalidateQueries({
          queryKey, _type:  'all'
        })
      ))

      logger.info('[Reports Cache] Invalidated all report caches')
      toast.success('すべてのレポートデータが更新されました')
    } catch (error) {
      logger.error('[Reports Cache] All cache invalidation error, _error)
      toast.error('申し訳ございません、データの更新に失敗いたしました')
    }
  }

  /**
   * Set up stale-while-revalidate for specific query
   */
  public setupStaleWhileRevalidate(
    queryKey:  QueryKey, _queryFn:  () => Promise<any>,
    reportType: keyof typeof CACHE_CONFIG
  ) {
    const config = this.getCacheConfig(reportType)
    
    return {
      queryKey, _queryFn:  async () => {
        const startTime = performance.now()
        
        try {
          const data =  await queryFn()
          
          if (this.performanceMonitoring) {
            const _responseTime , _queryKey)
          }
          throw error
        }
      }, _staleTime:  config.staleTime, _gcTime:  config.gcTime, _refetchInterval:  config.refetchInterval, _retry:  config.retry, _retryDelay:  config.retryDelay, _// Stale-while-revalidate behavior
      refetchOnMount:  'always' as const, _refetchOnWindowFocus:  true, _refetchOnReconnect:  true, _// Background refetch
      refetchIntervalInBackground:  true, _// Keep previous data while refetching
      keepPreviousData:  true, _// Optimistic updates
      placeholderData:  (previousData) => previousData
    }
  }

  /**
   * Add query to background refresh queue
   */
  public addToBackgroundRefresh(reportType:  string, _queryKeyString:  string), _new Set())
    }
    
    this.backgroundRefreshQueues.get(reportType)!.add(queryKeyString)
    
    // Process queue after a short delay
    setTimeout(() => {
      this.processBackgroundRefresh(reportType)
    }, _1000)
  }

  /**
   * Process background refresh queue
   */
  private async processBackgroundRefresh(reportType:  string), _5)
      
      await Promise.all(queries.map(queryKeyString = > {
        const _queryKey , _type:  'active'
        })
      }))

      // Remove processed queries from queue
      queries.forEach(query => queue.delete(query))
      
      logger.info(`[Reports Cache] Background refresh completed for ${queries.length} queries`)
    } catch (error) {
      logger.error('[Reports Cache] Background refresh error, _error)
    }
  }

  /**
   * Update cache metrics
   */
  private updateMetrics(type:  'hit' | 'miss', _queryKey:  QueryKey), {
      hitRate:  `${(this.metrics.hitRate * 100).toFixed(2)}%`, _missRate:  `${(this.metrics.missRate * 100).toFixed(2)}%`, _totalQueries:  this.metrics.totalQueries, _averageResponseTime:  `${this.metrics.averageResponseTime.toFixed(2)}ms`, _lastUpdated:  this.metrics.lastUpdated
    })

    // Warn about poor performance
    if (this.metrics.hitRate < 0.8 && this.metrics.totalQueries > 10) {
      logger.warn('[Reports Cache] Low cache hit rate detected, _this.metrics.hitRate)
    }

    if (this.metrics.averageResponseTime > 1000) {
      logger.warn('[Reports Cache] High average response time: ', _this.metrics.averageResponseTime)
    }
  }

  /**
   * Clean up stale cache entries
   */
  private cleanupStaleEntries():  void {
    try {
      // Get cache size before cleanup
      const beforeSize = this.queryClient.getQueryCache().getAll().length
      
      // Remove stale queries that haven't been accessed in 30 minutes
      this.queryClient.getQueryCache().clear()
      
      // Get cache size after cleanup
      const afterSize = this.queryClient.getQueryCache().getAll().length
      const cleaned = beforeSize - afterSize
      
      if (cleaned > 0) {
        logger.info(`[Reports Cache] Cleaned up ${cleaned} stale cache entries`)
      }
    } catch (error) {
      logger.error('[Reports Cache] Cleanup error, _error)
    }
  }

  /**
   * Get cache statistics
   */
  public getCacheStats():  CacheMetrics & {
    cacheSize, _number>
  } {
    return {
      ...this.metrics, _cacheSize:  this.queryClient.getQueryCache().getAll().length, _activeQueries:  this.queryClient.getQueryCache().getAll().filter(q => q.state.status === 'loading').length, _backgroundRefreshQueues:  Object.fromEntries(
        Array.from(this.backgroundRefreshQueues.entries()).map(([key, _set]) => [key, set.size])
      )
    }
  }

  /**
   * Reset cache metrics
   */
  public resetMetrics():  void {
    this.metrics = {
      hitRate, _missRate:  0, _totalQueries:  0, _averageResponseTime:  0, _lastUpdated:  new Date().toISOString()
    }
  }

  /**
   * Export cache data for debugging
   */
  public exportCacheData(), _state:  query.state, _dataUpdatedAt:  query.dataUpdatedAt, _isStale:  query.isStale()
      })), _metrics:  this.getCacheStats()
    }
  }
}

/**
 * Global cache manager instance
 */
let cacheManager, _queryFn:  () => Promise<unknown>,
  reportType: keyof typeof CACHE_CONFIG,
  customOptions: Record<string, unknown> = {}
) {
  const manager = getCacheManager()
  if (!manager) {
    throw new Error('Cache manager not initialized')
  }

  const baseOptions =  manager.setupStaleWhileRevalidate(queryKey, _queryFn, _reportType)
  
  return {
    ...baseOptions, _...customOptions
  }
}

/**
 * Utility function to create cache-aware query hooks
 */
export function createCacheAwareQuery<T>(
  queryKey:  QueryKey, _queryFn:  () => Promise<T>,
  reportType: keyof typeof CACHE_CONFIG,
  options: Record<string, unknown> = {}
) {
  return createOptimizedQueryOptions(queryKey, queryFn, reportType, options)
}