/**
 * Database Types - Layer 1: Supabase Schema Mapping
 * 
 * Direct mapping from Supabase schema with snake_case to camelCase transformations
 * This layer handles the raw database structure and provides clean TypeScript interfaces
 * 
 * ARCHITECTURE PRINCIPLES:
 * - Direct Supabase schema mapping (snake_case preserved)
 * - Multi-tenant architecture with salon_id isolation
 * - Japanese cultural compliance at data level
 * - Professional naming conventions (NO Marvel references)
 * 
 * PERFORMANCE:  <50ms query execution time target
 * CULTURAL, _unknown> | null
  allergies:  string[] | null
  visit_count, _unknown> | null
  is_active:  boolean
  requires_consultation, _unknown> | null
  new_values:  Record<string, _unknown> | null
  ip_address:  string | null
  user_agent, _unknown>
  is_system:  boolean
  is_encrypted) => DatabaseQueryBuilder<T>
  filter: (column:  keyof T, _operator:  string, _value:  unknown) => DatabaseQueryBuilder<T>
  order: (column:  keyof T, _direction?:  'asc' | 'desc') => DatabaseQueryBuilder<T>
  limit: (count:  number) => DatabaseQueryBuilder<T>
  offset: (count:  number) => DatabaseQueryBuilder<T>
  single: () => Promise<T | null>
  execute: () => Promise<T[]>
}

/**
 * Database insert/update operations
 */
export type DatabaseInsertData<T> = Omit<T, 'id' | 'created_at' | 'updated_at'>
export type DatabaseUpdateData<T> = Partial<Omit<T, 'id' | 'salon_id' | 'created_at' | 'updated_at'>>
/**
 * Multi-tenant query constraints
 */
export interface _TenantConstraint {
  salon_id: string
}

/**
 * RLS (Row Level Security) context
 */
export interface _RLSContext {
  user_id: string
  salon_id: string
  role: string
  permissions: string[]
}

// ============================================================================
// DATABASE RELATIONSHIP TYPES
// ============================================================================

/**
 * Client with related data (appointments, transactions)
 */
export interface DatabaseClientWithRelations extends DatabaseClient {
  appointments?: DatabaseAppointment[]
  transactions?: DatabaseTransaction[]
  total_appointments?: number
  total_revenue?: number
  last_service?: string
}

/**
 * Staff with related data (schedule, performance)
 */
export interface DatabaseStaffWithRelations extends DatabaseStaff {
  schedules?: DatabaseStaffSchedule[]
  appointments?: DatabaseAppointment[]
  total_revenue?: number
  appointment_count?: number
  rating_average?: number
}

/**
 * Appointment with related data (client, staff, service)
 */
export interface DatabaseAppointmentWithRelations extends DatabaseAppointment {
  client?: DatabaseClient
  staff?: DatabaseStaff
  service?: DatabaseService
  transaction?: DatabaseTransaction
}

/**
 * Service with related data (category, pricing)
 */
export interface DatabaseServiceWithRelations extends DatabaseService {
  category?: DatabaseServiceCategory
  appointment_count?: number
  total_revenue?: number
  average_rating?: number
}

/**
 * Product with stock information
 */
export interface DatabaseProductWithStock extends DatabaseProduct {
  recent_movements?: DatabaseInventoryMovement[]
  stock_value?: number
  reorder_needed?: boolean
}

// ============================================================================
// DATABASE METADATA TYPES
// ============================================================================

/**
 * Database table metadata
 */
export interface _TableMetadata {
  table_name: string
  column_count: number
  row_count: number
  size_bytes: number
  last_updated: string
  primary_key: string[]
  indexes: string[]
}

/**
 * Database performance metrics
 */
export interface _DatabasePerformanceMetrics {
  query_name: string
  execution_time_ms: number
  rows_scanned: number
  rows_returned: number
  cache_hit: boolean
  timestamp: string
  salon_id: string
}

/**
 * Database connection info
 */
export interface _DatabaseConnectionInfo {
  host: string
  database: string
  user: string
  ssl: boolean
  pool_size: number
  idle_timeout: number
  connection_timeout: number
}

// ============================================================================
// TYPE EXPORTS
// ============================================================================

/**
 * All database entity types for easy import
 */
export type _DatabaseEntity = 
  | DatabaseSalon
  | DatabaseStaff
  | DatabaseClient
  | DatabaseAppointment
  | DatabaseService
  | DatabaseServiceCategory
  | DatabaseProduct
  | DatabaseInventoryMovement
  | DatabaseTransaction
  | DatabaseTransactionItem
  | DatabaseAuditLog
  | DatabaseSettings
  | DatabaseStaffSchedule

/**
 * Database tables enum for type safety
 */
export const _DATABASE_TABLES = {
  SALONS: 'salons',
  STAFF: 'staff',
  CLIENTS: 'clients', 
  APPOINTMENTS: 'appointments',
  SERVICES: 'services',
  SERVICE_CATEGORIES: 'service_categories',
  PRODUCTS: 'products',
  INVENTORY_MOVEMENTS: 'inventory_movements',
  TRANSACTIONS: 'transactions',
  TRANSACTION_ITEMS: 'transaction_items',
  AUDIT_LOGS: 'audit_logs',
  SETTINGS: 'settings',
  STAFF_SCHEDULES: 'staff_schedules'
} as const

export type _DatabaseTableName = typeof DATABASE_TABLES[keyof typeof DATABASE_TABLES]