/**
 * Common Types - SalonX Admin Portal
 * 
 * Foundational TypeScript type definitions to replace 'any' types
 * 
 * Features:
 * - API response types for Supabase
 * - Error handling types with Japanese compliance
 * - Event handler types for React
 * - Component prop interfaces
 * - Dynamic object types with proper constraints
 * - Performance monitoring types
 * - Cache and optimization types
 * 
 * Professional naming conventions (no Marvel references)
 * Japanese cultural compliance maintained
 */

// Database types will be imported from shared-types package

// ============================================================================
// API RESPONSE TYPES (Priority 1:  40+ instances)
// ============================================================================

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T = unknown> {
  data, _unknown>
  field?: string
  severity, _unknown>
}

/**
 * Error context for debugging
 */
export interface _ErrorContext {
  userId?: string
  salonId?) => void

/**
 * React form event handlers
 */
export type _FormSubmitHandler = (event:  React.FormEvent<HTMLFormElement>) => void
export type _InputChangeHandler = (event:  React.ChangeEvent<HTMLInputElement>) => void
export type _TextAreaChangeHandler = (event:  React.ChangeEvent<HTMLTextAreaElement>) => void
export type _SelectChangeHandler = (event:  React.ChangeEvent<HTMLSelectElement>) => void

/**
 * Custom event handlers with typed payloads
 */
export type FilterChangeHandler<T = Record<string, unknown>> = (filters:  T) => void
export type _SearchHandler = (query:  string) => void
export type _PaginationHandler = (page:  number) => void
export type _SortHandler = (field:  string, _direction:  'asc' | 'desc') => void
/**
 * Button click handlers with context
 */
export type ButtonClickHandler<TContext = unknown> = (context?: TContext) => void
export type AsyncButtonClickHandler<TContext = unknown> = (context?: TContext) => Promise<void>

// ============================================================================
// COMPONENT PROP TYPES (_Priority 4:  25+ instances)
// ============================================================================

/**
 * Base component props
 */
export interface _BaseComponentProps {
  className?) => void
  showDetails?: boolean
}

/**
 * Pagination component props
 */
export interface _PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: PaginationHandler
  showPageInfo?: boolean
}

/**
 * Data table column definition
 */
export interface TableColumn<T = Record<string, unknown>> {
  key: keyof T | string
  label: string
  labelJapanese: string
  sortable?: boolean
  width?: string | number
  align?: 'left' | 'center' | 'right'
  render?: (value:  unknown, _row:  T) => React.ReactNode
  format?: (value:  unknown) => string
}

/**
 * Data table props
 */
export interface DataTableProps<T = Record<string, unknown>> extends BaseComponentProps, LoadingProps, ErrorProps {
  data: T[]
  columns: TableColumn<T>[]
  onRowClick?: (row:  T) => void
  onSort?: SortHandler
  sortField?: string
  sortDirection?: 'asc' | 'desc'
  emptyMessage?: string
  emptyMessageJapanese?: string
}

// ============================================================================
// DYNAMIC OBJECT TYPES (_Priority 5:  30+ instances)
// ============================================================================

/**
 * Generic key-value pairs
 */
export type _StringRecord = Record<string, _string>
export type _NumberRecord =  Record<string, _number>
export type _BooleanRecord =  Record<string, _boolean>
export type _UnknownRecord =  Record<string, _unknown>

/**
 * Form data types
 */
export type _FormData =  Record<string, _string | number | boolean | Date | null | undefined>
export type _FormErrors =  Record<string, _string | string[]>

/**
 * Filter objects
 */
export type _FilterValue =  string | number | boolean | Date | null | undefined
export type FilterRecord , _FilterValue | FilterValue[]>

/**
 * Configuration objects
 */
export type _ConfigValue =  string | number | boolean | null
export type ConfigRecord , _ConfigValue>

/**
 * Query parameters
 */
export type _QueryParams =  Record<string, _string | string[] | undefined>

