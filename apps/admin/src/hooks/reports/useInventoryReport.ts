/**
 * Inventory Report Hook - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive inventory analytics and alerts
 * - Stock level analysis with reorder recommendations
 * - Inventory turnover and velocity metrics
 * - Real-time stock alerts with Japanese messaging
 * - Financial impact analysis and profitability tracking
 */

'use client
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/lib/toast'
import type { InventoryAnalyticsData, PaginatedReportResponse } from '@salonx/shared-types'
const _supabase = createClient()

interface _UseInventoryReportOptions {
  stockStatus?:  'out_of_stock' | 'low_stock' | 'normal_stock' | 'overstock'
  velocityCategory?) => {
  const _queryClient = useQueryClient()
  
  const {
    stockStatus:  _stockStatus, _velocityCategory:  _velocityCategory, _reorderPriority:  _reorderPriority, _category:  _category, _alertsOnly = false:  _alertsOnly = false, _sortBy = 'turnover_rate':  _sortBy = 'turnover_rate', _includeDetails = false:  _includeDetails = false, _page = 1:  _page = 1, _limit = 100:  _limit = 100, _enabled = true:  _enabled = true} = options
  const _queryKey = [
    'inventory-analytics-report', _stockStatus, _velocityCategory, _reorderPriority, _category, _alertsOnly, _sortBy, _includeDetails, _page, _limit
  ]

  const {
    data:  _data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _isError:  _isError, _isFetching:  _isFetching} = useQuery({
    queryKey, _queryFn:  async (), _sortBy, _includeDetails:  includeDetails.toString(), _page:  page.toString(), _limit:  limit.toString()
        })

        if (stockStatus) params.append('stockStatus', _stockStatus)
        if (velocityCategory) params.append('velocityCategory', _velocityCategory)
        if (reorderPriority) params.append('reorderPriority', _reorderPriority)
        if (category) params.append('category', _category)
        const _response =  await fetch(`/api/reports/inventory?${params}`, {
          method:  'GET', headers:  {
            'Content-Type', _error)
        throw error
      }
    }, _enabled, _staleTime:  2 * 60 * 1000, _// 2 minutes (inventory changes frequently)
    gcTime:  5 * 60 * 1000, _// 5 minutes
    refetchInterval:  5 * 60 * 1000, _// Background refresh every 5 minutes
    refetchOnWindowFocus:  true, _retry:  (failureCount, error) => {
      if (error instanceof Error && error.message.includes('権限')) {
        return false
      }
      return failureCount < 3
    }
  })

  // Set up real-time subscription for inventory updates
  useEffect(() => {
    if (_!enabled) return

    const _channel =  supabase
      .channel('inventory-analytics-updates')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'inventory'
      }, _(payload) => {
        logger.info('[Inventory Report] Inventory update: ', _payload)
        // Invalidate inventory analytics queries
        queryClient.invalidateQueries({ 
          queryKey:  ['inventory-analytics-report'] 
        })
        
        // Show toast for critical stock changes
        if (payload.eventType === 'UPDATE') {
          const _oldStock = (payload.old as { current_stock?, {
        event:  '*', _schema:  'public', _table:  'inventory_movements'
      }, _(payload) => {
        // Inventory movements affect analytics
        queryClient.invalidateQueries({ 
          queryKey:  ['inventory-analytics-report'] 
        })
      })
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'mv_inventory_movements'
      }, _() => {
        // Materialized view updated
        queryClient.invalidateQueries({ 
          queryKey:  ['inventory-analytics-report'] 
        })
        
        toast.success('在庫分析データが更新されました')
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, _[queryClient, _enabled])

  // Error handling
  useEffect(() => {
    if (isError && error) {
      const _errorMessage = error instanceof Error 
        ? error.message:  '申し訳ございません、在庫分析データの取得中にエラーが発生しました'
      toast.error(errorMessage)
      logger.error('[Inventory Report Hook] Query error, _error)
    }
  }, _[isError, _error])

  return {
    // Data
    data:  data?.data?.[0] || null, _pagination:  data?.pagination, _metadata:  data?.metadata, _// States
    isLoading, _isFetching, _isError, _error, _// Actions
    refetch, _// Utilities
    queryKey
  }
}

/**
 * Hook for critical inventory alerts
 */
export const _useCriticalInventoryAlerts =  () => {
  const { data: _data, isLoading: _isLoading, error: _error, refetch: _refetch} = useInventoryReport({
    alertsOnly:  true, _sortBy:  'days_remaining', _limit:  50 // Focus on most critical alerts
  })

  const _alerts = data ? {
    criticalAlerts, _urgentReorders:  data.reorderPriorities.urgent, _highPriorityReorders:  data.reorderPriorities.high, _outOfStock:  data.stockStatus.outOfStock, _lowStock:  data.stockStatus.lowStock, _// Financial impact
    estimatedLostRevenue:  calculateLostRevenue(data.criticalAlerts), _// Action items
    immediateActions:  data.criticalAlerts
      .filter(alert => alert.alertType === 'critical')
      .map(alert => ({
        productName, _action:  alert.recommendedAction, _urgency:  'immediate', _financialImpact:  'high'
      })), _// Summary metrics
    totalAlertsCount:  data.criticalAlerts.length, _criticalCount:  data.criticalAlerts.filter(a => a.alertType === 'critical').length, _warningCount:  data.criticalAlerts.filter(a => a.alertType === 'warning').length
  } , _isLoading, _error, _refetch
  }
}

/**
 * Hook for inventory turnover analysis
 */
export const _useInventoryTurnover =  () => {
  const { data: _data, isLoading: _isLoading, error: _error} = useInventoryReport({
    sortBy:  'turnover_rate', _limit:  200 // Get comprehensive data for turnover analysis
  })

  const _turnoverAnalysis = data ? {
    // Velocity distribution
    velocity, _// Financial performance
    stockValue:  data.stockValue, _// Turnover insights
    fastMovingProducts:  data.velocity.fastMoving, _slowMovingProducts:  data.velocity.slowMoving, _stagnantProducts:  data.velocity.noMovement, _// Performance ratios
    turnoverEfficiency:  calculateTurnoverEfficiency(data), _// Revenue optimization
    revenueOptimization:  {
      potentialRevenue, _currentStockValue:  data.stockValue.totalRetailValue, _turnoverRatio:  data.stockValue.estimatedMonthlyRevenue > 0 
        ? data.stockValue.totalRetailValue / data.stockValue.estimatedMonthlyRevenue 
        , _// Category breakdown
    categoryPerformance:  calculateCategoryTurnover(data), _// Recommendations
    optimizationRecommendations:  generateTurnoverRecommendations(data)
    
  } , _isLoading, _error
  }
}

/**
 * Hook for inventory valuation and financial impact
 */
export const _useInventoryValuation =  () => {
  const { data: _data, isLoading: _isLoading, error: _error} = useInventoryReport({
    sortBy:  'stock_value', _limit:  500 // Get all products for valuation
  })

  const _valuation = data ? {
    // Current valuation
    totalStockValue, _retail:  data.stockValue.totalRetailValue, _potentialProfit:  data.stockValue.totalRetailValue - data.stockValue.totalCostValue, _profitMargin:  data.stockValue.totalCostValue > 0 
        ? ((data.stockValue.totalRetailValue - data.stockValue.totalCostValue) / data.stockValue.totalCostValue) * 100 
        , _// Revenue potential
    revenueForecasting:  {
      monthlyEstimate, _annualProjection:  data.stockValue.estimatedMonthlyRevenue * 12, _turnoverRate:  data.stockValue.totalRetailValue > 0 
        ? (data.stockValue.estimatedMonthlyRevenue * 12) / data.stockValue.totalRetailValue 
        , _// Risk assessment
    riskAnalysis:  {
      overstockValue, _slowMovingValue:  calculateSlowMovingValue(data), _obsolescenceRisk:  calculateObsolescenceRisk(data)
    }, _// Working capital efficiency
    workingCapitalMetrics:  {
      inventoryDays, _cashConversionCycle:  estimateCashConversionCycle(data), _workingCapitalRatio:  calculateWorkingCapitalRatio(data)
    }
    
  } , _isLoading, _error
  }
}

/**
 * Hook for inventory reorder recommendations
 */
export const _useInventoryReorderRecommendations =  () => {
  const { data: _data, isLoading: _isLoading, error: _error} = useInventoryReport({
    alertsOnly:  false, _sortBy:  'days_remaining', _limit:  300
  })

  const _recommendations = data ? {
    // Priority-based recommendations
    urgentReorders, _products:  data.criticalAlerts.filter(alert => alert.alertType === 'critical'), _estimatedCost:  calculateReorderCost(data.criticalAlerts.filter(alert => alert.alertType === 'critical')), _timeframe:  '今すぐ'
    }, highPriorityReorders:  {
      count, _products:  data.criticalAlerts.filter(alert => alert.alertType === 'warning'), _estimatedCost:  calculateReorderCost(data.criticalAlerts.filter(alert => alert.alertType === 'warning')), _timeframe:  '1週間以内'
    }, plannedReorders:  {
      count, _timeframe:  '2-3週間以内'
    }, _// Stock reduction recommendations
    overstockReduction:  {
      count, _recommendedActions:  [
        'プロモーションの実施', 'バンドル販売の検討', '在庫処分セールの計画'
      ]
    }, _// Financial impact
    financialImpact:  {
      totalReorderCost, _potentialLostSales:  calculatePotentialLostSales(data), _overstockCost:  calculateOverstockCost(data)
    }, _// Automation opportunities
    automationRecommendations:  generateAutomationRecommendations(data)
    
  } , _isLoading, _error
  }
}

