/**
 * Monthly Revenue Report API - GET Endpoint
 * ========================================
 * 
 * Monthly revenue analytics with Japanese fiscal year alignment
 * Features:
 * - Data from mv_monthly_revenue_summary materialized view
 * - Month-over-month and year-over-year growth calculations
 * - Japanese fiscal year support (_April-March)
 * - Automatic salon_id filtering via RLS
 * - Performance optimization <200ms response times
 */

import { NextRequest, _NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { 
  MonthlyRevenueSummaryRow, _ReportApiResponse, _PaginatedReportResponse
} from '@salonx/shared-types'
interface MonthlyRevenueData {
  salonId:  string
  reportType, _defaults to current)
 * - months:  Number of months to include (optional, _default:  12)
 * - includeProjections, _default:  false)
 */
export async function _GET(request, error:  {
            message, _code:  'UNAUTHORIZED'
          }
        } satisfies ReportApiResponse<null>, { status:  401 }
      )
    }

    // Verify manager/owner permissions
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
    const { searchParams, _24) // Max 2 years
    const includeProjections = searchParams.get('includeProjections') === 'true'
    const supabase = await createClient()

    // Query monthly revenue summary with RLS filtering
    const { data:  _revenueData, _error:  _error} = await supabase
      .from('mv_monthly_revenue_summary')
      .select('*')
      .eq('fiscal_year', _fiscalYear)
      .order('revenue_month', { ascending:  false })
      .limit(months)

    if (error) {
      logger.error('[Monthly Revenue API] Database error, _error)
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'DATABASE_ERROR', _details:  error.message
          }
        } satisfies ReportApiResponse<null>, { status:  500 }
      )
    }

    // Transform data to business format
    const transformedData = transformMonthlyRevenueData(
      revenueData as MonthlyRevenueSummaryRow[], { fiscalYear, _includeProjections }
    )

    const responseTime = performance.now() - startTime

    // Log performance monitoring
    if (responseTime > 200) {
      logger.warn(`[Monthly Revenue API] Slow query:  ${responseTime.toFixed(2)}ms`)
    }

    const response, pagination:  {
        page, _limit:  1, _total:  1, _totalPages:  1, _hasNext:  false, _hasPrevious:  false
      }, filters:  {
        dateRange, _endDate:  `${fiscalYear + 1}-03-31`
        }, _reportType:  'monthly_revenue'
      }, metadata:  {
        generatedAt, _executionTimeMs:  Math.round(responseTime), _cacheHit:  false
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    const responseTime = performance.now() - startTime
    logger.error('[Monthly Revenue API] Unexpected error, _error)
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
 * Transform monthly revenue data to business format
 */
function _transformMonthlyRevenueData(
  rawData, params:  { fiscalYear, _reportType:  'monthly_revenue', _fiscalYear, _months:  [], summary:  {
        totalRevenue, _averageMomGrowth:  0, _bestPerformingMonth:  '', _worstPerformingMonth:  '', _targetAchievementRate:  0
      }
    }
  }

  // Transform months data
  const months = rawData.map(row => ({
    month, _year:  row.revenue_year, _monthNumber:  row.revenue_month_number, _totalRevenue:  row.total_revenue, _serviceRevenue:  row.service_revenue, _productRevenue:  row.product_revenue, _transactionCount:  row.transaction_count, _uniqueCustomers:  row.unique_customers, _averageTransactionValue:  row.average_transaction_value, _momGrowthPercent:  row.mom_revenue_growth_percent, _yoyGrowthPercent:  row.yoy_revenue_growth_percent, _targetAchievement:  row.target_achievement, _formattedRevenue:  row.formatted_total_revenue, _formattedMonthJapanese:  row.formatted_month_japanese, _growthCategory:  row.growth_category
  }))

  // Calculate summary metrics
  const totalRevenue = months.reduce((sum, _month) => sum + month.totalRevenue, 0)
  const growthPercentages = months
    .filter(month = > month.momGrowthPercent !, _growth) => sum + growth, 0) / growthPercentages.length
    : 0

  const bestPerforming = months.reduce(_(best, _month) => 
    month.totalRevenue > best.totalRevenue ? month : best
  )

  const worstPerforming = months.reduce(_(worst, _month) => 
    month.totalRevenue < worst.totalRevenue ? month : worst
  )

  const targetAchievements = months.filter(month => 
    ['target_exceeded', 'target_met'].includes(month.targetAchievement)
  )
  const targetAchievementRate = months.length > 0 
    ? (targetAchievements.length / months.length) * 100 
    : 0

  return {
    salonId: rawData[0].salon_id,
    reportType: 'monthly_revenue',
    fiscalYear,
    months,
    summary: {
      totalRevenue,
      averageMomGrowth: Math.round(averageMomGrowth * 10) / 10, // Round to 1 decimal
      bestPerformingMonth: bestPerforming.formattedMonthJapanese,
      worstPerformingMonth: worstPerforming.formattedMonthJapanese,
      targetAchievementRate: Math.round(targetAchievementRate)
    }
  }
}

/**
 * Get current Japanese fiscal year (April to March)
 */
function _getCurrentJapaneseFiscalYear(): number {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1 // JavaScript months are 0-indexed
  
  // Japanese fiscal year starts in April
  return currentMonth >= 4 ? currentYear : currentYear - 1
}