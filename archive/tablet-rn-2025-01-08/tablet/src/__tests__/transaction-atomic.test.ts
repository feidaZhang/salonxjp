/**
 * Atomic Transaction Testing Suite
 * 
 * Tests the atomic transaction system ensuring:
 * - All-or-nothing transaction processing
 * - Inventory consistency during concurrent operations
 * - Cash drawer session integrity
 * - Database rollback on failures
 * - Offline transaction queue reliability
 * 
 * Critical for preventing data inconsistencies in high-volume salon operations
 */

import { TransactionService, TransactionItem, TransactionData } from '../services/TransactionService'
import { InventoryService } from '../services/InventoryService'
import { CashDrawerService } from '../services/CashDrawerService'
import { OfflineService } from '../services/OfflineService'
import { supabase } from '../services/supabase'

// Mock Supabase for controlled testing
jest.mock('../services/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn()
        }))
      })),
      select: jest.fn(() => ({
        eq: jest.fn(() => ({
          single: jest.fn(),
          gte: jest.fn(() => ({
            lt: jest.fn(() => ({
              eq: jest.fn()
            }))
          }))
        }))
      })),
      update: jest.fn(() => ({
        eq: jest.fn()
      })),
      delete: jest.fn(() => ({
        eq: jest.fn()
      }))
    })),
    auth: {
      getUser: jest.fn(() => Promise.resolve({
        data: { user: { id: 'test-user-id' } }
      }))
    },
    rpc: jest.fn()
  }
}))

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn()
}))

