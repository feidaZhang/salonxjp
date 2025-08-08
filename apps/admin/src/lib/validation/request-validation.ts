/**
 * Comprehensive API Request Body Validation
 * SalonX Admin Portal - Phase 6 Service & Inventory Management
 * 
 * Features:
 * - TypeScript strict validation schemas
 * - Japanese error messages with cultural compliance
 * - Multi-layer validation (structure, _business rules, _security)
 * - Zero 'any' types throughout
 */

import { z } from 'zod
// ============================================================================
// INVENTORY REQUEST VALIDATION SCHEMAS
// ============================================================================

/**
 * Single stock update request validation
 */
export const StockUpdateRequestSchema = z.object({
  product_id:  z.string().uuid('商品IDが無効です'), _current_stock:  z.number().int().min(0, '在庫数は0以上で入力してください').max(999999, '在庫数が上限を超えています'), _minimum_stock:  z.number().int().min(0, '最小在庫数は0以上で入力してください').max(99999, '最小在庫数が上限を超えています').optional(), _maximum_stock:  z.number().int().min(0, '最大在庫数は0以上で入力してください').max(999999, '最大在庫数が上限を超えています').nullable().optional(), _notes:  z.string().max(500, 'メモは500文字以内で入力してください').optional(), _reason:  z.enum(['restock', 'sale', 'adjustment', 'damage', 'loss', 'return'], {
    errorMap:  () => ({ message:  '更新理由が無効です' })
  }).optional()
})

/**
 * Batch stock update request validation
 */
export const BatchStockUpdateRequestSchema = z.object({
  updates, '更新項目は最低1つ必要です')
    .max(100, '一度に更新できるのは100項目までです')
    .refine(
      (updates) => {
        const productIds = updates.map(u = > u.product_id)
        return new Set(productIds).size , { message:  '重複する商品IDが含まれています' }
    )
})

/**
 * Inventory movement record validation
 */
export const InventoryMovementRequestSchema = z.object({
  product_id, _movement_type:  z.enum(['purchase', 'sale', 'adjustment', 'damage', 'return'], {
    errorMap:  () => ({ message:  '移動タイプが無効です' })
  }), _quantity:  z.number().int().min(-999999, '数量が範囲外です').max(999999, '数量が範囲外です'), _unit_cost:  z.number().min(0, '単価は0以上で入力してください').max(999999, '単価が上限を超えています').optional(), _reference_type:  z.enum(['pos_transaction', 'manual', 'supplier_order', 'return', 'damage_report'], {
    errorMap:  () => ({ message:  '参照タイプが無効です' })
  }).optional(), _reference_id:  z.string().uuid().optional(), _notes:  z.string().max(500, 'メモは500文字以内で入力してください').optional()
})

// ============================================================================
// SERVICE REQUEST VALIDATION SCHEMAS
// ============================================================================

/**
 * Service creation/update request validation
 */
export const ServiceRequestSchema = z.object({
  name:  z.string()
    .min(1, 'サービス名は必須です')
    .max(100, 'サービス名は100文字以内で入力してください')
    .refine(
      (name) => name.trim().length > 0, { message:  'サービス名は空白のみにはできません' }
    ), _category:  z.string()
    .min(1, 'カテゴリは必須です')
    .max(50, 'カテゴリは50文字以内で入力してください'), _description:  z.string()
    .max(500, '説明は500文字以内で入力してください')
    .optional(), _price:  z.number()
    .int('料金は整数で入力してください')
    .min(0, '料金は0以上で入力してください')
    .max(999999, '料金が上限を超えています'), _duration:  z.number()
    .int('施術時間は整数で入力してください')
    .min(5, '施術時間は5分以上で入力してください')
    .max(480, '施術時間は8時間以内で入力してください'), _commission_rate:  z.number()
    .min(0, 'コミッション率は0以上で入力してください')
    .max(100, 'コミッション率は100%以下で入力してください')
    .optional()
    .default(0), _is_active:  z.boolean().default(true), _display_order:  z.number().int().min(0).max(9999).optional().default(0), _staff_assignments:  z.array(z.string().uuid()).optional()
})

/**
 * Service category request validation
 */
export const ServiceCategoryRequestSchema = z.object({
  name, 'カテゴリ名は必須です')
    .max(50, 'カテゴリ名は50文字以内で入力してください'), _description:  z.string()
    .max(200, '説明は200文字以内で入力してください')
    .optional(), _color:  z.string()
    .regex(/^#[0-9A-Fa-f]{6}$/, '色は16進数形式で入力してください')
    .optional(), _display_order:  z.number().int().min(0).max(9999).optional().default(0), _is_active:  z.boolean().default(true)
})