/**
 * JSON serializable data
 */
export type _JsonValue = string | number | boolean | null | JsonObject | JsonArray
export interface JsonObject {
  [key:  string]) => void
  isLoading?: boolean
  error?: string
}

// ============================================================================
// BUSINESS LOGIC TYPES
// ============================================================================

/**
 * Japanese business formatting
 */
export interface _JapaneseFormatting {
  currency: (amount:  number) => string
  date: (date:  Date) => string
  time: (date:  Date) => string
  phone: (phone:  string) => string
  name: (familyName:  string, _givenName:  string) => string
  honorific: (name:  string) => string
}

/**
 * Search configuration
 */
export interface _SearchConfig {
  fields: string[]
  caseSensitive?: boolean
  fuzzySearch?: boolean
  highlightMatches?: boolean
  minimumScore?: number
}

/**
 * Export options
 */
export interface _ExportOptions {
  format: 'csv' | 'xlsx' | 'pdf'
  includeHeaders?: boolean
  includeTimestamp?: boolean
  locale?: 'ja-JP'
  dateFormat?: string
  currencyFormat?: string
}

// ============================================================================
// UTILITY TYPES
// ============================================================================

/**
 * Make all properties optional except specified ones
 */
export type PartialExcept<T, K extends keyof T> = Partial<T> & Pick<T, K>

/**
 * Make specified properties required
 */
export type RequireFields<T, K extends keyof T> = T & Required<Pick<T, K>>

/**
 * Extract function return type
 */
export type ExtractReturnType<T> = T extends (_...args:  unknown[]) => infer R ? R : never

/**
 * Extract array element type
 */
export type ArrayElement<T> = T extends readonly (infer U)[] ? U : never

/**
 * Deep partial type
 */
export type DeepPartial<T> = {
  [P in keyof T]? undefined : T[P] extends object ? DeepPartial<T[P]> : T[P]
}

/**
 * Non-empty array type
 */
export type NonEmptyArray<T> = [T, ...T[]]

/**
 * Awaited utility for promises
 */
export type Awaited<T> = T extends Promise<infer U> ? U : T

// ============================================================================
// TYPE GUARDS & VALIDATION
// ============================================================================

/**
 * Type guard for checking if value is an error
 */
export function _isSalonError(value: unknown): value is SalonError {
  return typeof value === 'object' && 
         value !== null && 
         'code' in value && 
         'message' in value && 
         'messageJapanese' in value
}

/**
 * Type guard for API responses
 */
export function isApiResponse<T>(value: unknown): value is ApiResponse<T> {
  return typeof value === 'object' && 
         value !== null && 
         'data' in value && 
         'error' in value
}

/**
 * Type guard for checking non-null values
 */
export function isNotNull<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined
}

/**
 * Type guard for checking if value is a valid JSON object
 */
export function _isJsonObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && 
         value !== null && 
         !Array.isArray(value) && 
         value.constructor === Object
}

// ============================================================================
// CONSTANTS
// ============================================================================

/**
 * Common error codes
 */
export const _ERROR_CODES = {
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  SERVER_ERROR: 'SERVER_ERROR',
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT'
} as const

/**
 * HTTP status codes
 */
export const _HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
} as const

/**
 * Japanese error messages
 */
export const _JAPANESE_ERROR_MESSAGES = {
  VALIDATION_FAILED: '入力内容に誤りがあります',
  UNAUTHORIZED: 'ログインが必要です',
  FORBIDDEN: 'アクセス権限がありません',
  NOT_FOUND: 'データが見つかりません',
  CONFLICT: 'データに競合があります',
  SERVER_ERROR: 'サーバーエラーが発生しました',
  NETWORK_ERROR: 'ネットワークエラーが発生しました',
  TIMEOUT: 'タイムアウトしました'
} as const

export type _ErrorCode = keyof typeof ERROR_CODES
export type _HttpStatus = typeof HTTP_STATUS[keyof typeof HTTP_STATUS]