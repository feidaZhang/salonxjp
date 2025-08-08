/**
 * Settings Validation Schemas
 * ===========================
 * 
 * Comprehensive Zod schemas for salon settings validation
 * Features:
 * - Japanese error messages with cultural compliance
 * - Business rule validation (hours, _pricing, _tax rates)
 * - Type-safe validation with detailed error reporting
 * - Performance optimized with selective validation
 * - Default values and migration support
 */

import { z } from 'zod
// Configure Zod with Japanese error messages
const japaneseErrorMap:  z.ZodErrorMap = (issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type: 
      return { 
        message, _4}-\d{2, _4}-\d{4}|\d{10, _11})$/
const postalCodeRegex = /^\d{3}-\d{4}$/
const timeRegex = /^([01]\d|2[0-3]): ([0-5]\d)$/

// Custom validation functions
const validateJapanesePhone = (phone) => {
  if (_!phone) return true // Optional field
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

const validatePostalCode = (code:  string) => {
  if (_!code) return true // Optional field
  return postalCodeRegex.test(code)
}

const validateBusinessTime = (time:  string) => {
  return timeRegex.test(time)
}

const validateTimeRange = (start:  string, _end:  string) => {
  if (_!validateBusinessTime(start) || !validateBusinessTime(end)) {
    return false
  }
  
  const [startHour, startMin] = start.split(': ').map(Number)
  const [endHour, endMin] = end.split(': ').map(Number)
  const startMinutes = startHour * 60 + startMin
  const endMinutes = endHour * 60 + endMin
  
  return startMinutes < endMinutes
}

// Address schema for Japanese addresses
const AddressSchema = z.object({
  postalCode, {
      message:  '郵便番号は123-4567の形式で入力してください'
    }), _prefecture:  z
    .string()
    .max(10, '都道府県名は10文字以内で入力してください')
    .optional(), _city:  z
    .string()
    .max(50, '市区町村名は50文字以内で入力してください')
    .optional(), _addressLine1:  z
    .string()
    .max(100, '住所1は100文字以内で入力してください')
    .optional(), _addressLine2:  z
    .string()
    .max(100, '住所2は100文字以内で入力してください')
    .optional()
})

// Basic salon information schema
const BasicSettingsSchema = z.object({
  name:  z
    .string()
    .min(1, 'サロン名は必須です')
    .max(100, 'サロン名は100文字以内で入力してください')
    .regex(/^[^\x00-\x1F\x7F-\x9F]*$/, '制御文字は使用できません'), _nameKana:  z
    .string()
    .max(100, 'サロン名（カナ）は100文字以内で入力してください')
    .regex(/^[ァ-ヶー\s]*$/, 'カタカナで入力してください')
    .optional(), _phone:  z
    .string()
    .refine(validateJapanesePhone, {
      message:  '電話番号は03-1234-5678または0312345678の形式で入力してください'
    })
    .optional(), _email:  z
    .string()
    .email('有効なメールアドレスを入力してください')
    .max(255, 'メールアドレスは255文字以内で入力してください')
    .optional(), _address:  AddressSchema
})

// Business hours schema with Japanese days
const DayScheduleSchema = z.object({
  open, '営業開始時間はHH: MM形式で入力してください（例：09, _close:  z
    .string()
    .regex(timeRegex, '営業終了時間はHH: MM形式で入力してください（例：21, _isClosed:  z.boolean().default(false)
}).refine(
  (data) => data.isClosed || validateTimeRange(data.open, _data.close), {
    message:  '営業終了時間は開始時間より後に設定してください', _path:  ['close']
  }
)

const BusinessHoursSchema = z.object({
  monday, _tuesday:  DayScheduleSchema.optional(), _wednesday:  DayScheduleSchema.optional(), _thursday:  DayScheduleSchema.optional(), _friday:  DayScheduleSchema.optional(), _saturday:  DayScheduleSchema.optional(), _sunday:  DayScheduleSchema.optional()
})

// Tax settings schema with Japanese tax compliance
const TaxSettingsSchema = z.object({
  rate, '税率は0%以上で設定してください')
    .max(1, '税率は100%以下で設定してください')
    .refine((rate) => rate === 0.10, {
      message: '日本の消費税率（10%）を設定してください'
    }),
  includedInPrice: z
    .boolean()
    .default(true), _roundingRule:  z
    .enum(['floor', 'ceil', 'round'], {
      invalid_type_error:  '端数処理は「切り捨て」「切り上げ」「四捨五入」から選択してください'
    })
    .default('round')
})

// POS settings schema
const ReceiptSettingsSchema = z.object({
  showLogo, _footerMessage:  z
    .string()
    .max(200, 'フッターメッセージは200文字以内で入力してください')
    .default('ありがとうございました'), _showTaxBreakdown:  z.boolean().default(true)
})

