/**
 * Inventory Service - Stock Management with Negative Support
 * 
 * Professional inventory management with negative stock allowance
 * Includes reconciliation flags and audit trails
 * Maintains salon_id isolation through RLS
 */

import { supabase } from './supabase'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'
import { inventoryLog } from '../utils/loggingMigration'

/**
 * Product inventory information
 */
export interface ProductInventory {
  id: string
  productId: string
  productName: string
  productSku?: string | undefined
  currentStock: number
  minimumStock: number
  maximumStock?: number | undefined
  isTrackable: boolean
  lastRestockedAt?: string | undefined
  lastCountedAt?: string | undefined
  needsReconciliation: boolean
  reconciliationNotes?: string | undefined
  costPrice: number
  retailPrice: number
  category?: string | undefined
}

/**
 * Inventory movement record for audit trail
 */
export interface InventoryMovement {
  id: string
  productId: string
  productName: string
  movementType: 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage'
  quantity: number // Positive for in, negative for out
  previousStock: number
  newStock: number
  referenceType?: 'transaction' | 'manual' | 'appointment' | undefined
  referenceId?: string | undefined
  notes?: string | undefined
  createdAt: string
  createdBy: string
  staffName?: string | undefined
}

/**
 * Stock alert information
 */
export interface StockAlert {
  productId: string
  productName: string
  currentStock: number
  minimumStock: number
  alertType: 'low_stock' | 'out_of_stock' | 'negative_stock' | 'overstock'
  urgency: 'low' | 'medium' | 'high' | 'critical'
  daysUntilOutOfStock?: number | undefined
  recommendedOrderQuantity?: number | undefined
}

/**
 * Reconciliation record for stock adjustments
 */
export interface StockReconciliation {
  id: string
  productId: string
  expectedStock: number
  actualStock: number
  variance: number
  reason: string
  notes?: string
  staffId: string
  createdAt: string
  approved: boolean
  approvedBy?: string | undefined
  approvedAt?: string | undefined
}

