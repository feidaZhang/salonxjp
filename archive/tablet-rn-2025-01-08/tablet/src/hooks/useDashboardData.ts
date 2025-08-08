/**
 * React Query Hooks for Dashboard Data
 * Optimized caching strategy with real-time updates
 * Performance target: <100ms cached responses, <500ms fresh data
 */

import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { useEffect, useCallback } from 'react'
import { 
  getDashboardDataService,
  AppointmentNotification,
  StaffMember
} from '../services/dashboardDataService'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'

// Query key factories for consistent cache management
export const dashboardQueryKeys = {
  all: ['dashboard'] as const,
  metrics: () => [...dashboardQueryKeys.all, 'metrics'] as const,
  notifications: () => [...dashboardQueryKeys.all, 'notifications'] as const,
  staff: () => [...dashboardQueryKeys.all, 'staff'] as const,
  services: () => [...dashboardQueryKeys.all, 'services'] as const,
  inventory: () => [...dashboardQueryKeys.all, 'inventory'] as const,
  performance: () => [...dashboardQueryKeys.all, 'performance'] as const
}

/**
 * Salon metrics hook with smart caching
 * Refetches every 30 seconds, cached for 5 minutes
 */
export function useSalonMetrics() {
  return useQuery({
    queryKey: dashboardQueryKeys.metrics(),
    queryFn: async () => {
      const service = getDashboardDataService()
      return service.getSalonMetrics()
    },
    staleTime: 30 * 1000, // 30 seconds - data considered fresh
    gcTime: 5 * 60 * 1000, // 5 minutes - cache retention
    refetchInterval: 30 * 1000, // Auto-refetch every 30 seconds
    refetchIntervalInBackground: true, // Keep updating in background
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    throwOnError: false, // Graceful error handling
    meta: {
      errorMessage: JAPANESE_TERMS.networkError
    }
  })
}

/**
 * Real-time notifications hook
 * Fast refresh for immediate updates
 */
export function useNotifications() {
  return useQuery({
    queryKey: dashboardQueryKeys.notifications(),
    queryFn: async () => {
      const service = getDashboardDataService()
      return service.getNotifications()
    },
    staleTime: 10 * 1000, // 10 seconds - notifications need to be fresh
    gcTime: 2 * 60 * 1000, // 2 minutes - shorter cache for notifications
    refetchInterval: 15 * 1000, // Check for new notifications every 15 seconds
    refetchIntervalInBackground: true,
    retry: 2, // Fewer retries for notifications
    throwOnError: false
  })
}

/**
 * Staff status hook with moderate refresh rate
 */
export function useStaffMembers() {
  return useQuery({
    queryKey: dashboardQueryKeys.staff(),
    queryFn: async () => {
      const service = getDashboardDataService()
      return service.getStaffMembers()
    },
    staleTime: 60 * 1000, // 1 minute
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchInterval: 60 * 1000, // Refetch every minute
    refetchIntervalInBackground: true,
    retry: 3,
    throwOnError: false
  })
}

/**
 * Services hook with long cache - services don't change often
 */
export function useServices() {
  return useQuery({
    queryKey: dashboardQueryKeys.services(),
    queryFn: async () => {
      const service = getDashboardDataService()
      return service.getServices()
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - services are relatively static
    gcTime: 60 * 60 * 1000, // 1 hour cache retention
    refetchInterval: false, // No auto-refetch, services are static
    retry: 3,
    throwOnError: false
  })
}

/**
 * Inventory hook with moderate refresh for stock levels
 */
export function useInventoryItems() {
  return useQuery({
    queryKey: dashboardQueryKeys.inventory(),
    queryFn: async () => {
      const service = getDashboardDataService()
      return service.getInventoryItems()
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 15 * 60 * 1000, // 15 minutes
    refetchInterval: 10 * 60 * 1000, // Refetch every 10 minutes
    refetchIntervalInBackground: false, // Don't need constant inventory updates
    retry: 3,
    throwOnError: false
  })
}

/**
 * Performance metrics hook for monitoring
 */
export function usePerformanceMetrics() {
  return useQuery({
    queryKey: dashboardQueryKeys.performance(),
    queryFn: async () => {
      const service = getDashboardDataService()
      return service.getPerformanceMetrics()
    },
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    refetchInterval: 30 * 1000,
    enabled: __DEV__, // Only in development
    throwOnError: false
  })
}

/**
 * Real-time subscription hook for dashboard updates
 * Automatically invalidates related queries when data changes
 */
export function useRealtimeDashboardUpdates() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const service = getDashboardDataService()
    
    // Set up real-time subscriptions
    const unsubscribeMetrics = service.subscribe('metrics_updated', () => {
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.metrics() })
    })

    const unsubscribeAppointments = service.subscribe('appointment_updated', () => {
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.metrics() })
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.notifications() })
    })

    const unsubscribeTransactions = service.subscribe('transaction_updated', () => {
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.metrics() })
    })

    const unsubscribeStaff = service.subscribe('staff_updated', () => {
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.staff() })
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.metrics() })
    })

    const unsubscribeNotifications = service.subscribe('notification_received', (notification: AppointmentNotification) => {
      // Optimistically update notifications cache
      queryClient.setQueryData(dashboardQueryKeys.notifications(), (old: AppointmentNotification[] | undefined) => {
        if (!old) return [notification]
        return [notification, ...old].slice(0, 10) // Keep latest 10 notifications
      })
    })

    // Cleanup subscriptions
    return () => {
      unsubscribeMetrics()
      unsubscribeAppointments()
      unsubscribeTransactions()
      unsubscribeStaff()
      unsubscribeNotifications()
    }
  }, [queryClient])
}

