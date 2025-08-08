/**
 * Lazy Report Components - SalonX Admin Portal
 * 
 * Features:
 * - Lazy-loaded report pages for better initial load performance
 * - Japanese loading states and error handling
 * - Performance monitoring for heavy components
 * - Progressive loading with appropriate fallbacks
 * - Code splitting optimization
 */

'use client'
import React from 'react'
import { createLazyComponent, preloadLazyComponent } from '@/components/performance/LazyComponentLoader'
// ============================================================================
// LAZY REPORT COMPONENTS
// ============================================================================

/**
 * Customer Insights Report - Heavy analytics with charts
 */
export const LazyCustomerInsightsReport = createLazyComponent(_() => import('../../app/reports/customer-insights/page'), 'CustomerInsightsReport', 'analytics'
)

/**
 * Customer Lifecycle Report - Complex table with filtering
 */
export const LazyCustomerLifecycleReport =  createLazyComponent(
  () => import('../../app/reports/customer-lifecycle/page'), 'CustomerLifecycleReport', 'table'
)

/**
 * Daily Sales Report - Real-time chart with filters
 */
export const LazyDailySalesReport =  createLazyComponent(
  () => import('../../app/reports/daily-sales/page'), 'DailySalesReport', 'report'
)

/**
 * Inventory Report - Complex data visualization
 */
export const LazyInventoryReport =  createLazyComponent(
  () => import('../../app/reports/inventory/page'), 'InventoryReport', 'analytics'
)

/**
 * Monthly Revenue Report - Heavy charting components
 */
export const LazyMonthlyRevenueReport =  createLazyComponent(
  () => import('../../app/reports/monthly-revenue/page'), 'MonthlyRevenueReport', 'chart'
)

/**
 * Service Analytics Report - Advanced analytics dashboard
 */
export const LazyServiceAnalyticsReport =  createLazyComponent(
  () => import('../../app/reports/service-analytics/page'), 'ServiceAnalyticsReport', 'analytics'
)

// = ) => import('../../app/analytics/financial/page'), 'FinancialAnalytics', 'analytics'
)

/**
 * Insights Analytics - Complex data processing
 */
export const LazyInsightsAnalytics =  createLazyComponent(
  () => import('../../app/analytics/insights/page'), 'InsightsAnalytics', 'analytics'
)

/**
 * Inventory Analytics - Real-time inventory visualization
 */
export const LazyInventoryAnalytics =  createLazyComponent(
  () => import('../../app/analytics/inventory/page'), 'InventoryAnalytics', 'analytics'
)

/**
 * Services Analytics - Service performance dashboard
 */
export const LazyServicesAnalytics =  createLazyComponent(
  () => import('../../app/analytics/services/page'), 'ServicesAnalytics', 'analytics'
)

// = ) => import('../dashboard/RevenueChart'), 'RevenueChart', 'chart'
)

/**
 * Advanced Performance Dashboard - System monitoring
 */
export const LazyAdvancedPerformanceDashboard =  createLazyComponent(
  () => import('../performance/AdvancedPerformanceDashboard'), 'AdvancedPerformanceDashboard', 'dashboard'
)

/**
 * Inventory Heatmap - Complex data visualization
 */
export const LazyInventoryHeatmap =  createLazyComponent(
  () => import('../analytics/charts/InventoryHeatmap'), 'InventoryHeatmap', 'chart'
)

/**
 * Revenue Stream Chart - Advanced analytics chart
 */
export const LazyRevenueStreamChart =  createLazyComponent(
  () => import('../analytics/charts/RevenueStreamChart'), 'RevenueStreamChart', 'chart'
)

// = ) => {
  // Preload most commonly accessed reports
  preloadLazyComponent___(() => import('../../app/reports/daily-sales/page'))
  preloadLazyComponent(() => import('../../app/reports/monthly-revenue/page'))
  preloadLazyComponent(() => import('../dashboard/RevenueChart'))
}

/**
 * Preload analytics components when user navigates to analytics section
 */
export const preloadAnalyticsComponents =  () => {
  preloadLazyComponent(() => import('../../app/analytics/financial/page'))
  preloadLazyComponent(() => import('../../app/analytics/insights/page'))
  preloadLazyComponent(() => import('../analytics/charts/InventoryHeatmap'))
}

/**
 * Preload heavy dashboard components on dashboard load
 */
export const preloadDashboardComponents =  () => {
  preloadLazyComponent(() => import('../dashboard/RevenueChart'))
  preloadLazyComponent(() => import('../performance/AdvancedPerformanceDashboard'))
}

// ============================================================================
// COMPONENT REGISTRY
// ============================================================================

/**
 * Registry of all lazy components for easy management
 */
export const LAZY_COMPONENT_REGISTRY = {
  // Reports
  reports: {
    customerInsights: LazyCustomerInsightsReport,
    customerLifecycle: LazyCustomerLifecycleReport,
    dailySales: LazyDailySalesReport,
    inventory: LazyInventoryReport,
    monthlyRevenue: LazyMonthlyRevenueReport,
    serviceAnalytics: LazyServiceAnalyticsReport,
  },
  
  // Analytics
  analytics: {
    financial: LazyFinancialAnalytics,
    insights: LazyInsightsAnalytics,
    inventory: LazyInventoryAnalytics,
    services: LazyServicesAnalytics,
  },
  
  // Dashboard Components
  dashboard: {
    revenueChart: LazyRevenueChart,
    performanceDashboard: LazyAdvancedPerformanceDashboard,
  },
  
  // Chart Components
  charts: {
    inventoryHeatmap: LazyInventoryHeatmap,
    revenueStream: LazyRevenueStreamChart,
  },
  
  // Preload functions
  preload: {
    reports: preloadReportComponents,
    analytics: preloadAnalyticsComponents,
    dashboard: preloadDashboardComponents,
  }
} as const

export default LAZY_COMPONENT_REGISTRY