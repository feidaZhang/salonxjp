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
import { Database } from './database.types';
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T];
export type DbAccount = Tables<'accounts'>;
export type DbSalon = Tables<'salons'>;
export type DbUser = Tables<'users'>;
export type DbClient = Tables<'clients'>;
export type DbService = Tables<'services'>;
export type DbServiceCategory = Tables<'service_categories'>;
export type DbAppointment = Tables<'appointments'>;
export type DbAppointmentService = Tables<'appointment_services'>;
export type DbProduct = Tables<'products'>;
export type DbInventory = Tables<'inventory'>;
export type DbTransaction = Tables<'transactions'>;
export type DbTransactionItem = Tables<'transaction_items'>;
export type DbCashManagement = Tables<'cash_management'>;
export type DbClientInsert = InsertTables<'clients'>;
export type DbAppointmentInsert = InsertTables<'appointments'>;
export type DbTransactionInsert = InsertTables<'transactions'>;
export type UserRole = Enums<'user_role'>;
export type AppointmentStatus = Enums<'appointment_status'>;
export type PaymentMethod = Enums<'payment_method'>;
export type PaymentStatus = Enums<'payment_status'>;
/**
 * Client entity for business logic
 * Transforms database snake_case to camelCase
 * Adds computed fields for Japanese formatting
 */
export interface BusinessClient {
    id: string;
    salonId: string;
    name: string;
    nameKana: string | null;
    phone: string | null;
    email: string | null;
    birthday: string | null;
    gender: 'male' | 'female' | 'other' | null;
    postalCode: string | null;
    address: string | null;
    notes: string | null;
    tags: string[] | null;
    isWalkIn: boolean;
    settings: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    displayName: string;
    formalName: string;
    phoneFormatted: string | null;
}
/**
 * Service entity for business logic
 */
export interface BusinessService {
    id: string;
    salonId: string;
    categoryId: string | null;
    name: string;
    nameKana: string | null;
    description: string | null;
    price: number;
    durationMinutes: number;
    isActive: boolean;
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    priceFormatted: string;
    priceWithTax: number;
    priceWithTaxFormatted: string;
    durationFormatted: string;
}
/**
 * Appointment entity for business logic
 */
export interface BusinessAppointment {
    id: string;
    salonId: string;
    clientId: string;
    staffId: string;
    startTime: string;
    endTime: string;
    status: AppointmentStatus;
    totalPrice: number | null;
    notes: string | null;
    isWalkIn: boolean;
    cancelledAt: string | null;
    cancelledBy: string | null;
    cancellationReason: string | null;
    createdAt: string;
    updatedAt: string;
    createdBy: string | null;
    date: string;
    timeRange: string;
    duration: number;
    statusDisplay: string;
}
/**
 * Transaction entity for business logic
 */
export interface BusinessTransaction {
    id: string;
    salonId: string;
    clientId: string | null;
    appointmentId: string | null;
    subtotal: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    paymentReference: string | null;
    amountReceived: number | null;
    changeGiven: number | null;
    staffId: string;
    processedBy: string | null;
    receiptNumber: string | null;
    notes: string | null;
    createdAt: string;
    updatedAt: string;
    createdBy: string;
    subtotalFormatted: string;
    taxAmountFormatted: string;
    totalAmountFormatted: string;
    paymentMethodDisplay: string;
    receiptDate: string;
}
/**
 * User entity for business logic
 */
export interface BusinessUser {
    id: string;
    salonId: string;
    email: string;
    name: string;
    nameKana: string | null;
    role: UserRole;
    isActive: boolean;
    phone: string | null;
    avatarUrl: string | null;
    commissionRate: number | null;
    settings: Record<string, unknown>;
    createdAt: string;
    updatedAt: string;
    displayName: string;
    roleDisplay: string;
    commissionRateFormatted: string;
}
/**
 * Client form data for UI components
 */
export interface ClientFormData {
    name: string;
    nameKana: string;
    phone: string;
    email: string;
    birthday: string;
    gender: 'male' | 'female' | 'other' | '';
    postalCode: string;
    address: string;
    notes: string;
    tags: string[];
}
/**
 * Appointment form data for UI components
 */
export interface AppointmentFormData {
    clientId: string;
    staffId: string;
    serviceIds: string[];
    startTime: string;
    notes: string;
    isWalkIn: boolean;
}
/**
 * Transaction form data for POS UI
 */
export interface TransactionFormData {
    clientId: string | null;
    appointmentId: string | null;
    items: TransactionItemFormData[];
    paymentMethod: PaymentMethod;
    discountAmount: number;
    notes: string;
}
export interface TransactionItemFormData {
    itemType: 'service' | 'product';
    itemId: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    staffId?: string;
}
/**
 * Transform database client to business client
 */
export declare function toBusinessClient(dbClient: DbClient): BusinessClient;
/**
 * Transform database service to business service
 */
export declare function toBusinessService(dbService: DbService): BusinessService;
/**
 * Transform database appointment to business appointment
 */
export declare function toBusinessAppointment(dbAppointment: DbAppointment): BusinessAppointment;
/**
 * Transform database transaction to business transaction
 */
export declare function toBusinessTransaction(dbTransaction: DbTransaction): BusinessTransaction;
/**
 * Format phone number in Japanese style: 090-1234-5678
 */
export declare function formatJapanesePhone(phone: string | null): string | null;
/**
 * Format yen amount: ¥5,500
 */
