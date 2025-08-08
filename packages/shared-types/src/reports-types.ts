// ==============================================================================
// SalonX Reports Types - Phase 5 Implementation
// ==============================================================================
//
// Comprehensive TypeScript definitions for the reports and analytics system
// Provides type safety for Japanese salon management reporting
//
// Architecture: Clean 3-layer type system (not over-engineered)
// - Database layer types (snake_case)
// - Business logic types (camelCase) 
// - UI component types (formatted)
//
// ==============================================================================

// ==============================================================================
// DATABASE LAYER TYPES (Direct Materialized View Mapping)
// ==============================================================================

// Daily Sales Summary (mv_daily_sales_summary)
export interface DailySalesSummaryRow {
  salon_id: string
  transaction_date: string
  transaction_hour: number
  staff_id: string
  staff_name: string
  total_revenue_with_tax: number
  total_revenue_before_tax: number
  total_tax_amount: number
  service_revenue: number
  service_transaction_count: number
  product_revenue: number
  product_transaction_count: number
  total_transactions: number
  cash_revenue: number
  card_revenue: number
  other_revenue: number
  average_transaction_value: number
  fiscal_year: number
  formatted_date_japanese: string
  last_refreshed_jst: string
}

// Customer Lifecycle Cohort (mv_customer_lifecycle_cohort)
export interface CustomerLifecycleCohortRow {
  salon_id: string
  client_id: string
  customer_name: string
  phone: string | null
  email: string | null
  registration_date: string
  total_visits: number
  first_visit_date: string | null
  last_visit_date: string | null
  lifetime_value: number
  average_spend_per_visit: number
  avg_days_between_visits: number | null
  lifecycle_stage: 'new_customer' | 'developing' | 'loyal' | 'churned_new' | 'churned_loyal' | 'at_risk' | 'unknown'
  churn_risk: 'never_visited' | 'high_risk' | 'medium_risk' | 'low_risk'
  registration_cohort: string
  days_since_last_visit: number | null
  formatted_lifetime_value: string
  formatted_registration_date: string
  cohort_size: number
  customer_value_segment: 'vip' | 'premium' | 'regular' | 'occasional' | 'no_spend'
  visit_frequency_segment: 'single_visit' | 'frequent' | 'regular' | 'occasional' | 'infrequent'
  last_refreshed_jst: string
}

// Alternative naming for compatibility with existing tests
export interface CustomerLifecycleRow {
  customer_id: string
  salon_id: string
  customer_name: string
  customer_name_kana: string
  lifecycle_stage: 'new' | 'regular' | 'at_risk' | 'churned'
  churn_risk: 'low' | 'medium' | 'high'
  customer_value: 'premium' | 'regular' | 'occasional'
  last_visit_date: string
  last_visit_days_ago: number
  total_visits: number
  total_revenue: number
  average_visit_interval: number
  predicted_next_visit: string
  churn_probability: number
  recommended_action?: string
}

// Service Analytics (mv_service_analytics)
export interface ServiceAnalyticsRow {
  salon_id: string
  service_id: string
  service_name: string
  category_id: string | null
  category_name: string | null
  base_price: number
  duration_minutes: number
  total_bookings: number
  total_services_delivered: number
  total_revenue: number
  average_price_charged: number
  total_service_minutes: number
  average_duration: number
  staff_count_performing: number
  revenue_per_minute: number
  revenue_rank: number
  popularity_rank: number
  efficiency_rank: number
  revenue_category: 'top_revenue' | 'high_revenue' | 'standard_revenue'
  popularity_category: 'most_popular' | 'popular' | 'standard_popularity'
  efficiency_category: 'highly_efficient' | 'efficient' | 'moderate' | 'low_efficiency'
  revenue_growth_percentage: number | null
  formatted_total_revenue: string
  formatted_base_price: string
  formatted_revenue_per_minute: string
  last_refreshed_jst: string
}

