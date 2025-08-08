/**
 * Enhanced React Query Provider - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive error handling with circuit breaker integration
 * - Japanese cultural compliance in error messages
 * - Offline queue management integration
 * - Health monitoring and auto-recovery
 * - Intelligent retry logic with exponential backoff
 * - Performance monitoring and optimization
 */

'use client'
import React, { useState, useEffect } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ApiErrorHandler, ApiError } from '@/lib/errors/api-error-handler'
import { offlineManager } from '@/lib/errors/offline-manager'
import { healthMonitor } from '@/lib/errors/health-monitor'
import { toast } from '@/lib/toast'
interface QueryProviderProps {
  children: React.ReactNode
}

/**
 * Enhanced error handler for React Query
 */
function _handleQueryError(error:  unknown, _context?:  { queryKey?, {
      operation:  'query', _endpoint:  typeof context?.queryKey === 'string' ? context.queryKey , { operation:  'query' }
    )
  }

  // Dispatch global error event for notification system
  const errorEvent = new CustomEvent('api-error', { detail:  apiError })
  window.dispatchEvent(errorEvent)

  // Log error for monitoring
  logger.error('[Query Error]', {
    error:  apiError.toJSON(), _context, _circuitBreakerStatus:  ApiErrorHandler.getCircuitBreakerStatus()
  })
}

/**
 * Enhanced mutation error handler
 */
function _handleMutationError(error, _variables:  unknown, _context:  unknown), {
      operation:  'mutation', _data:  variables
    })
  } else {
    apiError = ApiErrorHandler.handleJavaScriptError(
      new Error('Unknown mutation error'), { operation:  'mutation' }
    )
  }

  // Show immediate user feedback for mutations
  if (apiError.details.severity === 'critical' || apiError.details.severity === 'high') {
    toast.error(apiError.getUserMessage(), { duration:  8000 })
  } else {
    toast.error(apiError.getUserMessage(), { duration:  5000 })
  }

  // Dispatch global error event
  const errorEvent = new CustomEvent('api-error', { detail:  apiError })
  window.dispatchEvent(errorEvent)
}

/**
 * Create enhanced query client with resilience features
 */
function _createEnhancedQueryClient(), _// 5 minutes for dashboard data
        gcTime:  10 * 60 * 1000, _// 10 minutes garbage collection
        
        // Enhanced retry logic with circuit breaker integration
        retry:  (failureCount, _error:  unknown, query) => {
          // Check circuit breaker status
          const circuitStatus = ApiErrorHandler.getCircuitBreakerStatus()
          if (circuitStatus.state = , _skipping retry')
            return false
          }

          // Don't retry authentication errors
          if (error && typeof error === 'object' && 'status' in error) {
            const statusCode = (error as { status:  number }).status
            if (statusCode === 401 || statusCode === 403) {
              return false
            }
          }

          // Don't retry client errors (4xx except 429)
          if (error && typeof error === 'object' && 'status' in error) {
            const statusCode = (error as { status, _// Intelligent retry delay with jitter
        retryDelay:  (attemptIndex, error) => {
          // Base exponential backoff
          const baseDelay = Math.min(_1000 * Math.pow(2, _attemptIndex), _30000)
          
          // Add jitter to prevent thundering herd
          const jitter = Math.random() * 1000
          
          // Rate limit specific delay
          if (error && typeof error === 'object' && 'status' in error) {
            const statusCode = (error as { status:  number }).status
            if (statusCode === 429) {
              return baseDelay + 5000 // Additional delay for rate limits
            }
          }
          
          return baseDelay + jitter
        }, _// Network state management
        refetchOnWindowFocus:  (query) => {
          // Only refetch if network is healthy
          const healthStatus = healthMonitor.getStatus()
          return healthStatus.components.network = , _refetchOnReconnect:  true, _// Global error handler
        onError:  handleQueryError, _// Performance monitoring
        onSuccess:  (data, query) => {
          // Record successful query metrics
          if (process.env.NEXT_PUBLIC_PERFORMANCE_MONITORING === 'true') {
            const metrics = {
              queryKey:  query.queryKey, _dataSize:  JSON.stringify(data).length, _timestamp:  Date.now()
            }
            logger.debug('[Query Success]', _metrics)
          }
        }, _// Network mode for offline support
        networkMode:  'offlineFirst'
      }, mutations:  {
        // Enhanced mutation retry logic
        retry, error) => {
          // Check circuit breaker
          const circuitStatus = ApiErrorHandler.getCircuitBreakerStatus()
          if (circuitStatus.state === 'OPEN') {
            return false
          }

          // Don't retry authentication errors
          if (error && typeof error === 'object' && 'status' in error) {
            const statusCode = (error as { status:  number }).status
            if (statusCode === 401 || statusCode === 403) {
              return false
            }
          }

          // Don't retry client errors except 429
          if (error && typeof error === 'object' && 'status' in error) {
            const statusCode = (error as { status, _// Mutation retry delay
        retryDelay:  (attemptIndex) => {
          return Math.min(_1000 * Math.pow(2, _attemptIndex), _5000)
        }, _// Global mutation error handler
        onError:  handleMutationError, _// Mutation success handler
        onSuccess:  (data, _variables, context) => {
          // Show success feedback for important mutations
          if (context && typeof context = , { duration:  3000 })
          }
        }, _// Network mode for offline support
        networkMode:  'offlineFirst'
      }
    }
  })
}

export const QueryProvider) => {
  const [queryClient] = useState(createEnhancedQueryClient)

  // Initialize health monitoring and offline management
  useEffect(() => {
    // Start health monitoring
    const healthStatus = healthMonitor.getStatus()
    logger.info('[Query Provider] Health monitor initialized: ', _healthStatus.overall)
    // Initialize offline manager
    const offlineState = offlineManager.getState()
    logger.info('[Query Provider] Offline manager initialized: ', {
      isOnline:  offlineState.isOnline, _queueSize:  offlineState.queuedRequests.length
    })

    // Set global query client reference for error recovery
    if (typeof window !== 'undefined') {
      (window as unknown).queryClient = queryClient
    }

    // Subscribe to offline state changes
    const unsubscribeOffline = offlineManager.onSync((result) => {
      if (result.success && result.processedCount > 0) {
        // Invalidate all queries when coming back online
        queryClient.invalidateQueries()
        toast.success(`${result.processedCount}件のデータが同期されました`)
      }
    })

    // Subscribe to health status changes
    const unsubscribeHealth =  healthMonitor.subscribe((status) => {
      if (status.overall === 'healthy' && status.components.api === 'healthy') {
        // Refetch failed queries when API becomes healthy
        queryClient.refetchQueries({
          predicate:  (query) => query.state.status === 'error'
        })
      }
    })

    return () => {
      unsubscribeOffline()
      unsubscribeHealth()
    }
  }, [queryClient])

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools 
          initialIsOpen={false}
          position="bottom-right"
          toggleButtonProps={{
            style: {
              marginLeft: '5px',
              transform: 'scale(0.8)',
            },
          }}
        />
      )}
    </QueryClientProvider>
  )
}

export default QueryProvider