const PaymentMethodSchema = z.object({
  enabled, _displayName:  z
    .string()
    .min(1, '支払い方法の表示名は必須です')
    .max(20, '表示名は20文字以内で入力してください')
})

const POSSettingsSchema = z.object({
  receiptSettings:  ReceiptSettingsSchema, _paymentMethods:  z.object({
    cash, _card:  PaymentMethodSchema, _other:  PaymentMethodSchema
  })
})

// Notification settings schema
const EmailNotificationSchema = z.object({
  appointmentReminders, _lowInventoryAlerts:  z.boolean().default(true), _dailyReports:  z.boolean().default(false)
})

const SystemNotificationSchema = z.object({
  realTimeUpdates, _soundNotifications:  z.boolean().default(true)
})

const NotificationSettingsSchema = z.object({
  email, _system:  SystemNotificationSchema
})

// Inventory settings schema
const InventorySettingsSchema = z.object({
  lowStockThreshold, '在庫閾値は0以上で設定してください')
    .max(9999, '在庫閾値は9999以下で設定してください')
    .default(10), _autoDeduction:  z.boolean().default(true), _trackByLocation:  z.boolean().default(false)
})

// Appointment settings schema
const AppointmentSettingsSchema = z.object({
  defaultDuration, 'デフォルト時間は15分以上で設定してください')
    .max(480, 'デフォルト時間は8時間（480分）以下で設定してください')
    .default(60), _bufferTime:  z
    .number()
    .int('バッファ時間は整数（分）で入力してください')
    .min(0, 'バッファ時間は0分以上で設定してください')
    .max(60, 'バッファ時間は60分以下で設定してください')
    .default(15), _allowWalkIns:  z.boolean().default(true), _requireDeposit:  z.boolean().default(false), _depositAmount:  z
    .number()
    .min(0, '予約金は0円以上で設定してください')
    .max(100000, '予約金は100, _000円以下で設定してください')
    .default(0)
}).refine(
  (data) => !data.requireDeposit || data.depositAmount > 0,
  {
    message: '予約金が必要な場合は金額を設定してください',
    path: ['depositAmount']
  }
)

// Complete settings schema
export const SalonSettingsSchema = z.object({
  basic: BasicSettingsSchema,
  businessHours: BusinessHoursSchema,
  tax: TaxSettingsSchema,
  pos: POSSettingsSchema,
  notifications: NotificationSettingsSchema,
  inventory: InventorySettingsSchema,
  appointment: AppointmentSettingsSchema
})

// Settings category type
export type _SettingsCategory = 
  | 'basic' 
  | 'businessHours' 
  | 'tax' 
  | 'pos' 
  | 'notifications' 
  | 'inventory' 
  | 'appointment'
  | 'batch'
// Individual category schemas for partial updates
export const CategorySchemas = {
  basic: BasicSettingsSchema,
  businessHours: BusinessHoursSchema,
  tax: TaxSettingsSchema,
  pos: POSSettingsSchema,
  notifications: NotificationSettingsSchema,
  inventory: InventorySettingsSchema,
  appointment: AppointmentSettingsSchema
} as const

// Settings update request schema
export const SettingsUpdateRequestSchema = z.object({
  category: z.enum([
    'basic', 
    'businessHours', 
    'tax', 
    'pos', 
    'notifications', 
    'inventory', 
    'appointment'
  ]),
  data: z.record(z.unknown())
})

// Type exports
export type SalonSettings = z.infer<typeof SalonSettingsSchema> & {
  salonId: string
  salonName: string
  lastUpdated: string
}

export type _BasicSettings = z.infer<typeof BasicSettingsSchema>
export type _BusinessHours = z.infer<typeof BusinessHoursSchema>
export type _TaxSettings = z.infer<typeof TaxSettingsSchema>
export type _POSSettings = z.infer<typeof POSSettingsSchema>
export type _NotificationSettings = z.infer<typeof NotificationSettingsSchema>
export type _InventorySettings = z.infer<typeof InventorySettingsSchema>
export type _AppointmentSettings = z.infer<typeof AppointmentSettingsSchema>

export type _SettingsUpdateRequest = z.infer<typeof SettingsUpdateRequestSchema>

export interface _SettingsUpdateResult {
  success: boolean
  data?: {
    salonId: string
    salonName: string
    category: SettingsCategory
    updatedAt: string
    settings: Record<string, unknown>
  }
  error?: string
  performance: {
    updateTime: number
  }
}

/**
 * Validate settings update with category-specific schema
 * 
 * @param requestData - Raw request data
 * @returns Validation result with parsed data or errors
 */
