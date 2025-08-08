/**
 * SalonX Business Type Definitions - Layer 2 Architecture
 * =======================================================
 * 
 * Transforms snake_case database types to camelCase business types
 * with computed properties and Japanese business rules.
 * 
 * Design Principles:
 * - camelCase for JavaScript/TypeScript conventions
 * - Computed properties for display logic
 * - Japanese cultural compliance built-in
 * - Business rule constants and validation
 * - Professional naming (no Marvel references)
 * - Operation result types for API responses
 */

import type {
  Account,
  Salon,
  User,
  Client,
  Service,
  Appointment,
  Transaction,
  Product,
  Inventory,
  POSSession,
  CashReconciliation,
  UserProfile
} from '../database'

// ============================================
// ERROR TYPES
// ============================================

/**
 * API Error - Standard API error response
 */
export interface ApiError {
  name: string
  message: string
  status?: number
  code?: string
  type?: string
  details?: Record<string, unknown>
  originalError?: unknown // For debugging and error chaining
}

/**
 * Database Error - Database operation error
 */
export interface DatabaseError {
  name: string
  message: string
  code?: string
  details?: string | Record<string, unknown>
  table?: string
  operation?: string
}

/**
 * Application Error - General application error
 */
export interface AppError {
  name: string
  message: string
  code?: string
  severity?: 'low' | 'medium' | 'high' | 'critical'
  context?: Record<string, unknown>
}

// ============================================
// BUSINESS TRANSFORMATION TYPES
// ============================================

/**
 * Business Account - Core subscription management
 */
export interface BusinessAccount {
  id: string
  ownerEmail: string
  stripeCustomerId?: string
  currentPlan: 'starter' | 'professional'
  status: 'active' | 'suspended' | 'cancelled'
  createdAt: Date
  updatedAt: Date
}

/**
 * Business Salon - Salon profile with computed properties
 */
export interface BusinessSalon {
  id: string
  accountId: string
  name: string
  nameKana?: string
  phone?: string
  email?: string
  postalCode?: string
  prefecture?: string
  city?: string
  addressLine1?: string
  addressLine2?: string
  businessHours?: Record<string, any>
  settings?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  // Computed properties
  fullAddress: string
  formattedPhone?: string
  displayName: string
}

/**
 * Business User - Staff member with role-based permissions
 */
export interface BusinessUser {
  id: string
  salonId: string
  email: string
  name: string
  nameKana?: string
  role: 'owner' | 'manager' | 'staff'
  isActive: boolean
  phone?: string
  avatarUrl?: string
  commissionRate?: number
  settings?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  // Computed properties
  displayName: string
  canManageUsers: boolean
  canViewReports: boolean
  canProcessPayments: boolean
}

/**
 * Business Client - Customer with Japanese formatting
 */
export interface BusinessClient {
  id: string
  salonId: string
  name: string
  nameKana?: string
  phone?: string
  email?: string
  birthday?: string
  gender?: 'male' | 'female' | 'other'
  postalCode?: string
  address?: string
  notes?: string
  tags?: string[]
  isWalkIn: boolean
  settings?: Record<string, any>
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  // Computed properties (Japanese compliance required)
  displayName: string
  formalName: string // Always ends with 様
  formattedPhone?: string
  age?: number
  lastVisit?: Date
  totalVisits: number
  totalSpent: number
  averageVisitValue: number
}

/**
 * Business Service - Service offerings with pricing
 */
export interface BusinessService {
  id: string
  salonId: string
  categoryId?: string
  name: string
  nameKana?: string
  description?: string
  price: number
  durationMinutes: number
  isActive: boolean
  displayOrder: number
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  // Computed properties
  formattedPrice: string // ¥1,100 (税込)
  formattedDuration: string // 1時間30分
  priceWithTax: number // Includes 10% consumption tax
  isPopular: boolean
}

/**
 * Business Appointment - Scheduling with relations
 */
