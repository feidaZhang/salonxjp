/**
 * Business Types - Layer 2: Core Operations & Logic
 * 
 * Transforms database types into business-friendly interfaces with camelCase,
 * computed properties, and Japanese cultural compliance
 * 
 * ARCHITECTURE PRINCIPLES:
 * - camelCase transformations from database layer
 * - Business logic computations and derived properties
 * - Japanese cultural compliance (お客様, 税込, honorifics)
 * - API service interactions and response handling
 * 
 * PERFORMANCE: <200ms API response time target
 * CULTURAL: 100% Japanese business terminology compliance
 */

import type {
  DatabaseClient,
  DatabaseStaff,
  DatabaseSalon,
  DatabaseAppointment,
  DatabaseService,
  DatabaseServiceCategory,
  DatabaseProduct,
  DatabaseTransaction,
  DatabaseInventoryMovement,
  DatabaseAuditLog,
  DatabaseSettings,
  DatabaseStaffSchedule
} from './database.types'
// ============================================================================
// BUSINESS SALON ENTITIES (camelCase + Business Logic)
// ============================================================================

/**
 * Business Salon - Enhanced with computed properties
 */
export interface _BusinessSalon {
  id: string
  name: string
  nameJapanese: string
  email: string
  phone: string
  address: string
  prefecture: string
  postalCode: string
  createdAt: Date
  updatedAt: Date
  subscriptionStatus: 'active' | 'inactive' | 'suspended'
  planType: 'basic' | 'premium' | 'enterprise'
  timezone: string
  locale: string
  currency: string
  
  // Computed business properties
  displayAddress: string
  formattedPhone: string
  isActive: boolean
  planFeatures: string[]
  subscriptionExpiryDate?: Date
}

/**
 * Business Staff - Japanese name handling + computed metrics
 */
export interface BusinessStaff {
  id: string
  salonId: string
  employeeId?: string
  familyName: string
  givenName: string
  familyNameKana?: string
  givenNameKana?: string
  email: string
  phone?: string
  role: 'owner' | 'manager' | 'stylist' | 'assistant' | 'receptionist'
  hireDate?: Date
  hourlyRate?: number
  commissionRate?: number
  isActive: boolean
  avatarUrl?: string
  specialties?: string[]
  bio?: string
  createdAt: Date
  updatedAt: Date
  
  // Computed business properties
  displayName: string              // "田中 太郎"
  formalName: string              // "田中 太郎 様"
  displayNameWithKana: string     // "田中 太郎 (たなか たろう)"
  fullName: string                // English: "Taro Tanaka"
  initials: string                // "TT"
  formattedPhone: string          // "090-1234-5678"
  roleDisplayName: string         // Japanese role name
  yearsOfService: number
  isFullTime: boolean
  canBookAppointments: boolean
  hasActiveSchedule: boolean
  performanceScore?: number
}

/**
 * Business Client (お客様) - Enhanced with Japanese formatting
 */
export interface BusinessClient {
  id: string
  salonId: string
  clientNumber?: string
  familyName: string
  givenName: string
  familyNameKana?: string
  givenNameKana?: string
  email?: string
  phone?: string
  birthDate?: Date
  gender?: 'male' | 'female' | 'other' | 'not_specified'
  occupation?: string
  address?: string
  notes?: string
  preferences?: Record<string, unknown>
  allergies?: string[]
  visitCount: number
  totalSpent: number
  lastVisitDate?: Date
  createdAt: Date
  updatedAt: Date
  isActive: boolean
  
  // Computed business properties (Japanese compliance)
  displayName: string                    // "田中 太郎"
  formalName: string                    // "田中 太郎 様" - ALWAYS use for customer display
  displayNameWithKana: string           // "田中 太郎 (たなか たろう)"
  fullNameRomaji: string               // "Taro Tanaka"
  formattedPhone: string               // "090-1234-5678"
  age?: number
  genderDisplay: string                // Japanese gender terms
  customerType: 'new' | 'regular' | 'vip' | 'inactive'
  lifetimeValue: number                // Total value calculation
  averageVisitValue: number
  daysSinceLastVisit?: number
  nextBirthdayDays?: number
  loyaltyLevel: 'bronze' | 'silver' | 'gold' | 'platinum'
  riskOfChurn: 'low' | 'medium' | 'high'
}

/**
 * Business Appointment - Enhanced scheduling logic
 */
export interface BusinessAppointment {
  id: string
  salonId: string
  clientId: string
  staffId: string
  serviceId?: string
  appointmentDate: Date
  startTime: Date
  endTime: Date
  durationMinutes: number
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show'
  notes?: string
  internalNotes?: string
  totalAmount?: number
  depositAmount?: number
  cancellationReason?: string
  cancelledAt?: Date
  createdAt: Date
  updatedAt: Date
  
  // Computed business properties
  displayDate: string                  // "2024年1月15日"
  displayTime: string                  // "10:00 - 11:30"
  displayDateTime: string              // "2024年1月15日 10:00-11:30"
  statusDisplay: string               // Japanese status
  statusColor: string                 // UI color coding
  canCancel: boolean
  canReschedule: boolean
  canCheckIn: boolean
  canCheckOut: boolean
  isToday: boolean
  isUpcoming: boolean
  isPast: boolean
  isOverdue: boolean
  timeUntilStart: string             // "30分後"
  durationDisplay: string            // "1時間30分"
  amountDisplay: string              // "¥3,500 (税込)"
  confirmationRequired: boolean
  
  // Related entities (when populated)
  client?: BusinessClient
  staff?: BusinessStaff
  service?: BusinessService
}

/**
 * Business Service - Enhanced with pricing logic
 */
export interface BusinessService {
  id: string
  salonId: string
  categoryId?: string
  name: string
  nameJapanese?: string
  description?: string
  durationMinutes: number
  basePrice: number
  priceVariations?: Record<string, unknown>
  isActive: boolean
  requiresConsultation: boolean
  maxAdvanceBookingDays?: number
  staffIds?: string[]
  createdAt: Date
  updatedAt: Date
  
