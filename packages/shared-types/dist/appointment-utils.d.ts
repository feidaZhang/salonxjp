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
import type { AppointmentService, StaffSchedule, AppointmentAuditTrail, BusinessAppointment, BusinessAppointmentService, BusinessStaffSchedule, TimeSlot, AppointmentConflict, CalendarAppointmentItem, AppointmentListItem } from './appointment-types';
import type { Appointment as DatabaseAppointment, Client, User } from './database.types';
import type { BusinessUser, BusinessService } from './business';
/**
 * Transform database appointment to business appointment
 */
export declare function toBusinessAppointment(dbAppointment: DatabaseAppointment, relations?: {
    client?: Client;
    staff?: User;
    services?: AppointmentService[];
    auditTrail?: AppointmentAuditTrail[];
}): BusinessAppointment;
/**
 * Transform database appointment service to business appointment service
 */
export declare function toBusinessAppointmentService(dbAppointmentService: AppointmentService, relations?: {
    service?: BusinessService;
    staff?: BusinessUser;
}): BusinessAppointmentService;
/**
 * Transform database staff schedule to business staff schedule
 */
export declare function toBusinessStaffSchedule(dbSchedule: StaffSchedule, relations?: {
    staff?: BusinessUser;
    appointments?: BusinessAppointment[];
}): BusinessStaffSchedule;
/**
 * Format time range in Japanese style
 * @param start - Start time
 * @param end - End time
 * @returns "10時00分 - 11時30分"
 */
export declare function formatTimeRange(start: Date, end: Date): string;
/**
 * Format duration in Japanese style
 * @param minutes - Duration in minutes
 * @returns "1時間30分" or "30分"
 */
export declare function formatDuration(minutes: number): string;
/**
 * Format date in Japanese style
 * @param date - Date to format
 * @returns "2024年12月15日"
 */
export declare function formatJapaneseDate(date: Date): string;
/**
 * Format price with tax included
 * @param amount - Amount in yen
 * @returns "¥1,100 (税込)"
 */
export declare function formatPrice(amount: number): string;
/**
 * Get Japanese status display text
 */
export declare function getStatusDisplay(status: string): string;
/**
 * Calculate duration between two times in minutes
 */
export declare function calculateDurationMinutes(start: Date, end: Date): number;
/**
 * Calculate working hours for a staff schedule
 */
export declare function calculateWorkingHours(startTime?: string | null, endTime?: string | null, breakStart?: string | null, breakEnd?: string | null): number;
/**
 * Calculate break duration in minutes
 */
export declare function calculateBreakDuration(breakStart?: string | null, breakEnd?: string | null): number;
/**
 * Calculate staff utilization percentage
 */
export declare function calculateUtilization(schedule: StaffSchedule, appointments: BusinessAppointment[]): number;
/**
 * Generate available time slots for a staff schedule
 */
export declare function generateAvailableSlots(schedule: StaffSchedule, appointments: BusinessAppointment[]): TimeSlot[];
/**
 * Generate booked time slots from appointments
 */
export declare function generateBookedSlots(appointments: BusinessAppointment[]): TimeSlot[];
/**
 * Find next available time slot
 */
export declare function findNextAvailableSlot(schedule: StaffSchedule, appointments: BusinessAppointment[]): TimeSlot | undefined;
/**
 * Check if appointment can be cancelled
 */
export declare function canCancelAppointment(appointment: DatabaseAppointment): boolean;
/**
 * Check if appointment can be modified
 */
export declare function canModifyAppointment(appointment: DatabaseAppointment): boolean;
/**
 * Calculate hours until appointment
 */
export declare function calculateHoursUntil(appointmentTime: Date): number;
/**
 * Detect appointment conflicts
 */
export declare function detectAppointmentConflicts(proposedAppointment: {
    staffId: string;
    startTime: Date;
    endTime: Date;
}, existingAppointments: BusinessAppointment[], staffSchedule?: BusinessStaffSchedule): AppointmentConflict[];
/**
 * Transform business appointment to calendar item
 */
export declare function toCalendarAppointmentItem(appointment: BusinessAppointment): CalendarAppointmentItem;
/**
 * Transform business appointment to list item
 */
export declare function toAppointmentListItem(appointment: BusinessAppointment): AppointmentListItem;
//# sourceMappingURL=appointment-utils.d.ts.map