export interface BusinessAppointment {
  id: string
  salonId: string
  clientId: string
  staffId: string
  startTime: Date
  endTime: Date
  status: 'confirmed' | 'completed' | 'cancelled' | 'no_show'
  totalPrice?: number
  notes?: string
  isWalkIn: boolean
  cancelledAt?: Date
  cancelledBy?: string
  cancellationReason?: string
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  // Relations (populated by API calls)
  client?: BusinessClient
  staff?: BusinessUser
  services?: BusinessService[]
  // Computed properties
  duration: number // minutes
  formattedTimeRange: string // 10:00 - 11:30
  canBeCancelled: boolean
  canBeModified: boolean
  statusDisplay: string // Japanese status text
}

/**
 * Business Transaction - POS transaction with tax calculation
 */
export interface BusinessTransaction {
  id: string
  salonId: string
  clientId?: string
  appointmentId?: string
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  paymentMethod: 'cash' | 'card' | 'other'
  paymentStatus: 'pending' | 'completed' | 'voided'
  paymentReference?: string
  amountReceived?: number
  changeGiven?: number
  staffId: string
  processedBy?: string
  voidedBy?: string
  voidedAt?: Date
  voidReason?: string
  receiptNumber?: string
  notes?: string
  createdAt: Date
  updatedAt: Date
  createdBy: string
  // Relations
  client?: BusinessClient
  appointment?: BusinessAppointment
  staff?: BusinessUser
  items?: TransactionItem[]
  // Computed properties
  formattedTotal: string // ¥1,100 (税込)
  formattedSubtotal: string
  canBeVoided: boolean
  receiptData: ReceiptData
}

/**
 * Business Product - Inventory item with stock tracking
 */
export interface BusinessProduct {
  id: string
  salonId: string
  name: string
  nameKana?: string
  brand?: string
  category: 'hair_product' | 'styling_tool' | 'color' | 'chemical' | 'supply' | 'other'
  sku?: string
  barcode?: string
  unitPrice: number
  unitCost?: number
  unitType: 'ml' | 'g' | 'piece' | 'bottle' | 'tube' | 'other'
  sizeValue?: number
  sizeUnit?: string
  supplier?: string
  supplierProductCode?: string
  lowStockThreshold: number
  reorderQuantity?: number
  isServiceProduct: boolean
  isRetailProduct: boolean
  isActive: boolean
  notes?: string
  createdAt: Date
  updatedAt: Date
  createdBy?: string
  // Inventory relation
  inventory?: BusinessInventory
  // Computed properties
  formattedPrice: string
  formattedSize: string
  displayName: string
  profitMargin?: number
  isLowStock: boolean
  isOutOfStock: boolean
}

/**
 * Business Inventory - Stock management with alerts
 */
export interface BusinessInventory {
  id: string
  salonId: string
  productId: string
  currentStock: number
  reservedStock: number
  minStockLevel: number
  maxStockLevel?: number
  lastRestockDate?: Date
  lastRestockQuantity?: number
  lastCountDate?: Date
  lastCountQuantity?: number
  lastCountBy?: string
  location?: string
  batchNumber?: string
  expiryDate?: Date
  supplierRef?: string
  costPerUnit?: number
  createdAt: Date
  updatedAt: Date
  updatedBy?: string
  // Relations
  product?: BusinessProduct
  // Computed properties
  availableStock: number // current - reserved
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock' | 'expired'
  daysUntilExpiry?: number
  totalValue: number
  needsReorder: boolean
}

/**
 * Business POS Session - Cash drawer management
 */
export interface BusinessPOSSession {
  id: string
  salonId: string
  staffId: string
  sessionDate: string
  startTime: Date
  endTime?: Date
  startingCash: number
  endingCash?: number
  expectedCash?: number
  cashVariance?: number
  totalCashSales?: number
  totalCardSales?: number
  totalOtherSales?: number
  transactionCount?: number
  notes?: string
  status: 'open' | 'closed' | 'reconciled'
  closedBy?: string
  reconciledBy?: string
  reconciledAt?: Date
  createdAt: Date
  updatedAt: Date
  // Relations
  staff?: BusinessUser
  transactions?: BusinessTransaction[]
  reconciliation?: BusinessCashReconciliation
  // Computed properties
  sessionDuration?: number // minutes
  totalSales: number
  isActive: boolean
  canBeClosed: boolean
  variancePercentage?: number
}

// ============================================
// BUSINESS OPERATION RESULT TYPES
// ============================================

