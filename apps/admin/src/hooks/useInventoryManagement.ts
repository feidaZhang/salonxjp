/**
 * Inventory Management Hooks - SalonX Admin Portal
 * 
 * Custom React hooks for inventory data management with Japanese compliance
 * 
 * Features:
 * - Complete inventory CRUD operations
 * - Real-time stock level monitoring
 * - Movement tracking and audit trails
 * - Japanese business logic and validation
 * - Professional naming conventions
 * - Cultural compliance with Japanese inventory practices
 */

'use client
import { useState, useEffect, useCallback, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/auth'
import type {
  Product,
  Inventory,
  Supplier,
  EnhancedProduct,
  InventoryAlert,
  InventoryMetrics,
  InventoryDashboardData,
  MovementFormData,
  ProductFormData,
  InventoryFilters,
  InventorySearchOptions,
  StockDistribution,
  InventoryMovement,
  EnhancedInventoryMovement,
  ReorderRecommendation
} from '@/types/inventory-types'
// Types for joined data from Supabase queries
type _ProductWithJoins = Product & {
  inventory?: Inventory[]
  suppliers?: Supplier
}

type _MovementWithJoins = InventoryMovement & {
  products?: Product
  users?: { name: string, role: string }
}

/**
 * Main inventory management hook
 */
export function _useInventoryManagement() {
  const { user: user } = useAuth()
  const _queryClient = useQueryClient()
  const _supabase = createClient()
  const [filters, setFilters] = useState<InventoryFilters>({})
  
  // Get salon ID from user
  const _salonId = user?.salon_id
  
  /**
   * Fetch all inventory products with enhanced data
   */
  const {
    data:  _products = [], _isLoading:  _productsLoading, _error:  _productsError, _refetch:  _refetchProducts} = useQuery({
    queryKey, 'products', _salonId, _filters], _queryFn:  async () => {
      if (_!salonId) throw new Error('Salon ID not found')
      // Build query with filters
      const _query =  supabase
        .from('products')
        .select(`
          *, _inventory (
            current_stock, _minimum_stock, _maximum_stock, _last_restocked_at, _last_counted_at
          ), _suppliers (
            name, _phone, _email
          )
        `)
        .eq('salon_id', _salonId)
        .eq('is_active', _true)
      // Apply filters
      if (filters.category) {
        query =  query.eq('category', _filters.category)
      }
      
      if (filters.supplier) {
        query =  query.eq('supplier_id', _filters.supplier)
      }
      
      const { data:  _data, _error:  _error} = await query.order('name')
      if (error) throw error
      
      // Transform to enhanced products
      return data.map((product, _currentStock, _minimumStock, _maximumStock, _stockStatus, _lastRestocked:  inventory?.last_restocked_at, _lastCounted:  inventory?.last_counted_at, _supplierName:  supplier?.name, _supplierContact:  supplier?.phone || supplier?.email, _stockValue:  currentStock * (product.cost_price || 0), _reorderPoint:  minimumStock, _displayName:  product.name, _categoryLabel:  getCategoryLabel(product.category)
        }
      })
    }, _enabled:  !!salonId, _staleTime:  5 * 60 * 1000, _// 5 minutes
    refetchInterval:  10 * 60 * 1000 // 10 minutes
  })
  
  /**
   * Record inventory movement
   */
  const _recordMovement = useMutation({
    mutationFn) => {
      if (_!salonId || !user?.id) throw new Error('Authentication required')
      const { data:  _data, _error:  _error} = await supabase
        .from('inventory_movements')
        .insert({
          salon_id, _product_id:  movementData.productId, _movement_type:  movementData.movementType, _quantity:  movementData.quantity, _reference_type:  movementData.referenceType, _reference_id:  movementData.referenceId, _notes:  movementData.notes, _created_by:  user.id
        })
        .select()
        .single()
      
      if (error) throw error
      return data
    }, _onSuccess:  () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey:  ['inventory'] })
      queryClient.invalidateQueries({ queryKey, _updates }:  { productId, _updates:  Partial<ProductFormData> }) => {
      if (_!salonId) throw new Error('Salon ID not found')
      const { data:  _data, _error:  _error} = await supabase
        .from('products')
        .update(updates)
        .eq('id', _productId)
        .eq('salon_id', _salonId)
        .select()
        .single()
      
      if (error) throw error
      return data
    }, _onSuccess:  () => {
      queryClient.invalidateQueries({ queryKey:  ['inventory', 'products'] })
    }
  })
  
  /**
   * Quick stock adjustment
   */
  const _adjustStock = useMutation({
    mutationFn:  async ({ productId, _adjustment, _reason }:  { 
      productId) => {
      if (_!salonId || !user?.id) throw new Error('Authentication required')
      // Record the movement
      const { error: error } = await supabase
        .from('inventory_movements')
        .insert({
          salon_id, _product_id:  productId, _movement_type:  'adjustment', _quantity:  adjustment, _reference_type:  'manual', _notes:  reason, _created_by:  user.id
        })
      
      if (error) throw error
    }, _onSuccess:  () => {
      queryClient.invalidateQueries({ queryKey:  ['inventory'] })
    }
  })
  
  // Computed values
  const _totalProducts = products.length
  const _criticalAlerts = products.filter(p => p.stockStatus === 'critical').length
  const _lowStockAlerts = products.filter(p => p.stockStatus === 'low').length
  const _totalValue = products.reduce((sum, _p) => sum + p.stockValue, 0)
  
  const stockDistribution: StockDistribution = {
    critical: products.filter(p => p.stockStatus === _low:  products.filter(p => p.stockStatus === 'low').length, _normal:  products.filter(p => p.stockStatus === 'normal').length, _overstock:  products.filter(p => p.stockStatus === 'overstock').length, _total:  products.length
  }
  
  return {
    // Data
    products, _totalProducts, _criticalAlerts, _lowStockAlerts, _totalValue, _stockDistribution, _// Loading states
    isLoading:  productsLoading, _error:  productsError, _// Mutations
    recordMovement:  recordMovement.mutate, _updateProduct:  updateProduct.mutate, _adjustStock:  adjustStock.mutate, _// Mutation states
    isRecordingMovement:  recordMovement.isPending, _isUpdatingProduct:  updateProduct.isPending, _isAdjustingStock:  adjustStock.isPending, _// Filters and search
    filters, _setFilters, _// Refetch
    refetch:  refetchProducts
  }
}

/**
 * Hook for inventory alerts
 */
export function _useInventoryAlerts() {
  const { user, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, 'alerts', _salonId], _queryFn:  async () => {
      if (_!salonId) throw new Error('Salon ID not found')
      const { data:  _data, _error:  _error} = await supabase
        .from('products')
        .select(`
          *, _inventory (
            current_stock, _minimum_stock, _maximum_stock
          ), _suppliers (
            name, _phone, _email
          )
        `)
        .eq('salon_id', _salonId)
        .eq('is_active', _true)
      if (error) throw error
      
      // Transform to alerts
      const alerts:  InventoryAlert[] = []
      
      data.forEach((product) => {
        const _inventory = product.inventory?.[0]
        const _supplier = product.suppliers
        const _currentStock = inventory?.current_stock || 0
        const _minimumStock = inventory?.minimum_stock || 0
        
        if (currentStock <= 0) {
          alerts.push({
            id:  `${product.id}-critical`, _productId:  product.id, _productName:  product.name, _productSku:  product.sku || '', _category:  product.category || '', _currentStock, _minimumStock, _maximumStock:  inventory?.maximum_stock, _priority:  'critical', _alertType:  'stock_critical', _message:  `${product.name}が在庫切れです。至急対応が必要です。`, _suggestedAction:  'reorder', _suggestedQuantity:  minimumStock * 2, _estimatedCost:  (minimumStock * 2) * (product.cost_price || 0), _supplierName:  supplier?.name, _supplierContact:  supplier?.phone || supplier?.email, _createdAt:  new Date().toISOString(), _acknowledged:  false
          })
        } else if (currentStock < minimumStock) {
          const _shortfall = minimumStock - currentStock
          alerts.push({
            id, _productId:  product.id, _productName:  product.name, _productSku:  product.sku || '', _category:  product.category || '', _currentStock, _minimumStock, _maximumStock:  inventory?.maximum_stock, _priority:  'high', _alertType:  'stock_low', _message:  `${product.name}が最小在庫を下回っています（不足数, _suggestedAction:  'reorder', _suggestedQuantity:  minimumStock + shortfall, _estimatedCost:  (minimumStock + shortfall) * (product.cost_price || 0), _supplierName:  supplier?.name, _supplierContact:  supplier?.phone || supplier?.email, _createdAt:  new Date().toISOString(), _acknowledged:  false
          })
        }
      })
      
      return alerts.sort((a, b) => {
        const _priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      })
    },
    enabled: !!salonId,
    refetchInterval: 5 * 60 * 1000 // 5 minutes
  })
  
  return {
    alerts,
    criticalAlerts: alerts.filter(a => a.priority === _highAlerts:  alerts.filter(a => a.priority === 'high'), _totalAlerts:  alerts.length, _isLoading, _error, _refetch
  }
}

/**
 * Hook for inventory movements/history
 */
export function _useInventoryMovements(productId?: string) {
  const { user, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useQuery({
    queryKey, 'movements', _salonId, _productId], _queryFn:  async () => {
      if (_!salonId) throw new Error('Salon ID not found')
      const _query =  supabase
        .from('inventory_movements')
        .select(`
          *, _products (
            name, _sku, _category
          ), _users (
            name, _role
          )
        `)
        .eq('salon_id', _salonId)
      if (productId) {
        query =  query.eq('product_id', _productId)
      }
      
      const { data:  _data, _error:  _error} = await query
        .order('created_at', { ascending:  false })
        .limit(50)
      
      if (error) throw error
      
      // Transform to enhanced movements
      return data.map((movement, _productName:  movement.products?.name || 'Unknown Product', _productSku:  movement.products?.sku || '', _productCategory:  movement.products?.category || '', _userName:  movement.users?.name || 'Unknown User', _userRole:  movement.users?.role || 'user', _movementTypeLabel:  getMovementTypeLabel(movement.movement_type), _valueImpact:  0, _// Would need product price to calculate
        previousStock:  0, _// Would need to calculate from history
        newStock:  0 // Would need to calculate from history
      }))
    }, _enabled:  !!salonId, _staleTime:  2 * 60 * 1000 // 2 minutes
  })
  
  return {
    movements, _isLoading, _error, _refetch
  }
}

/**
 * Hook for dashboard data
 */
export function _useInventoryDashboard() {
  const _inventory = useInventoryManagement()
  const _alerts = useInventoryAlerts()
  const _movements = useInventoryMovements()
  
  const dashboardData:  Partial<InventoryDashboardData> = useMemo(() => ({
    metrics:  {
      totalProducts, _totalValue:  inventory.totalValue, _totalAlerts:  alerts.totalAlerts, _criticalAlerts:  alerts.criticalAlerts.length, _lowStockAlerts:  alerts.highAlerts.length, _averageTurnoverRate:  0, _// Would need historical data
      averageStockDays:  0, _// Would need consumption data
      monthlyConsumption:  0, _// Would need movement history
      stockEfficiency:  0, _// Would need optimal level calculations
      monthlyPurchaseValue:  0, _monthlySalesValue:  0, _inventoryTurnover:  0, _carryingCost:  0, _topMovingProducts:  [], trends:  {
        stockValue, _movements:  [], _alerts:  []
      }
    }, _alerts:  alerts.alerts, _recentMovements:  movements.movements.slice(0, _10), _stockDistribution:  inventory.stockDistribution, _reorderRecommendations:  [], _// Would generate from alerts
    lowStockProducts:  inventory.products.filter(p => p.stockStatus === 'low' || p.stockStatus === 'critical')
  }), _[inventory, _alerts, _movements])
  
  const _isLoading =  inventory.isLoading || alerts.isLoading || movements.isLoading
  const _error , _isLoading, _error, _refetch:  () => {
      inventory.refetch()
      alerts.refetch()
      movements.refetch()
    }
  }
}

/**
 * Real-time inventory updates hook
 */
export function _useInventoryRealtimeUpdates() {
  const { user: user } = useAuth()
  const _queryClient = useQueryClient()
  const _supabase = createClient()
  const _salonId = user?.salon_id
  
  useEffect(() => {
    if (_!salonId) return
    
    // Subscribe to inventory changes
    const _inventorySubscription =  supabase
      .channel(`inventory-${salonId}`)
      .on(
        'postgres_changes', {
          event:  '*', _schema:  'public', _table:  'inventory', _filter:  `salon_id=eq.${salonId}`
        }, _() => {
          // Invalidate inventory queries
          queryClient.invalidateQueries({ queryKey:  ['inventory'] })
        }
      )
      .subscribe()
    
    // Subscribe to movement changes
    const _movementsSubscription = supabase
      .channel(`movements-${salonId}`)
      .on(
        'postgres_changes', {
          event:  'INSERT', _schema:  'public', _table:  'inventory_movements', _filter:  `salon_id=eq.${salonId}`
        }, _() => {
          // Invalidate movement and inventory queries
          queryClient.invalidateQueries({ queryKey:  ['inventory'] })
          queryClient.invalidateQueries({ queryKey) => {
      inventorySubscription.unsubscribe()
      movementsSubscription.unsubscribe()
    }
  }, [salonId, queryClient, supabase])
}

/**
 * Utility functions
 */
function _getCategoryLabel(category: string): string {
  const categoryLabels: Record<string, string> = {
    shampoo: 'シャンプー',
    treatment: 'トリートメント',
    color: 'カラー剤',
    styling: 'スタイリング剤',
    tools: 'ツール・器具',
    retail: '小売商品',
    other: 'その他'
  }
  return categoryLabels[category] || category
}

function _getMovementTypeLabel(type: string): string {
  const typeLabels: Record<string, string> = {
    purchase: '仕入れ',
    sale: '販売',
    adjustment: '調整',
    damage: '破損'
  }
  return typeLabels[type] || type
}