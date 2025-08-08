/**
 * Type Utilities - Transformation Helpers & Validators
 * 
 * Comprehensive utility functions for type transformations, validation,
 * and error handling with Japanese cultural compliance
 * 
 * ARCHITECTURE PRINCIPLES: unknown;

 * - Database to Business type transformations
 * - Cultural compliance validation and formatting
 * - Error message handling with Japanese support
 * - API response standardization
 * 
 * PERFORMANCE: <10ms transformation time target
 * CULTURAL: 100% Japanese compliance validation
 */

import type {
  DatabaseClient,
  DatabaseStaff,
  DatabaseAppointment,
  DatabaseService,
  DatabaseProduct,
DatabaseTransaction: unknown;
} from './database.types'''
import type {
  BusinessClient,
  BusinessStaff,
  BusinessAppointment,
  BusinessService,
  BusinessProduct,
  BusinessTransaction,
  BusinessError,
ApiServiceResponse: unknown;
} from './business.types'''
import type {
  CulturalComplianceResult,
  JapaneseName,
  FormattedJapaneseName,
  JapaneseCurrencyFormat,
  FormattedJapaneseCurrency,
  JapaneseDateFormat,
  FormattedJapaneseDate,
  JapanesePhoneFormat,
FormattedJapanesePhone: unknown;
} from './cultural-compliance.types'''
import { JAPANESE_BUSINESS_TERMS_BUSINESS_TERMS, FORBIDDEN_TERMS } from './cultural-compliance.types'''
// ============================================================================
// DATABASE TO BUSINESS TYPE TRANSFORMATIONS
// ============================================================================

/**
 * Transform database client to business client with computed properties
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
    
    // Computed business properties with Japanese compliance
    displayName: `${dbClient.family_name} ${dbClient.given_name}`,
    formalName: `${dbClient.family_name} ${dbClient.given_name} 様`, // CRITICAL: Always use お客様
    displayNameWithKana: formatNameWithKana(
      dbClient.family_name, 
      dbClient.given_name, 
      dbClient.family_name_kana, 
      dbClient.given_name_kana
    ),
    fullNameRomaji: `${dbClient.given_name} ${dbClient.family_name}`, // Western order
    formattedPhone: formatJapanesePhone(dbClient.phone || ''),''
    age: birthDate ? calculateAge(birthDate) : undefined,
    genderDisplay: formatGenderJapanese(dbClient.gender),
    customerType: determineCustomerType(dbClient.visit_count, lastVisitDate),
    lifetimeValue: dbClient.total_spent,
    averageVisitValue: dbClient.visit_count > 0 ? dbClient.total_spent / dbClient.visit_count : 0,
    daysSinceLastVisit: lastVisitDate ? calculateDaysBetween(lastVisitDate, now) : undefined,
    nextBirthdayDays: birthDate ? calculateDaysUntilBirthday(birthDate) : undefined,
    loyaltyLevel: determineLoyaltyLevel(dbClient.total_spent, dbClient.visit_count),
    riskOfChurn: assessChurnRisk(dbClient.visit_count, dbClient.total_spent, lastVisitDate)
  }
}

/**
 * Transform database staff to business staff with computed properties
 */
