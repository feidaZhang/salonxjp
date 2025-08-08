/**
 * Inventory Management Types - SalonX Admin Portal
 * 
 * TypeScript type definitions for inventory management system
 * 
 * Features:
 * - Complete type coverage for inventory operations
 * - Japanese business compliance with proper terminology
 * - Database schema alignment with Supabase types
 * - Movement tracking and audit trail types
 * - Professional naming conventions (no Marvel references)
 * - Cultural compliance with Japanese inventory practices
 */

import type { Database } from '@salonx/shared-types'
/**
 * Database table types
 */
export type Product = Database['public']['Tables']['products']['Row']
export type _ProductInsert = Database['public']['Tables']['products']['Insert']
export type _ProductUpdate = Database['public']['Tables']['products']['Update']
export type Inventory = Database['public']['Tables']['inventory']['Row']
export type _InventoryInsert = Database['public']['Tables']['inventory']['Insert']
export type _InventoryUpdate = Database['public']['Tables']['inventory']['Update']
export type InventoryMovement = Database['public']['Tables']['inventory_movements']['Row']
export type _InventoryMovementInsert = Database['public']['Tables']['inventory_movements']['Insert']
export type _InventoryMovementUpdate = Database['public']['Tables']['inventory_movements']['Update']
export type _Supplier = Database['public']['Tables']['suppliers']['Row']
export type _SupplierInsert = Database['public']['Tables']['suppliers']['Insert']
export type _SupplierUpdate = Database['public']['Tables']['suppliers']['Update']
/**
 * Movement types with Japanese labels
 */
export type MovementType = 'purchase' | 'sale' | 'adjustment' | 'damage'
export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  purchase: '仕入れ',
  sale: '販売',
  adjustment: '調整',
  damage: '破損'
} as const

/**
 * Stock status types with Japanese labels
 */
export type StockStatus = 'critical' | 'low' | 'normal' | 'overstock'
export const STOCK_STATUS_LABELS: Record<StockStatus, string> = {
  critical: '不足',
  low: '少',
  normal: '十分',
  overstock: '過剰'
} as const

/**
 * Alert priority levels
 */
export type AlertPriority = 'critical' | 'high' | 'medium' | 'low'
export const ALERT_PRIORITY_LABELS: Record<AlertPriority, string> = {
  critical: '緊急',
  high: '重要',
  medium: '注意',
  low: '要確認'
} as const

/**
 * Product categories with Japanese labels
 */
export type ProductCategory = 
  | 'shampoo'
  | 'treatment'
  | 'color'
  | 'styling'
  | 'tools'
  | 'retail'
  | 'other'
export const PRODUCT_CATEGORY_LABELS: Record<ProductCategory, string> = {
  shampoo: 'シャンプー',
  treatment: 'トリートメント',
  color: 'カラー剤',
  styling: 'スタイリング剤',
  tools: 'ツール・器具',
  retail: '小売商品',
  other: 'その他'
} as const

/**
 * Enhanced product interface with computed fields
 */
export interface EnhancedProduct extends Product {
  // Current inventory information
  currentStock: number
  minimumStock: number
  maximumStock: number | null
  stockStatus: StockStatus
  lastRestocked: string | null
  lastCounted: string | null
  
  // Supplier information
  supplierName?: string
  supplierContact?: string
  
  // Computed fields
  stockValue: number // currentStock * costPrice
  daysRemaining?: number // Estimated days until stock runs out
  turnoverRate?: number // Monthly turnover rate
  reorderPoint: number // When to reorder
  suggestedOrderQuantity?: number // Recommended order quantity
  
  // Japanese display names
  displayName: string // Formatted for UI display
  categoryLabel: string // Japanese category label
}

/**
 * Inventory movement with enhanced information
 */
export interface EnhancedInventoryMovement extends InventoryMovement {
  // Product information
  productName: string
  productSku: string
  productCategory: string
  
  // User information
  userName: string
  userRole: string
  
  // Computed fields
  movementTypeLabel: string // Japanese label
  valueImpact: number // Financial impact of movement
  previousStock: number // Stock level before movement
  newStock: number // Stock level after movement
  
  // Reference information
  referenceDetails?: {
    transactionId?: string
    appointmentId?: string
    clientName?: string
    description?: string
  }
}