// Inventory Movements (mv_inventory_movements)
export interface InventoryMovementsRow {
  salon_id: string
  product_id: string
  product_name: string
  sku: string | null
  category: string | null
  cost_price: number
  retail_price: number
  supplier_name: string | null
  current_stock: number
  minimum_stock: number
  maximum_stock: number | null
  stock_status: 'out_of_stock' | 'low_stock' | 'overstock' | 'normal_stock'
  stock_status_japanese: string
  reorder_quantity: number
  needs_reorder: boolean
  last_restocked_at: string | null
  last_counted_at: string | null
  days_since_restock: number | null
  movements_30d: number
  movements_90d: number
  sold_quantity_30d: number | null
  purchased_quantity_30d: number | null
  adjusted_quantity_30d: number | null
  sale_transactions_30d: number | null
  days_of_stock_remaining: number | null
  monthly_turnover_rate: number
  velocity_category: 'no_movement' | 'fast_moving' | 'medium_moving' | 'slow_moving'
  current_stock_value_cost: number
  current_stock_value_retail: number
  revenue_30d_estimated: number
  reorder_priority: 'urgent' | 'high' | 'medium' | 'reduce' | 'normal'
  formatted_stock_value: string
  formatted_monthly_revenue: string
  formatted_last_restock_date: string | null
  performance_rating: 'excellent' | 'good' | 'average' | 'slow' | 'stagnant'
  last_refreshed_jst: string
}

// Alternative naming for compatibility with existing tests
export interface InventoryMovementRow {
  salon_id: string
  product_id: string
  product_name: string
  category: string
  current_stock: number
  minimum_stock: number
  maximum_stock: number
  stock_status: string
  movements_in: number
  movements_out: number
  net_movement: number
  turnover_rate: number
  velocity_category: string
  days_of_stock: number
  reorder_priority: string
  reorder_quantity: number
  total_sold_amount: number
  cost_per_unit: number
  revenue_per_unit: number
  profit_margin: number
}

// Monthly Revenue Summary (mv_monthly_revenue_summary)
export interface MonthlyRevenueSummaryRow {
  salon_id: string
  revenue_month: string
  revenue_year: number
  revenue_month_number: number
  total_revenue: number
  revenue_before_tax: number
  total_tax_collected: number
  transaction_count: number
  unique_customers: number
  average_transaction_value: number
  cash_revenue: number
  card_revenue: number
  other_revenue: number
  fiscal_year: number
  service_revenue: number
  product_revenue: number
  service_count: number
  product_count: number
  previous_month_revenue: number | null
  same_month_last_year_revenue: number | null
  three_month_average_revenue: number
  previous_month_customers: number | null
  mom_revenue_growth_percent: number | null
  yoy_revenue_growth_percent: number | null
  mom_customer_growth_percent: number | null
  vs_average_growth_percent: number | null
  service_revenue_percentage: number
  product_revenue_percentage: number
  growth_category: 'excellent_growth' | 'good_growth' | 'stable' | 'slight_decline' | 'concerning_decline'
  formatted_total_revenue: string
  formatted_service_revenue: string
  formatted_product_revenue: string
  formatted_month_japanese: string
  target_achievement: 'target_exceeded' | 'target_met' | 'approaching_target' | 'below_target'
  last_refreshed_jst: string
}

// Inventory Alerts View (v_inventory_alerts)
export interface InventoryAlertRow {
  salon_id: string
  product_id: string
  product_name: string
  sku: string | null
  current_stock: number
  minimum_stock: number
  stock_status: 'out_of_stock' | 'low_stock' | 'overstock' | 'normal_stock'
  stock_status_japanese: string
  reorder_priority: 'urgent' | 'high' | 'medium' | 'reduce' | 'normal'
  reorder_quantity: number
  velocity_category: 'no_movement' | 'fast_moving' | 'medium_moving' | 'slow_moving'
  days_since_restock: number | null
  formatted_stock_value: string
  alert_type: 'critical' | 'warning' | 'info' | 'overstock' | 'normal'
  alert_message_japanese: string | null
  recommended_action: string | null
  alert_generated_at: string
}

// ==============================================================================
// BUSINESS LOGIC TYPES (Transformed for Application Use)
// ==============================================================================

// Sales Report Data
export interface SalesReportData {
  salonId: string
  reportDate: string
  dateRange: {
    startDate: string
    endDate: string
  }
  
  // Revenue breakdown
  revenue: {
    total: number
    service: number
    product: number
    tax: number
    formattedTotal: string
    formattedService: string
    formattedProduct: string
  }
  
  // Transaction metrics
  transactions: {
    count: number
    averageValue: number
    uniqueCustomers: number
    formattedAverageValue: string
  }
  
  // Payment methods
  paymentMethods: {
    cash: number
    card: number
    other: number
    cashPercentage: number
    cardPercentage: number
  }
  