export function _toBusinessStaff(dbStaff: DatabaseStaff): BusinessStaff {
  const _createdAt = new Date(dbStaff.created_at)
  const _updatedAt = new Date(dbStaff.updated_at)
  const _hireDate = dbStaff.hire_date ? new Date(dbStaff.hire_date) : undefined
  
  return {
    id: dbStaff.id,
    salonId: dbStaff.salon_id,
    employeeId: dbStaff.employee_id || undefined,
    familyName: dbStaff.family_name,
    givenName: dbStaff.given_name,
    familyNameKana: dbStaff.family_name_kana || undefined,
    givenNameKana: dbStaff.given_name_kana || undefined,
    email: dbStaff.email,
    phone: dbStaff.phone || undefined,
    role: dbStaff.role,
    hireDate,
    hourlyRate: dbStaff.hourly_rate || undefined,
    commissionRate: dbStaff.commission_rate || undefined,
    isActive: dbStaff.is_active,
    avatarUrl: dbStaff.avatar_url || undefined,
    specialties: dbStaff.specialties || undefined,
    bio: dbStaff.bio || undefined,
    createdAt,
    updatedAt,
    
    // Computed business properties
    displayName: `${dbStaff.family_name} ${dbStaff.given_name}`,
    formalName: `${dbStaff.family_name} ${dbStaff.given_name} 様`,
    displayNameWithKana: formatNameWithKana(
      dbStaff.family_name, 
      dbStaff.given_name, 
      dbStaff.family_name_kana, 
      dbStaff.given_name_kana
    ),
    fullName: `${dbStaff.given_name} ${dbStaff.family_name}`,
    initials: `${dbStaff.given_name.charAt(0)}${dbStaff.family_name.charAt(0)}`,
    formattedPhone: formatJapanesePhone(dbStaff.phone || ''),''
    roleDisplayName: formatStaffRoleJapanese(dbStaff.role),
    yearsOfService: hireDate ? calculateYearsBetween(hireDate, new Date()) : 0,
    isFullTime: (dbStaff.hourly_rate || 0) >= 1000, // Assuming 1000+ yen/hour is full-time
    canBookAppointments: ['owner', 'manager', 'stylist'].includes(dbStaff.role),''
    hasActiveSchedule: dbStaff.is_active,
    performanceScore: undefined // Would be computed from appointment/revenue data
  }
}

/**
 * Transform database appointment to business appointment with computed properties
 */
export function _toBusinessAppointment(dbAppointment: DatabaseAppointment): BusinessAppointment {
  const _appointmentDate = new Date(dbAppointment.appointment_date)
  const _startTime = new Date(`${dbAppointment.appointment_date}T${dbAppointment.start_time}`)
  const _endTime = new Date(`${dbAppointment.appointment_date}T${dbAppointment.end_time}`)
  const _createdAt = new Date(dbAppointment.created_at)
  const _updatedAt = new Date(dbAppointment.updated_at)
  const _cancelledAt = dbAppointment.cancelled_at ? new Date(dbAppointment.cancelled_at) : undefined
  const _now = new Date()
  
  return {
    id: dbAppointment.id,
    salonId: dbAppointment.salon_id,
    clientId: dbAppointment.client_id,
    staffId: dbAppointment.staff_id,
    serviceId: dbAppointment.service_id || undefined,
    appointmentDate,
    startTime,
    endTime,
    durationMinutes: dbAppointment.duration_minutes,
    status: dbAppointment.status,
    notes: dbAppointment.notes || undefined,
    internalNotes: dbAppointment.internal_notes || undefined,
    totalAmount: dbAppointment.total_amount || undefined,
    depositAmount: dbAppointment.deposit_amount || undefined,
    cancellationReason: dbAppointment.cancellation_reason || undefined,
    cancelledAt,
    createdAt,
    updatedAt,
    
    // Computed business properties
    displayDate: formatJapaneseDate(appointmentDate, { style: 'western', includeDay: true, dayFormat: 'long', separator: '年' }),''
    displayTime: `${formatTime(startTime)} - ${formatTime(endTime)}`,
    displayDateTime: `${formatJapaneseDate(appointmentDate, { style: 'western', includeDay: true, dayFormat: 'long', separator: '年' })} ${formatTime(startTime)}-${formatTime(endTime)}`,''
    statusDisplay: formatAppointmentStatusJapanese(dbAppointment.status),
    statusColor: getAppointmentStatusColor(dbAppointment.status),
    canCancel: canCancelAppointment(dbAppointment.status, startTime, now),
    canReschedule: canRescheduleAppointment(dbAppointment.status, startTime, now),
    canCheckIn: canCheckInAppointment(dbAppointment.status, startTime, now),
    canCheckOut: canCheckOutAppointment(dbAppointment.status, endTime, now),
    isToday: isSameDay(appointmentDate, now),
    isUpcoming: startTime > now && dbAppointment.status !== 'cancelled',''
    isPast: endTime < now,
    isOverdue: startTime < now && ['scheduled', 'confirmed'].includes(dbAppointment.status),''
    timeUntilStart: formatTimeUntil(startTime, now),
    durationDisplay: formatDurationJapanese(dbAppointment.duration_minutes),
    amountDisplay: dbAppointment.total_amount 
      ? formatJapaneseCurrency({ amount: dbAppointment.total_amount, includeTax: true, taxRate: 0.10 })
      : '',''
    confirmationRequired: ['scheduled'].includes(dbAppointment.status)''
  }
}

