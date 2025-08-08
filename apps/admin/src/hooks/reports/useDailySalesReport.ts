/**
 * Daily Sales Report Hook - SalonX Admin Portal
 * 
 * Features:
 * - Real-time daily sales data with React Query
 * - Automatic salon_id filtering via RLS
 * - Staff and date range filtering
 * - Japanese cultural compliance
 * - Performance optimization with caching
 * - Real-time updates via WebSocket subscriptions
 */

'use client
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { toast } from '@/lib/toast'
import type { SalesReportData, ReportFilters, PaginatedReportResponse } from '@salonx/shared-types'
const _supabase = createClient()

interface _UseDailySalesReportOptions {
  startDate:  string
  endDate) => {
  const _queryClient = useQueryClient()
  
  const {
    startDate:  _startDate, _endDate:  _endDate, _staffIds = []:  _staffIds = [], _groupBy = 'date':  _groupBy = 'date', _page = 1:  _page = 1, _limit = 100:  _limit = 100, _enabled = true:  _enabled = true} = options
  // Validate date range
  const _isValidDateRange = startDate && endDate && new Date(startDate) <= new Date(endDate)

  const _queryKey = [
    'daily-sales-report', _startDate, _endDate, _staffIds.sort().join(', '), _groupBy, _page, _limit
  ]

  const {
    data:  _data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _isError:  _isError, _isFetching:  _isFetching} = useQuery({
    queryKey, _queryFn:  async (), _endDate, _groupBy, _page:  page.toString(), _limit:  limit.toString()
        })

        if (staffIds.length > 0) {
          params.append('staffIds', _staffIds.join(', '))
        }

        const _response =  await fetch(`/api/reports/daily-sales?${params}`, {
          method:  'GET', headers:  {
            'Content-Type', _error)
        throw error
      }
    }, _enabled:  enabled && isValidDateRange, _staleTime:  5 * 60 * 1000, _// 5 minutes
    gcTime:  10 * 60 * 1000, _// 10 minutes (formerly cacheTime)
    refetchInterval:  5 * 60 * 1000, _// Background refresh every 5 minutes
    refetchOnWindowFocus:  true, _retry:  (failureCount, error) => {
      // Don't retry on permission errors
      if (error instanceof Error && error.message.includes('権限')) {
        return false
      }
      return failureCount < 3
    }, _retryDelay:  (attemptIndex) => Math.min(_1000 * 2 ** attemptIndex, _30000)
  })

  // Set up real-time subscription for transaction updates
  useEffect(() => {
    if (_!enabled || !isValidDateRange) return

    const _channel =  supabase
      .channel('daily-sales-updates')
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'transactions'
      }, _(payload) => {
        logger.info('[Daily Sales] Transaction update: ', _payload)
        // Invalidate and refetch the query
        queryClient.invalidateQueries({ 
          queryKey:  ['daily-sales-report'] 
        })
        
        // Show toast notification for real-time updates
        if (payload.eventType === 'INSERT') {
          toast.success('新しい売上データが更新されました')
        }
      })
      .on('postgres_changes', {
        event:  '*', _schema:  'public', _table:  'mv_daily_sales_summary'
      }, _() => {
        // Materialized view updated
        queryClient.invalidateQueries({ 
          queryKey:  ['daily-sales-report'] 
        })
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, _[queryClient, _enabled, _isValidDateRange, _startDate, _endDate])

  // Error handling with Japanese messages
  useEffect(() => {
    if (isError && error) {
      const _errorMessage = error instanceof Error 
        ? error.message:  '申し訳ございません、データの取得中にエラーが発生しました'
      toast.error(errorMessage)
      logger.error('[Daily Sales Hook] Query error, _error)
    }
  }, _[isError, _error])

  return {
    // Data
    data:  data?.data?.[0] || null, _pagination:  data?.pagination, _filters:  data?.filters, _metadata:  data?.metadata, _// States
    isLoading, _isFetching, _isError, _error, _// Actions
    refetch, _// Utilities
    isValidDateRange, _queryKey
  }
}

/**
 * Hook for daily sales summary metrics
 */
export const _useDailySalesSummary = (dateRange:  { startDate) => {
  const { data: _data, isLoading: _isLoading, error: _error} = useDailySalesReport({
    startDate:  dateRange.startDate, _endDate:  dateRange.endDate, _groupBy:  'date', _limit:  1000 // Get all data for summary
  })

  const _summary = data ? {
    totalRevenue, _totalTransactions:  data.transactions.count, _averageTransactionValue:  data.transactions.averageValue, _serviceRevenue:  data.revenue.service, _productRevenue:  data.revenue.product, _cashPercentage:  data.paymentMethods.cashPercentage, _cardPercentage:  data.paymentMethods.cardPercentage, _topPerformingStaff:  data.staffPerformance[0]?.staffName || null, _revenueGrowth:  data.trends.revenueGrowthMoM, _// Formatted values for display
    formattedTotalRevenue:  data.revenue.formattedTotal, _formattedAverageTransaction:  data.transactions.formattedAverageValue, _formattedServiceRevenue:  data.revenue.formattedService, _formattedProductRevenue:  data.revenue.formattedProduct
  } , _isLoading, _error
  }
}

/**
 * Hook for exporting daily sales data to CSV
 */
export const _useExportDailySales =  () => {
  const _queryClient = useQueryClient()

  const _exportToCSV = async (options:  UseDailySalesReportOptions & { filename?) => {
    try {
      const _params = new URLSearchParams({
        startDate: options.startDate,
        endDate: options.endDate,
        groupBy: options.groupBy || 'date',
        format: 'csv'
      })

      if (options.staffIds && options.staffIds.length > 0) {
        params.append('staffIds', options.staffIds.join(','))
      }

      const _response = await fetch(`/api/reports/daily-sales/export?${params}`, {
        method: 'GET'
      })

      if (!response.ok) {
        throw new Error('エクスポートに失敗しました')
      }

      // Download the CSV file
      const _blob = await response.blob()
      const _url = window.URL.createObjectURL(blob)
      const _link = document.createElement('a')
      link.href = url
      link.download = options.filename || `daily-sales-${options.startDate}-${options.endDate}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast.success('売上データをエクスポートしました')
    } catch (error) {
      logger.error('[Daily Sales Export] Error:', error)
      toast.error('エクスポートに失敗しました。もう一度お試しください。')
    }
  }

  return {
    exportToCSV
  }
}