  // Computed business properties
  displayName: string                    // Japanese name preferred
  durationDisplay: string               // "1時間30分"
  priceDisplay: string                  // "¥3,500 (税込)"
  priceWithTax: number                  // 10% consumption tax
  categoryName?: string
  isPopular: boolean
  averageRating?: number
  bookingCount: number
  revenueGenerated: number
  availableStaff: BusinessStaff[]
  nextAvailableSlot?: Date
}

/**
 * Business Service Category - Enhanced categorization
 */
export interface _BusinessServiceCategory {
  id: string
  salonId: string
  name: string
  nameJapanese?: string
  description?: string
  sortOrder: number
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  
  // Computed business properties
  displayName: string
  serviceCount: number
  averagePrice: number
  totalRevenue: number
  isPopular: boolean
  services: BusinessService[]
}

/**
 * Business Product - Enhanced inventory management
 */
export interface _BusinessProduct {
  id: string
  salonId: string
  sku?: string
  name: string
  nameJapanese?: string
  description?: string
  brand?: string
  category?: string
  costPrice?: number
  sellingPrice: number
  stockQuantity: number
  minimumStock: number
  maximumStock?: number
  unit: string
  supplier?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
  
  // Computed business properties
  displayName: string
  priceDisplay: string                  // "¥1,500 (税込)"
  priceWithTax: number
  stockStatus: 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked'
  stockStatusDisplay: string           // Japanese status
  stockStatusColor: string
  stockValue: number
  marginAmount: number
  marginPercentage: number
  isLowStock: boolean
  isOutOfStock: boolean
  needsReorder: boolean
  daysSinceLastMovement?: number
  turnoverRate?: number
}

/**
 * Business Transaction - Enhanced financial data
 */
export interface _BusinessTransaction {
  id: string
  salonId: string
  clientId?: string
  staffId: string
  appointmentId?: string
  transactionType: 'sale' | 'refund' | 'void'
  paymentMethod: 'cash' | 'card' | 'digital' | 'gift_card' | 'account_credit'
  subtotal: number
  taxAmount: number
  discountAmount: number
  tipAmount?: number
  totalAmount: number
  notes?: string
  receiptNumber: string
  processedAt: Date
  createdAt: Date
  updatedAt: Date
  
  // Computed business properties
  displayDate: string                  // "2024年1月15日"
  displayTime: string                  // "14:30"
  amountDisplay: string               // "¥3,500 (税込)"
  paymentMethodDisplay: string        // Japanese payment method
  transactionTypeDisplay: string      // Japanese transaction type
  hasDiscount: boolean
  hasTip: boolean
  netAmount: number                   // After refunds/voids
  isRefunded: boolean
  isVoided: boolean
  canRefund: boolean
  canVoid: boolean
  
  // Related entities (when populated)
  client?: BusinessClient
  staff?: BusinessStaff
  appointment?: BusinessAppointment
}

// ============================================================================
// API INTEGRATION TYPES
// ============================================================================

/**
 * API Service Response - Standardized API response format
 */
export interface ApiServiceResponse<T> {
  success: boolean
  data?: T
  error?: BusinessError
  metadata?: {
    timestamp: string
    requestId: string
    executionTime: number
    cacheHit: boolean
    culturalCompliance: boolean  // Japanese compliance validation
  }
}

/**
 * Business Error - Enhanced error handling with Japanese messages
 */
export interface BusinessError {
  code: string
  message: string                     // English for logs
  messageJapanese: string            // お客様向けメッセージ
  field?: string
  severity: 'info' | 'warning' | 'error' | 'critical'
  details?: Record<string, unknown>
  timestamp: string
  context?: {
    userId?: string
    salonId?: string
    action: string
    resource: string
  }
}

/**
 * Paginated Business Response
 */
export interface PaginatedBusinessResponse<T> extends ApiServiceResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
  }
}

/**
 * Search Response with highlighting
 */
export interface SearchResponse<T> extends PaginatedBusinessResponse<T> {
  query: string
  searchTime: number
  facets?: Record<string, number>
  suggestions?: string[]
  highlights?: Record<string, string[]>
}

// ============================================================================
// BUSINESS LOGIC TYPES - PHASE 2B IMPLEMENTATION
// ============================================================================

/**
 * Client Management Business Logic - Complete type-safe operations
 */
export interface _ClientBusinessLogic {
  searchClients(query: ClientSearchQuery): Promise<BusinessOperationResult<BusinessClient[]>>
  registerNewClient(data: ClientRegistrationRequest): Promise<BusinessOperationResult<BusinessClient>>
  updateClientProfile(clientId: string, changes: ClientProfileChanges): Promise<BusinessOperationResult<BusinessClient>>
  calculateClientLoyalty(clientId: string): Promise<BusinessOperationResult<LoyaltyMetrics>>
  generateClientHistory(clientId: string): Promise<BusinessOperationResult<ServiceHistory[]>>
  validateClientData(data: Partial<ClientRegistrationRequest>): BusinessOperationResult<ValidationResult>
  formatClientDisplay(client: BusinessClient): FormattedClientDisplay
  assessChurnRisk(clientId: string): Promise<BusinessOperationResult<ChurnAssessment>>
  generateClientRecommendations(clientId: string): Promise<BusinessOperationResult<ServiceRecommendation[]>>
}

export interface _ClientSearchQuery {
  term: string                      // Search term
  searchBy: 'name' | 'phone' | 'email' | 'all'
  salonId: string                   // Multi-tenant isolation
  filters?: {
    customerType?: ('new' | 'regular' | 'vip' | 'inactive')[]
    loyaltyLevel?: ('bronze' | 'silver' | 'gold' | 'platinum')[]
    visitDateRange?: DateRange
    ageRange?: { min: number; max: number }
    gender?: ('male' | 'female' | 'other' | 'not_specified')[]
  }
  sorting?: {
    field: 'name' | 'lastVisit' | 'totalSpent' | 'visitCount'
    direction: 'asc' | 'desc'
  }
  pagination: {
    page: number
    limit: number
  }
  culturalFormat: boolean           // Always format with お客様
}

