/**
 * SalonX Appointment Utilities - Transformation and Helper Functions
 * =================================================================
 * 
 * Utility functions for appointment system following Japanese business rules:
 * - Transform database types to business types
 * - Japanese time formatting (10:00 -> 10時00分)
 * - Capacity calculations and conflict detection
 * - Professional naming conventions throughout
 */

import type {
  AppointmentService,
  StaffSchedule,
  AppointmentAuditTrail,
  BusinessAppointment,
  BusinessAppointmentService,
  BusinessStaffSchedule,
  BusinessAuditEntry,
  TimeSlot,
  CapacityResult,
  AppointmentConflict,
  CalendarAppointmentItem,
  AppointmentListItem,
  APPOINTMENT_TERMS
} from './appointment-types'

import type {
  Appointment as DatabaseAppointment,
  Client,
  User
} from './database.types'

import type {
  BusinessClient,
  BusinessUser,
  BusinessService
} from './business'

// ============================================
// DATABASE TO BUSINESS TRANSFORMATIONS
// ============================================

/**
 * Transform database appointment to business appointment
 */
export function toBusinessAppointment(
  dbAppointment: DatabaseAppointment,
  relations?: {
    client?: Client
    staff?: User
    services?: AppointmentService[]
    auditTrail?: AppointmentAuditTrail[]
  }
): BusinessAppointment {
  const startTime = new Date(dbAppointment.start_time)
  const endTime = new Date(dbAppointment.end_time)
  
  return {
    id: dbAppointment.id,
    salonId: dbAppointment.salon_id,
    clientId: dbAppointment.client_id,
    staffId: dbAppointment.staff_id,
    startTime,
    endTime,
    status: dbAppointment.status,
    totalPrice: dbAppointment.total_price ?? undefined,
    notes: dbAppointment.notes ?? undefined,
    isWalkIn: dbAppointment.is_walk_in,
    cancelledAt: dbAppointment.cancelled_at ? new Date(dbAppointment.cancelled_at) : undefined,
    cancelledBy: dbAppointment.cancelled_by ?? undefined,
    cancellationReason: dbAppointment.cancellation_reason ?? undefined,
    createdAt: new Date(dbAppointment.created_at),
    updatedAt: new Date(dbAppointment.updated_at),
    createdBy: dbAppointment.created_by ?? undefined,
    
    // Computed properties
    duration: calculateDurationMinutes(startTime, endTime),
    formattedTimeRange: formatTimeRange(startTime, endTime),
    formattedDate: formatJapaneseDate(startTime),
    statusDisplay: getStatusDisplay(dbAppointment.status),
    canBeCancelled: canCancelAppointment(dbAppointment),
    canBeModified: canModifyAppointment(dbAppointment),
    hoursUntilAppointment: calculateHoursUntil(startTime),
    isToday: isSameDay(startTime, new Date()),
    isTomorrow: isSameDay(startTime, getTomorrow()),
    isPast: startTime < new Date(),
    totalPriceWithTax: dbAppointment.total_price ? Math.floor(dbAppointment.total_price * 1.1) : 0,
    formattedTotalPrice: dbAppointment.total_price ? formatPrice(Math.floor(dbAppointment.total_price * 1.1)) : '未定'
  }
}

/**
 * Transform database appointment service to business appointment service
 */
export function toBusinessAppointmentService(
  dbAppointmentService: AppointmentService,
  relations?: {
    service?: BusinessService
    staff?: BusinessUser
  }
): BusinessAppointmentService {
  return {
    id: dbAppointmentService.id,
    salonId: dbAppointmentService.salon_id,
    appointmentId: dbAppointmentService.appointment_id,
    serviceId: dbAppointmentService.service_id,
    staffId: dbAppointmentService.staff_id,
    price: dbAppointmentService.price,
    durationMinutes: dbAppointmentService.duration_minutes,
    displayOrder: dbAppointmentService.display_order,
    createdAt: new Date(dbAppointmentService.created_at),
    
    // Relations
    service: relations?.service,
    staff: relations?.staff,
    
    // Computed properties
    priceWithTax: Math.floor(dbAppointmentService.price * 1.1),
    formattedPrice: formatPrice(Math.floor(dbAppointmentService.price * 1.1)),
    formattedDuration: formatDuration(dbAppointmentService.duration_minutes)
  }
}

/**
 * Transform database staff schedule to business staff schedule
 */
