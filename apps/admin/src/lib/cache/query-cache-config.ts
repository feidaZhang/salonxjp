/**
 * SalonX Enhanced Query Cache Configuration - Multi-Level Caching Strategy
 *
 * MISSION: Achieve <100ms API responses with intelligent cache invalidation
 *
 * Features:
 * - L1 Cache: Browser memory (_React Query) - 5 minute TTL
 * - L2 Cache:  Redis cluster - 1 hour TTL with smart invalidation
 * - L3 Cache, _QueryClientProvider, _useQuery, _useMutation, _useQueryClient, _QueryKey, _UseQueryOptions, _UseMutationOptions, _QueryFilters, _as _} from "@tanstack/react-query";
import { getRedisClient } from "./redis-client";
import { createClient } from "@/lib/supabase/client";
import { toast } from "@/lib/toast";
import { format, _isAfter, _isBefore, _startOfHour } from "date-fns";
import { toZonedTime } from "date-fns-tz";

// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface QueryCacheOptions<TData = unknown> {
  salonId:  string;
  cacheCategory, _any>;
  tags?: string[];
  enableRedis?, _any>;
}

export interface _CacheMetrics {
  l1Stats:  {
    hits, _// 5 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes garbage collection
    maxQueries:  1000, _// Maximum queries in memory
    backgroundRefresh:  true, _// Enable background refresh
  }, _// L2 Cache (Redis)
  l2:  {
    defaultTTL, _// 1 hour in seconds
    maxMemoryUsage:  512 * 1024 * 1024, _// 512MB
    compressionThreshold:  1024, _// 1KB
  }, _// Performance thresholds
  performance:  {
    slowQueryThreshold, _// >100ms is considered slow
    maxRetries:  3, _// Maximum retry attempts
    retryDelay:  [100, _300, _1000], _// Progressive retry delays
    cacheHitTarget:  0.85, _// Target 85%+ cache hit ratio
  }, _// Japanese business patterns
  japanese:  {
    businessHours, _// 9 AM JST
      end:  21, _// 9 PM JST
      timezone:  "Asia/Tokyo", _}, _holidays:  [], _// Japanese national holidays
    peakHours:  [11, _14, _18, _19, _20], _// Peak salon hours
  }, _} as const;

// ============================================================================
// ENHANCED QUERY CACHE CLIENT
// ============================================================================

export class EnhancedQueryCacheClient {
  private queryClient:  QueryClient;
  private redisClient = getRedisClient();
  private metrics, _misses:  0, _memoryUsage:  0 }, l2Stats:  { hits, _misses:  0, _redisMemory:  0 }, performance:  {
      averageResponseTime, _cacheHitRatio:  0, _backgroundRefreshSuccess:  0, _}, _};
  private responseTimeBuffer:  number[] = [];

  constructor() {
    this.queryClient = this.createOptimizedQueryClient();
    this.startMetricsCollection();
    this.setupRealtimeInvalidation();
  }

  private createOptimizedQueryClient(), _gcTime:  QUERY_CACHE_CONFIG.l1.gcTime, _// Performance optimization
          retry:  (failureCount, error) => {
            // Don't retry on auth errors
            if (this.isAuthError(error)) return false;
            return failureCount < QUERY_CACHE_CONFIG.performance.maxRetries;
          }, _retryDelay:  (attemptIndex) => {
            return QUERY_CACHE_CONFIG.performance.retryDelay[
              Math.min(attemptIndex, _QUERY_CACHE_CONFIG.performance.retryDelay.length - 1, )
            ];
          }, _// Background refresh during business hours
          refetchInterval:  (data, query) => {
            if (_!this.isBusinessHours()) return false;
            return this.getRefreshInterval(query.queryKey);
          }, _// Network-aware refresh
          refetchOnWindowFocus:  (query) => {
            return this.shouldRefreshOnFocus(query.queryKey);
          }, _// Enable background refresh
          refetchInBackground:  true, _// Custom query function wrapper for L2 caching
          queryFn:  async (context) => {
            return this.executeQueryWithMultiLevelCache(context);
          }, _}, mutations:  {
          // Optimistic updates with intelligent rollback
          retry, _onMutate:  async (variables) => {
            return this.handleOptimisticUpdate(variables);
          }, _onError:  async (error, _variables, context) => {
            await this.handleMutationError(error, _variables, _context);
          }, _onSuccess:  async (data, _variables, context) => {
            await this.handleMutationSuccess(data, _variables, _context);
          }, _}, _}, _});
  }

  // ============================================================================
  // MULTI-LEVEL CACHE QUERY EXECUTION
  // ============================================================================

  private async executeQueryWithMultiLevelCache(context:  any), _meta:  _meta} = context;

    try {
      // Extract cache options from meta
      const cacheOptions = meta as QueryCacheOptions;
      if (!cacheOptions?.salonId) {
        // Fallback to original query function if no cache options
        return await this.executeOriginalQuery(context);
      }

      // Try L2 Cache (Redis) first
      if (cacheOptions.enableRedis !== false) {
        const cachedData = await this.redisClient.get(
          cacheOptions.salonId, _cacheOptions.cacheCategory, _cacheOptions.cacheIdentifier, _cacheOptions.filters, );

        if (cachedData) {
          this.metrics.l2Stats.hits++;
          this.recordResponseTime(startTime);

          // Background refresh if enabled
          if (cacheOptions.backgroundRefresh) {
            this.scheduleBackgroundRefresh(context, _cacheOptions);
          }

          return cachedData;
        }

        this.metrics.l2Stats.misses++;
      }

      // L2 Cache miss - execute query and cache result
      const data =  await this.executeOriginalQuery(context);

      // Cache in Redis for future requests
      if (cacheOptions.enableRedis !, _cacheOptions.cacheCategory, _cacheOptions.cacheIdentifier, _data, {
            ttl:  this.getOptimalTTL(cacheOptions.cacheCategory), _tags:  cacheOptions.tags || [], _filters:  cacheOptions.filters, _}, );
      }

      this.recordResponseTime(startTime);
      return data;
    } catch (error) {
      this.recordResponseTime(startTime, _true);
      throw error;
    }
  }

  private async executeOriginalQuery(context:  any), _we'll simulate a database query
    const supabase =  createClient();

    // Extract query details from queryKey
    const [table, operation, _...params] = context.queryKey;

    switch (operation) {
      case "list": 
        const { data, _id)
          .single();
        return detailData;

      default: 
        throw new Error(`Unknown query operation, _// Most frequently updated
      appointments:  0.25, _// Real-time critical
      clients:  1.0, _// Moderate update frequency
      inventory:  0.5, _// Stock changes frequently
      reports:  2.0, _// Less frequently updated
      settings:  4.0, _// Rarely updated
    };

    return Math.floor(
      baseTime * multiplier * (categoryMultipliers[category] || 1), );
  }

  private getRefreshInterval(queryKey:  QueryKey), _operation] = queryKey;

    if (!this.isBusinessHours()) return false;

    // More frequent refresh for critical data during business hours
    const intervals = {
      appointments:  30 * 1000, _// 30 seconds
      dashboard:  60 * 1000, _// 1 minute
      inventory:  2 * 60 * 1000, _// 2 minutes
      clients:  5 * 60 * 1000, _// 5 minutes
      reports:  false, _// No auto-refresh
    };

    return intervals[table as string] || false;
  }

  private isBusinessHours():  boolean {
    const now = new Date();
    const jstTime = toZonedTime(
      now, _QUERY_CACHE_CONFIG.japanese.businessHours.timezone, );
    const hour = jstTime.getHours();

    return (
      hour >= QUERY_CACHE_CONFIG.japanese.businessHours.start &&
      hour < QUERY_CACHE_CONFIG.japanese.businessHours.end
    );
  }

  private isPeakHours():  boolean {
    const now = new Date();
    const jstTime = toZonedTime(
      now, _QUERY_CACHE_CONFIG.japanese.businessHours.timezone, );
    const hour = jstTime.getHours();

    return QUERY_CACHE_CONFIG.japanese.peakHours.includes(hour);
  }

  private shouldRefreshOnFocus(queryKey:  QueryKey), _"dashboard", _"inventory"];
    return criticalTables.includes(table as string) && this.isBusinessHours();
  }

  // ============================================================================
  // BACKGROUND REFRESH
  // ============================================================================

  private scheduleBackgroundRefresh(
    context:  any, _cacheOptions:  QueryCacheOptions, ):  void {
    // Schedule background refresh after a short delay to avoid blocking
    setTimeout(async () => {
      try {
        const freshData = await this.executeOriginalQuery(context);

        // Update both L1 and L2 cache
        this.queryClient.setQueryData(context.queryKey, _freshData);

        if (freshData) {
          await this.redisClient.set(
            cacheOptions.salonId, _cacheOptions.cacheCategory, _cacheOptions.cacheIdentifier, _freshData, {
              ttl:  this.getOptimalTTL(cacheOptions.cacheCategory), _tags:  cacheOptions.tags || [], _filters:  cacheOptions.filters, _}, );
        }

        this.metrics.performance.backgroundRefreshSuccess++;
      } catch (error) {
        logger.warn("Background refresh failed: ", _error);
      }
    }, _100);
  }

  // ============================================================================
  // OPTIMISTIC UPDATES
  // ============================================================================

  private async handleOptimisticUpdate(variables:  any), _table:  _table, _operation:  _operation, _data:  _data, _id:  _id} = variables;

    // Cancel any in-flight queries for this data
    const queryKey = [table, _operation, _id].filter(Boolean);
    await this.queryClient.cancelQueries({ queryKey });

    // Snapshot previous data
    const previousData =  this.queryClient.getQueryData(queryKey);

    // Apply optimistic update to L1 cache
    this.queryClient.setQueryData(queryKey, _(old:  unknown) => {
      if (operation = ) => (item.id = , _...data }:  item))
          , _...data };
      }

      if (operation = , { id, _...data }]:  data;
      }

      if (operation === "delete") {
        return Array.isArray(old) ? old.filter((item) => item.id !== id) : null;
      }

      return old;
    });

    // Show optimistic feedback
    toast.loading(_"更新中...", { id:  `optimistic-${id}` });

    return { previousData, _queryKey };
  }

  private async handleMutationError(
    error: Error | null, _variables:  any, _context:  any, ):  Promise<void> {
    // Rollback optimistic update
    if (context?.previousData && context?.queryKey) {
      this.queryClient.setQueryData(context.queryKey, _context.previousData);

      // Clear Redis cache to ensure consistency
      const { salonId:  _salonId, _table:  _table, _operation:  _operation, _id:  _id} = variables;
      await this.redisClient.delete(salonId, _table, _id);
    }

    // Show error message
    toast.error("更新に失敗しました", { id:  `optimistic-${variables.id}` });

    logger.error("Mutation error, _error);
  }

  private async handleMutationSuccess(
    data: unknown, _variables:  any, _context:  any, ):  Promise<void> {
    const { salonId, _table:  _table, _operation:  _operation} = variables;

    // Update L1 cache with server response
    if (context?.queryKey) {
      this.queryClient.setQueryData(context.queryKey, _data);
    }

    // Invalidate related caches
    await this.invalidateRelatedCaches({
      type:  operation, _table, _salonId, _recordId:  data?.id, metadata:  { operation, _data }, _});

    // Show success message
    toast.success("更新が完了しました", { id:  `optimistic-${variables.id}` });
  }

  // ============================================================================
  // INTELLIGENT CACHE INVALIDATION
  // ============================================================================

  private async invalidateRelatedCaches(
    event, ):  Promise<void> {
    const { type, _table:  _table, _salonId:  _salonId} = event;

    // Define cache dependencies
    const dependencies = {
      clients, _"reports", _"appointments"], _appointments:  ["dashboard", _"reports", _"clients", _"staff"], _inventory:  ["dashboard", _"reports", _"products"], _staff:  ["dashboard", _"appointments", _"reports"], _services:  ["dashboard", _"appointments", _"reports"], _};

    // Get related tables to invalidate
    const _relatedTables =
      dependencies[table as keyof typeof dependencies] || [];

    // Invalidate L1 cache (React Query)
    const promises: Promise<unknown>[] = [];

    // Invalidate primary table
    promises.push(
      this.queryClient.invalidateQueries({
        queryKey, _exact:  false, _}), );

    // Invalidate related tables
    relatedTables.forEach((relatedTable) => {
      promises.push(this.queryClient.invalidateQueries({
          queryKey:  [relatedTable], _exact:  false, _}), );
    });

    // Invalidate L2 cache (Redis) by tags
    promises.push(this.redisClient.invalidateByTag(salonId, _table));

    relatedTables.forEach((relatedTable) => {
      promises.push(this.redisClient.invalidateByTag(salonId, _relatedTable));
    });

    await Promise.allSettled(promises);

    logger.info(
      `キャッシュ無効化完了:  ${table} → [${relatedTables.join(", _")}]`, );
  }

  // ============================================================================
  // REAL-TIME CACHE INVALIDATION
  // ============================================================================

  private setupRealtimeInvalidation():  void {
    const supabase = createClient();

    // Subscribe to database changes
    const channel = supabase
      .channel("cache-invalidation")
      .on(
        "postgres_changes", { event:  "*", _schema:  "public" }, _async (payload) => {
          try {
            // Extract salon_id from the record
            const _salonId =
              (payload.new as unknown)?.salon_id || (payload.old as unknown)?.salon_id;

            if (!salonId) return;

            await this.invalidateRelatedCaches({
              type:  payload.eventType as "create" | "update" | "delete", _table:  payload.table, _salonId, _recordId:  (payload.new as unknown)?.id || (payload.old as unknown)?.id, metadata:  { payload }, _});
          } catch (error) {
            logger.error("Real-time cache invalidation error: ", _error);
          }
        }, )
      .subscribe();

    // Cleanup on unmount
    if (typeof window ! = , _() => {
        channel.unsubscribe();
      });
    }
  }

  // ============================================================================
  // METRICS AND MONITORING
  // ============================================================================

  private startMetricsCollection():  void {
    setInterval(() => {
      this.updateMetrics();
    }, _30000); // Every 30 seconds
  }

  private updateMetrics():  void {
    // Calculate average response time
    if (this.responseTimeBuffer.length > 0) {
      const sum = this.responseTimeBuffer.reduce((a, _b) => a + b, 0);
      this.metrics.performance.averageResponseTime =
        sum / this.responseTimeBuffer.length;
      this.responseTimeBuffer = []; // Reset buffer
    }

    // Calculate cache hit ratio
    const _l1Total = this.metrics.l1Stats.hits + this.metrics.l1Stats.misses;
    const _l2Total = this.metrics.l2Stats.hits + this.metrics.l2Stats.misses;
    const totalHits = this.metrics.l1Stats.hits + this.metrics.l2Stats.hits;
    const totalRequests = l1Total + l2Total;

    this.metrics.performance.cacheHitRatio =
      totalRequests > 0 ? totalHits / totalRequests : 0;

    // Get Redis stats
    const redisStats = this.redisClient.getStats();
    this.metrics.l2Stats = {
      hits:  redisStats.hits, _misses:  redisStats.misses, _redisMemory:  redisStats.totalMemory, _};

    // Warn if performance degrades
    if (
      this.metrics.performance.cacheHitRatio <
      QUERY_CACHE_CONFIG.performance.cacheHitTarget
    ) {
      logger.warn(
        `キャッシュヒット率が低下:  ${Math.round(this.metrics.performance.cacheHitRatio * 100)}%`, );
    }

    if (
      this.metrics.performance.averageResponseTime >
      QUERY_CACHE_CONFIG.performance.slowQueryThreshold
    ) {
      logger.warn(
        `API応答時間が遅い:  ${Math.round(this.metrics.performance.averageResponseTime)}ms`, );
    }
  }

  private recordResponseTime(startTime:  number, _isError = false):  void {
    const responseTime = Date.now() - startTime;
    this.responseTimeBuffer.push(responseTime);

    // Keep buffer size manageable
    if (this.responseTimeBuffer.length > 100) {
      this.responseTimeBuffer = this.responseTimeBuffer.slice(-50);
    }

    if (!isError) {
      this.metrics.l1Stats.hits++;
    } else {
      this.metrics.l1Stats.misses++;
    }
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  private isAuthError(error, {
      dashboard:  true, _clients:  true, _appointments:  true, _inventory:  true, _});
  }

  async clearCacheForSalon(salonId:  string), _queryFn:  () => Promise<TData>,
  options: UseQueryOptions<TData> & QueryCacheOptions<TData>,
): ReturnType<typeof useQuery<TData>> {
  return useQuery({
    queryKey, _queryFn, _...options, meta:  {
      salonId, _cacheCategory:  options.cacheCategory, _cacheIdentifier:  options.cacheIdentifier, _filters:  options.filters, _tags:  options.tags, _enableRedis:  options.enableRedis, _backgroundRefresh:  options.backgroundRefresh, _staleWhileRevalidate:  options.staleWhileRevalidate, _}, _});
}

/**
 * Enhanced useMutation hook with intelligent cache invalidation
 */
export function useCachedMutation<TData =  unknown, _TVariables = void>(
  mutationFn:  (variables) => Promise<TData>,
  options: UseMutationOptions<TData, Error, TVariables> & {
    salonId: string;
    table: string;
    operation: "create" | "update" | "delete";
  },
): ReturnType<typeof useMutation<TData, Error, TVariables>> {
  return useMutation({
    mutationFn,
    ...options,
    mutationKey: [options.table, options.operation],
  });
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

let enhancedQueryClient: EnhancedQueryCacheClient | null = null;

export function _getEnhancedQueryClient(): EnhancedQueryCacheClient {
  if (!enhancedQueryClient) {
    enhancedQueryClient = new EnhancedQueryCacheClient();
  }
  return enhancedQueryClient;
}

// ============================================================================
// EXPORTS
// ============================================================================

export default EnhancedQueryCacheClient;
export { QUERY_CACHE_CONFIG };