export interface _ClientProfileChanges {
  personalInfo?: {
    familyName?: string
    givenName?: string
    familyNameKana?: string
    givenNameKana?: string
    email?: string
    phone?: string
    birthDate?: Date
    gender?: 'male' | 'female' | 'other' | 'not_specified'
    occupation?: string
    address?: string
  }
  preferences?: Record<string, unknown>
  allergies?: string[]
  notes?: string
  marketingConsent?: boolean
  isActive?: boolean
}

export interface _LoyaltyMetrics {
  currentLevel: 'bronze' | 'silver' | 'gold' | 'platinum'
  lifetimeValue: number
  lifetimeValueDisplay: string      // "¥150,000 (税込)"
  visitCount: number
  averageVisitValue: number
  averageVisitValueDisplay: string
  pointsEarned: number
  pointsAvailable: number
  nextLevelThreshold?: number
  nextLevelThresholdDisplay?: string
  loyaltyScore: number              // 0-100
  engagementLevel: 'low' | 'medium' | 'high'
  lastVisitDate?: Date
  averageVisitFrequency: number     // Days between visits
  preferredServices: BusinessService[]
  preferredStaff: BusinessStaff[]
  birthdayRewards: boolean
  culturalPreferences: JapaneseCulturalPreferences
}

export interface _ServiceHistory {
  id: string
  appointmentId: string
  serviceId: string
  serviceName: string
  serviceNameJapanese: string
  staffId: string
  staffName: string
  date: Date
  dateDisplay: string               // "2024年1月15日"
  duration: number
  durationDisplay: string           // "1時間30分"
  price: number
  priceDisplay: string              // "¥3,500 (税込)"
  notes?: string
  satisfaction?: number             // 1-5 rating
  photos?: string[]
  products?: {
    productId: string
    productName: string
    quantity: number
    unitPrice: number
    totalPrice: number
    priceDisplay: string
  }[]
}

export interface _FormattedClientDisplay {
  formalName: string                // "田中 太郎 様" - ALWAYS for お客様 display
  displayName: string               // "田中 太郎"
  displayNameWithKana: string       // "田中 太郎 (たなか たろう)"
  profileSummary: string            // Age, loyalty level, visit info
  contactInfo: {
    formattedPhone: string          // "090-1234-5678"
    email?: string
    address?: string
  }
  loyaltyDisplay: {
    level: string                   // Japanese loyalty level
    color: string                   // UI color
    icon: string                    // Icon name
    nextLevelInfo?: string
  }
  visitSummary: {
    totalVisits: number
    lastVisitDisplay: string        // "3日前"
    totalSpentDisplay: string       // "¥45,000 (税込)"
    averageSpendDisplay: string     // "¥3,500 (税込)"
  }
  preferences: {
    allergiesDisplay: string[]
    notesDisplay: string
    culturalPreferences: JapaneseCulturalPreferences
  }
}

export interface _ChurnAssessment {
  riskLevel: 'low' | 'medium' | 'high'
  riskScore: number                 // 0-100
  riskFactors: string[]
  riskFactorsJapanese: string[]
  daysSinceLastVisit: number
  expectedNextVisit?: Date
  recommendations: {
    action: string
    actionJapanese: string
    priority: 'low' | 'medium' | 'high'
    expectedImpact: number
  }[]
  interventionStrategies: string[]
  preventionTactics: string[]
}

/**
 * Appointment Management Business Logic - Enhanced scheduling
 */
export interface _AppointmentBusinessLogic {
  bookAppointment(request: AppointmentBookingRequest): Promise<BusinessOperationResult<BusinessAppointment>>
  checkAvailability(query: AvailabilityQuery): Promise<BusinessOperationResult<TimeSlot[]>>
  handleWalkIn(walkInData: WalkInRequest): Promise<BusinessOperationResult<WalkInResult>>
  processAppointmentChanges(changes: AppointmentModification): Promise<BusinessOperationResult<BusinessAppointment>>
  generateCalendarView(params: CalendarViewParams): Promise<BusinessOperationResult<CalendarData>>
  detectConflicts(data: ConflictCheckData): Promise<BusinessOperationResult<ConflictDetection>>
  rescheduleAppointment(rescheduleData: RescheduleData): Promise<BusinessOperationResult<BusinessAppointment>>
  cancelAppointment(cancellationData: CancellationData): Promise<BusinessOperationResult<CancellationResult>>
  checkInClient(appointmentId: string): Promise<BusinessOperationResult<CheckInResult>>
  checkOutClient(appointmentId: string): Promise<BusinessOperationResult<CheckOutResult>>
  generateAppointmentReminders(): Promise<BusinessOperationResult<ReminderBatch>>
}

export interface _AvailabilityQuery {
  staffId?: string                  // Specific staff or all staff
  serviceId?: string                // Specific service for duration calculation
  date: Date
  startTime?: string                // Earliest start time
  endTime?: string                  // Latest end time
  duration: number                  // Required duration in minutes
  bufferTime?: number               // Buffer between appointments
  includeBreaks?: boolean
  culturalWorkingHours: boolean     // Japanese business hours preference
}

export interface TimeSlot {
  startTime: Date
  endTime: Date
  duration: number
  staffId: string
  staffName: string
  isAvailable: boolean
  conflictType?: 'appointment' | 'break' | 'unavailable'
  displayTime: string               // "10:00 - 11:30"
  displayTimeJapanese: string       // "午前10時 - 午前11時30分"
  price?: number
  priceDisplay?: string             // "¥3,500 (税込)"
}

export interface _WalkInRequest {
  clientId?: string                 // If existing client
  newClientData?: ClientRegistrationRequest
  serviceId: string
  staffId?: string                  // Preferred staff
  estimatedDuration?: number
  priority: 'low' | 'normal' | 'high'
  notes?: string
  culturalPreferences?: JapaneseCulturalPreferences
}

export interface _WalkInResult {
  appointment: BusinessAppointment
  waitTime: number                  // Minutes to wait
  waitTimeDisplay: string           // "30分後"
  alternativeSlots: TimeSlot[]
  queuePosition: number
  estimatedStartTime: Date
  estimatedStartTimeDisplay: string // "14:30頃"
}

