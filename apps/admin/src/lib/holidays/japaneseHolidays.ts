/**
 * Japanese Holidays Integration for Staff Scheduling
 * 
 * Provides utilities for integrating Japanese national holidays into staff scheduling.
 * Holidays are displayed as optional work days, not forced off days.
 * 
 * Features:
 * - Holiday detection and display
 * - Optional work day indication  
 * - Japanese cultural compliance
 * - Integration with existing japanese-compliance package
 */

import { JAPANESE_HOLIDAYS_2024_HOLIDAYS_2024, JAPANESE_HOLIDAYS_2025_HOLIDAYS_2025, isJapaneseHoliday, getJapaneseHolidayName, toJapanTime } from '@salonx/japanese-compliance
// =============================================================================
// TYPES
// =============================================================================

export interface HolidayInfo {
  date: string // YYYY-MM-DD format
  name: string
  isOptional: boolean // Always true for holidays in salon context
  workingStaff?: string[] // Staff IDs who choose to work on this holiday
}

export interface _ScheduleDay {
  date: string // YYYY-MM-DD format
  isHoliday: boolean
  holidayName?: string
  isOptionalWorkDay: boolean
  staffSchedules: StaffDaySchedule[]
}

export interface StaffDaySchedule {
  staffId: string
  staffName: string
  startTime: string | null // HH:MM format or null if not working
  endTime: string | null // HH:MM format or null if not working
  isWorking: boolean
  breaks: StaffBreakTime[]
  isOptionalWork?: boolean // Working on holiday
}

export interface StaffBreakTime {
  id: string
  startTime: string // HH:MM format
  duration: number // minutes
  type: 'lunch' | 'short' | 'personal'
  displayName: string // Japanese display name
}

// =============================================================================
// JAPANESE SCHEDULE TERMINOLOGY
// =============================================================================

export const _SCHEDULE_TERMS = {
  schedule: 'スケジュール',
  availability: '勤務可能時間',
  workingHours: '勤務時間',
  break: '休憩',
  lunch: '昼休み',
  shortBreak: '小休憩',
  personalBreak: '私用休憩',
  holiday: '祝日',
  workingDay: '勤務日',
  dayOff: '休日',
  optionalWork: '任意出勤',
  timeSlot: '時間枠',
  available: '空き',
  booked: '予約済み',
  blocked: '使用不可',
  dailySchedule: '日別スケジュール',
  weeklyView: '週間表示',
  monthlyView: '月間表示'
} as const

export const _BREAK_TYPE_LABELS = {
  lunch: '昼休み',
  short: '小休憩', 
  personal: '私用休憩'
} as const

// =============================================================================
// HOLIDAY UTILITIES
// =============================================================================

/**
 * Get holiday information for a specific date
 */
export function getHolidayInfo(date: Date): HolidayInfo | null {
  const dateString = toJapanTime(date).toISOString().split('T')[0]
  if (!isJapaneseHoliday(date)) {
    return null
  }
  
  const holidayName = getJapaneseHolidayName(date)
  if (!holidayName) {
    return null
  }
  
  return {
    date: dateString,
    name: holidayName,
    isOptional: true, // All holidays are optional work days in salon context
    workingStaff: [] // Will be populated by schedule data
  }
}

/**
 * Get all holidays for a date range
 */
export function _getHolidaysInRange(startDate: Date, endDate: Date): HolidayInfo[] {
  const holidays: HolidayInfo[] = []
  const current = new Date(startDate)
  
  while (current <= endDate) {
    const holidayInfo = getHolidayInfo(current)
    if (holidayInfo) {
      holidays.push(holidayInfo)
    }
    current.setDate(current.getDate() + 1)
  }
  
  return holidays
}

/**
 * Check if a date is a holiday and return display info
 */
export function _getScheduleDisplayInfo(date: Date): {
  isHoliday: boolean
  holidayName?: string
  displayClass: string
  tooltip?: string
} {
  const holidayInfo = getHolidayInfo(date)
  
  if (holidayInfo) {
    return {
      isHoliday: true,
      holidayName: holidayInfo.name,
      displayClass: 'holiday-optional-work',
      tooltip: `${holidayInfo.name} - ${SCHEDULE_TERMS.optionalWork}`
    }
  }
  
  return {
    isHoliday: false,
    displayClass: 'regular-day'
  }
}

