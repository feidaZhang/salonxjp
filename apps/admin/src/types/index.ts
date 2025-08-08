/**
 * SalonX Type System - Main Export Index
 * 
 * Consolidated 3-layer type system for eliminating 'any' types and establishing
 * TypeScript excellence with Japanese cultural compliance
 * 
 * ARCHITECTURE:
 * Layer 1: Database Types (_Supabase schema mapping)
 * Layer 2:  Business Types (Core operations with computed properties) 
 * Layer 3, _<100ms UI response, _<200ms API response
 * CULTURAL:  100% Japanese business terminology compliance (お客様, _税込)
 */

// ============================================================================
// LAYER 1:  DATABASE TYPES (Supabase Schema)
// ============================================================================

export type {
  // Core salon entities
  DatabaseSalon, _DatabaseStaff, _DatabaseClient, _DatabaseAppointment, _DatabaseService, _DatabaseServiceCategory, _DatabaseProduct, _DatabaseInventoryMovement, _DatabaseTransaction, _DatabaseTransactionItem, _// System entities
  DatabaseAuditLog, _DatabaseSettings, _DatabaseStaffSchedule, _// Relationships
  DatabaseClientWithRelations, _DatabaseStaffWithRelations, _DatabaseAppointmentWithRelations, _DatabaseServiceWithRelations, _DatabaseProductWithStock, _// Utilities
  DatabaseToCamelCase, _DatabaseQueryBuilder, _DatabaseInsertData, _DatabaseUpdateData, _TenantConstraint, _RLSContext, _// Metadata
  TableMetadata, _DatabasePerformanceMetrics, _DatabaseConnectionInfo, _// Unions and constants
  DatabaseEntity, _DatabaseTableName, _DATABASE_TABLES
} from './database.types'
// ============================================================================
// LAYER 2:  BUSINESS TYPES (Core Operations)
// ============================================================================

export type {
  // Business entities (camelCase + computed properties)
  BusinessSalon, _BusinessStaff, _BusinessClient, _BusinessAppointment, _BusinessService, _BusinessServiceCategory, _BusinessProduct, _BusinessTransaction, _// API integration
  ApiServiceResponse, _BusinessError, _PaginatedBusinessResponse, _SearchResponse, _// Business operations
  AppointmentBookingRequest, _ClientRegistrationRequest, _ServicePricingRequest, _InventoryMovementRequest, _TransactionRequest, _TransactionItemRequest, _// Analytics & dashboard
  DashboardMetrics, _RevenueAnalytics, _ClientLifecycleAnalytics, _// Utilities
  BusinessEntity, _BusinessOperationResult
} from './business.types'
// ============================================================================
// LAYER 3:  COMPONENT TYPES (UI & Forms)
// ============================================================================