/**
 * Standard operation result for API responses
 */
export interface OperationResult<T = any> {
  success: boolean
  data?: T
  error?: BusinessError
  metadata?: {
    timestamp: Date
    requestId?: string
    executionTime?: number
  }
}

/**
 * Business error with Japanese messaging
 */
export interface BusinessError {
  code: string
  message: string // Always in Japanese for user display
  details?: any
  field?: string // For form validation errors
  retryable?: boolean
}

/**
 * Paginated result for list operations
 */
export interface PaginatedResult<T> {
  data: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
  }
  filters?: Record<string, any>
  sort?: {
    field: string
    direction: 'asc' | 'desc'
  }
}

/**
 * Search result with relevance scoring
 */
export interface SearchResult<T> {
  data: T[]
  query: string
  totalResults: number
  executionTime: number
  suggestions?: string[]
  facets?: Record<string, FacetResult>
}

export interface FacetResult {
  values: Array<{
    value: string
    count: number
    selected: boolean
  }>
}

// ============================================
// BUSINESS RULE CONSTANTS
// ============================================

/**
 * Japanese business rules and constraints
 */
export const BUSINESS_RULES = {
  appointment: {
    minDurationMinutes: 30,
    maxDurationMinutes: 480, // 8 hours
    bufferTimeMinutes: 15, // between appointments
    cancellationNoticeHours: 24,
    maxAdvanceBookingDays: 90,
    walkInBufferMinutes: 10
  },
  client: {
    nameMaxLength: 50,
    phonePattern: /^[\d-+() ]+$/,
    emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    notesMaxLength: 1000,
    maxTagsPerClient: 10
  },
  service: {
    nameMaxLength: 100,
    descriptionMaxLength: 500,
    minPriceYen: 0,
    maxPriceYen: 999999,
    minDurationMinutes: 15,
    maxDurationMinutes: 480,
    durationStepMinutes: 15
  },
  pricing: {
    taxRate: 0.10, // 10% consumption tax in Japan
    roundingMode: 'floor' as const, // Floor rounding for tax
    displayFormat: 'taxIncluded' as const,
    maxDiscountPercent: 50,
    currencyCode: 'JPY' as const
  },
  inventory: {
    minStockLevel: 0,
    maxStockLevel: 99999,
    reorderThresholdPercent: 20,
    expiryWarningDays: 30,
    countFrequencyDays: 30
  },
  pos: {
    maxCashAmount: 999999,
    maxTransactionItems: 50,
    receiptRetentionDays: 365,
    sessionTimeoutHours: 12,
    maxCashVariancePercent: 5
  }
} as const

/**
 * Japanese cultural compliance constants
 */
export const JAPANESE_CULTURE = {
  customer: {
    required: 'お客様',
    forbidden: ['顧客', 'customer', 'user', 'client'] as const
  },
  honorifics: {
    formal: '様',
    business: 'さん'
  },
  currency: {
    symbol: '¥',
    taxIncluded: '税込',
    taxExcluded: '税抜'
  },
  messages: {
    error: '申し訳ございません、エラーが発生しました',
    loading: '読み込み中...',
    success: '完了しました',
    confirm: 'よろしいですか？',
    cancel: 'キャンセル',
    save: '保存',
    delete: '削除',
    edit: '編集'
  },
  discount: {
    label: '割引',
    percentage: '%割引',
    apply: '割引適用',
    remove: '割引削除',
    custom: 'カスタム割引',
    reason: '割引理由'
  },
  dateFormat: {
    display: 'YYYY年MM月DD日',
    input: 'YYYY-MM-DD',
    time: 'HH:mm'
  }
} as const

// ============================================
// TRANSFORMATION UTILITY TYPES
// ============================================

/**
 * Transform database client to business client
 */