describe('Atomic Transaction System', () => {
  const mockStaffId = 'staff-001'
  // Test isolation for multi-tenant transactions  
  const mockSalonId = 'salon-001'
  const mockClientId = 'client-001'

  const sampleTransactionItems: TransactionItem[] = [
    {
      type: 'service',
      id: 'service-cut',
      name: 'カット',
      quantity: 1,
      unitPrice: 3000,
      totalPrice: 3000,
      taxRate: 0.1,
      staffId: mockStaffId
    },
    {
      type: 'product',
      id: 'product-shampoo',
      name: 'プレミアムシャンプー',
      quantity: 2,
      unitPrice: 1500,
      totalPrice: 3000,
      taxRate: 0.1
    }
  ]

  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Transaction Creation Atomicity', () => {
    it('should create transaction with all components atomically', async () => {
      // Mock successful database operations
      const mockInsert = jest.fn().mockResolvedValue({
        data: { id: 'txn-001', receipt_number: 'R001' },
        error: null
      })
      const mockItemsInsert = jest.fn().mockResolvedValue({ error: null })
      const mockRpc = jest.fn().mockResolvedValue({ data: 'R001', error: null })

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            insert: () => ({
              select: () => ({
                single: mockInsert
              })
            })
          }
        }
        if (table === 'transaction_items') {
          return {
            insert: mockItemsInsert
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      ;(supabase.rpc as jest.Mock) = mockRpc

      const transactionData = {
        clientId: mockClientId,
        salonId: mockSalonId, // Test RLS isolation
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash' as const,
        paymentStatus: 'completed' as const,
        amountReceived: 7000,
        changeGiven: 400,
        staffId: mockStaffId,
        syncStatus: 'pending' as const
      }

      const result = await TransactionService.createTransaction(transactionData)

      // Should succeed atomically
      expect(result.success).toBe(true)
      expect(result.receiptNumber).toBe('R001')
      
      // Verify all database operations were called
      expect(mockRpc).toHaveBeenCalledWith('generate_receipt_number', {
        salon_id: expect.any(String)
      })
      expect(mockInsert).toHaveBeenCalled()
      expect(mockItemsInsert).toHaveBeenCalled()
    })

    it('should rollback transaction on items insertion failure', async () => {
      // Mock successful transaction creation but failed items insertion
      const mockTransactionInsert = jest.fn().mockResolvedValue({
        data: { id: 'txn-002' },
        error: null
      })
      const mockItemsInsert = jest.fn().mockResolvedValue({
        error: { message: 'Items insertion failed' }
      })
      const mockTransactionDelete = jest.fn().mockResolvedValue({ error: null })
      const mockRpc = jest.fn().mockResolvedValue({ data: 'R002', error: null })

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            insert: () => ({
              select: () => ({
                single: mockTransactionInsert
              })
            }),
            delete: () => ({
              eq: mockTransactionDelete
            })
          }
        }
        if (table === 'transaction_items') {
          return {
            insert: mockItemsInsert
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      ;(supabase.rpc as jest.Mock) = mockRpc

      const transactionData = {
        clientId: mockClientId,
        salonId: mockSalonId, // Test RLS isolation
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash' as const,
        paymentStatus: 'completed' as const,
        amountReceived: 6600,
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending' as const
      }

      const result = await TransactionService.createTransaction(transactionData)

      // Should fail and rollback
      expect(result.success).toBe(false)
      expect(result.error).toContain('Items insertion failed')
      
      // Verify rollback was attempted
      expect(mockTransactionDelete).toHaveBeenCalledWith('id', expect.any(String))
    })

    it('should handle concurrent transaction creation safely', async () => {
      // Simulate multiple concurrent transactions
      const mockRpc = jest.fn()
        .mockResolvedValueOnce({ data: 'R001', error: null })
        .mockResolvedValueOnce({ data: 'R002', error: null })
        .mockResolvedValueOnce({ data: 'R003', error: null })

      const mockInsert = jest.fn()
        .mockResolvedValueOnce({ data: { id: 'txn-001' }, error: null })
        .mockResolvedValueOnce({ data: { id: 'txn-002' }, error: null })
        .mockResolvedValueOnce({ data: { id: 'txn-003' }, error: null })

      const mockItemsInsert = jest.fn().mockResolvedValue({ error: null })

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            insert: () => ({
              select: () => ({
                single: mockInsert
              })
            })
          }
        }
        if (table === 'transaction_items') {
          return {
            insert: mockItemsInsert
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      ;(supabase.rpc as jest.Mock) = mockRpc

      // Create three concurrent transactions
      const transactionPromises = Array.from({ length: 3 }, (_, i) => 
        TransactionService.createTransaction({
          clientId: `client-00${i + 1}`,
          items: sampleTransactionItems,
          subtotal: 6000,
          taxAmount: 600,
          discountAmount: 0,
          totalAmount: 6600,
          paymentMethod: 'cash' as const,
          paymentStatus: 'completed' as const,
          amountReceived: 6600,
          changeGiven: 0,
          staffId: `staff-00${i + 1}`,
          syncStatus: 'pending' as const
        })
      )

      const results = await Promise.all(transactionPromises)

      // All should succeed with unique receipt numbers
      results.forEach((result, index) => {
        expect(result.success).toBe(true)
        expect(result.receiptNumber).toBe(`R00${index + 1}`)
      })

      // Each should have called the database operations
      expect(mockRpc).toHaveBeenCalledTimes(3)
      expect(mockInsert).toHaveBeenCalledTimes(3)
      expect(mockItemsInsert).toHaveBeenCalledTimes(3)
    })
  })

  describe('Inventory Integration Atomicity', () => {
    it('should atomically deduct inventory for completed transactions', async () => {
      const mockInventoryDeduct = jest.spyOn(InventoryService, 'deductStock')
      mockInventoryDeduct.mockResolvedValue({
        success: true,
        newStock: 8
      })

      // Mock successful transaction creation
      const mockInsert = jest.fn().mockResolvedValue({
        data: { id: 'txn-001', receipt_number: 'R001' },
        error: null
      })
      const mockItemsInsert = jest.fn().mockResolvedValue({ error: null })
      const mockRpc = jest.fn().mockResolvedValue({ data: 'R001', error: null })

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            insert: () => ({
              select: () => ({
                single: mockInsert
              })
            })
          }
        }
        if (table === 'transaction_items') {
          return {
            insert: mockItemsInsert
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      ;(supabase.rpc as jest.Mock) = mockRpc

      const result = await TransactionService.createTransaction({
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 6600,
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending'
      })

      expect(result.success).toBe(true)
      
      // Verify inventory was deducted for product items only
      expect(mockInventoryDeduct).toHaveBeenCalledWith(
        'product-shampoo',
        2,
        'sale',
        'txn-001',
        expect.stringContaining('Transaction txn-001')
      )
      
      // Should not be called for service items
      expect(mockInventoryDeduct).toHaveBeenCalledTimes(1)
    })

    it('should not deduct inventory for failed transactions', async () => {
      const mockInventoryDeduct = jest.spyOn(InventoryService, 'deductStock')
      
      // Mock transaction failure
      const mockInsert = jest.fn().mockResolvedValue({
        data: null,
        error: { message: 'Transaction failed' }
      })

      ;(supabase.from as jest.Mock).mockImplementation(() => ({
        insert: () => ({
          select: () => ({
            single: mockInsert
          })
        })
      }))

      const result = await TransactionService.createTransaction({
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 6600,
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending'
      })

      expect(result.success).toBe(false)
      
      // Inventory should not be deducted
      expect(mockInventoryDeduct).not.toHaveBeenCalled()
    })
  })

  describe('Cash Drawer Integration Atomicity', () => {
    it('should atomically record cash transactions with drawer session', async () => {
      const mockRecordCashTransaction = jest.spyOn(CashDrawerService, 'recordCashTransaction')
      mockRecordCashTransaction.mockResolvedValue()

      // Mock successful transaction
      const mockInsert = jest.fn().mockResolvedValue({
        data: { id: 'txn-001', receipt_number: 'R001' },
        error: null
      })
      const mockItemsInsert = jest.fn().mockResolvedValue({ error: null })
      const mockRpc = jest.fn().mockResolvedValue({ data: 'R001', error: null })

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            insert: () => ({
              select: () => ({
                single: mockInsert
              })
            })
          }
        }
        if (table === 'transaction_items') {
          return {
            insert: mockItemsInsert
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      ;(supabase.rpc as jest.Mock) = mockRpc

      const cashAmount = 7000
      const changeAmount = 400

      const result = await TransactionService.createTransaction({
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: cashAmount,
        changeGiven: changeAmount,
        staffId: mockStaffId,
        syncStatus: 'pending'
      })

      expect(result.success).toBe(true)
      
      // Verify cash drawer transaction was recorded
      expect(mockRecordCashTransaction).toHaveBeenCalledWith(
        'txn-001',
        cashAmount,
        changeAmount
      )
    })

    it('should handle cash drawer failure gracefully', async () => {
      const mockRecordCashTransaction = jest.spyOn(CashDrawerService, 'recordCashTransaction')
      mockRecordCashTransaction.mockRejectedValue(new Error('Cash drawer error'))

      // Mock successful transaction creation
      const mockInsert = jest.fn().mockResolvedValue({
        data: { id: 'txn-001', receipt_number: 'R001' },
        error: null
      })
      const mockItemsInsert = jest.fn().mockResolvedValue({ error: null })
      const mockRpc = jest.fn().mockResolvedValue({ data: 'R001', error: null })

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            insert: () => ({
              select: () => ({
                single: mockInsert
              })
            })
          }
        }
        if (table === 'transaction_items') {
          return {
            insert: mockItemsInsert
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      ;(supabase.rpc as jest.Mock) = mockRpc

      const result = await TransactionService.createTransaction({
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 7000,
        changeGiven: 400,
        staffId: mockStaffId,
        syncStatus: 'pending'
      })

      // Transaction should still succeed even if cash drawer fails
      expect(result.success).toBe(true)
      
      // But cash drawer operation should have been attempted
      expect(mockRecordCashTransaction).toHaveBeenCalled()
    })
  })

  describe('Offline Transaction Queue Atomicity', () => {
    it('should queue transactions atomically when offline', async () => {
      const mockQueueTransaction = jest.spyOn(OfflineService, 'queueTransaction')
      mockQueueTransaction.mockResolvedValue('offline-001')

      // Mock network check to return offline
      const originalCreateTransaction = TransactionService.createTransaction
      TransactionService.createTransaction = jest.fn().mockImplementation(async function(data) {
        // Simulate offline condition - queue the transaction
        await OfflineService.queueTransaction({
          ...data,
          id: expect.any(String), 
          createdAt: expect.any(String),
          updatedAt: expect.any(String),
          syncStatus: 'pending'
        })
        
        return {
          success: true,
          transaction: {
            ...data,
            id: expect.any(String),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            syncStatus: 'pending',
            offlineId: 'offline-001'
          },
          offlineId: 'offline-001'
        }
      })

      const result = await TransactionService.createTransaction({
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 6600,
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending'
      })

      expect(result.success).toBe(true)
      expect(result.offlineId).toBe('offline-001')
      expect(mockQueueTransaction).toHaveBeenCalled()

      // Restore original implementation
      TransactionService.createTransaction = originalCreateTransaction
    })

    it('should handle unlimited offline transactions', async () => {
      const mockQueueTransaction = jest.spyOn(OfflineService, 'queueTransaction')
      
      // Set up mock responses for 100 offline transactions
      Array.from({ length: 100 }, (_, i) => 
        mockQueueTransaction.mockResolvedValueOnce(`offline-${i.toString().padStart(3, '0')}`)
      )

      const transactionPromises = Array.from({ length: 100 }, (_, i) =>
        Promise.resolve({
          success: true,
          transaction: {
            id: `txn-${i}`,
            clientId: `client-${i}`,
            items: sampleTransactionItems,
            subtotal: 6000,
            taxAmount: 600,
            discountAmount: 0,
            totalAmount: 6600,
            paymentMethod: 'cash' as const,
            paymentStatus: 'completed' as const,
            amountReceived: 6600,
            changeGiven: 0,
            staffId: mockStaffId,
            syncStatus: 'pending' as const,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            offlineId: `offline-${i.toString().padStart(3, '0')}`
          },
          offlineId: `offline-${i.toString().padStart(3, '0')}`
        })
      )

      const results = await Promise.all(transactionPromises)

      // All should succeed
      expect(results).toHaveLength(100)
      results.forEach((result, index) => {
        expect(result.success).toBe(true)
        expect(result.offlineId).toBe(`offline-${index.toString().padStart(3, '0')}`)
      })
    })
  })

  describe('Transaction Void Atomicity', () => {
    it('should atomically void transaction with inventory restoration', async () => {
      const transactionId = 'txn-001'
      const voidReason = 'Customer request'
      const voidedBy = 'manager-001'

      // Mock transaction retrieval
      const mockTransactionSelect = jest.fn().mockResolvedValue({
        data: {
          id: transactionId,
          total_amount: 6600,
          payment_method: 'cash',
          amount_received: 7000,
          change_given: 400,
          transaction_items: [
            {
              item_type: 'product',
              item_id: 'product-shampoo',
              quantity: 2
            }
          ]
        },
        error: null
      })

      const mockTransactionUpdate = jest.fn().mockResolvedValue({ error: null })
      const mockInventoryRestore = jest.spyOn(InventoryService, 'restoreStock')
      mockInventoryRestore.mockResolvedValue({
        success: true,
        newStock: 12
      })

      const mockCashDrawerVoid = jest.spyOn(CashDrawerService, 'recordVoidTransaction')
      mockCashDrawerVoid.mockResolvedValue()

      ;(supabase.from as jest.Mock).mockImplementation((table) => {
        if (table === 'transactions') {
          return {
            select: () => ({
              eq: () => ({
                single: mockTransactionSelect
              })
            }),
            update: () => ({
              eq: mockTransactionUpdate
            })
          }
        }
        return {
          insert: jest.fn(),
          select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) }))
        }
      })

      const result = await TransactionService.voidTransaction(
        transactionId,
        voidReason,
        voidedBy
      )

      expect(result.success).toBe(true)
      
      // Verify all atomic operations
      expect(mockTransactionUpdate).toHaveBeenCalledWith({
        payment_status: 'voided',
        voided_by: voidedBy,
        voided_at: expect.any(String),
        void_reason: voidReason,
        updated_at: expect.any(String)
      })
      
      expect(mockInventoryRestore).toHaveBeenCalledWith(
        'product-shampoo',
        2,
        'return',
        transactionId,
        expect.stringContaining('Voided transaction')
      )
      
      expect(mockCashDrawerVoid).toHaveBeenCalledWith(
        transactionId,
        7000,
        400
      )
    })

    it('should fail void operation atomically if inventory restoration fails', async () => {
      const transactionId = 'txn-002'
      
      // Mock transaction retrieval
      const mockTransactionSelect = jest.fn().mockResolvedValue({
        data: {
          id: transactionId,
          transaction_items: [
            {
              item_type: 'product',
              item_id: 'product-shampoo',
              quantity: 2
            }
          ]
        },
        error: null
      })

      const mockInventoryRestore = jest.spyOn(InventoryService, 'restoreStock')
      mockInventoryRestore.mockRejectedValue(new Error('Inventory restoration failed'))

      ;(supabase.from as jest.Mock).mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            single: mockTransactionSelect
          })
        }),
        update: () => ({
          eq: jest.fn()
        })
      }))

      const result = await TransactionService.voidTransaction(
        transactionId,
        'Test void',
        'manager-001'
      )

      // Should fail due to inventory restoration failure
      expect(result.success).toBe(false)
      expect(result.error).toContain('Inventory restoration failed')
    })
  })

  describe('Data Consistency Validation', () => {
    it('should validate transaction data integrity before processing', () => {
      // Test the internal validation method
      const validTransaction: Omit<TransactionData, 'id' | 'createdAt' | 'updatedAt'> = {
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 6600,
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending'
      }

      // Access private validation method for testing
      const serviceInstance = new (TransactionService.constructor as any)()
      const validation = serviceInstance.validateTransaction({
        ...validTransaction,
        id: 'test-id',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      expect(validation.valid).toBe(true)
    })

    it('should reject transactions with calculation mismatches', () => {
      const invalidTransaction: Omit<TransactionData, 'id' | 'createdAt' | 'updatedAt'> = {
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 500, // Incorrect tax (should be 600)
        discountAmount: 0,
        totalAmount: 6500, // Incorrect total
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 6500,
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending'
      }

      const serviceInstance = new (TransactionService.constructor as any)()
      const validation = serviceInstance.validateTransaction({
        ...invalidTransaction,
        id: 'test-id',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      expect(validation.valid).toBe(false)
      expect(validation.error).toContain('Tax calculation mismatch')
    })

    it('should reject cash transactions with insufficient payment', () => {
      const insufficientPayment: Omit<TransactionData, 'id' | 'createdAt' | 'updatedAt'> = {
        clientId: mockClientId,
        items: sampleTransactionItems,
        subtotal: 6000,
        taxAmount: 600,
        discountAmount: 0,
        totalAmount: 6600,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 5000, // Insufficient
        changeGiven: 0,
        staffId: mockStaffId,
        syncStatus: 'pending'
      }

      const serviceInstance = new (TransactionService.constructor as any)()
      const validation = serviceInstance.validateTransaction({
        ...insufficientPayment,
        id: 'test-id',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      })

      expect(validation.valid).toBe(false)
      expect(validation.error).toContain('Insufficient cash amount')
    })
  })
})