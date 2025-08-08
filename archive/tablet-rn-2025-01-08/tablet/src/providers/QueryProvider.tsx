/**
 * React Query Provider Configuration
 * Optimized for tablet performance and offline capabilities
 * Performance targets: <100ms cached queries, graceful offline handling
 */

import React, { ReactNode, useEffect } from 'react'
import { QueryClient, QueryClientProvider, focusManager, onlineManager } from '@tanstack/react-query'
import { AppState, Platform } from 'react-native'
import NetInfo from '@react-native-community/netinfo'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'

// Tablet-optimized query client configuration
const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Performance optimizations
        staleTime: 30 * 1000, // 30 seconds default
        gcTime: 5 * 60 * 1000, // 5 minutes cache retention
        
        // Retry configuration
        retry: (failureCount, error: any) => {
          // Don't retry on authentication errors
          if (error?.status === 401 || error?.status === 403) {
            return false
          }
          
          // Retry up to 3 times with exponential backoff
          return failureCount < 3
        },
        retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
        
        // Network-aware settings
        refetchOnWindowFocus: true, // Tablet app focus
        refetchOnReconnect: true, // Network reconnection
        refetchOnMount: true, // Component mount
        
        // Error handling
        throwOnError: false, // Graceful error handling in components
        
        // Tablet memory optimization
        structuralSharing: true, // Prevent unnecessary re-renders
        
        // Development vs production
        ...__DEV__ && {
          refetchInterval: false, // Disable auto-refetch in dev to reduce noise
        }
      },
      mutations: {
        // Mutation retry configuration
        retry: (failureCount, error: any) => {
          // Don't retry certain errors
          if (error?.status === 400 || error?.status === 401 || error?.status === 403) {
            return false
          }
          return failureCount < 2 // Fewer retries for mutations
        },
        
        // Error handling
        throwOnError: false,
        
        // Default error message
        meta: {
          errorMessage: JAPANESE_TERMS.genericError
        }
      }
    }
  })
}

// Singleton query client
let queryClient: QueryClient | undefined

export const getQueryClient = () => {
  if (!queryClient) {
    queryClient = createQueryClient()
  }
  return queryClient
}

interface QueryProviderProps {
  children: ReactNode
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  const client = getQueryClient()

  useEffect(() => {
    // Set up focus manager for tablet app lifecycle
    const onAppStateChange = (state: string) => {
      if (Platform.OS !== 'web') {
        focusManager.setFocused(state === 'active')
      }
    }

    const subscription = AppState.addEventListener('change', onAppStateChange)

    return () => subscription?.remove()
  }, [])

  useEffect(() => {
    // Set up network state management
    const unsubscribe = NetInfo.addEventListener(state => {
      onlineManager.setOnline(
        state.isConnected != null &&
        state.isConnected &&
        Boolean(state.isInternetReachable)
      )
    })

    return unsubscribe
  }, [])

  useEffect(() => {
    // Set up offline storage for critical data
    const setupOfflineStorage = async () => {
      try {
        // Initialize offline storage if needed
        const offlineData = await AsyncStorage.getItem('dashboard_offline_data')
        if (!offlineData) {
          await AsyncStorage.setItem('dashboard_offline_data', JSON.stringify({
            initialized: true,
            timestamp: new Date().toISOString()
          }))
        }
      } catch (error) {
        console.warn('Failed to initialize offline storage:', error)
      }
    }

    setupOfflineStorage()
  }, [])

  // Development tools
  useEffect(() => {
    if (__DEV__) {
      // Log query cache stats periodically in development
      const logCacheStats = () => {
        const cache = client.getQueryCache()
        const queries = cache.getAll()
        
        console.log('[QueryCache Stats]', {
          totalQueries: queries.length,
          activeQueries: queries.filter(q => q.getObserversCount() > 0).length,
          staleQueries: queries.filter(q => q.isStale()).length,
          errorQueries: queries.filter(q => q.state.status === 'error').length
        })
      }

      const interval = setInterval(logCacheStats, 60000) // Every minute
      return () => clearInterval(interval)
    }
  }, [client])

  return (
    <QueryClientProvider client={client}>
      {children}
    </QueryClientProvider>
  )
}

/**
 * Performance monitoring utilities for query client
 */
export const getQueryClientStats = () => {
  const client = getQueryClient()
  const cache = client.getQueryCache()
  const queries = cache.getAll()
  
  return {
    totalQueries: queries.length,
    activeQueries: queries.filter(q => q.getObserversCount() > 0).length,
    staleQueries: queries.filter(q => q.isStale()).length,
    loadingQueries: queries.filter(q => q.state.status === 'pending').length,
    errorQueries: queries.filter(q => q.state.status === 'error').length,
    successQueries: queries.filter(q => q.state.status === 'success').length,
    memoryUsage: queries.reduce((acc, query) => {
      // Rough estimation of memory usage
      return acc + JSON.stringify(query.state.data || {}).length
    }, 0)
  }
}

/**
 * Clear all cached data - useful for logout or salon switching
 */
export const clearAllCaches = async () => {
  const client = getQueryClient()
  
  // Clear React Query cache
  client.clear()
  
  // Clear offline storage
  try {
    await AsyncStorage.multiRemove([
      'dashboard_offline_data',
      'acknowledged_notifications',
      'offline_queue'
    ])
  } catch (error) {
    console.warn('Failed to clear offline storage:', error)
  }
}

/**
 * Hydrate cache with offline data on app startup
 */
export const hydrateOfflineData = async () => {
  const client = getQueryClient()
  
  try {
    const offlineData = await AsyncStorage.getItem('dashboard_offline_data')
    if (offlineData) {
      const data = JSON.parse(offlineData)
      
      // Check if data is not too old (max 1 hour)
      const dataAge = Date.now() - new Date(data.timestamp).getTime()
      if (dataAge < 60 * 60 * 1000) {
        // Set offline data in cache with appropriate keys
        if (data.metrics) {
          client.setQueryData(['dashboard', 'metrics'], data.metrics)
        }
        if (data.staff) {
          client.setQueryData(['dashboard', 'staff'], data.staff)
        }
        if (data.notifications) {
          client.setQueryData(['dashboard', 'notifications'], data.notifications)
        }
        
        console.log('Hydrated cache with offline data')
      }
    }
  } catch (error) {
    console.warn('Failed to hydrate offline data:', error)
  }
}

/**
 * Save critical data for offline access
 */
export const saveOfflineData = async () => {
  const client = getQueryClient()
  
  try {
    const metrics = client.getQueryData(['dashboard', 'metrics'])
    const staff = client.getQueryData(['dashboard', 'staff'])
    const notifications = client.getQueryData(['dashboard', 'notifications'])
    
    const offlineData = {
      metrics,
      staff,
      notifications,
      timestamp: new Date().toISOString()
    }
    
    await AsyncStorage.setItem('dashboard_offline_data', JSON.stringify(offlineData))
  } catch (error) {
    console.warn('Failed to save offline data:', error)
  }
}

// Auto-save offline data periodically
let offlineSaveInterval: NodeJS.Timeout | null = null

export const startOfflineDataSync = () => {
  if (offlineSaveInterval) return
  
  offlineSaveInterval = setInterval(saveOfflineData, 2 * 60 * 1000) // Every 2 minutes
}

export const stopOfflineDataSync = () => {
  if (offlineSaveInterval) {
    clearInterval(offlineSaveInterval)
    offlineSaveInterval = null
  }
}

export default QueryProvider