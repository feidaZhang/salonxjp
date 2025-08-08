# SalonX Database Abstraction Layer - Technical Architecture Specification

## 📋 Document Metadata

```yaml
document:
  type: "Database Abstraction Architecture"
  version: "1.0.0"
  status: "FINAL"
  created_date: "2024-08-04"
  architect: "System Architecture Specialist"
  purpose: "Flexible database abstraction layer for schema changes while maintaining multi-tenant security"
  target_audience: "Backend Infrastructure Specialist"
```

## 🎯 Executive Summary

This specification defines a flexible database abstraction layer for SalonX Tablet POS that gracefully handles schema changes while maintaining strict multi-tenant security through Row Level Security (RLS). The architecture prioritizes **schema flexibility**, **type safety**, **performance**, and **Japanese cultural compliance** while avoiding the over-engineering anti-patterns identified in previous implementations.

### Core Objectives
1. **Schema Flexibility**: Handle field additions/removals without breaking app functionality
2. **Multi-tenant Security**: Automatic salon_id filtering via RLS policies
3. **Type Safety**: Full TypeScript integration with zero `any` types
4. **Performance**: Optimized queries with proper indexing (<100ms query targets)
5. **Error Handling**: Graceful degradation for missing data and connectivity issues

## 🏗️ Architecture Overview

### 1.1 High-Level Architecture

```mermaid
graph TB
    subgraph "Application Layer"
        TABLET[React Native Tablet]
        ADMIN[Next.js Admin]
    end
    
    subgraph "Database Service Layer"
        ABS[Database Abstraction Service]
        TRANS[Data Transformers]
        CACHE[Query Cache Layer]
        SYNC[Offline Sync Manager]
    end
    
    subgraph "Supabase Backend"
        RLS[Row Level Security]
        TRIGGERS[Database Triggers]
        REALTIME[Realtime Subscriptions]
        POSTGRES[(PostgreSQL)]
    end
    
    TABLET --> ABS
    ADMIN --> ABS
    ABS --> TRANS
    ABS --> CACHE
    ABS --> SYNC
    ABS --> RLS
    RLS --> POSTGRES
    TRIGGERS --> POSTGRES
    REALTIME --> POSTGRES
```

### 1.2 Architecture Principles

```yaml
principles:
  schema_flexibility:
    - "Safe field access with runtime validation"
    - "Backward compatibility through version mapping"
    - "Graceful degradation for missing fields"
    
  multi_tenant_security:
    - "RLS handles all salon_id filtering automatically"
    - "Zero manual tenant filtering in queries"
    - "JWT-based automatic authentication"
    
  type_safety:
    - "Generated types from database schema"
    - "Runtime validation with Zod schemas"
    - "Compile-time query validation"
    
  performance:
    - "Query caching with React Query"
    - "Optimistic updates for UI responsiveness"
    - "Efficient indexing strategy"
    
  japanese_compliance:
    - "Cultural data transformations (名前 formatting)"
    - "Currency handling (¥ without decimals)"
    - "Date formatting (YYYY年MM月DD日)"
```

## 🏛️ Database Service Layer Architecture

### 2.1 Core Service Structure

```typescript
/**
 * Database Service Layer - Main Architecture
 * 
 * Handles all database interactions with schema flexibility,
 * multi-tenant security, and Japanese cultural compliance.
 */

// 1. Base Database Service Interface
interface DatabaseService {
  // Core CRUD operations with automatic RLS
  get<T extends TableName>(table: T, id: string): Promise<TableRow<T> | null>
  list<T extends TableName>(table: T, options?: QueryOptions<T>): Promise<TableRow<T>[]>
  create<T extends TableName>(table: T, data: InsertData<T>): Promise<TableRow<T>>
  update<T extends TableName>(table: T, id: string, data: UpdateData<T>): Promise<TableRow<T>>
  delete<T extends TableName>(table: T, id: string): Promise<void>
  
  // Advanced query operations
  query<T extends TableName>(table: T, builder: QueryBuilder<T>): Promise<TableRow<T>[]>
  count<T extends TableName>(table: T, filters?: FilterOptions<T>): Promise<number>
  aggregate<T extends TableName>(table: T, aggregation: AggregationOptions<T>): Promise<AggregationResult>
  
  // Real-time subscriptions
  subscribe<T extends TableName>(table: T, callback: SubscriptionCallback<T>): Subscription
  
  // Batch operations
  batch(operations: BatchOperation[]): Promise<BatchResult>
  
  // Transaction support
  transaction<R>(callback: (tx: TransactionClient) => Promise<R>): Promise<R>
}

// 2. Type-Safe Query Builder
interface QueryBuilder<T extends TableName> {
  select(fields?: (keyof TableRow<T>)[]): QueryBuilder<T>
  where(field: keyof TableRow<T>, operator: Operator, value: any): QueryBuilder<T>
  orderBy(field: keyof TableRow<T>, direction?: 'asc' | 'desc'): QueryBuilder<T>
  limit(count: number): QueryBuilder<T>
  offset(count: number): QueryBuilder<T>
  join<J extends TableName>(table: J, condition: JoinCondition): QueryBuilder<T>
}

// 3. Schema-Flexible Field Access
interface FieldAccessor<T> {
  get<K extends keyof T>(field: K): T[K] | undefined
  getRequired<K extends keyof T>(field: K): T[K]
  getSafe<K extends keyof T>(field: K, fallback: T[K]): T[K]
  exists<K extends keyof T>(field: K): boolean
}
```

### 2.2 Multi-Tenant Security Integration

```typescript
/**
 * Multi-Tenant Security Layer
 * 
 * Automatic salon_id isolation through RLS policies.
 * No manual filtering needed in application code.
 */

class MultiTenantDatabaseService implements DatabaseService {
  private supabase: SupabaseClient
  private currentSalonId: string | null = null
  
  constructor(supabase: SupabaseClient) {
    this.supabase = supabase
    this.initializeAuth()
  }
  
  private async initializeAuth(): Promise<void> {
    // Get current user's salon_id from JWT claims
    const { data: { user } } = await this.supabase.auth.getUser()
    
    if (user?.app_metadata?.salon_id) {
      this.currentSalonId = user.app_metadata.salon_id
    }
  }
  
  // All queries automatically filtered by RLS
  async list<T extends TableName>(
    table: T, 
    options: QueryOptions<T> = {}
  ): Promise<TableRow<T>[]> {
    const query = this.supabase
      .from(table)
      .select(options.select || '*')
      // NO manual salon_id filtering - RLS handles this!
    
    if (options.where) {
      for (const [field, operator, value] of options.where) {
        query.filter(field as string, operator, value)
      }
    }
    
    if (options.orderBy) {
      query.order(options.orderBy.field as string, { 
        ascending: options.orderBy.direction !== 'desc' 
      })
    }
    
    if (options.limit) {
      query.limit(options.limit)
    }
    
    const { data, error } = await query
    
    if (error) {
      throw new DatabaseError(`Failed to list ${table}`, error)
    }
    
    return data || []
  }
  
  // Create with automatic salon_id injection
  async create<T extends TableName>(
    table: T, 
    data: InsertData<T>
  ): Promise<TableRow<T>> {
    if (!this.currentSalonId) {
      throw new AuthenticationError('No salon context available')
    }
    
    // Automatically inject salon_id for multi-tenant tables
    const insertData = {
      ...data,
      salon_id: this.currentSalonId
    } as InsertData<T>
    
    const { data: result, error } = await this.supabase
      .from(table)
      .insert(insertData)
      .select()
      .single()
    
    if (error) {
      throw new DatabaseError(`Failed to create ${table}`, error)
    }
    
    return result
  }
}
```

### 2.3 Schema-Flexible Data Access

