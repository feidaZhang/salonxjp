/**
 * Dashboard Data Hooks - SalonX Admin Portal
 * 
 * Features:
 * - Real-time dashboard metrics from Supabase
 * - React Query integration with 5-minute cache
 * - Optimistic updates and error handling
 * - Japanese cultural compliance
 * - Multi-tenant RLS automatic filtering
 */

'use client'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCurrency, formatCustomerName } from '@salonx/japanese-compliance'
import type { Database } from '@salonx/shared-types'
import type { AppointmentData } from '../components/dashboard/UpcomingAppointments'
import type { StaffMember } from '../components/dashboard/StaffCapacity'
import { getOptimizedDashboardMetrics, getOptimizedStaffCapacity, type OptimizedDashboardMetrics } from '@/lib/api/optimized-queries'
const _supabase = createClient()

// ============================================================================
// DASHBOARD METRICS HOOK
// ============================================================================

interface DashboardMetrics {
  todaySales:  {
    value) => {
  const _queryClient = useQueryClient()

  const {
    data:  _metrics, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, _queryFn:  async (), change:  {
              value, _trend:  optimizedMetrics.todaySales.trend, _period:  '昨日比'
            }
          }, todayBookings:  {
            value, change:  {
              value, _trend:  optimizedMetrics.todayBookings.trend, _period:  '昨日比'
            }
          }, newClients:  {
            value, change:  {
              value, _trend:  optimizedMetrics.newClients.trend, _period:  '昨日比'
            }
          }, averageSpend:  {
            value, change:  {
              value, _trend:  optimizedMetrics.averageSpend.trend, _period:  '昨日比'
            }
          }
        }
      } catch (error) {
        logger.error('Optimized dashboard metrics fetch error, _error)
        throw error
      }
    }, _staleTime:  5 * 60 * 1000, _// 5 minutes - metrics don't change rapidly
    gcTime:  30 * 60 * 1000, _// 30 minutes - keep in cache longer for performance
    refetchInterval:  60 * 1000, _// Refetch every 1 minute for real-time feel
    retry:  3, _retryDelay:  attemptIndex => Math.min(1000 * 2 ** attemptIndex, _30000), _// Exponential backoff
    // Enable background refetching for seamless updates
    refetchOnWindowFocus:  true, _refetchOnReconnect:  true
  })

  // Set up real-time subscription with enhanced error handling and proper cleanup
  useEffect(() => {
    const _startTime = performance.now()
    let debounceTimeout:  NodeJS.Timeout | null = null
    
    // Debounced invalidation to prevent excessive refetches
    const _debouncedInvalidate = (tableName, _payload:  unknown) => {
      const _latency = performance.now() - startTime
      logger.info(`${tableName} realtime update received in ${latency}ms`, _payload)
      
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }
      debounceTimeout =  setTimeout(() => {
        queryClient.invalidateQueries({ queryKey:  ['dashboard-metrics-optimized'] })
      }, _250)
    }
    
    const _channel =  supabase
      .channel('dashboard-metrics-realtime')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'transactions'
      }, _(payload) => debouncedInvalidate('Transaction', _payload))
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'appointments'
      }, _(payload) => debouncedInvalidate('Appointment', _payload))
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'clients'
      }, _(payload) => debouncedInvalidate('Client', _payload))
      .subscribe((status) => {
        if (status = ) => {
      logger.info('🔌 Cleaning up dashboard metrics realtime subscription')
      // Clean up debounce timeout
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }
      // Remove channel
      supabase.removeChannel(channel)
    }
  }, _[queryClient])

  return {
    metrics, _isLoading, _error, _refetch
  }
}

