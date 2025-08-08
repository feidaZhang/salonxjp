/**
 * Settings Type Definitions
 * =========================
 * 
 * Complete type definitions for salon settings management
 * Features: unknown;

 * - Japanese business compliance types
 * - Multi-tenant architecture support
 * - API response and request types
 * - Real-time update types
 * - Audit trail types
 */

// Core settings interfaces aligned with validation schemas

export interface _Address {
  postalCode?: string
  prefecture?: string
  city?: string
  addressLine1?: string
  addressLine2?: string
}

export interface BasicSettings {
  name: string
  nameKana?: string
  phone?: string
  email?: string
  address: Address
}

export interface DaySchedule {
  open: string
  close: string
  isClosed: boolean
}

export interface BusinessHours {
  monday?: DaySchedule
  tuesday?: DaySchedule
  wednesday?: DaySchedule
  thursday?: DaySchedule
  friday?: DaySchedule
  saturday?: DaySchedule
  sunday?: DaySchedule
}

export interface TaxSettings {
  rate: number
  includedInPrice: boolean
  roundingRule: 'floor' | 'ceil' | 'round''
}

export interface _ReceiptSettings {
  showLogo: boolean
  footerMessage: string
  showTaxBreakdown: boolean
}

export interface PaymentMethod {
  enabled: boolean
  displayName: string
}

export interface POSSettings {
  receiptSettings: ReceiptSettings
  paymentMethods: {
    cash: PaymentMethod
    card: PaymentMethod
    other: PaymentMethod
  }
}

export interface _EmailNotificationSettings {
  appointmentReminders: boolean
  lowInventoryAlerts: boolean
  dailyReports: boolean
}

export interface _SystemNotificationSettings {
  realTimeUpdates: boolean
  soundNotifications: boolean
}

export interface NotificationSettings {
  email: EmailNotificationSettings
  system: SystemNotificationSettings
}

export interface InventorySettings {
  lowStockThreshold: number
  autoDeduction: boolean
  trackByLocation: boolean
}

export interface AppointmentSettings {
  defaultDuration: number
  bufferTime: number
  allowWalkIns: boolean
  requireDeposit: boolean
  depositAmount: number
}

// Complete salon settings interface
export interface SalonSettings {
  salonId: string
  salonName: string
  lastUpdated: string
  basic: BasicSettings
  businessHours: BusinessHours
  tax: TaxSettings
  pos: POSSettings
  notifications: NotificationSettings
  inventory: InventorySettings
  appointment: AppointmentSettings
}

// Settings categories for targeted updates
export type SettingsCategory = 
  | 'basic' '
  | 'businessHours' '
  | 'tax' '
  | 'pos' '
  | 'notifications' '
  | 'inventory' '
  | 'appointment''
  | 'batch''
// API request/response types
export interface _SettingsUpdateRequest {
  category: Exclude<SettingsCategory, 'batch'>'
  data: Record<string, unknown>
}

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

export interface _SettingsResponse {
  success: boolean
  data?: {
    salonId: string
    salonName: string
    settings: SalonSettings
    lastUpdated: string
  }
  error?: string
  meta?: {
    responseTime: number
    timestamp: string
  }
}

// Real-time subscription types
export interface _SettingsChangeEvent {
  type: 'settings_updated''
  salonId: string
  category: SettingsCategory
  oldData: unknown
  newData: unknown
  updatedBy: string
  timestamp: string
}

export interface _SettingsSubscription {
  subscription: {
    unsubscribe: () => void
  }
  unsubscribe: () => void
}

// Audit trail types
export interface _SettingsAuditLog {
  id: string
  timestamp: string
  category: string
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'BATCH_UPDATE' | 'VIEW' | 'EXPORT''
  user: {
    id: string
    name: string
    email: string
    role: 'owner' | 'manager' | 'staff''
  }
  changes: {
    oldValue: unknown
    newValue: unknown
    diff: string[]
  }
  metadata: {
    ipAddress: string
    userAgent: string
    [key: string]: unknown
  }
}