```typescript
/**
 * Schema-Flexible Field Access
 * 
 * Handles field additions/removals gracefully with type safety.
 */

class SchemaFlexibleAccessor<T extends Record<string, any>> implements FieldAccessor<T> {
  constructor(private data: T) {}
  
  // Safe field access with undefined fallback
  get<K extends keyof T>(field: K): T[K] | undefined {
    return this.data?.[field]
  }
  
  // Required field access with runtime validation
  getRequired<K extends keyof T>(field: K): T[K] {
    const value = this.data?.[field]
    if (value === undefined || value === null) {
      throw new SchemaValidationError(`Required field '${String(field)}' is missing`)
    }
    return value
  }
  
  // Safe field access with fallback value
  getSafe<K extends keyof T>(field: K, fallback: T[K]): T[K] {
    const value = this.data?.[field]
    return value !== undefined ? value : fallback
  }
  
  // Check if field exists
  exists<K extends keyof T>(field: K): boolean {
    return this.data?.[field] !== undefined
  }
  
  // Transform data with schema migration
  transform<R>(transformer: DataTransformer<T, R>): R {
    return transformer.transform(this.data)
  }
}

// Usage Example - Client Data Access
class ClientAccessor extends SchemaFlexibleAccessor<Client> {
  // Japanese name formatting with cultural compliance
  get displayName(): string {
    const familyName = this.getSafe('name', '')
    const givenName = this.getSafe('name_kana', '')
    return `${familyName} ${givenName}`.trim()
  }
  
  get formalName(): string {
    return `${this.displayName} 様` // Always use お客様 honorific
  }
  
  // Phone formatting with Japanese standards
  get formattedPhone(): string | null {
    const phone = this.get('phone')
    if (!phone) return null
    
    // Format as XXX-XXXX-XXXX
    return phone.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
  }
  
  // Age calculation from birthday
  get age(): number | null {
    const birthday = this.get('birthday')
    if (!birthday) return null
    
    const today = new Date()
    const birthDate = new Date(birthday)
    let age = today.getFullYear() - birthDate.getFullYear()
    
    if (today.getMonth() < birthDate.getMonth() || 
        (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }
  
  // Address formatting for Japanese addresses
  get fullAddress(): string {
    const postalCode = this.get('postal_code')
    const address = this.get('address')
    
    if (!address) return ''
    
    return postalCode ? `〒${postalCode} ${address}` : address
  }
}
```

## 🔄 Type Mapping Strategy

### 3.1 Three-Layer Type System

```typescript
/**
 * Clean 3-Layer Type Architecture
 * 
 * Avoids the over-engineering of 11+ layer systems from previous implementation.
 */

// Layer 1: Database Types (Direct Supabase mapping)
export type DatabaseClient = Database['public']['Tables']['clients']['Row']
export type DatabaseInsertClient = Database['public']['Tables']['clients']['Insert']
export type DatabaseUpdateClient = Database['public']['Tables']['clients']['Update']

// Layer 2: Business Types (camelCase transformations)
export interface BusinessClient {
  id: string
  salonId: string
  name: string
  nameKana?: string
  phone?: string
  email?: string
  birthday?: Date
  gender?: 'male' | 'female' | 'other'
  postalCode?: string
  address?: string
  notes?: string
  tags?: string[]
  isWalkIn: boolean
  settings: Record<string, any>
  createdAt: Date
  updatedAt: Date
  createdBy?: string
}

// Layer 3: UI Types (Forms and views)
export interface ClientFormData {
  name: string
  nameKana?: string
  phone?: string
  email?: string
  birthday?: string // ISO date string for forms
  gender?: 'male' | 'female' | 'other'
  postalCode?: string
  address?: string
  notes?: string
  tags?: string[]
}

export interface ClientListItem {
  id: string
  displayName: string
  formalName: string
  phone?: string
  formattedPhone?: string
  age?: number
  lastVisit?: Date
  totalVisits: number
  totalSpent: number
}

// Type Transformers for conversion between layers
class ClientTransformer {
  // Database -> Business
  static toBusinessClient(dbClient: DatabaseClient): BusinessClient {
    return {
      id: dbClient.id,
      salonId: dbClient.salon_id,
      name: dbClient.name,
      nameKana: dbClient.name_kana || undefined,
      phone: dbClient.phone || undefined,
      email: dbClient.email || undefined,
      birthday: dbClient.birthday ? new Date(dbClient.birthday) : undefined,
      gender: dbClient.gender || undefined,
      postalCode: dbClient.postal_code || undefined,
      address: dbClient.address || undefined,
      notes: dbClient.notes || undefined,
      tags: dbClient.tags || undefined,
      isWalkIn: dbClient.is_walk_in,
      settings: dbClient.settings as Record<string, any>,
      createdAt: new Date(dbClient.created_at),
      updatedAt: new Date(dbClient.updated_at),
      createdBy: dbClient.created_by || undefined
    }
  }
  
  // Business -> Database Insert
  static toDatabaseInsert(businessClient: Partial<BusinessClient>): DatabaseInsertClient {
    return {
      salon_id: businessClient.salonId!,
      name: businessClient.name!,
      name_kana: businessClient.nameKana || null,
      phone: businessClient.phone || null,
      email: businessClient.email || null,
      birthday: businessClient.birthday?.toISOString().split('T')[0] || null,
      gender: businessClient.gender || null,
      postal_code: businessClient.postalCode || null,
      address: businessClient.address || null,
      notes: businessClient.notes || null,
      tags: businessClient.tags || null,
      is_walk_in: businessClient.isWalkIn || false,
      settings: businessClient.settings || {}
    }
  }
  
  // Business -> UI List Item
  static toListItem(businessClient: BusinessClient, stats?: ClientStats): ClientListItem {
    const accessor = new ClientAccessor(businessClient as any)
    
    return {
      id: businessClient.id,
      displayName: accessor.displayName,
      formalName: accessor.formalName,
      phone: businessClient.phone,
      formattedPhone: accessor.formattedPhone,
      age: accessor.age,
      lastVisit: stats?.lastVisit,
      totalVisits: stats?.totalVisits || 0,
      totalSpent: stats?.totalSpent || 0
    }
  }
}
```

### 3.2 Schema Versioning Strategy

```typescript
/**
 * Schema Versioning for Backward Compatibility
 * 
 * Handles schema changes gracefully without breaking existing code.
 */

interface SchemaVersion {
  version: string
  compatibleWith: string[]
  migrations: SchemaMigration[]
}

interface SchemaMigration {
  field: string
  action: 'add' | 'remove' | 'rename' | 'typeChange'
  from?: string
  to?: string
  defaultValue?: any
  transformer?: (value: any) => any
}

class SchemaVersionManager {
  private static readonly CURRENT_VERSION = '1.0.0'
  private static readonly SCHEMA_VERSIONS: Record<string, SchemaVersion> = {
    '1.0.0': {
      version: '1.0.0',
      compatibleWith: ['0.9.0'],
      migrations: [
        {
          field: 'name_kana',
          action: 'add',
          defaultValue: null
        },
        {
          field: 'customer_id',
          action: 'rename',
          from: 'customer_id',
          to: 'client_id'
        }
      ]
    }
  }
  
  static migrateData<T>(data: any, fromVersion: string, toVersion: string = this.CURRENT_VERSION): T {
    const versionPath = this.getVersionPath(fromVersion, toVersion)
    
    let migratedData = { ...data }
    
    for (const version of versionPath) {
      const schema = this.SCHEMA_VERSIONS[version]
      
      for (const migration of schema.migrations) {
        migratedData = this.applyMigration(migratedData, migration)
      }
    }
    
    return migratedData as T
  }
  
  private static applyMigration(data: any, migration: SchemaMigration): any {
    const result = { ...data }
    
    switch (migration.action) {
      case 'add':
        if (!(migration.field in result)) {
          result[migration.field] = migration.defaultValue
        }
        break
        
      case 'remove':
        delete result[migration.field]
        break
        
      case 'rename':
        if (migration.from && migration.to && migration.from in result) {
          result[migration.to] = result[migration.from]
          delete result[migration.from]
        }
        break
        
      case 'typeChange':
        if (migration.field in result && migration.transformer) {
          result[migration.field] = migration.transformer(result[migration.field])
        }
        break
    }
    
    return result
  }
}
```

## 🔍 Query Builder Patterns

### 4.1 Type-Safe Query Construction

