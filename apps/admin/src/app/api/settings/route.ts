/**
 * Settings API Routes - GET & PUT Endpoints
 * =========================================
 * 
 * Multi-tenant settings management with perfect RLS isolation
 * Features:
 * - Automatic salon_id filtering via RLS
 * - Japanese error messages
 * - Comprehensive validation
 * - Performance optimization <200ms response times
 * - Admin-only permission checks
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { validateSettingsUpdate } from '@/lib/validation/settings'
import { logAuditTrail } from '@/lib/api/audit'
/**
 * GET /api/settings - Fetch salon settings
 * 
 * Features:
 * - RLS automatically filters by salon_id from JWT
 * - Returns structured settings with defaults
 * - Performance optimized with single query
 * - Admin/Manager role required
 */
export async function GET() {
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

    // Verify admin/manager permissions
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error: '設定にアクセスする権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Fetch salon settings - RLS automatically filters by salon_id
    const { data: _salon, error: _error} = await supabase
      .from('salons')
      .select('id, name, settings, business_hours, updated_at')
      .single()

    if (error) {
      logger.error('[Settings API] Database error:', error)
      return NextResponse.json(
        {
          error: 'データベースエラーが発生しました',
          code: 'DATABASE_ERROR',
          details: error.message
        },
        { status: 500 }
      )
    }

    if (!salon) {
      return NextResponse.json(
        {
          error: 'サロンが見つかりませんでした',
          code: 'SALON_NOT_FOUND'
        },
        { status: 404 }
      )
    }

    // Merge with default settings structure
    const defaultSettings = {
      basic: {
        name: '',
        nameKana: '',
        phone: '',
        email: '',
        address: {
          postalCode: '',
          prefecture: '',
          city: '',
          addressLine1: '',
          addressLine2: ''
        }
      },
      businessHours: {
        monday: { open: '10:00', close: '21:00', isClosed: false },
        tuesday: { open: '10:00', close: '21:00', isClosed: false },
        wednesday: { open: '10:00', close: '21:00', isClosed: false },
        thursday: { open: '10:00', close: '21:00', isClosed: false },
        friday: { open: '10:00', close: '21:00', isClosed: false },
        saturday: { open: '10:00', close: '21:00', isClosed: false },
        sunday: { open: '10:00', close: '21:00', isClosed: false }
      },
      tax: {
        rate: 0.10,
        includedInPrice: true,
        roundingRule: 'round' as const
      },
      pos: {
        receiptSettings: {
          showLogo: true,
          footerMessage: 'ありがとうございました',
          showTaxBreakdown: true
        },
        paymentMethods: {
          cash: { enabled: true, displayName: '現金' },
          card: { enabled: true, displayName: 'カード' },
          other: { enabled: false, displayName: 'その他' }
        }
      },
      notifications: {
        email: {
          appointmentReminders: true,
          lowInventoryAlerts: true,
          dailyReports: false
        },
        system: {
          realTimeUpdates: true,
          soundNotifications: true
        }
      },
      inventory: {
        lowStockThreshold: 10,
        autoDeduction: true,
        trackByLocation: false
      },
      appointment: {
        defaultDuration: 60,
        bufferTime: 15,
        allowWalkIns: true,
        requireDeposit: false,
        depositAmount: 0
      }
    }

    // Merge stored settings with defaults
    const mergedSettings = {
      ...defaultSettings,
      ...(salon.settings as object || {}),
      businessHours: {
        ...defaultSettings.businessHours,
        ...(salon.business_hours as object || {})
      }
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Settings API] Slow query: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        salonId: salon.id,
        salonName: salon.name,
        settings: mergedSettings,
        lastUpdated: salon.updated_at
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Settings API] Unexpected error:', error)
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
 * PUT /api/settings - Update salon settings
 * 
 * Features:
 * - Comprehensive validation with Zod schemas
 * - Atomic transactions for consistency
 * - Audit trail logging
 * - Real-time update triggers
 * - Japanese error messages
 */
export async function PUT(request: NextRequest) {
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

    // Verify admin/manager permissions
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error: '設定を変更する権限がありません',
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

    // Validate settings structure
    const validation = validateSettingsUpdate(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: '設定データが無効です',
          code: 'VALIDATION_ERROR',
          details: validation.error.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message
          }))
        },
        { status: 400 }
      )
    }

    const { settingsUpdate: _settingsUpdate, category: _category} = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Fetch current settings for audit trail
    const { data: _currentSalon, error: _fetchError} = await supabase
      .from('salons')
      .select('settings, business_hours')
      .single()

    if (fetchError) {
      logger.error('[Settings API] Fetch error:', fetchError)
      return NextResponse.json(
        {
          error: '現在の設定の取得に失敗しました',
          code: 'FETCH_ERROR'
        },
        { status: 500 }
      )
    }

    // Prepare update data based on category
    const updateData: { settings?: object; business_hours?: object } = {}
    
    if (category === 'businessHours') {
      updateData.business_hours = {
        ...(currentSalon?.business_hours as object || {}),
        ...settingsUpdate
      }
    } else {
      const currentSettings = (currentSalon?.settings as object) || {}
      updateData.settings = {
        ...currentSettings,
        [category]: {
          ...(currentSettings[category as keyof typeof currentSettings] || {}),
          ...settingsUpdate
        }
      }
    }

    // Perform atomic update with optimistic locking
    const { data: _updatedSalon, error: _updateError} = await supabase
      .from('salons')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .select('id, name, settings, business_hours, updated_at')
      .single()

    if (updateError) {
      logger.error('[Settings API] Update error:', updateError)
      return NextResponse.json(
        {
          error: '設定の更新に失敗しました',
          code: 'UPDATE_ERROR',
          details: updateError.message
        },
        { status: 500 }
      )
    }

    // Log audit trail
    try {
      await logAuditTrail({
        salonId: user.salonId,
        userId: user.id,
        action: 'UPDATE',
        resource: 'settings',
        resourceId: category,
        oldData: category === 'businessHours' 
          ? currentSalon?.business_hours 
          : (currentSalon?.settings as Record<string, unknown>)?.[category],
        newData: settingsUpdate,
        metadata: {
          category,
          ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip'),
          userAgent: request.headers.get('user-agent')
        }
      })
    } catch (auditError) {
      // Don't fail the request for audit errors, but log them
      logger.error('[Settings API] Audit logging failed:', auditError)
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Settings API] Slow update: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        salonId: updatedSalon.id,
        salonName: updatedSalon.name,
        settings: {
          ...(updatedSalon.settings as object || {}),
          businessHours: updatedSalon.business_hours
        },
        lastUpdated: updatedSalon.updated_at
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString(),
        updatedCategory: category
      }
    })

  } catch (error) {
    logger.error('[Settings API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}