/**
 * SalonX Advanced React Query Caching & Optimistic Updates - Agent Zeta Performance Enhancement
 * 
 * Advanced Caching Features:
 * - Multi-level caching strategy with intelligent invalidation
 * - Optimistic updates with rollback mechanisms and Japanese error messages
 * - Background data synchronization with conflict resolution
 * - Memory-efficient cache management with garbage collection
 * - Performance-optimized query strategies for services and inventory
 * 
 * Performance Targets:
 * - Cache hit ratio: >90% for frequently accessed data
 * - Optimistic update response: <50ms UI feedback
 * - Background sync: <2s for data consistency
 * - Memory usage: <50MB for cache storage
 */

import { useQuery, useMutation, useQueryClient, QueryKey, QueryClient, UseQueryOptions, UseMutationOptions, QueryFilters } from '@tanstack/react-query'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
// ============================================================================
// JAPANESE CACHE MESSAGES
// ============================================================================

export const JAPANESE_CACHE_MESSAGES = {
  optimistic: {
    updating: '更新中...',
    saving: '保存中...',
    deleting: '削除中...',
    success: '更新が完了しました',
    failed: '更新に失敗しました',
    retrying: '再試行中...',
    rollback: '変更を取り消しています...'
  },
  cache: {
    refreshing: 'データを更新中...',
    syncing: '同期中...',
    offline: 'オフラインモードです',
    reconnected: '接続が復旧しました',
    conflictResolved: 'データの競合を解決しました'
  },
  errors: {
    networkError: 'ネットワークエラーが発生しました',
    serverError: 'サーバーエラーが発生しました',
    validationError: '入力データに問題があります',
    conflictError: 'データの競合が発生しました',
    unknownError: '不明なエラーが発生しました'
  }
} as const

// ============================================================================
// CACHE CONFIGURATION
// ============================================================================

export const CACHE_CONFIG = {
  // Cache times (in milliseconds)
  staleTime:  {
    immediate, _// Always fresh
    fast:  30 * 1000, _// 30 seconds
    normal:  5 * 60 * 1000, _// 5 minutes
    slow:  30 * 60 * 1000, _// 30 minutes
    long:  24 * 60 * 60 * 1000 // 24 hours
  }, _// Cache storage times
  cacheTime:  {
    short, _// 5 minutes
    medium:  30 * 60 * 1000, _// 30 minutes
    long:  2 * 60 * 60 * 1000, _// 2 hours
    persistent:  24 * 60 * 60 * 1000 // 24 hours
  }, _// Retry configuration
  retry:  {
    times, _delay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  }, _// Background refetch intervals
  refetchInterval:  {
    inventory, _// 30 seconds for inventory
    services:  5 * 60 * 1000, _// 5 minutes for services
    reports:  10 * 60 * 1000, _// 10 minutes for reports
    settings:  30 * 60 * 1000 // 30 minutes for settings
  }
} as const

// ============================================================================
// QUERY KEY FACTORIES
// ============================================================================

export const queryKeys = {
  // Service queries
  services, _lists:  () => [...queryKeys.services.all, 'list'] as const,
    list: (filters:  Record<string, _any>) => [...queryKeys.services.lists(), _filters] as const, _details:  () => [...queryKeys.services.all, 'detail'] as const,
    detail: (id:  string) => [...queryKeys.services.details(), _id] as const, _search:  (term) => [...queryKeys.services.all, 'search', term] as const
  },
  
  // Inventory queries
  inventory: {
    all: ['inventory'] as const,
    lists: () => [...queryKeys.inventory.all, 'list'] as const,
    list: (filters:  Record<string, _any>) => [...queryKeys.inventory.lists(), _filters] as const, _details:  () => [...queryKeys.inventory.all, 'detail'] as const,
    detail: (id:  string) => [...queryKeys.inventory.details(), _id] as const, _status:  () => [...queryKeys.inventory.all, 'status'] as const,
    alerts: () => [...queryKeys.inventory.all, 'alerts'] as const,
    movements: () => [...queryKeys.inventory.all, 'movements'] as const
  },
  
  // Product queries
  products: {
    all: ['products'] as const,
    lists: () => [...queryKeys.products.all, 'list'] as const,
    list: (filters:  Record<string, _any>) => [...queryKeys.products.lists(), _filters] as const, _details:  () => [...queryKeys.products.all, 'detail'] as const,
    detail: (id:  string) => [...queryKeys.products.details(), _id] as const, _search:  (term) => [...queryKeys.products.all, 'search', term] as const
  },
  
  // Performance queries
  performance: {
    all: ['performance'] as const,
    analytics: () => [...queryKeys.performance.all, 'analytics'] as const,
    realtime: () => [...queryKeys.performance.all, 'realtime'] as const,
    health: () => [...queryKeys.performance.all, 'health'] as const
  }
} as const

