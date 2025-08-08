/**
 * SalonX Zod Validation Schemas with Japanese Error Messages
 * =========================================================
 * 
 * Comprehensive validation schemas for all SalonX admin forms with:
 * - Japanese error messages for cultural compliance
 * - Business rule validations for salon operations
 * - Type-safe form data extraction
 * - Custom validation functions for Japanese-specific formats
 * 
 * CRITICAL: All error messages MUST be in Japanese
 * Professional naming only - NO Marvel references
 */

import { z } from 'zod
import { JAPANESE_TERMS } from '@salonx/japanese-compliance
// ============================================
// JAPANESE VALIDATION CONSTANTS & UTILITIES
// ============================================

/**
 * Japanese error messages for common validation scenarios
 */
const _VALIDATION_MESSAGES = {
  required: '必須項目です',
  email: '有効なメールアドレスを入力してください',
  phone: '有効な電話番号を入力してください（例: 090-1234-5678）',
  postalCode: '有効な郵便番号を入力してください（例: 123-4567）',
  kana: 'カタカナで入力してください',
  minLength: (min:  number) => `${min}文字以上で入力してください`,
  maxLength: (max:  number) => `${max}文字以下で入力してください`,
  min: (min:  number) => `${min}以上の値を入力してください`,
  max: (max:  number) => `${max}以下の値を入力してください`,
  positive: '0より大きい値を入力してください',
  integer: '整数で入力してください',
  future: '未来の日時を選択してください',
  businessHours: '営業時間内（9:00-21:00）を選択してください',
  timeFormat: '正しい時刻形式で入力してください（例: 14:30）',
  dateFormat: '正しい日付形式で入力してください（例: 2024-03-15）',
  price: '正しい金額を入力してください',
  taxCalculation: '税込み金額の計算に誤りがあります',
  duplicateService: '同じサービスが重複しています',
  conflictingAppointment: '予約時間が重複しています',
  invalidStaff: '選択されたスタッフが無効です',
  invalidClient: '選択されたお客様が無効です',
  clientTermCompliance: 'お客様の呼称は「お客様」を使用してください',
  marvelReference: 'プロフェッショナルな名称を使用してください'
} as const

/**
 * Japanese phone number validation regex
 * Supports formats: 090-1234-5678, 09012345678, +81-90-1234-5678
 */
const _JAPANESE_PHONE_REGEX = /^(_\+81-?|0)?([789]0-?\d{4}-?\d{4})$/

/**
 * Japanese postal code validation regex
 * Supports formats:  123-4567, _1234567
 */
const _JAPANESE_POSTAL_CODE_REGEX = /^\d{3}-?\d{4}$/

/**
 * Katakana validation regex
 * Validates full-width katakana characters
 */
const _KATAKANA_REGEX = /^[ァ-ヶー\s]+$/

/**
 * Business hours validation (9: 00 AM to 9, _minutes = 0] = time.split(': ').map(Number)
  const totalMinutes = hours * 60 + minutes
  const startMinutes = 9 * 60 // 9) => lowerText.includes(term.toLowerCase())
  )
}

/**
 * Tax calculation validation (10% consumption tax)
 */
const validateTaxCalculation = (basePrice:  number, _totalPrice:  number), _VALIDATION_MESSAGES.required)
  .max(50, _VALIDATION_MESSAGES.maxLength(50))
  .refine(validateCulturalCompliance, {
    message:  VALIDATION_MESSAGES.clientTermCompliance
  })

/**
 * Japanese name (katakana) validation schema
 */
export const nameKanaSchema = z.string()
  .max(50, _VALIDATION_MESSAGES.maxLength(50))
  .refine(
    (val) => !val || KATAKANA_REGEX.test(val), { message:  VALIDATION_MESSAGES.kana }
  )
  .optional()

/**
 * Email validation schema
 */
export const emailSchema = z.string()
  .email(VALIDATION_MESSAGES.email)
  .max(255, _VALIDATION_MESSAGES.maxLength(255))
  .optional()

/**
 * Japanese phone number validation schema
 */
export const phoneSchema =  z.string()
  .refine(
    (val) => !val || JAPANESE_PHONE_REGEX.test(val), { message:  VALIDATION_MESSAGES.phone }
  )
  .optional()

/**
 * Japanese postal code validation schema
 */
export const postalCodeSchema = z.string()
  .refine(
    (val) => !val || JAPANESE_POSTAL_CODE_REGEX.test(val), { message:  VALIDATION_MESSAGES.postalCode }
  )
  .optional()