export interface _ConflictDetection {
  hasConflict: boolean
  conflicts: ConflictDetail[]
  suggestedAlternatives: TimeSlot[]
  canProceedWithWarning: boolean
  culturalConsiderations: string[]
}

export interface _ConflictDetail {
  type: 'appointment' | 'break' | 'unavailable' | 'overtime'
  severity: 'info' | 'warning' | 'error' | 'critical'
  message: string
  messageJapanese: string
  conflictingAppointmentId?: string
  suggestedTimes: TimeSlot[]
  resolutionOptions: string[]
}

export interface _CalendarData {
  dateRange: DateRange
  appointments: BusinessAppointment[]
  staffSchedules: StaffSchedule[]
  availability: TimeSlot[]
  breaks: BreakSlot[]
  metrics: {
    utilizationRate: number
    totalRevenue: number
    revenueDisplay: string          // "¥150,000 (税込)"
    appointmentCount: number
    averageAppointmentValue: number
    averageAppointmentValueDisplay: string
  }
  culturalCalendar: {
    holidays: JapaneseHoliday[]
    specialEvents: CulturalEvent[]
    observances: string[]
  }
}

export interface _RescheduleData {
  appointmentId: string
  newStartTime: Date
  newStaffId?: string
  reason?: string
  reasonJapanese?: string
  notifyClient: boolean
  notificationMethod: 'email' | 'sms' | 'phone' | 'none'
  clientApprovalRequired: boolean
}

export interface _CancellationData {
  appointmentId: string
  reason: string
  reasonJapanese: string
  refundAmount?: number
  refundMethod?: 'cash' | 'card' | 'credit'
  notifyClient: boolean
  noShowFee?: number
  rescheduleOffer: boolean
}

/**
 * POS Transaction Business Logic - Complete financial operations
 */
export interface _POSBusinessLogic {
  processTransaction(transaction: TransactionRequest): Promise<BusinessOperationResult<TransactionResult>>
  calculateTotal(items: TransactionItem[], discounts?: Discount[]): BusinessOperationResult<POSCalculation>
  generateReceipt(transactionId: string): Promise<BusinessOperationResult<JapaneseReceipt>>
  handlePaymentMethods(payment: PaymentData): Promise<BusinessOperationResult<PaymentResult>>
  performEndOfDay(): Promise<BusinessOperationResult<EODSummary>>
  processRefund(refundData: RefundRequest): Promise<BusinessOperationResult<RefundResult>>
  voidTransaction(transactionId: string, reason: string): Promise<BusinessOperationResult<VoidResult>>
  splitPayment(splitData: SplitPaymentRequest): Promise<BusinessOperationResult<SplitPaymentResult>>
  applyDiscount(discountData: DiscountApplication): BusinessOperationResult<DiscountResult>
  calculateTax(items: TransactionItem[]): TaxCalculation
}

export interface TransactionItem {
  itemType: 'service' | 'product'
  itemId: string
  itemName: string
  itemNameJapanese: string
  staffId?: string                  // For service items
  quantity: number
  unitPrice: number
  unitPriceDisplay: string          // "¥3,500 (税込)"
  discountAmount?: number
  discountPercentage?: number
  taxRate: number                   // 10% consumption tax
  totalPrice: number
  totalPriceDisplay: string         // "¥3,850 (税込)"
  notes?: string
}

export interface _POSCalculation {
  subtotal: number
  subtotalDisplay: string           // "¥10,000 (税抜)"
  taxAmount: number
  taxAmountDisplay: string          // "¥1,000 (消費税)"
  discountAmount: number
  discountAmountDisplay: string     // "¥500 割引"
  tipAmount?: number
  tipAmountDisplay?: string         // "¥300 チップ"
  total: number
  totalDisplay: string              // "¥10,800 (税込)"
  paymentBreakdown: PaymentBreakdown[]
  culturalFormatting: JapanesePricingFormat
}

export interface _JapaneseReceipt {
  receiptNumber: string
  transactionId: string
  timestamp: Date
  dateDisplay: string               // "2024年1月15日"
  timeDisplay: string               // "14:30"
  
  // Client information
  clientId?: string
  clientName?: string               // "田中 太郎 様"
  clientPhone?: string              // "090-1234-5678"
  
  // Salon information
  salonName: string
  salonNameJapanese: string
  salonAddress: string
  salonPhone: string
  taxNumber?: string                // 税務署番号
  
  // Items
  items: ReceiptItem[]
  
  // Pricing
  subtotal: number
  subtotalDisplay: string           // "¥10,000 (税抜)"
  taxBreakdown: TaxBreakdown[]
  discountAmount: number
  discountDisplay: string           // "¥500 割引"
  total: number
  totalDisplay: string              // "¥10,500 (税込)"
  
  // Payment
  paymentMethod: string
  paymentMethodDisplay: string      // "現金"
  amountPaid: number
  amountPaidDisplay: string         // "¥11,000"
  changeAmount: number
  changeDisplay: string             // "¥500 お釣り"
  
  // Cultural compliance
  culturalFormatting: JapaneseReceiptFormatting
  thankYouMessage: string           // "ありがとうございました"
  
  // Staff
  staffName: string
  staffNameDisplay: string          // "スタイリスト: 山田太郎"
  
  // Additional info
  appointmentId?: string
  qrCode?: string                   // For digital receipt
  loyaltyPoints?: number
  visitCount?: number
}

export interface _ReceiptItem {
  itemName: string
  itemNameJapanese: string
  quantity: number
  quantityDisplay: string           // "1点"
  unitPrice: number
  unitPriceDisplay: string          // "¥3,500"
  totalPrice: number
  totalPriceDisplay: string         // "¥3,500"
  staffName?: string
  taxIncluded: boolean
}

export interface _PaymentData {
  method: 'cash' | 'card' | 'digital' | 'gift_card' | 'account_credit' | 'split'
  amount: number
  cashReceived?: number             // For cash payments
  cardDetails?: {
    last4: string
    brand: string
    approvalCode: string
  }
  digitalDetails?: {
    provider: string                // "PayPay", "LINE Pay", etc.
    transactionId: string
  }
  splitDetails?: SplitPaymentDetail[]
}

