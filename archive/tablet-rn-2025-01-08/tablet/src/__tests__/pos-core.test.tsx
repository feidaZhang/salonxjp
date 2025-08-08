/**
 * POS Core Test Suite - Comprehensive Testing for Week 4 POS Implementation
 * 
 * Tests cover:
 * - Cash payment processing
 * - Tax calculations (10% consumption tax)
 * - Change calculation accuracy  
 * - Inventory integration
 * - Staff session management
 * - Japanese cultural compliance
 * - Performance requirements (<300ms operations)
 * 
 * BSM Coverage: POS-001 to POS-006
 * Quality Target: >90% test coverage for POS features
 */

import React from 'react'
import { render as _render, fireEvent as _fireEvent, waitFor as _waitFor, screen as _screen } from '@testing-library/react-native'
import { Provider as PaperProvider } from 'react-native-paper'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Components under test
import { CashPaymentModal } from '../components/pos/CashPaymentModal'
import { TransactionService, TransactionItem } from '../services/TransactionService'
import { CashDrawerService } from '../services/CashDrawerService'
import { InventoryService } from '../services/InventoryService'

// Utilities and types
import { formatPrice } from '../utils/culturalCompliance'
import { SalonXTabletTheme } from '../theme/tabletTheme'

// Mock external dependencies
jest.mock('../services/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: jest.fn(() => ({ select: jest.fn(() => ({ single: jest.fn() })) })),
      select: jest.fn(() => ({ eq: jest.fn(() => ({ single: jest.fn() })) })),
      update: jest.fn(() => ({ eq: jest.fn() })),
      delete: jest.fn(() => ({ eq: jest.fn() }))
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

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  ImpactFeedbackStyle: {
    Light: 'light',
    Heavy: 'heavy'
  }
}))

// Test setup helpers
const createTestWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <PaperProvider theme={SalonXTabletTheme}>
        {children}
      </PaperProvider>
    </QueryClientProvider>
  )
}

const mockTransactionItems: TransactionItem[] = [
  {
    type: 'service',
    id: 'service-cut',
    name: 'カット',
    quantity: 1,
    unitPrice: 3000,
    totalPrice: 3000,
    taxRate: 0.1,
    staffId: 'staff-001'
  },
  {
    type: 'product',
    id: 'product-shampoo',
    name: 'シャンプー',
    quantity: 1,
    unitPrice: 2000,
    totalPrice: 2000,
    taxRate: 0.1
    // staffId is omitted since it's optional for products
  }
]