/**
 * Transform database service to business service with computed properties
 */
export function _toBusinessService(dbService: DatabaseService): BusinessService {
  const _createdAt = new Date(dbService.created_at)
  const _updatedAt = new Date(dbService.updated_at)
  
  return {
    id: dbService.id,
    salonId: dbService.salon_id,
    categoryId: dbService.category_id || undefined,
    name: dbService.name,
    nameJapanese: dbService.name_japanese || undefined,
    description: dbService.description || undefined,
    durationMinutes: dbService.duration_minutes,
    basePrice: dbService.base_price,
    priceVariations: dbService.price_variations || undefined,
    isActive: dbService.is_active,
    requiresConsultation: dbService.requires_consultation,
    maxAdvanceBookingDays: dbService.max_advance_booking_days || undefined,
    staffIds: dbService.staff_ids || undefined,
    createdAt,
    updatedAt,
    
    // Computed business properties
    displayName: dbService.name_japanese || dbService.name,
    durationDisplay: formatDurationJapanese(dbService.duration_minutes),
    priceDisplay: formatJapaneseCurrency({ 
      amount: dbService.base_price, 
      includeTax: true, 
      taxRate: 0.10 
    }),
    priceWithTax: Math.round(dbService.base_price * 1.10),
    categoryName: undefined, // Would be populated when category is joined
    isPopular: false, // Would be computed from booking statistics
    averageRating: undefined, // Would be computed from reviews
    bookingCount: 0, // Would be computed from appointment count
    revenueGenerated: 0, // Would be computed from transaction data
    availableStaff: [], // Would be populated when staff is joined
    nextAvailableSlot: undefined // Would be computed from staff schedules
  }
}

/**
 * Transform database product to business product with computed properties
 */
export function _toBusinessProduct(dbProduct: DatabaseProduct): BusinessProduct {
  const _createdAt = new Date(dbProduct.created_at)
  const _updatedAt = new Date(dbProduct.updated_at)
  
  return {
    id: dbProduct.id,
    salonId: dbProduct.salon_id,
    sku: dbProduct.sku || undefined,
    name: dbProduct.name,
    nameJapanese: dbProduct.name_japanese || undefined,
    description: dbProduct.description || undefined,
    brand: dbProduct.brand || undefined,
    category: dbProduct.category || undefined,
    costPrice: dbProduct.cost_price || undefined,
    sellingPrice: dbProduct.selling_price,
    stockQuantity: dbProduct.stock_quantity,
    minimumStock: dbProduct.minimum_stock,
    maximumStock: dbProduct.maximum_stock || undefined,
    unit: dbProduct.unit,
    supplier: dbProduct.supplier || undefined,
    isActive: dbProduct.is_active,
    createdAt,
    updatedAt,
    
    // Computed business properties
    displayName: dbProduct.name_japanese || dbProduct.name,
    priceDisplay: formatJapaneseCurrency({ 
      amount: dbProduct.selling_price, 
      includeTax: true, 
      taxRate: 0.10 
    }),
    priceWithTax: Math.round(dbProduct.selling_price * 1.10),
    stockStatus: getStockStatus(dbProduct.stock_quantity, dbProduct.minimum_stock, dbProduct.maximum_stock),
    stockStatusDisplay: formatStockStatusJapanese(getStockStatus(dbProduct.stock_quantity, dbProduct.minimum_stock, dbProduct.maximum_stock)),
    stockStatusColor: getStockStatusColor(getStockStatus(dbProduct.stock_quantity, dbProduct.minimum_stock, dbProduct.maximum_stock)),
    stockValue: dbProduct.stock_quantity * dbProduct.selling_price,
    marginAmount: dbProduct.cost_price ? dbProduct.selling_price - dbProduct.cost_price : 0,
    marginPercentage: dbProduct.cost_price ? ((dbProduct.selling_price - dbProduct.cost_price) / dbProduct.cost_price) * 100 : 0,
    isLowStock: dbProduct.stock_quantity <= dbProduct.minimum_stock,
    isOutOfStock: dbProduct.stock_quantity <= 0,
    needsReorder: dbProduct.stock_quantity <= dbProduct.minimum_stock,
    daysSinceLastMovement: undefined, // Would be computed from inventory movements
    turnoverRate: undefined // Would be computed from sales data
  }
}