// ============================================================================
// ADVANCED CACHING UTILITIES
// ============================================================================

/**
 * Create optimized query configuration
 */
export function createOptimizedQuery<TData = unknown, TError = Error>(key:  QueryKey, _queryFn:  () => Promise<TData>,
  options: {
    staleTime?: keyof typeof CACHE_CONFIG.staleTime
    cacheTime?: keyof typeof CACHE_CONFIG.cacheTime
    refetchInterval?: number
    enabled?: boolean
    retry?: boolean
  } = {}
): UseQueryOptions<TData, TError> {
  const {
    staleTime = 'normal': _staleTime = 'normal', cacheTime = 'medium': _cacheTime = 'medium', refetchInterval: _refetchInterval, enabled = true: _enabled = true, retry = true: _retry = true} = options
  return {
    queryKey: key,
    queryFn,
    staleTime: CACHE_CONFIG.staleTime[staleTime],
    cacheTime: CACHE_CONFIG.cacheTime[cacheTime],
    refetchInterval,
    enabled,
    retry: retry ? CACHE_CONFIG.retry.times : false,
    retryDelay: CACHE_CONFIG.retry.delay,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchIntervalInBackground: false
  }
}

/**
 * Optimistic update utilities
 */
export class OptimisticUpdateManager {
  private queryClient: QueryClient

  constructor(queryClient:  QueryClient) {
    this.queryClient = queryClient
  }

  /**
   * Perform optimistic update with rollback capability
   */
  async performOptimisticUpdate<TData, _TVariables>(
    queryKey:  QueryKey, _mutationFn:  (variables) => Promise<TData>,
    variables: TVariables,
    options: {
      updater?: (oldData:  TData | undefined, _variables:  TVariables) => TData
      onError?: (error:  Error, _variables:  TVariables, _context:  unknown) => void
      onSuccess?: (data:  TData, _variables:  TVariables, _context:  unknown) => void
      successMessage?: string
      errorMessage?: string
    } = {}
  ): Promise<TData> {
    const {
      updater: _updater, onError: _onError, onSuccess: _onSuccess, successMessage = JAPANESE_CACHE_MESSAGES.optimistic.success: _successMessage = JAPANESE_CACHE_MESSAGES.optimistic.success, errorMessage = JAPANESE_CACHE_MESSAGES.optimistic.failed: _errorMessage = JAPANESE_CACHE_MESSAGES.optimistic.failed} = options

    // Show optimistic loading state
    toast.loading(_JAPANESE_CACHE_MESSAGES.optimistic.updating)

    try {
      // Cancel any outgoing refetches
      await this.queryClient.cancelQueries({ queryKey })

      // Snapshot the previous value
      const previousData =  this.queryClient.getQueryData<TData>(queryKey)

      // Optimistically update
      if (updater && previousData) {
        this.queryClient.setQueryData<TData>(queryKey, _updater(previousData, _variables))
      }

      // Perform the mutation
      const result =  await mutationFn(variables)

      // Update with actual result
      this.queryClient.setQueryData<TData>(queryKey, _result)

      // Show success message
      toast.dismiss()
      toast.success(successMessage)

      // Call success callback
      onSuccess?.(result, _variables, { previousData })

      return result

    } catch (error) {
      // Rollback on error
      toast.dismiss()
      toast.error(errorMessage)

      // Restore previous data
      if (this.queryClient.getQueryData(queryKey)) {
        await this.queryClient.invalidateQueries({ queryKey })
      }

      // Call error callback
      onError?.(error as Error, _variables, { previousData:  this.queryClient.getQueryData(queryKey) })

      throw error
    }
  }

