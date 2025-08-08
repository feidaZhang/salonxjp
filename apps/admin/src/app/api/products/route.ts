/**
 * Products API Routes - Complete CRUD Operations
 * =============================================
 * 
 * Multi-tenant product management with perfect RLS isolation
 * Features:
 * - Automatic salon_id filtering via RLS
 * - Japanese error messages and cultural compliance
 * - Comprehensive validation with Zod schemas
 * - Performance optimization <200ms response times
 * - Barcode search functionality
 * - SKU management and supplier integration
 * - Cost vs retail price tracking
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Product validation schemas
const CreateProductSchema = z.object({
  name: z.string().min(1, '商品名は必須です'),
  name_kana: z.string().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  cost_price: z.number().int().min(0, '仕入価格は0円以上で入力してください').default(0),
  retail_price: z.number().int().min(0, '販売価格は0円以上で入力してください'),
  supplier_id: z.string().uuid('サプライヤーIDが無効です').optional(),
  is_trackable: z.boolean().default(true),
  is_active: z.boolean().default(true)
})

const ProductFiltersSchema = z.object({
  category: z.string().optional(),
  supplier_id: z.string().uuid().optional(),
  is_active: z.boolean().optional(),
  is_trackable: z.boolean().optional(),
  search: z.string().optional(),
  barcode: z.string().optional(),
  sku: z.string().optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0)
})

/**
 * GET /api/products - Fetch salon products
 * 
 * Features:
 * - RLS automatically filters by salon_id from JWT
 * - Filtering by category, supplier, active status, trackable
 * - Search by name, barcode, SKU
 * - Pagination support with offset/limit
 * - Performance optimized with indexes
 * - Returns products with supplier information and inventory levels
 */
