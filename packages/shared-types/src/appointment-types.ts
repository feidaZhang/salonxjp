/**
 * SalonX Appointment System Types - 3-Layer Architecture
 * ======================================================
 * 
 * Comprehensive appointment management types following the clean 3-layer pattern:
 * Layer 1: Database Types (snake_case, direct Supabase mapping)
 * Layer 2: Business Types (camelCase, computed properties)
 * Layer 3: UI Types (forms, calendar views, interactions)
 * 
 * Features:
 * - Multi-service appointments with capacity tracking
 * - Staff availability and break management
 * - 10-minute time slot intervals
 * - Japanese cultural compliance (お客様, 税込)
 * - Audit trail for all appointment changes
 * - Professional naming conventions (no Marvel references)
 */

import type { 
  Appointment as DatabaseAppointment,
  Service as DatabaseService,
  Client,
  User
} from './database.types'

import type {
  BusinessClient,
  BusinessUser,
  BusinessService
} from './business'

// ============================================
// LAYER 1: DATABASE TYPES (snake_case)
// ============================================

/**
 * Database: appointment_services junction table
 * Links appointments to multiple services with individual pricing
 */
export interface AppointmentService {
  id: string
  salon_id: string
  appointment_id: string
  service_id: string
  staff_id: string
  price: number // Price at time of booking (税込)
  duration_minutes: number // Duration at time of booking
  display_order: number
  created_at: string
}

/**
 * Database: staff_schedules for availability tracking
 * Manages staff working hours and breaks
 */
export interface StaffSchedule {
  id: string
  salon_id: string
  staff_id: string
  date: string // YYYY-MM-DD
  start_time: string | null // HH:MM (null = day off)
  end_time: string | null // HH:MM
  break_start: string | null // HH:MM
  break_end: string | null // HH:MM
  is_available: boolean
  notes: string | null
  created_at: string
  updated_at: string
  created_by: string | null
}

/**
 * Database: appointment_audit_trail for change tracking
 * Tracks all appointment modifications for compliance
 */
export interface AppointmentAuditTrail {
  id: string
  salon_id: string
  appointment_id: string
  action: 'created' | 'updated' | 'cancelled' | 'completed' | 'no_show'
  changed_fields: Record<string, { old_value: any; new_value: any }> | null
  notes: string | null
  created_at: string
  created_by: string
}

/**
 * Database: appointment status enum values
 */
export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled' | 'no_show'

/**
 * Database: time slot configuration
 */
export interface TimeSlotConfig {
  interval_minutes: number // Default: 10
  buffer_minutes: number // Default: 0
  booking_advance_days: number // Default: 90
  cancellation_notice_hours: number // Default: 24
}

// ============================================
// LAYER 2: BUSINESS TYPES (camelCase + computed)
// ============================================

/**
 * Business: Complete appointment with services and capacity
 */
export interface BusinessAppointment {
  id: string
  salonId: string
  clientId: string
  staffId: string
  startTime: Date
  endTime: Date
  status: AppointmentStatus
  totalPrice?: number
  notes?: string
  isWalkIn: boolean
  cancelledAt?: Date
  cancelledBy?: string
  cancellationReason?: string
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  
  // Relations (populated by joins)
  client?: BusinessClient
  staff?: BusinessUser
  services?: BusinessAppointmentService[]
  auditTrail?: BusinessAuditEntry[]
  
  // Computed properties (Japanese compliance)
  duration: number // Total minutes
  formattedTimeRange: string // "10:00 - 11:30"
  formattedDate: string // "2024年12月15日"
  statusDisplay: string // Japanese status text
  canBeCancelled: boolean
  canBeModified: boolean
  hoursUntilAppointment: number
  isToday: boolean
  isTomorrow: boolean
  isPast: boolean
  totalPriceWithTax: number // 税込 total
  formattedTotalPrice: string // "¥3,300 (税込)"
}

/**
 * Business: Service within an appointment
 */
export interface BusinessAppointmentService {
  id: string
  salonId: string
  appointmentId: string
  serviceId: string
  staffId: string
  price: number // Price at booking time
  durationMinutes: number
  displayOrder: number
  createdAt: Date
  
  // Relations
  service?: BusinessService
  staff?: BusinessUser
  
  // Computed properties
  priceWithTax: number // 税込 price
  formattedPrice: string // "¥1,100 (税込)"
  formattedDuration: string // "1時間30分"
}

/**
 * Business: Staff schedule with availability calculation
 */
export interface BusinessStaffSchedule {
  id: string
  salonId: string
  staffId: string
  date: Date
  startTime?: string // HH:MM
  endTime?: string // HH:MM
  breakStart?: string // HH:MM
  breakEnd?: string // HH:MM
  isAvailable: boolean
  notes?: string
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  
  // Relations
  staff?: BusinessUser
  appointments?: BusinessAppointment[]
  