export declare function formatYen(amount: number): string;
/**
 * Format date in Japanese style: 2024年1月15日
 */
export declare function formatJapaneseDate(date: Date): string;
/**
 * Format date and time in Japanese style: 2024年1月15日 15:30
 */
export declare function formatJapaneseDateTime(date: Date): string;
/**
 * Format time: 15:30
 */
export declare function formatTime(date: Date): string;
/**
 * Get appointment status display in Japanese
 */
export declare function getAppointmentStatusDisplay(status: AppointmentStatus): string;
/**
 * Get payment method display in Japanese
 */
export declare function getPaymentMethodDisplay(method: PaymentMethod): string;
import { z } from 'zod';
export declare const ClientFormSchema: z.ZodObject<{
    name: z.ZodString;
    nameKana: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    birthday: z.ZodOptional<z.ZodString>;
    gender: z.ZodOptional<z.ZodEnum<["male", "female", "other", ""]>>;
    postalCode: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name: string;
    tags: string[];
    notes?: string | undefined;
    nameKana?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    birthday?: string | undefined;
    gender?: "" | "male" | "female" | "other" | undefined;
    postalCode?: string | undefined;
    address?: string | undefined;
}, {
    name: string;
    notes?: string | undefined;
    nameKana?: string | undefined;
    phone?: string | undefined;
    email?: string | undefined;
    birthday?: string | undefined;
    gender?: "" | "male" | "female" | "other" | undefined;
    postalCode?: string | undefined;
    address?: string | undefined;
    tags?: string[] | undefined;
}>;
export declare const AppointmentFormSchema: z.ZodObject<{
    clientId: z.ZodString;
    staffId: z.ZodString;
    serviceIds: z.ZodArray<z.ZodString, "many">;
    startTime: z.ZodString;
    notes: z.ZodOptional<z.ZodString>;
    isWalkIn: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    startTime: string;
    clientId: string;
    staffId: string;
    serviceIds: string[];
    isWalkIn: boolean;
    notes?: string | undefined;
}, {
    startTime: string;
    clientId: string;
    staffId: string;
    serviceIds: string[];
    notes?: string | undefined;
    isWalkIn?: boolean | undefined;
}>;
export declare const TransactionItemFormSchema: z.ZodObject<{
    itemType: z.ZodEnum<["service", "product"]>;
    itemId: z.ZodString;
    itemName: z.ZodString;
    quantity: z.ZodNumber;
    unitPrice: z.ZodNumber;
    discountAmount: z.ZodDefault<z.ZodNumber>;
    staffId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    itemType: "service" | "product";
    itemId: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    discountAmount: number;
    staffId?: string | undefined;
}, {
    itemType: "service" | "product";
    itemId: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    staffId?: string | undefined;
    discountAmount?: number | undefined;
}>;
export declare const TransactionFormSchema: z.ZodObject<{
    clientId: z.ZodOptional<z.ZodString>;
    appointmentId: z.ZodOptional<z.ZodString>;
    items: z.ZodArray<z.ZodObject<{
        itemType: z.ZodEnum<["service", "product"]>;
        itemId: z.ZodString;
        itemName: z.ZodString;
        quantity: z.ZodNumber;
        unitPrice: z.ZodNumber;
        discountAmount: z.ZodDefault<z.ZodNumber>;
        staffId: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        itemType: "service" | "product";
        itemId: string;
        itemName: string;
        quantity: number;
        unitPrice: number;
        discountAmount: number;
        staffId?: string | undefined;
    }, {
        itemType: "service" | "product";
        itemId: string;
        itemName: string;
        quantity: number;
        unitPrice: number;
        staffId?: string | undefined;
        discountAmount?: number | undefined;
    }>, "many">;
    paymentMethod: z.ZodEnum<["cash", "card", "other"]>;
    discountAmount: z.ZodDefault<z.ZodNumber>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    discountAmount: number;
    items: {
        itemType: "service" | "product";
        itemId: string;
        itemName: string;
        quantity: number;
        unitPrice: number;
        discountAmount: number;
        staffId?: string | undefined;
    }[];
    paymentMethod: "other" | "cash" | "card";
    clientId?: string | undefined;
    notes?: string | undefined;
    appointmentId?: string | undefined;
}, {
    items: {
        itemType: "service" | "product";
        itemId: string;
        itemName: string;
        quantity: number;
        unitPrice: number;
        staffId?: string | undefined;
        discountAmount?: number | undefined;
    }[];
    paymentMethod: "other" | "cash" | "card";
    clientId?: string | undefined;
    notes?: string | undefined;
    discountAmount?: number | undefined;
    appointmentId?: string | undefined;
}>;
export type ClientFormInput = z.infer<typeof ClientFormSchema>;
export type AppointmentFormInput = z.infer<typeof AppointmentFormSchema>;
export type TransactionFormInput = z.infer<typeof TransactionFormSchema>;
export type TransactionItemFormInput = z.infer<typeof TransactionItemFormSchema>;
export interface DatabaseError {
    code: string;
    message: string;
    details?: string;
    hint?: string;
}
export interface ApiError {
    type: 'database' | 'validation' | 'auth' | 'network' | 'unknown';
    message: string;
    originalError?: unknown;
    context?: Record<string, unknown>;
}
export interface ApiResponse<T = unknown> {
    data?: T;
    error?: ApiError;
    meta?: {
        count?: number;
        page?: number;
        totalPages?: number;
    };
}
//# sourceMappingURL=supabase-types.d.ts.map