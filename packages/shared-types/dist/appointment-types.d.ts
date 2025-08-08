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
import type { BusinessClient, BusinessUser, BusinessService } from './business';
/**
 * Database: appointment_services junction table
 * Links appointments to multiple services with individual pricing
 */
export interface AppointmentService {
    id: string;
    salon_id: string;
    appointment_id: string;
    service_id: string;
    staff_id: string;
    price: number;
    duration_minutes: number;
    display_order: number;
    created_at: string;
}
/**
 * Database: staff_schedules for availability tracking
 * Manages staff working hours and breaks
 */
export interface StaffSchedule {
    id: string;
    salon_id: string;
    staff_id: string;
    date: string;
    start_time: string | null;
    end_time: string | null;
    break_start: string | null;
    break_end: string | null;
    is_available: boolean;
    notes: string | null;
    created_at: string;
    updated_at: string;
    created_by: string | null;
}
/**
 * Database: appointment_audit_trail for change tracking
 * Tracks all appointment modifications for compliance
 */
export interface AppointmentAuditTrail {
    id: string;
    salon_id: string;
    appointment_id: string;
    action: 'created' | 'updated' | 'cancelled' | 'completed' | 'no_show';
    changed_fields: Record<string, {
        old_value: any;
        new_value: any;
    }> | null;
    notes: string | null;
    created_at: string;
    created_by: string;
}
/**
 * Database: appointment status enum values
 */
export type AppointmentStatus = 'confirmed' | 'completed' | 'cancelled' | 'no_show';
/**
 * Database: time slot configuration
 */
export interface TimeSlotConfig {
    interval_minutes: number;
    buffer_minutes: number;
    booking_advance_days: number;
    cancellation_notice_hours: number;
}
/**
 * Business: Complete appointment with services and capacity
 */
export interface BusinessAppointment {
    id: string;
    salonId: string;
    clientId: string;
    staffId: string;
    startTime: Date;
    endTime: Date;
    status: AppointmentStatus;
    totalPrice?: number;
    notes?: string;
    isWalkIn: boolean;
    cancelledAt?: Date;
    cancelledBy?: string;
    cancellationReason?: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: string;
    client?: BusinessClient;
    staff?: BusinessUser;
    services?: BusinessAppointmentService[];
    auditTrail?: BusinessAuditEntry[];
    duration: number;
    formattedTimeRange: string;
    formattedDate: string;
    statusDisplay: string;
    canBeCancelled: boolean;
    canBeModified: boolean;
    hoursUntilAppointment: number;
    isToday: boolean;
    isTomorrow: boolean;
    isPast: boolean;
    totalPriceWithTax: number;
    formattedTotalPrice: string;
}
/**
 * Business: Service within an appointment
 */
export interface BusinessAppointmentService {
    id: string;
    salonId: string;
    appointmentId: string;
    serviceId: string;
    staffId: string;
    price: number;
    durationMinutes: number;
    displayOrder: number;
    createdAt: Date;
    service?: BusinessService;
    staff?: BusinessUser;
    priceWithTax: number;
    formattedPrice: string;
    formattedDuration: string;
}
/**
 * Business: Staff schedule with availability calculation
 */
export interface BusinessStaffSchedule {
    id: string;
    salonId: string;
    staffId: string;
    date: Date;
    startTime?: string;
    endTime?: string;
    breakStart?: string;
    breakEnd?: string;
    isAvailable: boolean;
    notes?: string;
    createdAt: Date;
    updatedAt: Date;
    createdBy?: string;
    staff?: BusinessUser;
    appointments?: BusinessAppointment[];
    isDayOff: boolean;
    workingHours: number;
    breakDuration: number;
    availableSlots: TimeSlot[];
    bookedSlots: TimeSlot[];
    utilization: number;
    nextAvailableSlot?: TimeSlot;
}
/**
 * Business: Time slot for scheduling
 */