export function toBusinessClient(dbClient: Client): BusinessClient {
  const result: BusinessClient = {
    id: dbClient.id,
    salonId: dbClient.salon_id,
    name: dbClient.name,
    isWalkIn: dbClient.is_walk_in,
    createdAt: new Date(dbClient.created_at),
    updatedAt: new Date(dbClient.updated_at),
    // Computed properties with Japanese compliance
    displayName: dbClient.name,
    formalName: `${dbClient.name} ${JAPANESE_CULTURE.honorifics.formal}`,
    // Default computed values (would be populated by business logic)
    totalVisits: 0,
    totalSpent: 0,
    averageVisitValue: 0
  }
  
  // Add optional properties only if they have values
  if (dbClient.name_kana) result.nameKana = dbClient.name_kana
  if (dbClient.phone) result.phone = dbClient.phone
  if (dbClient.email) result.email = dbClient.email
  if (dbClient.birthday) result.birthday = dbClient.birthday
  if (dbClient.gender) result.gender = dbClient.gender
  if (dbClient.postal_code) result.postalCode = dbClient.postal_code
  if (dbClient.address) result.address = dbClient.address
  if (dbClient.notes) result.notes = dbClient.notes
  if (dbClient.tags) result.tags = dbClient.tags
  if (dbClient.settings) result.settings = dbClient.settings as Record<string, any>
  if (dbClient.created_by) result.createdBy = dbClient.created_by
  if (dbClient.phone) result.formattedPhone = formatJapanesePhone(dbClient.phone)
  
  return result
}

/**
 * Transform database appointment to business appointment
 */
export function toBusinessAppointment(dbAppointment: Appointment): BusinessAppointment {
  const startTime = new Date(dbAppointment.start_time)
  const endTime = new Date(dbAppointment.end_time)
  
  const result: BusinessAppointment = {
    id: dbAppointment.id,
    salonId: dbAppointment.salon_id,
    clientId: dbAppointment.client_id,
    staffId: dbAppointment.staff_id,
    startTime,
    endTime,
    status: dbAppointment.status,
    isWalkIn: dbAppointment.is_walk_in,
    createdAt: new Date(dbAppointment.created_at),
    updatedAt: new Date(dbAppointment.updated_at),
    // Computed properties
    duration: Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60)),
    formattedTimeRange: formatTimeRange(startTime, endTime),
    canBeCancelled: canCancelAppointment(dbAppointment.status, startTime),
    canBeModified: canModifyAppointment(dbAppointment.status, startTime),
    statusDisplay: getAppointmentStatusDisplay(dbAppointment.status)
  }
  
  // Add optional properties only if they have values
  if (dbAppointment.total_price !== null) result.totalPrice = dbAppointment.total_price
  if (dbAppointment.notes) result.notes = dbAppointment.notes
  if (dbAppointment.cancelled_at) result.cancelledAt = new Date(dbAppointment.cancelled_at)
  if (dbAppointment.cancelled_by) result.cancelledBy = dbAppointment.cancelled_by
  if (dbAppointment.cancellation_reason) result.cancellationReason = dbAppointment.cancellation_reason
  if (dbAppointment.created_by) result.createdBy = dbAppointment.created_by
  
  return result
}

/**
 * Transform database service to business service
 */
export function toBusinessService(dbService: Service): BusinessService {
  const priceWithTax = Math.floor(dbService.price * (1 + BUSINESS_RULES.pricing.taxRate))
  
  const result: BusinessService = {
    id: dbService.id,
    salonId: dbService.salon_id,
    name: dbService.name,
    price: dbService.price,
    durationMinutes: dbService.duration_minutes,
    isActive: dbService.is_active,
    displayOrder: dbService.display_order,
    createdAt: new Date(dbService.created_at),
    updatedAt: new Date(dbService.updated_at),
    // Computed properties
    formattedPrice: formatPrice(priceWithTax),
    formattedDuration: formatDuration(dbService.duration_minutes),
    priceWithTax,
    isPopular: false // Would be calculated from usage statistics
  }
  
  // Add optional properties only if they have values
  if (dbService.category_id) result.categoryId = dbService.category_id
  if (dbService.name_kana) result.nameKana = dbService.name_kana
  if (dbService.description) result.description = dbService.description
  if (dbService.created_by) result.createdBy = dbService.created_by
  
  return result
}

/**
 * Transform database user to business user
 */
