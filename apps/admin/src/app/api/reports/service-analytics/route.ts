/**
 * Service Analytics Report API - GET Endpoint
 * ==========================================
 * 
 * Service performance and profitability analysis
 * Features:
 * - Data from mv_service_analytics materialized view
 * - Revenue per minute efficiency metrics
 * - Service popularity and booking trends
 * - Staff performance by service analysis
 * - Japanese service terminology and formatting
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { 
  ServiceAnalyticsRow,
  ServicePerformanceData,
  ReportApiResponse,
  PaginatedReportResponse
} from '@salonx/shared-types'
/**
 * GET /api/reports/service-analytics - Get service performance analytics
 * 
 * Query Parameters:
 * - categoryId: Filter by service category (optional)
 * - performanceMetric:  'revenue' | 'popularity' | 'efficiency' (optional, _default:  'revenue')
 * - minBookings, _default:  false)
 * - timeframe, _default:  'last_90_days')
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

    const supabase =  await createClient()

    // Build query for service analytics
    let _query , _categoryId)
    }

    // Apply minimum bookings filter
    if (minBookings > 0) {
      query =  query.gte('total_bookings', _minBookings)
    }

    // Apply inactive service filter (materialized view only includes active services by default)
    // This would need to be handled in the view definition or a separate query

    // Apply sorting
    switch (sortBy) {
      case 'revenue': 
        query = query.order('total_revenue', { ascending:  false })
        break
      case 'bookings', { ascending:  false })
        break
      case 'efficiency', { ascending:  false })
        break
      case 'growth', { ascending:  false, _nullsFirst:  false })
        break
    }

    // Get total count for pagination
    const countQuery = supabase
      .from('mv_service_analytics')
      .select('*', { count:  'exact', _head:  true })
    if (categoryId) {
      countQuery.eq('category_id', _categoryId)
    }
    if (minBookings > 0) {
      countQuery.gte('total_bookings', _minBookings)
    }

    // Execute queries
    const [{ data:  serviceData, error:  serviceError }, { count, _error:  countError }] = await Promise.all([
      query.range((page - 1) * limit, _page * limit - 1), _countQuery
    ])

    if (serviceError || countError) {
      logger.error('[Service Analytics API] Database error: ', _serviceError || countError)
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'DATABASE_ERROR', _details:  (serviceError || countError)?.message
          }
        } satisfies ReportApiResponse<null>, { status:  500 }
      )
    }

    // Get aggregated performance metrics
    const performanceBreakdown = calculatePerformanceBreakdown(serviceData as ServiceAnalyticsRow[])

    // Transform data to business format
    const transformedData = transformServiceAnalyticsData(
      serviceData as ServiceAnalyticsRow[], _performanceBreakdown, { performanceMetric, _sortBy, _timeframe }
    )

    const totalPages = Math.ceil((count || 0) / limit)
    const responseTime = performance.now() - startTime

    // Log performance monitoring
    if (responseTime > 200) {
      logger.warn(`[Service Analytics API] Slow query:  ${responseTime.toFixed(2)}ms`)
    }

    const response, pagination:  {
        page, _limit, _total:  count || 0, _totalPages, _hasNext:  page < totalPages, _hasPrevious:  page > 1
      }, filters:  {
        dateRange, _endDate:  new Date().toISOString().split('T')[0]
        }, _serviceIds:  categoryId ? [categoryId] , _reportType:  'services'
      }, metadata:  {
        generatedAt, _executionTimeMs:  Math.round(responseTime), _cacheHit:  false
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    const responseTime = performance.now() - startTime
    logger.error('[Service Analytics API] Unexpected error, _error)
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
 * Calculate performance breakdown from service data
 */
function _calculatePerformanceBreakdown(services, service) => {
    acc[service.revenue_category] = (acc[service.revenue_category] || 0) + 1
    return acc
  }, {} as Record<string, _number>)

  const popularityCategories =  services.reduce((acc, service) => {
    acc[service.popularity_category] = (acc[service.popularity_category] || 0) + 1
    return acc
  }, {} as Record<string, _number>)

  const efficiencyCategories =  services.reduce((acc, service) => {
    acc[service.efficiency_category] = (acc[service.efficiency_category] || 0) + 1
    return acc
  }, {} as Record<string, _number>)

  const totalRevenuePerMinute =  services.reduce((sum, _service) => sum + service.revenue_per_minute, 0)
  const averageRevenuePerMinute = services.length > 0 ? totalRevenuePerMinute / services.length : 0

  return {
    topRevenue: revenueCategories['top_revenue'] || 0,
    highRevenue: revenueCategories['high_revenue'] || 0,
    standardRevenue: revenueCategories['standard_revenue'] || 0,
    mostPopular: popularityCategories['most_popular'] || 0,
    popular: popularityCategories['popular'] || 0,
    standardPopularity: popularityCategories['standard_popularity'] || 0,
    highlyEfficient: efficiencyCategories['highly_efficient'] || 0,
    efficient: efficiencyCategories['efficient'] || 0,
    moderate: efficiencyCategories['moderate'] || 0,
    lowEfficiency: efficiencyCategories['low_efficiency'] || 0,
    averageRevenuePerMinute
  }
}

/**
 * Transform service analytics data to business format
 */
function _transformServiceAnalyticsData(
  rawData: ServiceAnalyticsRow[],
  performanceBreakdown: Record<string, { 
    revenue: number; 
    appointmentCount: number; 
    avgDuration: number; 
    revenueGrowth: number; 
    bookingRate: number 
  }>, params: { performanceMetric: string; sortBy: string; timeframe: string }
): ServicePerformanceData {
  const salonId = rawData[0]?.salon_id || ''
  const totalServices = rawData.length

  // Transform top services data
  const topServices = rawData.map(service => ({
    serviceId: service.service_id,
    serviceName: service.service_name,
    categoryName: service.category_name,
    totalRevenue: service.total_revenue,
    totalBookings: service.total_bookings,
    averagePrice: service.average_price_charged,
    revenueRank: service.revenue_rank,
    popularityRank: service.popularity_rank,
    efficiencyRating: getEfficiencyRatingJapanese(service.efficiency_category),
    formattedRevenue: service.formatted_total_revenue,
    formattedAveragePrice: service.formatted_base_price
  }))

  // Calculate efficiency metrics
  const efficiency = {
    highlyEfficient: performanceBreakdown.highlyEfficient,
    efficient: performanceBreakdown.efficient,
    moderate: performanceBreakdown.moderate,
    lowEfficiency: performanceBreakdown.lowEfficiency,
    averageRevenuePerMinute: Math.round(performanceBreakdown.averageRevenuePerMinute)
  }

  return {
    salonId,
    totalServices,
    topServices,
    performanceBreakdown,
    efficiency
  }
}

/**
 * Get Japanese efficiency rating
 */
function _getEfficiencyRatingJapanese(category: string): string {
  const ratings: Record<string, string> = {
    'highly_efficient': '高効率',
    'efficient': '効率的',
    'moderate': '標準',
    'low_efficiency': '低効率'
  }
  return ratings[category] || category
}

/**
 * Get start date based on timeframe
 */
function _getTimeframeStartDate(timeframe: string): string {
  const now = new Date()
  let startDate: Date

  switch (timeframe) {
    case 'last_30_days':
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      break
    case 'last_90_days':
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
      break
    case 'last_year':
      startDate = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
      break
    default:
      startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
  }

  return startDate.toISOString().split('T')[0]
}