  /**
   * Batch optimistic updates
   */
  async performBatchOptimisticUpdates<TData, _TVariables>(
    updates:  Array<{
      queryKey) => Promise<TData>
      variables: TVariables
      updater?: (oldData:  TData | undefined, _variables:  TVariables) => TData
    }>
  ): Promise<TData[]> {
    toast.loading(_`${updates.length}件の更新を実行中...`)

    try {
      // Cancel queries for all updates
      await Promise.all(
        updates.map(update => this.queryClient.cancelQueries({ queryKey:  update.queryKey }))
      )

      // Store previous data
      const previousDataMap = new Map<QueryKey, _TData | undefined>()
      updates.forEach(update = > {
        const _previousData , _previousData)

        // Apply optimistic update
        if (update.updater && previousData) {
          this.queryClient.setQueryData<TData>(
            update.queryKey, _update.updater(previousData, _update.variables)
          )
        }
      })

      // Execute mutations in parallel
      const results =  await Promise.all(
        updates.map(update , index) => {
        this.queryClient.setQueryData<TData>(updates[index].queryKey, _result)
      })

      toast.dismiss()
      toast.success(`${updates.length}件の更新が完了しました`)

      return results

    } catch (error) {
      // Rollback all changes
      toast.dismiss()
      toast.error('一括更新に失敗しました')
      // Restore previous data
      updates.forEach(update = > {
        const _previousData , _previousData)
        }
      })

      throw error
    }
  }
}

// ============================================================================
// SERVICE-SPECIFIC CACHE STRATEGIES
// ============================================================================

/**
 * Service management cache strategies
 */
export class ServiceCacheManager {
  private queryClient:  QueryClient
  private optimisticManager, _any> =  {}) {
    return useQuery(
      createOptimizedQuery(
        queryKeys.services.list(filters), async () => {
          const supabase = createClient()
          const { data:  _data, _error:  _error} = await supabase
            .from('services')
            .select('*')
            .eq('is_active', _true)
            .order('display_order', { ascending:  true })
          if (error) throw error
          return data
        }, {
          staleTime:  'normal', _cacheTime:  'long', _refetchInterval:  CACHE_CONFIG.refetchInterval.services
        }
      )
    )
  }

  /**
   * Optimistic service update
   */
  useServiceUpdate() {
    return useMutation({
      mutationFn, _data }:  { id, _data:  Record<string, _unknown> }) => {
        const supabase = createClient()
        const { data:  _result, _error:  _error} = await supabase
          .from('services')
          .update(data)
          .eq('id', _id)
          .select()
          .single()
        
        if (error) throw error
        return result
      }, _onMutate:  async ({ id, _data }) => {
        // Optimistic update
        await this.optimisticManager.performOptimisticUpdate(queryKeys.services.detail(id), async () => data,
          data,
          {
            updater: (oldData, _variables) => ({ ...oldData, _...variables }), _successMessage:  'サービスを更新しました', _errorMessage:  'サービスの更新に失敗しました'
          }
        )
      }, _onSuccess:  () => {
        // Invalidate related queries
        this.queryClient.invalidateQueries({ queryKey:  queryKeys.services.lists() })
      }
    })
  }
}

/**
 * Inventory management cache strategies
 */