export function toBusinessUser(dbUser: User): BusinessUser {
  const result: BusinessUser = {
    id: dbUser.id,
    salonId: dbUser.salon_id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    isActive: dbUser.is_active,
    createdAt: new Date(dbUser.created_at),
    updatedAt: new Date(dbUser.updated_at),
    // Computed properties
    displayName: dbUser.name,
    canManageUsers: dbUser.role === 'owner' || dbUser.role === 'manager',
    canViewReports: dbUser.role === 'owner' || dbUser.role === 'manager',
    canProcessPayments: dbUser.is_active
  }
  
  // Add optional properties only if they have values
  if (dbUser.name_kana) result.nameKana = dbUser.name_kana
  if (dbUser.phone) result.phone = dbUser.phone
  if (dbUser.avatar_url) result.avatarUrl = dbUser.avatar_url
  if (dbUser.commission_rate !== null) result.commissionRate = dbUser.commission_rate
  if (dbUser.settings) result.settings = dbUser.settings as Record<string, any>
  
  return result
}

/**
 * Transform database transaction to business transaction
 */
export function toBusinessTransaction(dbTransaction: Transaction): BusinessTransaction {
  const result: BusinessTransaction = {
    id: dbTransaction.id,
    salonId: dbTransaction.salon_id,
    subtotal: dbTransaction.subtotal,
    taxAmount: dbTransaction.tax_amount,
    discountAmount: dbTransaction.discount_amount,
    totalAmount: dbTransaction.total_amount,
    paymentMethod: dbTransaction.payment_method,
    paymentStatus: dbTransaction.payment_status,
    staffId: dbTransaction.staff_id,
    createdAt: new Date(dbTransaction.created_at),
    updatedAt: new Date(dbTransaction.updated_at),
    createdBy: dbTransaction.created_by,
    // Computed properties
    formattedTotal: formatPrice(dbTransaction.total_amount),
    formattedSubtotal: formatPrice(dbTransaction.subtotal),
    canBeVoided: dbTransaction.payment_status === 'completed' && !dbTransaction.voided_at,
    receiptData: {
      receiptNumber: dbTransaction.receipt_number || `R${dbTransaction.id.slice(-8)}`,
      salonName: 'SalonX', // Would be populated from salon data
      transactionDate: new Date(dbTransaction.created_at),
      staffName: 'Staff', // Would be populated from staff data
      items: [], // Would be populated from transaction items
      subtotal: dbTransaction.subtotal,
      taxAmount: dbTransaction.tax_amount,
      discountAmount: dbTransaction.discount_amount,
      totalAmount: dbTransaction.total_amount,
      paymentMethod: dbTransaction.payment_method,
      thankYouMessage: 'いつもありがとうございます'
    }
  }
  
  // Add optional properties only if they have values
  if (dbTransaction.client_id) result.clientId = dbTransaction.client_id
  if (dbTransaction.appointment_id) result.appointmentId = dbTransaction.appointment_id
  if (dbTransaction.payment_reference) result.paymentReference = dbTransaction.payment_reference
  if (dbTransaction.amount_received !== null) result.amountReceived = dbTransaction.amount_received
  if (dbTransaction.change_given !== null) result.changeGiven = dbTransaction.change_given
  if (dbTransaction.processed_by) result.processedBy = dbTransaction.processed_by
  if (dbTransaction.voided_by) result.voidedBy = dbTransaction.voided_by
  if (dbTransaction.voided_at) result.voidedAt = new Date(dbTransaction.voided_at)
  if (dbTransaction.void_reason) result.voidReason = dbTransaction.void_reason
  if (dbTransaction.receipt_number) result.receiptNumber = dbTransaction.receipt_number
  if (dbTransaction.notes) result.notes = dbTransaction.notes
  
  return result
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format Japanese phone number: 09012345678 -> 090-1234-5678
 */
export function formatJapanesePhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.length === 11) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  }
  if (cleaned.length === 10) {
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  return phone // Return original if format is unclear
}

/**
 * Format price with Japanese tax display: 1000 -> ¥1,100 (税込)
 */
export function formatPrice(amount: number): string {
  return `${JAPANESE_CULTURE.currency.symbol}${amount.toLocaleString('ja-JP')} (${JAPANESE_CULTURE.currency.taxIncluded})`
}