export interface _EODSummary {
  date: Date
  dateDisplay: string               // "2024年1月15日"
  
  // Financial summary
  totalRevenue: number
  totalRevenueDisplay: string       // "¥150,000 (税込)"
  cashReceived: number
  cardReceived: number
  digitalReceived: number
  
  // Transaction counts
  totalTransactions: number
  serviceTransactions: number
  productTransactions: number
  refunds: number
  voids: number
  
  // Tax summary
  taxableAmount: number
  taxCollected: number
  taxCollectedDisplay: string       // "¥15,000 (消費税)"
  
  // Staff performance
  staffSummary: StaffDailySummary[]
  
  // Discrepancies
  cashDiscrepancy?: number
  discrepancyNotes?: string
  
  // Cultural compliance
  culturalSummary: CulturalComplianceSummary
  
  // Next steps
  reconciliationRequired: boolean
  bankDepositAmount: number
  bankDepositDisplay: string        // "¥145,000 (銀行入金)"
}

// ============================================================================
// BUSINESS OPERATIONS TYPES (Enhanced)
// ============================================================================

/**
 * Appointment Booking Request - Enhanced with cultural compliance
 */
export interface _AppointmentBookingRequest {
  clientId: string
  staffId: string
  serviceId: string
  appointmentDate: string            // ISO date
  startTime: string                 // HH:MM format
  notes?: string
  depositAmount?: number
  confirmationRequired?: boolean
  culturalPreferences?: JapaneseCulturalPreferences
  specialRequests?: string          // お客様のご要望
  communicationPreference?: 'email' | 'sms' | 'phone'
  reminderSettings?: ReminderSettings
}

/**
 * Client Registration Request - Japanese compliance
 */
export interface ClientRegistrationRequest {
  familyName: string
  givenName: string
  familyNameKana?: string
  givenNameKana?: string
  email?: string
  phone?: string
  birthDate?: string               // ISO date
  gender?: 'male' | 'female' | 'other' | 'not_specified'
  occupation?: string
  address?: string
  preferences?: Record<string, unknown>
  allergies?: string[]
  notes?: string
  marketingConsent?: boolean
}

/**
 * Service Pricing Request
 */
export interface _ServicePricingRequest {
  serviceId: string
  staffId?: string
  date?: string
  variations?: Record<string, unknown>
  discountCode?: string
}

/**
 * Inventory Movement Request
 */
export interface _InventoryMovementRequest {
  productId: string
  movementType: 'purchase' | 'sale' | 'adjustment' | 'return' | 'waste'
  quantity: number
  unitCost?: number
  notes?: string
  referenceType?: string
  referenceId?: string
}

/**
 * Transaction Creation Request
 */
export interface _TransactionRequest {
  clientId?: string
  appointmentId?: string
  items: TransactionItemRequest[]
  paymentMethod: 'cash' | 'card' | 'digital' | 'gift_card' | 'account_credit'
  discountAmount?: number
  tipAmount?: number
  notes?: string
}

/**
 * Transaction Item Request
 */
export interface _TransactionItemRequest {
  itemType: 'service' | 'product'
  itemId: string
  staffId?: string
  quantity: number
  unitPrice?: number
  discountAmount?: number
}

// ============================================================================
// DASHBOARD & ANALYTICS TYPES
// ============================================================================

/**
 * Dashboard Metrics Summary
 */
export interface _DashboardMetrics {
  dateRange: {
    startDate: Date
    endDate: Date
  }
  revenue: {
    total: number
    totalDisplay: string          // "¥150,000 (税込)"
    growth: number
    growthDisplay: string         // "+15.2%"
    target?: number
    targetDisplay?: string
  }
  appointments: {
    total: number
    completed: number
    cancelled: number
    noShows: number
    completionRate: number
    cancellationRate: number
  }
  clients: {
    total: number
    new: number
    returning: number
    churned: number
    retentionRate: number
    acquisitionRate: number
  }
  staff: {
    active: number
    totalHoursWorked: number
    averageUtilization: number
    topPerformer?: BusinessStaff
  }
  inventory: {
    lowStockItems: number
    outOfStockItems: number
    totalValue: number
    totalValueDisplay: string
  }
}

/**
 * Revenue Analytics
 */
export interface _RevenueAnalytics {
  period: 'day' | 'week' | 'month' | 'quarter' | 'year'
  dataPoints: {
    date: Date
    revenue: number
    transactions: number
    averageTicket: number
    displayDate: string          // Japanese date format
    revenueDisplay: string       // "¥25,000 (税込)"
  }[]
  trends: {
    revenueGrowth: number
    transactionGrowth: number
    averageTicketGrowth: number
  }
  topServices: {
    service: BusinessService
    revenue: number
    count: number
  }[]
  topStaff: {
    staff: BusinessStaff
    revenue: number
    appointments: number
  }[]
}

/**
 * Client Lifecycle Analytics
 */
export interface _ClientLifecycleAnalytics {
  newClients: BusinessClient[]
  returningClients: BusinessClient[]
  atRiskClients: BusinessClient[]
  lostClients: BusinessClient[]
  loyaltyDistribution: {
    bronze: number
    silver: number
    gold: number
    platinum: number
  }
  averageLifetimeValue: number
  averageVisitFrequency: number
  churnPredictions: {
    client: BusinessClient
    churnProbability: number
    riskFactors: string[]
  }[]
}

// ============================================================================
// BUSINESS TRANSFORMATION UTILITIES
// ============================================================================

/**
 * Transform database client to business client
 */