  // Performance trends
  trends: {
    revenueGrowthMoM: number | null
    revenueGrowthYoY: number | null
    customerGrowthMoM: number | null
    trendDirection: 'up' | 'down' | 'stable' | 'new'
  }
  
  // Staff performance
  staffPerformance: Array<{
    staffId: string
    staffName: string
    revenue: number
    transactionCount: number
    serviceCount: number
    averagePerTransaction: number
    formattedRevenue: string
  }>
}

// Customer Analytics Data
export interface CustomerAnalyticsData {
  salonId: string
  totalCustomers: number
  
  // Lifecycle distribution
  lifecycle: {
    newCustomers: number
    developingCustomers: number
    loyalCustomers: number
    atRiskCustomers: number
    churnedCustomers: number
  }
  
  // Value segments
  valueSegments: {
    vipCustomers: number
    premiumCustomers: number
    regularCustomers: number
    occasionalCustomers: number
    noSpendCustomers: number
  }
  
  // Churn risk analysis
  churnRisk: {
    highRisk: number
    mediumRisk: number
    lowRisk: number
    neverVisited: number
  }
  
  // Cohort retention
  retentionCohorts: Array<{
    cohortMonth: string
    initialCustomers: number
    retainedMonth1: number
    retainedMonth3: number
    retainedMonth6: number
    retentionRate1M: number
    retentionRate3M: number
    retentionRate6M: number
  }>
}

// Customer Lifecycle Data (for compatibility with existing tests)
export interface CustomerLifecycleData {
  customers: Array<{
    customerId: string
    customerName: string
    customerNameKana: string
    lifecycleStage: string
    churnRisk: string
    customerValue: string
    lastVisitDate: string
    lastVisitDaysAgo: number
    totalVisits: number
    totalRevenue: number
    averageVisitInterval: number
    predictedNextVisit: string
    churnProbability: number
    recommendedAction: string
    colorCode: string
  }>
  segmentation: {
    new: Array<any>
    regular: Array<any>
    atRisk: Array<any>
    churned: Array<any>
  }
  churnAnalysis: {
    totalCustomers: number
    highRiskCount: number
    highRiskPercentage: number
    averageChurnProbability: number
  }
  cohortAnalysis: {
    monthlyRetention: Record<string, any>
    averageRetentionRate: number
  }
}

// Service Performance Data
export interface ServicePerformanceData {
  salonId: string
  totalServices: number
  
  // Top performing services
  topServices: Array<{
    serviceId: string
    serviceName: string
    categoryName: string | null
    totalRevenue: number
    totalBookings: number
    averagePrice: number
    revenueRank: number
    popularityRank: number
    efficiencyRating: string
    formattedRevenue: string
    formattedAveragePrice: string
  }>
  
  // Performance categories
  performanceBreakdown: {
    topRevenue: number
    highRevenue: number
    standardRevenue: number
    mostPopular: number
    popular: number
    standardPopularity: number
  }
  
  // Efficiency metrics
  efficiency: {
    highlyEfficient: number
    efficient: number
    moderate: number
    lowEfficiency: number
    averageRevenuePerMinute: number
  }
}

// Inventory Analytics Data
export interface InventoryAnalyticsData {
  salonId: string
  totalProducts: number
  
  // Stock status summary
  stockStatus: {
    outOfStock: number
    lowStock: number
    normalStock: number
    overstock: number
  }
  
  // Reorder priorities
  reorderPriorities: {
    urgent: number
    high: number
    medium: number
    reduce: number
    normal: number
  }
  
  // Velocity analysis
  velocity: {
    fastMoving: number
    mediumMoving: number
    slowMoving: number
    noMovement: number
  }
  
  // Financial metrics
  stockValue: {
    totalCostValue: number
    totalRetailValue: number
    estimatedMonthlyRevenue: number
    formattedCostValue: string
    formattedRetailValue: string
    formattedMonthlyRevenue: string
  }
  
  // Critical alerts
  criticalAlerts: Array<{
    productId: string
    productName: string
    alertType: 'critical' | 'warning' | 'info' | 'overstock'
    alertMessage: string
    recommendedAction: string
    currentStock: number
    minimumStock: number
    daysSinceRestock: number | null
  }>
}