```typescript
/**
 * Type-Safe Query Builder
 * 
 * Provides compile-time validation for database queries
 * while maintaining schema flexibility.
 */

class TypedQueryBuilder<T extends TableName> {
  private tableName: T
  private selectFields: (keyof TableRow<T>)[] = []
  private whereConditions: WhereCondition[] = []
  private orderByClause?: OrderByClause<T>
  private limitValue?: number
  private offsetValue?: number
  
  constructor(tableName: T) {
    this.tableName = tableName
  }
  
  select<K extends keyof TableRow<T>>(...fields: K[]): TypedQueryBuilder<T> {
    this.selectFields = fields
    return this
  }
  
  where<K extends keyof TableRow<T>>(
    field: K, 
    operator: ComparisonOperator, 
    value: TableRow<T>[K]
  ): TypedQueryBuilder<T> {
    this.whereConditions.push({ field: field as string, operator, value })
    return this
  }
  
  orderBy<K extends keyof TableRow<T>>(
    field: K, 
    direction: 'asc' | 'desc' = 'asc'
  ): TypedQueryBuilder<T> {
    this.orderByClause = { field: field as string, direction }
    return this
  }
  
  limit(count: number): TypedQueryBuilder<T> {
    this.limitValue = count
    return this
  }
  
  offset(count: number): TypedQueryBuilder<T> {
    this.offsetValue = count
    return this
  }
  
  // Execute query with automatic RLS filtering
  async execute(): Promise<TableRow<T>[]> {
    const supabase = getSupabaseClient()
    
    let query = supabase
      .from(this.tableName)
      .select(this.selectFields.length > 0 ? this.selectFields.join(',') : '*')
    
    // Apply where conditions
    for (const condition of this.whereConditions) {
      query = query.filter(condition.field, condition.operator, condition.value)
    }
    
    // Apply ordering
    if (this.orderByClause) {
      query = query.order(this.orderByClause.field, { 
        ascending: this.orderByClause.direction === 'asc' 
      })
    }
    
    // Apply pagination
    if (this.limitValue) {
      query = query.limit(this.limitValue)
    }
    
    if (this.offsetValue) {
      query = query.range(this.offsetValue, this.offsetValue + (this.limitValue || 50))
    }
    
    const { data, error } = await query
    
    if (error) {
      throw new DatabaseError(`Query failed for ${this.tableName}`, error)
    }
    
    return data || []
  }
}

// Usage Examples
class ClientQueries {
  // Search clients by name with pagination
  static searchByName(searchTerm: string, page: number = 0, pageSize: number = 20) {
    return new TypedQueryBuilder('clients')
      .select('id', 'name', 'name_kana', 'phone', 'email')
      .where('name', 'ilike', `%${searchTerm}%`)
      .orderBy('name', 'asc')
      .limit(pageSize)
      .offset(page * pageSize)
      .execute()
  }
  
  // Get walk-in clients for today
  static getTodayWalkIns() {
    const today = new Date().toISOString().split('T')[0]
    
    return new TypedQueryBuilder('clients')
      .select('id', 'name', 'phone', 'created_at')
      .where('is_walk_in', 'eq', true)
      .where('created_at', 'gte', `${today} 00:00:00`)
      .where('created_at', 'lte', `${today} 23:59:59`)
      .orderBy('created_at', 'desc')
      .execute()
  }
  
  // Get clients with recent appointments
  static getRecentClients(days: number = 30) {
    return new TypedQueryBuilder('clients')
      .select('id', 'name', 'phone', 'updated_at')
      .where('updated_at', 'gte', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
      .orderBy('updated_at', 'desc')
      .limit(50)
      .execute()
  }
}
```

### 4.2 Common Query Patterns

```typescript
/**
 * Optimized Query Patterns for Common Operations
 * 
 * Pre-built queries for frequent operations with performance optimization.
 */

class OptimizedQueries {
  // Dashboard data with single query
  static async getDashboardData(date: string): Promise<DashboardData> {
    const supabase = getSupabaseClient()
    
    // Use stored procedure for complex dashboard query
    const { data, error } = await supabase
      .rpc('get_dashboard_data', { target_date: date })
    
    if (error) {
      throw new DatabaseError('Failed to load dashboard data', error)
    }
    
    return data
  }
  
  // Appointment calendar with staff and client info
  static async getAppointmentCalendar(startDate: string, endDate: string): Promise<CalendarAppointment[]> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from('appointments')
      .select(`
        id,
        start_time,
        end_time,
        status,
        notes,
        clients:client_id (
          id,
          name,
          phone
        ),
        users:staff_id (
          id,
          name
        ),
        appointment_services (
          service_id,
          price,
          duration_minutes,
          services:service_id (
            name,
            color
          )
        )
      `)
      .gte('start_time', startDate)
      .lte('start_time', endDate)
      .order('start_time')
    
    if (error) {
      throw new DatabaseError('Failed to load calendar appointments', error)
    }
    
    return data?.map(apt => ({
      id: apt.id,
      startTime: new Date(apt.start_time),
      endTime: new Date(apt.end_time),
      status: apt.status,
      notes: apt.notes,
      client: apt.clients ? {
        id: apt.clients.id,
        name: apt.clients.name,
        phone: apt.clients.phone
      } : null,
      staff: apt.users ? {
        id: apt.users.id,
        name: apt.users.name
      } : null,
      services: apt.appointment_services?.map(svc => ({
        id: svc.service_id,
        name: svc.services?.name || '',
        price: svc.price,
        duration: svc.duration_minutes,
        color: svc.services?.color
      })) || []
    })) || []
  }
  
  // Inventory with low stock alerts
  static async getLowStockItems(): Promise<LowStockItem[]> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from('inventory')
      .select(`
        id,
        current_stock,
        minimum_stock,
        products:product_id (
          id,
          name,
          retail_price
        )
      `)
      .filter('current_stock', 'lte', 'minimum_stock')
      .order('current_stock')
    
    if (error) {
      throw new DatabaseError('Failed to load low stock items', error)
    }
    
    return data?.map(item => ({
      id: item.id,
      productId: item.products?.id || '',
      productName: item.products?.name || '',
      currentStock: item.current_stock,
      minimumStock: item.minimum_stock,
      retailPrice: item.products?.retail_price || 0,
      stockDifference: item.current_stock - item.minimum_stock
    })) || []
  }
}
```

## 🔄 Migration & Schema Evolution

### 5.1 Migration Strategy

```typescript
/**
 * Database Migration Strategy
 * 
 * Handles schema changes with zero-downtime deployments
 * and backward compatibility.
 */

interface MigrationStep {
  version: string
  description: string
  sql: string[]
  rollback: string[]
  dataTransform?: (data: any) => any
}

class MigrationManager {
  private static migrations: MigrationStep[] = [
    {
      version: '1.1.0',
      description: 'Add client preferences field',
      sql: [
        'ALTER TABLE clients ADD COLUMN preferences JSONB DEFAULT \'{}\'',
        'CREATE INDEX idx_clients_preferences ON clients USING gin(preferences)'
      ],
      rollback: [
        'DROP INDEX IF EXISTS idx_clients_preferences',
        'ALTER TABLE clients DROP COLUMN IF EXISTS preferences'
      ]
    },
    {
      version: '1.2.0',
      description: 'Add service booking limits',
      sql: [
        'ALTER TABLE services ADD COLUMN max_bookings_per_day INTEGER DEFAULT NULL',
        'ALTER TABLE services ADD COLUMN advance_booking_days INTEGER DEFAULT 30'
      ],
      rollback: [
        'ALTER TABLE services DROP COLUMN IF EXISTS advance_booking_days',
        'ALTER TABLE services DROP COLUMN IF EXISTS max_bookings_per_day'
      ]
    }
  ]
  
  static async getCurrentVersion(): Promise<string> {
    const supabase = getSupabaseClient()
    
    const { data, error } = await supabase
      .from('salon_settings')
      .select('setting_value')
      .eq('setting_key', 'schema_version')
      .single()
    
    if (error || !data) {
      return '1.0.0' // Default version
    }
    
    return data.setting_value as string
  }
  
  static async applyMigrations(): Promise<void> {
    const currentVersion = await this.getCurrentVersion()
    const pendingMigrations = this.migrations.filter(
      m => this.isVersionNewer(m.version, currentVersion)
    )
    
    for (const migration of pendingMigrations) {
      await this.applyMigration(migration)
    }
  }
  
  private static async applyMigration(migration: MigrationStep): Promise<void> {
    const supabase = getSupabaseClient()
    
    try {
      // Execute SQL statements
      for (const sql of migration.sql) {
        const { error } = await supabase.rpc('execute_sql', { query: sql })
        if (error) throw error
      }
      
      // Update schema version
      await supabase
        .from('salon_settings')
        .upsert({
          setting_key: 'schema_version',
          setting_value: migration.version,
          setting_type: 'system'
        })
      
      console.log(`Migration ${migration.version} applied successfully`)
      
    } catch (error) {
      console.error(`Migration ${migration.version} failed:`, error)
      
      // Attempt rollback
      for (const rollbackSql of migration.rollback.reverse()) {
        try {
          await supabase.rpc('execute_sql', { query: rollbackSql })
        } catch (rollbackError) {
          console.error('Rollback failed:', rollbackError)
        }
      }
      
      throw new MigrationError(`Migration ${migration.version} failed and rolled back`)
    }
  }
}
```

### 5.2 Schema Change Detection

