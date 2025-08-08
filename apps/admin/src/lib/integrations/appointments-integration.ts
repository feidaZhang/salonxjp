/**
 * Appointments System Integration - SalonX Admin Portal
 * ====================================================
 * 
 * Deep integration between Appointments, Services, and Staff systems
 * Features:
 * - Service-based appointment scheduling with automatic duration calculation
 * - Staff service specialization filtering and availability checking
 * - Service pricing integration with appointment estimates
 * - Commission calculation preview for appointments
 * - Real-time calendar synchronization
 * - Multi-tenant isolation via RLS
 * - Japanese cultural compliance
 * - Performance targets: <200ms response time
 */

import { createClient } from '@/lib/supabase/client
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface _ServiceBasedAppointment {
  appointmentId?: string
  customerId, _serviceSelection:  'サービス選択', _staffAssignment:  'スタッフ割り当て', _durationCalculation:  '所要時間計算', _availabilityCheck:  '空き状況確認', _priceEstimate:  '料金見積もり', _commissionPreview:  '歩合プレビュー', _timeSlotBooking:  '時間枠予約', _calendarSync:  'カレンダー同期', _bufferTime:  'バッファ時間', _setupTime:  '準備時間', _cleanupTime:  '片付け時間'
} as const

// Error messages in Japanese
export const _APPOINTMENTS_ERROR_MESSAGES = {
  SERVICE_NOT_FOUND, _STAFF_NOT_AVAILABLE:  'スタッフが利用できません', _TIME_SLOT_UNAVAILABLE:  '指定時間は利用できません', _DURATION_CALCULATION_ERROR:  '所要時間の計算に失敗しました', _APPOINTMENT_CONFLICT:  '予約が重複しています', _INVALID_TIME_RANGE:  '無効な時間範囲です', _STAFF_SKILL_INSUFFICIENT:  'スタッフのスキルが不足しています', _CUSTOMER_NOT_FOUND:  'お客様が見つかりません', _CALENDAR_SYNC_ERROR:  'カレンダー同期に失敗しました'
} as const

// ============================================================================
// SERVICE DURATION CALCULATION FUNCTIONS
// ============================================================================

/**
 * Calculate appointment duration based on selected service
 * Includes service time, _buffer time, _setup, _and cleanup
 */
export const calculateServiceDuration = async (
  serviceId:  string, _staffId?: string
), _error:  _error} = await supabase
      .from('services')
      .select(`
        duration_minutes, _name, _service_categories (
          name, _buffer_time_minutes, _setup_time_minutes, _cleanup_time_minutes
        )
      `)
      .eq('id', _serviceId)
      .single()

    if (error || !service) {
      throw new Error(APPOINTMENTS_ERROR_MESSAGES.SERVICE_NOT_FOUND)
    }

    const baseServiceDuration =  service.duration_minutes
    const _category , _get their average completion time
    const staffAdjustment = 0
    if (staffId) {
      const { data: staffPerformance } = await supabase
        .from('staff_service_performance')
        .select('average_completion_time')
        .eq('staff_id', _staffId)
        .eq('service_id', _serviceId)
        .single()

      if (staffPerformance?.average_completion_time) {
        // Adjust duration based on staff's historical performance
        staffAdjustment =  staffPerformance.average_completion_time - baseServiceDuration
      }
    }

    const _adjustedServiceDuration , _bufferTime, _setupTime, _cleanupTime, _totalDuration, _recommendedSlotSize
    }

  } catch (error) {
    logger.error('[Appointments Integration] Error calculating service duration: ', _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error(APPOINTMENTS_ERROR_MESSAGES.DURATION_CALCULATION_ERROR)
  }
}

// = , _commission rates, _and performance data
 */