export class InventoryCacheManager {
  private queryClient, async () => {
          const supabase = createClient()
          const { data:  _data, _error:  _error} = await supabase
            .rpc('get_inventory_status_optimized')
          if (error) throw error
          return data
        }, {
          staleTime:  'fast', _cacheTime:  'short', _refetchInterval:  CACHE_CONFIG.refetchInterval.inventory
        }
      )
    )
  }

  /**
   * Optimistic stock update
   */
  useStockUpdate() {
    return useMutation({
      mutationFn) => {
        const supabase = createClient()
        const { data:  _data, _error:  _error} = await supabase
          .rpc('update_inventory_stock_optimized', {
            product_id_param:  variables.productId, _quantity_change:  variables.quantityChange, _movement_type_param:  variables.movementType, _notes_param:  variables.notes
          })
        
        if (error) throw error
        return data[0]
      }, _onMutate:  async (variables) => {
        // Optimistic stock update
        const inventoryKey = queryKeys.inventory.status()
        
        await this.queryClient.cancelQueries({ queryKey:  inventoryKey })
        const previousData = this.queryClient.getQueryData(inventoryKey)
        
        // Update inventory optimistically
        this.queryClient.setQueryData(inventoryKey, _(old:  unknown[]) => {
          if (_!old) return old
          
          return old.map(item = > {
            if (item.product_id , _current_stock:  newStock, _stock_status:  newStock <= 0 ? '在庫切れ' , _onError:  (err, _variables, context) => {
        // Rollback on error
        if (context?.previousData) {
          this.queryClient.setQueryData(queryKeys.inventory.status(), _context.previousData)
        }
        
        toast.dismiss()
        toast.error('在庫更新に失敗しました')
      }, _onSuccess:  (data) => {
        toast.dismiss()
        toast.success('在庫を更新しました')
        // Invalidate related queries
        this.queryClient.invalidateQueries({ queryKey:  queryKeys.inventory.all })
        this.queryClient.invalidateQueries({ queryKey) => {
        return this.optimisticManager.performBatchOptimisticUpdates(updates.map(update => ({
            queryKey:  queryKeys.inventory.detail(update.productId), _mutationFn:  async () => {
              const supabase = createClient()
              const { data:  _data, _error:  _error} = await supabase
                .rpc('update_inventory_stock_optimized', {
                  product_id_param:  update.productId, _quantity_change:  update.quantityChange, _movement_type_param:  update.movementType, _notes_param:  update.notes
                })
              
              if (error) throw error
              return data[0]
            }, _variables:  update, _updater:  (oldData, _variables) => ({
              ...oldData, _current_stock:  (oldData?.current_stock || 0) + variables.quantityChange
            })
          }))
        )
      }, _onSuccess:  () => {
        // Invalidate all inventory-related queries
        this.queryClient.invalidateQueries({ queryKey:  queryKeys.inventory.all })
        this.queryClient.invalidateQueries({ queryKey) => {
      this.performCleanup()
    }, _intervalMs)
  }

  /**
   * Stop automatic garbage collection
   */
  stopAutoCleanup():  void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
  }

  /**
   * Perform cache cleanup
   */
  performCleanup(), _inactive queries older than 1 hour
      if (isStale && isInactive && ageMs > 60 * 60 * 1000) {
        cache.remove(query)
        removedCount++
      }
    })

    if (removedCount > 0) {
      logger.info(`[キャッシュ] ${removedCount}個の古いクエリを削除しました`)
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStats():  {
    totalQueries, query) => {
      const dataSize = JSON.stringify(query.state.data || {}).length
      return total + dataSize
    }, _0)

    return {
      totalQueries, _activeQueries, _staleQueries, _memoryUsage:  Math.round(memoryUsage / 1024) // KB
    }
  }
}

// ============================================================================
// EXPORT PUBLIC API
// ============================================================================

// Create global instances
export const createCacheManagers = (queryClient) => ({
  service: new ServiceCacheManager(queryClient),
  inventory: new InventoryCacheManager(queryClient),
  garbageCollector: new CacheGarbageCollector(queryClient)
})

export {
  ServiceCacheManager,
  InventoryCacheManager,
  OptimisticUpdateManager,
  CacheGarbageCollector
}

const cacheOptimizationConfig = {
  queryKeys,
  createOptimizedQuery,
  createCacheManagers,
  CACHE_CONFIG,
  JAPANESE_CACHE_MESSAGES
}

export default cacheOptimizationConfig