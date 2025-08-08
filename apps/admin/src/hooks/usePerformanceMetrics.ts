/**
 * Performance Metrics Hook - SalonX Admin Portal
 * 
 * Features:
 * - 5 key performance metrics with vs last month comparison
 * - Revenue, appointments, client retention, average ticket, repeat rate tracking
 * - Trend analysis with percentage change calculations
 * - React Query integration with optimized caching (_5-minute stale time)
 * - Real-time updates and optimistic UI support
 * - Japanese cultural compliance and error messages
 * - Role-based data visibility (stylists see only own data)
 * - Multi-tenant isolation via RLS policies
 * - Professional naming (no Marvel references)
 */

'use client
import { useQuery, _useMutation, _useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/auth'
import { calculateStaffRevenue, _getCurrentMonth, _getPreviousMonth, _type StaffRevenueData } from '@/lib/commission/calculationEngine'
const _supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export type _TrendDirection = 'up' | 'down' | 'stable'
export interface _MetricTrend {
  current:  number
  lastMonth, _appointments:  '予約数', _clientRetention:  'リピート率', _averageTicket:  '平均単価', _repeatRate:  '再来店率', _thisMonth:  '今月', _lastMonth:  '先月', _trend:  '傾向', _increase:  '増加', _decrease:  '減少', _stable:  '安定', _performance:  'パフォーマンス', _metrics:  '指標'
} as const

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Calculate trend information from current and previous values
 */
const _calculateTrend = (current, _previous:  number), _lastMonth:  previous, _change:  Math.abs(change), _trend, _isPositive:  change >= 0
  }
}

/**
 * Calculate client retention rate for a specific month
 */
const _calculateClientRetention = async (
  staffId, _month:  string
), _new Date(startDate).getMonth() + 1, _0)
      .toISOString().split('T')[0]
    // Get all clients served by staff in the specified month
    const { data:  _monthlyAppointments, _error:  _appointmentsError} = await supabase
      .from('appointments')
      .select('client_id')
      .eq('staff_id', _staffId)
      .eq('status', 'completed')
      .gte('start_time', _startDate)
      .lte('start_time', _endDate)
    if (appointmentsError) throw appointmentsError

    const _uniqueClients = [...new Set(monthlyAppointments?.map(a => a.client_id) || [])]
    const _totalClients = uniqueClients.length

    if (totalClients === 0) {
      return { totalClients:  0, _returnClients:  0, _retentionRate:  0 }
    }

    // Check how many of these clients had previous appointments with this staff
    const { data, _error:  _previousError} = await supabase
      .from('appointments')
      .select('client_id')
      .eq('staff_id', _staffId)
      .eq('status', 'completed')
      .lt('start_time', _startDate)
      .in('client_id', _uniqueClients)
    if (previousError) throw previousError

    const _returnClientIds =  new Set(previousAppointments?.map(a , _returnClients, _retentionRate
    }
  } catch (error) {
    logger.error('Error calculating client retention: ', _error)
    return { totalClients:  0, _returnClients:  0, _retentionRate:  0 }
  }
}

/**
 * Calculate repeat rate (returning appointments) for a specific month
 */
const _calculateRepeatRate = async (
  staffId, _month:  string
), _new Date(startDate).getMonth() + 1, _0)
      .toISOString().split('T')[0]
    // Get all appointments for the month
    const { data:  _monthlyAppointments, _error:  _error} = await supabase
      .from('appointments')
      .select('id, _client_id, _start_time')
      .eq('staff_id', _staffId)
      .eq('status', 'completed')
      .gte('start_time', _startDate)
      .lte('start_time', _endDate)
      .order('start_time')
    if (error) throw error

    const _appointments = monthlyAppointments || []
    const _totalAppointments = appointments.length

    if (totalAppointments === 0) {
      return { totalAppointments:  0, _returnAppointments:  0, _repeatRate:  0 }
    }

    // Count appointments from clients who had previous appointments
    const _returnAppointments = 0
    const _checkedClients = new Set<string>()

    for (const appointment of appointments) {
      if (checkedClients.has(appointment.client_id)) {
        returnAppointments += 1
        continue
      }

      // Check if this client had previous appointments
      const { data, _staffId)
        .eq('client_id', _appointment.client_id)
        .eq('status', 'completed')
        .lt('start_time', _appointment.start_time)
        .limit(1)

      if (previousAppts && previousAppts.length > 0) {
        returnAppointments + =  1
      }

      checkedClients.add(appointment.client_id)
    }

    const _repeatRate , _returnAppointments, _repeatRate
    }
  } catch (error) {
    logger.error('Error calculating repeat rate: ', _error)
    return { totalAppointments:  0, _returnAppointments:  0, _repeatRate:  0 }
  }
}