export interface TimeSlot {
    startTime: string;
    endTime: string;
    date: Date;
    staffId: string;
    isAvailable: boolean;
    isBooked: boolean;
    isBreak: boolean;
    appointmentId?: string;
    durationMinutes: number;
}
/**
 * Business: Audit trail entry
 */
export interface BusinessAuditEntry {
    id: string;
    salonId: string;
    appointmentId: string;
    action: 'created' | 'updated' | 'cancelled' | 'completed' | 'no_show';
    changedFields?: Record<string, {
        oldValue: any;
        newValue: any;
    }>;
    notes?: string;
    createdAt: Date;
    createdBy: string;
    user?: BusinessUser;
    actionDisplay: string;
    formattedTimestamp: string;
    summary: string;
}
/**
 * Business: Capacity calculation result
 */
export interface CapacityResult {
    staffId: string;
    date: Date;
    totalMinutes: number;
    bookedMinutes: number;
    availableMinutes: number;
    utilization: number;
    appointmentCount: number;
    canAcceptMoreBookings: boolean;
    nextAvailableSlot?: TimeSlot;
    recommendedBreakTime?: string;
}
/**
 * Business: Appointment conflict detection
 */
export interface AppointmentConflict {
    type: 'double_booking' | 'staff_unavailable' | 'outside_hours' | 'too_short_notice';
    message: string;
    conflictingAppointmentId?: string;
    suggestedAlternatives: TimeSlot[];
}
/**
 * UI: Appointment booking form data
 */
export interface AppointmentFormData {
    clientId: string;
    staffId: string;
    serviceIds: string[];
    date: string;
    startTime: string;
    notes?: string;
    isWalkIn?: boolean;
}
/**
 * UI: Service selection for appointment
 */
export interface ServiceSelectionData {
    serviceId: string;
    staffId: string;
    durationMinutes: number;
    price: number;
    displayOrder: number;
}
/**
 * UI: Calendar view appointment item
 */
export interface CalendarAppointmentItem {
    id: string;
    title: string;
    start: Date;
    end: Date;
    resourceId: string;
    backgroundColor: string;
    borderColor: string;
    textColor: string;
    status: AppointmentStatus;
    clientName: string;
    serviceName: string;
    isWalkIn: boolean;
    canEdit: boolean;
    canCancel: boolean;
}
/**
 * UI: Daily schedule view for appointments
 */
export interface AppointmentDailyScheduleItem {
    timeSlot: string;
    staffSchedules: StaffScheduleSlot[];
}
export interface StaffScheduleSlot {
    staffId: string;
    staffName: string;
    isAvailable: boolean;
    isBreak: boolean;
    appointment?: CalendarAppointmentItem;
    nextAppointment?: CalendarAppointmentItem;
}
/**
 * UI: Time slot picker component
 */
export interface TimeSlotPickerProps {
    staffId: string;
    selectedDate: Date;
    serviceDuration: number;
    onSlotSelect: (slot: TimeSlot) => void;
    unavailableSlots?: string[];
    preferredTime?: string;
}
/**
 * UI: Appointment search and filter
 */
export interface AppointmentFilterState {
    dateRange?: {
        start: Date;
        end: Date;
    };
    staffIds?: string[];
    clientSearch?: string;
    status?: AppointmentStatus[];
    serviceIds?: string[];
    isWalkIn?: boolean;
    sortBy: 'start_time' | 'client_name' | 'staff_name' | 'status' | 'total_price';
    sortOrder: 'asc' | 'desc';
}
/**
 * UI: Appointment list item for tables
 */
export interface AppointmentListItem {
    id: string;
    startTime: Date;
    endTime: Date;
    clientName: string;
    staffName: string;
    serviceName: string;
    status: AppointmentStatus;
    statusDisplay: string;
    totalPrice: number;
    formattedPrice: string;
    canEdit: boolean;
    canCancel: boolean;
    isToday: boolean;
    hoursUntil: number;
}
/**
 * UI: Quick booking component (walk-in)
 */
