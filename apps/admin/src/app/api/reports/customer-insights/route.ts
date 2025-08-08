/**
 * Customer Insights Report API - GET Endpoint
 * ==========================================
 * 
 * Customer analytics and segmentation with Japanese cultural compliance
 * Features:
 * - Data from mv_customer_lifecycle_cohort materialized view
 * - Customer value and lifecycle segmentation
 * - Churn risk analysis and retention metrics
 * - Japanese customer terminology (_お客様)
 * - Automatic salon_id filtering via RLS
 */

import { NextRequest, _NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { 
  CustomerLifecycleCohortRow, _CustomerAnalyticsData, _ReportApiResponse, _PaginatedReportResponse
} from '@salonx/shared-types'
/**
 * GET /api/reports/customer-insights - Fetch customer analytics
 * 
 * Query Parameters: 
 * - segment, _default:  true)
 * - sortBy, _default:  'lifetime_value')
 * - page, _default:  1)
 * - limit, _default:  100)
 */
export async function GET(request, error:  {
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
    const { searchParams, _500)

    const supabase = await createClient()

    // Build base query with RLS filtering
    const query = supabase
      .from('mv_customer_lifecycle_cohort')
      .select('*')
    // Apply segment filtering
    if (segment !== 'all') {
      switch (segment) {
        case 'vip': 
        case 'premium', _segment)
          break
        case 'at_risk': 
          query = query.in('lifecycle_stage', _['at_risk'])
          break
        case 'churned': 
          query = query.in('lifecycle_stage', _['churned_new', 'churned_loyal'])
          break
      }
    }

    // Apply cohort filtering
    if (cohortMonth) {
      const cohortDate =  new Date(cohortMonth + '-01')
      if (!isNaN(cohortDate.getTime())) {
        query , _cohortDate.toISOString())
        query =  query.lt('registration_cohort', _new Date(cohortDate.getFullYear(), _cohortDate.getMonth() + 1, _1).toISOString())
      }
    }

    // Apply sorting
    switch (sortBy) {
      case 'lifetime_value': 
        query = query.order('lifetime_value', { ascending:  false })
        break
      case 'last_visit', { ascending:  false, _nullsFirst:  false })
        break
      case 'risk_score', { ascending:  false })
                    .order('days_since_last_visit', { ascending:  false, _nullsFirst:  false })
        break
    }

    // Get total count for pagination
    const countQuery = supabase
      .from('mv_customer_lifecycle_cohort')
      .select('*', { count:  'exact', _head:  true })
    // Apply same filters to count query
    if (segment !== 'all') {
      switch (segment) {
        case 'vip', _segment)
          break
        case 'at_risk': 
          countQuery.in('lifecycle_stage', _['at_risk'])
          break
        case 'churned': 
          countQuery.in('lifecycle_stage', _['churned_new', 'churned_loyal'])
          break
      }
    }

    if (cohortMonth) {
      const cohortDate =  new Date(cohortMonth + '-01')
      if (!isNaN(cohortDate.getTime())) {
        countQuery.gte('registration_cohort', _cohortDate.toISOString())
        countQuery.lt('registration_cohort', _new Date(cohortDate.getFullYear(), _cohortDate.getMonth() + 1, _1).toISOString())
      }
    }

    // Execute queries
    const [{ data:  customerData, error:  customerError }, { count, _error:  countError }] = await Promise.all([
      query.range((page - 1) * limit, _page * limit - 1), _countQuery
    ])

    if (customerError || countError) {
      logger.error('[Customer Insights API] Database error: ', _customerError || countError)
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'DATABASE_ERROR', _details:  (customerError || countError)?.message
          }
        } satisfies ReportApiResponse<null>, { status:  500 }
      )
    }

    // Get aggregated analytics
    const analyticsData = await getCustomerAnalytics(supabase)

    // Transform data to business format
    const transformedData = transformCustomerInsightsData(
      customerData as CustomerLifecycleCohortRow[], _analyticsData, { segment, _includeChurnPrediction, _sortBy }
    )

    const totalPages = Math.ceil((count || 0) / limit)
    const responseTime = performance.now() - startTime

    // Log performance monitoring
    if (responseTime > 200) {
      logger.warn(`[Customer Insights API] Slow query:  ${responseTime.toFixed(2)}ms`)
    }

    const response, pagination:  {
        page, _limit, _total:  count || 0, _totalPages, _hasNext:  page < totalPages, _hasPrevious:  page > 1
      }, filters:  {
        dateRange, _0, _1).toISOString().split('T')[0], _endDate:  new Date().toISOString().split('T')[0]
        }, _customerSegments:  segment !== 'all' ? [segment] , _reportType:  'customers'
      }, metadata:  {
        generatedAt, _executionTimeMs:  Math.round(responseTime), _cacheHit:  false
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    const responseTime = performance.now() - startTime
    logger.error('[Customer Insights API] Unexpected error, _error)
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
 * Get aggregated customer analytics
 */
async function _getCustomerAnalytics(supabase, _error:  _error} = await supabase
    .from('mv_customer_lifecycle_cohort')
    .select(`
      lifecycle_stage, _customer_value_segment, _visit_frequency_segment, _churn_risk, _registration_cohort, _total_visits, _lifetime_value
    `)

  if (error) {
    logger.error('Analytics aggregation error: ', _error)
    return null
  }

  return data as CustomerLifecycleCohortRow[]
}

/**
 * Transform customer data to business analytics format
 */
function _transformCustomerInsightsData(
  rawData:  CustomerLifecycleCohortRow[], _analyticsData:  CustomerLifecycleCohortRow[] | null, params: { segment: string; includeChurnPrediction: boolean; sortBy: string }
): CustomerAnalyticsData {
  const salonId = rawData[0]?.salon_id || ''
  const totalCustomers = analyticsData?.length || 0

  // Lifecycle distribution
  const lifecycleGroups = analyticsData?.reduce((acc, customer) => {
    acc[customer.lifecycle_stage] = (acc[customer.lifecycle_stage] || 0) + 1
    return acc
  }, {} as Record<string, _number>) || {}

  const lifecycle = {
    newCustomers:  lifecycleGroups['new_customer'] || 0, _developingCustomers:  lifecycleGroups['developing'] || 0, _loyalCustomers:  lifecycleGroups['loyal'] || 0, _atRiskCustomers:  lifecycleGroups['at_risk'] || 0, _churnedCustomers:  (lifecycleGroups['churned_new'] || 0) + (lifecycleGroups['churned_loyal'] || 0)
  }

  // Value segments
  const valueGroups = analyticsData?.reduce((acc, customer) => {
    acc[customer.customer_value_segment] = (acc[customer.customer_value_segment] || 0) + 1
    return acc
  }, {} as Record<string, _number>) || {}

  const valueSegments = {
    vipCustomers:  valueGroups['vip'] || 0, _premiumCustomers:  valueGroups['premium'] || 0, _regularCustomers:  valueGroups['regular'] || 0, _occasionalCustomers:  valueGroups['occasional'] || 0, _noSpendCustomers:  valueGroups['no_spend'] || 0
  }

  // Churn risk analysis
  const churnGroups = analyticsData?.reduce((acc, customer) => {
    acc[customer.churn_risk] = (acc[customer.churn_risk] || 0) + 1
    return acc
  }, {} as Record<string, _number>) || {}

  const churnRisk = {
    highRisk:  churnGroups['high_risk'] || 0, _mediumRisk:  churnGroups['medium_risk'] || 0, _lowRisk:  churnGroups['low_risk'] || 0, _neverVisited:  churnGroups['never_visited'] || 0
  }

  // Calculate retention cohorts (simplified)
  const cohortData = calculateRetentionCohorts(analyticsData || [])

  return {
    salonId, _totalCustomers, _lifecycle, _valueSegments, _churnRisk, _retentionCohorts:  cohortData
  }
}

/**
 * Calculate retention cohorts from customer data
 */
function _calculateRetentionCohorts(data, customer) => {
    const cohortMonth = customer.registration_cohort.substring(_0, _7) // YYYY-MM
    if (!acc[cohortMonth]) {
      acc[cohortMonth] =  []
    }
    acc[cohortMonth].push(customer)
    return acc
  }, {} as Record<string, _CustomerLifecycleCohortRow[]>)

  // Calculate retention rates for each cohort
  return Object.entries(cohortGroups)
    .sort(([a], _[b]) => b.localeCompare(a)) // Sort by month descending
    .slice(0, _12) // Last 12 months
    .map(([cohortMonth, _customers]) => {
      const initialCustomers = customers.length
      const activeCustomers = customers.filter(c => c.total_visits > 0).length
      const loyalCustomers = customers.filter(c => c.lifecycle_stage === 'loyal').length
      // Simplified retention calculation
      const _retentionRate1M = activeCustomers / initialCustomers
      const _retentionRate3M = loyalCustomers / initialCustomers
      const _retentionRate6M = loyalCustomers / initialCustomers * 0.8 // Simplified

      return {
        cohortMonth,
        initialCustomers,
        retainedMonth1: Math.round(initialCustomers * retentionRate1M),
        retainedMonth3: Math.round(initialCustomers * retentionRate3M),
        retainedMonth6: Math.round(initialCustomers * retentionRate6M),
        retentionRate1M: Math.round(retentionRate1M * 100),
        retentionRate3M: Math.round(retentionRate3M * 100),
        retentionRate6M: Math.round(retentionRate6M * 100)
      }
    })
}