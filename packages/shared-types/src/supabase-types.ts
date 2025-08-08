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

import { Database } from './database.types'

// ============================================================================
// LAYER 1: DATABASE TYPES (Direct Supabase mapping)
// ============================================================================

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]

// Database table types (snake_case)
export type DbAccount = Tables<'accounts'>
export type DbSalon = Tables<'salons'>
export type DbUser = Tables<'users'>
export type DbClient = Tables<'clients'>
export type DbService = Tables<'services'>
export type DbServiceCategory = Tables<'service_categories'>
export type DbAppointment = Tables<'appointments'>
export type DbAppointmentService = Tables<'appointment_services'>
export type DbProduct = Tables<'products'>
export type DbInventory = Tables<'inventory'>
export type DbTransaction = Tables<'transactions'>
export type DbTransactionItem = Tables<'transaction_items'>
export type DbCashManagement = Tables<'cash_management'>

// Insert types for mutations
export type DbClientInsert = InsertTables<'clients'>
export type DbAppointmentInsert = InsertTables<'appointments'>
export type DbTransactionInsert = InsertTables<'transactions'>

// Enum types
export type UserRole = Enums<'user_role'>
export type AppointmentStatus = Enums<'appointment_status'>
export type PaymentMethod = Enums<'payment_method'>
export type PaymentStatus = Enums<'payment_status'>

// ============================================================================
// LAYER 2: BUSINESS TYPES (camelCase transformations)
// ============================================================================

/**
 * Client entity for business logic
 * Transforms database snake_case to camelCase
 * Adds computed fields for Japanese formatting
 */
export interface BusinessClient {
  id: string
  salonId: string
  name: string
  nameKana: string | null
  phone: string | null
  email: string | null
  birthday: string | null
  gender: 'male' | 'female' | 'other' | null
  postalCode: string | null
  address: string | null
  notes: string | null
  tags: string[] | null
  isWalkIn: boolean
  settings: Record<string, unknown>
  createdAt: string
  updatedAt: string
  createdBy: string | null
  
  // Computed fields for Japanese formatting
  displayName: string // "田中 太郎"
  formalName: string // "田中 太郎 様"
  phoneFormatted: string | null // "090-1234-5678"
}

/**
 * Service entity for business logic
 */
export interface BusinessService {
  id: string
  salonId: string
  categoryId: string | null
  name: string
  nameKana: string | null
  description: string | null
  price: number // Yen, no decimals
  durationMinutes: number
  isActive: boolean
  displayOrder: number
  createdAt: string
  updatedAt: string
  createdBy: string | null
  
  // Computed fields
  priceFormatted: string // "¥5,500"
  priceWithTax: number // price * 1.1
  priceWithTaxFormatted: string // "¥6,050 (税込)"
  durationFormatted: string // "90分"
}

/**
 * Appointment entity for business logic
 */
export interface BusinessAppointment {
  id: string
  salonId: string
  clientId: string
  staffId: string
  startTime: string
  endTime: string
  status: AppointmentStatus
  totalPrice: number | null
  notes: string | null
  isWalkIn: boolean
  cancelledAt: string | null
  cancelledBy: string | null
  cancellationReason: string | null
  createdAt: string
  updatedAt: string
  createdBy: string | null
  
  // Computed fields
  date: string // "2024年1月15日"
  timeRange: string // "10:00 - 11:30"
  duration: number // Minutes calculated from start/end
  statusDisplay: string // Japanese status display
}

/**
 * Transaction entity for business logic
 */
export interface BusinessTransaction {
  id: string
  salonId: string
  clientId: string | null
  appointmentId: string | null
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paymentReference: string | null
  amountReceived: number | null
  changeGiven: number | null
  staffId: string
  processedBy: string | null
  receiptNumber: string | null
  notes: string | null
  createdAt: string
  updatedAt: string
  createdBy: string
  
  // Computed fields
  subtotalFormatted: string // "¥5,000"
  taxAmountFormatted: string // "¥500"
  totalAmountFormatted: string // "¥5,500"
  paymentMethodDisplay: string // Japanese payment method
  receiptDate: string // "2024年1月15日 15:30"
}

/**
 * User entity for business logic
 */
export interface BusinessUser {
  id: string
  salonId: string
  email: string
  name: string
  nameKana: string | null
  role: UserRole
  isActive: boolean
  phone: string | null
  avatarUrl: string | null
  commissionRate: number | null
  settings: Record<string, unknown>
  createdAt: string
  updatedAt: string
  
  // Computed fields
  displayName: string // "田中 太郎"
  roleDisplay: string // Japanese role display
  commissionRateFormatted: string // "15.0%"
}

// ============================================================================
// LAYER 3: UI TYPES (Forms and components)
// ============================================================================

/**
 * Client form data for UI components
 */
export interface ClientFormData {
  name: string
  nameKana: string
  phone: string
  email: string
  birthday: string
  gender: 'male' | 'female' | 'other' | ''
  postalCode: string
  address: string
  notes: string
  tags: string[]
}

/**
 * Appointment form data for UI components
 */
export interface AppointmentFormData {
  clientId: string
  staffId: string
  serviceIds: string[]
  startTime: string
  notes: string
  isWalkIn: boolean
}

/**
 * Transaction form data for POS UI
 */
