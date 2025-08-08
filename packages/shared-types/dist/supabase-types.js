/**
 * SalonX Supabase Type System
 * ===========================
 *
 * Complete TypeScript definitions for Supabase integration
 * Follows 3-layer architecture: Database -> Business -> UI
 *
 * Layer 1: Database Types (Direct Supabase mapping)
 * Layer 2: Business Types (camelCase transformations)
 * Layer 3: UI Types (Forms and components)
 */
// ============================================================================
// TRANSFORMATION UTILITIES
// ============================================================================
/**
 * Transform database client to business client
 */
export function toBusinessClient(dbClient) {
    return {
        id: dbClient.id,
        salonId: dbClient.salon_id,
        name: dbClient.name,
        nameKana: dbClient.name_kana,
        phone: dbClient.phone,
        email: dbClient.email,
        birthday: dbClient.birthday,
        gender: dbClient.gender,
        postalCode: dbClient.postal_code,
        address: dbClient.address,
        notes: dbClient.notes,
        tags: dbClient.tags,
        isWalkIn: dbClient.is_walk_in,
        settings: dbClient.settings,
        createdAt: dbClient.created_at,
        updatedAt: dbClient.updated_at,
        createdBy: dbClient.created_by,
        // Computed fields
        displayName: dbClient.name,
        formalName: `${dbClient.name} 様`,
        phoneFormatted: formatJapanesePhone(dbClient.phone)
    };
}
/**
 * Transform database service to business service
 */
export function toBusinessService(dbService) {
    const priceWithTax = Math.round(dbService.price * 1.1);
    return {
        id: dbService.id,
        salonId: dbService.salon_id,
        categoryId: dbService.category_id,
        name: dbService.name,
        nameKana: dbService.name_kana,
        description: dbService.description,
        price: dbService.price,
        durationMinutes: dbService.duration_minutes,
        isActive: dbService.is_active,
        displayOrder: dbService.display_order,
        createdAt: dbService.created_at,
        updatedAt: dbService.updated_at,
        createdBy: dbService.created_by,
        // Computed fields
        priceFormatted: formatYen(dbService.price),
        priceWithTax,
        priceWithTaxFormatted: `${formatYen(priceWithTax)} (税込)`,
        durationFormatted: `${dbService.duration_minutes}分`
    };
}
/**
 * Transform database appointment to business appointment
 */
export function toBusinessAppointment(dbAppointment) {
    const startTime = new Date(dbAppointment.start_time);
    const endTime = new Date(dbAppointment.end_time);
    const duration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));
    return {
        id: dbAppointment.id,
        salonId: dbAppointment.salon_id,
        clientId: dbAppointment.client_id,
        staffId: dbAppointment.staff_id,
        startTime: dbAppointment.start_time,
        endTime: dbAppointment.end_time,
        status: dbAppointment.status,
        totalPrice: dbAppointment.total_price,
        notes: dbAppointment.notes,
        isWalkIn: dbAppointment.is_walk_in,
        cancelledAt: dbAppointment.cancelled_at,
        cancelledBy: dbAppointment.cancelled_by,
        cancellationReason: dbAppointment.cancellation_reason,
        createdAt: dbAppointment.created_at,
        updatedAt: dbAppointment.updated_at,
        createdBy: dbAppointment.created_by,
        // Computed fields
        date: formatJapaneseDate(startTime),
        timeRange: `${formatTime(startTime)} - ${formatTime(endTime)}`,
        duration,
        statusDisplay: getAppointmentStatusDisplay(dbAppointment.status)
    };
}
/**
 * Transform database transaction to business transaction
 */