```typescript
/**
 * Schema Change Detection
 * 
 * Automatically detects schema changes and handles them gracefully
 * in production environments.
 */

class SchemaChangeDetector {
  private static knownTables: Set<string> = new Set()
  private static knownFields: Map<string, Set<string>> = new Map()
  
  static async detectChanges(): Promise<SchemaChanges> {
    const supabase = getSupabaseClient()
    
    // Get current schema from information_schema
    const { data: tables, error } = await supabase
      .rpc('get_table_schema')
    
    if (error) {
      throw new DatabaseError('Failed to detect schema changes', error)
    }
    
    const changes: SchemaChanges = {
      newTables: [],
      removedTables: [],
      modifiedTables: []
    }
    
    const currentTables = new Set(tables.map(t => t.table_name))
    
    // Detect new tables
    for (const tableName of currentTables) {
      if (!this.knownTables.has(tableName)) {
        changes.newTables.push(tableName)
      }
    }
    
    // Detect removed tables
    for (const tableName of this.knownTables) {
      if (!currentTables.has(tableName)) {
        changes.removedTables.push(tableName)
      }
    }
    
    // Detect field changes
    for (const table of tables) {
      const currentFields = new Set(table.columns.map(c => c.column_name))
      const knownFields = this.knownFields.get(table.table_name) || new Set()
      
      const newFields = [...currentFields].filter(f => !knownFields.has(f))
      const removedFields = [...knownFields].filter(f => !currentFields.has(f))
      
      if (newFields.length > 0 || removedFields.length > 0) {
        changes.modifiedTables.push({
          tableName: table.table_name,
          newFields,
          removedFields
        })
      }
    }
    
    // Update known schema state
    this.updateKnownSchema(tables)
    
    return changes
  }
  
  private static updateKnownSchema(tables: any[]): void {
    this.knownTables.clear()
    this.knownFields.clear()
    
    for (const table of tables) {
      this.knownTables.add(table.table_name)
      this.knownFields.set(
        table.table_name, 
        new Set(table.columns.map(c => c.column_name))
      )
    }
  }
}
```

## 🎌 Japanese Data Handling

### 6.1 Cultural Data Transformations

```typescript
/**
 * Japanese Cultural Compliance
 * 
 * Handles Japanese-specific data formatting, validation,
 * and cultural requirements throughout the system.
 */

class JapaneseDataTransformer {
  // Customer name formatting with proper honorifics
  static formatCustomerName(familyName: string, givenName?: string): {
    display: string
    formal: string
    kana?: string
  } {
    const displayName = givenName ? `${familyName} ${givenName}` : familyName
    const formalName = `${displayName} 様` // Always use 様 honorific
    
    return {
      display: displayName.trim(),
      formal: formalName,
      kana: undefined // TODO: Add kana conversion if needed
    }
  }
  
  // Japanese address formatting
  static formatAddress(address: {
    postalCode?: string
    prefecture?: string
    city?: string
    addressLine1?: string
    addressLine2?: string
  }): string {
    const parts: string[] = []
    
    if (address.postalCode) {
      parts.push(`〒${address.postalCode}`)
    }
    
    if (address.prefecture) {
      parts.push(address.prefecture)
    }
    
    if (address.city) {
      parts.push(address.city)
    }
    
    if (address.addressLine1) {
      parts.push(address.addressLine1)
    }
    
    if (address.addressLine2) {
      parts.push(address.addressLine2)
    }
    
    return parts.join(' ')
  }
  
  // Phone number formatting (Japanese standard)
  static formatPhoneNumber(phone: string): string | null {
    if (!phone) return null
    
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '')
    
    // Format as XXX-XXXX-XXXX for mobile or XX-XXXX-XXXX for landline
    if (digits.length === 11) {
      return digits.replace(/(\d{3})(\d{4})(\d{4})/, '$1-$2-$3')
    } else if (digits.length === 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{4})/, '$1-$2-$3')
    }
    
    return phone // Return original if format doesn't match
  }
  
  // Date formatting (Japanese style)
  static formatDate(date: Date | string, style: 'short' | 'long' = 'short'): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    
    const year = dateObj.getFullYear()
    const month = dateObj.getMonth() + 1
    const day = dateObj.getDate()
    
    if (style === 'long') {
      return `${year}年${month}月${day}日`
    }
    
    return `${year}/${month.toString().padStart(2, '0')}/${day.toString().padStart(2, '0')}`
  }
  
  // Currency formatting (Japanese Yen)
  static formatCurrency(amount: number): string {
    return `¥${amount.toLocaleString('ja-JP')}`
  }
  
  // Tax calculation (Japanese consumption tax)
  static calculateTax(amount: number, taxRate: number = 0.10): {
    subtotal: number
    tax: number
    total: number
    formatted: {
      subtotal: string
      tax: string
      total: string
    }
  } {
    const subtotal = Math.round(amount)
    const tax = Math.round(subtotal * taxRate)
    const total = subtotal + tax
    
    return {
      subtotal,
      tax,
      total,
      formatted: {
        subtotal: this.formatCurrency(subtotal),
        tax: this.formatCurrency(tax),
        total: this.formatCurrency(total)
      }
    }
  }
  
  // Business hours formatting
  static formatBusinessHours(hours: Record<string, { open: string; close: string }>): string {
    const dayNames = ['月', '火', '水', '木', '金', '土', '日']
    const englishDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    
    const formatted: string[] = []
    
    for (let i = 0; i < englishDays.length; i++) {
      const day = englishDays[i]
      const dayName = dayNames[i]
      
      if (hours[day]) {
        formatted.push(`${dayName}: ${hours[day].open}-${hours[day].close}`)
      } else {
        formatted.push(`${dayName}: 定休日`)
      }
    }
    
    return formatted.join('\n')
  }
}

// Japanese validation utilities
class JapaneseValidation {
  // Postal code validation (Japanese format)
  static isValidPostalCode(postalCode: string): boolean {
    return /^\d{3}-\d{4}$/.test(postalCode)
  }
  
  // Phone number validation (Japanese format)
  static isValidPhoneNumber(phone: string): boolean {
    const digits = phone.replace(/\D/g, '')
    return digits.length === 10 || digits.length === 11
  }
  
  // Name validation (Japanese characters)
  static isValidJapaneseName(name: string): boolean {
    // Allow hiragana, katakana, kanji, and basic punctuation
    return /^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3000-\u303F\s]+$/.test(name)
  }
  
  // Email validation with Japanese domain support
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }
}
```

## 🔄 Real-time Subscription Management

### 7.1 Real-time Data Sync

