/**
 * SalonX Appointment Validation Schemas
 * ====================================
 *
 * Zod validation schemas for appointment system with Japanese compliance:
 * - Form validation with Japanese error messages
 * - Business rule enforcement (24h cancellation, 10min intervals)
 * - Cultural compliance validation (お客様 terminology)
 * - Professional naming conventions throughout
 */
import { z } from 'zod';
/**
 * Appointment booking form validation
 */
export declare const appointmentFormSchema: z.ZodObject<{
    clientId: z.ZodString;
    staffId: z.ZodString;
    serviceIds: z.ZodArray<z.ZodString, "many">;
    date: z.ZodEffects<z.ZodString, string, string>;
    startTime: z.ZodEffects<z.ZodString, string, string>;
    notes: z.ZodOptional<z.ZodString>;
    isWalkIn: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    startTime: string;
    clientId: string;
    staffId: string;
    serviceIds: string[];
    date: string;
    isWalkIn: boolean;
    notes?: string | undefined;
}, {
    startTime: string;
    clientId: string;
    staffId: string;
    serviceIds: string[];
    date: string;
    notes?: string | undefined;
    isWalkIn?: boolean | undefined;
}>;
/**
 * Service selection validation for appointments
 */
export declare const serviceSelectionSchema: z.ZodObject<{
    serviceId: z.ZodString;
    staffId: z.ZodString;
    durationMinutes: z.ZodNumber;
    price: z.ZodNumber;
    displayOrder: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    staffId: string;
    serviceId: string;
    durationMinutes: number;
    price: number;
    displayOrder: number;
}, {
    staffId: string;
    serviceId: string;
    durationMinutes: number;
    price: number;
    displayOrder?: number | undefined;
}>;
/**
 * Staff schedule validation
 */
export declare const staffScheduleSchema: z.ZodEffects<z.ZodEffects<z.ZodEffects<z.ZodObject<{
    staffId: z.ZodString;
    date: z.ZodString;
    startTime: z.ZodOptional<z.ZodString>;
    endTime: z.ZodOptional<z.ZodString>;
    breakStart: z.ZodOptional<z.ZodString>;
    breakEnd: z.ZodOptional<z.ZodString>;
    isAvailable: z.ZodDefault<z.ZodBoolean>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    isAvailable: boolean;
    staffId: string;
    date: string;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}, {
    staffId: string;
    date: string;
    isAvailable?: boolean | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}>, {
    isAvailable: boolean;
    staffId: string;
    date: string;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}, {
    staffId: string;
    date: string;
    isAvailable?: boolean | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}>, {
    isAvailable: boolean;
    staffId: string;
    date: string;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}, {
    staffId: string;
    date: string;
    isAvailable?: boolean | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}>, {
    isAvailable: boolean;
    staffId: string;
    date: string;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}, {
    staffId: string;
    date: string;
    isAvailable?: boolean | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    notes?: string | undefined;
    breakStart?: string | undefined;
    breakEnd?: string | undefined;
}>;
/**
 * Quick booking validation (walk-in customers)
 */
export declare const quickBookingSchema: z.ZodObject<{
    clientName: z.ZodEffects<z.ZodString, string, string>;
    serviceId: z.ZodString;
    staffId: z.ZodString;
    estimatedDuration: z.ZodNumber;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    staffId: string;
    serviceId: string;
    clientName: string;
    estimatedDuration: number;
    notes?: string | undefined;
}, {
    staffId: string;
    serviceId: string;
    clientName: string;
    estimatedDuration: number;
    notes?: string | undefined;
}>;
/**
 * Appointment update validation
 */
export declare const appointmentUpdateSchema: z.ZodEffects<z.ZodObject<{
    clientId: z.ZodOptional<z.ZodString>;
    staffId: z.ZodOptional<z.ZodString>;
    startTime: z.ZodOptional<z.ZodString>;
    endTime: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["confirmed", "completed", "cancelled", "no_show"]>>;
    totalPrice: z.ZodOptional<z.ZodNumber>;
    notes: z.ZodOptional<z.ZodString>;
    cancellationReason: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "cancelled" | "confirmed" | "completed" | "no_show" | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    clientId?: string | undefined;
    staffId?: string | undefined;
    notes?: string | undefined;
    totalPrice?: number | undefined;
    cancellationReason?: string | undefined;
}, {
    status?: "cancelled" | "confirmed" | "completed" | "no_show" | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    clientId?: string | undefined;
    staffId?: string | undefined;
    notes?: string | undefined;
    totalPrice?: number | undefined;
    cancellationReason?: string | undefined;
}>, {
    status?: "cancelled" | "confirmed" | "completed" | "no_show" | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    clientId?: string | undefined;
    staffId?: string | undefined;
    notes?: string | undefined;
    totalPrice?: number | undefined;
    cancellationReason?: string | undefined;
}, {
    status?: "cancelled" | "confirmed" | "completed" | "no_show" | undefined;
    startTime?: string | undefined;
    endTime?: string | undefined;
    clientId?: string | undefined;
    staffId?: string | undefined;
    notes?: string | undefined;
    totalPrice?: number | undefined;
    cancellationReason?: string | undefined;
}>;
/**
 * Bulk appointment operation validation
 */
