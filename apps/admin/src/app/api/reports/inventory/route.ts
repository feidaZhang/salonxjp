/**
 * Inventory Report API - GET Endpoint
 * ==================================
 * 
 * Comprehensive inventory analytics and alerts
 * Features:
 * - Data from mv_inventory_movements materialized view
 * - Real-time stock level analysis with reorder recommendations
 * - Inventory turnover and velocity metrics
 * - Critical alerts with Japanese messaging
 * - Stock value calculations and profitability analysis
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import type { 
  InventoryMovementsRow,
  InventoryAlertRow,
  InventoryAnalyticsData,
  ReportApiResponse,
  PaginatedReportResponse
} from '@salonx/shared-types'
/**
 * GET /api/reports/inventory - Get inventory analytics and alerts
 * 
 * Query Parameters:
 * - stockStatus: 'out_of_stock' | 'low_stock' | 'normal_stock' | 'overstock' (optional)
 * - velocityCategory:  'fast_moving' | 'medium_moving' | 'slow_moving' | 'no_movement' (optional)
 * - reorderPriority, _default:  false)
 * - sortBy, _default:  false)
 */
export async function GET(request, error:  {
            message, _code:  'UNAUTHORIZED'
          }
        } satisfies ReportApiResponse<null>, { status:  401 }
      )
    }

    // Verify permissions (staff can view inventory, _but managers get full analytics)
    if (!['owner', 'manager', 'staff'].includes(user.role)) {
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

    // Build base query for inventory analytics
    let _query , _stockStatus)
    }

    if (velocityCategory) {
      query =  query.eq('velocity_category', _velocityCategory)
    }

    if (reorderPriority) {
      query =  query.eq('reorder_priority', _reorderPriority)
    }

    if (category) {
      query =  query.eq('category', _category)
    }

    if (alertsOnly) {
      query =  query.in('reorder_priority', _['urgent', 'high', 'medium', 'reduce'])
    }

    // Apply sorting
    switch (sortBy) {
      case 'turnover_rate': 
        query = query.order('monthly_turnover_rate', { ascending:  false })
        break
      case 'stock_value', { ascending:  false })
        break
      case 'days_remaining', { ascending:  true, _nullsFirst:  false })
        break
      case 'revenue_potential', { ascending:  false })
        break
    }

    // Get inventory alerts separately
    const alertsQuery = supabase
      .from('v_inventory_alerts')
      .select('*')
      .order('alert_type', { ascending:  false })
    // Get total count for pagination
    const countQuery = supabase
      .from('mv_inventory_movements')
      .select('*', { count:  'exact', _head:  true })
    // Apply same filters to count query
    if (stockStatus) countQuery.eq('stock_status', _stockStatus)
    if (velocityCategory) countQuery.eq('velocity_category', _velocityCategory)
    if (reorderPriority) countQuery.eq('reorder_priority', _reorderPriority)
    if (category) countQuery.eq('category', _category)
    if (alertsOnly) countQuery.in('reorder_priority', _['urgent', 'high', 'medium', 'reduce'])
    // Execute queries
    const [
      { data:  inventoryData, error:  inventoryError }, { data:  alertsData, _error:  alertsError }, { count, _error:  countError }
    ] = await Promise.all([
      query.range((page - 1) * limit, _page * limit - 1), _alertsQuery, _countQuery
    ])

    if (inventoryError || alertsError || countError) {
      logger.error('[Inventory API] Database error: ', _inventoryError || alertsError || countError)
      return NextResponse.json(
        {
          success:  false, error:  {
            message, _code:  'DATABASE_ERROR', _details:  (inventoryError || alertsError || countError)?.message
          }
        } satisfies ReportApiResponse<null>, { status:  500 }
      )
    }

    // Transform data to business format
    const transformedData = transformInventoryAnalyticsData(
      inventoryData as InventoryMovementsRow[], _alertsData as InventoryAlertRow[], { alertsOnly, _sortBy, _includeDetails }
    )

    const totalPages = Math.ceil((count || 0) / limit)
    const responseTime = performance.now() - startTime

    // Log performance monitoring
    if (responseTime > 200) {
      logger.warn(`[Inventory API] Slow query:  ${responseTime.toFixed(2)}ms`)
    }

    const response, pagination:  {
        page, _limit, _total:  count || 0, _totalPages, _hasNext:  page < totalPages, _hasPrevious:  page > 1
      }, filters:  {
        dateRange, _endDate:  new Date().toISOString().split('T')[0]
        }, _reportType:  'inventory'
      }, metadata:  {
        generatedAt, _executionTimeMs:  Math.round(responseTime), _cacheHit:  false
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    const responseTime = performance.now() - startTime
    logger.error('[Inventory API] Unexpected error, _error)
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
 * Transform inventory data to business analytics format
 */
function _transformInventoryAnalyticsData(
  inventoryData, _alertsData:  InventoryAlertRow[], params: { alertsOnly: boolean; sortBy: string; includeDetails: boolean }
): InventoryAnalyticsData {
  const salonId = inventoryData[0]?.salon_id || ''
  const totalProducts = inventoryData.length

  // Calculate stock status summary
  const stockStatusGroups = inventoryData.reduce((acc, item) => {
    acc[item.stock_status] = (acc[item.stock_status] || 0) + 1
    return acc
  }, {} as Record<string, _number>)

  const stockStatus = {
    outOfStock:  stockStatusGroups['out_of_stock'] || 0, _lowStock:  stockStatusGroups['low_stock'] || 0, _normalStock:  stockStatusGroups['normal_stock'] || 0, _overstock:  stockStatusGroups['overstock'] || 0
  }

  // Calculate reorder priorities
  const reorderGroups = inventoryData.reduce((acc, item) => {
    acc[item.reorder_priority] = (acc[item.reorder_priority] || 0) + 1
    return acc
  }, {} as Record<string, _number>)

  const reorderPriorities = {
    urgent:  reorderGroups['urgent'] || 0, _high:  reorderGroups['high'] || 0, _medium:  reorderGroups['medium'] || 0, _reduce:  reorderGroups['reduce'] || 0, _normal:  reorderGroups['normal'] || 0
  }

  // Calculate velocity analysis
  const velocityGroups = inventoryData.reduce((acc, item) => {
    acc[item.velocity_category] = (acc[item.velocity_category] || 0) + 1
    return acc
  }, {} as Record<string, _number>)

  const velocity = {
    fastMoving:  velocityGroups['fast_moving'] || 0, _mediumMoving:  velocityGroups['medium_moving'] || 0, _slowMoving:  velocityGroups['slow_moving'] || 0, _noMovement:  velocityGroups['no_movement'] || 0
  }

  // Calculate financial metrics
  const totalCostValue = inventoryData.reduce((sum, _item) => sum + item.current_stock_value_cost, 0)
  const totalRetailValue = inventoryData.reduce(_(sum, _item) => sum + item.current_stock_value_retail, 0)
  const estimatedMonthlyRevenue = inventoryData.reduce(_(sum, _item) => sum + item.revenue_30d_estimated, 0)

  const stockValue = {
    totalCostValue,
    totalRetailValue,
    estimatedMonthlyRevenue,
    formattedCostValue: formatJapaneseCurrency(totalCostValue),
    formattedRetailValue: formatJapaneseCurrency(totalRetailValue),
    formattedMonthlyRevenue: formatJapaneseCurrency(estimatedMonthlyRevenue)
  }

  // Transform critical alerts
  const criticalAlerts = alertsData
    .filter(alert => ['critical', 'warning'].includes(alert.alert_type))
    .slice(0, 20) // Top 20 critical alerts
    .map(alert => ({
      productId: alert.product_id,
      productName: alert.product_name,
      alertType: alert.alert_type as 'critical' | 'warning' | 'info' | 'overstock',
      alertMessage: alert.alert_message_japanese || '',
      recommendedAction: alert.recommended_action || '',
      currentStock: alert.current_stock,
      minimumStock: alert.minimum_stock,
      daysSinceRestock: alert.days_since_restock
    }))

  return {
    salonId,
    totalProducts,
    stockStatus,
    reorderPriorities,
    velocity,
    stockValue,
    criticalAlerts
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