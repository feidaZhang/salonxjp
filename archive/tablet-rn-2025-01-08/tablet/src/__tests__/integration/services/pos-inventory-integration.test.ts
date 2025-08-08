/**
 * POS ↔ Inventory Service Integration Tests
 * 
 * Comprehensive integration tests validating all POS and Inventory service interactions.
 * Tests stock deduction, restoration, concurrent updates, alerts, and error recovery
 * while maintaining data consistency and multi-tenant isolation through RLS.
 * 
 * Key Requirements:
 * - Stock deduction on product sales with negative stock support
 * - Stock restoration on transaction voids/returns
 * - Concurrent stock update handling with optimistic locking
 * - Low stock alert triggering and notifications
 * - Service items bypass (no inventory impact)
 * - Product bundle inventory tracking
 * - Inventory sync error recovery and retry logic
 * - Out of stock prevention for critical items
 * 
 * BSM Coverage: POS-001 to POS-006, INV-001 to INV-006, EDGE-001 to EDGE-006
 * Cultural Compliance: Japanese error messages, stock terminology
 */

import { jest, describe, test, expect, beforeEach, afterEach } from '@jest/globals'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import { InventoryService } from '../../../services/InventoryService'
import { LoggingService } from '../../../services/LoggingService'
import { JAPANESE_TERMS } from '../../../utils/culturalCompliance'

// Mock external dependencies
jest.mock('../../../services/supabase')
jest.mock('../../../services/LoggingService')

// Mock authentication
const mockAuthUser = {
  id: 'user-001',
  email: 'staff@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: '',
  salon_id: 'salon-001'
}

// Mock inventory data
const mockInventoryProducts = [
  {
    id: 'inv-001',
    product_id: 'product-001',
    current_stock: 10,
    minimum_stock: 5,
    maximum_stock: 50,
    updated_at: '2024-01-28T10:00:00Z',
    products: {
      id: 'product-001',
      name: 'シャンプー A',
      sku: 'SH-001',
      cost_price: 800,
      retail_price: 1200,
      category: 'ヘアケア',
      is_trackable: true,
      is_active: true
    }
  },
  {
    id: 'inv-002', 
    product_id: 'product-002',
    current_stock: 2,
    minimum_stock: 5,
    maximum_stock: 30,
    updated_at: '2024-01-28T10:00:00Z',
    products: {
      id: 'product-002',
      name: 'トリートメント B',
      sku: 'TR-002',
      cost_price: 1500,
      retail_price: 2500,
      category: 'ヘアケア',
      is_trackable: true,
      is_active: true
    }
  },
  {
    id: 'inv-003',
    product_id: 'product-003',
    current_stock: 0,
    minimum_stock: 3,
    maximum_stock: 20,
    updated_at: '2024-01-28T10:00:00Z',
    products: {
      id: 'product-003',
      name: 'ヘアマスク C',
      sku: 'HM-003',
      cost_price: 2000,
      retail_price: 3500,
      category: 'ヘアケア',
      is_trackable: true,
      is_active: true
    }
  }
]

// Mock transaction data
const createMockTransaction = (items: any[]) => ({
  id: 'txn-001',
  salon_id: 'salon-001',
  client_id: 'client-001',
  staff_id: 'staff-001',
  items,
  subtotal: items.reduce((sum, item) => sum + item.totalPrice, 0),
  taxAmount: Math.floor(items.reduce((sum, item) => sum + item.totalPrice, 0) * 0.1),
  discountAmount: 0,
  totalAmount: Math.floor(items.reduce((sum, item) => sum + item.totalPrice, 0) * 1.1),
  paymentMethod: 'cash' as const,
  paymentStatus: 'completed' as const,
  staffId: 'staff-001',
  syncStatus: 'synced' as const,
  createdAt: '2024-01-28T10:00:00Z',
  updatedAt: '2024-01-28T10:00:00Z'
})

