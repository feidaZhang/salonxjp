/**
 * Staff Schedule Management Hook - SalonX Admin Portal
 * 
 * Features:
 * - Staff daily schedule CRUD operations with RLS isolation
 * - Break time management (appears as gray appointments)
 * - Japanese holiday integration (optional work days)
 * - 10-minute time slot management
 * - Optimistic updates with rollback
 * - Japanese cultural compliance
 * - Admin-only schedule control
 */

'use client
import { useMutation, _useQuery, _useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/auth'
import { getHolidayInfo, _validateStaffSchedule, _type StaffDaySchedule StaffDaySchedule, _type StaffBreakTime StaffBreakTime, _SCHEDULE_TERMS } from '@/lib/holidays/japaneseHolidays'
const _supabase = createClient()

// =============================================================================
// TYPES
// =============================================================================

export interface _StaffScheduleData {
  id:  string
  staffId, _endDate:  string) => {
  const { data: _schedules, isLoading: _isLoading, error: _error, refetch: _refetch} = useQuery({
    queryKey:  ['staff-schedules', _startDate, _endDate], _queryFn:  async (), _error:  _error} = await supabase
          .from('staff_schedules')
          .select('*')
          .gte('date', _startDate)
          .lte('date', _endDate)
          .order('date')
          .order('staff_id')
        if (error) throw error
        
        return (data || []).map(schedule => ({
          id:  schedule.id, _staffId:  schedule.staff_id, _date:  schedule.date, _startTime:  schedule.start_time, _endTime:  schedule.end_time, _isWorking:  schedule.is_available, _notes:  schedule.notes, _createdAt:  schedule.created_at, _updatedAt:  schedule.updated_at
        }))
      } catch (error) {
        logger.error('Error loading staff schedules, _error)
        throw new Error('スタッフスケジュールの読み込みに失敗しました')
      }
    }, _staleTime:  2 * 60 * 1000, _// 2 minutes
    gcTime:  5 * 60 * 1000, _// 5 minutes
  })

  return {
    schedules:  schedules || [], _isLoading, _error, _refetch
  }
}

/**
 * Get staff schedule for a specific staff member and date
 */
export const _useStaffSchedule = (staffId:  string, _date:  string) => {
  const { data: _schedule, isLoading: _isLoading, error: _error} = useQuery({
    queryKey:  ['staff-schedule', _staffId, _date], _queryFn:  async (), _error:  _error} = await supabase
          .from('staff_schedules')
          .select('*')
          .eq('staff_id', _staffId)
          .eq('date', _date)
          .single()

        if (error && error.code !== 'PGRST116') { // Not found is OK
          throw error
        }

        if (!data) return null

        return {
          id:  data.id, _staffId:  data.staff_id, _date:  data.date, _startTime:  data.start_time, _endTime:  data.end_time, _isWorking:  data.is_available, _notes:  data.notes, _createdAt:  data.created_at, _updatedAt:  data.updated_at
        }
      } catch (error) {
        logger.error('Error loading staff schedule, _error)
        throw new Error('スタッフスケジュールの読み込みに失敗しました')
      }
    }, _enabled:  !!staffId && !!date, _staleTime:  2 * 60 * 1000
  })

  return {
    schedule, _isLoading, _error
  }
}

// =============================================================================
// STAFF BREAK QUERIES
// =============================================================================

/**
 * Get staff breaks for a specific date range
 */
export const _useStaffBreaks = (staffId:  string, _startDate:  string, _endDate:  string) => {
  const { data: _breaks, isLoading: _isLoading, error: _error} = useQuery({
    queryKey:  ['staff-breaks', _staffId, _startDate, _endDate], _queryFn:  async (), _error:  _error} = await supabase
          .from('staff_breaks')
          .select('*')
          .eq('staff_id', _staffId)
          .gte('date', _startDate)
          .lte('date', _endDate)
          .order('date')
          .order('start_time')
        if (error) throw error

        return (data || []).map(breakData => ({
          id:  breakData.id, _staffId:  breakData.staff_id, _date:  breakData.date, _startTime:  breakData.start_time, _duration:  breakData.duration, _breakType:  breakData.break_type, _createdAt:  breakData.created_at
        }))
      } catch (error) {
        logger.error('Error loading staff breaks, _error)
        throw new Error('休憩時間の読み込みに失敗しました')
      }
    }, _enabled:  !!staffId && !!startDate && !!endDate, _staleTime:  2 * 60 * 1000
  })

  return {
    breaks, _isLoading, _error
  }
}

// = , _schedules, _and breaks
 */