// =============================================================================
// TIME SLOT UTILITIES
// =============================================================================

/**
 * Generate 10-minute time slots for a day
 */
export function _generateTimeSlots(
  startHour: number = 9, 
  endHour: number = 21
): string[] {
  const slots: string[] = []
  
  for (const hour = startHour; hour < endHour; hour++) {
    for (const minute = 0; minute < 60; minute += 10) {
      const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      slots.push(timeString)
    }
  }
  
  return slots
}

/**
 * Check if a time slot is blocked by a break
 */
export function _isTimeSlotBlocked(
  timeSlot: string,
  breaks: StaffBreakTime[]
): { blocked: boolean; breakInfo?: StaffBreakTime } {
  const [slotHour, slotMinute] = timeSlot.split(':').map(Number)
  const slotMinutes = slotHour * 60 + slotMinute
  
  for (const breakTime of breaks) {
    const [breakHour, breakMinute] = breakTime.startTime.split(':').map(Number)
    const breakStartMinutes = breakHour * 60 + breakMinute
    const breakEndMinutes = breakStartMinutes + breakTime.duration
    
    if (slotMinutes >= breakStartMinutes && slotMinutes < breakEndMinutes) {
      return { blocked: true, breakInfo: breakTime }
    }
  }
  
  return { blocked: false }
}

/**
 * Format break duration for display
 */
export function _formatBreakDuration(durationMinutes: number): string {
  if (durationMinutes < 60) {
    return `${durationMinutes}分`
  }
  
  const hours = Math.floor(durationMinutes / 60)
  const minutes = durationMinutes % 60
  
  if (minutes === 0) {
    return `${hours}時間`
  }
  
  return `${hours}時間${minutes}分`
}

/**
 * Get display name for break type
 */
export function _getBreakDisplayName(breakType: 'lunch' | 'short' | 'personal'): string {
  return BREAK_TYPE_LABELS[breakType] || BREAK_TYPE_LABELS.short
}

// =============================================================================
// SCHEDULE VALIDATION
// =============================================================================

/**
 * Validate staff schedule for Japanese business rules
 */
export function _validateStaffSchedule(schedule: StaffDaySchedule): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  
  // Check working hours if staff is working
  if (schedule.isWorking && schedule.startTime && schedule.endTime) {
    const [startHour, startMinute] = schedule.startTime.split(':').map(Number)
    const [endHour, endMinute] = schedule.endTime.split(':').map(Number)
    const startMinutes = startHour * 60 + startMinute
    const endMinutes = endHour * 60 + endMinute
    
    if (endMinutes <= startMinutes) {
      errors.push('終了時間は開始時間より後である必要があります')
    }
    
    // Check minimum shift length (2 hours)
    if (endMinutes - startMinutes < 120) {
      errors.push('勤務時間は最低2時間以上である必要があります')
    }
    
    // Check maximum shift length (12 hours)
    if (endMinutes - startMinutes > 720) {
      errors.push('勤務時間は最大12時間までです')
    }
  }
  
  // Validate break times
  for (const breakTime of schedule.breaks) {
    if (schedule.startTime && schedule.endTime) {
      const [breakHour, breakMinute] = breakTime.startTime.split(':').map(Number)
      const [startHour, startMinute] = schedule.startTime.split(':').map(Number)
      const [endHour, endMinute] = schedule.endTime.split(':').map(Number)
      const breakMinutes = breakHour * 60 + breakMinute
      const startMinutes = startHour * 60 + startMinute
      const endMinutes = endHour * 60 + endMinute
      
      if (breakMinutes < startMinutes || breakMinutes + breakTime.duration > endMinutes) {
        errors.push(`${breakTime.displayName}が勤務時間外です`)
      }
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// =============================================================================
// EXPORT ALL UTILITIES
// =============================================================================

export {
  // Holiday utilities
  isJapaneseHoliday,
  getJapaneseHolidayName,
  
  // Time utilities
  toJapanTime
}

const japaneseHolidaysConfig = {
  SCHEDULE_TERMS,
  BREAK_TYPE_LABELS,
  getHolidayInfo,
  getHolidaysInRange,
  getScheduleDisplayInfo,
  generateTimeSlots,
  isTimeSlotBlocked,
  formatBreakDuration,
  getBreakDisplayName,
  validateStaffSchedule
}

export default japaneseHolidaysConfig