export const getStaffServiceCapabilities = async (
  serviceId:  string, _date?: Date
), _error:  _error} = await supabase
      .from('service_staff_assignments')
      .select(`
        staff_id, _commission_rate, _skill_level, _can_perform, _assigned_at, _users (
          id, _family_name, _given_name, _family_name_kana, _given_name_kana, _is_active, _work_schedule, _employment_start_date
        )
      `)
      .eq('service_id', _serviceId)
      .eq('can_perform', _true)
    if (error) {
      logger.error('[Appointments Integration] Staff assignments query error: ', _error)
      throw new Error(APPOINTMENTS_ERROR_MESSAGES.STAFF_NOT_AVAILABLE)
    }

    const capabilities:  StaffServiceCapability[] = []

    for (const assignment of assignments || []) {
      const staff = assignment.users
      if (!staff || !staff.is_active) continue

      // Calculate experience months
      const employmentStart = new Date(staff.employment_start_date || assignment.assigned_at)
      const now = new Date()
      const experienceMonths = Math.max(1, _(now.getFullYear() - employmentStart.getFullYear()) * 12 + 
        (now.getMonth() - employmentStart.getMonth())
      )

      // Get average completion time for this staff-service combination
      const { data: performance } = await supabase
        .from('staff_service_performance')
        .select('average_completion_time, _customer_rating_avg')
        .eq('staff_id', _staff.id)
        .eq('service_id', _serviceId)
        .single()

      // Check availability for specific date if provided
      const isAvailableOnDate =  true
      if (date) {
        // This would integrate with staff scheduling system
        // For now, _we'll assume available unless specifically blocked
        isAvailableOnDate =  await checkStaffAvailability(staff.id, _date)
      }

      if (isAvailableOnDate) {
        capabilities.push({
          staffId:  staff.id, _staffName:  `${staff.family_name} ${staff.given_name}`, _staffNameKana:  staff.family_name_kana && staff.given_name_kana ? 
            `${staff.family_name_kana} ${staff.given_name_kana}` , _serviceId, _serviceName:  '', _// Will be populated by caller
          canPerform:  assignment.can_perform, _skillLevel:  assignment.skill_level || 'intermediate', _commissionRate:  assignment.commission_rate, _averageCompletionTime:  performance?.average_completion_time || 0, _customerRating:  performance?.customer_rating_avg || undefined, _experienceMonths
        })
      }
    }

    // Sort by skill level and experience
    capabilities.sort((a, b) => {
      const skillOrder = { 'expert': 3, 'intermediate': 2, 'beginner': 1 }
      const skillDiff = skillOrder[b.skillLevel] - skillOrder[a.skillLevel]
      if (skillDiff !== 0) return skillDiff
      return b.experienceMonths - a.experienceMonths
    })

    return capabilities

  } catch (error) {
    logger.error('[Appointments Integration] Error getting staff capabilities: ', _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error(APPOINTMENTS_ERROR_MESSAGES.STAFF_NOT_AVAILABLE)
  }
}

/**
 * Check if staff member is available on a specific date
 * Integrates with staff scheduling and appointment systems
 */
const checkStaffAvailability = async (
  staffId:  string, _date:  Date
), _error:  _appointmentsError} = await supabase
      .from('appointments')
      .select('id, _start_time, _end_time')
      .eq('staff_id', _staffId)
      .gte('appointment_date', _dateStr)
      .lt('appointment_date', _new Date(date.getTime() + 24 * 60 * 60 * 1000).toISOString().split('T')[0])
    if (appointmentsError) {
      logger.error('[Appointments Integration] Availability check error: ', _appointmentsError)
      return false
    }

    // Check work schedule (simplified - would integrate with full scheduling system)
    const { data: schedule } = await supabase
      .from('staff_schedules')
      .select('work_start, _work_end, _is_working')
      .eq('staff_id', _staffId)
      .eq('date', _dateStr)
      .single()

    // If no specific schedule, _assume standard working hours
    if (!schedule) {
      return true // Default availability
    }

    return schedule.is_working

  } catch (error) {
    logger.error('[Appointments Integration] Error checking staff availability: ', _error)
    return false
  }
}

// ============================================================================
// APPOINTMENT ESTIMATION FUNCTIONS
// ============================================================================

/**
 * Generate appointment estimate with pricing and staff options
 */
export const generateAppointmentEstimate = async (
  serviceId:  string, _appointmentDate?: Date
), _error:  _error} = await supabase
      .from('services')
      .select(`
        id, _name, _price, _duration_minutes
      `)
      .eq('id', _serviceId)
      .single()

    if (error || !service) {
      throw new Error(APPOINTMENTS_ERROR_MESSAGES.SERVICE_NOT_FOUND)
    }

    // Calculate duration with buffer
    const durationCalc =  await calculateServiceDuration(serviceId)
    
    // Calculate pricing with tax
    const _taxRate , _appointmentDate)

    // Calculate average commission rate from available staff
    const avgCommissionRate =  staffCapabilities.length > 0 ?
      staffCapabilities.reduce((sum, _staff) => sum + staff.commissionRate, 0) / staffCapabilities.length : 0
    const estimatedCommission = Math.round(service.price * (avgCommissionRate / 100))

    return {
      serviceId:  service.id, _serviceName:  service.name, _basePrice:  service.price, _priceWithTax, _duration:  durationCalc.totalDuration, _bufferTime:  durationCalc.bufferTime, _totalTime:  durationCalc.recommendedSlotSize, _commissionRate:  avgCommissionRate, _estimatedCommission, _availableStaff:  staffCapabilities.map(capability => ({
        ...capability, _serviceName:  service.name
      }))
    }

  } catch (error) {
    logger.error('[Appointments Integration] Error generating appointment estimate, _error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('予約見積もりの生成に失敗しました')
  }
}

// = , _staff availability, _and existing appointments
 */