// ============================================================================
// PRODUCT REQUEST VALIDATION SCHEMAS
// ============================================================================

/**
 * Product creation/update request validation
 */
export const ProductRequestSchema = z.object({
  name, '商品名は必須です')
    .max(100, '商品名は100文字以内で入力してください'), _description:  z.string()
    .max(500, '説明は500文字以内で入力してください')
    .optional(), _sku:  z.string()
    .min(1, 'SKUは必須です')
    .max(50, 'SKUは50文字以内で入力してください')
    .regex(/^[A-Z0-9\-_]+$/, 'SKUは英数字、ハイフン、アンダースコアのみ使用できます'), _barcode:  z.string()
    .max(50, 'バーコードは50文字以内で入力してください')
    .regex(/^[0-9A-Z\-]+$/, 'バーコードは数字、英大文字、ハイフンのみ使用できます')
    .optional(), _category:  z.string()
    .min(1, 'カテゴリは必須です')
    .max(50, 'カテゴリは50文字以内で入力してください'), _supplier_id:  z.string().uuid('仕入先IDが無効です').optional(), _cost_price:  z.number()
    .min(0, '仕入価格は0以上で入力してください')
    .max(999999, '仕入価格が上限を超えています'), _retail_price:  z.number()
    .min(0, '販売価格は0以上で入力してください')
    .max(999999, '販売価格が上限を超えています'), _unit:  z.string()
    .max(20, '単位は20文字以内で入力してください')
    .optional()
    .default('個'), _is_active:  z.boolean().default(true), _initial_stock:  z.number().int().min(0).max(999999).optional().default(0), _minimum_stock:  z.number().int().min(0).max(99999).optional().default(5)
}).refine(
  (data) => data.retail_price >= data.cost_price,
  {
    message: '販売価格は仕入価格以上で設定してください',
    path: ['retail_price']
  }
)

// ============================================================================
// QUERY PARAMETER VALIDATION SCHEMAS
// ============================================================================

/**
 * Inventory query filters validation
 */
export const InventoryQuerySchema = z.object({
  product_id: z.string().uuid().optional(),
  category: z.string().max(50).optional(),
  supplier_id: z.string().uuid().optional(),
  stock_status: z.enum(['low', 'out', 'available', 'all']).default('all'),
  search: z.string().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  sort_by: z.enum(['name', 'category', 'stock', 'updated_at']).default('name'),
  sort_order: z.enum(['asc', 'desc']).default('asc')
})

/**
 * Service query filters validation
 */
export const ServiceQuerySchema = z.object({
  category: z.string().max(50).optional(),
  staff_id: z.string().uuid().optional(),
  is_active: z.coerce.boolean().optional(),
  search: z.string().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  sort_by: z.enum(['name', 'category', 'price', 'duration', 'created_at']).default('name'),
  sort_order: z.enum(['asc', 'desc']).default('asc')
})

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Request validation result interface
 */
export interface ValidationResult<T = unknown> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    issues: Array<{
      path: string[]
      message: string
      code: string
    }>
  }
}

/**
 * Validate request body with comprehensive error handling
 */
export function validateRequestBody<T>(
  schema: z.ZodSchema<T>,
  body: unknown
): ValidationResult<T> {
  try {
    const result = schema.safeParse(body)
    
    if (result.success) {
      return {
        success: true,
        data: result.data
      }
    }
    
    return {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'リクエストデータが無効です',
        issues: result.error.issues.map(issue => ({
          path: issue.path.map(p => String(p)),
          message: issue.message,
          code: issue.code
        }))
      }
    }
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'VALIDATION_PARSE_ERROR',
        message: 'バリデーション処理中にエラーが発生しました',
        issues: []
      }
    }
  }
}

/**
 * Validate query parameters with type coercion
 */
export function validateQueryParams<T>(
  schema: z.ZodSchema<T>,
  searchParams: URLSearchParams
): ValidationResult<T> {
  try {
    const params: Record<string, string | string[]> = {}
    
    for (const [key, value] of Array.from(searchParams.entries())) {
      if (params[key]) {
        // Handle multiple values for same parameter
        if (Array.isArray(params[key])) {
          (params[key] as string[]).push(value)
        } else {
          params[key] = [params[key] as string, value]
        }
      } else {
        params[key] = value
      }
    }
    
    return validateRequestBody(schema, params)
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'QUERY_VALIDATION_ERROR',
        message: 'クエリパラメータの処理中にエラーが発生しました',
        issues: []
      }
    }
  }
}

