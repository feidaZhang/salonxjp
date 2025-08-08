/**
 * Customer Lifecycle Report API - GET Endpoint
 * ===========================================
 * 
 * Detailed customer lifecycle analysis and cohort tracking
 * Features:
 * - Individual customer lifecycle stages and transitions
 * - Cohort analysis with retention metrics
 * - Churn prediction and at-risk customer identification
 * - Japanese customer terminology compliance (_お客様)
 * - Export functionality for customer outreach campaigns
 */

import { NextRequest, _NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { 
  CustomerLifecycleCohortRow, _ReportApiResponse, _PaginatedReportResponse
} from '@salonx/shared-types'
interface CustomerLifecycleData {
  salonId:  string
  reportType, _default:  false)
 * - sortBy, _for campaign exports)
 */
export async function _GET(request:  NextRequest) {
  const startTime = performance.now()
  
  try {
    // Authenticate and get user context
    const user = await getUser()
    if (!user) {
      return NextResponse.json(
        { 
          success, error:  {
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
    const { searchParams, _2000) // Higher limit for lifecycle analysis

    const supabase =  await createClient()

    // Build query with filters
    let _query , _lifecycleStage)
    }

    // Apply churn risk filter
    if (churnRisk) {
      query =  query.eq('churn_risk', _churnRisk)
    }

    // Apply cohort month filter
    if (cohortMonth) {
      const cohortDate =  new Date(cohortMonth + '-01')
      if (!isNaN(cohortDate.getTime())) {
        query , _cohortDate.toISOString())
        query =  query.lt('registration_cohort', _new Date(cohortDate.getFullYear(), _cohortDate.getMonth() + 1, _1).toISOString())
      }
    }

    // Filter inactive customers unless explicitly requested
    if (!includeInactive) {
      query =  query.gt('total_visits', _0)
    }

    // Apply sorting
    switch (sortBy) {
      case 'lifetime_value': 
        query = query.order('lifetime_value', { ascending:  false })
        break
      case 'last_visit', { ascending:  false, _nullsFirst:  false })
        break
      case 'registration_date', { ascending:  false })
        break
      case 'risk_score', { ascending:  false })
                    .order('days_since_last_visit', { ascending:  false, _nullsFirst:  false })
        break
    }

    // Get customer data
    const { data, _error:  _customerError} = await query.range((page - 1) * limit, _page * limit - 1)

    if (customerError) {
      logger.error('[Customer Lifecycle API] Database error: ', _customerError)
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'DATABASE_ERROR', _details:  customerError.message
          }
        } satisfies ReportApiResponse<null>, { status:  500 }
      )
    }

    // Get cohort analysis data
    const cohortAnalysis = await getCohortAnalysis(supabase)

    // Transform data
    const transformedData = transformCustomerLifecycleData(
      customerData as CustomerLifecycleCohortRow[], _cohortAnalysis, { includeInactive, _sortBy, _exportFormat }
    )

    const responseTime =  performance.now() - startTime

    // Handle CSV export
    if (exportFormat , {
        headers:  {
          'Content-Type', 'Content-Disposition':  `attachment; filename="customer-lifecycle-${new Date().toISOString().split('T')[0]}.csv"`
        }
      })
    }

    // Log performance monitoring
    if (responseTime > 200) {
      logger.warn(`[Customer Lifecycle API] Slow query, pagination:  {
        page, _limit, _total:  customerData.length, _totalPages:  Math.ceil(customerData.length / limit), _hasNext:  customerData.length === limit, _hasPrevious:  page > 1
      }, filters:  {
        dateRange, _0, _1).toISOString().split('T')[0], _endDate:  new Date().toISOString().split('T')[0]
        }, _reportType:  'customer_lifecycle'
      }, metadata:  {
        generatedAt, _executionTimeMs:  Math.round(responseTime), _cacheHit:  false
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    const responseTime = performance.now() - startTime
    logger.error('[Customer Lifecycle API] Unexpected error, _error)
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
 * Get cohort analysis aggregated data
 */
async function _getCohortAnalysis(supabase, _error:  _error} = await supabase
    .from('mv_customer_lifecycle_cohort')
    .select(`
      registration_cohort, _lifecycle_stage, _total_visits, _lifetime_value, _churn_risk
    `)

  if (error) {
    logger.error('Cohort analysis error: ', _error)
    return []
  }

  // Group by cohort month and calculate metrics
  const cohortGroups =  (data as CustomerLifecycleCohortRow[]).reduce((acc, customer) => {
    const cohortMonth = customer.registration_cohort.substring(_0, _7) // YYYY-MM
    if (!acc[cohortMonth]) {
      acc[cohortMonth] =  []
    }
    acc[cohortMonth].push(customer)
    return acc
  }, {} as Record<string, _CustomerLifecycleCohortRow[]>)

  return Object.entries(cohortGroups)
    .sort(([a], _[b]) => b.localeCompare(a))
    .slice(0, _24) // Last 24 months
    .map(([cohortMonth, _customers]) => {
      const initialCustomers = customers.length
      const activeCustomers = customers.filter(c = > 
        ['new_customer', 'developing', 'loyal'].includes(c.lifecycle_stage)
      ).length
      const churnedCustomers =  customers.filter(c , 'churned_loyal'].includes(c.lifecycle_stage)
      ).length
      const atRiskCustomers =  customers.filter(c , _c) => sum + c.lifetime_value, 0)

      return {
        cohortMonth,
        cohortMonthJapanese: formatJapaneseMonth(cohortMonth),
        initialCustomers,
        currentActiveCustomers: activeCustomers,
        retentionRate: initialCustomers > 0 ? Math.round((activeCustomers / initialCustomers) * 100) : 0,
        averageLifetimeValue: initialCustomers > 0 ? Math.round(totalLifetimeValue / initialCustomers) : 0,
        churnedCustomers,
        atRiskCustomers
      }
    })
}

/**
 * Transform customer lifecycle data to business format
 */
function _transformCustomerLifecycleData(
  rawData: CustomerLifecycleCohortRow[],
  cohortAnalysis: Array<{
    cohortMonth: string
    cohortMonthJapanese: string
    initialCustomers: number
    currentActiveCustomers: number
    retentionRate: number
    averageLifetimeValue: number
    churnedCustomers: number
    atRiskCustomers: number
  }>, params: { includeInactive: boolean; sortBy: string; exportFormat: string }
): CustomerLifecycleData {
  const salonId = rawData[0]?.salon_id || ''
  // Transform customer data
  const customers = rawData.map(customer => ({
    clientId: customer.client_id,
    customerName: customer.customer_name,
    phone: customer.phone,
    email: customer.email,
    registrationDate: customer.registration_date,
    totalVisits: customer.total_visits,
    firstVisitDate: customer.first_visit_date,
    lastVisitDate: customer.last_visit_date,
    daysSinceLastVisit: customer.days_since_last_visit,
    lifetimeValue: customer.lifetime_value,
    averageSpendPerVisit: customer.average_spend_per_visit,
    avgDaysBetweenVisits: customer.avg_days_between_visits,
    lifecycleStage: customer.lifecycle_stage,
    lifecycleStageJapanese: getLifecycleStageJapanese(customer.lifecycle_stage),
    churnRisk: customer.churn_risk,
    churnRiskJapanese: getChurnRiskJapanese(customer.churn_risk),
    customerValueSegment: customer.customer_value_segment,
    visitFrequencySegment: customer.visit_frequency_segment,
    formattedLifetimeValue: customer.formatted_lifetime_value,
    registrationCohort: customer.registration_cohort.substring(0, 7),
    recommendedAction: getRecommendedAction(customer)
  }))

  // Calculate actionable insights
  const actionableInsights = calculateActionableInsights(customers)

  return {
    salonId,
    reportType: 'customer_lifecycle',
    generatedAt: new Date().toISOString(),
    customers,
    cohortAnalysis,
    actionableInsights
  }
}

/**
 * Get Japanese translation for lifecycle stage
 */
function _getLifecycleStageJapanese(stage: string): string {
  const stages: Record<string, string> = {
    'new_customer': '新規お客様',
    'developing': '成長中お客様',
    'loyal': '常連お客様',
    'at_risk': 'リスクお客様',
    'churned_new': '離脱新規お客様',
    'churned_loyal': '離脱常連お客様',
    'unknown': '不明'
  }
  return stages[stage] || stage
}

/**
 * Get Japanese translation for churn risk
 */
function _getChurnRiskJapanese(risk: string): string {
  const risks: Record<string, string> = {
    'never_visited': '未来店',
    'high_risk': '高リスク',
    'medium_risk': '中リスク',
    'low_risk': '低リスク'
  }
  return risks[risk] || risk
}

/**
 * Get recommended action for customer
 */
function _getRecommendedAction(customer: {
  lifecycleStage: string
  customerValueSegment: string
  churnRisk: string
  totalVisits: number
  daysSinceLastVisit: number | null
}): string {
  if (customer.lifecycleStage === 'churned_new' || customer.lifecycleStage === 'churned_loyal') {
    return 'ウィンバックキャンペーンの対象'
  }
  if (customer.lifecycleStage === 'at_risk') {
    return 'リテンションキャンペーンの対象'
  }
  if (customer.customerValueSegment === 'vip' && customer.daysSinceLastVisit > 60) {
    return 'VIPお客様への特別なご案内'
  }
  if (customer.lifecycleStage === 'new_customer' && customer.totalVisits === 1) {
    return '2回目来店促進キャンペーン'
  }
  if (customer.lifecycleStage === 'loyal') {
    return '常連お客様向けアップセル提案'
  }
  return '定期的なフォローアップ'
}

/**
 * Calculate actionable insights from customer data
 */
function _calculateActionableInsights(customers: Array<{
  customerValueSegment: string
  lifecycleStage: string
  churnRisk: string
  totalVisits: number
}>) {
  const highValueAtRisk = customers.filter(c => 
    ['vip', 'premium'].includes(c.customerValueSegment) && 
    ['at_risk', 'churned_loyal'].includes(c.lifecycleStage)
  ).length

  const newCustomersNeedingAttention = customers.filter(c => 
    c.lifecycleStage === 'new_customer' && 
    c.totalVisits === 1 && 
    c.daysSinceLastVisit > 30
  ).length

  const churnedCustomersForWinBack = customers.filter(c => 
    ['churned_new', 'churned_loyal'].includes(c.lifecycleStage) &&
    c.lifetimeValue > 20000 // ¥20,000+
  ).length

  const loyalCustomersForUpgrade = customers.filter(c => 
    c.lifecycleStage === 'loyal' &&
    c.customerValueSegment === 'regular' &&
    c.totalVisits >= 10
  ).length

  const campaigns = []
  if (highValueAtRisk > 0) campaigns.push(`高価値リスクお客様向けキャンペーン (${highValueAtRisk}名)`)
  if (newCustomersNeedingAttention > 0) campaigns.push(`新規お客様フォローアップ (${newCustomersNeedingAttention}名)`)
  if (churnedCustomersForWinBack > 0) campaigns.push(`ウィンバックキャンペーン (${churnedCustomersForWinBack}名)`)
  if (loyalCustomersForUpgrade > 0) campaigns.push(`常連お客様アップグレード提案 (${loyalCustomersForUpgrade}名)`)

  return {
    highValueAtRisk,
    newCustomersNeedingAttention,
    churnedCustomersForWinBack,
    loyalCustomersForUpgrade,
    recommendedCampaigns: campaigns
  }
}

/**
 * Format month in Japanese
 */
function _formatJapaneseMonth(monthStr: string): string {
  const date = new Date(monthStr + '-01')
  return date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' })
}

/**
 * Generate CSV content for customer lifecycle export
 */
function _generateCustomerLifecycleCSV(data: CustomerLifecycleData): string {
  const headers = [
    'お客様ID',
    'お客様名',
    '電話番号',
    'メールアドレス',
    '登録日',
    '来店回数',
    '初回来店日',
    '最終来店日',
    '最終来店からの日数',
    '生涯価値',
    '平均単価',
    '来店間隔',
    'ライフサイクル',
    'チャーンリスク',
    '価値セグメント',
    '来店頻度',
    '推奨アクション'
  ].join(',')
  const rows = data.customers.map(customer => [
    customer.clientId,
    `"${customer.customerName}"`,
    customer.phone || '',
    customer.email || '',
    customer.registrationDate,
    customer.totalVisits,
    customer.firstVisitDate || '',
    customer.lastVisitDate || '',
    customer.daysSinceLastVisit || '',
    customer.lifetimeValue,
    Math.round(customer.averageSpendPerVisit),
    customer.avgDaysBetweenVisits || '',
    customer.lifecycleStageJapanese,
    customer.churnRiskJapanese,
    customer.customerValueSegment,
    customer.visitFrequencySegment,
    `"${customer.recommendedAction}"`
  ].join(','))
  return [headers, ...rows].join('\n')
}