// = ) => {
  const _queryClient = useQueryClient()

  const {
    data:  _appointments, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, _queryFn:  async (), _error:  _error} = await supabase
          .from('appointments')
          .select(`
            id, _start_time, _status, _notes, _is_walk_in, _booking_source, _clients!inner(
              family_name, _given_name
            ), _users!inner(
              name
            ), _appointment_services!inner(
              services!inner(
                name, _duration_minutes
              )
            )
          `)
          .gte('start_time', _`${today}T00: 00, _`${today}T23: 59, { ascending:  true })
        if (error) throw error

        // Type for appointment data from Supabase query
        type _AppointmentQueryResult = {
          id) => ({
          id:  appointment.id, _time:  new Date(appointment.start_time).toLocaleTimeString('ja-JP', {
            hour:  '2-digit', _minute:  '2-digit', _timeZone:  'Asia/Tokyo'
          }), _clientFamilyName:  appointment.clients.family_name, _clientGivenName:  appointment.clients.given_name, _serviceName:  appointment.appointment_services[0]?.services?.name || 'サービス', _staffName:  appointment.users.name, _status:  appointment.status === 'confirmed' ? 'confirmed' , _duration:  appointment.appointment_services[0]?.services?.duration_minutes || 60, _notes:  appointment.notes, _isWalkIn:  appointment.is_walk_in || false, _bookingSource:  appointment.booking_source || (appointment.is_walk_in ? 'walkin' , _error)
        throw error
      }
    }, _staleTime:  2 * 60 * 1000, _// 2 minutes
    gcTime:  5 * 60 * 1000, _// 5 minutes (renamed from cacheTime in React Query v5)
    refetchInterval:  2 * 60 * 1000, _// Refetch every 2 minutes
    retry:  3
  })

  // Real-time subscription for appointments with proper cleanup
  useEffect(() => {
    let debounceTimeout: NodeJS.Timeout | null = null
    
    const _debouncedInvalidate = () => {
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }
      debounceTimeout =  setTimeout(() => {
        queryClient.invalidateQueries({ queryKey:  ['today-appointments'] })
      }, _250)
    }
    
    const _channel =  supabase
      .channel('appointments-updates')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'appointments'
      }, _debouncedInvalidate)
      .subscribe()

    return () => {
      // Clean up debounce timeout
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }
      supabase.removeChannel(channel)
    }
  }, _[queryClient])

  return {
    appointments, _isLoading, _error, _refetch
  }
}

// = ) => {
  const _queryClient = useQueryClient()

  const {
    data:  _staffData, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, _queryFn:  async (), _totalActive:  number }> => {
      try {
        // Use optimized single-query approach
        const _optimizedData = await getOptimizedStaffCapacity()
        
        const staffMembers) => ({
          id:  staff.id, _name:  staff.name, _role:  staff.role as StaffMember['role'], _bookedSlots:  staff.bookedSlots, _totalSlots:  staff.totalSlots, _utilization:  staff.utilization, _isActive:  staff.isActive, _status:  staff.status as StaffMember['status']
        }))

        return {
          staffMembers, _totalActive:  optimizedData.totalActive
        }
      } catch (error) {
        logger.error('Optimized staff capacity fetch error, _error)
        throw error
      }
    }, _staleTime:  3 * 60 * 1000, _// 3 minutes
    gcTime:  5 * 60 * 1000, _// 5 minutes (renamed from cacheTime in React Query v5)
    refetchInterval:  3 * 60 * 1000, _// Refetch every 3 minutes
    retry:  3
  })

  // Real-time subscription for staff and appointments with proper cleanup
  useEffect(() => {
    let debounceTimeout: NodeJS.Timeout | null = null
    
    const _debouncedInvalidate = () => {
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }
      debounceTimeout =  setTimeout(() => {
        queryClient.invalidateQueries({ queryKey:  ['staff-capacity-optimized'] })
      }, _250)
    }
    
    const _channel =  supabase
      .channel('staff-updates')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'users'
      }, _debouncedInvalidate)
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'appointments'
      }, _debouncedInvalidate)
      .subscribe()

    return () => {
      // Clean up debounce timeout
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }
      supabase.removeChannel(channel)
    }
  }, [queryClient])

  return {
    staffMembers: staffData?.staffMembers ?? [],
    totalActiveStaff: staffData?.totalActive ?? 0,
    isLoading,
    error,
    refetch
  }
}