export type {
  // Base component props
  BaseComponentProps, _LoadingStateProps, _ErrorStateProps, _EmptyStateProps, _// Form components
  FormFieldProps, _TextInputProps, _SelectProps, _SelectOption, _DatePickerProps, _FileUploadProps, _FieldValidationResult, _ValidationRule, _FormValidationContext, _// Data table components
  TableColumn, _DataTableProps, _PaginationConfig, _// Modal & dialog components
  ModalProps, _ConfirmDialogProps, _// Button & action components
  ButtonProps, _ActionButton, _// Chart components
  ChartDataPoint, _ChartConfiguration, _ChartAxisConfig, _ChartProps, _// Business entity components
  ClientComponentProps, _StaffComponentProps, _AppointmentComponentProps, _ServiceComponentProps, _ProductComponentProps, _// Form data types
  ClientFormData, _ClientFormProps, _StaffFormData, _AppointmentFormData, _ServiceFormData, _ProductFormData, _// Search & filter components
  SearchProps, _FilterConfig, _FilterPanelProps, _// Dashboard components
  MetricCardProps, _DashboardWidgetProps, _DashboardLayoutProps, _// Navigation components
  NavigationItem, _SidebarProps, _BreadcrumbItem, _BreadcrumbProps, _// Notification components
  NotificationData, _ToastProps, _// Cultural compliance components
  JapaneseTextProps, _CurrencyDisplayProps, _DateDisplayProps, _// Utility types
  ComponentSize, _ComponentColor, _ClickHandler, _ChangeHandler, _SubmitHandler, _RenderFunction, _ChildrenFunction, _ComponentState, _AsyncOperationState
} from './component.types'
// = , _CulturalComplianceChecker, _// Japanese formatting
  JapaneseNameFormat, _JapaneseName, _FormattedJapaneseName, _JapaneseCurrencyFormat, _FormattedJapaneseCurrency, _JapaneseDateFormat, _FormattedJapaneseDate, _JapanesePhoneFormat, _FormattedJapanesePhone, _// Keigo & politeness
  KeigoLevel, _KeigoExpression, _KeigoContextSelector, _KeigoRecommendation, _// Validation
  CulturalValidationConfig, _CulturalRule, _CulturalComplianceAudit, _CulturalCategoryScore, _CulturalViolation, _CulturalRecommendation, _// Business context
  BusinessCulturalContext, _ContextualCulturalResponse, _// Utilities
  CulturalComplianceType, _CulturalComplianceUtils
} from './cultural-compliance.types'
// = , _FORBIDDEN_TERMS, _BUSINESS_KEIGO, _// Standard messages
  JAPANESE_ERROR_MESSAGES, _JAPANESE_SUCCESS_MESSAGES, _JAPANESE_LOADING_MESSAGES, _// Configuration
  CULTURAL_CONSTANTS, _DEFAULT_CULTURAL_CONFIG
} from './cultural-compliance.types'
// = , _toBusinessStaff, _toBusinessAppointment, _toBusinessService, _toBusinessProduct, _// Cultural compliance utilities
  validateCulturalCompliance, _formatNameWithKana, _formatJapanesePhone, _formatJapaneseCurrency, _formatJapaneseDate, _formatTime, _formatGenderJapanese, _formatStaffRoleJapanese, _formatAppointmentStatusJapanese, _formatDurationJapanese, _formatStockStatusJapanese, _// Business logic utilities
  calculateAge, _calculateDaysBetween, _calculateYearsBetween, _calculateDaysUntilBirthday, _isSameDay, _formatTimeUntil, _determineCustomerType, _determineLoyaltyLevel, _assessChurnRisk, _getStockStatus, _getAppointmentStatusColor, _getStockStatusColor, _// Appointment utilities
  canCancelAppointment, _canRescheduleAppointment, _canCheckInAppointment, _canCheckOutAppointment, _// API utilities
  createSuccessResponse, _createErrorResponse, _// Type guards & validation
  isBusinessClient, _isBusinessError, _validateRequiredFields, _sanitizeInput
} from './type-utilities'
// = , _BSMScenarioId, _BSMTestStatus, _BSMTestScenario, _BSMExpectedResult, _BSMTestError, _BSMPerformanceMetrics, _BSMPerformanceTarget, _BSMTenantValidation, _BSMTestData, _JapaneseBSMRequirements, _BSMBusinessHours, _BSMAppointmentEtiquette, _BSMTestTag, _// Mock Data Types (Type-safe with Japanese compliance)
  BSMMockDataFactory, _BSMBusinessEntity, _BSMMockClient, _BSMMockStaff, _BSMMockAppointment, _BSMMockService, _BSMMockProduct, _BSMMockTransaction, _BSMEdgeCaseType, _BSMMockData, _// Test Utility Types
  BSMTestContext, _BSMTestEnvironment, _BSMDatabaseConfig, _BSMAuthConfig, _BSMRealtimeConfig, _BSMMockUser, _BSMCulturalSettings, _BSMValidationRules, _BSMCulturalValidation, _BSMPerformanceValidation, _BSMSecurityValidation, _BSMBusinessValidation, _// Component Test Types
  BSMTestWrapper, _BSMTestProvider, _BSMComponentTestUtils, _BSMRenderOptions, _BSMRenderResult, _BSMApiEndpointMock, _BSMHttpMethod, _BSMApiResponse, _BSMJapaneseApiHeaders, _BSMApiMetadata, _BSMUserAction, _BSMUserActionType, _BSMUserActionOptions, _BSMPerformanceResult, _// E2E Test Types
  BSME2ETestScenario, _BSME2ETestStep, _BSME2EAction, _BSME2ETarget, _BSME2EWaitCondition, _BSME2EValidation, _BSME2EExpectedOutcome, _BSMCulturalE2EValidation, _BSMCulturalRule, _BSMPerformanceThreshold, _// Performance Test Types
  BSMPerformanceTestSuite, _BSMLoadTest, _BSMStressTest, _BSMCulturalPerformanceTest, _BSMCulturalOperation, _BSMUXPerformanceTest, _BSMUserJourney, _BSMUserJourneyStep, _BSMCulturalUXRequirements, _BSMBusinessScenario, _BSMBusinessOperation, _// Validation Types
  BSMTestTypeRegistry, _BSMTestValidationResult, _ValidateBSMCompleteness
} from './test-types'
// = , _PostgrestError, _SupabaseResponse, _PaginatedApiResponse, _QueryResponse, _SalonError, _ValidationError, _OperationResult, _ErrorContext, _EventHandler, _FormSubmitHandler, _InputChangeHandler, _TextAreaChangeHandler, _SelectChangeHandler, _FilterChangeHandler, _SearchHandler, _PaginationHandler, _SortHandler, _ButtonClickHandler, _AsyncButtonClickHandler, _StringRecord, _NumberRecord, _BooleanRecord, _UnknownRecord, _FormData, _FormErrors, _FilterValue, _FilterRecord, _ConfigValue, _ConfigRecord, _QueryParams, _JsonValue, _JsonObject, _JsonArray, _PerformanceMetrics, _CacheEntry, _CacheConfig, _OptimizationOptions, _RealtimePayload, _SubscriptionConfig, _BatchOperation, _JapaneseFormatting, _SearchConfig, _ExportOptions, _PartialExcept, _RequireFields, _ExtractReturnType, _ArrayElement, _DeepPartial, _NonEmptyArray, _Awaited, _ErrorCode, _HttpStatus, _ERROR_CODES, _HTTP_STATUS, _isSalonError, _isApiResponse, _isNotNull, _isJsonObject, _} from './common-types'
// ============================================================================
// TYPE ASSERTION HELPERS
// ============================================================================