/**
 * Inventory alert interface
 */
export interface _InventoryAlert {
  id: string
  productId: string
  productName: string
  productSku: string
  category: string
  currentStock: number
  minimumStock: number
  maximumStock: number | null
  priority: AlertPriority
  alertType: 'stock_low' | 'stock_critical' | 'overstock' | 'expiring'
  message: string // Japanese alert message
  daysRemaining?: number
  suggestedAction: 'reorder' | 'contact_supplier' | 'adjust_min' | 'monitor'
  suggestedQuantity?: number
  estimatedCost?: number
  supplierName?: string
  supplierContact?: string
  createdAt: string
  acknowledged: boolean
  acknowledgedBy?: string
  acknowledgedAt?: string
}

/**
 * Stock level distribution
 */
export interface _StockDistribution {
  critical: number
  low: number
  normal: number
  overstock: number
  total: number
}

/**
 * Inventory metrics and analytics
 */
export interface _InventoryMetrics {
  // Basic metrics
  totalProducts: number
  totalValue: number
  totalAlerts: number
  criticalAlerts: number
  lowStockAlerts: number
  
  // Performance metrics
  averageTurnoverRate: number
  averageStockDays: number
  monthlyConsumption: number
  stockEfficiency: number // Percentage of optimal stock levels
  
  // Financial metrics
  monthlyPurchaseValue: number
  monthlySalesValue: number
  inventoryTurnover: number
  carryingCost: number
  
  // Top products
  topMovingProducts: Array<{
    productId: string
    productName: string
    category: string
    quantity: number
    value: number
    turnoverRate: number
  }>
  
  // Trend data
  trends: {
    stockValue: Array<{ date: string; value: number }>
    movements: Array<{ date: string; purchases: number; sales: number }>
    alerts: Array<{ date: string; count: number }>
  }
}

/**
 * Search and filter interfaces
 */
export interface _InventoryFilters {
  category?: ProductCategory
  status?: StockStatus | 'all'
  supplier?: string
  priceRange?: {
    min: number
    max: number
  }
  stockRange?: {
    min: number
    max: number
  }
  lastRestockedDays?: number
  showInactive?: boolean
}

export interface _InventorySearchOptions {
  query: string
  filters: InventoryFilters
  sortBy: 'name' | 'sku' | 'category' | 'stock' | 'value' | 'status' | 'lastRestocked'
  sortOrder: 'asc' | 'desc'
  limit?: number
  offset?: number
}

/**
 * Inventory operations interfaces
 */
export interface _StockAdjustmentRequest {
  productId: string
  quantity: number // Positive or negative
  reason: string
  notes?: string
  referenceType?: 'manual' | 'count' | 'damage' | 'correction'
  referenceId?: string
}

export interface _BulkStockUpdate {
  updates: Array<{
    productId: string
    newStock: number
    reason: string
  }>
  notes?: string
  countDate?: string
}

export interface _ReorderRecommendation {
  productId: string
  productName: string
  currentStock: number
  minimumStock: number
  suggestedQuantity: number
  priority: AlertPriority
  supplier: {
    id: string
    name: string
    contact?: string
    leadTime?: number
  }
  estimatedCost: number
  daysUntilStockout?: number
  reason: string
}

/**
 * Dashboard and reporting interfaces
 */
export interface _InventoryDashboardData {
  metrics: InventoryMetrics
  alerts: InventoryAlert[]
  recentMovements: EnhancedInventoryMovement[]
  stockDistribution: StockDistribution
  reorderRecommendations: ReorderRecommendation[]
  lowStockProducts: EnhancedProduct[]
}

export interface _InventoryReportParams {
  startDate: string
  endDate: string
  categories?: ProductCategory[]
  suppliers?: string[]
  includeInactive?: boolean
  groupBy?: 'category' | 'supplier' | 'day' | 'week' | 'month'
}

/**
 * Form interfaces for UI components
 */
export interface _ProductFormData {
  name: string
  nameKana?: string
  sku?: string
  barcode?: string
  category: ProductCategory
  description?: string
  costPrice: number
  retailPrice: number
  supplierId?: string
  isTrackable: boolean
  isActive: boolean
  // Initial inventory data
  initialStock?: number
  minimumStock?: number
  maximumStock?: number
}

