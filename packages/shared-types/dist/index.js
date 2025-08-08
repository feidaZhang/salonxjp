/**
 * SalonX Type System - Clean 3-Layer Architecture
 *
 * Layer 1: Database Types (Supabase schema mapping)
 * Layer 2: Business Types (Core operations with camelCase)
 * Layer 3: UI Types (Forms and views)
 *
 * NO Marvel references, NO over-engineering
 * Professional naming only with Japanese cultural compliance
 */
// Re-export salon types for existing code
export * from './salon';
// Export transformation utilities and constants
export { toBusinessClient, toBusinessService, toBusinessUser, toBusinessTransaction, formatJapanesePhone, formatJapaneseDateTime, calculateAge, BUSINESS_RULES, JAPANESE_CULTURE } from './business';
// Export report constants and type guards
export { isDailySalesSummaryRow, isCustomerLifecycleCohortRow, isServiceAnalyticsRow, isInventoryMovementsRow, isMonthlyRevenueSummaryRow, REPORT_TYPES, JAPANESE_TERMS, DATE_RANGES } from './reports-types';
// Export appointment constants and validation
export { APPOINTMENT_TERMS, APPOINTMENT_VALIDATION, isBusinessAppointment, isTimeSlot, isAppointmentConflict } from './appointment-types';
// Export appointment transformation utilities
export { toBusinessAppointment, toBusinessAppointmentService, toBusinessStaffSchedule, toCalendarAppointmentItem, toAppointmentListItem, formatTimeRange, formatDuration, formatJapaneseDate, formatPrice, getStatusDisplay, calculateDurationMinutes, calculateWorkingHours, calculateBreakDuration, calculateUtilization, generateAvailableSlots, generateBookedSlots, findNextAvailableSlot, canCancelAppointment, canModifyAppointment, calculateHoursUntil, detectAppointmentConflicts } from './appointment-utils';
// Export appointment validation schemas and functions
export { appointmentFormSchema, serviceSelectionSchema, staffScheduleSchema, quickBookingSchema, appointmentUpdateSchema, bulkAppointmentOperationSchema, appointmentFilterSchema, validateAppointmentBusinessRules, validateAppointmentCulturalCompliance, validateTimeSlotAvailability, formatValidationErrors, isCulturalComplianceError } from './appointment-validation';