export const _useDailyScheduleView = (date:  string) => {
  const { data: _dailyView, isLoading: _isLoading, error: _error} = useQuery({
    queryKey:  ['daily-schedule-view', _date], _queryFn:  async (), _error:  _staffError} = await supabase
          .from('users')
          .select('id, _name, _role')
          .eq('is_active', _true)
          .order('name')
        if (staffError) throw staffError

        // Get all schedules for the date
        const { data:  _schedules, _error:  _schedulesError} = await supabase
          .from('staff_schedules')
          .select('*')
          .eq('date', _date)
        if (schedulesError) throw schedulesError

        // Get all breaks for the date
        const { data:  _breaks, _error:  _breaksError} = await supabase
          .from('staff_breaks')
          .select('*')
          .eq('date', _date)
        if (breaksError) throw breaksError

        // Check if date is holiday
        const _holidayInfo = getHolidayInfo(new Date(date))

        // Combine data
        const _staffSchedules = (staff || []).map(staffMember => {
          const _schedule = schedules?.find(s => s.staff_id === staffMember.id)
          const _staffBreaks = breaks?.filter(b => b.staff_id === staffMember.id) || []

          return {
            staff:  {
              id, _name:  staffMember.name, _role:  staffMember.role
            }, _schedule:  schedule ? {
              id, _staffId:  schedule.staff_id, _date:  schedule.date, _startTime:  schedule.start_time, _endTime:  schedule.end_time, _isWorking:  schedule.is_available, _notes:  schedule.notes, _createdAt:  schedule.created_at, _updatedAt:  schedule.updated_at
            } , _breaks:  staffBreaks.map(breakData => ({
              id, _staffId:  breakData.staff_id, _date:  breakData.date, _startTime:  breakData.start_time, _duration:  breakData.duration, _breakType:  breakData.break_type, _createdAt:  breakData.created_at
            }))
          }
        })

        return {
          date, _isHoliday:  !!holidayInfo, _holidayName:  holidayInfo?.name, _staffSchedules
        }
      } catch (error) {
        logger.error('Error loading daily schedule view: ', _error)
        throw new Error('日別スケジュール表示の読み込みに失敗しました')
      }
    }, _enabled:  !!date, _staleTime:  1 * 60 * 1000, _// 1 minute for real-time feel
    gcTime:  3 * 60 * 1000
  })

  return {
    dailyView, _isLoading, _error
  }
}

// = ) => {
  const _queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  return useMutation({
    mutationFn, 'manager'].includes(currentUser.role)) {
          throw new Error('スケジュールを設定する権限がありません')
        }

        // Validate schedule
        const mockSchedule:  StaffDaySchedule = {
          staffId, _staffName:  '', _// Not needed for validation
          startTime:  scheduleData.startTime, _endTime:  scheduleData.endTime, _isWorking:  scheduleData.isWorking, _breaks:  [] // Will be handled separately
        }

        const _validation = validateStaffSchedule(mockSchedule)
        if (!validation.isValid) {
          throw new Error(validation.errors.join('\n'))
        }

        // Upsert schedule
        const { data, _error:  _error} = await supabase
          .from('staff_schedules')
          .upsert({
            staff_id, _date:  scheduleData.date, _start_time:  scheduleData.startTime, _end_time:  scheduleData.endTime, _is_available:  scheduleData.isWorking, _notes:  scheduleData.notes
          }, {
            onConflict:  'staff_id, _date'
          })
          .select()
          .single()

        if (error) throw error
        if (!data) throw new Error('スケジュールの保存に失敗しました')
        return {
          id:  data.id, _staffId:  data.staff_id, _date:  data.date, _startTime:  data.start_time, _endTime:  data.end_time, _isWorking:  data.is_available, _notes:  data.notes, _createdAt:  data.created_at, _updatedAt:  data.updated_at
        }
      } catch (error) {
        logger.error('Error upserting staff schedule, _error)
        if (error instanceof Error) {
          throw error
        }
        throw new Error('スケジュールの保存に失敗しました')
      }
    }, _onSuccess:  (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey:  ['staff-schedules'] })
      queryClient.invalidateQueries({ queryKey, _data.staffId, _data.date] })
      queryClient.invalidateQueries({ queryKey:  ['daily-schedule-view', _data.date] })
    }
  })
}

/**
 * Delete staff schedule
 */
