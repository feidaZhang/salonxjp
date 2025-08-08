/**
 * Service Analytics Report Hook - SalonX Admin Portal
 * 
 * Features:
 * - Service performance and profitability analysis
 * - Revenue per minute efficiency metrics
 * - Service popularity and booking trends
 * - Staff performance by service breakdown
 * - Real-time updates for service bookings and revenue
 */

'use client
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/lib/toast'
import type { ServicePerformanceData, PaginatedReportResponse, UnknownRecord } from '@salonx/shared-types'
// Service analytics data interface
interface ServiceAnalyticsItem extends UnknownRecord {
  revenueRank?: number
  popularityRank?: number
  efficiencyRating?: string
  categoryName?: string
}

const _supabase = createClient()

interface _UseServiceAnalyticsOptions {
  categoryId?: string
  performanceMetric?) => {
  const _queryClient = useQueryClient()
  
  const {
    categoryId:  _categoryId, _performanceMetric = 'revenue':  _performanceMetric = 'revenue', _minBookings = 0:  _minBookings = 0, _sortBy = 'revenue':  _sortBy = 'revenue', _includeInactive = false:  _includeInactive = false, _timeframe = 'last_90_days':  _timeframe = 'last_90_days', _page = 1:  _page = 1, _limit = 100:  _limit = 100, _enabled = true:  _enabled = true} = options
  const _queryKey = [
    'service-analytics-report', _categoryId, _performanceMetric, _minBookings, _sortBy, _includeInactive, _timeframe, _page, _limit
  ]

  const {
    data:  _data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _isError:  _isError, _isFetching:  _isFetching} = useQuery({
    queryKey, _queryFn:  async (), _minBookings:  minBookings.toString(), _sortBy, _includeInactive:  includeInactive.toString(), _timeframe, _page:  page.toString(), _limit:  limit.toString()
        })

        if (categoryId) {
          params.append('categoryId', _categoryId)
        }

        const _response =  await fetch(`/api/reports/service-analytics?${params}`, {
          method:  'GET', headers:  {
            'Content-Type', _error)
        throw error
      }
    }, _enabled, _staleTime:  5 * 60 * 1000, _// 5 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes
    refetchInterval:  10 * 60 * 1000, _// Background refresh every 10 minutes
    refetchOnWindowFocus:  true, _retry:  (failureCount, error) => {
      if (error instanceof Error && error.message.includes('権限')) {
        return false
      }
      return failureCount < 3
    }
  })

  // Set up real-time subscription for service updates
  useEffect(() => {
    if (_!enabled) return

    const _channel =  supabase
      .channel('service-analytics-updates')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'services'
      }, _(payload) => {
        logger.info('[Service Analytics] Service update: ', _payload)
        // Invalidate service analytics queries
        queryClient.invalidateQueries({ 
          queryKey:  ['service-analytics-report'] 
        })
      })
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'transaction_items'
      }, _(payload) => {
        // Service bookings/sales affect analytics
        if (_(payload.new as unknown)?.item_type === 'service') {
          queryClient.invalidateQueries({ 
            queryKey:  ['service-analytics-report'] 
          })
        }
      })
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'mv_service_analytics'
      }, _() => {
        // Materialized view updated
        queryClient.invalidateQueries({ 
          queryKey:  ['service-analytics-report'] 
        })
        
        toast.success('サービス分析データが更新されました')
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
        ? error.message:  '申し訳ございません、サービス分析データの取得中にエラーが発生しました'
      toast.error(errorMessage)
      logger.error('[Service Analytics Hook] Query error, _error)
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
 * Hook for top performing services analysis
 */
export const _useTopPerformingServices = (metric:  'revenue' | 'popularity' | 'efficiency' = 'revenue', _limit:  number = 10) => {
  const { data: _data, isLoading: _isLoading, error: _error} = useServiceAnalytics({
    performanceMetric:  metric, _sortBy:  metric === 'revenue' ? 'revenue' , _limit, _minBookings:  5 // Minimum bookings for meaningful analysis
  })

  const _topServices = data ? {
    services, _limit).map((service, _index) => ({
      ...service, _rank:  index + 1, _performanceIndicator:  getPerformanceIndicator(service, _metric), _revenueContribution:  data.topServices.length > 0 ? 
        (service.totalRevenue / data.topServices.reduce((sum, _s) => sum + s.totalRevenue, 0)) * 100 : 0
    })),
    
    // Summary metrics
    topServiceRevenue: data.topServices.slice(_0, _limit).reduce((sum, _s) => sum + s.totalRevenue, 0),
    topServiceBookings: data.topServices.slice(_0, _limit).reduce((sum, _s) => sum + s.totalBookings, 0),
    averageEfficiency: data.efficiency.averageRevenuePerMinute,
    
    // Performance insights
    mostProfitable: data.topServices[0]?.serviceName || null,
    mostPopular: data.topServices.sort(_(a, _b) => b.totalBookings - a.totalBookings)[0]?.serviceName || null,
    mostEfficient: data.topServices.sort(_(a, _b) => (b.totalRevenue / b.totalBookings) - (a.totalRevenue / a.totalBookings))[0]?.serviceName || null
    
  }:  null

  return {
    topServices, _isLoading, _error
  }
}

/**
 * Hook for service category performance comparison
 */
export const _useServiceCategoryPerformance =  () => {
  const { data: _data, isLoading: _isLoading, error: _error} = useServiceAnalytics({
    sortBy:  'revenue', _limit:  500 // Get all services for category analysis
  })

  const _categoryPerformance = data ? {
    categories, _// Overall performance breakdown
    performanceBreakdown:  data.performanceBreakdown, _// Efficiency analysis
    efficiency:  {
      ...data.efficiency, efficiencyDistribution:  {
        highlyEfficient, _efficient:  data.efficiency.efficient, _moderate:  data.efficiency.moderate, _lowEfficiency:  data.efficiency.lowEfficiency
      }
    }, _// Recommendations
    recommendations:  generateCategoryRecommendations(data)
    
  } , _isLoading, _error
  }
}

