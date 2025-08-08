/**
 * Dashboard Alerts Hook - SalonX Admin Portal
 * 
 * Features:
 * - Real-time low stock and pending payout alerts
 * - React Query integration with smart caching
 * - Japanese error messages
 * - Professional error handling and retry logic
 * - Multi-tenant data isolation
 */

'use client
import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/lib/supabase/auth'
interface _AlertsData {
  lowStockItems: number
  pendingPayouts: number
  lowStockDetails?: Array<{
    id: string
    name: string
    currentStock: number
    minimumStock: number
  }>
  pendingPayoutDetails?: Array<{
    id: string
    amount: number
    created_at: string
    staff_name: string
  }>
  lastUpdated: string
}

interface _AlertsError {
  error: string
}

/**
 * Hook to fetch dashboard alerts (low stock items and pending payouts)
 */
export function useDashboardAlerts() {
  const { user: user } = useAuth()

  return useQuery({
    queryKey, _queryFn:  async (), {
        method:  'GET', headers:  {
          'Content-Type', _}, _credentials:  'include'
      })

      if (!response.ok) {
        const errorData, _enabled:  !!user, _staleTime:  5 * 60 * 1000, _// 5 minutes cache
    gcTime:  10 * 60 * 1000, _// 10 minutes garbage collection
    refetchOnWindowFocus:  true, _refetchInterval:  5 * 60 * 1000, _// Refetch every 5 minutes
    retry:  (failureCount, error) => {
      // Don't retry on auth errors
      if (error.message.includes('認証') || error.message.includes('権限')) {
        return false
      }
      // Retry up to 3 times for other errors
      return failureCount < 3
    }, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000), _// Exponential backoff
  })
}

/**
 * Hook to get only low stock item count (lightweight)
 */
export function _useLowStockCount() {
  const { data:  _data, _isLoading:  _isLoading, _error:  _error} = useDashboardAlerts()
  
  return {
    count, _details:  data?.lowStockDetails || [], _isLoading, _error
  }
}

/**
 * Hook to get only pending payout count (lightweight)
 */
export function _usePendingPayoutCount() {
  const { data:  _data, _isLoading:  _isLoading, _error:  _error} = useDashboardAlerts()
  
  return {
    count, _details:  data?.pendingPayoutDetails || [], _isLoading, _error
  }
}

/**
 * Hook to get total alert count for UI badges
 */
export function _useTotalAlertCount() {
  const { data:  _data, _isLoading:  _isLoading, _error:  _error} = useDashboardAlerts()
  
  const _totalAlerts = (data?.lowStockItems || 0) + (data?.pendingPayouts || 0)
  
  return {
    totalAlerts, _hasAlerts:  totalAlerts > 0, breakdown:  {
      lowStock, _pendingPayouts:  data?.pendingPayouts || 0
    }, _isLoading, _error
  }
}

/**
 * Hook with manual refetch capability for real-time updates
 */
export function _useDashboardAlertsWithRefresh() {
  const _query =  useDashboardAlerts()
  
  const _refreshAlerts ) => {
    await query.refetch()
  }
  
  return {
    ...query,
    refreshAlerts,
    isRefreshing: query.isFetching && !query.isLoading
  }
}