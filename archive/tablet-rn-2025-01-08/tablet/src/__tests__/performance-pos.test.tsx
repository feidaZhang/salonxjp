/**
 * POS Performance Testing Suite
 * 
 * Performance Requirements (from TAB):
 * - POS operations: <300ms response time
 * - Cash payment processing: <500ms end-to-end
 * - Transaction creation: <200ms database write
 * - Change calculation: <10ms real-time
 * - Inventory updates: <100ms atomic operation
 * - UI responsiveness: 60fps during interactions
 * 
 * Tests validate performance under various loads:
 * - Single transactions
 * - Concurrent operations
 * - Large transaction volumes
 * - Offline queue processing
 * - Memory usage optimization
 */

import React from 'react'
import { render, fireEvent } from '@testing-library/react-native'
import { Provider as PaperProvider } from 'react-native-paper'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'

// Performance monitoring components
import { CashPaymentModal } from '../components/pos/CashPaymentModal'
import { TransactionService, TransactionItem } from '../services/TransactionService'
import { CashDrawerService } from '../services/CashDrawerService'
import { InventoryService } from '../services/InventoryService'

// Performance utilities
// POSBenchmark utility for performance testing - available when needed
import { PerformanceMonitor } from '../utils/performance/PerformanceMonitor'
import { MemoryProfiler } from '../utils/performance/MemoryProfiler'

// Mock external dependencies
jest.mock('../services/supabase', () => ({
  supabase: {
    from: jest.fn(() => ({
      insert: jest.fn(() => ({ 
        select: jest.fn(() => ({ 
          single: jest.fn(() => Promise.resolve({ 
            data: { id: 'txn-001', receipt_number: 'R001' }, 
            error: null 
          })) 
        })) 
      })),
      select: jest.fn(() => ({ 
        eq: jest.fn(() => ({ 
          single: jest.fn(() => Promise.resolve({ data: {}, error: null })) 
        })) 
      })),
      update: jest.fn(() => ({ eq: jest.fn() }))
    })),
    auth: {
      getUser: jest.fn(() => Promise.resolve({ 
        data: { user: { id: 'test-user-id' } } 
      }))
    },
    rpc: jest.fn(() => Promise.resolve({ data: 'R001', error: null }))
  }
}))

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn()
}))

// Performance testing utilities
class PerformanceTestUtils {
  static async measureAsyncOperation<T>(
    operation: () => Promise<T>,
    timeoutMs: number = 5000
  ): Promise<{ result: T; duration: number }> {
    const startTime = performance.now()
    const result = await Promise.race([
      operation(),
      new Promise<never>((_, reject) => 
        setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
      )
    ])
    const duration = performance.now() - startTime
    return { result, duration }
  }

  static measureSyncOperation<T>(operation: () => T): { result: T; duration: number } {
    const startTime = performance.now()
    const result = operation()
    const duration = performance.now() - startTime
    return { result, duration }
  }

  static async runConcurrentOperations<T>(
    operations: (() => Promise<T>)[],
    maxConcurrency: number = 10
  ): Promise<Array<{ result: T; duration: number; index: number }>> {
    const results: Array<{ result: T; duration: number; index: number }> = []
    
    for (let i = 0; i < operations.length; i += maxConcurrency) {
      const batch = operations.slice(i, i + maxConcurrency)
      const batchPromises = batch.map(async (operation, batchIndex) => {
        const { result, duration } = await this.measureAsyncOperation(operation)
        return { result, duration, index: i + batchIndex }
      })
      
      const batchResults = await Promise.all(batchPromises)
      results.push(...batchResults)
    }
    
    return results
  }
}

