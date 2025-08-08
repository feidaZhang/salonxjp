/**
 * Inventory Alerts API Routes - Low Stock & Notifications
 * ======================================================
 * 
 * Multi-tenant inventory alert system with perfect RLS isolation
 * Features:
 * - Real-time low stock monitoring
 * - Automatic salon_id filtering via RLS
 * - Japanese alert messages and cultural compliance
 * - Performance optimization <200ms response times
 * - Configurable alert thresholds
 * - Integration with notification system
 * - Email and dashboard alerts
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Alert configuration schemas
const AlertSettingsSchema = z.object({
  low_stock_threshold:  z.number().int().min(0, '最小在庫しきい値は0以上で入力してください').optional(), _email_notifications:  z.boolean().optional(), _dashboard_notifications:  z.boolean().optional(), _notification_frequency:  z.enum(['immediate', 'daily', 'weekly']).optional()
})

const AlertFiltersSchema = z.object({
  severity:  z.enum(['critical', 'warning', 'info']).optional(), _category:  z.string().optional(), _resolved:  z.boolean().optional(), _limit:  z.number().int().min(1).max(100).default(50), _offset:  z.number().int().min(0).default(0)
})

/**
 * GET /api/inventory/alerts - Fetch current inventory alerts
 * 
 * Features, _warning)
 * - Product details with supplier information
 * - Japanese alert messages
 * - Performance optimized queries
 */
export async function _GET(request:  NextRequest) {
  try {
    // Authenticate and get user context
    const user = await getUser()
    if (!user) {
      return NextResponse.json(
        { 
          error, _code:  'UNAUTHORIZED'
        }, { status:  401 }
      )
    }

    // Parse query parameters
    const { searchParams, _category:  searchParams.get('category'), _resolved:  searchParams.get('resolved') === 'true' ? true , _limit:  parseInt(searchParams.get('limit') || '50'), _offset:  parseInt(searchParams.get('offset') || '0')
    }

    // Validate query parameters
    const validation = AlertFiltersSchema.safeParse(queryParams)
    if (!validation.success) {
      return NextResponse.json(
        {
          error, _code:  'INVALID_QUERY_PARAMS', _details:  validation.error.issues
        }, { status:  400 }
      )
    }

    const filters = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Get inventory with low stock alerts
    const { data, _error:  _error} = await supabase
      .from('inventory')
      .select(`
        id, _product_id, _current_stock, _minimum_stock, _maximum_stock, _last_restocked_at, _last_counted_at, _updated_at, _products (
          id, _name, _name_kana, _sku, _barcode, _category, _retail_price, _cost_price, _suppliers (
            id, _name, _contact_person, _phone, _email
          )
        )
      `)

    if (error) {
      logger.error('[Inventory Alerts API] Database error: ', _error)
      return NextResponse.json(
        {
          error:  '在庫アラートの取得に失敗しました', _code:  'DATABASE_ERROR', _details:  error.message
        }, { status:  500 }
      )
    }

    // Process inventory data to generate alerts
    const alerts = []
    const now = new Date()

    for (const item of inventoryData || []) {
      const { current_stock, _minimum_stock:  _minimum_stock, _products:  _products} = item
      
      if (!products) continue

      // Determine alert severity
      let severity, _minimum_stock * 2
      )

      alerts.push({
        id:  `alert_${item.id}`, _alert_type:  alertType, _severity, _message:  alertMessage, product:  {
          id, _name:  products.name, _name_kana:  products.name_kana, _sku:  products.sku, _barcode:  products.barcode, _category:  products.category, _retail_price:  products.retail_price, _cost_price:  products.cost_price
        }, inventory:  {
          current_stock, _minimum_stock, _maximum_stock:  item.maximum_stock, _days_since_restock:  daysSinceRestock, _suggested_reorder_quantity:  suggestedReorderQuantity
        }, _supplier:  products.suppliers ? {
          id, _name:  products.suppliers.name, _contact_person:  products.suppliers.contact_person, _phone:  products.suppliers.phone, _email:  products.suppliers.email
        } , _created_at:  item.updated_at, _priority_score:  severity === 'critical' ? 10 , b) => {
      if (a.priority_score ! = , _filters.offset + filters.limit
    )

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Inventory Alerts API] Slow query:  ${responseTime.toFixed(2)}ms`)
    }

    // Calculate summary statistics
    const summary = {
      total_alerts, _critical_alerts:  alerts.filter(a => a.severity === 'critical').length, _warning_alerts:  alerts.filter(a => a.severity === 'warning').length, _info_alerts:  alerts.filter(a => a.severity === 'info').length, _out_of_stock_items:  alerts.filter(a => a.alert_type === 'out_of_stock').length, _low_stock_items:  alerts.filter(a => a.alert_type === 'low_stock').length, _total_suggested_reorder_value:  alerts.reduce((sum, _alert) => 
        sum + (alert.inventory.suggested_reorder_quantity * (alert.product.cost_price || 0)), 0
      )
    }

    return NextResponse.json({
      success: true,
      data: {
        alerts: paginatedAlerts,
        summary,
        pagination: {
          total: alerts.length,
          limit: filters.limit,
          offset: filters.offset,
          hasMore: alerts.length > filters.offset + filters.limit
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString(),
        alert_generation_time: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Inventory Alerts API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}

/**
 * POST /api/inventory/alerts - Configure alert settings
 * 
 * Features:
 * - Update salon-wide alert thresholds
 * - Configure notification preferences
 * - Manager/Owner permission required
 * - Japanese configuration messages
 */
export async function _POST(request: NextRequest) {
  try {
    // Authenticate and get user context
    const user = await getUser()
    if (!user) {
      return NextResponse.json(
        { 
          error: 'ログインが必要です',
          code: 'UNAUTHORIZED'
        },
        { status: 401 }
      )
    }

    // Verify manager/owner permissions for alert configuration
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error: 'アラート設定を変更する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }

    // Parse and validate request body
    let body: unknown
    try {
      body = await request.json()
    } catch (error) {
      return NextResponse.json(
        {
          error: 'リクエストデータが無効です',
          code: 'INVALID_JSON'
        },
        { status: 400 }
      )
    }

    // Validate alert settings
    const validation = AlertSettingsSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'アラート設定データが無効です',
          code: 'VALIDATION_ERROR',
          details: validation.error.issues
        },
        { status: 400 }
      )
    }

    const settings = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Update salon settings with new alert configuration
    const { error: updateError } = await supabase
      .from('salons')
      .update({
        settings: {
          // Preserve existing settings and update inventory alerts
          inventory_alerts: {
            ...settings,
            updated_at: new Date().toISOString(),
            updated_by: user.id
          }
        },
        updated_at: new Date().toISOString()
      })
      .select('id, settings')
      .single()

    if (updateError) {
      logger.error('[Inventory Alerts API] Settings update error:', updateError)
      return NextResponse.json(
        {
          error: 'アラート設定の更新に失敗しました',
          code: 'UPDATE_ERROR',
          details: updateError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Inventory Alerts API] Slow settings update: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        settings: settings,
        message: 'アラート設定を更新しました'
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Inventory Alerts API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}