```typescript
/**
 * Real-time Subscription Manager
 * 
 * Manages Supabase real-time subscriptions with automatic
 * reconnection and conflict resolution.
 */

class RealtimeSubscriptionManager {
  private subscriptions: Map<string, RealtimeChannel> = new Map()
  private reconnectAttempts: Map<string, number> = new Map()
  private maxReconnectAttempts = 5
  
  // Subscribe to table changes with automatic salon filtering
  subscribeToTable<T extends TableName>(
    table: T,
    callback: (payload: RealtimePayload<T>) => void,
    options: SubscriptionOptions = {}
  ): string {
    const supabase = getSupabaseClient()
    const subscriptionId = `${table}_${Date.now()}`
    
    const channel = supabase
      .channel(`${table}:changes`)
      .on(
        'postgres_changes',
        {
          event: options.event || '*',
          schema: 'public',
          table: table,
          // RLS automatically filters by salon_id
        },
        (payload) => {
          try {
            const transformedPayload = this.transformRealtimePayload(payload)
            callback(transformedPayload)
          } catch (error) {
            console.error(`Error processing realtime payload for ${table}:`, error)
          }
        }
      )
      .subscribe((status) => {
        console.log(`Subscription ${subscriptionId} status:`, status)
        
        if (status === 'CLOSED') {
          this.handleDisconnection(subscriptionId, table, callback, options)
        } else if (status === 'SUBSCRIBED') {
          this.reconnectAttempts.set(subscriptionId, 0)
        }
      })
    
    this.subscriptions.set(subscriptionId, channel)
    
    return subscriptionId
  }
  
  // Unsubscribe from real-time updates
  unsubscribe(subscriptionId: string): void {
    const channel = this.subscriptions.get(subscriptionId)
    
    if (channel) {
      channel.unsubscribe()
      this.subscriptions.delete(subscriptionId)
      this.reconnectAttempts.delete(subscriptionId)
    }
  }
  
  // Handle disconnection with exponential backoff
  private async handleDisconnection<T extends TableName>(
    subscriptionId: string,
    table: T,
    callback: (payload: RealtimePayload<T>) => void,
    options: SubscriptionOptions
  ): Promise<void> {
    const attempts = this.reconnectAttempts.get(subscriptionId) || 0
    
    if (attempts >= this.maxReconnectAttempts) {
      console.error(`Max reconnection attempts reached for ${subscriptionId}`)
      return
    }
    
    this.reconnectAttempts.set(subscriptionId, attempts + 1)
    
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s
    const delay = Math.pow(2, attempts) * 1000
    
    setTimeout(() => {
      console.log(`Attempting to reconnect ${subscriptionId} (attempt ${attempts + 1})`)
      this.subscribeToTable(table, callback, options)
    }, delay)
  }
  
  // Transform realtime payload to business objects
  private transformRealtimePayload<T extends TableName>(
    payload: PostgrestResponse
  ): RealtimePayload<T> {
    return {
      eventType: payload.eventType as RealtimeEventType,
      old: payload.old ? this.transformRecord(payload.old) : null,
      new: payload.new ? this.transformRecord(payload.new) : null,
      table: payload.table as T,
      timestamp: new Date()
    }
  }
  
  private transformRecord(record: any): any {
    // Apply Japanese cultural transformations
    if (record.name && record.name_kana) {
      record._displayName = JapaneseDataTransformer.formatCustomerName(
        record.name, 
        record.name_kana
      ).formal
    }
    
    if (record.phone) {
      record._formattedPhone = JapaneseDataTransformer.formatPhoneNumber(record.phone)
    }
    
    // Convert timestamp fields
    const timestampFields = ['created_at', 'updated_at', 'start_time', 'end_time']
    for (const field of timestampFields) {
      if (record[field]) {
        record[field] = new Date(record[field])
      }
    }
    
    return record
  }
}

// Usage examples for common subscriptions
class CommonSubscriptions {
  private subscriptionManager = new RealtimeSubscriptionManager()
  
  // Subscribe to appointment changes for today
  subscribeToTodayAppointments(callback: (appointments: Appointment[]) => void): string {
    return this.subscriptionManager.subscribeToTable(
      'appointments',
      (payload) => {
        if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
          const appointment = payload.new
          const today = new Date().toISOString().split('T')[0]
          
          if (appointment?.start_time?.startsWith(today)) {
            // Refresh appointments list
            this.refreshTodayAppointments(callback)
          }
        }
      },
      { event: '*' }
    )
  }
  
  // Subscribe to low inventory alerts
  subscribeToInventoryAlerts(callback: (alerts: InventoryAlert[]) => void): string {
    return this.subscriptionManager.subscribeToTable(
      'inventory',
      (payload) => {
        if (payload.eventType === 'UPDATE' && payload.new) {
          const inventory = payload.new
          
          if (inventory.current_stock <= inventory.minimum_stock) {
            callback([{
              productId: inventory.product_id,
              currentStock: inventory.current_stock,
              minimumStock: inventory.minimum_stock,
              severity: this.getAlertSeverity(inventory.current_stock, inventory.minimum_stock)
            }])
          }
        }
      }
    )
  }
  
  private async refreshTodayAppointments(callback: (appointments: Appointment[]) => void): Promise<void> {
    try {
      const appointments = await OptimizedQueries.getAppointmentCalendar(
        new Date().toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      )
      callback(appointments)
    } catch (error) {
      console.error('Failed to refresh appointments:', error)
    }
  }
  
  private getAlertSeverity(current: number, minimum: number): 'low' | 'medium' | 'high' {
    const ratio = current / minimum
    
    if (ratio <= 0.25) return 'high'
    if (ratio <= 0.5) return 'medium'
    return 'low'
  }
}
```

## 🔄 Offline Sync & Queue Management

### 8.1 Offline Sync Strategy

```typescript
/**
 * Offline Sync Queue Manager
 * 
 * Handles offline data operations with automatic sync
 * when connectivity is restored.
 */

interface QueuedOperation {
  id: string
  operation: 'create' | 'update' | 'delete'
  table: string
  data: any
  timestamp: Date
  retryCount: number
  maxRetries: number
}

class OfflineSyncManager {
  private queue: QueuedOperation[] = []
  private isOnline: boolean = true
  private syncInProgress: boolean = false
  private maxQueueSize: number = 1000
  
  constructor() {
    this.initializeNetworkDetection()
    this.loadQueueFromStorage()
  }
  
  // Queue an operation for offline sync
  async queueOperation(
    operation: 'create' | 'update' | 'delete',
    table: string,
    data: any
  ): Promise<void> {
    const queuedOp: QueuedOperation = {
      id: `${operation}_${table}_${Date.now()}_${Math.random()}`,
      operation,
      table,
      data,
      timestamp: new Date(),
      retryCount: 0,
      maxRetries: 3
    }
    
    this.queue.push(queuedOp)
    
    // Limit queue size
    if (this.queue.length > this.maxQueueSize) {
      this.queue.shift() // Remove oldest operation
    }
    
    await this.saveQueueToStorage()
    
    // Try to sync immediately if online
    if (this.isOnline) {
      this.processSyncQueue()
    }
  }
  
  // Process the sync queue when back online
  async processSyncQueue(): Promise<void> {
    if (this.syncInProgress || !this.isOnline || this.queue.length === 0) {
      return
    }
    
    this.syncInProgress = true
    
    try {
      const processedOperations: string[] = []
      
      for (const operation of this.queue) {
        try {
          await this.executeOperation(operation)
          processedOperations.push(operation.id)
        } catch (error) {
          console.error(`Failed to sync operation ${operation.id}:`, error)
          
          operation.retryCount++
          
          if (operation.retryCount >= operation.maxRetries) {
            console.error(`Max retries exceeded for operation ${operation.id}`)
            processedOperations.push(operation.id) // Remove from queue
          }
        }
      }
      
      // Remove processed operations from queue
      this.queue = this.queue.filter(op => !processedOperations.includes(op.id))
      await this.saveQueueToStorage()
      
    } finally {
      this.syncInProgress = false
    }
  }
  
  private async executeOperation(operation: QueuedOperation): Promise<void> {
    const supabase = getSupabaseClient()
    
    switch (operation.operation) {
      case 'create':
        const { error: createError } = await supabase
          .from(operation.table)
          .insert(operation.data)
        
        if (createError) throw createError
        break
        
      case 'update':
        const { error: updateError } = await supabase
          .from(operation.table)
          .update(operation.data)
          .eq('id', operation.data.id)
        
        if (updateError) throw updateError
        break
        
      case 'delete':
        const { error: deleteError } = await supabase
          .from(operation.table)
          .delete()
          .eq('id', operation.data.id)
        
        if (deleteError) throw deleteError
        break
    }
  }
  
  private initializeNetworkDetection(): void {
    // For React Native
    if (typeof window !== 'undefined' && 'navigator' in window) {
      window.addEventListener('online', () => {
        this.isOnline = true
        console.log('Back online - processing sync queue')
        this.processSyncQueue()
      })
      
      window.addEventListener('offline', () => {
        this.isOnline = false
        console.log('Gone offline - queuing operations')
      })
      
      this.isOnline = navigator.onLine
    }
  }
  
  private async saveQueueToStorage(): Promise<void> {
    try {
      const queueData = JSON.stringify(this.queue)
      
      // For React Native
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('salonx_sync_queue', queueData)
      }
      
      // For React Native with AsyncStorage
      if (typeof require !== 'undefined') {
        try {
          const AsyncStorage = require('@react-native-async-storage/async-storage')
          await AsyncStorage.setItem('salonx_sync_queue', queueData)
        } catch (error) {
          // AsyncStorage not available
        }
      }
    } catch (error) {
      console.error('Failed to save sync queue:', error)
    }
  }
  
  private async loadQueueFromStorage(): Promise<void> {
    try {
      let queueData: string | null = null
      
      // For React Native
      if (typeof localStorage !== 'undefined') {
        queueData = localStorage.getItem('salonx_sync_queue')
      }
      
      // For React Native with AsyncStorage
      if (!queueData && typeof require !== 'undefined') {
        try {
          const AsyncStorage = require('@react-native-async-storage/async-storage')
          queueData = await AsyncStorage.getItem('salonx_sync_queue')
        } catch (error) {
          // AsyncStorage not available
        }
      }
      
      if (queueData) {
        this.queue = JSON.parse(queueData).map((op: any) => ({
          ...op,
          timestamp: new Date(op.timestamp)
        }))
        
        console.log(`Loaded ${this.queue.length} operations from sync queue`)
      }
    } catch (error) {
      console.error('Failed to load sync queue:', error)
      this.queue = []
    }
  }
  
  // Get queue status for UI
  getQueueStatus(): {
    pendingOperations: number
    isOnline: boolean
    syncInProgress: boolean
    oldestOperation?: Date
  } {
    return {
      pendingOperations: this.queue.length,
      isOnline: this.isOnline,
      syncInProgress: this.syncInProgress,
      oldestOperation: this.queue.length > 0 ? this.queue[0].timestamp : undefined
    }
  }
}
```

