/**
 * Optimized Database Queries - SalonX Performance Enhancement
 * 
 * Critical Performance Optimizations:
 * - Single-query dashboard metrics (instead of 6 sequential queries)
 * - PostgreSQL functions for complex calculations
 * - Connection pooling and query batching
 * - Efficient joins and indexing hints
 * - Sub-200ms response time targets
 * 
 * Agent Gamma Performance Optimization
 */

import { createClient } from '@/lib/supabase/client
const supabase = createClient()

// ============================================================================
// PERFORMANCE MONITORING UTILITIES
// ============================================================================

interface QueryPerformanceMetrics {
  queryName:  string
  duration, _queryFn:  () => Promise<T>
): Promise<T> {
  const startTime = performance.now()
  
  return queryFn().then(result => {
    const duration = performance.now() - startTime
    
    // Log performance metrics
    const metrics:  QueryPerformanceMetrics = {
      queryName, _duration:  Math.round(duration * 100) / 100, _timestamp:  new Date().toISOString(), _cacheHit:  false, _// Would be determined by React Query
      rowCount:  Array.isArray(result) ? result.length , _error)
    throw error
  })
}

/**
 * Get recent query performance metrics
 */
export function _getQueryPerformanceMetrics():  QueryPerformanceMetrics[] {
  return [...queryPerformanceLog].reverse() // Most recent first
}

// ============================================================================
// OPTIMIZED DASHBOARD METRICS
// ============================================================================

export interface _OptimizedDashboardMetrics {
  todaySales, async () => {
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    // Use PostgreSQL function for efficient calculation
    const { data:  _data, _error:  _error} = await supabase.rpc('get_dashboard_metrics_optimized', {
      current_date:  today, _previous_date:  yesterday
    })
    
    if (error) {
      logger.error('Dashboard metrics query error, _error)
      throw new Error(`Dashboard metrics failed:  ${error.message}`)
    }
    
    if (!data || data.length === 0) {
      throw new Error('No dashboard metrics data returned')
    }
    
    const metrics = data[0]
    
    // Calculate trends
    const calculateTrend = (current, _previous:  number), _previous:  number), _change:  calculateChange(metrics.today_sales || 0, _metrics.yesterday_sales || 0), _trend:  calculateTrend(metrics.today_sales || 0, _metrics.yesterday_sales || 0)
      }, todayBookings:  {
        value, _change:  calculateChange(metrics.today_bookings || 0, _metrics.yesterday_bookings || 0), _trend:  calculateTrend(metrics.today_bookings || 0, _metrics.yesterday_bookings || 0)
      }, newClients:  {
        value, _change:  calculateChange(metrics.today_new_clients || 0, _metrics.yesterday_new_clients || 0), _trend:  calculateTrend(metrics.today_new_clients || 0, _metrics.yesterday_new_clients || 0)
      }, averageSpend:  {
        value, _change:  calculateChange(metrics.today_avg_spend || 0, _metrics.yesterday_avg_spend || 0), _trend:  calculateTrend(metrics.today_avg_spend || 0, _metrics.yesterday_avg_spend || 0)
      }, _queryTime:  performance.now() // Will be overridden by trackQueryPerformance
    }
  })
}

// ============================================================================
// OPTIMIZED STAFF QUERIES
// ============================================================================

/**
 * Raw staff capacity data from database function
 */
interface _StaffCapacityData {
  staff_id, async () => {
    const today = new Date().toISOString().split('T')[0]
    // Single query with all needed data
    const { data:  _data, _error:  _error} = await supabase.rpc('get_staff_capacity_optimized', {
      target_date:  today
    })
    
    if (error) {
      logger.error('Staff capacity query error, _error)
      throw new Error(`Staff capacity failed:  ${error.message}`)
    }
    
    const staffMembers) => ({
      id:  staff.staff_id, _name:  staff.staff_name, _role:  staff.staff_role, _status:  staff.current_status, _bookedSlots:  staff.booked_slots || 0, _totalSlots:  staff.total_slots || 8, _utilization:  staff.utilization_percent || 0, _isActive:  staff.is_active || false, _todayAppointments:  staff.today_appointments || 0, _todayRevenue:  staff.today_revenue || 0
    }))
    
