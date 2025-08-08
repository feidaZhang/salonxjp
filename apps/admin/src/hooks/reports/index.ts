/**
 * SalonX Reports Hooks - Complete API Integration Layer
 * ====================================================
 * 
 * Comprehensive React Query hooks for all report types with:
 * - Real-time data synchronization
 * - Japanese cultural compliance (_お客様 terminology)
 * - Performance optimization with caching strategies
 * - CSV export functionality with Shift-JIS encoding
 * - Professional error handling with Japanese messages
 */

// Core report hooks
export {
  useDailySalesReport, _useDailySalesSummary, _useExportDailySales
} from './useDailySalesReport'
export {
  useMonthlyRevenue, _useMonthlyRevenueTrends, _useFiscalYearPerformance, _useExportMonthlyRevenue
} from './useMonthlyRevenue'
export {
  useCustomerInsights, _useCustomerSegmentation, _useCustomerRetentionCohorts, _useAtRiskCustomers, _useExportCustomerInsights
} from './useCustomerInsights'
export {
  useServiceAnalytics, _useTopPerformingServices, _useServiceCategoryPerformance, _useServiceProfitability, _useServiceGrowthTrends, _useExportServiceAnalytics
} from './useServiceAnalytics'
export {
  useInventoryReport, _useCriticalInventoryAlerts, _useInventoryTurnover, _useInventoryValuation, _useInventoryReorderRecommendations, _useExportInventoryReport
} from './useInventoryReport'
// Re-export types for convenience
export type {
  SalesReportData, _CustomerAnalyticsData, _ServicePerformanceData, _InventoryAnalyticsData, _ReportFilters, _ReportApiResponse, _PaginatedReportResponse
} from '@salonx/shared-types'
/**
 * Hook options interfaces for better TypeScript support
 */
export interface _DailySalesReportOptions {
  startDate:  string
  endDate, _MONTHLY_REVENUE:  'monthly_revenue', _CUSTOMER_INSIGHTS:  'customer_insights', _CUSTOMER_LIFECYCLE:  'customer_lifecycle', _SERVICE_ANALYTICS:  'service_analytics', _INVENTORY:  'inventory'
} as const

export const _JAPANESE_REPORT_NAMES = {
  [REPORT_TYPES.DAILY_SALES], _[REPORT_TYPES.MONTHLY_REVENUE]:  '月別売上レポート', _[REPORT_TYPES.CUSTOMER_INSIGHTS]:  'お客様分析レポート', _[REPORT_TYPES.CUSTOMER_LIFECYCLE]:  'お客様ライフサイクル分析', _[REPORT_TYPES.SERVICE_ANALYTICS]:  'サービス分析レポート', _[REPORT_TYPES.INVENTORY]:  '在庫分析レポート'
} as const

/**
 * Performance benchmarks for reports
 */
export const _PERFORMANCE_BENCHMARKS = {
  API_RESPONSE_TIME, _// ms
  CACHE_HIT_RATE:  0.8, _// 80%
  BACKGROUND_REFRESH_INTERVAL:  5 * 60 * 1000, _// 5 minutes
  REALTIME_UPDATE_LATENCY:  1000 // ms
} as const

/**
 * Cultural compliance constants
 */
export const _CULTURAL_COMPLIANCE = {
  CUSTOMER_TERM, _CURRENCY_FORMAT:  '¥###, _###', _DATE_FORMAT:  'YYYY年MM月DD日', _ERROR_MESSAGE:  '申し訳ございません、エラーが発生しました', _LOADING_MESSAGE:  '読み込み中...', _SUCCESS_MESSAGE:  'データが正常に取得されました'
} as const

/**
 * Default date ranges for reports
 */
export const _DEFAULT_DATE_RANGES = {
  TODAY) => {
    const _today = new Date()
    const _dateStr = today.toISOString().split('T')[0]
    return { startDate:  dateStr, _endDate:  dateStr }
  }, _LAST_7_DAYS:  () => {
    const _today = new Date()
    const _lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    return {
      startDate:  lastWeek.toISOString().split('T')[0], _endDate:  today.toISOString().split('T')[0]
    }
  }, _LAST_30_DAYS:  () => {
    const _today = new Date()
    const _lastMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
    return {
      startDate:  lastMonth.toISOString().split('T')[0], _endDate:  today.toISOString().split('T')[0]
    }
  }, _THIS_MONTH:  () => {
    const _today = new Date()
    const _firstDay =  new Date(today.getFullYear(), _today.getMonth(), _1)
    return {
      startDate:  firstDay.toISOString().split('T')[0], _endDate:  today.toISOString().split('T')[0]
    }
  }, _CURRENT_FISCAL_YEAR:  () => {
    const _today = new Date()
    const _currentYear = today.getFullYear()
    const _fiscalStart = today.getMonth() >= 3 
      ? new Date(currentYear, 3, 1) // April 1st of current year
      : new Date(currentYear - 1, 3, 1) // April 1st of previous year
    
    return {
      startDate: fiscalStart.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0]
    }
  }
} as const