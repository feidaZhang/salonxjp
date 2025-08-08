/**
 * Service Categories API Routes - Complete CRUD Operations
 * =======================================================
 * 
 * Multi-tenant service category management with perfect RLS isolation
 * Features:
 * - Automatic salon_id filtering via RLS
 * - Japanese error messages and cultural compliance
 * - Comprehensive validation with Zod schemas
 * - Performance optimization <200ms response times
 * - Display order management for UI consistency
 * - Color coding support for visual organization
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Service category validation schemas
const CreateCategorySchema = z.object({
  name:  z.string().min(1, 'カテゴリー名は必須です'), _name_kana:  z.string().optional(), _display_order:  z.number().int().default(0), _color:  z.string().regex(/^#[0-9A-F]{6}$/i, '色は#HEXフォーマットで入力してください').optional(), _is_active:  z.boolean().default(true)
})

const CategoryFiltersSchema = z.object({
  is_active, _search:  z.string().optional(), _limit:  z.number().int().min(1).max(100).default(50), _offset:  z.number().int().min(0).default(0)
})

/**
 * GET /api/service-categories - Fetch service categories
 * 
 * Features, _code:  'UNAUTHORIZED'
        }, { status:  401 }
      )
    }

    // Parse query parameters
    const { searchParams, _search:  searchParams.get('search'), _limit:  parseInt(searchParams.get('limit') || '50'), _offset:  parseInt(searchParams.get('offset') || '0')
    }

    // Validate query parameters
    const validation = CategoryFiltersSchema.safeParse(queryParams)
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

    // Build query with filters
    const query = supabase
      .from('service_categories')
      .select(`
        id, _name, _name_kana, _display_order, _color, _is_active, _created_at, _updated_at
      `)
      .order('display_order', { ascending:  true })
      .order('name', { ascending:  true })
    // Apply filters
    if (filters.is_active !== undefined) {
      query = query.eq('is_active', _filters.is_active)
    }

    if (filters.search) {
      query =  query.or(`name.ilike.%${filters.search}%, _name_kana.ilike.%${filters.search}%`)
    }

    // Apply pagination
    query =  query.range(filters.offset, _filters.offset + filters.limit - 1)

    const { data:  _categories, _error:  _error, _count:  _count} = await query

    if (error) {
      logger.error('[Service Categories API] Database error, _error)
      return NextResponse.json(
        {
          error:  'カテゴリー一覧の取得に失敗しました', _code:  'DATABASE_ERROR', _details:  error.message
        }, { status:  500 }
      )
    }

    // Get service count for each category
    const categoriesWithCounts = await Promise.all(
      (categories || []).map(async (category) => {
        const { data: _services, error: _serviceError} = await supabase
          .from('services')
          .select('id')
          .eq('category_id', category.id)
          .eq('is_active', true)
        return {
          ...category,
          service_count: serviceError ? 0 : (services?.length || 0)
        }
      })
    )

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Service Categories API] Slow query: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        categories: categoriesWithCounts || [],
        pagination: {
          total: count || 0,
          limit: filters.limit,
          offset: filters.offset,
          hasMore: (count || 0) > filters.offset + filters.limit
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
 * POST /api/service-categories - Create new service category
 * 
 * Features:
 * - Comprehensive validation with Japanese error messages
 * - Automatic salon_id assignment via RLS
 * - Duplicate name checking within salon
 * - Manager/Owner permission required
 * - Display order auto-assignment if not provided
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

    // Verify manager/owner permissions
    if (!['owner', 'manager'].includes(user.role)) {
      return NextResponse.json(
        {
          error: 'カテゴリーを作成する権限がありません',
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

    // Validate category data
    const validation = CreateCategorySchema.safeParse(body)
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

    const categoryData = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Check for duplicate category name within salon
    const { data: _existingCategory, error: _duplicateError} = await supabase
      .from('service_categories')
      .select('id')
      .eq('name', categoryData.name)
      .eq('is_active', true)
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

    if (existingCategory) {
      return NextResponse.json(
        {
          error: 'このカテゴリー名は既に使用されています',
          code: 'DUPLICATE_CATEGORY_NAME'
        },
        { status: 409 }
      )
    }

    // Auto-assign display_order if not provided
    if (!categoryData.display_order) {
      const { data: _maxOrderCategory, error: _maxOrderError} = await supabase
        .from('service_categories')
        .select('display_order')
        .order('display_order', { ascending: false })
        .limit(1)
        .single()

      if (!maxOrderError && maxOrderCategory) {
        categoryData.display_order = maxOrderCategory.display_order + 1
      } else {
        categoryData.display_order = 1
      }
    }

    // Create category with automatic salon_id via RLS
    const { data: _newCategory, error: _createError} = await supabase
      .from('service_categories')
      .insert({
        ...categoryData,
        salon_id: user.salonId // Explicit for clarity, RLS will enforce
      })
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

    if (createError) {
      logger.error('[Service Categories API] Create error:', createError)
      return NextResponse.json(
        {
          error: 'カテゴリーの作成に失敗しました',
          code: 'CREATE_ERROR',
          details: createError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Service Categories API] Slow create: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        category: {
          ...newCategory,
          service_count: 0 // New category has no services
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    }, { status: 201 })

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