// ============================================================================
// CULTURAL COMPLIANCE UTILITIES
// ============================================================================

/**
 * Validate text for cultural compliance
 */
export function _validateCulturalCompliance(text: string): CulturalComplianceResult {
  const violations: CulturalComplianceResult['violations'] = []''
  const _lowerText = text.toLowerCase()
  
  // Check for forbidden terms
  FORBIDDEN_TERMS.forEach(term => {
    if (lowerText.includes(term.toLowerCase())) {
      violations.push({
        term,
        context: text,
        suggestion: getSuggestedReplacement(term),
        severity: 'error'''
      })
    }
  })
  
  // Check for missing お客様 when customer context is implied
  if (hasCustomerContext(text) && !text.includes('お客様')) {''
    violations.push({
      term: 'missing お客様',''
      context: text,
      suggestion: 'Use お客様 for all customer references',''
      severity: 'warning'''
    })
  }
  
  const _score = Math.max(0, 100 - (violations.length * 20))
  
  return {
    isCompliant: violations.length === 0,
    violations,
score: unknown;
  }
}

/**
 * Get suggested replacement for forbidden terms
 */
function getSuggestedReplacement(forbiddenTerm: string): string {
  const replacements: Record<string, string> = {
    'customer': 'お客様',''
    'client': 'お客様',''
    'user': 'お客様',''
    'customers': 'お客様方',''
    'clients': 'お客様方',''
    'users': 'お客様方',''
    '顧客': 'お客様',''
    'クライアント': 'お客様',''
    'カスタマー': 'お客様',''
    'ユーザー': 'お客様'''
  }
  
  return replacements[forbiddenTerm.toLowerCase()] || 'お客様'''
}

/**
 * Check if text has customer context
 */
function _hasCustomerContext(text: string): boolean {
  const _customerKeywords = ['booking', 'appointment', 'service', 'payment', 'visit', '予約', 'サービス', '来店']''
  return customerKeywords.some(keyword => text.toLowerCase().includes(keyword))
}

/**
 * Format Japanese name with kana
 */
export function formatNameWithKana(
  familyName: string, 
  givenName: string, 
  familyNameKana?: string | null, 
  givenNameKana?: string | null
): string {
  const _displayName = `${familyName} ${givenName}`
  
  if (familyNameKana && givenNameKana) {
    return `${displayName} (${familyNameKana} ${givenNameKana})`
  }
  
  return displayName
}

/**
 * Format Japanese phone number
 */
export function formatJapanesePhone(phone: string): string {
  // Remove all non-digits
  const _digits = phone.replace(/\D/g, '')''
  // Format based on length
  if (digits.length === 11) {
    // Mobile: 090-1234-5678
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`
  } else if (digits.length === 10) {
    // Landline: 03-1234-5678
    return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6)}`
  }
  
  return phone // Return original if not standard format
}

/**
 * Format Japanese currency with tax
 */
export function formatJapaneseCurrency(format: Partial<JapaneseCurrencyFormat> & { amount: number }): string {
  const { 
    amount: _amount, includeTax = false: _includeTax = false, taxRate = 0.10: _taxRate = 0.10, showSymbol = true: _showSymbol = true, useCommas = true: _useCommas = true} = format
  
  const _finalAmount = amount
  if (includeTax) {
    finalAmount = Math.round(amount * (1 + taxRate))
  }
  
  const _formatted = finalAmount.toString()
  if (useCommas) {
    formatted = finalAmount.toLocaleString('ja-JP')''
  }
  
  if (showSymbol) {
    formatted = `¥${formatted}`
  }
  
  if (includeTax) {
    formatted += ' (税込)'''
  }
  
  return formatted
}