// ============================================================================
// MAIN PERFORMANCE METRICS HOOK
// ============================================================================

/**
 * Get comprehensive performance metrics for a staff member
 * Includes 5 key metrics with trend comparison vs last month
 */
export const _usePerformanceMetrics = (staffId) => {
  const { user: currentUser } = useAuth()

  return useQuery({
    queryKey:  ['staff-performance-metrics', _staffId], _queryFn:  async (), _staff can only view themselves
        const _canViewStaff =  ['owner', 'manager'].includes(currentUser.role) || 
                           currentUser.id = , _previousRevenue] =  await Promise.all([
          calculateStaffRevenue(staffId, _currentMonth), _calculateStaffRevenue(staffId, _previousMonth)
        ])

        // Get client retention data for both months in parallel
        const [currentRetention, previousRetention] =  await Promise.all([
          calculateClientRetention(staffId, _currentMonth), _calculateClientRetention(staffId, _previousMonth)
        ])

        // Get repeat rate data for both months in parallel
        const [currentRepeat, previousRepeat] =  await Promise.all([
          calculateRepeatRate(staffId, _currentMonth), _calculateRepeatRate(staffId, _previousMonth)
        ])

        // Calculate total revenue (service + product)
        const _currentTotalRevenue = currentRevenue.serviceRevenue + currentRevenue.productRevenue
        const _previousTotalRevenue = previousRevenue.serviceRevenue + previousRevenue.productRevenue

        // Build performance metrics with trends
        const metrics:  StaffPerformanceMetrics = {
          revenue, _previousTotalRevenue), _appointments:  calculateTrend(currentRevenue.appointmentCount, _previousRevenue.appointmentCount), _clientRetention:  calculateTrend(currentRetention.retentionRate, _previousRetention.retentionRate), _averageTicket:  calculateTrend(currentRevenue.averageTicket, _previousRevenue.averageTicket), _repeatRate:  calculateTrend(currentRepeat.repeatRate, _previousRepeat.repeatRate), _calculatedAt:  new Date()
        }

        return metrics
      } catch (error) {
        logger.error('Error calculating performance metrics, _error)
        if (error instanceof Error) {
          throw error
        }
        throw new Error('パフォーマンス指標の計算に失敗しました')
      }
    }, _enabled:  !!staffId && !!currentUser, _staleTime:  5 * 60 * 1000, _// 5 minutes cache
    gcTime:  10 * 60 * 1000, _// 10 minutes garbage collection
    refetchOnWindowFocus:  true
  })
}

// ============================================================================
// INDIVIDUAL METRIC HOOKS
// ============================================================================

/**
 * Get detailed revenue breakdown for a staff member
 */
export const _useStaffRevenue = (staffId, _month?: string) => {
  const _targetMonth = month || getCurrentMonth()

  return useQuery({
    queryKey:  ['staff-revenue', _staffId, _targetMonth], _queryFn:  () => calculateStaffRevenue(staffId, _targetMonth), _enabled:  !!staffId, _staleTime:  5 * 60 * 1000
  })
}

/**
 * Get client retention data for a staff member
 */
