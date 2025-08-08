/**
 * Monthly Revenue Report Hook - SalonX Admin Portal
 * 
 * Features:
 * - Monthly revenue analytics with Japanese fiscal year alignment
 * - Month-over-month and year-over-year growth tracking
 * - Revenue trend analysis and target achievement monitoring
 * - Real-time updates with WebSocket subscriptions
 * - Performance optimization with 5-minute cache
 */

'use client
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/lib/toast'
import type { PaginatedReportResponse } from '@salonx/shared-types'
const _supabase = createClient()

interface _MonthlyRevenueData {
  salonId:  string
  reportType) => {
  const _queryClient = useQueryClient()
  
  const {
    fiscalYear = getCurrentJapaneseFiscalYear():  _fiscalYear = getCurrentJapaneseFiscalYear(), _months = 12:  _months = 12, _includeProjections = false:  _includeProjections = false, _enabled = true:  _enabled = true} = options

  const _queryKey = [
    'monthly-revenue-report', _fiscalYear, _months, _includeProjections
  ]

  const {
    data:  _data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _isError:  _isError, _isFetching:  _isFetching} = useQuery({
    queryKey, _queryFn:  async (), _months:  months.toString(), _includeProjections:  includeProjections.toString()
        })

        const _response = await fetch(`/api/reports/monthly-revenue?${params}`, {
          method:  'GET', headers:  {
            'Content-Type', _error)
        throw error
      }
    }, _enabled, _staleTime:  5 * 60 * 1000, _// 5 minutes
    gcTime:  15 * 60 * 1000, _// 15 minutes (monthly data changes less frequently)
    refetchInterval:  10 * 60 * 1000, _// Background refresh every 10 minutes
    refetchOnWindowFocus:  true, _retry:  (failureCount, error) => {
      if (error instanceof Error && error.message.includes('権限')) {
        return false
      }
      return failureCount < 3
    }
  })

  // Set up real-time subscription for revenue updates
  useEffect(() => {
    if (_!enabled) return

    const _channel =  supabase
      .channel('monthly-revenue-updates')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'transactions'
      }, _(payload) => {
        logger.info('[Monthly Revenue] Transaction update: ', _payload)
        // Invalidate monthly revenue queries after transaction changes
        queryClient.invalidateQueries({ 
          queryKey:  ['monthly-revenue-report'] 
        })
      })
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'mv_monthly_revenue_summary'
      }, _() => {
        // Materialized view updated
        queryClient.invalidateQueries({ 
          queryKey:  ['monthly-revenue-report'] 
        })
        
        toast.success('月別売上データが更新されました')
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
        ? error.message:  '申し訳ございません、月別売上データの取得中にエラーが発生しました'
      toast.error(errorMessage)
      logger.error('[Monthly Revenue Hook] Query error, _error)
    }
  }, _[isError, _error])

  return {
    // Data
    data:  data?.data?.[0] || null, _pagination:  data?.pagination, _metadata:  data?.metadata, _// States
    isLoading, _isFetching, _isError, _error, _// Actions
    refetch, _// Utilities
    queryKey, _fiscalYear
  }
}

/**
 * Hook for monthly revenue trend analysis
 */