    return {
      staffMembers, _totalActive:  staffMembers.filter(s => s.isActive).length, _queryTime:  0 // Will be set by performance tracker
    }
  })
}

// ============================================================================
// BATCH QUERY OPTIMIZATION
// ============================================================================

/**
 * Batch multiple queries for improved performance
 */
export async function executeBatchQueries<T extends Record<string, _unknown>>(
  queries:  Record<keyof T, _() => Promise<unknown>>
): Promise<T> {
  const startTime = performance.now()
  
  try {
    // Execute all queries in parallel
    const queryPromises =  Object.entries(queries).map(async ([key, _queryFn]) => {
      const result = await queryFn()
      return [key, _result]
    })
    
    const results = await Promise.all(queryPromises)
    const batchResult = Object.fromEntries(results) as T
    
    const duration = performance.now() - startTime
    logger.info(`[Performance] Batch query completed in ${duration.toFixed(2)}ms`)
    
    return batchResult
  } catch (error) {
    const duration = performance.now() - startTime
    logger.error(`[Performance] Batch query failed after ${duration.toFixed(2)}ms: `, _error)
    throw error
  }
}

// ============================================================================
// CACHING OPTIMIZATION
// ============================================================================

interface CacheEntry<T> {
  data:  T
  timestamp, _CacheEntry<unknown>>()

/**
 * Simple in-memory cache for frequently accessed data
 */
export function withCache<T>(
  key:  string, _queryFn:  () => Promise<T>,
  ttlMs: number = 60000 // 1 minute default
): Promise<T> {
  return trackQueryPerformance(_`${key}-cached`, async () => {
    const now = Date.now()
    const cachedEntry =  queryCache.get(key)
    
    // Return cached data if still valid
    if (cachedEntry && (now - cachedEntry.timestamp) < cachedEntry.ttl) {
      logger.info(`[Performance] Cache hit for ${key}`)
      return cachedEntry.data
    }
    
    // Fetch fresh data
    const _data , {
      data, _timestamp:  now, _ttl:  ttlMs
    })
    
    // Clean up old entries (keep cache size reasonable)
    if (queryCache.size > 50) {
      const entries = Array.from(queryCache.entries())
      entries.sort(([, _a], _[, _b]) => a.timestamp - b.timestamp)
      
      // Remove oldest 10 entries
      for (const i = 0; i < 10; i++) {
        queryCache.delete(entries[i][0])
      }
    }
    
    logger.info(`[Performance] Cache miss for ${key}, data refreshed`)
    return data
  })
}

// ============================================================================
// PERFORMANCE CONFIGURATION
// ============================================================================

export const _PERFORMANCE_TARGETS = {
  dashboardMetrics: 200,  // <200ms
  staffCapacity: 150,     // <150ms  
  appointmentsList: 100,  // <100ms
  clientSearch: 100,      // <100ms
  realtimeLatency: 500,   // <500ms
} as const

/**
 * Check if query performance meets targets
 */
export function _validatePerformance(queryName: string, duration: number): boolean {
  const target = PERFORMANCE_TARGETS[queryName as keyof typeof PERFORMANCE_TARGETS]
  
  if (!target) {
    logger.warn(`[Performance] No target defined for query: ${queryName}`)
    return true
  }
  
  const meetsTarget = duration <= target
  
  if (!meetsTarget) {
    logger.warn(
      `[Performance] ${queryName} exceeded target: ${duration}ms > ${target}ms (${Math.round((duration / target - 1) * 100)}% over)`
    )
  }
  
  return meetsTarget
}

const optimizedQueriesApi = {
  getOptimizedDashboardMetrics,
  getOptimizedStaffCapacity,
  executeBatchQueries,
  withCache,
  trackQueryPerformance,
  getQueryPerformanceMetrics,
  PERFORMANCE_TARGETS,
  validatePerformance
}

export default optimizedQueriesApi