export function toBusinessStaffSchedule(
  dbSchedule: StaffSchedule,
  relations?: {
    staff?: BusinessUser
    appointments?: BusinessAppointment[]
  }
): BusinessStaffSchedule {
  const date = new Date(dbSchedule.date)
  
  return {
    id: dbSchedule.id,
    salonId: dbSchedule.salon_id,
    staffId: dbSchedule.staff_id,
    date,
    startTime: dbSchedule.start_time ?? undefined,
    endTime: dbSchedule.end_time ?? undefined,
    breakStart: dbSchedule.break_start ?? undefined,
    breakEnd: dbSchedule.break_end ?? undefined,
    isAvailable: dbSchedule.is_available,
    notes: dbSchedule.notes ?? undefined,
    createdAt: new Date(dbSchedule.created_at),
    updatedAt: new Date(dbSchedule.updated_at),
    createdBy: dbSchedule.created_by ?? undefined,
    
    // Relations
    staff: relations?.staff,
    appointments: relations?.appointments || [],
    
    // Computed properties
    isDayOff: !dbSchedule.start_time || !dbSchedule.end_time,
    workingHours: calculateWorkingHours(dbSchedule.start_time, dbSchedule.end_time, dbSchedule.break_start, dbSchedule.break_end),
    breakDuration: calculateBreakDuration(dbSchedule.break_start, dbSchedule.break_end),
    availableSlots: generateAvailableSlots(dbSchedule, relations?.appointments || []),
    bookedSlots: generateBookedSlots(relations?.appointments || []),
    utilization: calculateUtilization(dbSchedule, relations?.appointments || []),
    nextAvailableSlot: findNextAvailableSlot(dbSchedule, relations?.appointments || [])
  }
}

// ============================================
// JAPANESE FORMATTING FUNCTIONS
// ============================================

/**
 * Format time range in Japanese style
 * @param start - Start time
 * @param end - End time
 * @returns "10時00分 - 11時30分"
 */
export function formatTimeRange(start: Date, end: Date): string {
  const startTime = start.toLocaleTimeString('ja-JP', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false
  }).replace(':', '時') + '分'
  
  const endTime = end.toLocaleTimeString('ja-JP', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false
  }).replace(':', '時') + '分'
  
  return `${startTime} - ${endTime}`
}

/**
 * Format duration in Japanese style
 * @param minutes - Duration in minutes
 * @returns "1時間30分" or "30分"
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  
  if (hours === 0) {
    return `${remainingMinutes}分`
  } else if (remainingMinutes === 0) {
    return `${hours}時間`
  } else {
    return `${hours}時間${remainingMinutes}分`
  }
}

/**
 * Format date in Japanese style
 * @param date - Date to format
 * @returns "2024年12月15日"
 */
export function formatJapaneseDate(date: Date): string {
  return date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

/**
 * Format price with tax included
 * @param amount - Amount in yen
 * @returns "¥1,100 (税込)"
 */
export function formatPrice(amount: number): string {
  return `¥${amount.toLocaleString('ja-JP')} (税込)`
}

/**
 * Get Japanese status display text
 */
export function getStatusDisplay(status: string): string {
  switch (status) {
    case 'confirmed': return '確定'
    case 'completed': return '完了'
    case 'cancelled': return 'キャンセル'
    case 'no_show': return '無断キャンセル'
    default: return status
  }
}

// ============================================
// CAPACITY AND SCHEDULING FUNCTIONS
// ============================================

/**
 * Calculate duration between two times in minutes
 */
export function calculateDurationMinutes(start: Date, end: Date): number {
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60))
}

/**
 * Calculate working hours for a staff schedule
 */
export function calculateWorkingHours(
  startTime?: string | null,
  endTime?: string | null,
  breakStart?: string | null,
  breakEnd?: string | null
): number {
  if (!startTime || !endTime) return 0
  
  const start = parseTime(startTime)
  const end = parseTime(endTime)
  const totalMinutes = (end - start) / (1000 * 60)
  
  let breakMinutes = 0
  if (breakStart && breakEnd) {
    const breakStartTime = parseTime(breakStart)
    const breakEndTime = parseTime(breakEnd)
    breakMinutes = (breakEndTime - breakStartTime) / (1000 * 60)
  }
  
  return Math.max(0, (totalMinutes - breakMinutes) / 60)
}

/**
 * Calculate break duration in minutes
 */
export function calculateBreakDuration(
  breakStart?: string | null,
  breakEnd?: string | null
): number {
  if (!breakStart || !breakEnd) return 0
  
  const start = parseTime(breakStart)
  const end = parseTime(breakEnd)
  return Math.max(0, (end - start) / (1000 * 60))
}

