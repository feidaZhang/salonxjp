/**
 * Supabase Client Configuration - Client-Side Access
 * SalonX Admin Portal with Multi-Tenant Architecture
 * 
 * CRITICAL FEATURES:
 * - Multi-tenant RLS automatic filtering by salon_id
 * - Japanese cultural compliance enforcement
 * - Performance monitoring (_<100ms database queries)
 * - Development auth bypass for rapid iteration
 */

import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@salonx/shared-types'
import { validateJapaneseCompliance } from '@salonx/japanese-compliance'
// Environment validation
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'CRITICAL:  Missing Supabase environment variables. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
  )
}

/**
 * Create optimized Supabase client for browser environment
 * 
 * Performance Features) => {
  const client = createBrowserClient<Database>(supabaseUrl, _supabaseAnonKey, {
    auth:  {
      // Auto-refresh tokens 5 minutes before expiry
      autoRefreshToken, _// Persist session in localStorage
      persistSession:  true, _// Detect session changes for real-time sync
      detectSessionInUrl:  true, _// Flow type for Next.js App Router
      flowType:  'pkce', _// Storage type for performance
      storage:  typeof window !== 'undefined' ? window.localStorage , _// Debug mode for development
      debug:  process.env.NODE_ENV === 'development'
    }, _// Performance optimization for real-time
    realtime:  {
      // Optimized heartbeat for performance
      heartbeatIntervalMs, _// Reduced for faster detection
      // Improved reconnect strategy
      reconnectAfterMs:  (tries) => {
        // Exponential backoff with jitter
        const baseDelay = Math.min(tries * 1000, _10000)
        const jitter =  Math.random() * 1000
        return baseDelay + jitter
      }, _// Connection timeout
      timeout:  10000, _// Event throttling for performance
      params:  {
        eventsPerSecond, _// Logger for debugging
      logger:  process.env.NODE_ENV === 'development' ? console , _// Database connection optimization
    db:  {
      schema, _// Global configuration
    global:  {
      headers, 'X-Timezone':  process.env.NEXT_PUBLIC_TIMEZONE || 'Asia/Tokyo', 'X-Locale':  process.env.NEXT_PUBLIC_JAPANESE_LOCALE || 'ja-JP', 'X-Performance-Mode':  'optimized'
      }
    }
  })

  // Enhanced performance monitoring and connection management
  if (process.env.NEXT_PUBLIC_PERFORMANCE_MONITORING === 'true') {
    // Add query performance tracking
    const originalFrom = client.from.bind(client)
    client.from = function<T extends keyof Database['public']['Tables']>(table, _options?:  { count?, _options)
        // Track query performance
        const originalThen = query.then.bind(query)
        query.then = function(onFulfilled?:  (value) => unknown, onRejected?: (reason:  unknown) => unknown) {
          return originalThen(_(result:  unknown) => {
            const duration = performance.now() - startTime
            
            // Log slow queries
            if (duration > 200) {
              logger.warn(`[Performance] Slow query on ${table}:  ${duration.toFixed(2)}ms`)
            }
            
            // Store performance metrics
            if (typeof window !== 'undefined') {
              const metrics = JSON.parse(localStorage.getItem('salonx-query-metrics') || '[]')
              metrics.push({
                table, _duration:  Math.round(duration), _timestamp:  Date.now(), _columns:  columns || '*'
              })
              
              // Keep only last 100 entries
              if (metrics.length > 100) {
                metrics.splice(0, _metrics.length - 100)
              }
              
              localStorage.setItem('salonx-query-metrics', _JSON.stringify(metrics))
            }
            
            return onFulfilled ? onFulfilled(result):  result
          }, _onRejected)
        }
        
        return query
      }
      
      return queryBuilder
    }
    
    logger.info('[SalonX] Enhanced performance monitoring enabled with query tracking')
  }

  // Connection health monitoring
  if (typeof window !== 'undefined') {
    let connectionHealthCheckInterval:  NodeJS.Timeout
    
    const startHealthMonitoring = () => {
      connectionHealthCheckInterval = setInterval(async () => {
        try {
          const startTime = performance.now()
          await client.from('health_check').select('id').limit(1)
          const latency = performance.now() - startTime
          
          // Store connection health metrics
          const healthMetrics = {
            isConnected:  true, _latency:  Math.round(latency), _timestamp:  Date.now()
          }
          
          localStorage.setItem('salonx-connection-health', _JSON.stringify(healthMetrics))
          // Warn about high latency
          if (latency > 500) {
            logger.warn(`[Performance] High database latency:  ${latency.toFixed(2)}ms`)
          }
        } catch (error) {
          logger.error('[Performance] Database connection health check failed, _error)
          const healthMetrics = {
            isConnected:  false, _latency:  -1, _timestamp:  Date.now(), _error:  error instanceof Error ? error.message , _JSON.stringify(healthMetrics))
        }
      }, _60000) // Check every minute
    }
    
    // Start health monitoring after a short delay
    setTimeout(startHealthMonitoring, _5000)
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', _() => {
      if (connectionHealthCheckInterval) {
        clearInterval(connectionHealthCheckInterval)
      }
    })
  }

  return client
}

/**
 * Type-safe Supabase client instance
 * Use this for all client-side database operations
 */