## 🚨 Error Handling & Recovery

### 9.1 Error Boundary System

```typescript
/**
 * Database Error Handling System
 * 
 * Comprehensive error handling with graceful degradation,
 * user-friendly messages, and automatic recovery.
 */

// Error type hierarchy
class DatabaseError extends Error {
  constructor(
    message: string,
    public originalError?: any,
    public table?: string,
    public operation?: string
  ) {
    super(message)
    this.name = 'DatabaseError'
  }
}

class ConnectionError extends DatabaseError {
  constructor(message: string, originalError?: any) {
    super(message, originalError)
    this.name = 'ConnectionError'
  }
}

class ValidationError extends DatabaseError {
  constructor(
    message: string,
    public field?: string,
    public value?: any
  ) {
    super(message)
    this.name = 'ValidationError'
  }
}

class AuthenticationError extends DatabaseError {
  constructor(message: string = '認証エラーが発生しました') {
    super(message)
    this.name = 'AuthenticationError'
  }
}

class RLSPolicyError extends DatabaseError {
  constructor(message: string = 'データアクセス権限がありません') {
    super(message)
    this.name = 'RLSPolicyError'
  }
}

// Error handler with Japanese user messages
class DatabaseErrorHandler {
  static handle(error: any, context?: ErrorContext): HandledError {
    console.error('Database error:', error, context)
    
    // Network/Connection errors
    if (this.isNetworkError(error)) {
      return {
        type: 'network',
        userMessage: 'ネットワーク接続に問題があります。しばらくしてからもう一度お試しください。',
        technicalMessage: error.message,
        recoverable: true,
        retryAfter: 5000
      }
    }
    
    // Authentication errors
    if (this.isAuthError(error)) {
      return {
        type: 'auth',
        userMessage: '認証が必要です。再度ログインしてください。',
        technicalMessage: error.message,
        recoverable: true,
        action: 'redirect_to_login'
      }
    }
    
    // RLS Policy errors
    if (this.isRLSError(error)) {
      return {
        type: 'permission',
        userMessage: 'このデータにアクセスする権限がありません。',
        technicalMessage: error.message,
        recoverable: false
      }
    }
    
    // Validation errors
    if (this.isValidationError(error)) {
      return {
        type: 'validation',
        userMessage: '入力データに問題があります。内容を確認してください。',
        technicalMessage: error.message,
        recoverable: true,
        field: error.field
      }
    }
    
    // Conflict errors (optimistic locking)
    if (this.isConflictError(error)) {
      return {
        type: 'conflict',
        userMessage: '他のユーザーがデータを更新しました。最新のデータを確認してください。',
        technicalMessage: error.message,
        recoverable: true,
        action: 'refresh_data'
      }
    }
    
    // Generic database errors
    return {
      type: 'database',
      userMessage: 'データベースエラーが発生しました。管理者にお問い合わせください。',
      technicalMessage: error.message,
      recoverable: false
    }
  }
  
  private static isNetworkError(error: any): boolean {
    return error.name === 'NetworkError' || 
           error.code === 'NETWORK_ERROR' ||
           error.message?.includes('network') ||
           error.message?.includes('timeout')
  }
  
  private static isAuthError(error: any): boolean {
    return error.name === 'AuthenticationError' ||
           error.code === 'PGRST301' || // JWT expired
           error.code === 'PGRST302'    // JWT invalid
  }
  
  private static isRLSError(error: any): boolean {
    return error.code === '42501' || // Insufficient privilege
           error.message?.includes('RLS') ||
           error.message?.includes('policy')
  }
  
  private static isValidationError(error: any): boolean {
    return error.name === 'ValidationError' ||
           error.code === '23502' || // Not null violation
           error.code === '23503' || // Foreign key violation
           error.code === '23505'    // Unique violation
  }
  
  private static isConflictError(error: any): boolean {
    return error.code === '40001' || // Serialization failure
           error.message?.includes('conflict') ||
           error.message?.includes('updated_at')
  }
}

// Database operation wrapper with error handling
class SafeDatabaseOperation {
  static async execute<T>(
    operation: () => Promise<T>,
    context: ErrorContext,
    options: SafeOperationOptions = {}
  ): Promise<SafeOperationResult<T>> {
    const maxRetries = options.maxRetries || 3
    const retryDelay = options.retryDelay || 1000
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const result = await operation()
        
        return {
          success: true,
          data: result,
          attempt
        }
        
      } catch (error) {
        const handledError = DatabaseErrorHandler.handle(error, context)
        
        console.error(`Attempt ${attempt} failed:`, handledError)
        
        // Don't retry non-recoverable errors
        if (!handledError.recoverable || attempt === maxRetries) {
          return {
            success: false,
            error: handledError,
            attempt
          }
        }
        
        // Wait before retry
        await new Promise(resolve => setTimeout(resolve, retryDelay * attempt))
      }
    }
    
    // This should never be reached
    throw new Error('Unexpected end of retry loop')
  }
}

// Usage example
class SafeClientOperations {
  // Safe client creation with error handling
  static async createClient(clientData: ClientFormData): Promise<SafeOperationResult<BusinessClient>> {
    return SafeDatabaseOperation.execute(
      async () => {
        // Validate data
        const validation = this.validateClientData(clientData)
        if (!validation.valid) {
          throw new ValidationError('Invalid client data', validation.field, validation.value)
        }
        
        // Transform to database format
        const dbData = ClientTransformer.toDatabaseInsert({
          ...clientData,
          salonId: await this.getCurrentSalonId()
        } as BusinessClient)
        
        // Execute database operation
        const supabase = getSupabaseClient()
        const { data, error } = await supabase
          .from('clients')
          .insert(dbData)
          .select()
          .single()
        
        if (error) throw error
        
        return ClientTransformer.toBusinessClient(data)
      },
      {
        operation: 'create',
        table: 'clients',
        user: await this.getCurrentUser()
      },
      {
        maxRetries: 3,
        retryDelay: 1000
      }
    )
  }
  
  private static validateClientData(data: ClientFormData): ValidationResult {
    // Required fields
    if (!data.name?.trim()) {
      return { valid: false, field: 'name', message: '名前は必須です' }
    }
    
    // Phone validation
    if (data.phone && !JapaneseValidation.isValidPhoneNumber(data.phone)) {
      return { valid: false, field: 'phone', message: '正しい電話番号を入力してください' }
    }
    
    // Email validation
    if (data.email && !JapaneseValidation.isValidEmail(data.email)) {
      return { valid: false, field: 'email', message: '正しいメールアドレスを入力してください' }
    }
    
    return { valid: true }
  }
}
```

## 📊 Performance Optimization

### 10.1 Query Optimization Strategy