// Inventory Report Data (for compatibility with existing tests)
export interface InventoryReportData {
  products: Array<{
    productId: string
    productName: string
    category: string
    currentStock: number
    minimumStock: number
    maximumStock: number
    stockStatus: string
    movementsIn: number
    movementsOut: number
    netMovement: number
    turnoverRate: number
    velocityCategory: string
    daysOfStock: number
    reorderPriority: string
    reorderQuantity: number
    totalSoldAmount: number
    costPerUnit: number
    revenuePerUnit: number
    profitMargin: number
  }>
  alerts: {
    critical: Array<{
      productName: string
      currentStock: number
      minimumStock: number
      priority: string
      message: string
    }>
    warning: Array<{
      productName: string
      currentStock: number
      minimumStock: number
      priority: string
      message: string
    }>
    normal: Array<{
      productName: string
      currentStock: number
      minimumStock: number
      priority: string
      message: string
    }>
  }
  summary: {
    totalProducts: number
    lowStockCount: number
    totalValue: number
    averageTurnover: number
  }
  reorderRecommendations: Array<{
    productName: string
    currentStock: number
    recommendedQuantity: number
    priority: string
    reason: string
  }>
}

// Dashboard Summary Data
export interface DashboardSummaryData {
  salonId: string
  reportDate: string
  
  // Key metrics
  keyMetrics: {
    todaySales: {
      value: number
      formattedValue: string
      change: number | null
      trend: 'up' | 'down' | 'stable' | 'new'
    }
    todayBookings: {
      value: number
      change: number | null
      trend: 'up' | 'down' | 'stable' | 'new'
    }
    newCustomers: {
      value: number
      change: number | null
      trend: 'up' | 'down' | 'stable' | 'new'
    }
    averageSpend: {
      value: number
      formattedValue: string
      change: number | null
      trend: 'up' | 'down' | 'stable' | 'new'
    }
  }
  
  // Quick insights
  insights: {
    topPerformingService: string | null
    highValueCustomerCount: number
    criticalInventoryAlerts: number
    staffPerformanceRating: 'excellent' | 'good' | 'average' | 'needs_improvement'
  }
  
  // Performance indicators
  performance: {
    revenueTarget: number
    revenueAchievement: number
    targetAchievementPercentage: number
    monthlyProgress: number
    projectedMonthlyRevenue: number
  }
}

// ==============================================================================
// UI COMPONENT TYPES (Frontend Display)
// ==============================================================================

// Report Filter Options
export interface ReportFilters {
  dateRange: {
    startDate: string
    endDate: string
    preset?: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'this_month' | 'last_month' | 'custom'
  }
  staffIds?: string[]
  serviceIds?: string[]
  customerSegments?: string[]
  reportType: 'sales' | 'customers' | 'services' | 'inventory' | 'dashboard'
}

// Chart Data Types
export interface ChartDataPoint {
  date: string
  value: number
  formattedValue: string
  label: string
  category?: string
}

export interface RevenueChartData {
  daily: ChartDataPoint[]
  weekly: ChartDataPoint[]
  monthly: ChartDataPoint[]
  comparison: {
    current: ChartDataPoint[]
    previous: ChartDataPoint[]
    growthRate: number
  }
}

// Table Data Types
export interface TableColumn {
  key: string
  label: string
  sortable: boolean
  type: 'text' | 'number' | 'currency' | 'percentage' | 'date'
  format?: 'japanese_currency' | 'japanese_date' | 'percentage'
}

export interface TableRow {
  id: string
  [key: string]: any
}

export interface TableData {
  columns: TableColumn[]
  rows: TableRow[]
  pagination: {
    currentPage: number
    totalPages: number
    totalRows: number
    rowsPerPage: number
  }
  sorting: {
    column: string | null
    direction: 'asc' | 'desc' | null
  }
}

// Loading and Error States
export interface ReportLoadingState {
  isLoading: boolean
  loadingMessage?: string
  progress?: number
}

export interface ReportErrorState {
  hasError: boolean
  errorMessage?: string
  errorType?: 'network' | 'permission' | 'data' | 'unknown'
  retryable: boolean
}

// Report Export Options
export interface ReportExportOptions {
  format: 'pdf' | 'excel' | 'csv'
  includeCharts: boolean
  dateRange: {
    startDate: string
    endDate: string
  }
  sections: string[]
  language: 'japanese' | 'english'
  fileName?: string
}

// ==============================================================================
// API RESPONSE TYPES
// ==============================================================================

export interface ReportApiResponse<T> {
  success: boolean
  data: T | null
  error?: {
    message: string
    code: string
    details?: any
  }
  metadata?: {
    totalCount?: number
    lastRefresh?: string
    generatedAt: string
    executionTimeMs?: number
  }
}

