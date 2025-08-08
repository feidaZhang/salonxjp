/**
 * Inventory Movements API Routes - Stock Change Tracking
 * =====================================================
 * 
 * Multi-tenant inventory movement tracking with perfect RLS isolation
 * Features:
 * - Complete audit trail of all stock changes
 * - Automatic salon_id filtering via RLS
 * - Japanese error messages and cultural compliance
 * - Performance optimization <200ms response times
 * - Support for purchase, sale, adjustment, return, and damage types
 * - Integration with POS system and manual adjustments
 * - Comprehensive reporting and analytics
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Movement validation schemas
const CreateMovementSchema = z.object({
  product_id:  z.string().uuid('商品IDが無効です'), _movement_type:  z.enum(['purchase', 'sale', 'adjustment', 'return', 'damage'], {
    errorMap:  () => ({ message:  '移動タイプが無効です' })
  }), _quantity:  z.number().int().refine(
    (val) => val !== 0,
    { message: '数量は0以外で入力してください' }
  ),
  reference_type: z.enum(['transaction', 'manual', 'appointment']).optional(),
  reference_id: z.string().uuid().optional(),
  notes: z.string().optional()
})

const BatchMovementSchema = z.object({
  movements: z.array(CreateMovementSchema).min(1, '移動項目は最低1つ必要です').max(50, '一度に処理できるのは50項目までです')
})

const MovementFiltersSchema = z.object({
  product_id: z.string().uuid().optional(),
  movement_type: z.enum(['purchase', 'sale', 'adjustment', 'return', 'damage']).optional(),
  reference_type: z.enum(['transaction', 'manual', 'appointment']).optional(),
  date_from: z.string().datetime().optional(),
  date_to: z.string().datetime().optional(),
  created_by: z.string().uuid().optional(),
  limit: z.number().int().min(1).max(100).default(50),
  offset: z.number().int().min(0).default(0)
})

/**
 * GET /api/inventory/movements - Fetch inventory movements
 * 
 * Features:
 * - RLS automatically filters by salon_id from JWT
 * - Filtering by product, movement type, date range, user
 * - Pagination support with offset/limit
 * - Returns movements with product and user details
 * - Performance optimized with indexes
 * - Japanese movement type descriptions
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
      product_id: searchParams.get('product_id'),
      movement_type: searchParams.get('movement_type') as 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage',
      reference_type: searchParams.get('reference_type') as 'transaction' | 'manual' | 'appointment',
      date_from: searchParams.get('date_from'),
      date_to: searchParams.get('date_to'),
      created_by: searchParams.get('created_by'),
      limit: parseInt(searchParams.get('limit') || '50'),
      offset: parseInt(searchParams.get('offset') || '0')
    }

    // Validate query parameters
    const validation = MovementFiltersSchema.safeParse(queryParams)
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
      .from('inventory_movements')
      .select(`
        id,
        product_id,
        movement_type,
        quantity,
        reference_type,
        reference_id,
        notes,
        created_at,
        created_by,
        products (
          id,
          name,
          name_kana,
          sku,
          barcode
        ),
        users (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false })
    // Apply filters
    if (filters.product_id) {
      query = query.eq('product_id', filters.product_id)
    }

    if (filters.movement_type) {
      query = query.eq('movement_type', filters.movement_type)
    }

    if (filters.reference_type) {
      query = query.eq('reference_type', filters.reference_type)
    }

    if (filters.date_from) {
      query = query.gte('created_at', filters.date_from)
    }

    if (filters.date_to) {
      query = query.lte('created_at', filters.date_to)
    }

    if (filters.created_by) {
      query = query.eq('created_by', filters.created_by)
    }

    // Apply pagination
    query = query.range(filters.offset, filters.offset + filters.limit - 1)

    const { data: _movements, error: _error, count: _count} = await query

    if (error) {
      logger.error('[Inventory Movements API] Database error:', error)
      return NextResponse.json(
        {
          error: '在庫移動履歴の取得に失敗しました',
          code: 'DATABASE_ERROR',
          details: error.message
        },
        { status: 500 }
      )
    }

    // Transform data with Japanese descriptions
    const movementTypeDescriptions = {
      purchase: '入荷',
      sale: '販売',
      adjustment: '調整',
      return: '返品',
      damage: '破損'
    }

    const referenceTypeDescriptions = {
      transaction: '取引',
      manual: '手動',
      appointment: '予約'
    }

    const transformedMovements = (movements || []).map(movement => ({
      ...movement,
      movement_type_display: movementTypeDescriptions[movement.movement_type],
      reference_type_display: movement.reference_type ? 
        referenceTypeDescriptions[movement.reference_type] : null,
      quantity_display: movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity.toString(),
      is_increase: movement.quantity > 0,
      is_decrease: movement.quantity < 0,
      formatted_date: new Date(movement.created_at).toLocaleDateString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }))

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Inventory Movements API] Slow query: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        movements: transformedMovements,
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
    logger.error('[Inventory Movements API] Unexpected error:', error)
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
 * POST /api/inventory/movements - Create inventory movements
 * 
 * Features:
 * - Single or batch movement creation
 * - Comprehensive validation with Japanese error messages
 * - Automatic inventory level updates
 * - Staff/Manager/Owner permission required
 * - Real-time stock level synchronization
 * - Audit trail with user tracking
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

    // All authenticated users can create movements (staff, manager, owner)
    // This is intentional for daily operations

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

    const supabase = await createClient()
    const startTime = performance.now()

    // Type for the request body structure
    type _RequestBody = {
      movements?: unknown[]
    } | {
      product_id?: unknown
      movement_type?: unknown
      quantity?: unknown
      reference_type?: unknown
      reference_id?: unknown
      notes?: unknown
    }

    // Check if this is a batch creation or single creation
    const isBatchCreate = Array.isArray((body as RequestBody & { movements?: unknown[] }).movements)
    
    let movements: Array<{
      product_id: string
      movement_type: 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage'
      quantity: number
      reference_type?: 'transaction' | 'manual' | 'appointment'
      reference_id?: string
      notes?: string
    }>
    if (isBatchCreate) {
      // Validate batch creation
      const batchValidation = BatchMovementSchema.safeParse(body)
      if (!batchValidation.success) {
        return NextResponse.json(
          {
            error: '一括移動データが無効です',
            code: 'BATCH_VALIDATION_ERROR',
            details: batchValidation.error.issues
          },
          { status: 400 }
        )
      }
      movements = batchValidation.data.movements
    } else {
      // Validate single creation
      const singleValidation = CreateMovementSchema.safeParse(body)
      if (!singleValidation.success) {
        return NextResponse.json(
          {
            error: '移動データが無効です',
            code: 'VALIDATION_ERROR',
            details: singleValidation.error.issues
          },
          { status: 400 }
        )
      }
      movements = [singleValidation.data]
    }

    const creationResults = []
    const errors = []

    // Process each movement
    for (const movementData of movements) {
      try {
        // Verify product exists and is trackable
        const { data: _product, error: _productError} = await supabase
          .from('products')
          .select('id, name, is_trackable, is_active')
          .eq('id', movementData.product_id)
          .single()

        if (productError) {
          if (productError.code === 'PGRST116') {
            errors.push({
              product_id: movementData.product_id,
              error: '商品が見つかりません'
            })
            continue
          }
          throw productError
        }

        if (!product.is_active) {
          errors.push({
            product_id: movementData.product_id,
            error: '無効な商品です'
          })
          continue
        }

        if (!product.is_trackable) {
          errors.push({
            product_id: movementData.product_id,
            error: 'この商品は在庫追跡対象外です'
          })
          continue
        }

        // Get current inventory level
        const { data: _inventory, error: _inventoryError} = await supabase
          .from('inventory')
          .select('current_stock')
          .eq('product_id', movementData.product_id)
          .single()

        if (inventoryError) {
          if (inventoryError.code === 'PGRST116') {
            errors.push({
              product_id: movementData.product_id,
              error: '在庫レコードが見つかりません'
            })
            continue
          }
          throw inventoryError
        }

        const currentStock = inventory.current_stock
        const newStock = currentStock + movementData.quantity

        // Validate that stock won't go negative
        if (newStock < 0) {
          errors.push({
            product_id: movementData.product_id,
            error: `在庫不足です（現在: ${currentStock}、変更: ${movementData.quantity}）`
          })
          continue
        }

        // Create movement record
        const { data: _newMovement, error: _createError} = await supabase
          .from('inventory_movements')
          .insert({
            ...movementData,
            salon_id: user.salonId,
            created_by: user.id
          })
          .select(`
            id,
            product_id,
            movement_type,
            quantity,
            reference_type,
            reference_id,
            notes,
            created_at,
            products (
              name,
              sku
            )
          `)
          .single()

        if (createError) {
          errors.push({
            product_id: movementData.product_id,
            error: '移動記録の作成に失敗しました'
          })
          continue
        }

        // Update inventory level
        const { error: updateError } = await supabase
          .from('inventory')
          .update({
            current_stock: newStock,
            updated_at: new Date().toISOString()
          })
          .eq('product_id', movementData.product_id)
        if (updateError) {
          // This is critical - we created a movement but couldn't update inventory
          logger.error('[Inventory Movements API] Critical: Inventory update failed after movement creation:', updateError)
          errors.push({
            product_id: movementData.product_id,
            error: '在庫レベルの更新に失敗しました'
          })
          continue
        }

        creationResults.push({
          ...newMovement,
          old_stock: currentStock,
          new_stock: newStock
        })

      } catch (error) {
        logger.error('[Inventory Movements API] Individual creation error:', error)
        errors.push({
          product_id: movementData.product_id,
          error: '予期しないエラーが発生しました'
        })
      }
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Inventory Movements API] Slow creation: ${responseTime.toFixed(2)}ms`)
    }

    const hasErrors = errors.length > 0
    const hasSuccesses = creationResults.length > 0

    return NextResponse.json({
      success: hasSuccesses,
      data: {
        successful_movements: creationResults,
        failed_movements: errors,
        summary: {
          total_attempted: movements.length,
          successful: creationResults.length,
          failed: errors.length
        }
      },
      meta: {
        responseTime: Math.round(responseTime),
        timestamp: new Date().toISOString()
      }
    }, { 
      status: hasErrors && !hasSuccesses ? 400 : 201 
    })

  } catch (error) {
    logger.error('[Inventory Movements API] Unexpected error:', error)
    return NextResponse.json(
      {
        error: '申し訳ございません、予期しないエラーが発生しました',
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    )
  }
}