/**
 * Format duration: 90 -> 1時間30分
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分`
  }
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  if (remainingMinutes === 0) {
    return `${hours}時間`
  }
  return `${hours}時間${remainingMinutes}分`
}

/**
 * Format time range: 10:00 - 11:30
 */
export function formatTimeRange(start: Date, end: Date): string {
  const startTime = start.toLocaleTimeString('ja-JP', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  })
  const endTime = end.toLocaleTimeString('ja-JP', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: false 
  })
  return `${startTime} - ${endTime}`
}

/**
 * Check if appointment can be cancelled
 */
export function canCancelAppointment(status: string, startTime: Date): boolean {
  if (status !== 'confirmed') return false
  const now = new Date()
  const hoursUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60)
  return hoursUntilStart > BUSINESS_RULES.appointment.cancellationNoticeHours
}

/**
 * Check if appointment can be modified
 */
export function canModifyAppointment(status: string, startTime: Date): boolean {
  if (status === 'completed' || status === 'cancelled' || status === 'no_show') return false
  const now = new Date()
  return startTime.getTime() > now.getTime()
}

/**
 * Get Japanese status display for appointments
 */
export function getAppointmentStatusDisplay(status: string): string {
  const statusMap: Record<string, string> = {
    confirmed: '確定',
    completed: '完了',
    cancelled: 'キャンセル',
    no_show: '来店なし'
  }
  return statusMap[status] || status
}

/**
 * Calculate age from birthday
 */
export function calculateAge(birthday: string): number | undefined {
  if (!birthday) return undefined
  const birthDate = new Date(birthday)
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const monthDiff = today.getMonth() - birthDate.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

/**
 * Format date and time in Japanese style: YYYY年MM月DD日 HH:mm
 */
export function formatJapaneseDateTime(date: Date): string {
  const datePart = date.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\//g, '年').replace(/年(\d+)年(\d+)年/, '年$1月$2日')
  
  const timePart = date.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
  
  return `${datePart} ${timePart}`
}

// ============================================
// ADDITIONAL HELPER TYPES
// ============================================

/**
 * Discount information for items
 */
export interface ItemDiscount {
  type: 'percentage' | 'fixed'
  value: number // percentage (0-100) or fixed amount in yen
  amount: number // calculated discount amount in yen
  reason?: string // optional reason for discount
  appliedBy?: string // staff member who applied discount
  appliedAt: Date
}

/**
 * Cart item for POS operations with discount support
 */
export interface CartItem {
  id: string
  name: string
  type: 'service' | 'product'
  price: number // original unit price
  quantity: number
  totalPrice: number // price × quantity (before discount)
  discount?: ItemDiscount
  discountedPrice?: number // total price after discount
  duration?: number
  category?: string
}

/**
 * Transaction item for detailed POS operations
 */
export interface TransactionItem {
  id: string
  transactionId: string
  type: 'service' | 'product'
  itemId: string
  name: string
  quantity: number
  unitPrice: number
  totalPrice: number
  discountAmount?: number
  taxAmount: number
  staffId?: string
}

/**
 * Receipt data structure for printing
 */
export interface ReceiptData {
  receiptNumber: string
  salonName: string
  salonAddress?: string
  salonPhone?: string
  transactionDate: Date
  clientName?: string
  staffName: string
  items: TransactionItem[]
  subtotal: number
  taxAmount: number
  discountAmount: number
  totalAmount: number
  paymentMethod: string
  amountReceived?: number
  changeGiven?: number
  thankYouMessage: string
}

/**
 * Cash reconciliation data
 */
export interface BusinessCashReconciliation {
  id: string
  salonId: string
  posSessionId: string
  reconciliationDate: string
  expectedCash: number
  actualCash: number
  variance: number
  denominationBreakdown: JapaneseCurrencyBreakdown
  notes?: string
  discrepancyReason?: string
  performedBy: string
  verifiedBy?: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: Date
  updatedAt: Date
}

/**
 * Japanese currency denomination breakdown
 */
export interface JapaneseCurrencyBreakdown {
  yen1: number
  yen5: number
  yen10: number
  yen50: number
  yen100: number
  yen500: number
  yen1000: number
  yen2000: number
  yen5000: number
  yen10000: number
}