export async function _GET(request: NextRequest) {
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

    // Parse query parameters
    const { searchParams: searchParams } = new URL(request.url)
    const queryParams = {
      category: searchParams.get('category'),
      supplier_id: searchParams.get('supplier_id'),
      is_active: searchParams.get('is_active') === 'true' ? true : 
                 searchParams.get('is_active') === 'false' ? false : undefined,
      is_trackable: searchParams.get('is_trackable') === 'true' ? true : 
                    searchParams.get('is_trackable') === 'false' ? false : undefined,
      search: searchParams.get('search'),
      barcode: searchParams.get('barcode'),
      sku: searchParams.get('sku'),
      limit: parseInt(searchParams.get('limit') || '50'),
      offset: parseInt(searchParams.get('offset') || '0')
    }

    // Validate query parameters
    const validation = ProductFiltersSchema.safeParse(queryParams)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'クエリパラメータが無効です',
          code: 'INVALID_QUERY_PARAMS',
          details: validation.error.issues
        },
        { status: 400 }
      )
    }

    const filters = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Build query with filters
    const query = supabase
      .from('products')
      .select(`
        id,
        name,
        name_kana,
        sku,
        barcode,
        category,
        description,
        cost_price,
        retail_price,
        supplier_id,
        is_trackable,
        is_active,
        created_at,
        updated_at,
        suppliers (
          id,
          name,
          name_kana
        ),
        inventory (
          current_stock,
          minimum_stock,
          maximum_stock,
          last_restocked_at
        )
      `)
      .order('name', { ascending: true })
    // Apply filters
    if (filters.category) {
      query = query.eq('category', filters.category)
    }

    if (filters.supplier_id) {
      query = query.eq('supplier_id', filters.supplier_id)
    }

    if (filters.is_active !== undefined) {
      query = query.eq('is_active', filters.is_active)
    }

    if (filters.is_trackable !== undefined) {
      query = query.eq('is_trackable', filters.is_trackable)
    }

    if (filters.barcode) {
      query = query.eq('barcode', filters.barcode)
    }

    if (filters.sku) {
      query = query.eq('sku', filters.sku)
    }

    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,name_kana.ilike.%${filters.search}%,sku.ilike.%${filters.search}%`)
    }

    // Apply pagination
    query = query.range(filters.offset, filters.offset + filters.limit - 1)

    const { data: _products, error: _error, count: _count} = await query

    if (error) {
      logger.error('[Products API] Database error:', error)
      return NextResponse.json(
        {
          error: '商品一覧の取得に失敗しました',
          code: 'DATABASE_ERROR',
          details: error.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Products API] Slow query: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        products: products || [],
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
    logger.error('[Products API] Unexpected error:', error)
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
 * POST /api/products - Create new product
 * 
 * Features:
 * - Comprehensive validation with Japanese error messages
 * - Automatic salon_id assignment via RLS
 * - Duplicate barcode/SKU checking within salon
 * - Manager/Owner permission required
 * - Supplier validation if provided
 * - Automatic inventory record creation if trackable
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
          error: '商品を作成する権限がありません',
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

    // Validate product data
    const validation = CreateProductSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: '商品データが無効です',
          code: 'VALIDATION_ERROR',
          details: validation.error.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message
          }))
        },
        { status: 400 }
      )
    }

    const productData = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Check for duplicate barcode if provided
    if (productData.barcode) {
      const { data: _existingBarcode, error: _barcodeError} = await supabase
        .from('products')
        .select('id')
        .eq('barcode', productData.barcode)
        .eq('is_active', true)
        .single()

      if (barcodeError && barcodeError.code !== 'PGRST116') {
        logger.error('[Products API] Barcode check error:', barcodeError)
        return NextResponse.json(
          {
            error: 'バーコードの重複チェックに失敗しました',
            code: 'BARCODE_CHECK_ERROR'
          },
          { status: 500 }
        )
      }

      if (existingBarcode) {
        return NextResponse.json(
          {
            error: 'このバーコードは既に使用されています',
            code: 'DUPLICATE_BARCODE'
          },
          { status: 409 }
        )
      }
    }

    // Check for duplicate SKU if provided
    if (productData.sku) {
      const { data: _existingSKU, error: _skuError} = await supabase
        .from('products')
        .select('id')
        .eq('sku', productData.sku)
        .eq('is_active', true)
        .single()

      if (skuError && skuError.code !== 'PGRST116') {
        logger.error('[Products API] SKU check error:', skuError)
        return NextResponse.json(
          {
            error: 'SKUの重複チェックに失敗しました',
            code: 'SKU_CHECK_ERROR'
          },
          { status: 500 }
        )
      }

      if (existingSKU) {
        return NextResponse.json(
          {
            error: 'このSKUは既に使用されています',
            code: 'DUPLICATE_SKU'
          },
          { status: 409 }
        )
      }
    }

    // Validate supplier exists if provided
    if (productData.supplier_id) {
      const { error: supplierError } = await supabase
        .from('suppliers')
        .select('id')
        .eq('id', productData.supplier_id)
        .eq('is_active', true)
        .single()

      if (supplierError) {
        return NextResponse.json(
          {
            error: '指定されたサプライヤーが見つかりません',
            code: 'SUPPLIER_NOT_FOUND'
          },
          { status: 400 }
        )
      }
    }

    // Create product with automatic salon_id via RLS
    const { data: _newProduct, error: _createError} = await supabase
      .from('products')
      .insert({
        ...productData,
        salon_id: user.salonId, // Explicit for clarity, RLS will enforce
        created_by: user.id
      })
      .select(`
        id,
        name,
        name_kana,
        sku,
        barcode,
        category,
        description,
        cost_price,
        retail_price,
        supplier_id,
        is_trackable,
        is_active,
        created_at,
        updated_at,
        suppliers (
          id,
          name,
          name_kana
        )
      `)
      .single()

    if (createError) {
      logger.error('[Products API] Create error:', createError)
      return NextResponse.json(
        {
          error: '商品の作成に失敗しました',
          code: 'CREATE_ERROR',
          details: createError.message
        },
        { status: 500 }
      )
    }

    // Create inventory record if trackable
    if (productData.is_trackable) {
      const { error: inventoryError } = await supabase
        .from('inventory')
        .insert({
          salon_id: user.salonId,
          product_id: newProduct.id,
          current_stock: 0,
          minimum_stock: 5, // Default minimum stock
          last_counted_at: new Date().toISOString()
        })

      if (inventoryError) {
        logger.error('[Products API] Inventory creation error:', inventoryError)
        // Don't fail the product creation, but log the error
      }
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Products API] Slow create: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        product: {
          ...newProduct,
          inventory: productData.is_trackable ? {
            current_stock: 0,
            minimum_stock: 5,
            maximum_stock: null,
            last_restocked_at: null
          } : null
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    }, { status: 201 })

  } catch (error) {
    logger.error('[Products API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}