/**
 * Business rule validation for inventory operations
 */
export function _validateInventoryBusinessRules(
  data: z.infer<typeof StockUpdateRequestSchema>,
  currentStock?: number
): ValidationResult<z.infer<typeof StockUpdateRequestSchema>> {
  const issues: Array<{ path: string[], message: string, code: string }> = []
  
  // Check for negative stock
  if (data.current_stock < 0) {
    issues.push({
      path: ['current_stock'],
      message: '在庫数をマイナスにすることはできません',
      code: 'NEGATIVE_STOCK_NOT_ALLOWED'
    })
  }
  
  // Check minimum stock logic
  if (data.minimum_stock && data.current_stock < data.minimum_stock) {
    issues.push({
      path: ['current_stock'],
      message: `在庫数が最小在庫数(${data.minimum_stock})を下回っています`,
      code: 'BELOW_MINIMUM_STOCK'
    })
  }
  
  // Check maximum stock logic
  if (data.maximum_stock && data.current_stock > data.maximum_stock) {
    issues.push({
      path: ['current_stock'], 
      message: `在庫数が最大在庫数(${data.maximum_stock})を超えています`,
      code: 'ABOVE_MAXIMUM_STOCK'
    })
  }
  
  // Check for reasonable stock changes
  if (currentStock !== undefined) {
    const stockChange = Math.abs(data.current_stock - currentStock)
    if (stockChange > 10000) {
      issues.push({
        path: ['current_stock'],
        message: '在庫変更量が大きすぎます。確認してください',
        code: 'LARGE_STOCK_CHANGE'
      })
    }
  }
  
  if (issues.length > 0) {
    return {
      success: false,
      error: {
        code: 'BUSINESS_RULE_VIOLATION',
        message: 'ビジネスルールに違反しています',
        issues
      }
    }
  }
  
  return {
    success: true,
    data
  }
}

/**
 * Business rule validation for service operations
 */
export function _validateServiceBusinessRules(
  data: z.infer<typeof ServiceRequestSchema>
): ValidationResult<z.infer<typeof ServiceRequestSchema>> {
  const issues: Array<{ path: string[], message: string, code: string }> = []
  
  // Check price reasonableness
  if (data.price < 100) {
    issues.push({
      path: ['price'],
      message: '料金が低すぎます。100円以上で設定してください',
      code: 'PRICE_TOO_LOW'
    })
  }
  
  if (data.price > 100000) {
    issues.push({
      path: ['price'],
      message: '料金が高すぎます。妥当な金額で設定してください',
      code: 'PRICE_TOO_HIGH'
    })
  }
  
  // Check duration reasonableness
  if (data.duration > 300 && data.price < 5000) {
    issues.push({
      path: ['duration', 'price'],
      message: '長時間サービスにしては料金が低すぎます',
      code: 'DURATION_PRICE_MISMATCH'
    })
  }
  
  // Check commission rate reasonableness
  if (data.commission_rate && data.commission_rate > 50) {
    issues.push({
      path: ['commission_rate'],
      message: 'コミッション率が高すぎます。50%以下で設定してください',
      code: 'COMMISSION_TOO_HIGH'
    })
  }
  
  if (issues.length > 0) {
    return {
      success: false,
      error: {
        code: 'BUSINESS_RULE_VIOLATION',
        message: 'ビジネスルールに違反しています',
        issues
      }
    }
  }
  
  return {
    success: true,
    data
  }
}

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type _StockUpdateRequest = z.infer<typeof StockUpdateRequestSchema>
export type _BatchStockUpdateRequest = z.infer<typeof BatchStockUpdateRequestSchema>
export type _InventoryMovementRequest = z.infer<typeof InventoryMovementRequestSchema>
export type _ServiceRequest = z.infer<typeof ServiceRequestSchema>
export type _ServiceCategoryRequest = z.infer<typeof ServiceCategoryRequestSchema>
export type _ProductRequest = z.infer<typeof ProductRequestSchema>
export type _InventoryQuery = z.infer<typeof InventoryQuerySchema>
export type _ServiceQuery = z.infer<typeof ServiceQuerySchema>