export declare const bulkAppointmentOperationSchema: z.ZodEffects<z.ZodEffects<z.ZodObject<{
    action: z.ZodEnum<["cancel", "reschedule", "mark_completed", "mark_no_show"]>;
    appointmentIds: z.ZodArray<z.ZodString, "many">;
    reason: z.ZodOptional<z.ZodString>;
    newDateTime: z.ZodOptional<z.ZodString>;
    newStaffId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    action: "cancel" | "reschedule" | "mark_completed" | "mark_no_show";
    appointmentIds: string[];
    reason?: string | undefined;
    newDateTime?: string | undefined;
    newStaffId?: string | undefined;
}, {
    action: "cancel" | "reschedule" | "mark_completed" | "mark_no_show";
    appointmentIds: string[];
    reason?: string | undefined;
    newDateTime?: string | undefined;
    newStaffId?: string | undefined;
}>, {
    action: "cancel" | "reschedule" | "mark_completed" | "mark_no_show";
    appointmentIds: string[];
    reason?: string | undefined;
    newDateTime?: string | undefined;
    newStaffId?: string | undefined;
}, {
    action: "cancel" | "reschedule" | "mark_completed" | "mark_no_show";
    appointmentIds: string[];
    reason?: string | undefined;
    newDateTime?: string | undefined;
    newStaffId?: string | undefined;
}>, {
    action: "cancel" | "reschedule" | "mark_completed" | "mark_no_show";
    appointmentIds: string[];
    reason?: string | undefined;
    newDateTime?: string | undefined;
    newStaffId?: string | undefined;
}, {
    action: "cancel" | "reschedule" | "mark_completed" | "mark_no_show";
    appointmentIds: string[];
    reason?: string | undefined;
    newDateTime?: string | undefined;
    newStaffId?: string | undefined;
}>;
/**
 * Appointment filter validation
 */
export declare const appointmentFilterSchema: z.ZodObject<{
    dateRange: z.ZodOptional<z.ZodEffects<z.ZodObject<{
        start: z.ZodDate;
        end: z.ZodDate;
    }, "strip", z.ZodTypeAny, {
        start: Date;
        end: Date;
    }, {
        start: Date;
        end: Date;
    }>, {
        start: Date;
        end: Date;
    }, {
        start: Date;
        end: Date;
    }>>;
    staffIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    clientSearch: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodArray<z.ZodEnum<["confirmed", "completed", "cancelled", "no_show"]>, "many">>;
    serviceIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    isWalkIn: z.ZodOptional<z.ZodBoolean>;
    sortBy: z.ZodDefault<z.ZodEnum<["start_time", "client_name", "staff_name", "status", "total_price"]>>;
    sortOrder: z.ZodDefault<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    sortBy: "start_time" | "client_name" | "staff_name" | "status" | "total_price";
    sortOrder: "asc" | "desc";
    status?: ("cancelled" | "confirmed" | "completed" | "no_show")[] | undefined;
    serviceIds?: string[] | undefined;
    isWalkIn?: boolean | undefined;
    dateRange?: {
        start: Date;
        end: Date;
    } | undefined;
    staffIds?: string[] | undefined;
    clientSearch?: string | undefined;
}, {
    status?: ("cancelled" | "confirmed" | "completed" | "no_show")[] | undefined;
    serviceIds?: string[] | undefined;
    isWalkIn?: boolean | undefined;
    dateRange?: {
        start: Date;
        end: Date;
    } | undefined;
    staffIds?: string[] | undefined;
    clientSearch?: string | undefined;
    sortBy?: "start_time" | "client_name" | "staff_name" | "status" | "total_price" | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
/**
 * Validate appointment against business rules
 */
export declare function validateAppointmentBusinessRules(appointmentData: z.infer<typeof appointmentFormSchema>): {
    isValid: boolean;
    errors: string[];
};
/**
 * Validate cultural compliance in appointment text
 */
export declare function validateAppointmentCulturalCompliance(text: string): {
    isValid: boolean;
    errors: string[];
};
/**
 * Validate time slot availability (requires real-time data)
 */
export declare function validateTimeSlotAvailability(staffId: string, date: string, startTime: string, durationMinutes: number): Promise<{
    isValid: boolean;
    conflicts: string[];
}>;
export type AppointmentFormData = z.infer<typeof appointmentFormSchema>;
export type ServiceSelectionData = z.infer<typeof serviceSelectionSchema>;
export type StaffScheduleData = z.infer<typeof staffScheduleSchema>;
export type QuickBookingData = z.infer<typeof quickBookingSchema>;
export type AppointmentUpdateData = z.infer<typeof appointmentUpdateSchema>;
export type BulkAppointmentOperationData = z.infer<typeof bulkAppointmentOperationSchema>;
export type AppointmentFilterData = z.infer<typeof appointmentFilterSchema>;
/**
 * Format Zod validation errors to Japanese messages
 */
export declare function formatValidationErrors(errors: z.ZodError): string[];
/**
 * Check if validation error is cultural compliance related
 */
export declare function isCulturalComplianceError(error: string): boolean;
//# sourceMappingURL=appointment-validation.d.ts.map