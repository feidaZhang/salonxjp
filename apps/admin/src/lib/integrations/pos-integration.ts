/**
 * POS System Integration - SalonX Admin Portal
 * ============================================
 * 
 * Deep integration between POS, Services, and Inventory systems
 * Features:
 * - Service/product selection in POS transactions
 * - Real-time stock validation before transaction processing
 * - Automatic inventory deduction on transaction completion
 * - Commission calculation integration
 * - Multi-tenant isolation via RLS
 * - Japanese cultural compliance
 * - Performance targets: <200ms response time
 */

import { createClient } from '@/lib/supabase/client
import { calculateMonthlyCommission } from '@/lib/commission/calculationEngine
const supabase = createClient()

// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

export interface POSServiceSelection {
  serviceId: string
  serviceName: string
  serviceNameKana?: string
  categoryId: string
  categoryName: string
  basePrice: number
  priceWithTax: number
  duration: number
  staffId: string
  staffName: string
  commissionRate: number
  estimatedCommission: number
  isActive: boolean
}

export interface POSProductSelection {
  productId: string
  productName: string
  productNameKana?: string
  sku: string
  barcode?: string
  category: string
  retailPrice: number
  priceWithTax: number
  currentStock: number
  minimumStock: number
  isLowStock: boolean
  isOutOfStock: boolean
  supplierId?: string
  supplierName?: string
}

export interface TransactionItemValidation {
  itemId: string
  itemType: 'service' | 'product'
  isValid: boolean
  validationMessage?: string
  stockLevel?: number
  availability?: {
    isAvailable: boolean
    reason?: string
  }
}

export interface _POSTransactionPreview {
  subtotal: number
  taxAmount: number
  totalAmount: number
  totalCommission: number
  estimatedDuration: number
  stockValidation: TransactionItemValidation[]
  warnings: string[]
  canProceed: boolean
}

// Japanese terminology for POS integration
export const _POS_INTEGRATION_TERMS = {
  serviceSelection: 'サービス選択',
  productSelection: '商品選択',
  stockValidation: '在庫確認',
  priceCalculation: '価格計算',
  commissionPreview: '歩合プレビュー',
  transactionProcessing: '取引処理',
  inventoryDeduction: '在庫減算',
  insufficientStock: '在庫不足',
  outOfStock: '在庫切れ',
  serviceUnavailable: 'サービス利用不可',
  validationFailed: '検証失敗',
  transactionCompleted: '取引完了'
} as const

// Error messages in Japanese
export const _POS_ERROR_MESSAGES = {
  SERVICE_NOT_FOUND: 'サービスが見つかりません',
  PRODUCT_NOT_FOUND: '商品が見つかりません',
  INSUFFICIENT_STOCK: '在庫が不足しています',
  OUT_OF_STOCK: '在庫切れです',
  SERVICE_INACTIVE: 'サービスが無効です',
  PRODUCT_INACTIVE: '商品が無効です',
  STAFF_NOT_AVAILABLE: 'スタッフが利用できません',
  VALIDATION_FAILED: '検証に失敗しました',
  PRICE_CALCULATION_ERROR: '価格計算エラー',
  COMMISSION_CALCULATION_ERROR: '歩合計算エラー',
  INVENTORY_DEDUCTION_FAILED: '在庫減算に失敗しました'
} as const

// ============================================================================
// SERVICE SELECTION FUNCTIONS
// ============================================================================

/**
 * Get available services for POS selection
 * Includes pricing, duration, and staff assignment information
 */