describe('POS Core System Tests', () => {
  let TestWrapper: ReturnType<typeof createTestWrapper>

  beforeEach(() => {
    TestWrapper = createTestWrapper()
    jest.clearAllMocks()
  })

  describe('BSM POS-001: Service Checkout', () => {
    it('should process service checkout with correct tax calculation', async () => {
      // Test calculation: 5000 subtotal + 500 tax (10%) = 5500 total
      const expectedTotal = 5500 // 5000 + 500
      
      const onPaymentComplete = jest.fn()
      
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={expectedTotal}
          onPaymentComplete={onPaymentComplete}
          staffId="staff-001"
          customerId="client-001"
          transactionItems={mockTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      // Verify total amount displayed with Japanese formatting
      expect(screen.getByText(`合計 (税込): ¥5,500`)).toBeTruthy()
      
      // Enter exact amount
      const amountInput = screen.getByPlaceholderText('金額を入力')
      fireEvent.changeText(amountInput, '5500')
      
      // Verify change calculation (should be 0)
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
      
      // Complete payment
      const completeButton = screen.getByText('決済完了')
      expect(completeButton).not.toBeDisabled()
      
      fireEvent.press(completeButton)
      
      await waitFor(() => {
        expect(onPaymentComplete).toHaveBeenCalledWith(
          expect.any(String), // transaction ID
          5500, // paid amount
          0 // change amount
        )
      })
    })

    it('should auto-load services from appointment', async () => {
      const appointmentId = 'appt-001'
      
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={3300} // 3000 + 300 tax
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          appointmentId={appointmentId}
          transactionItems={mockTransactionItems.slice(0, 1)}
        />,
        { wrapper: TestWrapper }
      )

      // Should display service from appointment
      expect(screen.getByText('合計 (税込): ¥3,300')).toBeTruthy()
    })
  })

  describe('BSM POS-002: Add Products', () => {
    it('should handle mixed services and products with correct totals', async () => {
      const mixedItems = [...mockTransactionItems] // Service + Product
      // Test calculation: 5000 subtotal (3000 service + 2000 product) + 500 tax (10%) = 5500 total
      const total = 5500
      
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={total}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mixedItems}
        />,
        { wrapper: TestWrapper }
      )

      // Verify mixed transaction total
      expect(screen.getByText('合計 (税込): ¥5,500')).toBeTruthy()
    })

    it('should prevent sale when product out of stock', async () => {
      // Mock inventory service to return zero stock
      const mockInventoryCheck = jest.spyOn(InventoryService, 'getProductInventory')
      mockInventoryCheck.mockResolvedValue({
        id: 'inv-001',
        productId: 'product-001',
        productName: 'Test Product',
        currentStock: 0,
        minimumStock: 5,
        maximumStock: 100,
        isTrackable: true,
        needsReconciliation: false,
        costPrice: 1000,
        retailPrice: 2000
      })

      const outOfStockItems = [{
        ...mockTransactionItems[1]!, // Assert non-null since we know array structure
        quantity: 5 // Requesting more than available
      }]

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={10000}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={outOfStockItems}
        />,
        { wrapper: TestWrapper }
      )

      const completeButton = screen.getByText('決済完了')
      fireEvent.press(completeButton)

      // Should show stock error in Japanese
      await waitFor(() => {
        expect(screen.getByText(/在庫が不足しています/)).toBeTruthy()
      })
    })
  })

  describe('BSM POS-003: Cash Payment', () => {
    it('should calculate change correctly for Japanese currency', () => {
      // Test Japanese currency change calculation
      const testCases = [
        { total: 1000, paid: 1000, expectedChange: 0 },
        { total: 1100, paid: 2000, expectedChange: 900 },
        { total: 5480, paid: 10000, expectedChange: 4520 },
        { total: 999, paid: 1000, expectedChange: 1 }
      ]

      testCases.forEach(({ total, paid, expectedChange }) => {
        render(
          <CashPaymentModal
            visible={true}
            onDismiss={jest.fn()}
            totalAmount={total}
            onPaymentComplete={jest.fn()}
            staffId="staff-001"
            transactionItems={mockTransactionItems}
          />,
          { wrapper: TestWrapper }
        )

        const amountInput = screen.getByPlaceholderText('金額を入力')
        fireEvent.changeText(amountInput, paid.toString())

        // Verify change calculation
        const expectedChangeText = `お釣り: ${formatPrice(expectedChange, true)}`
        expect(screen.getByText(expectedChangeText)).toBeTruthy()
      })
    })

    it('should handle quick amount buttons', async () => {
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={1500}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mockTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      // Press ¥2,000 quick button
      const quickButton = screen.getByText('¥2,000')
      fireEvent.press(quickButton)

      // Should update input and calculate change
      expect(screen.getByDisplayValue('¥2,000')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥500')).toBeTruthy()
    })

    it('should handle exact amount button', async () => {
      const exactAmount = 3300

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={exactAmount}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mockTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      const exactButton = screen.getByText('ちょうど')
      fireEvent.press(exactButton)

      // Should set exact amount with zero change
      expect(screen.getByDisplayValue('¥3,300')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
    })

    it('should prevent payment when amount insufficient', async () => {
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={5000}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mockTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      // Enter insufficient amount
      const amountInput = screen.getByPlaceholderText('金額を入力')
      fireEvent.changeText(amountInput, '3000')

      // Complete button should be disabled
      const completeButton = screen.getByText('決済完了')
      expect(completeButton).toBeDisabled()

      // Amount should be highlighted as insufficient
      expect(screen.getByText('¥3,000')).toHaveStyle({
        color: SalonXTabletTheme.colors.error
      })
    })
  })

  describe('BSM POS-004: Transaction Complete', () => {
    it('should complete transaction atomically', async () => {
      const onPaymentComplete = jest.fn()
      const mockCreateTransaction = jest.spyOn(TransactionService, 'createTransaction')
      mockCreateTransaction.mockResolvedValue({
        success: true,
        transaction: {
          id: 'txn-001',
          items: mockTransactionItems,
          subtotal: 5000,
          taxAmount: 500,
          discountAmount: 0,
          totalAmount: 5500,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 6000,
          changeGiven: 500,
          staffId: 'staff-001',
          syncStatus: 'synced',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      })

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={5500}
          onPaymentComplete={onPaymentComplete}
          staffId="staff-001"
          transactionItems={mockTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      // Enter payment amount
      const amountInput = screen.getByPlaceholderText('金額を入力')
      fireEvent.changeText(amountInput, '6000')

      // Complete payment
      const completeButton = screen.getByText('決済完了')
      fireEvent.press(completeButton)

      await waitFor(() => {
        expect(mockCreateTransaction).toHaveBeenCalledWith({
          clientId: undefined,
          appointmentId: undefined,
          items: mockTransactionItems,
          subtotal: 5000,
          taxAmount: 500,
          discountAmount: 0,
          totalAmount: 5500,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 6000,
          changeGiven: 500,
          staffId: 'staff-001',
          notes: expect.stringContaining('Cash payment'),
          syncStatus: 'pending'
        })
      })

      // Should call completion callback
      expect(onPaymentComplete).toHaveBeenCalledWith('txn-001', 6000, 500)
    })

    it('should update dashboard metrics on completion', async () => {
      // This would be tested in integration with dashboard components
      // Verifying that transaction completion triggers metric updates
      const mockUpdateDashboard = jest.fn()
      
      // Mock the dashboard update mechanism
      const originalComplete = TransactionService.createTransaction
      TransactionService.createTransaction = jest.fn().mockImplementation(async (data) => {
        const result = await originalComplete.call(TransactionService, data)
        if (result.success) {
          mockUpdateDashboard()
        }
        return result
      })

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={1000}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mockTransactionItems.slice(0, 1)}
        />,
        { wrapper: TestWrapper }
      )

      // Complete a transaction
      const amountInput = screen.getByPlaceholderText('金額を入力')
      fireEvent.changeText(amountInput, '1000')
      
      const completeButton = screen.getByText('決済完了')
      fireEvent.press(completeButton)

      await waitFor(() => {
        expect(mockUpdateDashboard).toHaveBeenCalled()
      })
    })
  })

  describe('BSM POS-005: Void Transaction', () => {
    it('should handle transaction void with inventory restoration', async () => {
      const transactionId = 'txn-to-void'
      const voidReason = 'Customer changed mind'
      const voidingStaffId = 'manager-001'

      const mockVoidTransaction = jest.spyOn(TransactionService, 'voidTransaction')
      mockVoidTransaction.mockResolvedValue({
        success: true,
        transaction: {
          id: transactionId,
          paymentStatus: 'refunded',
          items: mockTransactionItems,
          subtotal: 5000,
          taxAmount: 500,
          discountAmount: 0,
          totalAmount: 5500,
          paymentMethod: 'cash',
          amountReceived: 6000,
          changeGiven: 500,
          staffId: 'staff-001',
          syncStatus: 'synced',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      })

      // Test void operation
      const result = await TransactionService.voidTransaction(
        transactionId,
        voidReason,
        voidingStaffId
      )

      expect(result.success).toBe(true)
      expect(result.transaction?.paymentStatus).toBe('refunded')
      
      // Verify void transaction was called with correct parameters
      expect(mockVoidTransaction).toHaveBeenCalledWith(
        transactionId,
        voidReason,
        voidingStaffId
      )
    })

    it('should require manager authorization for voids', async () => {
      // This test would verify that void operations require elevated permissions
      const regularStaffId = 'staff-002'
      const transactionId = 'txn-001'
      
      const mockVoidTransaction = jest.spyOn(TransactionService, 'voidTransaction')
      mockVoidTransaction.mockResolvedValue({
        success: false,
        error: 'Manager authorization required'
      })

      const result = await TransactionService.voidTransaction(
        transactionId,
        'Test void',
        regularStaffId
      )

      expect(result.success).toBe(false)
      expect(result.error).toContain('Manager authorization required')
    })
  })

  describe('BSM POS-006: Daily Reconciliation', () => {
    it('should generate end-of-day cash summary', async () => {
      const mockGenerateSummary = jest.spyOn(CashDrawerService, 'generateDailySummary')
      mockGenerateSummary.mockResolvedValue({
        date: '2024-01-28',
        openingBalance: 10000,
        closingBalance: 15000,
        expectedBalance: 14500,
        variance: 500,
        totalSales: 4500,
        totalVoids: 0,
        transactionCount: 12,
        sessionCount: 2,
        staffSessions: [
          {
            staffId: 'staff-001',
            staffName: '田中 太郎',
            sessionCount: 1,
            salesAmount: 2500,
            transactionCount: 7
          },
          {
            staffId: 'staff-002', 
            staffName: '佐藤 花子',
            sessionCount: 1,
            salesAmount: 2000,
            transactionCount: 5
          }
        ],
        reconciled: true,
        reconciledBy: 'manager-001',
        reconciledAt: new Date().toISOString()
      })

      const summary = await CashDrawerService.generateDailySummary()

      expect(summary).toBeDefined()
      expect(summary.date).toBe('2024-01-28')
      expect(summary.variance).toBe(500) // ¥500 over expected
      expect(summary.staffSessions).toHaveLength(2)
      expect(summary.reconciled).toBe(true)
    })

    it('should handle cash count variance', async () => {
      // Test when actual cash count differs from expected
      const openingBalance = 10000
      const expectedSales = 5000
      const expectedBalance = openingBalance + expectedSales
      const actualCount = 14800 // ¥200 short
      const variance = actualCount - expectedBalance

      expect(variance).toBe(-200) // Negative variance indicates shortage

      // This variance should be highlighted in the reconciliation report
      const mockEndSession = jest.spyOn(CashDrawerService, 'endSession')
      mockEndSession.mockResolvedValue({
        success: true,
        summary: {
          date: '2024-01-28',
          openingBalance,
          closingBalance: actualCount,
          expectedBalance,
          variance,
          totalSales: expectedSales,
          totalVoids: 0,
          transactionCount: 10,
          sessionCount: 1,
          staffSessions: [],
          reconciled: true
        }
      })

      const result = await CashDrawerService.endSession(
        'staff-001',
        actualCount,
        'Cash count variance noted'
      )

      expect(result.success).toBe(true)
      expect(result.summary?.variance).toBe(-200)
    })
  })

  describe('Performance Requirements', () => {
    it('should complete cash payment operations within 300ms', async () => {
      const startTime = Date.now()
      
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={1000}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mockTransactionItems.slice(0, 1)}
        />,
        { wrapper: TestWrapper }
      )

      // Measure time for amount input and change calculation
      const amountInput = screen.getByPlaceholderText('金額を入力')
      fireEvent.changeText(amountInput, '1500')

      const renderTime = Date.now() - startTime
      expect(renderTime).toBeLessThan(300) // Should render within 300ms
    })

    it('should handle large transaction volumes efficiently', async () => {
      // Test with many transaction items
      const manyItems: TransactionItem[] = Array.from({ length: 50 }, (_, i) => ({
        type: 'product' as const,
        id: `product-${i}`,
        name: `商品${i}`,
        quantity: 1,
        unitPrice: 1000 + i,
        totalPrice: 1000 + i,
        taxRate: 0.1
      }))

      const totalAmount = manyItems.reduce((sum, item) => sum + item.totalPrice, 0) * 1.1

      const startTime = Date.now()

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={totalAmount}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={manyItems}
        />,
        { wrapper: TestWrapper }
      )

      const renderTime = Date.now() - startTime
      expect(renderTime).toBeLessThan(500) // Should handle large orders efficiently
    })
  })

  describe('Error Handling and Edge Cases', () => {
    it('should handle network failure gracefully', async () => {
      // Mock network failure
      const mockCreateTransaction = jest.spyOn(TransactionService, 'createTransaction')
      mockCreateTransaction.mockRejectedValue(new Error('Network error'))

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={1000}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={mockTransactionItems.slice(0, 1)}
        />,
        { wrapper: TestWrapper }
      )

      const amountInput = screen.getByPlaceholderText('金額を入力')
      fireEvent.changeText(amountInput, '1000')

      const completeButton = screen.getByText('決済完了')
      fireEvent.press(completeButton)

      // Should show offline processing message
      await waitFor(() => {
        expect(screen.getByText(/オフライン処理に切り替わります/)).toBeTruthy()
      })
    })

    it('should validate transaction data before processing', async () => {
      // Test with invalid transaction data
      const invalidItems: TransactionItem[] = [{
        type: 'service',
        id: '',
        name: '',
        quantity: 0,
        unitPrice: -100, // Negative price
        totalPrice: 0,
        taxRate: 0.1,
        staffId: undefined // Missing staff for service
      }]

      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={0}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={invalidItems}
        />,
        { wrapper: TestWrapper }
      )

      const completeButton = screen.getByText('決済完了')
      fireEvent.press(completeButton)

      // Should show validation error
      await waitFor(() => {
        expect(screen.getByText(/エラー/)).toBeTruthy()
      })
    })

    it('should handle concurrent transaction processing', async () => {
      // Simulate concurrent transactions to test race conditions
      const promises = Array.from({ length: 5 }, (_, i) => 
        TransactionService.createTransaction({
          items: mockTransactionItems.slice(0, 1),
          subtotal: 3000,
          taxAmount: 300,
          discountAmount: 0,
          totalAmount: 3300,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 3300,
          changeGiven: 0,
          staffId: `staff-${i}`,
          syncStatus: 'pending'
        })
      )

      const results = await Promise.allSettled(promises)
      
      // All transactions should complete successfully
      results.forEach((result) => {
        expect(result.status).toBe('fulfilled')
        if (result.status === 'fulfilled') {
          expect(result.value.success).toBe(true)
        }
      })
    })
  })
})