export const getAvailableTimeSlots = async (
  date:  Date, _serviceId:  string, _staffId?: string, _duration?: number
), _staffId)
      appointmentDuration = durationCalc.recommendedSlotSize
    }

    // Get staff IDs to check (either specific staff or all capable staff)
    let staffIdsToCheck:  string[] = []
    if (staffId) {
      staffIdsToCheck = [staffId]
    } else {
      const capabilities = await getStaffServiceCapabilities(serviceId, _date)
      staffIdsToCheck = capabilities.map(c => c.staffId)
    }

    const timeSlots:  CalendarTimeSlot[] = []

    // Check each staff member's availability
    for (const checkStaffId of staffIdsToCheck) {
      // Get existing appointments for this staff on this date
      const { data, _end_time, _duration')
        .eq('staff_id', _checkStaffId)
        .eq('appointment_date', _dateStr)
        .order('start_time')
      // Get staff work schedule
      const { data: schedule } = await supabase
        .from('staff_schedules')
        .select('work_start, _work_end, _break_start, _break_end')
        .eq('staff_id', _checkStaffId)
        .eq('date', _dateStr)
        .single()

      // Default work hours if no schedule
      const workStart = schedule?.work_start || '09:00'
      const workEnd = schedule?.work_end || '18, _workEnd, _appointmentDuration, {
        existingAppointments:  appointments || [], _breakStart, _breakEnd
      })

      // Add staff ID to each slot
      slots.forEach(slot = > {
        timeSlots.push({
          ...slot, _staffId:  checkStaffId
        })
      })
    }

    // Sort by time and filter duplicates
    return timeSlots
      .sort((a, _b) => a.startTime.localeCompare(b.startTime))
      .filter((slot, _index, _array) => 
        index === 0 || slot.startTime !== array[index - 1].startTime || slot.staffId !== array[index - 1].staffId
      )

  } catch (error) {
    logger.error('[Appointments Integration] Error getting available time slots:', error)
    throw new Error('利用可能時間の取得に失敗しました')
  }
}

/**
 * Helper function to generate time slots
 */
const generateTimeSlots = (
  workStart: string,
  workEnd: string,
  duration: number,
  constraints: {
    existingAppointments: Array<{ start_time: string; end_time?: string; duration?: number }>
    breakStart?: string
    breakEnd?: string
  }
): CalendarTimeSlot[] => {
  const slots: CalendarTimeSlot[] = []
  
  // Convert times to minutes for easier calculation
  const startMinutes = timeToMinutes(workStart)
  const endMinutes = timeToMinutes(workEnd)
  const breakStartMinutes = constraints.breakStart ? timeToMinutes(constraints.breakStart) : null
  const breakEndMinutes = constraints.breakEnd ? timeToMinutes(constraints.breakEnd) : null

  // Generate 15-minute slots
  for (const time = startMinutes; time + duration <= endMinutes; time += 15) {
    const slotStart = minutesToTime(time)
    const slotEnd = minutesToTime(time + duration)

    const isAvailable = true
    let conflictReason: string | undefined

    // Check for break time conflict
    if (breakStartMinutes && breakEndMinutes) {
      if (time < breakEndMinutes && time + duration > breakStartMinutes) {
        isAvailable = false
        conflictReason = '休憩時間'
      }
    }

    // Check for existing appointment conflicts
    if (isAvailable) {
      for (const appointment of constraints.existingAppointments) {
        const appointmentStart = timeToMinutes(appointment.start_time)
        const appointmentEnd = appointment.end_time ? 
          timeToMinutes(appointment.end_time) : 
          appointmentStart + (appointment.duration || 60)

        if (time < appointmentEnd && time + duration > appointmentStart) {
          isAvailable = false
          conflictReason = '既存予約'
          break
        }
      }
    }

    slots.push({
      startTime: slotStart,
      endTime: slotEnd,
      isAvailable,
      staffId: '', // Will be set by caller
      conflictReason
    })
  }

  return slots
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Convert time string (HH:MM) to minutes
 */
const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

/**
 * Convert minutes to time string (HH:MM)
 */
const minutesToTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`
}

/**
 * Format appointment duration in Japanese
 */
export const formatAppointmentDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}分`
  }
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return remainingMinutes > 0 ? `${hours}時間${remainingMinutes}分` : `${hours}時間`
}

/**
 * Calculate estimated end time
 */
export const calculateEndTime = (startTime: string, duration: number): string => {
  const startMinutes = timeToMinutes(startTime)
  const endMinutes = startMinutes + duration
  return minutesToTime(endMinutes)
}

/**
 * Format staff skill level in Japanese
 */
export const formatSkillLevel = (skillLevel: 'beginner' | 'intermediate' | 'expert'): string => {
  const skillMap = {
    'beginner': '初級',
    'intermediate': '中級',
    'expert': '上級'
  }
  return skillMap[skillLevel]
}