/**
 * SalonX Type System - Clean 3-Layer Architecture
 * 
 * Layer 1: Database Types (Supabase schema mapping)
 * Layer 2: Business Types (Core operations with camelCase)
 * Layer 3: UI Types (Forms and views)
 * 
 * NO Marvel references, NO over-engineering
 * Professional naming only with Japanese cultural compliance
 */

// Database Layer - core database types from database.ts
export type {
  Account,
  Salon,
  Client,
  UserProfile,
  Product,
  Inventory,
  POSSession,
  CashReconciliation
} from './database'

// Database types that conflict with business types need different names
export type {
  User as DatabaseUser,
  Service as DatabaseService,
  Appointment as DatabaseAppointment,
  Transaction as DatabaseTransaction
} from './database'

// Extended database types from database/index.ts
export type {
  InventoryLog,
  ProductCategory,
  ProductUnitType,
  InventoryTransactionType,
  InventoryReferenceType,
  PaymentMethod,
  PaymentStatus,
  AppointmentStatus,
  UserRole,
  SessionStatus,
  ReconciliationStatus,
  AccountStatus,
  AccountPlan,
  Gender
} from './database/index'

// Business Layer - Camel case types with computed properties
export type {
  // Business entities
  BusinessAccount,
  BusinessSalon,
  BusinessUser,
  BusinessClient,
  BusinessService,
  BusinessAppointment,
  BusinessTransaction,
  BusinessProduct,
  BusinessInventory,
  BusinessPOSSession,
  BusinessCashReconciliation,
  
  // Operation types
  OperationResult,
  BusinessError,
  PaginatedResult,
  SearchResult,
  FacetResult,
  
  // Error types
  ApiError,
  DatabaseError,
  AppError,
  
  // Helper types
  ReceiptData,
  JapaneseCurrencyBreakdown,
  
  // Discount types
  ItemDiscount,
  CartItem as BusinessCartItem,
  
  // Business constants (types)
  BUSINESS_RULES as BusinessRulesType,
  JAPANESE_CULTURE as JapaneseCultureType
} from './business'

// Also export TransactionItem separately to avoid conflict
export type { TransactionItem as BusinessTransactionItem } from './business'

// UI Layer - Form and view types
export type {
  // Form data types
  ClientFormData,
  ServiceFormData,
  UserFormData,
  ProductFormData,
  InventoryAdjustmentFormData,
  TransactionFormData,
  TransactionItemFormData,
  POSSessionFormData,
  CashReconciliationFormData,
  SearchFormData,
  DenominationBreakdownFormData,
  
  // List item types
  ClientListItem,
  AppointmentCalendarItem,
  ServiceListItem,
  StaffListItem,
  ProductListItem,
  TransactionListItem,
  DailyScheduleItem,
  AppointmentScheduleItem,
  
  // Metrics and dashboards
  DashboardMetrics,
  DailyMetrics,
  WeeklyMetrics,
  MonthlyMetrics,
  OverviewMetrics,
  ChartDataPoint as UIChartDataPoint,
  TimeSeriesDataPoint,
  RevenueChartData as UIRevenueChartData,
  AppointmentChartData,
  
  // State types
  LoadingState,
  PaginationState,
  FilterState,
  SortState,
  SelectionState,
  ModalState,
  FormState,
  CalendarViewState,
  SearchState,
  FacetValue,
  
  // Component prop types
  DataTableProps,
  DataTableColumn,
  CalendarProps,
  MetricCardProps,
  ChartProps,
  FormWrapperProps,
  SearchInputProps,
  JapaneseAddressInputProps,
  JapaneseNameInputProps,
  JapaneseCurrencyInputProps,
  JapanesePhoneInputProps,
  ToastNotification,
  ConfirmationDialogProps
} from './ui'

// Need to export with different name to avoid conflict
export type { AppointmentFormData as UIAppointmentFormData } from './ui'

// Re-export database.types.ts for backward compatibility
export type { Database } from './database.types'

// Re-export form input types from supabase-types for backward compatibility
export type { 
  ClientFormInput,
  AppointmentFormInput,
  TransactionFormInput 
} from './supabase-types'

// Re-export salon types for existing code
export * from './salon'