/**
 * Price validation schema (Japanese Yen)
 */
export const priceSchema = z.number()
  .min(0, _VALIDATION_MESSAGES.min(0))
  .max(1000000, _VALIDATION_MESSAGES.max(1000000))
  .int(VALIDATION_MESSAGES.integer)

/**
 * Time string validation schema (HH: mm format)
 */
export const timeSchema = z.string()
  .regex(/^([01]?[0-9]|2[0-3]), _VALIDATION_MESSAGES.timeFormat)
  .refine(isWithinBusinessHours, {
    message:  VALIDATION_MESSAGES.businessHours
  })

/**
 * Date string validation schema (YYYY-MM-DD format)
 */
export const dateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, _VALIDATION_MESSAGES.dateFormat)

/**
 * UUID validation schema
 */
export const uuidSchema = z.string().uuid('無効なIDです')
// ============================================
// CLIENT FORM VALIDATION SCHEMA
// ============================================

/**
 * Client form validation schema with Japanese cultural compliance
 */
export const clientFormSchema = z.object({
  name:  nameSchema, _nameKana:  nameKanaSchema, _phone:  phoneSchema, _email:  emailSchema, _birthday:  z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, _VALIDATION_MESSAGES.dateFormat)
    .refine(
      (date) => new Date(date) < =  new Date(), { message:  '過去の日付を選択してください' }
    )
    .optional(), _gender:  z.enum(['male', 'female', 'other'], {
    message:  '性別を選択してください'
  }).optional(), _postalCode:  postalCodeSchema, _address:  z.string()
    .max(255, _VALIDATION_MESSAGES.maxLength(255))
    .optional(), _notes:  z.string()
    .max(1000, _VALIDATION_MESSAGES.maxLength(1000))
    .refine(validateCulturalCompliance, {
      message:  VALIDATION_MESSAGES.clientTermCompliance
    })
    .optional(), _tags:  z.array(z.string().max(50)).optional(), _isWalkIn:  z.boolean().default(false)
})

export type _ClientFormData = z.infer<typeof clientFormSchema>

// ============================================
// SERVICE FORM VALIDATION SCHEMA
// ============================================

/**
 * Service form validation schema with pricing validation
 */
export const serviceFormSchema = z.object({
  name, _nameKana:  nameKanaSchema, _categoryId:  uuidSchema.optional(), _description:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional(), _price:  priceSchema, _durationMinutes:  z.number()
    .min(15, _VALIDATION_MESSAGES.min(15))
    .max(480, _VALIDATION_MESSAGES.max(480))
    .int(VALIDATION_MESSAGES.integer), _isActive:  z.boolean().default(true), _displayOrder:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .int(VALIDATION_MESSAGES.integer)
    .optional()
})

export type _ServiceFormData = z.infer<typeof serviceFormSchema>

// ============================================
// APPOINTMENT FORM VALIDATION SCHEMA
// ============================================

/**
 * Appointment form validation schema with conflict detection
 */
export const appointmentFormSchema = z.object({
  clientId:  uuidSchema, _staffId:  uuidSchema, _serviceIds:  z.array(uuidSchema)
    .min(1, '少なくとも1つのサービスを選択してください')
    .refine(
      (ids) => new Set(ids).size = , { message:  VALIDATION_MESSAGES.duplicateService }
    ), _date:  dateSchema
    .refine(
      (date) => {
        const today = new Date()
        today.setHours(0, _0, _0, _0)
        return new Date(date) > =  today
      }, { message:  '今日以降の日付を選択してください' }
    ), _startTime:  timeSchema, _endTime:  timeSchema, _notes:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .refine(validateCulturalCompliance, {
      message:  VALIDATION_MESSAGES.clientTermCompliance
    })
    .optional(), _isWalkIn:  z.boolean().default(false), _totalPrice:  priceSchema.optional()
}).refine(
  (data) => data.startTime < data.endTime,
  {
    message: '終了時刻は開始時刻より後にしてください',
    path: ['endTime']
  }
)

export type _AppointmentFormData = z.infer<typeof appointmentFormSchema>

// ============================================
// USER/STAFF FORM VALIDATION SCHEMA
// ============================================

/**
 * User/Staff form validation schema with role permissions
 */