  // Computed properties
  isDayOff: boolean
  workingHours: number // Total working hours
  breakDuration: number // Break duration in minutes
  availableSlots: TimeSlot[] // Available 10-minute slots
  bookedSlots: TimeSlot[] // Booked slots
  utilization: number // 0-100% capacity used
  nextAvailableSlot?: TimeSlot
}

/**
 * Business: Time slot for scheduling
 */
export interface TimeSlot {
  startTime: string // HH:MM
  endTime: string // HH:MM
  date: Date
  staffId: string
  isAvailable: boolean
  isBooked: boolean
  isBreak: boolean
  appointmentId?: string
  durationMinutes: number // Usually 10
}

/**
 * Business: Audit trail entry
 */
export interface BusinessAuditEntry {
  id: string
  salonId: string
  appointmentId: string
  action: 'created' | 'updated' | 'cancelled' | 'completed' | 'no_show'
  changedFields?: Record<string, { oldValue: any; newValue: any }>
  notes?: string
  createdAt: Date
  createdBy: string
  
  // Relations
  user?: BusinessUser
  
  // Computed properties
  actionDisplay: string // Japanese action text
  formattedTimestamp: string // "2024年12月15日 14:30"
  summary: string // Human-readable change summary
}

/**
 * Business: Capacity calculation result
 */
export interface CapacityResult {
  staffId: string
  date: Date
  totalMinutes: number // Working time
  bookedMinutes: number // Booked time
  availableMinutes: number // Available time
  utilization: number // 0-100%
  appointmentCount: number
  canAcceptMoreBookings: boolean
  nextAvailableSlot?: TimeSlot
  recommendedBreakTime?: string
}

/**
 * Business: Appointment conflict detection
 */
export interface AppointmentConflict {
  type: 'double_booking' | 'staff_unavailable' | 'outside_hours' | 'too_short_notice'
  message: string // Japanese error message
  conflictingAppointmentId?: string
  suggestedAlternatives: TimeSlot[]
}

// ============================================
// LAYER 3: UI TYPES (forms, views, interactions)
// ============================================

/**
 * UI: Appointment booking form data
 */
export interface AppointmentFormData {
  clientId: string
  staffId: string
  serviceIds: string[] // Multiple services supported
  date: string // YYYY-MM-DD
  startTime: string // HH:MM
  notes?: string
  isWalkIn?: boolean
}

/**
 * UI: Service selection for appointment
 */
export interface ServiceSelectionData {
  serviceId: string
  staffId: string
  durationMinutes: number
  price: number
  displayOrder: number
}

/**
 * UI: Calendar view appointment item
 */
export interface CalendarAppointmentItem {
  id: string
  title: string // "田中 太郎 様 - カット & カラー"
  start: Date
  end: Date
  resourceId: string // staff ID
  backgroundColor: string
  borderColor: string
  textColor: string
  status: AppointmentStatus
  clientName: string
  serviceName: string
  isWalkIn: boolean
  canEdit: boolean
  canCancel: boolean
}

/**
 * UI: Daily schedule view for appointments
 */
export interface AppointmentDailyScheduleItem {
  timeSlot: string // "10:00"
  staffSchedules: StaffScheduleSlot[]
}

export interface StaffScheduleSlot {
  staffId: string
  staffName: string
  isAvailable: boolean
  isBreak: boolean
  appointment?: CalendarAppointmentItem
  nextAppointment?: CalendarAppointmentItem
}

/**
 * UI: Time slot picker component
 */
export interface TimeSlotPickerProps {
  staffId: string
  selectedDate: Date
  serviceDuration: number
  onSlotSelect: (slot: TimeSlot) => void
  unavailableSlots?: string[] // Array of HH:MM times
  preferredTime?: string // HH:MM
}

/**
 * UI: Appointment search and filter
 */
export interface AppointmentFilterState {
  dateRange?: {
    start: Date
    end: Date
  }
  staffIds?: string[]
  clientSearch?: string
  status?: AppointmentStatus[]
  serviceIds?: string[]
  isWalkIn?: boolean
  sortBy: 'start_time' | 'client_name' | 'staff_name' | 'status' | 'total_price'
  sortOrder: 'asc' | 'desc'
}

/**
 * UI: Appointment list item for tables
 */
export interface AppointmentListItem {
  id: string
  startTime: Date
  endTime: Date
  clientName: string // "田中 太郎 様"
  staffName: string
  serviceName: string // Combined service names
  status: AppointmentStatus
  statusDisplay: string // Japanese status
  totalPrice: number
  formattedPrice: string // "¥3,300 (税込)"
  canEdit: boolean
  canCancel: boolean
  isToday: boolean
  hoursUntil: number
}