// Mock notification system
const mockNotifications: any[] = []

describe('POS ↔ Inventory Service Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockNotifications.length = 0

    // Mock Supabase auth
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })

    // Mock user profile lookup
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { salon_id: 'salon-001' },
            error: null
          })
        }
      }
      return {}
    })

    // Mock inventory queries
    mockInventoryQueries()

    // Mock transaction queries  
    mockTransactionQueries()

    // Mock notification system
    mockNotificationSystem()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /**
   * TEST 1: Stock deduction on product sale
   * Validates inventory is properly reduced when products are sold via POS
   */
  test('1. should deduct stock correctly on product sale', async () => {
    // Mock inventory update
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'inventory') {
        return {
          select: mockInventorySelect(),
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({ error: null })
        }
      }
      if (table === 'inventory_movements') {
        return {
          insert: jest.fn().mockResolvedValue({ error: null })
        }
      }
      return mockDefaultTable()
    })

    // Create transaction with product items
    const productItems = [
      {
        type: 'product' as const,
        id: 'product-001',
        name: 'シャンプー A',
        quantity: 3,
        unitPrice: 1320, // ¥1,200 + 10% tax
        totalPrice: 3960,
        taxRate: 0.1
      },
      {
        type: 'product' as const,
        id: 'product-002',
        name: 'トリートメント B',
        quantity: 1,
        unitPrice: 2750, // ¥2,500 + 10% tax
        totalPrice: 2750,
        taxRate: 0.1
      }
    ]

    const transaction = createMockTransaction(productItems)

    // Process transaction
    const result = await TransactionService.createTransaction(transaction)
    expect(result.success).toBe(true)

    // Verify stock deductions
    expect(InventoryService.deductStock).toHaveBeenCalledWith(
      'product-001',
      3,
      'sale',
      'txn-001',
      expect.stringContaining('Transaction')
    )
    
    expect(InventoryService.deductStock).toHaveBeenCalledWith(
      'product-002', 
      1,
      'sale',
      'txn-001',
      expect.stringContaining('Transaction')
    )

    // Verify new stock levels
    const product1Stock = await InventoryService.getProductInventory('product-001')
    const product2Stock = await InventoryService.getProductInventory('product-002')
    
    expect(product1Stock?.currentStock).toBe(7) // 10 - 3
    expect(product2Stock?.currentStock).toBe(1) // 2 - 1
  })

  /**
   * TEST 2: Stock restoration on transaction void
   * Validates inventory is properly restored when transactions are voided
   */
  test('2. should restore stock on transaction void', async () => {
    // Create and void a transaction
    const productItems = [
      {
        type: 'product' as const,
        id: 'product-001',
        name: 'シャンプー A',
        quantity: 2,
        unitPrice: 1320,
        totalPrice: 2640,
        taxRate: 0.1
      }
    ]

    const transaction = createMockTransaction(productItems)
    
    // Mock transaction retrieval for void
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'transactions') {
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: {
              ...transaction,
              transaction_items: [{
                item_type: 'product',
                item_id: 'product-001',
                quantity: 2
              }]
            },
            error: null
          }),
          update: jest.fn().mockReturnThis()
        }
      }
      return mockDefaultTable()
    })

    // Process void
    const voidResult = await TransactionService.voidTransaction(
      'txn-001',
      '商品不良のため',
      'staff-001'
    )
    
    expect(voidResult.success).toBe(true)

    // Verify stock restoration
    expect(InventoryService.restoreStock).toHaveBeenCalledWith(
      'product-001',
      2,
      'return',
      'txn-001',
      'Voided transaction: 商品不良のため'
    )
  })

  /**
   * TEST 3: Concurrent stock updates handling
   * Validates optimistic locking prevents race conditions
   */
  test('3. should handle concurrent stock updates correctly', async () => {
    let updateCount = 0
    const originalStock = 5

    // Mock concurrent update scenario
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'inventory') {
        return {
          select: mockInventorySelect(),
          update: jest.fn().mockImplementation(() => {
            updateCount++
            if (updateCount === 1) {
              // First update succeeds
              return {
                eq: jest.fn().mockResolvedValue({ error: null })
              }
            } else {
              // Second update detects conflict
              return {
                eq: jest.fn().mockResolvedValue({
                  error: { message: 'Row was updated by another transaction' }
                })
              }
            }
          }),
          eq: jest.fn().mockReturnThis()
        }
      }
      return mockDefaultTable()
    })

    // Simulate two simultaneous transactions
    const transaction1Promise = TransactionService.createTransaction(
      createMockTransaction([{
        type: 'product' as const,
        id: 'product-001',
        name: 'シャンプー A', 
        quantity: 2,
        unitPrice: 1320,
        totalPrice: 2640,
        taxRate: 0.1
      }])
    )

    const transaction2Promise = TransactionService.createTransaction(
      createMockTransaction([{
        type: 'product' as const,
        id: 'product-001',
        name: 'シャンプー A',
        quantity: 3,
        unitPrice: 1320,
        totalPrice: 3960,
        taxRate: 0.1
      }])
    )

    const [result1, result2] = await Promise.all([transaction1Promise, transaction2Promise])

    // One should succeed, one should handle the conflict gracefully
    expect(result1.success || result2.success).toBe(true)
    expect(!result1.success || !result2.success).toBe(true)

    // Verify conflict handling logged
    expect(LoggingService.logError).toHaveBeenCalledWith(
      expect.stringContaining('concurrent update'),
      expect.any(Object)
    )
  })

  /**
   * TEST 4: Low stock alert triggering
   * Validates alerts are created when stock falls below minimum levels
   */
  test('4. should trigger low stock alerts correctly', async () => {
    // Mock product at minimum stock threshold
    const lowStockProduct = {
      ...mockInventoryProducts[1], // トリートメント B with stock 2, min 5
      current_stock: 6
    }

    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'inventory') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: lowStockProduct,
                error: null
              })
            })
          }),
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({ error: null })
        }
      }
      return mockDefaultTable()
    })

    // Deduct stock that will trigger low stock alert
    const result = await InventoryService.deductStock(
      'product-002',
      4, // 6 - 4 = 2, which is below minimum of 5
      'sale',
      'txn-001'
    )

    expect(result.success).toBe(true)
    expect(result.newStock).toBe(2)

    // Verify alert was created
    expect(supabase.from).toHaveBeenCalledWith('notifications')
    expect(mockNotifications).toHaveLength(1)
    expect(mockNotifications[0]).toEqual(
      expect.objectContaining({
        type: 'inventory',
        title: '在庫少量警告',
        message: expect.stringContaining('トリートメント B'),
        data: expect.objectContaining({
          productId: 'product-002',
          alertType: 'low_stock',
          currentStock: 2,
          minimumStock: 5
        })
      })
    )
  })

  /**
   * TEST 5: Out of stock prevention
   * Validates system handles zero and negative stock gracefully
   */
  test('5. should handle out of stock situations gracefully', async () => {
    // Mock out of stock product
    const outOfStockProduct = {
      ...mockInventoryProducts[2], // ヘアマスク C with stock 0
      current_stock: 0
    }

    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'inventory') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: outOfStockProduct,
                error: null
              })
            })
          }),
          update: jest.fn().mockReturnThis(),
          eq: jest.fn().mockResolvedValue({ error: null })
        }
      }
      return mockDefaultTable()
    })

    // Attempt to deduct from out of stock item (allows negative stock)
    const result = await InventoryService.deductStock(
      'product-003',
      2,
      'sale',
      'txn-001'
    )

    expect(result.success).toBe(true)
    expect(result.newStock).toBe(-2) // Negative stock allowed

    // Verify negative stock alert created
    expect(mockNotifications).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'inventory',
          title: '在庫不足警告',
          message: expect.stringContaining('マイナス'),
          data: expect.objectContaining({
            alertType: 'negative_stock',
            currentStock: -2
          })
        })
      ])
    )
  })

  /**
   * TEST 6: Service items (no inventory impact)
   * Validates service items bypass inventory system entirely
   */
  test('6. should bypass inventory for service items', async () => {
    const serviceItems = [
      {
        type: 'service' as const,
        id: 'service-001',
        name: 'カット',
        quantity: 1,
        unitPrice: 4400, // ¥4,000 + 10% tax
        totalPrice: 4400,
        taxRate: 0.1,
        staffId: 'staff-001'
      },
      {
        type: 'service' as const, 
        id: 'service-002',
        name: 'シャンプー',
        quantity: 1,
        unitPrice: 1100,
        totalPrice: 1100,
        taxRate: 0.1,
        staffId: 'staff-001'
      }
    ]

    const transaction = createMockTransaction(serviceItems)

    const result = await TransactionService.createTransaction(transaction)
    expect(result.success).toBe(true)

    // Verify no inventory operations occurred
    expect(InventoryService.deductStock).not.toHaveBeenCalled()
    expect(InventoryService.getProductInventory).not.toHaveBeenCalled()

    // Verify transaction was processed normally
    expect(result.transaction?.id).toBe('txn-001')
    expect(result.transaction?.items).toHaveLength(2)
  })

  /**
   * TEST 7: Product bundle inventory tracking
   * Validates bundle products track individual component inventory
   */
  test('7. should track inventory for product bundles correctly', async () => {
    // Mock bundle with multiple products
    const bundleItems = [
      {
        type: 'product' as const,
        id: 'product-001',
        name: 'シャンプー A (バンドル)',
        quantity: 2,
        unitPrice: 1320,
        totalPrice: 2640,
        taxRate: 0.1,
        metadata: {
          isBundle: true,
          bundleComponents: [
            { productId: 'product-001', quantity: 2 },
            { productId: 'product-002', quantity: 1 }
          ]
        }
      }
    ]

    const transaction = createMockTransaction(bundleItems)

    // Mock bundle component deduction
    jest.spyOn(InventoryService, 'deductStock')
      .mockResolvedValueOnce({ success: true, newStock: 8 })
      .mockResolvedValueOnce({ success: true, newStock: 1 })

    const result = await TransactionService.createTransaction(transaction)
    expect(result.success).toBe(true)

    // Verify each bundle component was deducted
    expect(InventoryService.deductStock).toHaveBeenCalledWith(
      'product-001',
      2,
      'sale',
      'txn-001',
      expect.stringContaining('Transaction')
    )
    
    expect(InventoryService.deductStock).toHaveBeenCalledWith(
      'product-002',
      1,
      'sale', 
      'txn-001',
      expect.stringContaining('Transaction')
    )
  })

  /**
   * TEST 8: Inventory sync error recovery
   * Validates system gracefully handles and retries failed inventory updates
   */
  test('8. should recover from inventory sync errors', async () => {
    let attemptCount = 0

    // Mock intermittent failure
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'inventory') {
        return {
          select: mockInventorySelect(),
          update: jest.fn().mockImplementation(() => {
            attemptCount++
            return {
              eq: jest.fn().mockImplementation(() => {
                if (attemptCount <= 2) {
                  // First 2 attempts fail
                  return Promise.resolve({
                    error: { message: 'Database connection timeout' }
                  })
                } else {
                  // Third attempt succeeds
                  return Promise.resolve({ error: null })
                }
              })
            }
          })
        }
      }
      return mockDefaultTable()
    })

    const transaction = createMockTransaction([{
      type: 'product' as const,
      id: 'product-001',
      name: 'シャンプー A',
      quantity: 1,
      unitPrice: 1320,
      totalPrice: 1320,
      taxRate: 0.1
    }])

    const result = await TransactionService.createTransaction(transaction)
    
    // Should eventually succeed after retries
    expect(result.success).toBe(true)
    expect(attemptCount).toBeGreaterThan(1)

    // Verify error recovery was logged
    expect(LoggingService.logError).toHaveBeenCalledWith(
      expect.stringContaining('inventory sync error'),
      expect.any(Object)
    )
  })

  /**
   * EDGE CASE TEST 9: Mass concurrent stock updates
   * Validates system handles high-volume concurrent operations
   */
  test('9. [EDGE] should handle mass concurrent stock updates', async () => {
    const concurrentTransactions = Array.from({ length: 10 }, (_, i) => 
      createMockTransaction([{
        type: 'product' as const,
        id: 'product-001',
        name: 'シャンプー A',
        quantity: 1,
        unitPrice: 1320,
        totalPrice: 1320,
        taxRate: 0.1
      }])
    )

    // Mock successful operations with slight delays
    jest.spyOn(InventoryService, 'deductStock')
      .mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, Math.random() * 100))
        return { success: true, newStock: 9 }
      })

    const results = await Promise.allSettled(
      concurrentTransactions.map(txn => TransactionService.createTransaction(txn))
    )

    const successCount = results.filter(r => 
      r.status === 'fulfilled' && r.value.success
    ).length

    // Should handle most concurrent operations successfully
    expect(successCount).toBeGreaterThan(7) // Allow for some conflicts
    expect(InventoryService.deductStock).toHaveBeenCalledTimes(10)
  })

  /**
   * EDGE CASE TEST 10: Large inventory movements
   * Validates system handles large quantity transactions
   */
  test('10. [EDGE] should handle large inventory movements correctly', async () => {
    const largeQuantityTransaction = createMockTransaction([{
      type: 'product' as const,
      id: 'product-001',
      name: 'シャンプー A',
      quantity: 1000, // Large quantity
      unitPrice: 1320,
      totalPrice: 1320000,
      taxRate: 0.1
    }])

    const result = await TransactionService.createTransaction(largeQuantityTransaction)
    expect(result.success).toBe(true)

    // Verify large deduction was processed
    expect(InventoryService.deductStock).toHaveBeenCalledWith(
      'product-001',
      1000,
      'sale',
      'txn-001',
      expect.stringContaining('Transaction')
    )

    // Verify negative stock alert for large movement
    expect(mockNotifications).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'inventory',
          data: expect.objectContaining({
            alertType: 'negative_stock',
            currentStock: -990 // 10 - 1000
          })
        })
      ])
    )
  })
})

// Helper function to mock inventory select queries
function mockInventorySelect() {
  return jest.fn().mockReturnValue({
    eq: jest.fn().mockReturnValue({
      single: jest.fn().mockImplementation((productId?: string) => {
        const product = mockInventoryProducts.find(p => p.product_id === productId)
        return Promise.resolve({
          data: product || mockInventoryProducts[0],
          error: null
        })
      })
    })
  })
}

// Helper function to mock transaction queries
function mockTransactionQueries() {
  ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'transactions') {
      return {
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { id: 'txn-001', receipt_number: 'R-001' },
              error: null
            })
          })
        })
      }
    }
    if (table === 'transaction_items') {
      return {
        insert: jest.fn().mockResolvedValue({ error: null })
      }
    }
    return mockDefaultTable()
  })
}

// Helper function to mock notification system
function mockNotificationSystem() {
  ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'notifications') {
      return {
        insert: jest.fn().mockImplementation((data: any) => {
          mockNotifications.push(data)
          return Promise.resolve({ error: null })
        })
      }
    }
    return mockDefaultTable()
  })
}

// Helper function for default table mock
function mockDefaultTable() {
  return {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    mockResolvedValue: jest.fn().mockResolvedValue({ data: [], error: null })
  }
}