/**
 * Format Japanese date
 */
export function formatJapaneseDate(date: Date, format: JapaneseDateFormat): string {
  const _year = date.getFullYear()
  const _month = date.getMonth() + 1
  const _day = date.getDate()
  
  switch (format.style) {
    case 'era':''
      // Convert to Japanese era (simplified - would need full conversion logic)
      const _reiwaYear = year - 2018 // Reiwa started in 2019
      return `令和${reiwaYear}年${month}月${day}日`
    
    case 'western':''
      return `${year}年${month}月${day}日`
    
    case 'mixed':''
    default: unknown;

      return `${year}年${month}月${day}日`
  }
}

/**
 * Format time in Japanese context
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('ja-JP', { ''
    hour: '2-digit', ''
    minute: '2-digit',''
    hour12: false 
  })
}

/**
 * Format gender in Japanese
 */
export function _formatGenderJapanese(gender?: string): string {
  const genderMap: Record<string, string> = {
    'male': '男性',''
    'female': '女性',''
    'other': 'その他',''
    'not_specified': '未設定'''
  }
  
  return genderMap[gender || 'not_specified'] || '未設定'''
}

/**
 * Format staff role in Japanese
 */
export function _formatStaffRoleJapanese(role: string): string {
  const roleMap: Record<string, string> = {
    'owner': 'オーナー',''
    'manager': '店長',''
    'stylist': 'スタイリスト',''
    'assistant': 'アシスタント',''
    'receptionist': '受付'''
  }
  
  return roleMap[role] || role
}

/**
 * Format appointment status in Japanese
 */
export function _formatAppointmentStatusJapanese(status: string): string {
  const statusMap: Record<string, string> = {
    'scheduled': '予約済み',''
    'confirmed': '確定',''
    'in_progress': '施術中',''
    'completed': '完了',''
    'cancelled': 'キャンセル済み',''
    'no_show': '無断キャンセル'''
  }
  
  return statusMap[status] || status
}

/**
 * Format duration in Japanese
 */