```typescript
/**
 * Performance Optimization Layer
 * 
 * Optimizes database queries for tablet hardware constraints
 * while maintaining sub-100ms response times.
 */

class QueryOptimizer {
  private static queryCache: Map<string, CacheEntry> = new Map()
  private static readonly CACHE_TTL = 5 * 60 * 1000 // 5 minutes
  
  // Optimize query with caching and indexing hints
  static async optimizedQuery<T>(
    queryKey: string,
    queryFn: () => Promise<T>,
    options: OptimizationOptions = {}
  ): Promise<T> {
    // Check cache first
    if (options.cache !== false) {
      const cached = this.getCachedResult<T>(queryKey)
      if (cached) {
        return cached
      }
    }
    
    // Add performance timing
    const startTime = performance.now()
    
    try {
      const result = await queryFn()
      
      const endTime = performance.now()
      const duration = endTime - startTime
      
      // Log slow queries
      if (duration > 100) {
        console.warn(`Slow query detected: ${queryKey} took ${duration.toFixed(2)}ms`)
      }
      
      // Cache successful results
      if (options.cache !== false && result) {
        this.setCachedResult(queryKey, result, options.cacheTTL)
      }
      
      return result
      
    } catch (error) {
      console.error(`Query failed: ${queryKey}`, error)
      throw error
    }
  }
  
  // Batch multiple queries for efficiency
  static async batchQueries<T extends Record<string, any>>(
    queries: Record<keyof T, () => Promise<T[keyof T]>>
  ): Promise<T> {
    const promises = Object.entries(queries).map(async ([key, queryFn]) => {
      try {
        const result = await queryFn()
        return [key, result]
      } catch (error) {
        console.error(`Batch query failed: ${key}`, error)
        return [key, null]
      }
    })
    
    const results = await Promise.all(promises)
    
    return Object.fromEntries(results) as T
  }
  
  private static getCachedResult<T>(key: string): T | null {
    const entry = this.queryCache.get(key)
    
    if (!entry) return null
    
    if (Date.now() > entry.expiry) {
      this.queryCache.delete(key)
      return null
    }
    
    return entry.data as T
  }
  
  private static setCachedResult(key: string, data: any, ttl?: number): void {
    const expiry = Date.now() + (ttl || this.CACHE_TTL)
    
    this.queryCache.set(key, {
      data,
      expiry,
      createdAt: Date.now()
    })
    
    // Cleanup old entries
    if (this.queryCache.size > 100) {
      this.cleanupCache()
    }
  }
  
  private static cleanupCache(): void {
    const now = Date.now()
    
    for (const [key, entry] of this.queryCache.entries()) {
      if (now > entry.expiry) {
        this.queryCache.delete(key)
      }
    }
  }
}

// Optimized queries for common operations
class OptimizedClientQueries {
  // Dashboard data with single optimized query
  static async getDashboardData(): Promise<DashboardData> {
    return QueryOptimizer.optimizedQuery(
      'dashboard_today',
      async () => {
        const supabase = getSupabaseClient()
        const today = new Date().toISOString().split('T')[0]
        
        // Use stored procedure for complex aggregation
        const { data, error } = await supabase
          .rpc('get_dashboard_summary', { 
            target_date: today 
          })
        
        if (error) throw error
        
        return {
          todayAppointments: data.appointment_count || 0,
          todayRevenue: data.revenue || 0,
          waitingClients: data.waiting_count || 0,
          lowStockItems: data.low_stock_count || 0,
          staffOnDuty: data.staff_count || 0
        }
      },
      { 
        cacheTTL: 60000, // 1 minute cache
        cache: true 
      }
    )
  }
  
  // Client search with optimized indexing
  static async searchClients(searchTerm: string, limit: number = 20): Promise<ClientListItem[]> {
    const queryKey = `client_search_${searchTerm.toLowerCase()}_${limit}`
    
    return QueryOptimizer.optimizedQuery(
      queryKey,
      async () => {
        const supabase = getSupabaseClient()
        
        // Use full-text search with proper indexing
        const { data, error } = await supabase
          .rpc('search_clients_optimized', {
            search_term: searchTerm,
            result_limit: limit
          })
        
        if (error) throw error
        
        return data?.map((client: any) => ({
          id: client.id,
          displayName: JapaneseDataTransformer.formatCustomerName(
            client.name, 
            client.name_kana
          ).display,
          formalName: JapaneseDataTransformer.formatCustomerName(
            client.name, 
            client.name_kana
          ).formal,
          phone: client.phone,
          formattedPhone: JapaneseDataTransformer.formatPhoneNumber(client.phone),
          age: client.age,
          lastVisit: client.last_visit ? new Date(client.last_visit) : undefined,
          totalVisits: client.total_visits || 0,
          totalSpent: client.total_spent || 0
        })) || []
      },
      {
        cacheTTL: 30000, // 30 second cache
        cache: true
      }
    )
  }
  
  // Appointment calendar with efficient joins
  static async getCalendarData(startDate: string, endDate: string): Promise<CalendarAppointment[]> {
    const queryKey = `calendar_${startDate}_${endDate}`
    
    return QueryOptimizer.optimizedQuery(
      queryKey,
      async () => {
        const supabase = getSupabaseClient()
        
        // Single query with optimized joins
        const { data, error } = await supabase
          .from('appointments')
          .select(`
            id,
            start_time,
            end_time,
            status,
            notes,
            client:clients!inner (
              id,
              name,
              name_kana,
              phone
            ),
            staff:users!inner (
              id,
              name
            ),
            services:appointment_services (
              price,
              duration_minutes,
              service:services (
                name,
                color
              )
            )
          `)
          .gte('start_time', startDate)
          .lte('start_time', endDate)
          .order('start_time')
        
        if (error) throw error
        
        return data?.map(apt => ({
          id: apt.id,
          startTime: new Date(apt.start_time),
          endTime: new Date(apt.end_time),
          status: apt.status,
          notes: apt.notes,
          client: apt.client ? {
            id: apt.client.id,
            name: JapaneseDataTransformer.formatCustomerName(
              apt.client.name,
              apt.client.name_kana
            ).formal,
            phone: apt.client.phone
          } : null,
          staff: apt.staff ? {
            id: apt.staff.id,
            name: apt.staff.name
          } : null,
          services: apt.services?.map(svc => ({
            name: svc.service?.name || '',
            price: svc.price,
            duration: svc.duration_minutes,
            color: svc.service?.color
          })) || []
        })) || []
      },
      {
        cacheTTL: 120000, // 2 minute cache
        cache: true
      }
    )
  }
}
```

## 🎯 Implementation Roadmap

### 11.1 Development Phases

```yaml
phase_1_foundation:
  duration: "1 week"
  deliverables:
    - "Database service layer interface"
    - "Multi-tenant security integration"
    - "Basic CRUD operations with RLS"
    - "Japanese data transformers"
  success_criteria:
    - "All queries automatically filtered by salon_id"
    - "Zero manual tenant filtering in application code"
    - "Japanese name formatting working correctly"

phase_2_flexibility:
  duration: "1 week"
  deliverables:
    - "Schema-flexible field access"
    - "Type mapping system (3-layer)"
    - "Migration strategy implementation"
    - "Backward compatibility layer"
  success_criteria:
    - "Can handle missing fields gracefully"
    - "Type safety maintained with zero any types"
    - "Schema changes don't break existing code"

phase_3_performance:
  duration: "1 week"
  deliverables:
    - "Query optimization layer"
    - "Caching strategy implementation"
    - "Batch operation support"
    - "Performance monitoring"
  success_criteria:
    - "95% of queries complete under 100ms"
    - "Dashboard loads in under 2 seconds"
    - "Search results appear in under 500ms"

phase_4_realtime:
  duration: "1 week"
  deliverables:
    - "Real-time subscription manager"
    - "Conflict resolution system"
    - "Offline sync queue"
    - "Connection management"
  success_criteria:
    - "Real-time updates work reliably"
    - "Offline operations sync when back online"
    - "No data conflicts in multi-user scenarios"

phase_5_reliability:
  duration: "1 week"  
  deliverables:
    - "Comprehensive error handling"
    - "Graceful degradation patterns"
    - "Recovery mechanisms"
    - "Monitoring and alerting"
  success_criteria:
    - "App remains functional during network issues"
    - "User-friendly error messages in Japanese"
    - "Automatic recovery from transient failures"
```

### 11.2 Testing Strategy