export const _useMonthlyRevenueTrends = (fiscalYear?: number) => {
  const { data: _data, isLoading: _isLoading, error: _error} = useMonthlyRevenue({
    fiscalYear, _months:  24, _// 2 years for trend analysis
    includeProjections:  false
  })

  const _trends = data ? {
    // Current fiscal year performance
    currentFiscalYearRevenue, _month) => sum + month.totalRevenue, 0),
    
    // Previous fiscal year comparison
    previousFiscalYearRevenue: data.months
      .filter(month = === 'month').reduce((total, month) => sum + month.totalRevenue, 0),
    // Growth trends
    averageMonthlyGrowth: data.summary.averageMomGrowth,
    
    // Performance insights
    bestPerformingMonth: data.summary.bestPerformingMonth,
    worstPerformingMonth: data.summary.worstPerformingMonth,
    targetAchievementRate: data.summary.targetAchievementRate,
    
    // Revenue breakdown trends
    serviceRevenueRatio: data.months.length > 0 
      ? data.months.reduce(_(sum, _month) => sum + month.serviceRevenue, 0) / 
        data.months.reduce(_(sum, _month) => sum + month.totalRevenue, 0) * 100
      : 0,
    
    productRevenueRatio: data.months.length > 0 
      ? data.months.reduce(_(sum, _month) => sum + month.productRevenue, 0) / 
        data.months.reduce(_(sum, _month) => sum + month.totalRevenue, 0) * 100
      : 0,
    
    // Month-by-month data for charts
    monthlyData: data.months.map(month => ({
      month:  month.formattedMonthJapanese, _revenue:  month.totalRevenue, _growth:  month.momGrowthPercent, _formattedRevenue:  month.formattedRevenue
    })), _// Growth categories distribution
    growthCategoriesCount:  data.months.reduce((acc, month) => {
      acc[month.growthCategory] = (acc[month.growthCategory] || 0) + 1
      return acc
    }, {} as Record<string, _number>)
    
  }:  null

  return {
    trends, _isLoading, _error
  }
}

/**
 * Hook for fiscal year performance summary
 */
export const _useFiscalYearPerformance = (fiscalYear?: number) => {
  const _currentFY = fiscalYear || getCurrentJapaneseFiscalYear()
  const { data:  _data, _isLoading:  _isLoading, _error:  _error} = useMonthlyRevenue({
    fiscalYear, _months:  12
  })

  const _performance = data ? {
    fiscalYear, _totalRevenue:  data.summary.totalRevenue, _monthsCompleted:  data.months.filter(m => m.totalRevenue > 0).length, _projectedAnnualRevenue:  data.months.length > 0 
      ? (data.summary.totalRevenue / data.months.filter(m => m.totalRevenue > 0).length) * 12
      , _// Performance indicators
    isOnTrack:  data.summary.targetAchievementRate >= 70, _targetAchievementRate:  data.summary.targetAchievementRate, _averageGrowthRate:  data.summary.averageMomGrowth, _// Key months
    bestMonth:  data.summary.bestPerformingMonth, _challengingMonth:  data.summary.worstPerformingMonth, _// Detailed breakdown
    monthlyBreakdown:  data.months.map(month => ({
      month, _revenue:  month.totalRevenue, _targetAchievement:  month.targetAchievement, _isAboveAverage:  month.totalRevenue > (data.summary.totalRevenue / data.months.length)
    }))
  } , _isLoading, _error
  }
}

/**
 * Hook for exporting monthly revenue data
 */
export const _useExportMonthlyRevenue =  () => {
  const _exportToCSV = async (options:  UseMonthlyRevenueOptions & { filename?) => {
    try {
      const _params = new URLSearchParams({
        fiscalYear: (options.fiscalYear || getCurrentJapaneseFiscalYear()).toString(),
        months: (options.months || 12).toString(),
        includeProjections: (options.includeProjections || false).toString(),
        format: 'csv'
      })

      const _response = await fetch(`/api/reports/monthly-revenue/export?${params}`, {
        method: 'GET'
      })

      if (!response.ok) {
        throw new Error('エクスポートに失敗しました')
      }

      const _blob = await response.blob()
      const _url = window.URL.createObjectURL(blob)
      const _link = document.createElement('a')
      link.href = url
      link.download = options.filename || 
        `monthly-revenue-FY${options.fiscalYear || getCurrentJapaneseFiscalYear()}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast.success('月別売上データをエクスポートしました')
    } catch (error) {
      logger.error('[Monthly Revenue Export] Error:', error)
      toast.error('エクスポートに失敗しました。もう一度お試しください。')
    }
  }

  return {
    exportToCSV
  }
}

/**
 * Get current Japanese fiscal year (April to March)
 */
function getCurrentJapaneseFiscalYear(): number {
  const _now = new Date()
  const _currentYear = now.getFullYear()
  const _currentMonth = now.getMonth() + 1 // JavaScript months are 0-indexed
  
  // Japanese fiscal year starts in April
  return currentMonth >= 4 ? currentYear : currentYear - 1
}