export interface _MovementFormData {
  productId: string
  movementType: MovementType
  quantity: number
  referenceType?: 'transaction' | 'manual' | 'appointment'
  referenceId?: string
  notes?: string
}

export interface _SupplierFormData {
  name: string
  nameKana?: string
  contactPerson?: string
  phone?: string
  email?: string
  address?: string
  paymentTerms?: string
  isActive: boolean
}

/**
 * API response interfaces
 */
export interface InventoryApiResponse<T = unknown> {
  data: T
  success: boolean
  message?: string
  error?: string
}

export interface PaginatedInventoryResponse<T> extends InventoryApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

/**
 * Real-time subscription interfaces
 */
export interface _InventorySubscriptionPayload {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  old?: Partial<Inventory>
  new?: Partial<Inventory>
  timestamp: string
}

export interface _MovementSubscriptionPayload {
  eventType: 'INSERT' | 'UPDATE' | 'DELETE'
  old?: Partial<InventoryMovement>
  new?: Partial<InventoryMovement>
  timestamp: string
}

/**
 * Export interfaces
 */
export interface _InventoryExportOptions {
  format: 'csv' | 'xlsx' | 'pdf'
  includeCategories?: ProductCategory[]
  includeSuppliers?: string[]
  includeMovements?: boolean
  dateRange?: {
    start: string
    end: string
  }
  locale: 'ja-JP' // Japanese locale for proper formatting
}

/**
 * Configuration interfaces
 */
export interface _InventorySettings {
  // Alert settings
  enableLowStockAlerts: boolean
  enableCriticalStockAlerts: boolean
  enableOverstockAlerts: boolean
  alertCheckInterval: number // minutes
  
  // Automatic reorder settings
  enableAutoReorder: boolean
  autoReorderThreshold: number // days before stockout
  defaultLeadTime: number // days
  safetyStock: number // percentage
  
  // Display settings
  defaultCurrency: 'JPY'
  showPricesWithTax: boolean
  taxRate: number // 0.10 for 10%
  
  // Japanese business settings
  fiscalYearStart: number // 4 for April
  businessHours: {
    start: string
    end: string
  }
  alertLanguage: 'ja' // Japanese
}

/**
 * Error interfaces
 */
export interface _InventoryError {
  code: string
  message: string
  details?: Record<string, unknown> | string | number
  field?: string
}

export type InventoryErrorCode =
  | 'INSUFFICIENT_STOCK'
  | 'PRODUCT_NOT_FOUND'
  | 'INVALID_QUANTITY'
  | 'MOVEMENT_FAILED'
  | 'SUPPLIER_NOT_FOUND'
  | 'BARCODE_DUPLICATE'
  | 'SKU_DUPLICATE'
  | 'PERMISSION_DENIED'
  | 'VALIDATION_ERROR'
/**
 * Utility types
 */
export type _InventoryAction = 
  | 'view'
  | 'create'
  | 'update' 
  | 'delete'
  | 'adjust_stock'
  | 'record_movement'
  | 'manage_suppliers'
  | 'view_reports'
  | 'export_data'
/**
 * Japanese business constants
 */
export const _JAPANESE_BUSINESS_CONSTANTS = {
  CURRENCY_SYMBOL: '¥',
  TAX_RATE: 0.10, // 10% consumption tax
  FISCAL_YEAR_START: 4, // April
  DATE_FORMAT: 'YYYY年MM月DD日',
  CUSTOMER_HONORIFIC: '様',
  BUSINESS_TERMS: {
    INVENTORY: '在庫',
    STOCK: '在庫数',
    PURCHASE: '仕入れ',
    SALE: '販売',
    ADJUSTMENT: '調整',
    DAMAGE: '破損',
    SUPPLIER: '仕入先',
    REORDER: '発注',
    ALERT: 'アラート'
  }
} as const

const _inventoryTypesConfig = {
  MOVEMENT_TYPE_LABELS,
  STOCK_STATUS_LABELS,
  ALERT_PRIORITY_LABELS,
  PRODUCT_CATEGORY_LABELS,
  JAPANESE_BUSINESS_CONSTANTS
}

export default inventoryTypesConfig