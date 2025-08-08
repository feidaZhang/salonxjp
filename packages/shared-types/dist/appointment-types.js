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
};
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
};
// ============================================
// EXPORT TYPE GUARDS
// ============================================
export function isBusinessAppointment(obj) {
    return obj && typeof obj.id === 'string' && obj.startTime instanceof Date;
}
export function isTimeSlot(obj) {
    return obj && typeof obj.startTime === 'string' && typeof obj.endTime === 'string';
}
export function isAppointmentConflict(obj) {
    return obj && typeof obj.type === 'string' && typeof obj.message === 'string';
}