// Reports & Analytics Layer - Phase 5 implementation
export type {
  // Database layer types (snake_case)
  DailySalesSummaryRow,
  CustomerLifecycleCohortRow,
  ServiceAnalyticsRow,
  InventoryMovementsRow,
  MonthlyRevenueSummaryRow,
  InventoryAlertRow,
  
  // Business logic types (camelCase)
  SalesReportData,
  CustomerAnalyticsData,
  ServicePerformanceData,
  InventoryAnalyticsData,
  DashboardSummaryData,
  
  // UI component types
  ReportFilters,
  ChartDataPoint,
  RevenueChartData,
  TableColumn,
  TableRow,
  TableData,
  ReportLoadingState,
  ReportErrorState,
  ReportExportOptions,
  
  // API response types
  ReportApiResponse,
  PaginatedReportResponse,
  
  // Utility types
  JapaneseFormatting,
  PerformanceMetrics,
  ReportFeatureFlags
} from './reports-types'

// Export transformation utilities and constants
export {
  toBusinessClient,
  toBusinessService,
  toBusinessUser,
  toBusinessTransaction,
  formatJapanesePhone,
  formatJapaneseDateTime,
  calculateAge,
  BUSINESS_RULES,
  JAPANESE_CULTURE
} from './business'

// Export report constants and type guards
export {
  isDailySalesSummaryRow,
  isCustomerLifecycleCohortRow,
  isServiceAnalyticsRow,
  isInventoryMovementsRow,
  isMonthlyRevenueSummaryRow,
  REPORT_TYPES,
  JAPANESE_TERMS,
  DATE_RANGES
} from './reports-types'

// Appointment System Types - Comprehensive appointment management
export type {
  // Database layer types (snake_case)
  AppointmentService,
  StaffSchedule,
  AppointmentAuditTrail,
  TimeSlotConfig,
  
  // Business logic types (camelCase with computed properties)
  BusinessAppointmentService,
  BusinessStaffSchedule,
  BusinessAuditEntry,
  TimeSlot,
  CapacityResult,
  AppointmentConflict,
  
  // UI component types
  AppointmentFormData,
  ServiceSelectionData,
  CalendarAppointmentItem,
  AppointmentDailyScheduleItem,
  StaffScheduleSlot,
  TimeSlotPickerProps,
  AppointmentFilterState,
  AppointmentListItem,
  QuickBookingData,
  CapacityMetrics,
  StaffCapacityWidget,
  AppointmentModalState,
  BulkAppointmentOperation,
  AppointmentNotification,
  
  // Japanese cultural types
  JapaneseTimeFormatting,
  AppointmentValidationError
} from './appointment-types'

// Export appointment constants and validation
export {
  APPOINTMENT_TERMS,
  APPOINTMENT_VALIDATION,
  isBusinessAppointment,
  isTimeSlot,
  isAppointmentConflict
} from './appointment-types'

// Export appointment transformation utilities
export {
  toBusinessAppointment,
  toBusinessAppointmentService,
  toBusinessStaffSchedule,
  toCalendarAppointmentItem,
  toAppointmentListItem,
  formatTimeRange,
  formatDuration,
  formatJapaneseDate,
  formatPrice,
  getStatusDisplay,
  calculateDurationMinutes,
  calculateWorkingHours,
  calculateBreakDuration,
  calculateUtilization,
  generateAvailableSlots,
  generateBookedSlots,
  findNextAvailableSlot,
  canCancelAppointment,
  canModifyAppointment,
  calculateHoursUntil,
  detectAppointmentConflicts
} from './appointment-utils'

// Export appointment validation schemas and functions
export {
  appointmentFormSchema,
  serviceSelectionSchema,
  staffScheduleSchema,
  quickBookingSchema,
  appointmentUpdateSchema,
  bulkAppointmentOperationSchema,
  appointmentFilterSchema,
  validateAppointmentBusinessRules,
  validateAppointmentCulturalCompliance,
  validateTimeSlotAvailability,
  formatValidationErrors,
  isCulturalComplianceError
} from './appointment-validation'

// Export validation data types
export type {
  AppointmentFormData as ValidatedAppointmentFormData,
  ServiceSelectionData as ValidatedServiceSelectionData,
  StaffScheduleData as ValidatedStaffScheduleData,
  QuickBookingData as ValidatedQuickBookingData,
  AppointmentUpdateData as ValidatedAppointmentUpdateData,
  BulkAppointmentOperationData as ValidatedBulkAppointmentOperationData,
  AppointmentFilterData as ValidatedAppointmentFilterData
} from './appointment-validation'