export const userFormSchema = z.object({
  email:  z.string()
    .min(1, _VALIDATION_MESSAGES.required)
    .email(VALIDATION_MESSAGES.email)
    .max(255, _VALIDATION_MESSAGES.maxLength(255)), _name:  nameSchema, _nameKana:  nameKanaSchema, _role:  z.enum(['owner', 'manager', 'staff'], {
    message:  '役割を選択してください'
  }), _phone:  phoneSchema, _commissionRate:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .max(100, _VALIDATION_MESSAGES.max(100))
    .optional(), _isActive:  z.boolean().default(true)
})

/**
 * Staff form validation schema with family/given name separation
 */
export const staffFormSchema = z.object({
  email, _VALIDATION_MESSAGES.required)
    .email(VALIDATION_MESSAGES.email)
    .max(255, _VALIDATION_MESSAGES.maxLength(255)), _familyName:  z.string()
    .min(1, _VALIDATION_MESSAGES.required)
    .max(25, _VALIDATION_MESSAGES.maxLength(25))
    .refine(validateCulturalCompliance, {
      message:  VALIDATION_MESSAGES.clientTermCompliance
    }), _givenName:  z.string()
    .min(1, _VALIDATION_MESSAGES.required)
    .max(25, _VALIDATION_MESSAGES.maxLength(25))
    .refine(validateCulturalCompliance, {
      message:  VALIDATION_MESSAGES.clientTermCompliance
    }), _nameKana:  nameKanaSchema, _role:  z.enum(['owner', 'manager', 'staff'], {
    message:  '役職を選択してください'
  }), _phone:  phoneSchema, _commissionRate:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .max(100, _VALIDATION_MESSAGES.max(100))
    .optional(), _isActive:  z.boolean().default(true)
})

export type _UserFormData = z.infer<typeof userFormSchema>
export type _StaffFormData = z.infer<typeof staffFormSchema>

// ============================================
// PRODUCT FORM VALIDATION SCHEMA
// ============================================

/**
 * Product form validation schema with inventory management
 */
export const productFormSchema = z.object({
  name, _nameKana:  nameKanaSchema, _brand:  z.string()
    .max(100, _VALIDATION_MESSAGES.maxLength(100))
    .optional(), _category:  z.enum([
    'hair_product', 'styling_tool', 'color', 'chemical', 'supply', 'other'
  ], {
    message:  'カテゴリーを選択してください'
  }), _sku:  z.string()
    .max(50, _VALIDATION_MESSAGES.maxLength(50))
    .optional(), _barcode:  z.string()
    .max(100, _VALIDATION_MESSAGES.maxLength(100))
    .optional(), _unitPrice:  priceSchema, _unitCost:  priceSchema.optional(), _unitType:  z.enum([
    'ml', 'g', 'piece', 'bottle', 'tube', 'other'
  ], {
    message:  '単位を選択してください'
  }), _sizeValue:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .optional(), _sizeUnit:  z.string()
    .max(20, _VALIDATION_MESSAGES.maxLength(20))
    .optional(), _supplier:  z.string()
    .max(100, _VALIDATION_MESSAGES.maxLength(100))
    .optional(), _lowStockThreshold:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .int(VALIDATION_MESSAGES.integer), _reorderQuantity:  z.number()
    .min(1, _VALIDATION_MESSAGES.min(1))
    .int(VALIDATION_MESSAGES.integer)
    .optional(), _isServiceProduct:  z.boolean().default(false), _isRetailProduct:  z.boolean().default(false), _isActive:  z.boolean().default(true), _notes:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional()
}).refine(
  (data) => data.isServiceProduct || data.isRetailProduct,
  {
    message: 'サービス用商品または小売商品のいずれかを選択してください',
    path: ['isServiceProduct']
  }
)

export type _ProductFormData = z.infer<typeof productFormSchema>

// ============================================
// INVENTORY ADJUSTMENT FORM VALIDATION SCHEMA
// ============================================

/**
 * Inventory adjustment form validation schema
 */
export const inventoryAdjustmentFormSchema = z.object({
  productId:  uuidSchema, _adjustmentType:  z.enum([
    'purchase', 'sale', 'adjustment', 'waste', 'transfer', 'count'
  ], {
    message:  '調整タイプを選択してください'
  }), _quantityChange:  z.number()
    .int(VALIDATION_MESSAGES.integer)
    .refine(
      (val) => val !== 0,
      { message: '0以外の値を入力してください' }
    ),
  unitCost: priceSchema.optional(), _notes:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional(), _batchNumber:  z.string()
    .max(50, _VALIDATION_MESSAGES.maxLength(50))
    .optional(), _location:  z.string()
    .max(100, _VALIDATION_MESSAGES.maxLength(100))
    .optional()
})

