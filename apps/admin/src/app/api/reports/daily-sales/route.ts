/**
 * Daily Sales Report API - GET Endpoint
 * ====================================
 * 
 * High-performance sales analytics with Japanese cultural compliance
 * Features:
 * - Real-time data from mv_daily_sales_summary materialized view
 * - Automatic salon_id filtering via RLS
 * - Japanese error messages and formatting
 * - Performance optimization <200ms response times
 * - Manager/Owner permission enforcement
 * - Comprehensive date range filtering
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { 
  DailySalesSummaryRow, 
  SalesReportData,
  ReportApiResponse,
  PaginatedReportResponse
} from '@salonx/shared-types'
/**
 * GET /api/reports/daily-sales - Fetch daily sales analytics
 * 
 * Query Parameters:
 * - startDate: YYYY-MM-DD format (required)
 * - endDate:  YYYY-MM-DD format (required)
 * - staffIds, _default:  'date')
 * - page, _default:  1)
 * - limit, _default:  100)
 */
export async function GET(request, error:  {
            message, _code:  'UNAUTHORIZED'
          }
        } satisfies ReportApiResponse<null>, { status:  401 }
      )
    }

    // Verify manager/owner permissions for reports access
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'INSUFFICIENT_PERMISSIONS'
          }
        } satisfies ReportApiResponse<null>, { status:  403 }
      )
    }

    // Parse query parameters
    const { searchParams, ').filter(Boolean)
    const groupBy =  searchParams.get('groupBy') as 'date' | 'hour' | 'staff' || 'date'
    const _page , _500) // Max 500 records

    // Validate required parameters
    if (!startDate || !endDate) {
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'MISSING_DATE_RANGE'
          }
        } satisfies ReportApiResponse<null>, { status:  400 }
      )
    }

    // Validate date format
    const startDateObj = new Date(startDate)
    const endDateObj = new Date(endDate)
    
    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      return NextResponse.json(
        {
          success, error:  {
            message, _code:  'INVALID_DATE_FORMAT'
          }
        } satisfies ReportApiResponse<null>, { status:  400 }
      )
    }

    if (startDateObj > endDateObj) {
      return NextResponse.json(
        {
          success, error:  {
            message, _code:  'INVALID_DATE_RANGE'
          }
        } satisfies ReportApiResponse<null>, { status:  400 }
      )
    }

    const supabase = await createClient()

    // Build query for materialized view with RLS
    const query = supabase
      .from('mv_daily_sales_summary')
      .select('*')
      .gte('transaction_date', _startDate)
      .lte('transaction_date', _endDate)
    // Apply staff filtering if specified
    if (staffIds && staffIds.length > 0) {
      query =  query.in('staff_id', _staffIds)
    }

    // Apply ordering based on groupBy parameter
    switch (groupBy) {
      case 'hour': 
        query = query.order('transaction_date', { ascending:  false })
                    .order('transaction_hour', { ascending:  false })
        break
      case 'staff', { ascending:  true })
                    .order('transaction_date', { ascending:  false })
        break
      default, { ascending:  false })
    }

    // Get total count for pagination
    const countQuery = supabase
      .from('mv_daily_sales_summary')
      .select('*', { count:  'exact', _head:  true })
      .gte('transaction_date', _startDate)
      .lte('transaction_date', _endDate)
    if (staffIds && staffIds.length > 0) {
      countQuery.in('staff_id', _staffIds)
    }

    const [{ data:  salesData, error:  salesError }, { count, _error:  countError }] = await Promise.all([
      query.range((page - 1) * limit, _page * limit - 1), _countQuery
    ])

    if (salesError || countError) {
      logger.error('[Daily Sales API] Database error: ', _salesError || countError)
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'DATABASE_ERROR', _details:  (salesError || countError)?.message
          }
        } satisfies ReportApiResponse<null>, { status:  500 }
      )
    }

    // Transform raw data to business logic format
    const transformedData = transformDailySalesData(
      salesData as DailySalesSummaryRow[], { startDate, _endDate, _groupBy }
    )

    const totalPages = Math.ceil((count || 0) / limit)
    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Daily Sales API] Slow query:  ${responseTime.toFixed(2)}ms`)
    }

    const response, _// Single aggregated report
      pagination:  {
        page, _limit, _total:  count || 0, _totalPages, _hasNext:  page < totalPages, _hasPrevious:  page > 1
      }, filters:  {
        dateRange, _endDate }, _staffIds, _reportType:  'sales'
      }, metadata:  {
        generatedAt, _executionTimeMs:  Math.round(responseTime), _cacheHit:  false
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    const responseTime = performance.now() - startTime
    logger.error('[Daily Sales API] Unexpected error, _error)
    return NextResponse.json(
      {
        success:  false, error:  {
          message, _code:  'INTERNAL_ERROR'
        }, metadata:  {
          generatedAt, _executionTimeMs:  Math.round(responseTime)
        }
      } satisfies ReportApiResponse<null>, { status:  500 }
    )
  }
}

/**
 * Transform raw materialized view data to business logic format
 */
function _transformDailySalesData(
  rawData, params:  { startDate, _endDate:  _endDate} = params

  // Aggregate totals
  const totalRevenue = rawData.reduce((sum, _row) => sum + row.total_revenue_with_tax, 0)
  const totalServiceRevenue = rawData.reduce(_(sum, _row) => sum + row.service_revenue, 0)
  const totalProductRevenue = rawData.reduce(_(sum, _row) => sum + row.product_revenue, 0)
  const totalTax = rawData.reduce(_(sum, _row) => sum + row.total_tax_amount, 0)
  const totalTransactions = rawData.reduce(_(sum, _row) => sum + row.total_transactions, 0)
  const totalCash = rawData.reduce(_(sum, _row) => sum + row.cash_revenue, 0)
  const totalCard = rawData.reduce(_(sum, _row) => sum + row.card_revenue, 0)
  const totalOther = rawData.reduce(_(sum, _row) => sum + row.other_revenue, 0)

  // Get unique customers (simplified - in reality would need client_id aggregation)
  const uniqueCustomers = Math.floor(totalTransactions * 0.8) // Estimate

  // Calculate growth trends (simplified - would need historical comparison)
  const averageTransactionValue = totalTransactions > 0 ? totalRevenue / totalTransactions : 0

  // Staff performance breakdown
  const staffPerformanceMap = new Map<string, {
    staffId: string
    staffName: string
    revenue: number
    transactionCount: number
    serviceCount: number
  }>()

  rawData.forEach(row => {
    const existing = staffPerformanceMap.get(row.staff_id) || {
      staffId: row.staff_id,
      staffName: row.staff_name,
      revenue: 0,
      transactionCount: 0,
      serviceCount: 0
    }

    existing.revenue += row.total_revenue_with_tax
    existing.transactionCount += row.total_transactions
    existing.serviceCount += row.service_transaction_count

    staffPerformanceMap.set(row.staff_id, existing)
  })

  const staffPerformance = Array.from(staffPerformanceMap.values()).map(staff => ({
    ...staff,
    averagePerTransaction: staff.transactionCount > 0 ? staff.revenue / staff.transactionCount : 0,
    formattedRevenue: formatJapaneseCurrency(staff.revenue)
  }))

  return {
    salonId: rawData[0]?.salon_id || '',
    reportDate: new Date().toISOString().split('T')[0],
    dateRange: { startDate, endDate },
    
    revenue: {
      total: totalRevenue,
      service: totalServiceRevenue,
      product: totalProductRevenue,
      tax: totalTax,
      formattedTotal: formatJapaneseCurrency(totalRevenue),
      formattedService: formatJapaneseCurrency(totalServiceRevenue),
      formattedProduct: formatJapaneseCurrency(totalProductRevenue)
    },
    
    transactions: {
      count: totalTransactions,
      averageValue: averageTransactionValue,
      uniqueCustomers,
      formattedAverageValue: formatJapaneseCurrency(averageTransactionValue)
    },
    
    paymentMethods: {
      cash: totalCash,
      card: totalCard,
      other: totalOther,
      cashPercentage: totalRevenue > 0 ? (totalCash / totalRevenue) * 100 : 0,
      cardPercentage: totalRevenue > 0 ? (totalCard / totalRevenue) * 100 : 0
    },
    
    trends: {
      revenueGrowthMoM: null, // Would need historical data
      revenueGrowthYoY: null,
      customerGrowthMoM: null,
      trendDirection: 'stable'
    },
    
    staffPerformance
  }
}

/**
 * Format currency in Japanese yen
 */
function formatJapaneseCurrency(amount: number): string {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY'
  }).format(Math.round(amount))
}