/**
 * Hook for exporting inventory data
 */
export const _useExportInventoryReport =  () => {
  const _exportToCSV = async (options:  UseInventoryReportOptions & { filename?) => {
    try {
      const _params = new URLSearchParams({
        alertsOnly:  (options.alertsOnly || false).toString(), _sortBy:  options.sortBy || 'turnover_rate', _includeDetails:  'true', _format:  'csv'
      })

      if (options.stockStatus) params.append('stockStatus', _options.stockStatus)
      if (options.category) params.append('category', _options.category)
      const _response =  await fetch(`/api/reports/inventory/export?${params}`, {
        method:  'GET'
      })

      if (!response.ok) {
        throw new Error('エクスポートに失敗しました')
      }

      const _blob = await response.blob()
      const _url = window.URL.createObjectURL(blob)
      const _link = document.createElement('a')
      link.href = url
      link.download = options.filename || 
        `inventory-report-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast.success('在庫データをエクスポートしました')
    } catch (error) {
      logger.error('[Inventory Export] Error, _error)
      toast.error('エクスポートに失敗しました。もう一度お試しください。')
    }
  }

  return {
    exportToCSV
  }
}

// Helper functions for calculations

import type { UnknownRecord } from '@/types/common-types'
function _calculateLostRevenue(alerts:  UnknownRecord[]), _alert) => sum + (alert.daysSinceRestock || 0) * 1000, _0) // Simplified calculation
}

function _calculateTurnoverEfficiency(data:  InventoryAnalyticsData), 'トリートメント'], _mediumTurnover:  ['スタイリング剤'], _lowTurnover:  ['機器', '備品']
  }
}

function _generateTurnoverRecommendations(data:  InventoryAnalyticsData), _alert) => sum + (alert.minimumStock * 1000), 0) // Simplified
}

function _calculateTotalReorderCost(data: InventoryAnalyticsData): number {
  return (data.reorderPriorities.urgent + data.reorderPriorities.high) * 5000 // Simplified
}

function _calculatePotentialLostSales(data: InventoryAnalyticsData): number {
  return data.stockStatus.outOfStock * 10000 // Simplified
}

function _calculateOverstockCost(data: InventoryAnalyticsData): number {
  return data.stockStatus.overstock * 2000 // Carrying cost
}

function _generateAutomationRecommendations(data: InventoryAnalyticsData): string[] {
  const _recommendations = []
  
  if (data.reorderPriorities.urgent > 5) {
    recommendations.push('自動発注システムの導入を検討してください')
  }
  
  if (data.criticalAlerts.length > 10) {
    recommendations.push('在庫アラート自動化の設定を見直してください')
  }
  
  recommendations.push('定期的な在庫分析レポートの自動生成を設定してください')
  return recommendations
}