/**
 * Calculate staff utilization percentage
 */
export function calculateUtilization(
  schedule: StaffSchedule,
  appointments: BusinessAppointment[]
): number {
  if (!schedule.start_time || !schedule.end_time) return 0
  
  const workingMinutes = calculateWorkingHours(
    schedule.start_time,
    schedule.end_time,
    schedule.break_start,
    schedule.break_end
  ) * 60
  
  const bookedMinutes = appointments.reduce((total, apt) => total + apt.duration, 0)
  
  return workingMinutes > 0 ? Math.round((bookedMinutes / workingMinutes) * 100) : 0
}

/**
 * Generate available time slots for a staff schedule
 */
export function generateAvailableSlots(
  schedule: StaffSchedule,
  appointments: BusinessAppointment[]
): TimeSlot[] {
  if (!schedule.start_time || !schedule.end_time) return []
  
  const slots: TimeSlot[] = []
  const date = new Date(schedule.date)
  const startTime = parseTime(schedule.start_time)
  const endTime = parseTime(schedule.end_time)
  
  // Generate 10-minute slots
  for (let time = startTime; time < endTime; time += 10 * 60 * 1000) {
    const slotStart = new Date(time)
    const slotEnd = new Date(time + 10 * 60 * 1000)
    
    const isBreak = isTimeInBreak(slotStart, schedule.break_start, schedule.break_end)
    const isBooked = appointments.some(apt => 
      slotStart >= apt.startTime && slotStart < apt.endTime
    )
    
    slots.push({
      startTime: formatTimeString(slotStart),
      endTime: formatTimeString(slotEnd),
      date,
      staffId: schedule.staff_id,
      isAvailable: !isBreak && !isBooked,
      isBooked,
      isBreak,
      durationMinutes: 10
    })
  }
  
  return slots
}

/**
 * Generate booked time slots from appointments
 */
export function generateBookedSlots(appointments: BusinessAppointment[]): TimeSlot[] {
  return appointments.map(apt => ({
    startTime: formatTimeString(apt.startTime),
    endTime: formatTimeString(apt.endTime),
    date: apt.startTime,
    staffId: apt.staffId,
    isAvailable: false,
    isBooked: true,
    isBreak: false,
    appointmentId: apt.id,
    durationMinutes: apt.duration
  }))
}

/**
 * Find next available time slot
 */
export function findNextAvailableSlot(
  schedule: StaffSchedule,
  appointments: BusinessAppointment[]
): TimeSlot | undefined {
  const availableSlots = generateAvailableSlots(schedule, appointments)
  return availableSlots.find(slot => slot.isAvailable)
}

// ============================================
// APPOINTMENT BUSINESS RULES
// ============================================

/**
 * Check if appointment can be cancelled
 */
export function canCancelAppointment(appointment: DatabaseAppointment): boolean {
  if (appointment.status !== 'confirmed') return false
  
  const startTime = new Date(appointment.start_time)
  const now = new Date()
  const hoursUntil = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  
  return hoursUntil >= 24 // 24-hour cancellation policy
}

/**
 * Check if appointment can be modified
 */
export function canModifyAppointment(appointment: DatabaseAppointment): boolean {
  if (appointment.status !== 'confirmed') return false
  
  const startTime = new Date(appointment.start_time)
  const now = new Date()
  const hoursUntil = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  
  return hoursUntil >= 2 // 2-hour modification policy
}

/**
 * Calculate hours until appointment
 */
export function calculateHoursUntil(appointmentTime: Date): number {
  const now = new Date()
  return Math.max(0, (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60))
}

/**
 * Detect appointment conflicts
 */
