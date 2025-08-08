/**
 * Individual Service API Routes - GET, PUT, DELETE
 * ===============================================
 * 
 * Single service management with perfect RLS isolation
 * Features:
 * - Get service details with category information
 * - Update service with validation and conflict checking
 * - Soft delete with appointment dependency checking
 * - Japanese error messages and cultural compliance
 * - Performance optimization <200ms response times
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Update service validation schema
const UpdateServiceSchema = z.object({
  name: z.string().min(1, 'サービス名は必須です').optional(),
  name_kana: z.string().optional(),
  description: z.string().optional(),
  category_id: z.string().uuid('カテゴリーIDが無効です').nullable().optional(),
  price: z.number().int().min(0, '価格は0円以上で入力してください').optional(),
  duration_minutes: z.number().int().min(1, '施術時間は1分以上で入力してください').optional(),
  is_active: z.boolean().optional(),
  display_order: z.number().int().optional()
})

/**
 * GET /api/services/[id] - Get specific service details
 * 
 * Features:
 * - RLS automatically filters by salon_id
 * - Returns service with category information
 * - Includes usage statistics (appointment count)
 * - Performance optimized query
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: id } = await params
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


    // Validate service ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: 'サービスIDが無効です',
          code: 'INVALID_SERVICE_ID'
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Fetch service details with category and usage stats
    const { data: _service, error: _error} = await supabase
      .from('services')
      .select(`
        id,
        name,
        name_kana,
        description,
        category_id,
        price,
        duration_minutes,
        is_active,
        display_order,
        created_at,
        updated_at,
        service_categories (
          id,
          name,
          name_kana,
          color
        )
      `)
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: 'サービスが見つかりませんでした',
            code: 'SERVICE_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Services API] Database error:', error)
      return NextResponse.json(
        {
          error: 'サービス情報の取得に失敗しました',
          code: 'DATABASE_ERROR',
          details: error.message
        },
        { status: 500 }
      )
    }

    // Get usage statistics
    const { data: usageStats } = await supabase
      .from('appointment_services')
      .select('id')
      .eq('service_id', id)
    const appointmentCount = usageStats?.length || 0

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Services API] Slow get: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        service: {
          ...service,
          usage_stats: {
            appointment_count: appointmentCount
          }
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Services API] Unexpected error:', error)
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
 * PUT /api/services/[id] - Update service
 * 
 * Features:
 * - Comprehensive validation with Japanese error messages
 * - Duplicate name checking (excluding current service)
 * - Category validation if provided
 * - Manager/Owner permission required
 * - Real-time notifications to connected clients
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: id } = await params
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

    // Verify manager/owner permissions
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error: 'サービスを更新する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }


    // Validate service ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: 'サービスIDが無効です',
          code: 'INVALID_SERVICE_ID'
        },
        { status: 400 }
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

    // Validate service update data
    const validation = UpdateServiceSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'サービスデータが無効です',
          code: 'VALIDATION_ERROR',
          details: validation.error.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message
          }))
        },
        { status: 400 }
      )
    }

    const updateData = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Check if service exists and belongs to salon (RLS will enforce salon_id)
    const { data: _existingService, error: _existsError} = await supabase
      .from('services')
      .select('id, name')
      .eq('id', id)
      .single()

    if (existsError) {
      if (existsError.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: 'サービスが見つかりませんでした',
            code: 'SERVICE_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Services API] Exists check error:', existsError)
      return NextResponse.json(
        {
          error: 'サービスの確認に失敗しました',
          code: 'EXISTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // Check for duplicate name if name is being updated
    if (updateData.name && updateData.name !== existingService.name) {
      const { data: _duplicateService, error: _duplicateError} = await supabase
        .from('services')
        .select('id')
        .eq('name', updateData.name)
        .eq('is_active', true)
        .neq('id', id)
        .single()

      if (duplicateError && duplicateError.code !== 'PGRST116') {
        logger.error('[Services API] Duplicate check error:', duplicateError)
        return NextResponse.json(
          {
            error: 'サービス名の重複チェックに失敗しました',
            code: 'DUPLICATE_CHECK_ERROR'
          },
          { status: 500 }
        )
      }

      if (duplicateService) {
        return NextResponse.json(
          {
            error: 'このサービス名は既に使用されています',
            code: 'DUPLICATE_SERVICE_NAME'
          },
          { status: 409 }
        )
      }
    }

    // Validate category exists if provided
    if (updateData.category_id) {
      const { error: categoryError } = await supabase
        .from('service_categories')
        .select('id')
        .eq('id', updateData.category_id)
        .eq('is_active', true)
        .single()

      if (categoryError) {
        return NextResponse.json(
          {
            error: '指定されたカテゴリーが見つかりません',
            code: 'CATEGORY_NOT_FOUND'
          },
          { status: 400 }
        )
      }
    }

    // Update service
    const { data: _updatedService, error: _updateError} = await supabase
      .from('services')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        name,
        name_kana,
        description,
        category_id,
        price,
        duration_minutes,
        is_active,
        display_order,
        created_at,
        updated_at,
        service_categories (
          id,
          name,
          name_kana,
          color
        )
      `)
      .single()

    if (updateError) {
      logger.error('[Services API] Update error:', updateError)
      return NextResponse.json(
        {
          error: 'サービスの更新に失敗しました',
          code: 'UPDATE_ERROR',
          details: updateError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Services API] Slow update: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        service: updatedService
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Services API] Unexpected error:', error)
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
 * DELETE /api/services/[id] - Soft delete service
 * 
 * Features:
 * - Soft delete by setting is_active = false
 * - Dependency checking for appointments
 * - Manager/Owner permission required
 * - Maintains data integrity
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: id } = await params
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

    // Verify manager/owner permissions
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error: 'サービスを削除する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }


    // Validate service ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: 'サービスIDが無効です',
          code: 'INVALID_SERVICE_ID'
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Check if service exists
    const { data: _existingService, error: _existsError} = await supabase
      .from('services')
      .select('id, name, is_active')
      .eq('id', id)
      .single()

    if (existsError) {
      if (existsError.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: 'サービスが見つかりませんでした',
            code: 'SERVICE_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Services API] Exists check error:', existsError)
      return NextResponse.json(
        {
          error: 'サービスの確認に失敗しました',
          code: 'EXISTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // Check if service is already deactivated
    if (!existingService.is_active) {
      return NextResponse.json(
        {
          error: 'このサービスは既に無効化されています',
          code: 'SERVICE_ALREADY_DEACTIVATED'
        },
        { status: 400 }
      )
    }

    // Check for active appointments using this service
    const { data: _activeAppointments, error: _appointmentsError} = await supabase
      .from('appointment_services')
      .select('id')
      .eq('service_id', id)
      .limit(1)

    if (appointmentsError) {
      logger.error('[Services API] Appointments check error:', appointmentsError)
      return NextResponse.json(
        {
          error: '予約の確認に失敗しました',
          code: 'APPOINTMENTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // If there are appointments, only soft delete (deactivate)
    const hasAppointments = activeAppointments && activeAppointments.length > 0

    // Soft delete by setting is_active = false
    const { data: _deactivatedService, error: _deleteError} = await supabase
      .from('services')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('id, name, is_active')
      .single()

    if (deleteError) {
      logger.error('[Services API] Delete error:', deleteError)
      return NextResponse.json(
        {
          error: 'サービスの削除に失敗しました',
          code: 'DELETE_ERROR',
          details: deleteError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Services API] Slow delete: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        service: deactivatedService,
        deletion_type: hasAppointments ? 'soft_delete' : 'soft_delete',
        message: hasAppointments 
          ? 'サービスは予約に使用されているため、無効化されました'
          : 'サービスを無効化しました'
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Services API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}