class InventoryServiceImpl {
  /**
   * Get product inventory with current stock levels
   */
  async getProductInventory(productId: string): Promise<ProductInventory | null> {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select(`
          *,
          products (
            id,
            name,
            sku,
            cost_price,
            retail_price,
            category,
            is_trackable
          )
        `)
        .eq('product_id', productId)
        .single()

      if (error || !data) {
        return null
      }

      interface ProductData {
        id: string
        name: string
        sku?: string
        cost_price: number
        retail_price: number
        category?: string | undefined
        is_trackable: boolean
      }
      
      const product = data.products as ProductData

      return {
        id: data.id,
        productId: data.product_id,
        productName: product.name,
        productSku: product.sku ?? undefined,
        currentStock: data.current_stock,
        minimumStock: data.minimum_stock,
        maximumStock: data.maximum_stock ?? undefined,
        isTrackable: product.is_trackable,
        lastRestockedAt: data.last_restocked_at ?? undefined,
        lastCountedAt: data.last_counted_at ?? undefined,
        needsReconciliation: data.current_stock < 0,
        reconciliationNotes: data.current_stock < 0 ? 'Negative stock requires reconciliation' : undefined,
        costPrice: product.cost_price,
        retailPrice: product.retail_price,
        category: product.category ?? undefined
      }
    } catch (error) {
      await inventoryLog.error('商品在庫取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        operationType: 'get_product_inventory'
      })
      return null
    }
  }

  /**
   * Get all inventory items with filtering options
   */
  async getAllInventory(filters?: {
    category?: string | undefined
    lowStock?: boolean
    negativeStock?: boolean
    trackableOnly?: boolean
  }): Promise<ProductInventory[]> {
    try {
      let query = supabase
        .from('inventory')
        .select(`
          *,
          products (
            id,
            name,
            sku,
            cost_price,
            retail_price,
            category,
            is_trackable,
            is_active
          )
        `)
        .eq('products.is_active', true)

      // Apply filters
      if (filters?.category) {
        query = query.eq('products.category', filters.category)
      }
      
      if (filters?.lowStock) {
        query = query.filter('current_stock', 'lte', 'minimum_stock')
      }
      
      if (filters?.negativeStock) {
        query = query.lt('current_stock', 0)
      }
      
      if (filters?.trackableOnly) {
        query = query.eq('products.is_trackable', true)
      }

      const { data, error } = await query.order('products.name')

      if (error) {
        throw new Error(error.message)
      }

      return (data || []).map(item => {
        interface ProductData {
          id: string
          name: string
          sku?: string
          cost_price: number
          retail_price: number
          category?: string | undefined
          is_trackable: boolean
          is_active: boolean
        }
        
        const product = item.products as ProductData
        return {
          id: item.id,
          productId: item.product_id,
          productName: product.name,
          productSku: product.sku,
          currentStock: item.current_stock,
          minimumStock: item.minimum_stock,
          maximumStock: item.maximum_stock,
          isTrackable: product.is_trackable,
          lastRestockedAt: item.last_restocked_at,
          lastCountedAt: item.last_counted_at,
          needsReconciliation: item.current_stock < 0,
          reconciliationNotes: item.current_stock < 0 ? 'Negative stock requires reconciliation' : undefined,
          costPrice: product.cost_price,
          retailPrice: product.retail_price,
          category: product.category
        }
      })
    } catch (error) {
      await inventoryLog.error('全在庫取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'get_all_inventory'
      })
      return []
    }
  }

  /**
   * Deduct stock for sales with negative stock support
   */
  async deductStock(
    productId: string, 
    quantity: number, 
    movementType: 'sale' | 'adjustment' | 'damage' = 'sale',
    referenceId?: string,
    notes?: string
  ): Promise<{ success: boolean; newStock: number; error?: string | undefined }> {
    try {
      // Get current inventory
      const inventory = await this.getProductInventory(productId)
      if (!inventory) {
        return { success: false, newStock: 0, error: 'Product inventory not found' }
      }

      if (!inventory.isTrackable) {
        return { success: true, newStock: inventory.currentStock, error: undefined }
      }

      const previousStock = inventory.currentStock
      const newStock = previousStock - quantity

      // Update inventory (allow negative stock)
      const { error: updateError } = await supabase
        .from('inventory')
        .update({
          current_stock: newStock,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)

      if (updateError) {
        throw new Error(updateError.message)
      }

      // Create inventory movement record
      await this.createInventoryMovement({
        productId,
        productName: inventory.productName,
        movementType,
        quantity: -quantity, // Negative for outgoing
        previousStock,
        newStock,
        referenceType: referenceId ? 'transaction' : 'manual',
        referenceId,
        notes: notes || `${movementType} deduction`
      })

      // Create alert if stock is negative
      if (newStock < 0) {
        await this.createStockAlert(productId, inventory.productName, newStock, inventory.minimumStock)
      }

      return { success: true, newStock, error: undefined }
    } catch (error) {
      await inventoryLog.error('在庫減算に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        quantity,
        operationType: 'deduct_stock'
      })
      return { 
        success: false, 
        newStock: 0, 
        error: error instanceof Error ? error.message : JAPANESE_TERMS.genericError 
      }
    }
  }

  /**
   * Restore stock for returns/voids
   */
  async restoreStock(
    productId: string,
    quantity: number,
    movementType: 'return' | 'adjustment' = 'return',
    referenceId?: string,
    notes?: string
  ): Promise<{ success: boolean; newStock: number; error?: string | undefined }> {
    try {
      const inventory = await this.getProductInventory(productId)
      if (!inventory) {
        return { success: false, newStock: 0, error: 'Product inventory not found' }
      }

      if (!inventory.isTrackable) {
        return { success: true, newStock: inventory.currentStock, error: undefined }
      }

      const previousStock = inventory.currentStock
      const newStock = previousStock + quantity

      // Update inventory
      const { error: updateError } = await supabase
        .from('inventory')
        .update({
          current_stock: newStock,
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)

      if (updateError) {
        throw new Error(updateError.message)
      }

      // Create inventory movement record
      await this.createInventoryMovement({
        productId,
        productName: inventory.productName,
        movementType,
        quantity: quantity, // Positive for incoming
        previousStock,
        newStock,
        referenceType: referenceId ? 'transaction' : 'manual',
        referenceId,
        notes: notes || `${movementType} restoration`
      })

      return { success: true, newStock, error: undefined }
    } catch (error) {
      await inventoryLog.error('在庫復元に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        quantity,
        operationType: 'restore_stock'
      })
      return { 
        success: false, 
        newStock: 0, 
        error: error instanceof Error ? error.message : JAPANESE_TERMS.genericError 
      }
    }
  }

  /**
   * Perform stock adjustment with reconciliation
   */
  async adjustStock(
    productId: string,
    newStock: number,
    reason: string,
    notes?: string
  ): Promise<{ success: boolean; previousStock: number; newStock: number; error?: string }> {
    try {
      const inventory = await this.getProductInventory(productId)
      if (!inventory) {
        return { success: false, previousStock: 0, newStock: 0, error: 'Product inventory not found' }
      }

      const previousStock = inventory.currentStock
      const adjustment = newStock - previousStock

      // Update inventory
      const { error: updateError } = await supabase
        .from('inventory')
        .update({
          current_stock: newStock,
          last_counted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('product_id', productId)

      if (updateError) {
        throw new Error(updateError.message)
      }

      // Create inventory movement record
      await this.createInventoryMovement({
        productId,
        productName: inventory.productName,
        movementType: 'adjustment',
        quantity: adjustment,
        previousStock,
        newStock,
        referenceType: 'manual',
        notes: `Stock adjustment: ${reason}${notes ? ' - ' + notes : ''}`
      })

      // Create reconciliation record if significant variance
      if (Math.abs(adjustment) > 0) {
        await this.createReconciliationRecord(productId, previousStock, newStock, reason, notes)
      }

      return { success: true, previousStock, newStock }
    } catch (error) {
      await inventoryLog.error('在庫調整に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        newStock,
        reason,
        operationType: 'adjust_stock'
      })
      return { 
        success: false, 
        previousStock: 0, 
        newStock: 0, 
        error: error instanceof Error ? error.message : JAPANESE_TERMS.genericError 
      }
    }
  }

  /**
   * Get stock alerts for low/negative/overstock items
   */
  async getStockAlerts(): Promise<StockAlert[]> {
    try {
      const inventory = await this.getAllInventory({ trackableOnly: true })
      const alerts: StockAlert[] = []

      inventory.forEach(item => {
        let alertType: StockAlert['alertType']
        let urgency: StockAlert['urgency']

        if (item.currentStock < 0) {
          alertType = 'negative_stock'
          urgency = 'critical'
        } else if (item.currentStock === 0) {
          alertType = 'out_of_stock'
          urgency = 'high'
        } else if (item.currentStock <= item.minimumStock) {
          alertType = 'low_stock'
          urgency = item.currentStock <= item.minimumStock * 0.5 ? 'high' : 'medium'
        } else if (item.maximumStock && item.currentStock > item.maximumStock) {
          alertType = 'overstock'
          urgency = 'low'
        } else {
          return // No alert needed
        }

        // Calculate recommended order quantity
        let recommendedOrderQuantity: number | undefined
        if (alertType === 'low_stock' || alertType === 'out_of_stock' || alertType === 'negative_stock') {
          recommendedOrderQuantity = Math.max(
            item.minimumStock * 2 - item.currentStock,
            Math.abs(item.currentStock) + item.minimumStock
          )
        }

        alerts.push({
          productId: item.productId,
          productName: item.productName,
          currentStock: item.currentStock,
          minimumStock: item.minimumStock,
          alertType,
          urgency,
          recommendedOrderQuantity
        })
      })

      // Sort by urgency (critical first)
      const urgencyOrder = { critical: 4, high: 3, medium: 2, low: 1 }
      return alerts.sort((a, b) => urgencyOrder[b.urgency] - urgencyOrder[a.urgency])
    } catch (error) {
      await inventoryLog.error('在庫アラート取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        operationType: 'get_stock_alerts'
      })
      return []
    }
  }

  /**
   * Get inventory movement history
   */
  async getInventoryMovements(
    productId?: string,
    limit = 50,
    offset = 0
  ): Promise<InventoryMovement[]> {
    try {
      let query = supabase
        .from('inventory_movements')
        .select(`
          *,
          products (name),
          users (name)
        `)

      if (productId) {
        query = query.eq('product_id', productId)
      }

      const { data, error } = await query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1)

      if (error) {
        throw new Error(error.message)
      }

      interface MovementData {
        id: string
        product_id: string
        movement_type: string
        quantity: number
        reference_type?: string
        reference_id?: string
        notes?: string
        created_at: string
        created_by: string
        products?: { name: string }
        users?: { name: string }
      }
      
      return (data || []).map((movement: MovementData) => ({
        id: movement.id,
        productId: movement.product_id,
        productName: movement.products?.name || 'Unknown Product',
        movementType: movement.movement_type as 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage',
        quantity: movement.quantity,
        previousStock: 0, // Would need to calculate from history
        newStock: 0, // Would need to calculate from history
        referenceType: movement.reference_type as 'transaction' | 'manual' | 'appointment' | undefined,
        referenceId: movement.reference_id,
        notes: movement.notes,
        createdAt: movement.created_at,
        createdBy: movement.created_by,
        staffName: movement.users?.name || 'System'
      }))
    } catch (error) {
      await inventoryLog.error('在庫移動履歴取得に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        operationType: 'get_inventory_movements'
      })
      return []
    }
  }

  /**
   * Create inventory movement record
   */
  private async createInventoryMovement(movement: Omit<InventoryMovement, 'id' | 'createdAt' | 'createdBy' | 'staffName'>): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      await supabase
        .from('inventory_movements')
        .insert({
          salon_id: await this.getCurrentSalonId(),
          product_id: movement.productId,
          movement_type: movement.movementType,
          quantity: movement.quantity,
          reference_type: movement.referenceType,
          reference_id: movement.referenceId,
          notes: movement.notes,
          created_by: user.id
        })
    } catch (error) {
      await inventoryLog.error('在庫移動記録作成に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        movement,
        operationType: 'create_inventory_movement'
      })
    }
  }

  /**
   * Create stock alert notification
   */
  private async createStockAlert(productId: string, productName: string, currentStock: number, minimumStock: number): Promise<void> {
    try {
      let title: string
      let message: string

      if (currentStock < 0) {
        title = '在庫不足警告'
        message = `${productName}の在庫がマイナス（${currentStock}）になりました。至急補充が必要です。`
      } else if (currentStock === 0) {
        title = '在庫切れ警告'
        message = `${productName}の在庫が切れました。`
      } else {
        title = '在庫少量警告'
        message = `${productName}の在庫が少なくなっています（現在：${currentStock}、最小：${minimumStock}）。`
      }

      await supabase
        .from('notifications')
        .insert({
          salon_id: await this.getCurrentSalonId(),
          type: 'inventory',
          title,
          message,
          data: {
            productId,
            productName,
            currentStock,
            minimumStock,
            alertType: currentStock < 0 ? 'negative_stock' : currentStock === 0 ? 'out_of_stock' : 'low_stock'
          }
        })
    } catch (error) {
      await inventoryLog.error('在庫アラート作成に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        productName,
        operationType: 'create_stock_alert'
      })
    }
  }

  /**
   * Create reconciliation record
   */
  private async createReconciliationRecord(
    productId: string,
    expectedStock: number,
    actualStock: number,
    reason: string,
    notes?: string
  ): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      // Note: This would require creating a reconciliation table
      // For now, we'll use the audit log system
      await supabase
        .from('audit_logs')
        .insert({
          salon_id: await this.getCurrentSalonId(),
          user_id: user.id,
          action: 'stock_reconciliation',
          resource: 'inventory',
          resource_id: productId,
          old_data: { expectedStock },
          new_data: { 
            actualStock, 
            variance: actualStock - expectedStock,
            reason,
            notes 
          }
        })
    } catch (error) {
      await inventoryLog.error('棚卸し調整記録作成に失敗しました', error instanceof Error ? error : new Error(String(error)), {
        productId,
        expectedStock,
        actualStock,
        operationType: 'create_reconciliation_record'
      })
    }
  }

  /**
   * Get current salon ID from authenticated user
   */
  private async getCurrentSalonId(): Promise<string> {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      throw new Error('User not authenticated')
    }

    const { data: userProfile, error } = await supabase
      .from('users')
      .select('salon_id')
      .eq('id', user.id)
      .single()

    if (error || !userProfile || !userProfile.salon_id) {
      throw new Error('User profile not found or salon_id missing')
    }

    return userProfile.salon_id
  }
}

export { InventoryServiceImpl }
export const InventoryService = new InventoryServiceImpl()
export default InventoryService