export function detectAppointmentConflicts(
  proposedAppointment: {
    staffId: string
    startTime: Date
    endTime: Date
  },
  existingAppointments: BusinessAppointment[],
  staffSchedule?: BusinessStaffSchedule
): AppointmentConflict[] {
  const conflicts: AppointmentConflict[] = []
  
  // Check for double booking
  const doubleBooking = existingAppointments.find(apt => 
    apt.staffId === proposedAppointment.staffId &&
    apt.status === 'confirmed' &&
    (
      (proposedAppointment.startTime >= apt.startTime && proposedAppointment.startTime < apt.endTime) ||
      (proposedAppointment.endTime > apt.startTime && proposedAppointment.endTime <= apt.endTime) ||
      (proposedAppointment.startTime <= apt.startTime && proposedAppointment.endTime >= apt.endTime)
    )
  )
  
  if (doubleBooking) {
    conflicts.push({
      type: 'double_booking',
      message: 'この時間帯は既に予約が入っています',
      conflictingAppointmentId: doubleBooking.id,
      suggestedAlternatives: []
    })
  }
  
  // Check staff availability
  if (staffSchedule && !staffSchedule.isAvailable) {
    conflicts.push({
      type: 'staff_unavailable',
      message: 'スタッフが利用できません',
      suggestedAlternatives: []
    })
  }
  
  // Check business hours
  if (staffSchedule) {
    const proposedStartTime = formatTimeString(proposedAppointment.startTime)
    const proposedEndTime = formatTimeString(proposedAppointment.endTime)
    
    if (staffSchedule.startTime && proposedStartTime < staffSchedule.startTime) {
      conflicts.push({
        type: 'outside_hours',
        message: '営業時間外です',
        suggestedAlternatives: []
      })
    }
    
    if (staffSchedule.endTime && proposedEndTime > staffSchedule.endTime) {
      conflicts.push({
        type: 'outside_hours',
        message: '営業時間外です',
        suggestedAlternatives: []
      })
    }
  }
  
  // Check advance notice
  const now = new Date()
  const hoursUntil = (proposedAppointment.startTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  
  if (hoursUntil < 0.5) { // 30 minutes minimum
    conflicts.push({
      type: 'too_short_notice',
      message: '予約は30分前までにお願いします',
      suggestedAlternatives: []
    })
  }
  
  return conflicts
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Parse time string (HH:MM) to Date object (today)
 */
function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number)
  const today = new Date()
  today.setHours(hours, minutes, 0, 0)
  return today.getTime()
}

/**
 * Format Date to time string (HH:MM)
 */
function formatTimeString(date: Date): string {
  return date.toTimeString().slice(0, 5)
}

/**
 * Check if time falls within break period
 */
function isTimeInBreak(
  time: Date,
  breakStart?: string | null,
  breakEnd?: string | null
): boolean {
  if (!breakStart || !breakEnd) return false
  
  const timeStr = formatTimeString(time)
  return timeStr >= breakStart && timeStr < breakEnd
}

/**
 * Check if two dates are the same day
 */
function isSameDay(date1: Date, date2: Date): boolean {
  return date1.toDateString() === date2.toDateString()
}

/**
 * Get tomorrow's date
 */
function getTomorrow(): Date {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow
}

/**
 * Transform business appointment to calendar item
 */
export function toCalendarAppointmentItem(
  appointment: BusinessAppointment
): CalendarAppointmentItem {
  const serviceName = appointment.services?.map(s => s.service?.name).join(' & ') || '予約'
  
  return {
    id: appointment.id,
    title: `${appointment.client?.formalName || 'お客様'} - ${serviceName}`,
    start: appointment.startTime,
    end: appointment.endTime,
    resourceId: appointment.staffId,
    backgroundColor: getStatusColor(appointment.status),
    borderColor: getStatusColor(appointment.status, true),
    textColor: '#000000',
    status: appointment.status,
    clientName: appointment.client?.formalName || 'お客様',
    serviceName,
    isWalkIn: appointment.isWalkIn,
    canEdit: appointment.canBeModified,
    canCancel: appointment.canBeCancelled
  }
}

/**
 * Transform business appointment to list item
 */
export function toAppointmentListItem(
  appointment: BusinessAppointment
): AppointmentListItem {
  return {
    id: appointment.id,
    startTime: appointment.startTime,
    endTime: appointment.endTime,
    clientName: appointment.client?.formalName || 'お客様',
    staffName: appointment.staff?.name || 'スタッフ',
    serviceName: appointment.services?.map(s => s.service?.name).join(', ') || '予約',
    status: appointment.status,
    statusDisplay: appointment.statusDisplay,
    totalPrice: appointment.totalPriceWithTax,
    formattedPrice: appointment.formattedTotalPrice,
    canEdit: appointment.canBeModified,
    canCancel: appointment.canBeCancelled,
    isToday: appointment.isToday,
    hoursUntil: appointment.hoursUntilAppointment
  }
}

/**
 * Get status color for calendar display
 */
function getStatusColor(status: string, border = false): string {
  const colors = {
    confirmed: border ? '#3B82F6' : '#BFDBFE',
    completed: border ? '#10B981' : '#A7F3D0',
    cancelled: border ? '#EF4444' : '#FECACA',
    no_show: border ? '#F59E0B' : '#FED7AA'
  }
  
  return colors[status as keyof typeof colors] || (border ? '#6B7280' : '#E5E7EB')
}