```typescript
/**
 * Testing Strategy for Database Abstraction Layer
 * 
 * Comprehensive testing approach covering all aspects
 * of the database abstraction system.
 */

// Unit tests for core functionality
describe('Database Service Layer', () => {
  describe('Multi-tenant Security', () => {
    it('should automatically filter queries by salon_id', async () => {
      const mockUser = { app_metadata: { salon_id: 'salon-123' } }
      const service = new MultiTenantDatabaseService(mockSupabase)
      
      await service.list('clients')
      
      expect(mockSupabase.from).toHaveBeenCalledWith('clients')
      // RLS should handle filtering - no manual salon_id filtering
      expect(mockSupabase.filter).not.toHaveBeenCalledWith('salon_id', 'eq', 'salon-123')
    })
    
    it('should inject salon_id on create operations', async () => {
      const service = new MultiTenantDatabaseService(mockSupabase)
      const clientData = { name: '田中太郎', phone: '090-1234-5678' }
      
      await service.create('clients', clientData)
      
      expect(mockSupabase.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          ...clientData,
          salon_id: expect.any(String)
        })
      )
    })
  })
  
  describe('Schema Flexibility', () => {
    it('should handle missing fields gracefully', () => {
      const data = { name: '田中太郎' } // Missing name_kana
      const accessor = new SchemaFlexibleAccessor(data)
      
      expect(accessor.get('name')).toBe('田中太郎')
      expect(accessor.get('name_kana')).toBeUndefined()
      expect(accessor.getSafe('name_kana', '')).toBe('')
    })
    
    it('should throw error for required missing fields', () => {
      const data = {} // Missing required name
      const accessor = new SchemaFlexibleAccessor(data)
      
      expect(() => accessor.getRequired('name')).toThrow(SchemaValidationError)
    })
  })
  
  describe('Japanese Data Transformations', () => {
    it('should format customer names correctly', () => {
      const formatted = JapaneseDataTransformer.formatCustomerName('田中', '太郎')
      
      expect(formatted.display).toBe('田中 太郎')
      expect(formatted.formal).toBe('田中 太郎 様')
    })
    
    it('should format phone numbers to Japanese standard', () => {
      const formatted = JapaneseDataTransformer.formatPhoneNumber('09012345678')
      
      expect(formatted).toBe('090-1234-5678')
    })
    
    it('should calculate Japanese tax correctly', () => {
      const result = JapaneseDataTransformer.calculateTax(1000, 0.10)
      
      expect(result.subtotal).toBe(1000)
      expect(result.tax).toBe(100)
      expect(result.total).toBe(1100)
      expect(result.formatted.total).toBe('¥1,100')
    })
  })
})

// Integration tests with real Supabase
describe('Database Integration', () => {
  let supabase: SupabaseClient
  let testSalonId: string
  
  beforeAll(async () => {
    supabase = createTestSupabaseClient()
    testSalonId = await createTestSalon()
  })
  
  afterAll(async () => {
    await cleanupTestData(testSalonId)
  })
  
  it('should create and retrieve client with RLS filtering', async () => {
    const service = new MultiTenantDatabaseService(supabase)
    
    const clientData = {
      name: '田中太郎',
      nameKana: 'たなかたろう',
      phone: '090-1234-5678'
    }
    
    const created = await service.create('clients', clientData)
    expect(created.id).toBeDefined()
    expect(created.salonId).toBe(testSalonId)
    
    const retrieved = await service.get('clients', created.id)
    expect(retrieved).toMatchObject(clientData)
  })
  
  it('should handle real-time subscriptions correctly', async () => {
    const subscriptionManager = new RealtimeSubscriptionManager()
    let receivedUpdate = false
    
    const subscriptionId = subscriptionManager.subscribeToTable(
      'clients',
      (payload) => {
        receivedUpdate = true
        expect(payload.eventType).toBe('INSERT')
      }
    )
    
    // Create a client to trigger the subscription
    await service.create('clients', { name: '新しいお客様' })
    
    // Wait for real-time update
    await new Promise(resolve => setTimeout(resolve, 1000))
    expect(receivedUpdate).toBe(true)
    
    subscriptionManager.unsubscribe(subscriptionId)
  })
})

// Performance tests
describe('Performance Requirements', () => {
  it('should complete simple queries under 100ms', async () => {
    const start = performance.now()
    
    const service = new MultiTenantDatabaseService(supabase)
    await service.list('clients', { limit: 20 })
    
    const duration = performance.now() - start
    expect(duration).toBeLessThan(100)
  })
  
  it('should handle 1000 concurrent operations', async () => {
    const service = new MultiTenantDatabaseService(supabase)
    
    const operations = Array.from({ length: 1000 }, (_, i) => 
      service.create('clients', { name: `Test Client ${i}` })
    )
    
    const start = performance.now()
    await Promise.all(operations)
    const duration = performance.now() - start
    
    // Should complete within 30 seconds for 1000 operations
    expect(duration).toBeLessThan(30000)
  })
})
```

## 📋 Success Metrics & Monitoring

### 12.1 Key Performance Indicators

```yaml
database_performance:
  query_response_time:
    target: "<100ms p95"
    measurement: "Performance.now() timing"
    alert_threshold: ">200ms"
    
  connection_success_rate:
    target: ">99.9%"
    measurement: "Connection attempts vs failures"
    alert_threshold: "<99%"
    
  cache_hit_rate:
    target: ">80%"
    measurement: "Cache hits vs total queries"
    alert_threshold: "<70%"

multi_tenant_security:
  rls_policy_effectiveness:
    target: "100% queries filtered"
    measurement: "Manual salon_id filters detected"
    alert_threshold: ">0 manual filters"
    
  data_isolation_integrity:
    target: "Zero cross-tenant data access"
    measurement: "Audit log analysis"
    alert_threshold: ">0 violations"

schema_flexibility:
  field_access_success_rate:
    target: ">99% graceful handling"
    measurement: "Field access errors vs attempts"
    alert_threshold: "<95%"
    
  migration_success_rate:
    target: "100% successful migrations"
    measurement: "Migration completion status"
    alert_threshold: "<100%"

japanese_compliance:
  data_formatting_accuracy:
    target: "100% correct formatting"
    measurement: "Automated formatting tests"
    alert_threshold: "<100%"
    
  cultural_term_compliance:
    target: "Zero forbidden terms"
    measurement: "Text analysis for お客様 vs 顧客"
    alert_threshold: ">0 violations"
```

### 12.2 Monitoring Implementation

```typescript
/**
 * Database Monitoring and Alerting System
 * 
 * Real-time monitoring of database performance,
 * security, and compliance metrics.
 */

class DatabaseMonitor {
  private metrics: Map<string, MetricData> = new Map()
  private alertThresholds: Map<string, AlertThreshold> = new Map()
  
  // Record query performance
  recordQueryPerformance(operation: string, duration: number, success: boolean): void {
    const key = `query_${operation}`
    const metric = this.getOrCreateMetric(key)
    
    metric.values.push({
      timestamp: Date.now(),
      value: duration,
      success
    })
    
    // Keep only last 1000 measurements
    if (metric.values.length > 1000) {
      metric.values.shift()
    }
    
    // Check for performance degradation
    if (duration > 200) {
      this.triggerAlert('slow_query', {
        operation,
        duration,
        threshold: 100
      })
    }
  }
  
  // Monitor RLS policy effectiveness
  recordRLSCompliance(table: string, hasManualFiltering: boolean): void {
    if (hasManualFiltering) {
      this.triggerAlert('rls_bypass_detected', {
        table,
        message: 'Manual salon_id filtering detected - should use RLS instead'
      })
    }
  }
  
  // Monitor Japanese compliance
  recordCulturalCompliance(text: string, context: string): void {
    const forbiddenTerms = ['顧客', 'customer', 'user', 'client']
    const requiredTerms = ['お客様']
    
    for (const term of forbiddenTerms) {
      if (text.includes(term)) {
        this.triggerAlert('cultural_compliance_violation', {
          context,
          forbiddenTerm: term,
          text: text.substring(0, 100) + '...'
        })
      }
    }
  }
  
  // Get performance statistics
  getPerformanceStats(operation: string): PerformanceStats {
    const key = `query_${operation}`
    const metric = this.metrics.get(key)
    
    if (!metric || metric.values.length === 0) {
      return {
        count: 0,
        avgDuration: 0,
        p95Duration: 0,
        successRate: 100
      }
    }
    
    const successfulQueries = metric.values.filter(v => v.success)
    const durations = successfulQueries.map(v => v.value).sort((a, b) => a - b)
    
    return {
      count: metric.values.length,
      avgDuration: durations.reduce((sum, d) => sum + d, 0) / durations.length,
      p95Duration: durations[Math.floor(durations.length * 0.95)] || 0,
      successRate: (successfulQueries.length / metric.values.length) * 100
    }
  }
  
  private triggerAlert(type: string, data: any): void {
    console.error(`Database Alert: ${type}`, data)
    
    // In production, send to monitoring service
    if (process.env.NODE_ENV === 'production') {
      this.sendToMonitoringService(type, data)
    }
  }
  
  private sendToMonitoringService(type: string, data: any): void {
    // Send to Sentry, DataDog, or other monitoring service
    // Implementation depends on chosen monitoring solution
  }
}

// Singleton monitor instance
export const databaseMonitor = new DatabaseMonitor()
```

## 🎯 Conclusion

This database abstraction architecture specification provides a comprehensive foundation for the SalonX Tablet POS system that:

1. **Handles Schema Changes Gracefully**: Through flexible field access patterns and migration strategies
2. **Maintains Multi-Tenant Security**: Via automatic RLS integration with zero manual filtering
3. **Ensures Type Safety**: Through a clean 3-layer type system with full TypeScript coverage
4. **Optimizes Performance**: With query caching, batch operations, and efficient indexing
5. **Handles Errors Gracefully**: Through comprehensive error boundaries and recovery mechanisms
6. **Complies with Japanese Requirements**: Via cultural data transformations and validation

### Next Steps for Implementation

1. **Review and Approve**: Backend Infrastructure Specialist reviews architecture
2. **Phase 1 Implementation**: Begin with foundation layer (database service + RLS)
3. **Iterative Development**: Follow 5-phase roadmap with weekly milestones
4. **Testing Integration**: Implement comprehensive test suite alongside development
5. **Performance Monitoring**: Deploy monitoring from day one to track success metrics

This architecture avoids the over-engineering anti-patterns identified in previous implementations while providing the flexibility and reliability required for a production salon management system serving Japanese beauty salons.

---

**Implementation Priority**: CRITICAL - This foundation must be completed before any UI development begins, as it provides the data access patterns used throughout both tablet and admin applications.