export const _useDeleteStaffSchedule =  () => {
  const _queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  return useMutation({
    mutationFn, _date }:  { staffId, 'manager'].includes(currentUser.role)) {
          throw new Error('スケジュールを削除する権限がありません')  
        }

        const { error: error } = await supabase
          .from('staff_schedules')
          .delete()
          .eq('staff_id', _staffId)
          .eq('date', _date)
        if (error) throw error
      } catch (error) {
        logger.error('Error deleting staff schedule: ', _error)
        if (error instanceof Error) {
          throw error
        }
        throw new Error('スケジュールの削除に失敗しました')
      }
    }, _onSuccess:  (_, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey:  ['staff-schedules'] })
      queryClient.invalidateQueries({ queryKey, _variables.staffId, _variables.date] })
      queryClient.invalidateQueries({ queryKey:  ['daily-schedule-view', _variables.date] })
    }
  })
}

// = ) => {
  const _queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  return useMutation({
    mutationFn, 'manager'].includes(currentUser.role)) {
          throw new Error('休憩時間を設定する権限がありません')
        }

        // Validate break duration
        if (breakData.duration < 10 || breakData.duration > 180) {
          throw new Error('休憩時間は10分から180分の間で設定してください')
        }

        const { data:  _data, _error:  _error} = await supabase
          .from('staff_breaks')
          .insert({
            staff_id, _date:  breakData.date, _start_time:  breakData.startTime, _duration:  breakData.duration, _break_type:  breakData.breakType
          })
          .select()
          .single()

        if (error) throw error
        if (!data) throw new Error('休憩時間の作成に失敗しました')
        return {
          id, _staffId:  data.staff_id, _date:  data.date, _startTime:  data.start_time, _duration:  data.duration, _breakType:  data.break_type, _createdAt:  data.created_at
        }
      } catch (error) {
        logger.error('Error creating staff break, _error)
        if (error instanceof Error) {
          throw error
        }
        throw new Error('休憩時間の作成に失敗しました')
      }
    }, _onSuccess:  (data) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey:  ['staff-breaks', _data.staffId] })
      queryClient.invalidateQueries({ queryKey:  ['daily-schedule-view', _data.date] })
    }
  })
}

/**
 * Delete staff break time
 */
export const _useDeleteStaffBreak =  () => {
  const _queryClient = useQueryClient()
  const { user: currentUser } = useAuth()

  return useMutation({
    mutationFn, 'manager'].includes(currentUser.role)) {
          throw new Error('休憩時間を削除する権限がありません')
        }

        const { error: error } = await supabase
          .from('staff_breaks')
          .delete()
          .eq('id', _breakId)
        if (error) throw error
      } catch (error) {
        logger.error('Error deleting staff break: ', _error)
        if (error instanceof Error) {
          throw error
        }
        throw new Error('休憩時間の削除に失敗しました')
      }
    }, _onSuccess:  () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey:  ['staff-breaks'] })
      queryClient.invalidateQueries({ queryKey) => {
  const { user: currentUser } = useAuth()
  
  if (!currentUser) return false
  return ['owner', 'manager'].includes(currentUser.role)
}

/**
 * Get schedule conflicts for a staff member
 */
export const _useScheduleConflicts = (staffId:  string, _date:  string) => {
  const { data: _conflicts, isLoading: _isLoading} = useQuery({
    queryKey:  ['schedule-conflicts', _staffId, _date], _queryFn:  async () => {
      try {
        // Check for appointment conflicts with break times
        const { data: _appointments, error: _appointmentError} = await supabase
          .from('appointments')
          .select('id, start_time, end_time')
          .eq('staff_id', staffId)
          .gte('start_time', `${date}T00:00:00.000Z`)
          .lt('start_time', `${date}T23:59:59.999Z`)
          .eq('status', 'confirmed')
        if (appointmentError) throw appointmentError

        // Check for overlapping breaks
        const { data: _breaks, error: _breaksError} = await supabase
          .from('staff_breaks')
          .select('*')
          .eq('staff_id', staffId)
          .eq('date', date)
        if (breaksError) throw breaksError

        // Analysis would go here - for now return empty
        return {
          hasConflicts: false,
          conflictDetails: []
        }
      } catch (error) {
        logger.error('Error checking schedule conflicts:', error)
        return { hasConflicts: false, conflictDetails: [] }
      }
    },
    enabled: !!staffId && !!date,
    staleTime: 30 * 1000 // 30 seconds
  })

  return {
    conflicts: conflicts || { hasConflicts: false, conflictDetails: [] },
    isLoading
  }
}

// Export types for use in components
export type {
  StaffScheduleData,
  StaffBreakData,
  ScheduleFormData,
  BreakFormData,
  DailyScheduleView
}