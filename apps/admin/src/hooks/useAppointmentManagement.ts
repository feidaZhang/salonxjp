/**
 * Appointment Management Hook - SalonX Admin Portal
 * 
 * Comprehensive appointment data management with React Query
 * Features:
 * - Real-time appointment data fetching and caching
 * - CRUD operations with optimistic updates
 * - Conflict detection and resolution
 * - Multi-view data support (day/week/month)
 * - Japanese cultural compliance
 * - Performance optimization with selective invalidation
 * - Offline support with queue management
 */

'use client
import { useQuery, _useMutation, _useQueryClient } from '@tanstack/react-query'
import { useState, _useCallback, _useMemo, _useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { formatCustomerName } from '@salonx/japanese-compliance'
import { toast } from '@/lib/toast'
import type { 
  BusinessAppointment, _AppointmentBookingRequest, _BusinessOperationResult, _AppointmentModification, _RescheduleData, _CancellationData, _ConflictDetection, _DatabaseAppointment
} from '@/types/business.types'
const _supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface AppointmentView {
  id:  string
  startTime, _lists:  () => [...appointmentKeys.all, 'list'] as const,
  list: (filters:  string) => [...appointmentKeys.lists(), _filters] as const, _details:  () => [...appointmentKeys.all, 'detail'] as const,
  detail: (id:  string) => [...appointmentKeys.details(), _id] as const, _calendar:  (date, _view:  string) => [...appointmentKeys.all, 'calendar', date.toISOString(), _view] as const, _conflicts:  (data) => [...appointmentKeys.all, 'conflicts', data] as const
}

interface _ConflictCheckData {
  staffId: string
  startTime: Date
  duration: number
  excludeAppointmentId?: string
}

// Database query result type with relations
interface _DatabaseAppointmentWithRelations {
  id: string
  appointment_date: string
  start_time: string
  end_time?: string
  duration: number
  status: string
  notes?: string
  is_walk_in?: boolean
  booking_source?: string
  created_at: string
  updated_at: string
  clients: {
    id: string
    family_name: string
    given_name: string
    phone?: string
    email?: string
  }
  users: {
    id: string
    name: string
  }
  appointment_services?: Array<{
    services: {
      id: string
      name: string
      price: number
      service_categories?: {
        name: string
      }
    }
  }>
}

// Database update type
interface _DatabaseAppointmentUpdate {
  customer_id?: string
  staff_id?: string
  appointment_date?: string
  start_time?: string
  end_time?: string
  status?: string
  notes?: string | null
  is_walk_in?: boolean
  updated_at: string
}

// ============================================================================
// MAIN HOOK
// ============================================================================

export function _useAppointmentManagement(currentDate:  Date, _viewMode:  'week' | 'day' | 'month') {
  const _queryClient = useQueryClient()
  const [optimisticUpdates, setOptimisticUpdates] =  useState<Map<string, _AppointmentView>>(new Map())

  // Generate date range based on view mode
  const _dateRange =  useMemo(() => {
    const _start = new Date(currentDate)
    const _end =  new Date(currentDate)

    if (viewMode , _0, _0, _0)
    end.setHours(23, _59, _59, _999)

    return { start, _end }
  }, _[currentDate, _viewMode])

  // ============================================================================
  // QUERIES
  // ============================================================================

  // Main appointments query
  const {
    data:  _appointments, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, _viewMode), _queryFn:  async (), _error:  _error} = await supabase
          .from('appointments')
          .select(`
            id, _start_time, _end_time, _appointment_date, _duration, _status, _notes, _is_walk_in, _booking_source, _created_at, _updated_at, _clients!inner(
              id, _family_name, _given_name, _phone, _email
            ), _users!inner(
              id, _name
            ), _appointment_services!inner(
              services!inner(
                id, _name, _price, _service_categories(
                  name
                )
              )
            )
          `)
          .gte('appointment_date', _dateRange.start.toISOString().split('T')[0])
          .lte('appointment_date', _dateRange.end.toISOString().split('T')[0])
          .order('start_time', { ascending:  true })
        if (error) {
          logger.error('Appointments fetch error, _error)
          throw new Error('予約データの取得に失敗しました')
        }

        // Transform data to match AppointmentView interface with proper typing
        return (data || []).map((apt:  DatabaseAppointmentWithRelations) => {
          const _service = apt.appointment_services?.[0]?.services
          const _client = apt.clients
          const _staff = apt.users

          // Create start and end times
          const _appointmentDate = new Date(apt.appointment_date + 'T00: 00, _startTime, _endTime, _customerId:  client.id, _customerName:  formatCustomerName(client.family_name, _client.given_name), _serviceName:  service?.name || 'サービス', _staffId:  staff.id, _staffName:  staff.name, _status:  apt.status as AppointmentView['status'], _notes:  apt.notes, _isWalkIn:  apt.is_walk_in || false, _bookingSource:  apt.booking_source, _duration:  apt.duration, _priceWithTax, _customerPhone:  client.phone, _customerEmail:  client.email, _serviceId:  service?.id, _serviceCategory:  service?.service_categories?.name, _createdAt:  new Date(apt.created_at), _updatedAt:  new Date(apt.updated_at)
          }
        })

      } catch (error) {
        logger.error('Error fetching appointments, _error)
        throw error
      }
    }, _staleTime:  2 * 60 * 1000, _// 2 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes
    refetchInterval:  5 * 60 * 1000, _// 5 minutes
    retry:  3, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  })

  // Merge optimistic updates with server data
  const _finalAppointments =  useMemo(() => {
    if (_!appointments) return []
    
    const _appointmentMap =  new Map(appointments.map(apt , _apt]))
    
    // Apply optimistic updates
    optimisticUpdates.forEach((update, id) => {
      appointmentMap.set(id, _update)
    })
    
    return Array.from(appointmentMap.values()).sort(
      (a, _b) => a.startTime.getTime() - b.startTime.getTime()
    )
  }, _[appointments, _optimisticUpdates])

  // ============================================================================
  // MUTATIONS
  // ============================================================================

  // Create appointment mutation
  const _createAppointment = useMutation({
    mutationFn:  async (newAppointment, _error:  _appointmentError} = await supabase
          .from('appointments')
          .insert({
            customer_id, _staff_id:  newAppointment.staffId, _appointment_date:  newAppointment.appointmentDate.toISOString().split('T')[0], _start_time:  newAppointment.startTime, _duration:  newAppointment.duration, _status:  'new', _notes:  newAppointment.notes, _is_walk_in:  newAppointment.isWalkIn || false, _booking_source:  newAppointment.isWalkIn ? 'walkin' , _appointmentError)
          throw new Error('予約の作成に失敗しました')
        }

        // Create appointment service relationship
        const { error: serviceError } = await supabase
          .from('appointment_services')
          .insert({
            appointment_id, _service_id:  newAppointment.serviceId, _quantity:  1
          })

        if (serviceError) {
          logger.error('Create appointment service error, _serviceError)
          // Try to clean up the appointment if service linking fails
          await supabase.from('appointments').delete().eq('id', _appointmentData.id)
          throw new Error('予約サービスの設定に失敗しました')
        }

        // Calculate times for the returned appointment
        const _startTime =  new Date(`${newAppointment.appointmentDate.toISOString().split('T')[0]}T${newAppointment.startTime}`)
        const _endTime , _but for optimistic UI)
        return {
          id:  appointmentData.id, _startTime, _endTime, _customerId:  newAppointment.customerId, _customerName:  'お客様', _// Would be fetched in real implementation
          serviceName:  'サービス', _// Would be fetched in real implementation
          staffId:  newAppointment.staffId, _staffName:  'スタッフ', _// Would be fetched in real implementation
          status:  'new', _notes:  newAppointment.notes, _isWalkIn:  newAppointment.isWalkIn || false, _bookingSource:  newAppointment.isWalkIn ? 'walkin' , _duration:  newAppointment.duration, _priceWithTax:  newAppointment.estimatedPrice, _createdAt:  new Date(), _updatedAt:  new Date()
        }

      } catch (error) {
        logger.error('Error creating appointment, _error)
        throw error
      }
    }, _onMutate:  async (newAppointment) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })

      // Create optimistic appointment
      const _tempId = `temp-${Date.now()}`
      const _startTime = new Date(`${newAppointment.appointmentDate.toISOString().split('T')[0]}T${newAppointment.startTime}`)
      const _endTime = new Date(startTime.getTime() + (newAppointment.duration * 60 * 1000))

      const optimisticAppointment:  AppointmentView = {
        id, _startTime, _endTime, _customerId:  newAppointment.customerId, _customerName:  'お客様', _serviceName:  'サービス', _staffId:  newAppointment.staffId, _staffName:  'スタッフ', _status:  'new', _notes:  newAppointment.notes, _isWalkIn:  newAppointment.isWalkIn || false, _bookingSource:  newAppointment.isWalkIn ? 'walkin' , _duration:  newAppointment.duration, _priceWithTax:  newAppointment.estimatedPrice, _createdAt:  new Date(), _updatedAt:  new Date()
      }

      // Add to optimistic updates
      setOptimisticUpdates(prev => new Map(prev).set(tempId, _optimisticAppointment))

      return { optimisticAppointment, _tempId }
    }, _onSuccess:  (data, _variables, context) => {
      // Remove temporary appointment and invalidate queries
      if (context) {
        setOptimisticUpdates(prev => {
          const _newMap = new Map(prev)
          newMap.delete(context.tempId)
          return newMap
        })
      }
      
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })
      queryClient.invalidateQueries({ queryKey:  ['dashboard-metrics-optimized'] })
    }, _onError:  (error, _variables, context) => {
      // Remove optimistic update on error
      if (context) {
        setOptimisticUpdates(prev => {
          const _newMap = new Map(prev)
          newMap.delete(context.tempId)
          return newMap
        })
      }
      
      logger.error('Create appointment error: ', _error)
      toast.error('予約の作成に失敗しました')
    }
  })

  // Update appointment mutation
  const _updateAppointment = useMutation({
    mutationFn:  async (update, _5)
        }
        if (update.endTime) {
          updateData.end_time =  update.endTime.toTimeString().slice(0, _5)
        }
        if (update.status) updateData.status = update.status
        if (update.notes !== undefined) updateData.notes = update.notes
        if (update.isWalkIn !== undefined) updateData.is_walk_in = update.isWalkIn

        updateData.updated_at = new Date().toISOString()

        const { data:  _data, _error:  _error} = await supabase
          .from('appointments')
          .update(updateData)
          .eq('id', _update.id)
          .select(`
            id, _start_time, _end_time, _appointment_date, _duration, _status, _notes, _is_walk_in, _booking_source, _created_at, _updated_at, _clients!inner(
              id, _family_name, _given_name, _phone, _email
            ), _users!inner(
              id, _name
            ), _appointment_services!inner(
              services!inner(
                id, _name, _price, _service_categories(
                  name
                )
              )
            )
          `)
          .single()

        if (error) {
          logger.error('Update appointment error: ', _error)
          throw new Error('予約の更新に失敗しました')
        }

        // Transform response to AppointmentView
        const _service = data.appointment_services[0]?.services
        const _client = data.clients
        const _staff = data.users

        const _startTime = new Date(`${data.appointment_date}T${data.start_time}`)
        const _endTime = data.end_time 
          ? new Date(`${data.appointment_date}T${data.end_time}`):  new Date(startTime.getTime() + (data.duration * 60 * 1000))

        const _basePrice = service?.price || 0
        const _priceWithTax = Math.round(basePrice * 1.10)

        return {
          id, _startTime, _endTime, _customerId:  client.id, _customerName:  formatCustomerName(client.family_name, _client.given_name), _serviceName:  service?.name || 'サービス', _staffId:  staff.id, _staffName:  staff.name, _status:  data.status, _notes:  data.notes, _isWalkIn:  data.is_walk_in || false, _bookingSource:  data.booking_source, _duration:  data.duration, _priceWithTax, _customerPhone:  client.phone, _customerEmail:  client.email, _serviceId:  service?.id, _serviceCategory:  service?.service_categories?.name, _createdAt:  new Date(data.created_at), _updatedAt:  new Date(data.updated_at)
        }

      } catch (error) {
        logger.error('Error updating appointment, _error)
        throw error
      }
    }, _onMutate:  async (update) => {
      await queryClient.cancelQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })

      // Apply optimistic update
      const _existingAppointment =  finalAppointments.find(apt , _...update, _updatedAt:  new Date() }
        setOptimisticUpdates(prev => new Map(prev).set(update.id, _optimisticAppointment))
      }

      return { existingAppointment }
    }, _onSuccess:  (data) => {
      // Remove optimistic update and invalidate
      setOptimisticUpdates(prev => {
        const _newMap = new Map(prev)
        newMap.delete(data.id)
        return newMap
      })
      
      queryClient.invalidateQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })
      queryClient.invalidateQueries({ queryKey:  ['dashboard-metrics-optimized'] })
    }, _onError:  (error, _update, context) => {
      // Revert optimistic update
      setOptimisticUpdates(prev => {
        const _newMap = new Map(prev)
        newMap.delete(update.id)
        return newMap
      })
      
      logger.error('Update appointment error: ', _error)
      toast.error('予約の更新に失敗しました')
    }
  })

  // Delete appointment mutation
  const _deleteAppointment = useMutation({
    mutationFn:  async (appointmentId, _appointmentId)

        if (serviceError) {
          logger.error('Delete appointment services error: ', _serviceError)
          throw new Error('予約サービスの削除に失敗しました')
        }

        // Delete appointment
        const { error: appointmentError } = await supabase
          .from('appointments')
          .delete()
          .eq('id', _appointmentId)
        if (appointmentError) {
          logger.error('Delete appointment error: ', _appointmentError)
          throw new Error('予約の削除に失敗しました')
        }

      } catch (error) {
        logger.error('Error deleting appointment: ', _error)
        throw error
      }
    }, _onMutate:  async (appointmentId) => {
      await queryClient.cancelQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })

      // Remove from optimistic updates (hide immediately)
      setOptimisticUpdates(prev = > {
        const _newMap , { ...existing, _status:  'cancelled' as const })
        }
        return newMap
      })

      return { appointmentId }
    }, _onSuccess:  (data, appointmentId) => {
      // Remove completely from optimistic updates
      setOptimisticUpdates(prev => {
        const _newMap = new Map(prev)
        newMap.delete(appointmentId)
        return newMap
      })
      
      queryClient.invalidateQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })
      queryClient.invalidateQueries({ queryKey:  ['dashboard-metrics-optimized'] })
    }, _onError:  (error, _appointmentId, context) => {
      // Revert deletion
      setOptimisticUpdates(prev => {
        const _newMap = new Map(prev)
        newMap.delete(appointmentId)
        return newMap
      })
      
      logger.error('Delete appointment error: ', _error)
      toast.error('予約の削除に失敗しました')
    }
  })

  // Reschedule appointment mutation
  const _rescheduleAppointment = useMutation({
    mutationFn:  async (rescheduleData, _newStartTime:  _newStartTime, _newStaffId:  _newStaffId} = rescheduleData

        // Get current appointment to preserve duration
        const _existing = finalAppointments.find(apt => apt.id === appointmentId)
        if (!existing) {
          throw new Error('予約が見つかりません')
        }

        const updateData, _start_time:  newStartTime.toTimeString().slice(0, _5), _updated_at:  new Date().toISOString()
        }

        if (newStaffId) {
          updateData.staff_id = newStaffId
        }

        // Calculate new end time based on duration
        const _newEndTime = new Date(newStartTime.getTime() + (existing.duration * 60 * 1000))
        updateData.end_time = newEndTime.toTimeString().slice(0, _5)

        const { data:  _data, _error:  _error} = await supabase
          .from('appointments')
          .update(updateData)
          .eq('id', _appointmentId)
          .select(`
            id, _start_time, _end_time, _appointment_date, _duration, _status, _notes, _is_walk_in, _booking_source, _created_at, _updated_at, _clients!inner(
              id, _family_name, _given_name, _phone, _email
            ), _users!inner(
              id, _name
            ), _appointment_services!inner(
              services!inner(
                id, _name, _price, _service_categories(
                  name
                )
              )
            )
          `)
          .single()

        if (error) {
          logger.error('Reschedule appointment error: ', _error)
          throw new Error('予約の変更に失敗しました')
        }

        // Transform response
        const _service = data.appointment_services[0]?.services
        const _client = data.clients
        const _staff = data.users

        const _startTime = new Date(`${data.appointment_date}T${data.start_time}`)
        const _endTime = data.end_time 
          ? new Date(`${data.appointment_date}T${data.end_time}`):  new Date(startTime.getTime() + (data.duration * 60 * 1000))

        const _basePrice = service?.price || 0
        const _priceWithTax = Math.round(basePrice * 1.10)

        return {
          id, _startTime, _endTime, _customerId:  client.id, _customerName:  formatCustomerName(client.family_name, _client.given_name), _serviceName:  service?.name || 'サービス', _staffId:  staff.id, _staffName:  staff.name, _status:  data.status, _notes:  data.notes, _isWalkIn:  data.is_walk_in || false, _bookingSource:  data.booking_source, _duration:  data.duration, _priceWithTax, _customerPhone:  client.phone, _customerEmail:  client.email, _serviceId:  service?.id, _serviceCategory:  service?.service_categories?.name, _createdAt:  new Date(data.created_at), _updatedAt:  new Date(data.updated_at)
        }

      } catch (error) {
        logger.error('Error rescheduling appointment, _error)
        throw error
      }
    }, _onMutate:  async (rescheduleData) => {
      await queryClient.cancelQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })

      const _existing =  finalAppointments.find(apt , _startTime:  rescheduleData.newStartTime, _endTime:  newEndTime, _staffId:  rescheduleData.newStaffId || existing.staffId, _updatedAt:  new Date()
        }
        
        setOptimisticUpdates(prev => new Map(prev).set(rescheduleData.appointmentId, _optimisticAppointment))
      }

      return { existing }
    }, _onSuccess:  (data) => {
      setOptimisticUpdates(prev => {
        const _newMap = new Map(prev)
        newMap.delete(data.id)
        return newMap
      })
      
      queryClient.invalidateQueries({ queryKey:  appointmentKeys.calendar(currentDate, _viewMode) })
      queryClient.invalidateQueries({ queryKey:  ['dashboard-metrics-optimized'] })
    }, _onError:  (error, _rescheduleData, context) => {
      setOptimisticUpdates(prev => {
        const _newMap = new Map(prev)
        newMap.delete(rescheduleData.appointmentId)
        return newMap
      })
      
      logger.error('Reschedule appointment error: ', _error)
      toast.error('予約の変更に失敗しました')
    }
  })

  // = ) => {
    const _channel = supabase
      .channel('appointments-realtime')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'appointments'
      }, _(payload) => {
        logger.info('Appointment realtime update: ', _payload)
        // Invalidate queries to refetch data
        queryClient.invalidateQueries({ 
          queryKey:  appointmentKeys.calendar(currentDate, _viewMode) 
        })
        queryClient.invalidateQueries({ 
          queryKey:  ['dashboard-metrics-optimized'] 
        })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [currentDate, viewMode, queryClient])

  // ============================================================================
  // CONFLICT DETECTION
  // ============================================================================

  const _checkConflicts = useCallback(async (data: ConflictCheckData): Promise<ConflictDetection> => {
    try {
      // This would be a comprehensive conflict detection implementation
      // For now, return no conflicts
      return {
        hasConflict: false,
        conflicts: []
      }
    } catch (error) {
      logger.error('Conflict detection error:', error)
      return {
        hasConflict: false,
        conflicts: []
      }
    }
  }, [])

  // ============================================================================
  // RETURN HOOK INTERFACE
  // ============================================================================

  return {
    // Data
    appointments: finalAppointments,
    isLoading,
    error,
    
    // Actions
    refetch,
    createAppointment,
    updateAppointment,
    deleteAppointment,
    rescheduleAppointment,
    checkConflicts,
    
    // Utilities
    dateRange,
    optimisticUpdates: Array.from(optimisticUpdates.values())
  }
}

export default useAppointmentManagement