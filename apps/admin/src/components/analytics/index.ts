/**
 * Analytics Components Index - SalonX Admin Portal
 * 
 * Centralized exports for all analytics and business intelligence components
 * Professional naming conventions with no Marvel references
 */

// Advanced Chart Components
export { RevenueStreamChart } from './charts/RevenueStreamChart'
export { InventoryHeatmap } from './charts/InventoryHeatmap'
// Service Analytics Components  
export { ServicePopularityChart } from './services/ServicePopularityChart'
export { ServiceRevenueAnalytics } from './services/ServiceRevenueAnalytics'
export { ServiceTrendAnalysis } from './services/ServiceTrendAnalysis'
export { ServicePerformanceMetrics } from './services/ServicePerformanceMetrics'
// Inventory Analytics Components
export { InventoryTurnoverChart } from './inventory/InventoryTurnoverChart'
export { SupplierPerformanceAnalytics } from './inventory/SupplierPerformanceAnalytics'
export { CostAnalysisDisplay } from './inventory/CostAnalysisDisplay'
export { InventoryOptimizationInsights } from './inventory/InventoryOptimizationInsights'
// Financial Analytics Components
export { ProfitMarginAnalytics } from './financial/ProfitMarginAnalytics'
export { CostCenterBreakdown } from './financial/CostCenterBreakdown'
export { ROICalculator } from './financial/ROICalculator'
export { FinancialHealthMetrics } from './financial/FinancialHealthMetrics'
// Business Intelligence Components
export { PatternRecognitionDisplay } from './insights/PatternRecognitionDisplay'
export { OptimizationRecommendations } from './insights/OptimizationRecommendations'
export { PredictiveAnalytics } from './insights/PredictiveAnalytics'
export { BusinessHealthDashboard } from './insights/BusinessHealthDashboard'
// Shared Analytics Types
export type {
  RevenueStreamData,
  InventoryHeatmapData
} from './charts/RevenueStreamChart'
// Analytics Utilities
export { formatCurrency, formatPercentage, formatNumber } from './utils/formatters'
export { calculateGrowthRate, calculateROI, calculateMargin } from './utils/calculations'