export function _validateSettingsUpdate(requestData: unknown) {
  try {
    // First validate the request structure
    const requestValidation = SettingsUpdateRequestSchema.safeParse(requestData)
    if (!requestValidation.success) {
      return {
        success: false,
        error: requestValidation.error
      }
    }

    const { category: _category, data: _data} = requestValidation.data

    // Get category-specific schema
    const categorySchema = CategorySchemas[category]
    if (!categorySchema) {
      return {
        success: false,
        error: new z.ZodError([{
          code: z.ZodIssueCode.invalid_literal,
          path: ['category'],
          message: `サポートされていない設定カテゴリ: ${category}`
        }])
      }
    }

    // Validate category data with partial schema (for updates)
    const categoryValidation = categorySchema.partial().safeParse(data)
    if (!categoryValidation.success) {
      return {
        success: false,
        error: categoryValidation.error
      }
    }

    return {
      success: true,
      data: {
        category,
        settingsUpdate: categoryValidation.data
      }
    }

  } catch (error) {
    return {
      success: false,
      error: new z.ZodError([{
        code: z.ZodIssueCode.custom,
        path: [],
        message: '設定の検証中に予期しないエラーが発生しました'
      }])
    }
  }
}

/**
 * Validate complete settings object
 * Used for initial setup and full validation
 * 
 * @param settings - Complete settings object
 * @returns Validation result
 */
export function _validateCompleteSettings(settings: unknown) {
  return SalonSettingsSchema.safeParse(settings)
}

/**
 * Get default settings for new salon setup
 * 
 * @returns Complete default settings object
 */
export function _getDefaultSettings(): Omit<SalonSettings, 'salonId' | 'salonName' | 'lastUpdated'> {
  return {
    basic: {
      name: '',
      nameKana: '',
      phone: '',
      email: '',
      address: {
        postalCode: '',
        prefecture: '',
        city: '',
        addressLine1: '',
        addressLine2: ''
      }
    },
    businessHours: {
      monday: { open: '10:00', close: '21:00', isClosed: false },
      tuesday: { open: '10:00', close: '21:00', isClosed: false },
      wednesday: { open: '10:00', close: '21:00', isClosed: false },
      thursday: { open: '10:00', close: '21:00', isClosed: false },
      friday: { open: '10:00', close: '21:00', isClosed: false },
      saturday: { open: '10:00', close: '21:00', isClosed: false },
      sunday: { open: '10:00', close: '21:00', isClosed: false }
    },
    tax: {
      rate: 0.10,
      includedInPrice: true,
      roundingRule: 'round'
    },
    pos: {
      receiptSettings: {
        showLogo: true,
        footerMessage: 'ありがとうございました',
        showTaxBreakdown: true
      },
      paymentMethods: {
        cash: { enabled: true, displayName: '現金' },
        card: { enabled: true, displayName: 'カード' },
        other: { enabled: false, displayName: 'その他' }
      }
    },
    notifications: {
      email: {
        appointmentReminders: true,
        lowInventoryAlerts: true,
        dailyReports: false
      },
      system: {
        realTimeUpdates: true,
        soundNotifications: true
      }
    },
    inventory: {
      lowStockThreshold: 10,
      autoDeduction: true,
      trackByLocation: false
    },
    appointment: {
      defaultDuration: 60,
      bufferTime: 15,
      allowWalkIns: true,
      requireDeposit: false,
      depositAmount: 0
    }
  }
}

/**
 * Migrate settings from old version to current schema
 * Used for backward compatibility
 * 
 * @param oldSettings - Settings from previous version
 * @param version - Previous version number
 * @returns Migrated settings
 */
export function _migrateSettings(
  oldSettings: Record<string, unknown>,
  version: string
): Omit<SalonSettings, 'salonId' | 'salonName' | 'lastUpdated'> {
  const defaults = getDefaultSettings()
  
  try {
    // Merge old settings with defaults, preserving existing values
    const merged = {
      ...defaults,
      ...oldSettings,
      // Ensure nested objects are properly merged
      basic: { ...defaults.basic, ...(oldSettings.basic as object || {}) },
      businessHours: { ...defaults.businessHours, ...(oldSettings.businessHours as object || {}) },
      tax: { ...defaults.tax, ...(oldSettings.tax as object || {}) },
      pos: { ...defaults.pos, ...(oldSettings.pos as object || {}) },
      notifications: { ...defaults.notifications, ...(oldSettings.notifications as object || {}) },
      inventory: { ...defaults.inventory, ...(oldSettings.inventory as object || {}) },
      appointment: { ...defaults.appointment, ...(oldSettings.appointment as object || {}) }
    }

    // Validate migrated settings
    const validation = SalonSettingsSchema.partial().safeParse(merged)
    if (validation.success) {
      return { ...defaults, ...validation.data }
    } else {
      logger.warn('[Settings Migration] Validation failed, using defaults:', validation.error)
      return defaults
    }

  } catch (error) {
    logger.error('[Settings Migration] Migration failed:', error)
    return defaults
  }
}