// Paginated Response
export interface PaginatedReportResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrevious: boolean
  }
  filters: ReportFilters
  metadata: {
    generatedAt: string
    executionTimeMs: number
    cacheHit: boolean
  }
}

// ==============================================================================
// UTILITY TYPES
// ==============================================================================

// Japanese Cultural Formatting
export interface JapaneseFormatting {
  currency: (amount: number) => string
  date: (date: string | Date) => string
  percentage: (value: number) => string
  largeNumber: (value: number) => string
}

// Performance Metrics
export interface PerformanceMetrics {
  queryExecutionTime: number
  cacheHitRatio: number
  dataFreshness: string
  refreshStatus: 'current' | 'stale' | 'refreshing' | 'error'
}

// Feature Flags for Reports
export interface ReportFeatureFlags {
  enableRealTimeUpdates: boolean
  enableAdvancedAnalytics: boolean
  enableCustomerSegmentation: boolean
  enablePredictiveAnalytics: boolean
  enableExportFeatures: boolean
  enableEmailReports: boolean
}

// ==============================================================================
// TYPE GUARDS AND VALIDATION
// ==============================================================================

export function isDailySalesSummaryRow(obj: any): obj is DailySalesSummaryRow {
  return obj && typeof obj.salon_id === 'string' && typeof obj.total_revenue_with_tax === 'number'
}

export function isCustomerLifecycleCohortRow(obj: any): obj is CustomerLifecycleCohortRow {
  return obj && typeof obj.salon_id === 'string' && typeof obj.client_id === 'string'
}

export function isServiceAnalyticsRow(obj: any): obj is ServiceAnalyticsRow {
  return obj && typeof obj.salon_id === 'string' && typeof obj.service_id === 'string'
}

export function isInventoryMovementsRow(obj: any): obj is InventoryMovementsRow {
  return obj && typeof obj.salon_id === 'string' && typeof obj.product_id === 'string'
}

export function isMonthlyRevenueSummaryRow(obj: any): obj is MonthlyRevenueSummaryRow {
  return obj && typeof obj.salon_id === 'string' && typeof obj.revenue_month === 'string'
}

// ==============================================================================
// CONSTANTS
// ==============================================================================

export const REPORT_TYPES = {
  SALES: 'sales',
  CUSTOMERS: 'customers', 
  SERVICES: 'services',
  INVENTORY: 'inventory',
  DASHBOARD: 'dashboard'
} as const

export const JAPANESE_TERMS = {
  REPORTS: {
    SALES: '売上レポート',
    CUSTOMERS: 'お客様分析',
    SERVICES: 'サービス分析',
    INVENTORY: '在庫管理',
    DASHBOARD: 'ダッシュボード'
  },
  METRICS: {
    REVENUE: '売上',
    TRANSACTIONS: '取引',
    CUSTOMERS: 'お客様',
    AVERAGE_SPEND: '平均単価',
    GROWTH: '成長率'
  },
  STATUSES: {
    LOADING: '読み込み中...',
    ERROR: 'エラーが発生しました',
    NO_DATA: 'データがありません',
    SUCCESS: '完了'
  }
} as const

export const DATE_RANGES = {
  TODAY: 'today',
  YESTERDAY: 'yesterday',
  LAST_7_DAYS: 'last_7_days',
  LAST_30_DAYS: 'last_30_days',
  THIS_MONTH: 'this_month',
  LAST_MONTH: 'last_month',
  CUSTOM: 'custom'
} as const

// Additional types for test compatibility
export interface CohortAnalysis {
  initialSize: number
  retentionRates: {
    month1: number
    month2: number
    month3: number
  }
  averageRetention: number
}

export interface ChurnPrediction {
  riskLevel: 'low' | 'medium' | 'high'
  probability: number
  factors: string[]
  recommendedAction: string
}

export interface CustomerSegmentation {
  new: Array<any>
  regular: Array<any>
  atRisk: Array<any>
  churned: Array<any>
}

// Export configuration types
export interface ExportConfig {
  format: 'csv' | 'excel'
  encoding: 'utf8' | 'shift-jis'
  includeHeaders: boolean
  includeByteOrderMark: boolean
  batchSize?: number
}

export interface CSVExportResult {
  content: string | Buffer
  headers: Record<string, string>
  rowCount: number
  encoding: string
  size: number
  generatedAt: string
}

// ==============================================================================
// END OF REPORTS TYPES
// ==============================================================================