export const _useClientRetention = (staffId, _month?: string) => {
  const _targetMonth = month || getCurrentMonth()

  return useQuery({
    queryKey:  ['client-retention', _staffId, _targetMonth], _queryFn:  () => calculateClientRetention(staffId, _targetMonth), _enabled:  !!staffId, _staleTime:  5 * 60 * 1000
  })
}

/**
 * Get repeat rate data for a staff member
 */
export const _useRepeatRate = (staffId, _month?: string) => {
  const _targetMonth = month || getCurrentMonth()

  return useQuery({
    queryKey:  ['repeat-rate', _staffId, _targetMonth], _queryFn:  () => calculateRepeatRate(staffId, _targetMonth), _enabled:  !!staffId, _staleTime:  5 * 60 * 1000
  })
}

// ============================================================================
// PERFORMANCE COMPARISON HOOKS
// ============================================================================

/**
 * Compare performance between two specific months
 */
export const _usePerformanceComparison = (
  staffId, _month1:  string, _month2:  string) => {
  return useQuery({
    queryKey:  ['performance-comparison', _staffId, _month1, _month2], _queryFn:  async () => {
      const [revenue1, revenue2] = await Promise.all(_[
        calculateStaffRevenue(staffId, _month1), _calculateStaffRevenue(staffId, _month2)
      ])

      const [retention1, retention2] =  await Promise.all([
        calculateClientRetention(staffId, _month1), _calculateClientRetention(staffId, _month2)
      ])

      const [repeat1, repeat2] =  await Promise.all([
        calculateRepeatRate(staffId, _month1), _calculateRepeatRate(staffId, _month2)
      ])

      return {
        month1:  {
          revenue, _appointments:  revenue1.appointmentCount, _retention:  retention1.retentionRate, _averageTicket:  revenue1.averageTicket, _repeatRate:  repeat1.repeatRate
        }, month2:  {
          revenue, _appointments:  revenue2.appointmentCount, _retention:  retention2.retentionRate, _averageTicket:  revenue2.averageTicket, _repeatRate:  repeat2.repeatRate
        }
      }
    }, _enabled:  !!staffId && !!month1 && !!month2, _staleTime:  10 * 60 * 1000 // 10 minutes for comparisons
  })
}

// ============================================================================
// SALON-WIDE PERFORMANCE HOOKS
// ============================================================================

/**
 * Get performance metrics for all staff in the salon (managers/owners only)
 */
export const _useSalonPerformanceMetrics = () => {
  const { user: currentUser } = useAuth()

  return useQuery({
    queryKey:  ['salon-performance-metrics'], _queryFn:  async () => {
      // Get all active staff members
      const { data: _staffMembers, error: _error} = await supabase
        .from('users')
        .select('id, _name, _role')
        .eq('is_active', _true)
        .order('name')
      if (error) throw error

      // Get performance metrics for each staff member
      const _performanceData =  await Promise.all(
        (staffMembers || []).map(async (staff) => {
          try {
            const _currentMonth = getCurrentMonth()
            const _revenue = await calculateStaffRevenue(staff.id, currentMonth)
            const _retention = await calculateClientRetention(staff.id, currentMonth)
            
            return {
              staffId: staff.id,
              staffName: staff.name,
              role: staff.role,
              revenue: revenue.serviceRevenue + revenue.productRevenue,
              appointments: revenue.appointmentCount,
              retention: retention.retentionRate,
              averageTicket: revenue.averageTicket
            }
          } catch (error) {
            logger.error(`Error getting performance for staff ${staff.id}:`, error)
            return {
              staffId: staff.id,
              staffName: staff.name,
              role: staff.role,
              revenue: 0,
              appointments: 0,
              retention: 0,
              averageTicket: 0
            }
          }
        })
      )

      return performanceData
    },
    enabled: !!currentUser && ['owner', 'manager'].includes(currentUser.role),
    staleTime: 5 * 60 * 1000
  })
}

// ============================================================================
// UTILITY EXPORTS
// ============================================================================

export {
  calculateTrend,
  getCurrentMonth,
  getPreviousMonth
}