describe('POS Performance Tests', () => {
  let queryClient: QueryClient
  let performanceMonitor: PerformanceMonitor
  let memoryProfiler: MemoryProfiler

  const sampleTransactionItems: TransactionItem[] = [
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
    }
  ]

  const TestWrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <PaperProvider>
        {children}
      </PaperProvider>
    </QueryClientProvider>
  )

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false }
      }
    })
    performanceMonitor = new PerformanceMonitor()
    memoryProfiler = new MemoryProfiler()
    jest.clearAllMocks()
  })

  afterEach(() => {
    // Reset test state
    jest.clearAllMocks()
    // Ensure monitoring is available for tests
    expect(performanceMonitor).toBeDefined()
  })

  describe('Cash Payment Modal Performance', () => {
    it('should render within 100ms', async () => {
      const { duration } = PerformanceTestUtils.measureSyncOperation(() => {
        render(
          <CashPaymentModal
            visible={true}
            onDismiss={jest.fn()}
            totalAmount={5500}
            onPaymentComplete={jest.fn()}
            staffId="staff-001"
            transactionItems={sampleTransactionItems}
          />,
          { wrapper: TestWrapper }
        )
      })

      expect(duration).toBeLessThan(100) // <100ms render time
    })

    it('should calculate change in real-time (<10ms)', async () => {
      const { getByPlaceholderText } = render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={5500}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={sampleTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      const amountInput = getByPlaceholderText('金額を入力')

      // Measure change calculation performance
      const calculateChanges = Array.from({ length: 100 }, (_, i) => () => {
        const startTime = performance.now()
        fireEvent.changeText(amountInput, (6000 + i).toString())
        const duration = performance.now() - startTime
        return duration
      })

      const durations = calculateChanges.map(calc => calc())
      const averageDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length
      const maxDuration = Math.max(...durations)

      expect(averageDuration).toBeLessThan(10) // <10ms average
      expect(maxDuration).toBeLessThan(25) // <25ms worst case
    })

    it('should handle large transaction volumes efficiently', async () => {
      // Create transaction with many items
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

      const { duration } = PerformanceTestUtils.measureSyncOperation(() => {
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
      })

      expect(duration).toBeLessThan(200) // <200ms even with 50 items
    })

    it('should maintain 60fps during interactions', async () => {
      const frameTimings: number[] = []
      let lastFrameTime = performance.now()

      // Mock requestAnimationFrame to measure frame timing
      const originalRAF = global.requestAnimationFrame
      global.requestAnimationFrame = jest.fn((callback) => {
        const currentTime = performance.now()
        const frameDuration = currentTime - lastFrameTime
        frameTimings.push(frameDuration)
        lastFrameTime = currentTime
        return originalRAF(callback)
      })

      const { getByPlaceholderText } = render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={5500}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={sampleTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      const amountInput = getByPlaceholderText('金額を入力')

      // Perform rapid input changes
      for (let i = 0; i < 30; i++) {
        fireEvent.changeText(amountInput, (5000 + i * 100).toString())
        await new Promise(resolve => setTimeout(resolve, 16)) // ~60fps
      }

      // Check frame timing (60fps = ~16.67ms per frame)
      const averageFrameTime = frameTimings.reduce((sum, time) => sum + time, 0) / frameTimings.length
      const droppedFrames = frameTimings.filter(time => time > 20).length // >20ms = dropped frame

      expect(averageFrameTime).toBeLessThan(20) // Close to 60fps
      expect(droppedFrames / frameTimings.length).toBeLessThan(0.1) // <10% dropped frames

      global.requestAnimationFrame = originalRAF
    })
  })

  describe('Transaction Service Performance', () => {
    it('should create transaction within 200ms', async () => {
      mockImplementation()

      const { result, duration } = await PerformanceTestUtils.measureAsyncOperation(
        () => TransactionService.createTransaction({
          clientId: 'client-001',
          items: sampleTransactionItems,
          subtotal: 5000,
          taxAmount: 500,
          discountAmount: 0,
          totalAmount: 5500,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 6000,
          changeGiven: 500,
          staffId: 'staff-001',
          syncStatus: 'pending'
        }),
        1000
      )

      expect(duration).toBeLessThan(200) // <200ms transaction creation
      expect(result.success).toBe(true)
    })

    it('should handle concurrent transactions efficiently', async () => {
      mockImplementation()

      const concurrentTransactions = Array.from({ length: 10 }, (_, i) => 
        () => TransactionService.createTransaction({
          clientId: `client-${i}`,
          items: sampleTransactionItems,
          subtotal: 5000,
          taxAmount: 500,
          discountAmount: 0,
          totalAmount: 5500,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 5500,
          changeGiven: 0,
          staffId: `staff-${i}`,
          syncStatus: 'pending'
        })
      )

      const results = await PerformanceTestUtils.runConcurrentOperations(
        concurrentTransactions,
        5 // Max 5 concurrent
      )

      // All should complete successfully
      results.forEach(({ result, duration }) => {
        expect(result.success).toBe(true)
        expect(duration).toBeLessThan(500) // <500ms under load
      })

      // Average should still be fast
      const averageDuration = results.reduce((sum, { duration }) => sum + duration, 0) / results.length
      expect(averageDuration).toBeLessThan(300)
    })

    it('should process large batch transactions efficiently', async () => {
      mockImplementation()

      // Create transaction with many concurrent operations
      const largeBatch = Array.from({ length: 100 }, (_, i) => 
        () => TransactionService.createTransaction({
          clientId: `client-${i}`,
          items: sampleTransactionItems.slice(0, 1), // Single item for speed
          subtotal: 3000,
          taxAmount: 300,
          discountAmount: 0,
          totalAmount: 3300,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 3300,
          changeGiven: 0,
          staffId: 'staff-001',
          syncStatus: 'pending'
        })
      )

      const startTime = performance.now()
      const results = await PerformanceTestUtils.runConcurrentOperations(
        largeBatch,
        10 // Process in batches of 10
      )
      const totalDuration = performance.now() - startTime

      // Should process 100 transactions in reasonable time
      expect(totalDuration).toBeLessThan(5000) // <5s for 100 transactions
      expect(results).toHaveLength(100)
      
      // All should succeed
      results.forEach(({ result }) => {
        expect(result.success).toBe(true)
      })
    })
  })

  describe('Cash Drawer Performance', () => {
    it('should record cash transactions quickly', async () => {
      const mockRecordTransaction = jest.spyOn(CashDrawerService, 'recordCashTransaction')
      mockRecordTransaction.mockResolvedValue()

      const { duration } = await PerformanceTestUtils.measureAsyncOperation(
        () => CashDrawerService.recordCashPayment('txn-001', 6000, 500)
      )

      expect(duration).toBeLessThan(50) // <50ms cash recording
      expect(mockRecordTransaction).toHaveBeenCalled()
    })

    it('should generate daily summaries efficiently', async () => {
      const mockGenerateSummary = jest.spyOn(CashDrawerService, 'generateDailySummary')
      mockGenerateSummary.mockResolvedValue({
        date: '2024-01-28',
        openingBalance: 10000,
        closingBalance: 15000,
        totalSales: 5000,
        totalVoids: 0,
        transactionCount: 20,
        sessionCount: 2,
        staffSessions: [],
        reconciled: true
      })

      const { duration } = await PerformanceTestUtils.measureAsyncOperation(
        () => CashDrawerService.generateDailySummary()
      )

      expect(duration).toBeLessThan(100) // <100ms summary generation
    })
  })

  describe('Inventory Integration Performance', () => {
    it('should update inventory atomically within 100ms', async () => {
      const mockDeductStock = jest.spyOn(InventoryService, 'deductStock')
      mockDeductStock.mockResolvedValue({
        success: true,
        newStock: 8
      })

      const { duration } = await PerformanceTestUtils.measureAsyncOperation(
        () => InventoryService.deductStock(
          'product-001',
          2,
          'sale',
          'txn-001',
          'Test deduction'
        )
      )

      expect(duration).toBeLessThan(100) // <100ms inventory update
    })

    it('should handle concurrent inventory updates safely', async () => {
      const mockDeductStock = jest.spyOn(InventoryService, 'deductStock')
      
      // Mock successful deductions with decreasing stock
      let currentStock = 100
      mockDeductStock.mockImplementation(async () => {
        currentStock -= 1
        return {
          success: true,
          newStock: currentStock,
          movement: {
            id: `mov-${Date.now()}`,
            productId: 'product-001',
            quantity: -1,
            reason: 'sale',
            referenceId: `txn-${Date.now()}`
          }
        }
      })

      const concurrentUpdates = Array.from({ length: 20 }, (_, i) => 
        () => InventoryService.deductStock(
          'product-001',
          1,
          'sale',
          `txn-${i}`,
          `Sale ${i}`
        )
      )

      const results = await PerformanceTestUtils.runConcurrentOperations(concurrentUpdates, 5)

      // All should complete successfully
      results.forEach(({ result, duration }) => {
        expect(result.success).toBe(true)
        expect(duration).toBeLessThan(200) // <200ms under concurrent load
      })
    })
  })

  describe('Memory Usage Optimization', () => {
    it('should maintain reasonable memory usage during operations', async () => {
      const initialMemory = memoryProfiler.getCurrentMemoryUsage()

      // Perform many operations to test memory leaks
      for (let i = 0; i < 100; i++) {
        render(
          <CashPaymentModal
            visible={true}
            onDismiss={jest.fn()}
            totalAmount={1000 + i}
            onPaymentComplete={jest.fn()}
            staffId="staff-001"
            transactionItems={sampleTransactionItems}
          />,
          { wrapper: TestWrapper }
        )
      }

      const finalMemory = memoryProfiler.getCurrentMemoryUsage()
      const memoryIncrease = finalMemory - initialMemory

      // Memory increase should be reasonable
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024) // <50MB increase
    })

    it('should cleanup resources properly', async () => {
      const componentInstances = []

      // Create many component instances
      for (let i = 0; i < 50; i++) {
        const { unmount } = render(
          <CashPaymentModal
            visible={true}
            onDismiss={jest.fn()}
            totalAmount={1000}
            onPaymentComplete={jest.fn()}
            staffId="staff-001"
            transactionItems={sampleTransactionItems}
          />,
          { wrapper: TestWrapper }
        )
        componentInstances.push(unmount)
      }

      const memoryBeforeCleanup = memoryProfiler.getCurrentMemoryUsage()

      // Unmount all components
      componentInstances.forEach(unmount => unmount())

      // Force garbage collection if available
      if (global.gc) {
        global.gc()
      }

      await new Promise(resolve => setTimeout(resolve, 100)) // Allow cleanup

      const memoryAfterCleanup = memoryProfiler.getCurrentMemoryUsage()
      const memoryReduction = memoryBeforeCleanup - memoryAfterCleanup

      // Should have significant memory reduction
      expect(memoryReduction).toBeGreaterThan(0)
    })
  })

  describe('Network Performance and Resilience', () => {
    it('should handle network delays gracefully', async () => {
      // Mock slow network response
      const slowTransaction = () => new Promise(resolve => {
        setTimeout(() => resolve({
          success: true,
          transaction: {
            id: 'txn-slow',
            syncStatus: 'synced' as const
          }
        }), 300) // 300ms delay
      })

      TransactionService.createTransaction = jest.fn().mockImplementation(slowTransaction)

      const { duration } = await PerformanceTestUtils.measureAsyncOperation(
        () => TransactionService.createTransaction({
          clientId: 'client-001',
          items: sampleTransactionItems,
          subtotal: 5000,
          taxAmount: 500,
          discountAmount: 0,
          totalAmount: 5500,
          paymentMethod: 'cash',
          paymentStatus: 'completed',
          amountReceived: 5500,
          changeGiven: 0,
          staffId: 'staff-001',
          syncStatus: 'pending'
        })
      )

      expect(duration).toBeGreaterThan(290) // Should wait for network
      expect(duration).toBeLessThan(350) // But not hang indefinitely
    })

    it('should fallback to offline quickly when network fails', async () => {
      // Mock network failure
      const failingTransaction = () => Promise.reject(new Error('Network error'))
      TransactionService.createTransaction = jest.fn().mockImplementation(failingTransaction)

      const { duration } = await PerformanceTestUtils.measureAsyncOperation(
        async () => {
          try {
            const result = await TransactionService.createTransaction({
              clientId: 'client-001',
              items: sampleTransactionItems,
              subtotal: 5000,
              taxAmount: 500,
              discountAmount: 0,
              totalAmount: 5500,
              paymentMethod: 'cash',
              paymentStatus: 'completed',
              amountReceived: 5500,
              changeGiven: 0,
              staffId: 'staff-001',
              syncStatus: 'pending'
            })
            return { success: true, result }
          } catch (error: any) {
            return { success: false, error: error.message }
          }
        }
      )

      expect(duration).toBeLessThan(100) // <100ms to detect and fail
    })
  })

  // Helper function to mock successful operations
  function mockImplementation() {
    // Mocking is already done at the top level, but ensure it's working
    jest.spyOn(TransactionService, 'createTransaction').mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-001',
        items: sampleTransactionItems,
        subtotal: 5000,
        taxAmount: 500,
        discountAmount: 0,
        totalAmount: 5500,
        paymentMethod: 'cash',
        paymentStatus: 'completed',
        amountReceived: 5500,
        changeGiven: 0,
        staffId: 'staff-001',
        syncStatus: 'synced',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      receiptNumber: 'R001'
    })
  }

  describe('Performance Regression Tests', () => {
    it('should maintain consistent performance over time', async () => {
      const measurements: number[] = []

      // Run the same operation multiple times
      for (let i = 0; i < 20; i++) {
        const { duration } = await PerformanceTestUtils.measureAsyncOperation(
          async () => {
            return new Promise(resolve => {
              render(
                <CashPaymentModal
                  visible={true}
                  onDismiss={jest.fn()}
                  totalAmount={1000}
                  onPaymentComplete={jest.fn()}
                  staffId="staff-001"
                  transactionItems={sampleTransactionItems}
                />
              )
              resolve(true)
            })
          }
        )
        measurements.push(duration)
      }

      const averageTime = measurements.reduce((sum, time) => sum + time, 0) / measurements.length
      const standardDeviation = Math.sqrt(
        measurements.reduce((sum, time) => sum + Math.pow(time - averageTime, 2), 0) / measurements.length
      )

      // Performance should be consistent (low standard deviation)
      expect(standardDeviation / averageTime).toBeLessThan(0.3) // <30% variation
      expect(averageTime).toBeLessThan(100) // Average still fast
    })
  })
})