/**
 * Mutation hook for acknowledging notifications
 */
export function useAcknowledgeNotification() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const service = getDashboardDataService()
      return service.acknowledgeNotification(notificationId)
    },
    onMutate: async (notificationId) => {
      // Optimistically update UI
      await queryClient.cancelQueries({ queryKey: dashboardQueryKeys.notifications() })
      
      const previousNotifications = queryClient.getQueryData(dashboardQueryKeys.notifications())
      
      queryClient.setQueryData(dashboardQueryKeys.notifications(), (old: AppointmentNotification[] | undefined) => {
        if (!old) return []
        return old.map(notification => 
          notification.id === notificationId 
            ? { ...notification, acknowledged: true }
            : notification
        )
      })

      return { previousNotifications }
    },
    onError: (_, __, context) => {
      // Revert optimistic update on error
      if (context?.previousNotifications) {
        queryClient.setQueryData(dashboardQueryKeys.notifications(), context.previousNotifications)
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.notifications() })
    }
  })
}

/**
 * Mutation hook for updating staff status
 */
export function useUpdateStaffStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ staffId, status }: { staffId: string; status: StaffMember['status'] }) => {
      const service = getDashboardDataService()
      return service.updateStaffStatus(staffId, status)
    },
    onMutate: async ({ staffId, status }) => {
      // Optimistically update staff status
      await queryClient.cancelQueries({ queryKey: dashboardQueryKeys.staff() })
      
      const previousStaff = queryClient.getQueryData(dashboardQueryKeys.staff())
      
      queryClient.setQueryData(dashboardQueryKeys.staff(), (old: StaffMember[] | undefined) => {
        if (!old) return []
        return old.map(staff => 
          staff.id === staffId 
            ? { ...staff, status }
            : staff
        )
      })

      return { previousStaff }
    },
    onError: (_, __, context) => {
      // Revert optimistic update on error
      if (context?.previousStaff) {
        queryClient.setQueryData(dashboardQueryKeys.staff(), context.previousStaff)
      }
    },
    onSettled: () => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.staff() })
      queryClient.invalidateQueries({ queryKey: dashboardQueryKeys.metrics() })
    }
  })
}

/**
 * Combined dashboard data hook for components that need everything
 * Uses parallel queries for optimal performance
 */
export function useDashboardData() {
  const metrics = useSalonMetrics()
  const notifications = useNotifications()
  const staff = useStaffMembers()
  const services = useServices()
  const inventory = useInventoryItems()

  // Set up real-time updates
  useRealtimeDashboardUpdates()

  return {
    metrics: {
      data: metrics.data,
      isLoading: metrics.isLoading,
      error: metrics.error,
      refetch: metrics.refetch
    },
    notifications: {
      data: notifications.data || [],
      isLoading: notifications.isLoading,
      error: notifications.error,
      refetch: notifications.refetch
    },
    staff: {
      data: staff.data || [],
      isLoading: staff.isLoading,
      error: staff.error,
      refetch: staff.refetch
    },
    services: {
      data: services.data || [],
      isLoading: services.isLoading,
      error: services.error,
      refetch: services.refetch
    },
    inventory: {
      data: inventory.data || [],
      isLoading: inventory.isLoading,
      error: inventory.error,
      refetch: inventory.refetch
    },
    // Overall loading state
    isLoading: metrics.isLoading || notifications.isLoading || staff.isLoading,
    // Any error state
    hasError: !!(metrics.error || notifications.error || staff.error),
    // Refetch all data
    refetchAll: useCallback(() => {
      return Promise.all([
        metrics.refetch(),
        notifications.refetch(),
        staff.refetch(),
        services.refetch(),
        inventory.refetch()
      ])
    }, [metrics.refetch, notifications.refetch, staff.refetch, services.refetch, inventory.refetch])
  }
}

/**
 * Prefetch dashboard data for improved performance
 * Call this early in app initialization
 */
export function usePrefetchDashboardData() {
  const queryClient = useQueryClient()

  return useCallback(() => {
    const service = getDashboardDataService()
    
    // Prefetch critical data
    queryClient.prefetchQuery({
      queryKey: dashboardQueryKeys.metrics(),
      queryFn: () => service.getSalonMetrics(),
      staleTime: 30 * 1000
    })

    queryClient.prefetchQuery({
      queryKey: dashboardQueryKeys.notifications(),
      queryFn: () => service.getNotifications(),
      staleTime: 10 * 1000
    })

    queryClient.prefetchQuery({
      queryKey: dashboardQueryKeys.staff(),
      queryFn: () => service.getStaffMembers(),
      staleTime: 60 * 1000
    })
  }, [queryClient])
}

/**
 * Clear all dashboard cache - useful for salon switching or logout
 */
export function useClearDashboardCache() {
  const queryClient = useQueryClient()

  return useCallback(() => {
    queryClient.removeQueries({ queryKey: dashboardQueryKeys.all })
  }, [queryClient])
}