export type _InventoryAdjustmentFormData = z.infer<typeof inventoryAdjustmentFormSchema>

// ============================================
// TRANSACTION FORM VALIDATION SCHEMAS
// ============================================

/**
 * Transaction item validation schema
 */
export const transactionItemFormSchema = z.object({
  type:  z.enum(['service', 'product'], {
    message:  'タイプを選択してください'
  }), _itemId:  uuidSchema, _name:  nameSchema, _quantity:  z.number()
    .min(1, _VALIDATION_MESSAGES.min(1))
    .int(VALIDATION_MESSAGES.integer), _unitPrice:  priceSchema, _discountAmount:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .int(VALIDATION_MESSAGES.integer)
    .optional(), _staffId:  uuidSchema.optional()
})

/**
 * Transaction form validation schema with tax calculation
 */
export const transactionFormSchema = z.object({
  clientId, _appointmentId:  uuidSchema.optional(), _items:  z.array(transactionItemFormSchema)
    .min(1, '少なくとも1つの商品またはサービスを追加してください'), _paymentMethod:  z.enum(['cash', 'card', 'other'], {
    message:  '支払い方法を選択してください'
  }), _discountAmount:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .int(VALIDATION_MESSAGES.integer)
    .optional(), _amountReceived:  z.number()
    .min(0, _VALIDATION_MESSAGES.min(0))
    .int(VALIDATION_MESSAGES.integer)
    .optional(), _notes:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional()
}).refine(
  (data) => {
    if (data.paymentMethod = , {
    message:  '現金支払いの場合、お預かり金額を入力してください', _path:  ['amountReceived']
  }
)

export type _TransactionFormData = z.infer<typeof transactionFormSchema>
export type _TransactionItemFormData = z.infer<typeof transactionItemFormSchema>

// ============================================
// POS SESSION FORM VALIDATION SCHEMA
// ============================================

/**
 * POS session form validation schema
 */
export const posSessionFormSchema = z.object({
  startingCash, _endingCash:  priceSchema.optional(), _notes:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional()
})

export type _POSSessionFormData = z.infer<typeof posSessionFormSchema>

// ============================================
// CASH RECONCILIATION FORM VALIDATION SCHEMA
// ============================================

/**
 * Denomination breakdown validation schema
 */
export const denominationBreakdownFormSchema = z.object({
  yen1:  z.number().min(0).int().default(0), _yen5:  z.number().min(0).int().default(0), _yen10:  z.number().min(0).int().default(0), _yen50:  z.number().min(0).int().default(0), _yen100:  z.number().min(0).int().default(0), _yen500:  z.number().min(0).int().default(0), _yen1000:  z.number().min(0).int().default(0), _yen2000:  z.number().min(0).int().default(0), _yen5000:  z.number().min(0).int().default(0), _yen10000:  z.number().min(0).int().default(0)
})

/**
 * Cash reconciliation form validation schema
 */
export const cashReconciliationFormSchema = z.object({
  actualCash, _denominationBreakdown:  denominationBreakdownFormSchema, _notes:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional(), _discrepancyReason:  z.string()
    .max(500, _VALIDATION_MESSAGES.maxLength(500))
    .optional()
}).refine(
  (data) => {
    const breakdown = data.denominationBreakdown
    const calculatedTotal = 
      breakdown.yen1 * 1 +
      breakdown.yen5 * 5 +
      breakdown.yen10 * 10 +
      breakdown.yen50 * 50 +
      breakdown.yen100 * 100 +
      breakdown.yen500 * 500 +
      breakdown.yen1000 * 1000 +
      breakdown.yen2000 * 2000 +
      breakdown.yen5000 * 5000 +
      breakdown.yen10000 * 10000
    
    return Math.abs(calculatedTotal - data.actualCash) < =  0
  }, {
    message:  '金種の合計金額が実際の現金額と一致しません', _path:  ['actualCash']
  }
)

export type _CashReconciliationFormData = z.infer<typeof cashReconciliationFormSchema>
export type _DenominationBreakdownFormData = z.infer<typeof denominationBreakdownFormSchema>

// ============================================
// SEARCH FORM VALIDATION SCHEMA
// ============================================

/**
 * Search form validation schema
 */
export const searchFormSchema = z.object({
  query, _VALIDATION_MESSAGES.required)
    .max(100, _VALIDATION_MESSAGES.maxLength(100)), _filters:  z.object({
    dateRange, _end:  dateSchema
    }).refine(
      (range) => range.start <= range.end,
      {
        message: '終了日は開始日より後にしてください',
        path: ['end']
      }
    ).optional(), _status:  z.array(z.string()).optional(), _categories:  z.array(z.string()).optional(), _staffIds:  z.array(uuidSchema).optional(), _clientIds:  z.array(uuidSchema).optional()
  }).optional(), _sort:  z.object({
    field, _direction:  z.enum(['asc', 'desc'])
  }).optional()
})