export const getAvailableServices = async (filters?: {
  categoryId?: string
  staffId?: string
  searchQuery?: string
  activeOnly?: boolean
}): Promise<POSServiceSelection[]> => {
  try {
    const query = supabase
      .from('services')
      .select(`
        id,
        name,
        name_kana,
        category_id,
        price,
        duration_minutes,
        is_active,
        service_categories (
          id,
          name,
          name_kana
        ),
        service_staff_assignments (
          staff_id,
          commission_rate,
          users (
            id,
            family_name,
            given_name,
            is_active
          )
        )
      `)
      .order('display_order', { ascending: true })
      .order('name', { ascending: true })
    // Apply filters
    if (filters?.categoryId) {
      query = query.eq('category_id', filters.categoryId)
    }

    if (filters?.activeOnly !== false) {
      query = query.eq('is_active', true)
    }

    if (filters?.searchQuery) {
      query = query.or(`name.ilike.%${filters.searchQuery}%,name_kana.ilike.%${filters.searchQuery}%`)
    }

    const { data: _services, error: _error} = await query

    if (error) {
      logger.error('[POS Integration] Services query error:', error)
      throw new Error(POS_ERROR_MESSAGES.SERVICE_NOT_FOUND)
    }

    // Transform and enrich data for POS use
    const posServices: POSServiceSelection[] = []

    for (const service of services || []) {
      // Calculate tax (10% consumption tax in Japan)
      const taxRate = 0.10
      const priceWithTax = Math.round(service.price * (1 + taxRate))

      // Process staff assignments
      const assignments = service.service_staff_assignments || []
      
      for (const assignment of assignments) {
        const staff = assignment.users
        if (!staff || !staff.is_active) continue

        // Skip if filtering by specific staff
        if (filters?.staffId && staff.id !== filters.staffId) continue

        const staffName = `${staff.family_name} ${staff.given_name}`
        const estimatedCommission = Math.round(service.price * (assignment.commission_rate / 100))

        posServices.push({
          serviceId: service.id,
          serviceName: service.name,
          serviceNameKana: service.name_kana || undefined,
          categoryId: service.category_id,
          categoryName: service.service_categories?.name || 'その他',
          basePrice: service.price,
          priceWithTax,
          duration: service.duration_minutes,
          staffId: staff.id,
          staffName,
          commissionRate: assignment.commission_rate,
          estimatedCommission,
          isActive: service.is_active
        })
      }

      // If no staff assignments, create a generic entry
      if (assignments.length === 0) {
        posServices.push({
          serviceId: service.id,
          serviceName: service.name,
          serviceNameKana: service.name_kana || undefined,
          categoryId: service.category_id,
          categoryName: service.service_categories?.name || 'その他',
          basePrice: service.price,
          priceWithTax,
          duration: service.duration_minutes,
          staffId: '',
          staffName: '未指定',
          commissionRate: 0,
          estimatedCommission: 0,
          isActive: service.is_active
        })
      }
    }

    return posServices

  } catch (error) {
    logger.error('[POS Integration] Error getting available services:', error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('サービス一覧の取得に失敗しました')
  }
}

// ============================================================================
// PRODUCT SELECTION FUNCTIONS
// ============================================================================

/**
 * Get available products for POS selection
 * Includes real-time stock levels and pricing information
 */
export const getAvailableProducts = async (filters?: {
  category?: string
  supplierId?: string
  searchQuery?: string
  stockStatus?: 'available' | 'low' | 'out' | 'all'
  activeOnly?: boolean
}): Promise<POSProductSelection[]> => {
  try {
    const query = supabase
      .from('products')
      .select(`
        id,
        name,
        name_kana,
        sku,
        barcode,
        category,
        retail_price,
        is_active,
        supplier_id,
        suppliers (
          name
        ),
        inventory (
          current_stock,
          minimum_stock
        )
      `)
      .order('name', { ascending: true })
    // Apply filters
    if (filters?.category) {
      query = query.eq('category', filters.category)
    }

    if (filters?.supplierId) {
      query = query.eq('supplier_id', filters.supplierId)
    }

    if (filters?.activeOnly !== false) {
      query = query.eq('is_active', true)
    }

    if (filters?.searchQuery) {
      query = query.or(`name.ilike.%${filters.searchQuery}%,name_kana.ilike.%${filters.searchQuery}%,sku.ilike.%${filters.searchQuery}%`)
    }

    const { data: _products, error: _error} = await query

    if (error) {
      logger.error('[POS Integration] Products query error:', error)
      throw new Error(POS_ERROR_MESSAGES.PRODUCT_NOT_FOUND)
    }

    // Transform and enrich data for POS use
    const posProducts: POSProductSelection[] = (products || []).map(product => {
      // Calculate tax (10% consumption tax in Japan)
      const taxRate = 0.10
      const priceWithTax = Math.round(product.retail_price * (1 + taxRate))

      // Get inventory information
      const inventory = product.inventory?.[0] || { current_stock: 0, minimum_stock: 0 }
      const currentStock = inventory.current_stock || 0
      const minimumStock = inventory.minimum_stock || 0

      const isLowStock = currentStock <= minimumStock && currentStock > 0
      const isOutOfStock = currentStock === 0

      return {
        productId: product.id,
        productName: product.name,
        productNameKana: product.name_kana || undefined,
        sku: product.sku,
        barcode: product.barcode || undefined,
        category: product.category,
        retailPrice: product.retail_price,
        priceWithTax,
        currentStock,
        minimumStock,
        isLowStock,
        isOutOfStock,
        supplierId: product.supplier_id || undefined,
        supplierName: product.suppliers?.name || undefined
      }
    })

    // Apply stock status filter
    if (filters?.stockStatus && filters.stockStatus !== 'all') {
      return posProducts.filter(product => {
        switch (filters.stockStatus) {
          case 'available':
            return product.currentStock > product.minimumStock
          case 'low':
            return product.isLowStock
          case 'out':
            return product.isOutOfStock
          default:
            return true
        }
      })
    }

    return posProducts

  } catch (error) {
    logger.error('[POS Integration] Error getting available products:', error)
    if (error instanceof Error) {
      throw error
    }
    throw new Error('商品一覧の取得に失敗しました')
  }
}

// ============================================================================
// TRANSACTION VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validate transaction items before processing
 * Checks stock levels, service availability, and staff assignments
 */
export const validateTransactionItems = async (items: Array<{
  itemId: string
  itemType: 'service' | 'product'
  quantity: number
  staffId?: string
}>): Promise<TransactionItemValidation[]> => {
  try {
    const validations: TransactionItemValidation[] = []

    for (const item of items) {
      const validation: TransactionItemValidation = {
        itemId: item.itemId,
        itemType: item.itemType,
        isValid: true
      }

      if (item.itemType === 'service') {
        // Validate service availability and staff assignment
        const { data: _service, error: _error} = await supabase
          .from('services')
          .select(`
            id,
            name,
            is_active,
            service_staff_assignments (
              staff_id,
              users (
                is_active
              )
            )
          `)
          .eq('id', item.itemId)
          .single()

        if (error || !service) {
          validation.isValid = false
          validation.validationMessage = POS_ERROR_MESSAGES.SERVICE_NOT_FOUND
        } else if (!service.is_active) {
          validation.isValid = false
          validation.validationMessage = POS_ERROR_MESSAGES.SERVICE_INACTIVE
        } else if (item.staffId) {
          // Check if staff can perform this service
          const canPerform = service.service_staff_assignments?.some(
            assignment => assignment.staff_id === item.staffId && assignment.users?.is_active
          )
          if (!canPerform) {
            validation.isValid = false
            validation.validationMessage = POS_ERROR_MESSAGES.STAFF_NOT_AVAILABLE
          }
        }

        validation.availability = {
          isAvailable: validation.isValid,
          reason: validation.validationMessage
        }

      } else if (item.itemType === 'product') {
        // Validate product stock availability
        const { data: _inventory, error: _error} = await supabase
          .from('inventory')
          .select(`
            current_stock,
            minimum_stock,
            products (
              name,
              is_active
            )
          `)
          .eq('product_id', item.itemId)
          .single()

        if (error || !inventory) {
          validation.isValid = false
          validation.validationMessage = POS_ERROR_MESSAGES.PRODUCT_NOT_FOUND
        } else if (!inventory.products?.is_active) {
          validation.isValid = false
          validation.validationMessage = POS_ERROR_MESSAGES.PRODUCT_INACTIVE
        } else {
          const currentStock = inventory.current_stock || 0
          validation.stockLevel = currentStock

          if (currentStock === 0) {
            validation.isValid = false
            validation.validationMessage = POS_ERROR_MESSAGES.OUT_OF_STOCK
          } else if (currentStock < item.quantity) {
            validation.isValid = false
            validation.validationMessage = POS_ERROR_MESSAGES.INSUFFICIENT_STOCK
          }
        }

        validation.availability = {
          isAvailable: validation.isValid,
          reason: validation.validationMessage
        }
      }

      validations.push(validation)
    }

    return validations

  } catch (error) {
    logger.error('[POS Integration] Error validating transaction items:', error)
    throw new Error(POS_ERROR_MESSAGES.VALIDATION_FAILED)
  }
}

/**
 * Calculate transaction preview with totals, tax, and commission
 */
export const calculateTransactionPreview = async (items: Array<{
  itemId: string
  itemType: 'service' | 'product'
  quantity: number
  staffId?: string
}>): Promise<POSTransactionPreview> => {
  try {
    // First validate all items
    const stockValidation = await validateTransactionItems(items)
    const canProceed = stockValidation.every(v => v.isValid)
    const warnings: string[] = []

    const subtotal = 0
    const totalCommission = 0
    const estimatedDuration = 0

    // Calculate pricing and commission for each item
    for (const item of items) {
      if (item.itemType === 'service') {
        // Get service price and commission info
        const { data: service } = await supabase
          .from('services')
          .select(`
            price,
            duration_minutes,
            service_staff_assignments (
              staff_id,
              commission_rate
            )
          `)
          .eq('id', item.itemId)
          .single()

        if (service) {
          const itemPrice = service.price * item.quantity
          subtotal += itemPrice
          estimatedDuration += service.duration_minutes * item.quantity

          // Calculate commission if staff assigned
          if (item.staffId) {
            const assignment = service.service_staff_assignments?.find(
              a => a.staff_id === item.staffId
            )
            if (assignment) {
              totalCommission += Math.round(itemPrice * (assignment.commission_rate / 100))
            }
          }
        }

      } else if (item.itemType === 'product') {
        // Get product price
        const { data: product } = await supabase
          .from('products')
          .select('retail_price')
          .eq('id', item.itemId)
          .single()

        if (product) {
          const itemPrice = product.retail_price * item.quantity
          subtotal += itemPrice

          // Check stock warnings
          const validation = stockValidation.find(v => v.itemId === item.itemId)
          if (validation?.stockLevel && validation.stockLevel <= item.quantity + 5) {
            warnings.push(`${product.name || '商品'}の在庫が少なくなっています`)
          }
        }
      }
    }

    // Calculate tax (10% consumption tax)
    const taxAmount = Math.round(subtotal * 0.10)
    const totalAmount = subtotal + taxAmount

    return {
      subtotal,
      taxAmount,
      totalAmount,
      totalCommission,
      estimatedDuration,
      stockValidation,
      warnings,
      canProceed
    }

  } catch (error) {
    logger.error('[POS Integration] Error calculating transaction preview:', error)
    throw new Error(POS_ERROR_MESSAGES.PRICE_CALCULATION_ERROR)
  }
}

// ============================================================================
// INVENTORY DEDUCTION FUNCTIONS
// ============================================================================

/**
 * Process automatic inventory deduction after successful transaction
 * Records inventory movements and updates stock levels
 */
export const processInventoryDeduction = async (
  transactionId: string,
  items: Array<{
    itemId: string
    itemType: 'service' | 'product'
    quantity: number
  }>,
  userId: string
): Promise<void> => {
  try {
    const productItems = items.filter(item => item.itemType === 'product')
    if (productItems.length === 0) {
      return // No products to deduct
    }

    // Process each product deduction
    for (const item of productItems) {
      // Get current stock level
      const { data: _inventory, error: _stockError} = await supabase
        .from('inventory')
        .select('current_stock')
        .eq('product_id', item.itemId)
        .single()

      if (stockError || !inventory) {
        logger.error(`[POS Integration] Stock not found for product ${item.itemId}:`, stockError)
        continue
      }

      const newStock = Math.max(0, inventory.current_stock - item.quantity)

      // Update inventory level
      const { error: updateError } = await supabase
        .from('inventory')
        .update({
          current_stock: newStock,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', item.itemId)
      if (updateError) {
        logger.error(`[POS Integration] Failed to update stock for product ${item.itemId}:`, updateError)
        throw new Error(POS_ERROR_MESSAGES.INVENTORY_DEDUCTION_FAILED)
      }

      // Record inventory movement
      const { error: movementError } = await supabase
        .from('inventory_movements')
        .insert({
          product_id: item.itemId,
          movement_type: 'sale',
          quantity: -item.quantity, // Negative for deduction
          reference_type: 'transaction',
          reference_id: transactionId,
          notes: 'POS取引による自動減算',
          created_by: userId
        })

      if (movementError) {
        logger.error(`[POS Integration] Failed to record movement for product ${item.itemId}:`, movementError)
        // Don't throw error here - inventory was updated successfully
      }
    }

  } catch (error) {
    logger.error('[POS Integration] Error processing inventory deduction:', error)
    throw new Error(POS_ERROR_MESSAGES.INVENTORY_DEDUCTION_FAILED)
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format price in Japanese yen with tax indication
 */
export const formatPOSPrice = (price: number, includeTax: boolean = true): string => {
  const formatted = `¥${price.toLocaleString('ja-JP')}`
  return includeTax ? `${formatted} (税込)` : formatted
}

/**
 * Format duration in Japanese
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes}分`
  }
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60
  return remainingMinutes > 0 ? `${hours}時間${remainingMinutes}分` : `${hours}時間`
}

/**
 * Get stock status display text in Japanese
 */
export const getStockStatusText = (currentStock: number, minimumStock: number): string => {
  if (currentStock === 0) return '在庫切れ'
  if (currentStock <= minimumStock) return '在庫少'
  return '在庫あり'
}

/**
 * Get stock status color for UI display
 */
export const getStockStatusColor = (currentStock: number, minimumStock: number): string => {
  if (currentStock === 0) return 'text-red-600'
  if (currentStock <= minimumStock) return 'text-yellow-600'
  return 'text-green-600'
}