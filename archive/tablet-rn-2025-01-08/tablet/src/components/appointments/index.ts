/**
 * SalonX Appointments Components
 * 
 * Comprehensive appointment management components for the tablet app:
 * - Calendar views with horizontal timeline grid
 * - Staff filtering dropdown with capacity display
 * - New booking modal with break time support
 * - 60fps optimized scrolling performance
 * - Japanese cultural compliance (お客様, 税込)
 * - iPad-optimized touch targets and gestures
 */

export { default as AppointmentDetailsModal } from './AppointmentDetailsModal'
export { CalendarDayView } from './CalendarDayView'
export { CalendarWeekView } from './CalendarWeekView'
export { CalendarMonthView } from './CalendarMonthView'
export { default as NewBookingModal } from './NewBookingModal'
export { default as BreakTimeManager } from './BreakTimeManager'
export { StaffFilterDropdown } from './StaffFilterDropdown'

export type {
  AppointmentDetailsModalProps
} from './AppointmentDetailsModal'

export type { 
  CalendarDayViewProps 
} from './CalendarDayView'

export type {
  NewBookingModalProps
} from './NewBookingModal'

export type {
  BreakTimeManagerProps
} from './BreakTimeManager'

export type {
  StaffFilterDropdownProps,
  StaffFilterItem
} from './StaffFilterDropdown'

// Re-export shared types for convenience
export type {
  BusinessAppointment,
  BusinessStaffSchedule,
  TimeSlot,
  CalendarAppointmentItem,
  StaffScheduleSlot,
  AppointmentFormData,
  ServiceSelectionData
} from '@salonx/shared-types'