export interface QuickBookingData {
    clientName: string;
    serviceId: string;
    staffId: string;
    estimatedDuration: number;
    notes?: string;
}
/**
 * UI: Capacity dashboard metrics
 */
export interface CapacityMetrics {
    totalStaff: number;
    availableStaff: number;
    averageUtilization: number;
    totalAppointments: number;
    walkInCount: number;
    cancelledCount: number;
    noShowCount: number;
    revenueToday: number;
    formattedRevenue: string;
}
/**
 * UI: Staff capacity widget
 */
export interface StaffCapacityWidget {
    staffId: string;
    staffName: string;
    utilization: number;
    appointmentCount: number;
    nextAppointment?: CalendarAppointmentItem;
    isOnBreak: boolean;
    breakTimeRemaining?: number;
    canAcceptWalkIn: boolean;
}
/**
 * UI: Appointment modal state
 */
export interface AppointmentModalState {
    isOpen: boolean;
    mode: 'create' | 'edit' | 'view' | 'cancel';
    appointmentId?: string;
    selectedDate?: Date;
    selectedStaff?: string;
    prefilledData?: Partial<AppointmentFormData>;
}
/**
 * UI: Bulk appointment operations
 */
export interface BulkAppointmentOperation {
    action: 'cancel' | 'reschedule' | 'mark_completed' | 'mark_no_show';
    appointmentIds: string[];
    reason?: string;
    newDateTime?: Date;
    newStaffId?: string;
}
/**
 * UI: Appointment notification
 */
export interface AppointmentNotification {
    id: string;
    type: 'reminder' | 'confirmation' | 'cancellation' | 'update';
    appointmentId: string;
    recipientType: 'client' | 'staff' | 'salon';
    recipientContact: string;
    message: string;
    scheduledAt: Date;
    sentAt?: Date;
    status: 'pending' | 'sent' | 'failed';
}
/**
 * Japanese appointment terminology
 */
export declare const APPOINTMENT_TERMS: {
    readonly customer: "お客様";
    readonly appointment: "予約";
    readonly walkIn: "飛び込み";
    readonly confirmed: "確定";
    readonly completed: "完了";
    readonly cancelled: "キャンセル";
    readonly noShow: "無断キャンセル";
    readonly taxIncluded: "税込";
    readonly serviceDuration: "所要時間";
    readonly totalPrice: "合計金額";
    readonly loading: "読み込み中...";
    readonly error: "申し訳ございません、エラーが発生しました";
    readonly success: "予約が完了しました";
};
/**
 * Japanese time formatting helpers
 */
export interface JapaneseTimeFormatting {
    formatTime: (time: string) => string;
    formatDuration: (minutes: number) => string;
    formatDateRange: (start: Date, end: Date) => string;
    formatAppointmentSummary: (appointment: BusinessAppointment) => string;
}
/**
 * Appointment validation rules
 */
export declare const APPOINTMENT_VALIDATION: {
    readonly booking: {
        readonly minAdvanceMinutes: 30;
        readonly maxAdvanceDays: 90;
        readonly cancellationNoticeHours: 24;
        readonly maxServicesPerAppointment: 5;
    };
    readonly timeSlots: {
        readonly intervalMinutes: 10;
        readonly minDurationMinutes: 30;
        readonly maxDurationMinutes: 480;
        readonly bufferMinutes: 0;
    };
    readonly capacity: {
        readonly maxUtilization: 95;
        readonly breakMinimum: 30;
        readonly maxConsecutiveHours: 8;
    };
};
/**
 * Error types for appointment validation
 */
export interface AppointmentValidationError {
    field: string;
    code: string;
    message: string;
    suggestedFix?: string;
}
export declare function isBusinessAppointment(obj: any): obj is BusinessAppointment;
export declare function isTimeSlot(obj: any): obj is TimeSlot;
export declare function isAppointmentConflict(obj: any): obj is AppointmentConflict;
//# sourceMappingURL=appointment-types.d.ts.map