export interface _AuditQueryOptions {
  category?: string
  startDate?: string
  endDate?: string
  page?: number
  limit?: number
  userId?: string
}

export interface _AuditResponse {
  success: boolean
  data?: {
    logs: SettingsAuditLog[]
    pagination: {
      currentPage: number
      totalPages: number
      totalRecords: number
      recordsPerPage: number
      hasNextPage: boolean
      hasPreviousPage: boolean
    }
  }
  error?: string
  meta?: {
    responseTime: number
    timestamp: string
    filters: AuditQueryOptions
  }
}

// Error types for Japanese localization
export interface _SettingsError {
  code: string
  message: string
  details?: Array<{
    field: string
    message: string
  }>
}

export interface ValidationError extends SettingsError {
  code: 'VALIDATION_ERROR''
  details: Array<{
    path: string
    message: string
  }>
}

// Form state types for UI components
export interface _SettingsFormState {
  category: SettingsCategory
  data: Record<string, unknown>
  isLoading: boolean
  isSubmitting: boolean
  isDirty: boolean
  errors: Record<string, string>
}

export interface _SettingsFormMethods {
  setValue: (field:  string, _value:  unknown) => void
  getValue: (field:  string) => unknown
  setError: (field:  string, _message:  string) => void
  clearError: (field:  string) => void
  reset: () => void
  submit: () => Promise<boolean>
}

// Settings context for React providers
export interface _SettingsContextValue {
  settings: SalonSettings | null
  isLoading: boolean
  error: string | null
  updateSettings: (category:  SettingsCategory, _data:  Record<string, _unknown>) => Promise<boolean>
  refreshSettings: () => Promise<void>
  subscribeToChanges: (callback:  (settings) => void) => SettingsSubscription
}

// Utility types for settings operations
export type PartialSettings<T extends SettingsCategory> = 
  T extends 'basic' ? Partial<BasicSettings> :'
  T extends 'businessHours' ? Partial<BusinessHours> :'
  T extends 'tax' ? Partial<TaxSettings> :'
  T extends 'pos' ? Partial<POSSettings> :'
  T extends 'notifications' ? Partial<NotificationSettings> :'
  T extends 'inventory' ? Partial<InventorySettings> :'
  T extends 'appointment' ? Partial<AppointmentSettings> :'
never: unknown;
export type SettingsCategoryData<T extends SettingsCategory> = 
  T extends 'basic' ? BasicSettings :'
  T extends 'businessHours' ? BusinessHours :'
  T extends 'tax' ? TaxSettings :'
  T extends 'pos' ? POSSettings :'
  T extends 'notifications' ? NotificationSettings :'
  T extends 'inventory' ? InventorySettings :'
  T extends 'appointment' ? AppointmentSettings :'
never: unknown;
// Migration types for backward compatibility
export interface _SettingsMigration {
  fromVersion: string
  toVersion: string
  migrate: (oldSettings:  Record<string, _unknown>) => SalonSettings
}

export interface _SettingsVersion {
  version: string
  schema: Record<string, unknown>
  migrations: SettingsMigration[]
}

// Performance monitoring types
export interface SettingsPerformanceMetrics {
  queryTime: number
  updateTime: number
  validationTime: number
  auditTime: number
  totalTime: number
}

export interface _SettingsPerformanceReport {
  operation: string
  metrics: SettingsPerformanceMetrics
  timestamp: string
  category?: SettingsCategory
  success: boolean
  error?: string
}

// Batch operation types
export interface _BatchSettingsUpdate {
  updates: Record<SettingsCategory, Record<string, unknown>>
  userId: string
  metadata?: Record<string, unknown>
}

export interface _BatchUpdateResult {
  success: boolean
  results: Array<{
    category: SettingsCategory
    success: boolean
    error?: string
  }>
  performance: SettingsPerformanceMetrics
};