export function _toBusinessClient(dbClient: DatabaseClient): BusinessClient {
  const _now = new Date()
  const _createdAt = new Date(dbClient.created_at)
  const _updatedAt = new Date(dbClient.updated_at)
  const _lastVisitDate = dbClient.last_visit_date ? new Date(dbClient.last_visit_date) : undefined
  const _birthDate = dbClient.birth_date ? new Date(dbClient.birth_date) : undefined
  
  return {
    id: dbClient.id,
    salonId: dbClient.salon_id,
    clientNumber: dbClient.client_number || undefined,
    familyName: dbClient.family_name,
    givenName: dbClient.given_name,
    familyNameKana: dbClient.family_name_kana || undefined,
    givenNameKana: dbClient.given_name_kana || undefined,
    email: dbClient.email || undefined,
    phone: dbClient.phone || undefined,
    birthDate,
    gender: dbClient.gender || undefined,
    occupation: dbClient.occupation || undefined,
    address: dbClient.address || undefined,
    notes: dbClient.notes || undefined,
    preferences: dbClient.preferences || undefined,
    allergies: dbClient.allergies || undefined,
    visitCount: dbClient.visit_count,
    totalSpent: dbClient.total_spent,
    lastVisitDate,
    createdAt,
    updatedAt,
    isActive: dbClient.is_active,
    
    // Computed properties
    displayName: `${dbClient.family_name} ${dbClient.given_name}`,
    formalName: `${dbClient.family_name} ${dbClient.given_name} 様`,  // CRITICAL: Always use お客様
    displayNameWithKana: dbClient.family_name_kana && dbClient.given_name_kana
      ? `${dbClient.family_name} ${dbClient.given_name} (${dbClient.family_name_kana} ${dbClient.given_name_kana})`
      : `${dbClient.family_name} ${dbClient.given_name}`,
    fullNameRomaji: `${dbClient.given_name} ${dbClient.family_name}`,
    formattedPhone: formatJapanesePhone(dbClient.phone || ''),
    age: birthDate ? calculateAge(birthDate) : undefined,
    genderDisplay: formatGenderJapanese(dbClient.gender),
    customerType: determineCustomerType(dbClient.visit_count, lastVisitDate),
    lifetimeValue: dbClient.total_spent,
    averageVisitValue: dbClient.visit_count > 0 ? dbClient.total_spent / dbClient.visit_count : 0,
    daysSinceLastVisit: lastVisitDate ? Math.floor((now.getTime() - lastVisitDate.getTime()) / (1000 * 60 * 60 * 24)) : undefined,
    nextBirthdayDays: birthDate ? calculateDaysUntilBirthday(birthDate) : undefined,
    loyaltyLevel: determineLoyaltyLevel(dbClient.total_spent, dbClient.visit_count),
    riskOfChurn: assessChurnRisk(dbClient.visit_count, dbClient.total_spent, lastVisitDate)
  }
}

/**
 * Format Japanese phone number
 */