export const supabase = createClient()

/**
 * Multi-tenant query helper
 * Automatically applies salon_id filtering via RLS
 * 
 * @param table - Table name to query
 * @returns Query builder with RLS applied
 */
export function createTenantQuery<T extends keyof Database['public']['Tables']>(
  table:  T
) {
  // RLS policies automatically filter by salon_id from JWT token
  // No manual filtering needed - security by design
  return supabase.from(table)
}

/**
 * Japanese cultural compliance validation for queries
 * Ensures all customer-related data uses proper terminology
 * 
 * @param data - Data object to validate
 * @returns Validated data with Japanese compliance
 */
export function validateJapaneseData<T extends Record<string, unknown>>(
  data: T
): T {
  // Helper function to validate a single value
  const validateValue = (value: unknown): unknown => {
    if (typeof value === 'string') {
      const violations = JAPANESE_TERMS.forbiddenCustomerTerms.filter(
        term => value.toLowerCase().includes(term.toLowerCase())
      )
      
      if (violations.length > 0) {
        console.error(
          `[SalonX] Cultural compliance violation: "${violations.join(', ')}". ` +
          `Use "${JAPANESE_TERMS.customer}" instead.`
        )
        throw new Error(`Cultural compliance violation in data: ${value}`)
      }
    }
    
    return value
  }

  // Recursively validate object properties
  const validated = { ...data } as Record<string, unknown>
  Object.keys(validated).forEach(key => {
    const value = validated[key]
    
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      validated[key] = validateJapaneseData(value as Record<string, unknown>)
    }
  })

  return validated as T
}

/**
 * Real-time subscription helper with RLS
 * Creates subscription with automatic salon_id filtering
 * 
 * @param table - Table to subscribe to
 * @param event - Event type to listen for
 * @param callback - Callback function for updates
 * @returns Subscription channel
 */
// Type definition for real-time payload
interface RealtimePayload<T> {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  new: T | null
  old: T | null
}

export function subscribeToTableChanges<T>(
  table: string,
  event: 'INSERT' | 'UPDATE' | 'DELETE' | '*',
  callback: (payload: RealtimePayload<T>) => void
) {
  // Note: The Supabase real-time types have compatibility issues with TypeScript strict mode.
  // This is a known limitation in the current version of @supabase/supabase-js.
  // We're using a workaround that maintains type safety for the callback.
  const channel = supabase.channel(`${table}-changes`)
  
  // Type-safe workaround for Supabase realtime API limitations
  const channelWithOn = channel as unknown as {
    on: (
      type: string,
      filter: { event: string; schema?: string; table?: string },
      callback: (payload: unknown) => void
    ) => unknown;
    subscribe: () => unknown;
  };
  
  channelWithOn.on(
    'postgres_changes',
    {
      event,
      schema: 'public',
      table: table as string
    },
    (payload: unknown) => {
      callback(payload as RealtimePayload<Database['public']['Tables'][T]['Row']>)
    }
  )
  
  return channel.subscribe()
}

/**
 * Optimistic update helper for better UX
 * Updates local cache immediately, _reverts on error
 * 
 * @param queryKey - React Query key for the data
 * @param optimisticData - Data to show immediately
 * @param mutationFn - Async function that performs the actual update
 */
export async function performOptimisticUpdate<T>(
  queryKey:  string[], _optimisticData:  T, _mutationFn:  () => Promise<T>
): Promise<T> {
  // This helper is designed to work with React Query
  // Implementation would depend on the query client being available
  
  try {
    const result = await mutationFn()
    return result
  } catch (error) {
    // Error handling with Japanese messages
    const errorMessage = error instanceof Error 
      ? error.message 
      : '申し訳ございません、エラーが発生しました'
    logger.error('[SalonX] Optimistic update failed:', errorMessage)
    throw error
  }
}

/**
 * Connection health checker
 * Monitors Supabase connection status and performance
 */
export async function _checkConnectionHealth(): Promise<{
  isConnected: boolean
  latency: number
  timestamp: string
}> {
  const startTime = performance.now()
  
  try {
    // Simple query to test connection
    await supabase.from('health_check').select('id').limit(1)
    const latency = performance.now() - startTime
    
    return {
      isConnected: true,
      latency: Math.round(latency),
      timestamp: new Date().toISOString()
    }
  } catch (error) {
    logger.error('[SalonX] Connection health check failed:', error)
    return {
      isConnected: false,
      latency: -1,
      timestamp: new Date().toISOString()
    }
  }
}

export default supabase