export function toBusinessTransaction(dbTransaction) {
    return {
        id: dbTransaction.id,
        salonId: dbTransaction.salon_id,
        clientId: dbTransaction.client_id,
        appointmentId: dbTransaction.appointment_id,
        subtotal: dbTransaction.subtotal,
        taxAmount: dbTransaction.tax_amount,
        discountAmount: dbTransaction.discount_amount,
        totalAmount: dbTransaction.total_amount,
        paymentMethod: dbTransaction.payment_method,
        paymentStatus: dbTransaction.payment_status,
        paymentReference: dbTransaction.payment_reference,
        amountReceived: dbTransaction.amount_received,
        changeGiven: dbTransaction.change_given,
        staffId: dbTransaction.staff_id,
        processedBy: dbTransaction.processed_by,
        receiptNumber: dbTransaction.receipt_number,
        notes: dbTransaction.notes,
        createdAt: dbTransaction.created_at,
        updatedAt: dbTransaction.updated_at,
        createdBy: dbTransaction.created_by,
        // Computed fields
        subtotalFormatted: formatYen(dbTransaction.subtotal),
        taxAmountFormatted: formatYen(dbTransaction.tax_amount),
        totalAmountFormatted: formatYen(dbTransaction.total_amount),
        paymentMethodDisplay: getPaymentMethodDisplay(dbTransaction.payment_method),
        receiptDate: formatJapaneseDateTime(new Date(dbTransaction.created_at))
    };
}
// ============================================================================
// JAPANESE FORMATTING UTILITIES
// ============================================================================
/**
 * Format phone number in Japanese style: 090-1234-5678
 */
export function formatJapanesePhone(phone) {
    if (!phone)
        return null;
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`;
    }
    if (cleaned.length === 10) {
        return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
    }
    return phone;
}
/**
 * Format yen amount: ¥5,500
 */
export function formatYen(amount) {
    return `¥${amount.toLocaleString('ja-JP')}`;
}
/**
 * Format date in Japanese style: 2024年1月15日
 */
export function formatJapaneseDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${year}年${month}月${day}日`;
}
/**
 * Format date and time in Japanese style: 2024年1月15日 15:30
 */
export function formatJapaneseDateTime(date) {
    const datePart = formatJapaneseDate(date);
    const timePart = formatTime(date);
    return `${datePart} ${timePart}`;
}
/**
 * Format time: 15:30
 */
export function formatTime(date) {
    return date.toLocaleTimeString('ja-JP', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
}
/**
 * Get appointment status display in Japanese
 */
export function getAppointmentStatusDisplay(status) {
    const statusMap = {
        confirmed: '予約済み',
        completed: '完了',
        cancelled: 'キャンセル',
        no_show: '無断キャンセル'
    };
    return statusMap[status] || status;
}
/**
 * Get payment method display in Japanese
 */
export function getPaymentMethodDisplay(method) {
    const methodMap = {
        cash: '現金',
        card: 'カード',
        other: 'その他'
    };
    return methodMap[method] || method;
}
// ============================================================================
// VALIDATION SCHEMAS (using Zod for runtime validation)
// ============================================================================
import { z } from 'zod';
export const ClientFormSchema = z.object({
    name: z.string().min(1, 'お客様のお名前を入力してください'),
    nameKana: z.string().optional(),
    phone: z.string().optional(),
    email: z.string().email('正しいメールアドレスを入力してください').optional().or(z.literal('')),
    birthday: z.string().optional(),
    gender: z.enum(['male', 'female', 'other', '']).optional(),
    postalCode: z.string().optional(),
    address: z.string().optional(),
    notes: z.string().optional(),
    tags: z.array(z.string()).default([])
});
export const AppointmentFormSchema = z.object({
    clientId: z.string().uuid('お客様を選択してください'),
    staffId: z.string().uuid('担当スタッフを選択してください'),
    serviceIds: z.array(z.string().uuid()).min(1, 'サービスを選択してください'),
    startTime: z.string().min(1, '開始時間を選択してください'),
    notes: z.string().optional(),
    isWalkIn: z.boolean().default(false)
});
export const TransactionItemFormSchema = z.object({
    itemType: z.enum(['service', 'product']),
    itemId: z.string().uuid(),
    itemName: z.string().min(1),
    quantity: z.number().min(1, '数量は1以上で入力してください'),
    unitPrice: z.number().min(0, '価格は0以上で入力してください'),
    discountAmount: z.number().min(0).default(0),
    staffId: z.string().uuid().optional()
});
export const TransactionFormSchema = z.object({
    clientId: z.string().uuid().optional(),
    appointmentId: z.string().uuid().optional(),
    items: z.array(TransactionItemFormSchema).min(1, '商品またはサービスを追加してください'),
    paymentMethod: z.enum(['cash', 'card', 'other']),
    discountAmount: z.number().min(0).default(0),
    notes: z.string().optional()
});