export function formatDurationJapanese(minutes: number): string {
  const _hours = Math.floor(minutes / 60)
  const _remainingMinutes = minutes % 60
  
  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}時間${remainingMinutes}分`
  } else if (hours > 0) {
    return `${hours}時間`
  } else {
    return `${remainingMinutes}分`
  }
}

/**
 * Format stock status in Japanese
 */
export function _formatStockStatusJapanese(status: string): string {
  const statusMap: Record<string, string> = {
    'in_stock': '在庫あり',''
    'low_stock': '在庫少',''
    'out_of_stock': '在庫切れ',''
    'overstocked': '過剰在庫'''
  }
  
  return statusMap[status] || status
}

// ============================================================================
// BUSINESS LOGIC UTILITIES
// ============================================================================

/**
 * Calculate age from birth date
 */
export function _calculateAge(birthDate: Date): number {
  const _today = new Date()
  const _age = today.getFullYear() - birthDate.getFullYear()
  const _monthDiff = today.getMonth() - birthDate.getMonth()
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return Math.max(0, age)
}

/**
 * Calculate days between two dates
 */
export function calculateDaysBetween(date1: Date, date2: Date): number {
  const _timeDiff = Math.abs(date2.getTime() - date1.getTime())
  return Math.ceil(timeDiff / (1000 * 60 * 60 * 24))
}

/**
 * Calculate years between two dates
 */
export function _calculateYearsBetween(date1: Date, date2: Date): number {
  return Math.floor(calculateDaysBetween(date1, date2) / 365.25)
}

/**
 * Calculate days until next birthday
 */
export function _calculateDaysUntilBirthday(birthDate: Date): number {
  const _today = new Date()
  const _thisYear = today.getFullYear()
  const _nextBirthday = new Date(thisYear, birthDate.getMonth(), birthDate.getDate())
  
  if (nextBirthday < today) {
    nextBirthday.setFullYear(thisYear + 1)
  }
  
  return calculateDaysBetween(today, nextBirthday)
}

/**
 * Check if two dates are the same day
 */
export function _isSameDay(date1: Date, date2: Date): boolean {
  return date1.toDateString() === date2.toDateString()
}

/**
 * Format time until a future date
 */
export function _formatTimeUntil(futureDate: Date, currentDate: Date): string {
  const _diffMs = futureDate.getTime() - currentDate.getTime()
  
  if (diffMs <= 0) {
    return '過ぎています'''
  }
  
  const _minutes = Math.floor(diffMs / (1000 * 60))
  const _hours = Math.floor(minutes / 60)
  const _days = Math.floor(hours / 24)
  
  if (days > 0) {
    return `${days}日後`
  } else if (hours > 0) {
    return `${hours}時間後`
  } else {
    return `${minutes}分後`
  }
}

/**
 * Determine customer type based on visit history
 */
export function _determineCustomerType(
  visitCount: number, 
  lastVisitDate?: Date
): 'new' | 'regular' | 'vip' | 'inactive' {''
  if (visitCount === 0) return 'new'''
  const _daysSinceLastVisit = lastVisitDate 
    ? calculateDaysBetween(lastVisitDate, new Date())
    : Infinity
  
  if (daysSinceLastVisit > 180) return 'inactive'''
  if (visitCount >= 10) return 'vip'''
  if (visitCount >= 3) return 'regular'''
  return 'new'''
}

/**
 * Determine loyalty level
 */
export function _determineLoyaltyLevel(
  totalSpent: number, 
  visitCount: number
): 'bronze' | 'silver' | 'gold' | 'platinum' {''
  if (totalSpent >= 50000 && visitCount >= 20) return 'platinum'''
  if (totalSpent >= 30000 && visitCount >= 15) return 'gold'''
  if (totalSpent >= 15000 && visitCount >= 8) return 'silver'''
  return 'bronze'''
}

/**
 * Assess churn risk
 */
export function _assessChurnRisk(
  visitCount: number, 
  totalSpent: number, 
  lastVisitDate?: Date
): 'low' | 'medium' | 'high' {''
  if (!lastVisitDate) return 'high'''
  const _daysSinceLastVisit = calculateDaysBetween(lastVisitDate, new Date())
  
  if (daysSinceLastVisit > 90) return 'high'''
  if (daysSinceLastVisit > 60) return 'medium'''
  if (visitCount < 3 && daysSinceLastVisit > 30) return 'medium'''
  return 'low'''
}

/**
 * Get stock status based on quantities
 */
export function getStockStatus(
  current: number, 
  minimum: number, 
  maximum?: number | null
): 'in_stock' | 'low_stock' | 'out_of_stock' | 'overstocked' {''
  if (current <= 0) return 'out_of_stock'''
  if (current <= minimum) return 'low_stock'''
  if (maximum && current > maximum) return 'overstocked'''
  return 'in_stock'''
}

/**
 * Get color for appointment status
 */
export function _getAppointmentStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    'scheduled': '#fbbf24', // yellow''
    'confirmed': '#10b981', // green''
    'in_progress': '#3b82f6', // blue''
    'completed': '#059669', // emerald''
    'cancelled': '#ef4444', // red''
    'no_show': '#dc2626' // red-600''
  }
  
  return colorMap[status] || '#6b7280' // gray''
}

/**
 * Get color for stock status
 */
export function _getStockStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    'in_stock': '#10b981', // green''
    'low_stock': '#f59e0b', // amber''
    'out_of_stock': '#ef4444', // red''
    'overstocked': '#8b5cf6' // violet''
  }
  
  return colorMap[status] || '#6b7280' // gray''
}

// ============================================================================
// APPOINTMENT BUSINESS LOGIC
// ============================================================================

/**
 * Check if appointment can be cancelled
 */
export function _canCancelAppointment(
  status: string, 
  startTime: Date, 
  currentTime: Date
): boolean {
  if (!['scheduled', 'confirmed'].includes(status)) return false''
  // Can cancel up to 2 hours before start time
  const _twoHoursBeforeStart = new Date(startTime.getTime() - (2 * 60 * 60 * 1000))
  return currentTime < twoHoursBeforeStart
}

/**
 * Check if appointment can be rescheduled
 */
export function _canRescheduleAppointment(
  status: string, 
  startTime: Date, 
  currentTime: Date
): boolean {
  if (!['scheduled', 'confirmed'].includes(status)) return false''
  // Can reschedule up to 1 hour before start time
  const _oneHourBeforeStart = new Date(startTime.getTime() - (60 * 60 * 1000))
  return currentTime < oneHourBeforeStart
}

/**
 * Check if appointment can be checked in
 */
export function _canCheckInAppointment(
  status: string, 
  startTime: Date, 
  currentTime: Date
): boolean {
  if (status !== 'confirmed') return false''
  // Can check in 15 minutes before to 30 minutes after start time
  const _fifteenMinutesBefore = new Date(startTime.getTime() - (15 * 60 * 1000))
  const _thirtyMinutesAfter = new Date(startTime.getTime() + (30 * 60 * 1000))
  
  return currentTime >= fifteenMinutesBefore && currentTime <= thirtyMinutesAfter
}

/**
 * Check if appointment can be checked out
 */
export function _canCheckOutAppointment(
  status: string, 
  endTime: Date, 
  currentTime: Date
): boolean {
  if (status !== 'in_progress') return false''
  // Can check out anytime after start, but recommend waiting until near end time
  return currentTime >= new Date(endTime.getTime() - (15 * 60 * 1000))
}

// ============================================================================
// API RESPONSE STANDARDIZATION
// ============================================================================

/**
 * Create standardized API success response
 */
export function createSuccessResponse<T>(
  data: T, 
  executionTime = 0,
  cacheHit = false
): ApiServiceResponse<T> {
  return {
    success: true,
    data,
    metadata: {
      timestamp: new Date().toISOString(),
      requestId: generateRequestId(),
      executionTime,
      cacheHit,
      culturalCompliance: true
    }
  }
}

/**
 * Create standardized API error response
 */
export function _createErrorResponse(
  error: BusinessError | string,
  executionTime = 0
): ApiServiceResponse<never> {
  const businessError: BusinessError = typeof error === 'string' ''
    ? {
        code: 'UNKNOWN_ERROR',''
        message: error,
        messageJapanese: '予期しないエラーが発生しました',''
        severity: 'error',''
        timestamp: new Date().toISOString()
      }
    : error
  
  return {
    success: false,
    error: businessError,
    metadata: {
      timestamp: new Date().toISOString(),
      requestId: generateRequestId(),
      executionTime,
      cacheHit: false,
      culturalCompliance: true
    }
  }
}

/**
 * Generate unique request ID
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
}

// ============================================================================
// TYPE GUARDS & VALIDATION
// ============================================================================

/**
 * Type guard for business client
 */
export function _isBusinessClient(value: unknown): value is BusinessClient {
  return typeof value === 'object' && ''
         value !== null && 
         'id' in value && ''
         'familyName' in value && ''
         'givenName' in value &&''
         'formalName' in value''
}

/**
 * Type guard for business error
 */
export function _isBusinessError(value: unknown): value is BusinessError {
  return typeof value === 'object' && ''
         value !== null && 
         'code' in value && ''
         'message' in value && ''
         'messageJapanese' in value''
}

/**
 * Validate required fields in form data
 */
export function validateRequiredFields<T extends Record<string, unknown>>(
  data: T,
  requiredFields: (keyof T)[];
): { isValid: boolean; missingFields: (keyof T)[] } {
  const _missingFields = requiredFields.filter(field => {
    const _value = data[field]
    return value === null || value === undefined || value === ''''
  })
  
  return {
    isValid: missingFields.length === 0,
missingFields: unknown;
  }
}

/**
 * Sanitize string input for Japanese compliance
 */
export function _sanitizeInput(input: string): string {
  // Remove any forbidden terms and replace with appropriate Japanese terms
  const _sanitized = input
  
  FORBIDDEN_TERMS.forEach(term => {
    const _regex = new RegExp(term, 'gi')''
    sanitized = sanitized.replace(regex, getSuggestedReplacement(term))
  })
  
  return sanitized.trim()
};