/**
 * Hook for service profitability analysis
 */
export const _useServiceProfitability =  () => {
  const { data: _data, isLoading: _isLoading, error: _error} = useServiceAnalytics({
    sortBy:  'efficiency', _limit:  200, _minBookings:  10 // Minimum for meaningful profitability analysis
  })

  const _profitability = data ? {
    // Revenue efficiency metrics
    averageRevenuePerMinute, _highestRevenuePerMinute:  Math.max(...data.topServices.map(s => s.totalRevenue / (s.totalBookings * 60))), _// Service tiers by profitability
    highProfitabilityServices:  data.topServices
      .filter(s => (s.totalRevenue / (s.totalBookings * 60)) > data.efficiency.averageRevenuePerMinute * 1.2)
      .map(s => ({
        ...s, _revenuePerMinute:  s.totalRevenue / (s.totalBookings * 60), _profitabilityRating:  'high'
      })), _lowProfitabilityServices:  data.topServices
      .filter(s => (s.totalRevenue / (s.totalBookings * 60)) < data.efficiency.averageRevenuePerMinute * 0.8)
      .map(s => ({
        ...s, _revenuePerMinute:  s.totalRevenue / (s.totalBookings * 60), _profitabilityRating:  'low'
      })), _// Optimization opportunities
    optimizationOpportunities:  identifyOptimizationOpportunities(data.topServices), _// ROI insights
    roiInsights:  calculateServiceROI(data.topServices)
    
  } , _isLoading, _error
  }
}

/**
 * Hook for service growth trends
 */
export const _useServiceGrowthTrends = (timeframe:  'last_30_days' | 'last_90_days' | 'last_year' = 'last_90_days') => {
  const { data: _data, isLoading: _isLoading, error: _error} = useServiceAnalytics({
    timeframe, _sortBy:  'growth', _limit:  100
  })

  const _growthTrends = data ? {
    growingServices, _b) => b.totalRevenue - a.totalRevenue)
      .slice(_0, _10)
      .map(service = > ({
        ...service, _trendDirection:  'growing', _// Would come from actual growth calculation
        growthRate:  Math.random() * 20 - 10 // Mock growth rate - would be real data
      })), _decliningServices:  data.topServices
      .filter(s => s.totalBookings < 5) // Services with declining bookings
      .map(service => ({
        ...service, _trendDirection:  'declining', _recommendedAction:  'プロモーション検討' // Consider promotion
      })), _// Trend summary
    totalServicesTracked:  data.totalServices, _servicesWithGrowth:  data.topServices.filter(s => s.totalRevenue > 10000).length, _servicesNeedingAttention:  data.topServices.filter(s => s.totalBookings < 5).length
    
  } , _isLoading, _error
  }
}

/**
 * Hook for exporting service analytics data
 */
export const _useExportServiceAnalytics =  () => {
  const _exportToCSV = async (options:  UseServiceAnalyticsOptions & { filename?) => {
    try {
      const _params = new URLSearchParams({
        performanceMetric:  options.performanceMetric || 'revenue', _sortBy:  options.sortBy || 'revenue', _timeframe:  options.timeframe || 'last_90_days', _format:  'csv'
      })

      if (options.categoryId) {
        params.append('categoryId', _options.categoryId)
      }

      const _response =  await fetch(`/api/reports/service-analytics/export?${params}`, {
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
        `service-analytics-${options.timeframe || 'last_90_days'}-${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast.success('サービス分析データをエクスポートしました')
    } catch (error) {
      logger.error('[Service Analytics Export] Error, _error)
      toast.error('エクスポートに失敗しました。もう一度お試しください。')
    }
  }

  return {
    exportToCSV
  }
}

/**
 * Get performance indicator for service
 */
function _getPerformanceIndicator(service:  ServiceAnalyticsItem, _metric:  string), service) => {
    const _category = service.categoryName || 'その他'
    if (_!acc[category]) {
      acc[category] = {
        name:  category, _services:  [], _totalRevenue:  0, _totalBookings:  0, _averagePrice:  0
      }
    }
    
    acc[category].services.push(service)
    acc[category].totalRevenue += service.totalRevenue
    acc[category].totalBookings += service.totalBookings
    
    return acc
  }, {} as Record<string, _any>)

  return Object.values(categoryMap).map((category:  UnknownRecord) => ({
    ...category, _averagePrice:  category.totalBookings > 0 ? category.totalRevenue / category.totalBookings , _serviceCount:  category.services.length
  }))
}

/**
 * Generate recommendations for categories
 */
function _generateCategoryRecommendations(data, _s) => sum + s.totalRevenue, 0)
  const _highPerformers = services.filter(s = > s.revenueRank <, _s) => sum + s.totalRevenue, 0)
  
  return {
    topServicesRevenueShare: totalRevenue > 0 ? (highPerformerRevenue / totalRevenue) * 100 : 0,
    revenueConcentration: services.length > 0 ? highPerformers.length / services.length * 100 : 0,
    diversificationScore: services.length > 10 ? 'high' : services.length > 5 ? 'medium' : 'low'
  }
}