function _formatJapanesePhone(phone: string): string {
  // Remove all non-digits
  const _digits = phone.replace(/\D/g, '')
  // Format as XXX-XXXX-XXXX
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`
  }
  
  return phone // Return original if not standard format
}

/**
 * Format gender in Japanese
 */
function _formatGenderJapanese(gender?: string): string {
  switch (gender) {
    case 'male': return '男性'
    case 'female': return '女性'
    case 'other': return 'その他'
    case 'not_specified': return '未設定'
    default: return '未設定'
  }
}

/**
 * Calculate age from birth date
 */
function _calculateAge(birthDate: Date): number {
  const _today = new Date()
  const _age = today.getFullYear() - birthDate.getFullYear()
  const _monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}

/**
 * Determine customer type based on visit history
 */
function _determineCustomerType(visitCount: number, lastVisitDate?: Date): 'new' | 'regular' | 'vip' | 'inactive' {
  if (visitCount === 0) return 'new'
  const _daysSinceLastVisit = lastVisitDate 
    ? Math.floor((new Date().getTime() - lastVisitDate.getTime()) / (1000 * 60 * 60 * 24))
    : Infinity
  
  if (daysSinceLastVisit > 180) return 'inactive'
  if (visitCount >= 10) return 'vip'
  if (visitCount >= 3) return 'regular'
  return 'new'
}

/**
 * Calculate days until next birthday
 */
function _calculateDaysUntilBirthday(birthDate: Date): number {
  const _today = new Date()
  const _thisYear = today.getFullYear()
  const _nextBirthday = new Date(thisYear, birthDate.getMonth(), birthDate.getDate())
  
  if (nextBirthday < today) {
    nextBirthday.setFullYear(thisYear + 1)
  }
  
  return Math.floor((nextBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
}

/**
 * Determine loyalty level
 */
function _determineLoyaltyLevel(totalSpent: number, visitCount: number): 'bronze' | 'silver' | 'gold' | 'platinum' {
  if (totalSpent >= 50000 && visitCount >= 20) return 'platinum'
  if (totalSpent >= 30000 && visitCount >= 15) return 'gold'
  if (totalSpent >= 15000 && visitCount >= 8) return 'silver'
  return 'bronze'
}

/**
 * Assess churn risk
 */
function assessChurnRisk(visitCount: number, totalSpent: number, lastVisitDate?: Date): 'low' | 'medium' | 'high' {
  if (!lastVisitDate) return 'high'
  const _daysSinceLastVisit = Math.floor((new Date().getTime() - lastVisitDate.getTime()) / (1000 * 60 * 60 * 24))
  
  if (daysSinceLastVisit > 90) return 'high'
  if (daysSinceLastVisit > 60) return 'medium'
  if (visitCount < 3 && daysSinceLastVisit > 30) return 'medium'
  return 'low'
}

// ============================================================================
// SUPPORTING BUSINESS LOGIC TYPES
// ============================================================================

/**
 * Service Management Business Logic
 */
export interface _ServiceBusinessLogic {
  calculateServicePricing(serviceId: string, modifiers?: PriceModifier[]): Promise<BusinessOperationResult<ServicePricing>>
  validateServiceCombination(serviceIds: string[]): Promise<BusinessOperationResult<ServiceCombinationResult>>
  updateServiceCatalog(changes: ServiceCatalogChanges): Promise<BusinessOperationResult<CatalogUpdateResult>>
  generateServiceRecommendations(clientId: string): Promise<BusinessOperationResult<ServiceRecommendation[]>>
  calculateServiceDuration(serviceIds: string[], staffId?: string): Promise<BusinessOperationResult<DurationCalculation>>
  checkServiceAvailability(serviceId: string, date: Date): Promise<BusinessOperationResult<ServiceAvailability>>
  getServiceHistory(serviceId: string): Promise<BusinessOperationResult<ServiceAnalytics>>
}

export interface _ServicePricing {
  serviceId: string
  basePriceExTax: number
  basePriceIncTax: number
  basePriceDisplay: string          // "¥3,500 (税込)"
  modifiers: PriceModifier[]
  finalPriceExTax: number
  finalPriceIncTax: number
  finalPriceDisplay: string         // "¥3,850 (税込)"
  taxAmount: number
  taxAmountDisplay: string          // "¥350 (消費税)"
  discountAmount: number
  discountDisplay: string           // "¥150 割引"
  culturalFormatting: JapanesePricingFormat
  validUntil: Date
}

export interface PriceModifier {
  type: 'discount' | 'surcharge' | 'staff_premium' | 'time_premium'
  name: string
  nameJapanese: string
  amount: number
  percentage?: number
  reason: string
  reasonJapanese: string
  isTemporary: boolean
  validFrom?: Date
  validUntil?: Date
}

export interface ServiceRecommendation {
  serviceId: string
  serviceName: string
  serviceNameJapanese: string
  score: number                     // 0-100 recommendation score
  reason: string[]
  reasonJapanese: string[]
  estimatedPrice: number
  estimatedPriceDisplay: string
  estimatedDuration: number
  durationDisplay: string           // "1時間30分"
  availableStaff: BusinessStaff[]
  nextAvailableSlot?: TimeSlot
  popularity: number
  clientCompatibility: number
  seasonalRelevance: number
}

/**
 * Inventory Management Business Logic
 */
export interface _InventoryBusinessLogic {
  trackStockLevels(): Promise<BusinessOperationResult<StockStatus[]>>
  processStockDeduction(usage: ServiceUsage[]): Promise<BusinessOperationResult<DeductionResult>>
  generateRestockAlerts(): Promise<BusinessOperationResult<RestockAlert[]>>
  updateInventoryLevels(adjustments: StockAdjustment[]): Promise<BusinessOperationResult<AdjustmentResult>>
  calculateInventoryValue(): Promise<BusinessOperationResult<InventoryValuation>>
  processInventoryMovement(movement: InventoryMovementRequest): Promise<BusinessOperationResult<MovementResult>>
  generateInventoryReports(type: InventoryReportType): Promise<BusinessOperationResult<InventoryReport>>
  optimizeStockLevels(): Promise<BusinessOperationResult<StockOptimization>>
}

export interface _StockStatus {
  productId: string
  productName: string
  productNameJapanese: string
  currentLevel: number
  reorderPoint: number
  maximumLevel: number
  minimumLevel: number
  status: 'adequate' | 'low' | 'critical' | 'out_of_stock' | 'overstocked'
  statusJapanese: string
  statusColor: string               // UI color indicator
  daysRemaining?: number
  lastMovementDate?: Date
  turnoverRate: number
  valueAtCost: number
  valueAtRetail: number
  culturalAlert?: string           // Japanese alert message
  actionRequired: boolean
  suggestedOrderQuantity?: number
}

export interface _ServiceUsage {
  serviceId: string
  productId: string
  quantityUsed: number
  staffId: string
  appointmentId: string
  timestamp: Date
  notes?: string
  costPerUnit: number
  totalCost: number
}

export interface _RestockAlert {
  productId: string
  productName: string
  productNameJapanese: string
  severity: 'info' | 'warning' | 'critical'
  currentStock: number
  reorderPoint: number
  daysUntilStockout: number
  recommendedOrderQuantity: number
  estimatedCost: number
  estimatedCostDisplay: string
  supplier?: string
  leadTimeDays?: number
  culturalMessage: string          // Japanese alert message
  actionRequired: boolean
}

/**
 * Staff Management Business Logic
 */
export interface _StaffBusinessLogic {
  calculateCapacity(staffId: string, date: Date): Promise<BusinessOperationResult<StaffCapacity>>
  manageSchedule(staffId: string, schedule: ScheduleData): Promise<BusinessOperationResult<ScheduleResult>>
  trackPerformance(staffId: string, period: DateRange): Promise<BusinessOperationResult<PerformanceMetrics>>
  handleBreakManagement(breakData: BreakSchedule): Promise<BusinessOperationResult<BreakResult>>
  calculateCommissions(staffId: string, period: DateRange): Promise<BusinessOperationResult<CommissionSummary>>
  generateStaffReports(type: StaffReportType): Promise<BusinessOperationResult<StaffReport>>
  optimizeScheduling(constraints: SchedulingConstraints): Promise<BusinessOperationResult<OptimizedSchedule>>
}

export interface _StaffCapacity {
  staffId: string
  staffName: string
  date: Date
  dateDisplay: string               // "2024年1月15日"
  workingHours: {
    start: string                   // "09:00"
    end: string                     // "18:00"
    totalHours: number
    totalMinutes: number
  }
  scheduledBreaks: BreakSlot[]
  availableSlots: TimeSlot[]
  bookedSlots: TimeSlot[]
  utilizationRate: number           // 0-100%
  remainingCapacity: number         // Minutes available
  overbookedMinutes: number
  isOverbooked: boolean
  culturalWorkloadStatus: string    // Japanese status message
  recommendedMaxBookings: number
  currentBookingCount: number
  revenueGenerated: number
  revenueGeneratedDisplay: string
}

export interface BreakSlot {
  startTime: Date
  endTime: Date
  duration: number
  type: 'lunch' | 'rest' | 'meeting' | 'personal'
  typeJapanese: string
  isPaid: boolean
  isFlexible: boolean
  notes?: string
}

export interface _PerformanceMetrics {
  staffId: string
  period: DateRange
  appointments: {
    total: number
    completed: number
    cancelled: number
    noShows: number
    completionRate: number
  }
  revenue: {
    total: number
    totalDisplay: string            // "¥150,000 (税込)"
    average: number
    averageDisplay: string
    growth: number
    growthDisplay: string           // "+15.2%"
  }
  clients: {
    served: number
    new: number
    returning: number
    retentionRate: number
  }
  efficiency: {
    averageServiceTime: number
    onTimePercentage: number
    utilizationRate: number
    productivityScore: number
  }
  quality: {
    clientSatisfaction: number      // 1-5 average
    complaints: number
    compliments: number
    rebookingRate: number
  }
  culturalCompliance: {
    score: number                   // 0-100
    violations: string[]
    improvements: string[]
  }
}

// ============================================================================
// SUPPORTING DATA TYPES
// ============================================================================

export interface DateRange {
  startDate: Date
  endDate: Date
  startDateDisplay: string          // "2024年1月1日"
  endDateDisplay: string            // "2024年1月31日"
  rangeDisplay: string              // "2024年1月1日 - 1月31日"
  durationDays: number
  includeWeekends: boolean
  includeHolidays: boolean
}

export interface JapaneseCulturalPreferences {
  honorificUsage: boolean           // Use 様 suffix
  formalGreeting: boolean           // Use formal keigo
  giftWrapping: boolean             // Service gift wrapping
  receiptPreference: 'paper' | 'digital' | 'both'
  languagePreference: 'japanese' | 'english' | 'both'
  communicationStyle: 'formal' | 'casual' | 'business'
  privacyLevel: 'high' | 'normal' | 'relaxed'
  loyaltyProgram: boolean
  birthdayNotifications: boolean
  seasonalOffers: boolean
}

export interface JapanesePricingFormat {
  currency: '¥'
  taxDisplay: 'inclusive' | 'exclusive' | 'both'
  thousandSeparator: ','
  decimalPlaces: 0
  taxLabel: '税込' | '税抜' | '消費税'
  totalLabel: '合計' | 'お会計'
  changeLabel: 'お釣り'
  thankYouMessage: 'ありがとうございました'
}

export interface _JapaneseReceiptFormatting {
  headerStyle: 'formal' | 'casual' | 'modern'
  dateFormat: 'YYYY年MM月DD日'
  timeFormat: 'HH:MM'
  currencyFormat: '¥#,##0'
  taxDisplayMethod: 'separate' | 'inline'
  footerMessage: string
  qrCodePosition: 'top' | 'bottom' | 'none'
  logoPosition: 'top' | 'bottom' | 'watermark'
}

export interface _ValidationResult {
  isValid: boolean
  errors: ValidationError[]
  warnings: ValidationWarning[]
  culturalComplianceScore: number   // 0-100
  suggestedImprovements: string[]
}

export interface _ValidationError {
  field: string
  message: string
  messageJapanese: string
  severity: 'error' | 'warning'
  code: string
  culturalContext?: string
}

export interface _ValidationWarning {
  field: string
  message: string
  messageJapanese: string
  suggestion: string
  culturalImplication?: string
}

export interface _CulturalComplianceSummary {
  overallScore: number              // 0-100
  terminologyScore: number          // お客様 usage
  formatScore: number               // Currency, date formats
  politenessScore: number           // Keigo usage
  violationCount: number
  violations: CulturalViolation[]
  improvements: CulturalImprovement[]
}

export interface _CulturalViolation {
  type: 'terminology' | 'format' | 'politeness' | 'cultural'
  severity: 'minor' | 'major' | 'critical'
  description: string
  descriptionJapanese: string
  location: string                  // Where in the system
  correctForm: string
  impact: string
}

export interface _CulturalImprovement {
  area: string
  currentScore: number
  targetScore: number
  actionItems: string[]
  priority: 'low' | 'medium' | 'high'
  estimatedImpact: number
}

// Additional supporting types
export interface _PaymentBreakdown {
  method: string
  methodDisplay: string             // Japanese payment method
  amount: number
  amountDisplay: string
  percentage: number
}

export interface TaxBreakdown {
  taxType: string                   // "消費税"
  rate: number                      // 10%
  taxableAmount: number
  taxAmount: number
  taxAmountDisplay: string
}

export interface _TaxCalculation {
  subtotal: number
  taxRate: number                   // 0.10 for 10%
  taxAmount: number
  total: number
  breakdown: TaxBreakdown[]
  culturalFormatting: JapanesePricingFormat
}

export interface _StaffSchedule {
  staffId: string
  date: Date
  shifts: ShiftSlot[]
  breaks: BreakSlot[]
  appointments: BusinessAppointment[]
  availability: TimeSlot[]
  totalHours: number
  utilizationRate: number
}

export interface _ShiftSlot {
  startTime: Date
  endTime: Date
  type: 'regular' | 'overtime' | 'holiday'
  hourlyRate?: number
  notes?: string
}

export interface _ReminderSettings {
  enabled: boolean
  methods: ('email' | 'sms' | 'phone')[]
  timing: number[]                  // Hours before appointment
  customMessage?: string
  culturalTone: 'formal' | 'casual'
}

export interface _JapaneseHoliday {
  date: Date
  name: string
  nameJapanese: string
  type: 'national' | 'regional' | 'cultural'
  impact: 'closed' | 'reduced_hours' | 'normal'
}

export interface _CulturalEvent {
  date: Date
  name: string
  nameJapanese: string
  description: string
  businessImpact: string
  recommendations: string[]
}

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type BusinessEntity =
  | BusinessSalon
  | BusinessStaff
  | BusinessClient
  | BusinessAppointment
  | BusinessService
  | BusinessServiceCategory
  | BusinessProduct
  | BusinessTransaction

export type _BusinessLogicService = 
  | ClientBusinessLogic
  | AppointmentBusinessLogic
  | POSBusinessLogic
  | ServiceBusinessLogic
  | InventoryBusinessLogic
  | StaffBusinessLogic

/**
 * Business operation results
 */
export type BusinessOperationResult<T> = {
  success: boolean
  data?: T
  error?: BusinessError
  warnings?: string[]
  metadata?: {
    executionTime: number
    cacheUsed: boolean
    culturalCompliant: boolean
  }
}