/**
 * UI: Quick booking component (walk-in)
 */
export interface QuickBookingData {
  clientName: string
  serviceId: string
  staffId: string
  estimatedDuration: number
  notes?: string
}

/**
 * UI: Capacity dashboard metrics
 */
export interface CapacityMetrics {
  totalStaff: number
  availableStaff: number
  averageUtilization: number // 0-100%
  totalAppointments: number
  walkInCount: number
  cancelledCount: number
  noShowCount: number
  revenueToday: number
  formattedRevenue: string // "¥45,000 (税込)"
}

/**
 * UI: Staff capacity widget
 */
export interface StaffCapacityWidget {
  staffId: string
  staffName: string
  utilization: number // 0-100%
  appointmentCount: number
  nextAppointment?: CalendarAppointmentItem
  isOnBreak: boolean
  breakTimeRemaining?: number // minutes
  canAcceptWalkIn: boolean
}

/**
 * UI: Appointment modal state
 */
export interface AppointmentModalState {
  isOpen: boolean
  mode: 'create' | 'edit' | 'view' | 'cancel'
  appointmentId?: string
  selectedDate?: Date
  selectedStaff?: string
  prefilledData?: Partial<AppointmentFormData>
}

/**
 * UI: Bulk appointment operations
 */
export interface BulkAppointmentOperation {
  action: 'cancel' | 'reschedule' | 'mark_completed' | 'mark_no_show'
  appointmentIds: string[]
  reason?: string
  newDateTime?: Date
  newStaffId?: string
}

/**
 * UI: Appointment notification
 */
export interface AppointmentNotification {
  id: string
  type: 'reminder' | 'confirmation' | 'cancellation' | 'update'
  appointmentId: string
  recipientType: 'client' | 'staff' | 'salon'
  recipientContact: string // email or phone
  message: string // Japanese message
  scheduledAt: Date
  sentAt?: Date
  status: 'pending' | 'sent' | 'failed'
}

// ============================================
// JAPANESE CULTURAL TYPES
// ============================================

/**
 * Japanese appointment terminology
 */
export const APPOINTMENT_TERMS = {
  customer: 'お客様',
  appointment: '予約',
  walkIn: '飛び込み',
  confirmed: '確定',
  completed: '完了',
  cancelled: 'キャンセル',
  noShow: '無断キャンセル',
  taxIncluded: '税込',
  serviceDuration: '所要時間',
  totalPrice: '合計金額',
  loading: '読み込み中...',
  error: '申し訳ございません、エラーが発生しました',
  success: '予約が完了しました'
} as const

/**
 * Japanese time formatting helpers
 */
export interface JapaneseTimeFormatting {
  formatTime: (time: string) => string // "10:00" -> "10時00分"
  formatDuration: (minutes: number) => string // 90 -> "1時間30分"
  formatDateRange: (start: Date, end: Date) => string
  formatAppointmentSummary: (appointment: BusinessAppointment) => string
}

// ============================================
// VALIDATION SCHEMAS (Zod integration ready)
// ============================================

/**
 * Appointment validation rules
 */
export const APPOINTMENT_VALIDATION = {
  booking: {
    minAdvanceMinutes: 30, // Minimum 30 minutes advance booking
    maxAdvanceDays: 90, // Maximum 90 days advance booking
    cancellationNoticeHours: 24, // 24 hours cancellation notice
    maxServicesPerAppointment: 5 // Maximum 5 services per appointment
  },
  timeSlots: {
    intervalMinutes: 10, // 10-minute intervals
    minDurationMinutes: 30, // Minimum 30 minutes
    maxDurationMinutes: 480, // Maximum 8 hours
    bufferMinutes: 0 // No buffer between appointments
  },
  capacity: {
    maxUtilization: 95, // 95% maximum capacity
    breakMinimum: 30, // Minimum 30-minute break
    maxConsecutiveHours: 8 // Maximum 8 consecutive working hours
  }
} as const

/**
 * Error types for appointment validation
 */
export interface AppointmentValidationError {
  field: string
  code: string
  message: string // Japanese error message
  suggestedFix?: string
}

// ============================================
// EXPORT TYPE GUARDS
// ============================================

export function isBusinessAppointment(obj: any): obj is BusinessAppointment {
  return obj && typeof obj.id === 'string' && obj.startTime instanceof Date
}

export function isTimeSlot(obj: any): obj is TimeSlot {
  return obj && typeof obj.startTime === 'string' && typeof obj.endTime === 'string'
}

export function isAppointmentConflict(obj: any): obj is AppointmentConflict {
  return obj && typeof obj.type === 'string' && typeof obj.message === 'string'
}