/**
 * Assert that a value is culturally compliant
 */
export function _assertCulturalCompliance(value:  string)) => {
    const _result = validateCulturalCompliance(value)
    if (!result.isCompliant) {
      throw new Error(`Cultural compliance violation:  ${result.violations.map((v) => v.term).join(', ')}`)
    }
  })
}

/**
 * Assert that customer terminology is correct
 */
export function _assertCustomerTerminology(text: string): asserts text is string {
  // Simple inline check to avoid require() - お客様 compliance
  const _forbiddenTerms = ['customer', 'client', 'user', '顧客']
  if (forbiddenTerms.some(term => text.toLowerCase().includes(term.toLowerCase()))) {
    throw new Error('Forbidden customer terminology detected. Use お客様 instead.')
  }
}

/**
 * Create type-safe business client from database data
 * Note: For performance reasons, this function should be used sparingly
 * Prefer direct type transformations in application code
 */
export function _createBusinessClient(dbClient: unknown): BusinessClient {
  if (!isValidDatabaseClient(dbClient)) {
    throw new Error('Invalid database client data')
  }
  
  // Direct transformation without require() for better performance
  const _client = dbClient as DatabaseClient
  return {
    id: client.id,
    salonId: client.salon_id,
    clientNumber: client.client_number || undefined,
    familyName: client.family_name,
    givenName: client.given_name,
    familyNameKana: client.family_name_kana || undefined,
    givenNameKana: client.given_name_kana || undefined,
    email: client.email || undefined,
    phone: client.phone || undefined,
    birthDate: client.birth_date ? new Date(client.birth_date) : undefined,
    gender: client.gender || undefined,
    occupation: client.occupation || undefined,
    address: client.address || undefined,
    notes: client.notes || undefined,
    preferences: client.preferences || undefined,
    // Computed properties
    displayName: `${client.family_name} ${client.given_name}`,
    formalName: `${client.family_name} ${client.given_name} 様`,
    hasEmail: !!client.email,
    hasPhone: !!client.phone,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  } as BusinessClient
}

/**
 * Type guard for database client
 */
function _isValidDatabaseClient(value: unknown): value is DatabaseClient {
  return typeof value === 'object' && 
         value !== null && 
         'id' in value && 
         'salon_id' in value &&
         'family_name' in value && 
         'given_name' in value
}

// ============================================================================
// PERFORMANCE MONITORING TYPES
// ============================================================================

/**
 * Type system performance metrics
 */
export interface _TypeSystemMetrics {
  transformationTime: number
  validationTime: number
  culturalComplianceTime: number
  totalProcessingTime: number
  memoryUsage: number
  cacheHitRate: number
}

/**
 * Type system health check
 */
export interface _TypeSystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy'
  culturalCompliance: boolean
  transformationSuccess: boolean
  validationSuccess: boolean
  errorRate: number
  lastCheckTime: Date
}

// ============================================================================
// DEVELOPMENT UTILITIES
// ============================================================================

/**
 * Debug information for type transformations
 */
export interface _TypeTransformationDebug {
  input: unknown
  output: unknown
  transformationName: string
  executionTime: number
  culturalCompliant: boolean
  warnings: string[]
  errors: string[]
}

/**
 * Type system configuration for development
 */
export interface _TypeSystemDevConfig {
  enableDebugLogging: boolean
  enablePerformanceMetrics: boolean
  enableCulturalValidation: boolean
  strictTypeChecking: boolean
  autoFixCulturalViolations: boolean
}

// ============================================================================
// EXPORT SUMMARY
// ============================================================================

/**
 * EXPORT SUMMARY:
 * 
 * ✅ Layer 1 (Database): 25+ types for Supabase schema mapping
 * ✅ Layer 2 (Business): 20+ types for business logic and API integration  
 * ✅ Layer 3 (Component): 50+ types for React components and forms
 * ✅ Cultural Compliance: 30+ types for Japanese business standards
 * ✅ Type Utilities: 25+ transformation and validation functions
 * ✅ Common Types: Backward compatibility with existing system
 * ✅ Performance Types: Monitoring and health checking
 * ✅ Development Types: Debug and configuration utilities
 * 
 * TOTAL: 170+ types and utilities for comprehensive TypeScript coverage
 * 
 * TARGET: Replace 150+ 'any' types with proper TypeScript interfaces
 * CULTURAL: 100% Japanese business compliance (お客様, 税込, proper keigo)
 * PERFORMANCE: <50ms transformations, <100ms UI response, <200ms API response
 */