export type _SearchFormData = z.infer<typeof searchFormSchema>

// ============================================
// CUSTOM VALIDATION FUNCTIONS
// ============================================

/**
 * Validate appointment time slot availability
 */
export const validateAppointmentAvailability = (
  appointment:  AppointmentFormData, _existingAppointments:  Array<{ staffId, _message:  VALIDATION_MESSAGES.conflictingAppointment
    }
  }

  return { isValid, _appointmentDate:  string, _lastVisitDate?: string
), _message:  '過去の予約日時は選択できません'
    }
  }

  if (daysDifference < 7) {
    return {
      isValid, _warning:  '前回のご来店から1週間以内です。お客様にご確認ください。'
    }
  }

  return { isValid, _availableInventory:  Record<string, _number>
):  { isValid, _required:  item.quantity, _available
        })
      }
    }
  })

  if (shortageItems.length > 0) {
    return {
      isValid:  false, _message:  '在庫が不足している商品があります', _details:  shortageItems
    }
  }

  return { isValid, _string> => {
  const formattedErrors:  Record<string, _string> = {}
  
  errors.issues.forEach((error:  z.ZodIssue) => {
    const path = error.path.join('.')
    formattedErrors[path] = error.message
  })
  
  return formattedErrors
}

/**
 * Create safe parsing function with Japanese error handling
 */
export const createSafeParser = <T>(schema:  z.ZodSchema<T>) => {
  return (data: unknown): { success: true; data: T } | { success: false; errors: Record<string, string> } => {
    const result = schema.safeParse(data)
    
    if (result.success) {
      return { success: true, data: result.data }
    }
    
    return {
      success: false,
      errors: formatValidationErrors(result.error)
    }
  }
}

// ============================================
// SCHEMA EXPORTS FOR FORM COMPONENTS
// ============================================

/**
 * Export all validation schemas for use in form components
 */
export const schemas = {
  client: clientFormSchema,
  service: serviceFormSchema,
  appointment: appointmentFormSchema,
  user: userFormSchema,
  staff: staffFormSchema,
  product: productFormSchema,
  inventoryAdjustment: inventoryAdjustmentFormSchema,
  transaction: transactionFormSchema,
  transactionItem: transactionItemFormSchema,
  posSession: posSessionFormSchema,
  cashReconciliation: cashReconciliationFormSchema,
  denominationBreakdown: denominationBreakdownFormSchema,
  search: searchFormSchema
}

/**
 * Export safe parsers for all schemas
 */
export const parsers = {
  client: createSafeParser(clientFormSchema),
  service: createSafeParser(serviceFormSchema),
  appointment: createSafeParser(appointmentFormSchema),
  user: createSafeParser(userFormSchema),
  staff: createSafeParser(staffFormSchema),
  product: createSafeParser(productFormSchema),
  inventoryAdjustment: createSafeParser(inventoryAdjustmentFormSchema),
  transaction: createSafeParser(transactionFormSchema),
  transactionItem: createSafeParser(transactionItemFormSchema),
  posSession: createSafeParser(posSessionFormSchema),
  cashReconciliation: createSafeParser(cashReconciliationFormSchema),
  denominationBreakdown: createSafeParser(denominationBreakdownFormSchema),
  search: createSafeParser(searchFormSchema)
}

/**
 * Export validation utilities
 */
export const validators = {
  validateAppointmentAvailability,
  validateClientVisitFrequency,
  validateInventoryDeduction,
  validateCulturalCompliance,
  validateTaxCalculation,
  formatValidationErrors,
  isWithinBusinessHours
}

/**
 * Export Japanese-specific field schemas for reuse
 */
export const fieldSchemas = {
  name: nameSchema,
  nameKana: nameKanaSchema,
  email: emailSchema,
  phone: phoneSchema,
  postalCode: postalCodeSchema,
  price: priceSchema,
  time: timeSchema,
  date: dateSchema,
  uuid: uuidSchema
}