export interface TransactionFormData {
  clientId: string | null
  appointmentId: string | null
  items: TransactionItemFormData[]
  paymentMethod: PaymentMethod
  discountAmount: number
  notes: string
}

export interface TransactionItemFormData {
  itemType: 'service' | 'product'
  itemId: string
  itemName: string
  quantity: number
  unitPrice: number
  discountAmount: number
  staffId?: string // For services
}

// ============================================================================
// TRANSFORMATION UTILITIES
// ============================================================================

/**
 * Transform database client to business client
 */
export function toBusinessClient(dbClient: DbClient): BusinessClient {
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
    settings: dbClient.settings as Record<string, unknown>,
    createdAt: dbClient.created_at,
    updatedAt: dbClient.updated_at,
    createdBy: dbClient.created_by,
    
    // Computed fields
    displayName: dbClient.name,
    formalName: `${dbClient.name} 様`,
    phoneFormatted: formatJapanesePhone(dbClient.phone)
  }
}

/**
 * Transform database service to business service
 */
export function toBusinessService(dbService: DbService): BusinessService {
  const priceWithTax = Math.round(dbService.price * 1.1)
  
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
  }
}

/**
 * Transform database appointment to business appointment
 */
export function toBusinessAppointment(dbAppointment: DbAppointment): BusinessAppointment {
  const startTime = new Date(dbAppointment.start_time)
  const endTime = new Date(dbAppointment.end_time)
  const duration = Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60))
  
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
  }
}

/**
 * Transform database transaction to business transaction
 */
export function toBusinessTransaction(dbTransaction: DbTransaction): BusinessTransaction {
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
  }
}

// ============================================================================
// JAPANESE FORMATTING UTILITIES
// ============================================================================

/**
 * Format phone number in Japanese style: 090-1234-5678
 */
export function formatJapanesePhone(phone: string | null): string | null {
  if (!phone) return null
  
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  return phone
}

/**
 * Format yen amount: ¥5,500
 */
export function formatYen(amount: number): string {
  return `¥${amount.toLocaleString('ja-JP')}`
}

/**
 * Format date in Japanese style: 2024年1月15日
 */
export function formatJapaneseDate(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}年${month}月${day}日`
}

/**
 * Format date and time in Japanese style: 2024年1月15日 15:30
 */
export function formatJapaneseDateTime(date: Date): string {
  const datePart = formatJapaneseDate(date)
  const timePart = formatTime(date)
  return `${datePart} ${timePart}`
}

/**
 * Format time: 15:30
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('ja-JP', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false
  })
}

/**
 * Get appointment status display in Japanese
 */
export function getAppointmentStatusDisplay(status: AppointmentStatus): string {
  const statusMap: Record<AppointmentStatus, string> = {
    confirmed: '予約済み',
    completed: '完了',
    cancelled: 'キャンセル',
    no_show: '無断キャンセル'
  }
  return statusMap[status] || status
}

/**
 * Get payment method display in Japanese
 */
export function getPaymentMethodDisplay(method: PaymentMethod): string {
  const methodMap: Record<PaymentMethod, string> = {
    cash: '現金',
    card: 'カード',
    other: 'その他'
  }
  return methodMap[method] || method
}

// ============================================================================
// VALIDATION SCHEMAS (using Zod for runtime validation)
// ============================================================================

import { z } from 'zod'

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
})

export const AppointmentFormSchema = z.object({
  clientId: z.string().uuid('お客様を選択してください'),
  staffId: z.string().uuid('担当スタッフを選択してください'),
  serviceIds: z.array(z.string().uuid()).min(1, 'サービスを選択してください'),
  startTime: z.string().min(1, '開始時間を選択してください'),
  notes: z.string().optional(),
  isWalkIn: z.boolean().default(false)
})

export const TransactionItemFormSchema = z.object({
  itemType: z.enum(['service', 'product']),
  itemId: z.string().uuid(),
  itemName: z.string().min(1),
  quantity: z.number().min(1, '数量は1以上で入力してください'),
  unitPrice: z.number().min(0, '価格は0以上で入力してください'),
  discountAmount: z.number().min(0).default(0),
  staffId: z.string().uuid().optional()
})

export const TransactionFormSchema = z.object({
  clientId: z.string().uuid().optional(),
  appointmentId: z.string().uuid().optional(),
  items: z.array(TransactionItemFormSchema).min(1, '商品またはサービスを追加してください'),
  paymentMethod: z.enum(['cash', 'card', 'other']),
  discountAmount: z.number().min(0).default(0),
  notes: z.string().optional()
})

// Export form validation types
export type ClientFormInput = z.infer<typeof ClientFormSchema>
export type AppointmentFormInput = z.infer<typeof AppointmentFormSchema>
export type TransactionFormInput = z.infer<typeof TransactionFormSchema>
export type TransactionItemFormInput = z.infer<typeof TransactionItemFormSchema>

// ============================================================================
// ERROR TYPES
// ============================================================================

export interface DatabaseError {
  code: string
  message: string
  details?: string
  hint?: string
}

export interface ApiError {
  type: 'database' | 'validation' | 'auth' | 'network' | 'unknown'
  message: string
  originalError?: unknown
  context?: Record<string, unknown>
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: ApiError
  meta?: {
    count?: number
    page?: number
    totalPages?: number
  }
}