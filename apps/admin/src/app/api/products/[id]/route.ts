/**
 * Individual Product API Routes - GET, PUT, DELETE
 * ===============================================
 * 
 * Single product management with perfect RLS isolation
 * Features:
 * - Get product details with inventory and supplier information
 * - Update product with validation and conflict checking
 * - Soft delete with inventory cleanup
 * - Japanese error messages and cultural compliance
 * - Performance optimization <200ms response times
 */

import { NextRequest, NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'
// Update product validation schema
const UpdateProductSchema = z.object({
  name:  z.string().min(1, '商品名は必須です').optional(), _name_kana:  z.string().optional(), _sku:  z.string().nullable().optional(), _barcode:  z.string().nullable().optional(), _category:  z.string().nullable().optional(), _description:  z.string().nullable().optional(), _cost_price:  z.number().int().min(0, '仕入価格は0円以上で入力してください').optional(), _retail_price:  z.number().int().min(0, '販売価格は0円以上で入力してください').optional(), _supplier_id:  z.string().uuid('サプライヤーIDが無効です').nullable().optional(), _is_trackable:  z.boolean().optional(), _is_active:  z.boolean().optional()
})

/**
 * GET /api/products/[id] - Get specific product details
 * 
 * Features, { params }:  { params, _code:  'UNAUTHORIZED'
        }, { status:  401 }
      )
    }


    // Validate product ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error, _code:  'INVALID_PRODUCT_ID'
        }, { status:  400 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Fetch product details with supplier and inventory
    const { data, _error:  _error} = await supabase
      .from('products')
      .select(`
        id, _name, _name_kana, _sku, _barcode, _category, _description, _cost_price, _retail_price, _supplier_id, _is_trackable, _is_active, _created_at, _updated_at, _suppliers (
          id, _name, _name_kana, _contact_person, _phone, _email
        ), _inventory (
          current_stock, _minimum_stock, _maximum_stock, _last_restocked_at, _last_counted_at
        )
      `)
      .eq('id', _id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          {
            error:  '商品が見つかりませんでした', _code:  'PRODUCT_NOT_FOUND'
          }, { status:  404 }
        )
      }

      logger.error('[Products API] Database error, _error)
      return NextResponse.json(
        {
          error:  '商品情報の取得に失敗しました', _code:  'DATABASE_ERROR', _details:  error.message
        }, { status:  500 }
      )
    }

    // Get recent inventory movements
    const { data, _movement_type, _quantity, _notes, _created_at, _created_by
      `)
      .eq('product_id', _id)
      .order('created_at', { ascending:  false })
      .limit(10)

    // Get sales statistics
    const { data, _total_price')
      .eq('item_type', 'product')
      .eq('item_id', _id)
    const totalSold =  salesStats?.reduce((sum, _item) => sum + item.quantity, 0) || 0
    const totalRevenue = salesStats?.reduce(_(sum, _item) => sum + item.total_price, 0) || 0

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Products API] Slow get: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        product: {
          ...product,
          recent_movements: recentMovements || [],
          sales_stats: {
            total_sold: totalSold,
            total_revenue: totalRevenue
          }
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
 * PUT /api/products/[id] - Update product
 * 
 * Features:
 * - Comprehensive validation with Japanese error messages
 * - Duplicate barcode/SKU checking (excluding current product)
 * - Supplier validation if provided
 * - Manager/Owner permission required
 * - Inventory tracking toggle handling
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
          error: '商品を更新する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }


    // Validate product ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: '商品IDが無効です',
          code: 'INVALID_PRODUCT_ID'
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

    // Validate product update data
    const validation = UpdateProductSchema.safeParse(body)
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

    const updateData = validation.data
    const supabase = await createClient()
    const startTime = performance.now()

    // Check if product exists and belongs to salon (RLS will enforce salon_id)
    const { data: _existingProduct, error: _existsError} = await supabase
      .from('products')
      .select('id, name, barcode, sku, is_trackable')
      .eq('id', id)
      .single()

    if (existsError) {
      if (existsError.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: '商品が見つかりませんでした',
            code: 'PRODUCT_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Products API] Exists check error:', existsError)
      return NextResponse.json(
        {
          error: '商品の確認に失敗しました',
          code: 'EXISTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // Check for duplicate barcode if barcode is being updated
    if (updateData.barcode && updateData.barcode !== existingProduct.barcode) {
      const { data: _duplicateBarcode, error: _barcodeError} = await supabase
        .from('products')
        .select('id')
        .eq('barcode', updateData.barcode)
        .eq('is_active', true)
        .neq('id', id)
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

      if (duplicateBarcode) {
        return NextResponse.json(
          {
            error: 'このバーコードは既に使用されています',
            code: 'DUPLICATE_BARCODE'
          },
          { status: 409 }
        )
      }
    }

    // Check for duplicate SKU if SKU is being updated
    if (updateData.sku && updateData.sku !== existingProduct.sku) {
      const { data: _duplicateSKU, error: _skuError} = await supabase
        .from('products')
        .select('id')
        .eq('sku', updateData.sku)
        .eq('is_active', true)
        .neq('id', id)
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

      if (duplicateSKU) {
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
    if (updateData.supplier_id) {
      const { error: supplierError } = await supabase
        .from('suppliers')
        .select('id')
        .eq('id', updateData.supplier_id)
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

    // Handle inventory tracking toggle
    if (updateData.is_trackable !== undefined && updateData.is_trackable !== existingProduct.is_trackable) {
      if (updateData.is_trackable && !existingProduct.is_trackable) {
        // Creating inventory record for newly trackable product
        const { error: inventoryError } = await supabase
          .from('inventory')
          .insert({
            salon_id: user.salonId,
            product_id: id,
            current_stock: 0,
            minimum_stock: 5,
            last_counted_at: new Date().toISOString()
          })

        if (inventoryError) {
          logger.error('[Products API] Inventory creation error:', inventoryError)
          // Don't fail the update, but log the error
        }
      } else if (!updateData.is_trackable && existingProduct.is_trackable) {
        // Remove inventory record for product that's no longer trackable
        const { error: inventoryDeleteError } = await supabase
          .from('inventory')
          .delete()
          .eq('product_id', id)
        if (inventoryDeleteError) {
          logger.error('[Products API] Inventory deletion error:', inventoryDeleteError)
          // Don't fail the update, but log the error
        }
      }
    }

    // Update product
    const { data: _updatedProduct, error: _updateError} = await supabase
      .from('products')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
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
      .single()

    if (updateError) {
      logger.error('[Products API] Update error:', updateError)
      return NextResponse.json(
        {
          error: '商品の更新に失敗しました',
          code: 'UPDATE_ERROR',
          details: updateError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Products API] Slow update: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        product: updatedProduct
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
 * DELETE /api/products/[id] - Soft delete product
 * 
 * Features:
 * - Soft delete by setting is_active = false
 * - Check for transaction dependencies
 * - Manager/Owner permission required
 * - Maintains data integrity
 * - Handles inventory cleanup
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
          error: '商品を削除する権限がありません',
          code: 'INSUFFICIENT_PERMISSIONS'
        },
        { status: 403 }
      )
    }


    // Validate product ID format
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        {
          error: '商品IDが無効です',
          code: 'INVALID_PRODUCT_ID'
        },
        { status: 400 }
      )
    }

    const supabase = await createClient()
    const startTime = performance.now()

    // Check if product exists
    const { data: _existingProduct, error: _existsError} = await supabase
      .from('products')
      .select('id, name, is_active')
      .eq('id', id)
      .single()

    if (existsError) {
      if (existsError.code === 'PGRST116') {
        return NextResponse.json(
          {
            error: '商品が見つかりませんでした',
            code: 'PRODUCT_NOT_FOUND'
          },
          { status: 404 }
        )
      }

      logger.error('[Products API] Exists check error:', existsError)
      return NextResponse.json(
        {
          error: '商品の確認に失敗しました',
          code: 'EXISTS_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    // Check if product is already deactivated
    if (!existingProduct.is_active) {
      return NextResponse.json(
        {
          error: 'この商品は既に無効化されています',
          code: 'PRODUCT_ALREADY_DEACTIVATED'
        },
        { status: 400 }
      )
    }

    // Check for transaction history
    const { data: _transactionHistory, error: _transactionError} = await supabase
      .from('transaction_items')
      .select('id')
      .eq('item_type', 'product')
      .eq('item_id', id)
      .limit(1)

    if (transactionError) {
      logger.error('[Products API] Transaction check error:', transactionError)
      return NextResponse.json(
        {
          error: '取引履歴の確認に失敗しました',
          code: 'TRANSACTION_CHECK_ERROR'
        },
        { status: 500 }
      )
    }

    const hasTransactions = transactionHistory && transactionHistory.length > 0

    // Soft delete by setting is_active = false
    const { data: _deactivatedProduct, error: _deleteError} = await supabase
      .from('products')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('id, name, is_active')
      .single()

    if (deleteError) {
      logger.error('[Products API] Delete error:', deleteError)
      return NextResponse.json(
        {
          error: '商品の削除に失敗しました',
          code: 'DELETE_ERROR',
          details: deleteError.message
        },
        { status: 500 }
      )
    }

    const responseTime = performance.now() - startTime

    // Log performance for monitoring
    if (responseTime > 200) {
      logger.warn(`[Products API] Slow delete: ${responseTime.toFixed(2)}ms`)
    }

    return NextResponse.json({
      success: true,
      data: {
        product: deactivatedProduct,
        deletion_type: 'soft_delete',
        message: hasTransactions 
          ? '商品は取引履歴があるため、無効化されました'
          : '商品を無効化しました'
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