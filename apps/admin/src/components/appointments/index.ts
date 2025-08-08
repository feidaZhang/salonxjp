/**
 * Appointments Components Export Index
 * SalonX Admin Portal
 */

export { EnhancedAppointmentCalendar } from './EnhancedAppointmentCalendar'
export { NewAppointmentModal } from './NewAppointmentModal' 
export { AppointmentDetailsModal } from './AppointmentDetailsModal'
export { AppointmentStats } from './AppointmentStats'
export { AppointmentFilters } from './AppointmentFilters'
// Re-export types for convenience
export type {
  AppointmentView,
  NewAppointmentData,
  StaffMember
} from './NewAppointmentModal'
export type {
  AppointmentFiltersType,
  AppointmentStatus,
  BookingSource
} from './AppointmentFilters'