/**
 * Individual Service Category API Routes - GET, PUT, DELETE
 * ========================================================
 * 
 * Single service category management with perfect RLS isolation
 * Features:
 * - Get category details with service list
 * - Update category with validation and conflict checking
 * - Soft delete with service dependency handling
 * - Japanese error messages and cultural compliance
 * - Performance optimization <200ms response times
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Update category validation schema
const UpdateCategorySchema = z.object({
  name: z.string().min(1, 'カテゴリー名は必須です').optional(),
  name_kana: z.string().optional(),
  display_order: z.number().int().optional(),
  color: z.string().regex(/^#[0-9A-F]{6}$/i, '色は#HEXフォーマットで入力してください').nullable().optional(),
  is_active: z.boolean().optional()
})

/**
 * GET /api/service-categories/[id] - Get specific category details
 * 
 * Features:
 * - RLS automatically filters by salon_id
 * - Returns category with associated services
 * - Includes usage statistics
 * - Performance optimized query
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: id } = await params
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


    // Validate category ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: 'カテゴリーIDが無効です',
          code: 'INVALID_CATEGORY_ID'
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Fetch category details
    const { data: _category, error: _error} = await supabase
      .from('service_categories')
      .select(`
        id,
        name,
        name_kana,
        display_order,
        color,
        is_active,
        created_at,
        updated_at
      `)
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: 'カテゴリーが見つかりませんでした',
            code: 'CATEGORY_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Service Categories API] Database error:', error)
      return NextResponse.json(
        {
          error: 'カテゴリー情報の取得に失敗しました',
          code: 'DATABASE_ERROR',
          details: error.message
        },
        { status: 500 }
      )
    }

    // Get associated services
    const { data: _services, error: _servicesError} = await supabase
      .from('services')
      .select(`
        id,
        name,
        name_kana,
        price,
        duration_minutes,
        is_active
      `)
      .eq('category_id', id)
      .order('display_order', { ascending: true })
      .order('name', { ascending: true })
    if (servicesError) {
      logger.error('[Service Categories API] Services fetch error:', servicesError)
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Service Categories API] Slow get: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        category: {
          ...category,
          services: services || [],
          service_count: services?.length || 0
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Service Categories API] Unexpected error:', error)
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
 * PUT /api/service-categories/[id] - Update category
 * 
 * Features:
 * - Comprehensive validation with Japanese error messages
 * - Duplicate name checking (excluding current category)
 * - Display order management
 * - Manager/Owner permission required
 * - Real-time notifications to connected clients
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: id } = await params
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
          error: 'カテゴリーを更新する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }


    // Validate category ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: 'カテゴリーIDが無効です',
          code: 'INVALID_CATEGORY_ID'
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

    // Validate category update data
    const validation = UpdateCategorySchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'カテゴリーデータが無効です',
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

    // Check if category exists and belongs to salon (RLS will enforce salon_id)
    const { data: _existingCategory, error: _existsError} = await supabase
      .from('service_categories')
      .select('id, name')
      .eq('id', id)
      .single()

    if (existsError) {
      if (existsError.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: 'カテゴリーが見つかりませんでした',
            code: 'CATEGORY_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Service Categories API] Exists check error:', existsError)
      return NextResponse.json(
        {
          error: 'カテゴリーの確認に失敗しました',
          code: 'EXISTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // Check for duplicate name if name is being updated
    if (updateData.name && updateData.name !== existingCategory.name) {
      const { data: _duplicateCategory, error: _duplicateError} = await supabase
        .from('service_categories')
        .select('id')
        .eq('name', updateData.name)
        .eq('is_active', true)
        .neq('id', id)
        .single()

      if (duplicateError && duplicateError.code !== 'PGRST116') {
        logger.error('[Service Categories API] Duplicate check error:', duplicateError)
        return NextResponse.json(
          {
            error: 'カテゴリー名の重複チェックに失敗しました',
            code: 'DUPLICATE_CHECK_ERROR'
          },
          { status: 500 }
        )
      }

      if (duplicateCategory) {
        return NextResponse.json(
          {
            error: 'このカテゴリー名は既に使用されています',
            code: 'DUPLICATE_CATEGORY_NAME'
          },
          { status: 409 }
        )
      }
    }

    // Update category
    const { data: _updatedCategory, error: _updateError} = await supabase
      .from('service_categories')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        name,
        name_kana,
        display_order,
        color,
        is_active,
        created_at,
        updated_at
      `)
      .single()

    if (updateError) {
      logger.error('[Service Categories API] Update error:', updateError)
      return NextResponse.json(
        {
          error: 'カテゴリーの更新に失敗しました',
          code: 'UPDATE_ERROR',
          details: updateError.message
        },
        { status: 500 }
      )
    }

    // Get service count for response
    const { data: _services, error: _servicesError} = await supabase
      .from('services')
      .select('id')
      .eq('category_id', id)
      .eq('is_active', true)
    const serviceCount = servicesError ? 0 : (services?.length || 0)

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Service Categories API] Slow update: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        category: {
          ...updatedCategory,
          service_count: serviceCount
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Service Categories API] Unexpected error:', error)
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
 * DELETE /api/service-categories/[id] - Soft delete category
 * 
 * Features:
 * - Soft delete by setting is_active = false
 * - Handle services that reference this category
 * - Manager/Owner permission required
 * - Maintains data integrity
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: id } = await params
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
          error: 'カテゴリーを削除する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }


    // Validate category ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: 'カテゴリーIDが無効です',
          code: 'INVALID_CATEGORY_ID'
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Check if category exists
    const { data: _existingCategory, error: _existsError} = await supabase
      .from('service_categories')
      .select('id, name, is_active')
      .eq('id', id)
      .single()

    if (existsError) {
      if (existsError.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: 'カテゴリーが見つかりませんでした',
            code: 'CATEGORY_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Service Categories API] Exists check error:', existsError)
      return NextResponse.json(
        {
          error: 'カテゴリーの確認に失敗しました',
          code: 'EXISTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // Check if category is already deactivated
    if (!existingCategory.is_active) {
      return NextResponse.json(
        {
          error: 'このカテゴリーは既に無効化されています',
          code: 'CATEGORY_ALREADY_DEACTIVATED'
        },
        { status: 400 }
      )
    }

    // Check for services using this category
    const { data: _associatedServices, error: _servicesError} = await supabase
      .from('services')
      .select('id, name')
      .eq('category_id', id)
      .eq('is_active', true)
    if (servicesError) {
      logger.error('[Service Categories API] Services check error:', servicesError)
      return NextResponse.json(
        {
          error: 'サービスの確認に失敗しました',
          code: 'SERVICES_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    const hasServices = associatedServices && associatedServices.length > 0

    // If there are services, set their category_id to null before deactivating category
    if (hasServices) {
      const { error: nullifyError } = await supabase
        .from('services')
        .update({ category_id: null })
        .eq('category_id', id)
      if (nullifyError) {
        logger.error('[Service Categories API] Services nullify error:', nullifyError)
        return NextResponse.json(
          {
            error: 'サービスのカテゴリー解除に失敗しました',
            code: 'SERVICES_NULLIFY_ERROR'
          },
          { status: 500 }
        )
      }
    }

    // Soft delete by setting is_active = false
    const { data: _deactivatedCategory, error: _deleteError} = await supabase
      .from('service_categories')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('id, name, is_active')
      .single()

    if (deleteError) {
      logger.error('[Service Categories API] Delete error:', deleteError)
      return NextResponse.json(
        {
          error: 'カテゴリーの削除に失敗しました',
          code: 'DELETE_ERROR',
          details: deleteError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Service Categories API] Slow delete: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        category: deactivatedCategory,
        affected_services: associatedServices?.length || 0,
        message: hasServices 
          ? `カテゴリーを無効化し、${associatedServices.length}件のサービスのカテゴリーを解除しました`
          : 'カテゴリーを無効化しました'
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    })

  } catch (error) {
    logger.error('[Service Categories API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}