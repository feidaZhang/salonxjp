/**
 * Receipt Performance Tests - POS Core Week 5
 * 
 * Performance targets: PDF generation <2s, email delivery <3s
 * Validates system performance under various load conditions
 * Ensures receipt system meets tablet hardware constraints
 */

import { ReceiptService } from '../services/ReceiptService'
import { TransactionService, TransactionItem } from '../services/TransactionService'
import { performance } from 'perf_hooks'

// Mock transaction data for performance testing
const createMockTransaction = (itemCount = 5) => ({
  id: `perf-test-${Date.now()}`,
  clientId: 'test-client-123',
  staffId: 'test-staff-456',
  items: Array(itemCount).fill(null).map((_, index) => {
    const isService = index % 2 === 0
    const item: TransactionItem = {
      type: isService ? 'service' : 'product',
      id: `item-${index}`,
      name: `テストサービス${index + 1}`,
      quantity: 1,
      unitPrice: 3000 + (index * 1000),
      totalPrice: 3000 + (index * 1000),
      taxRate: 0.1
    }
    // Only add staffId for services
    if (isService) {
      item.staffId = 'test-staff-456'
    }
    return item
  }),
  subtotal: itemCount * 4000,
  taxAmount: Math.floor(itemCount * 4000 * 0.1),
  discountAmount: 0,
  totalAmount: Math.floor(itemCount * 4000 * 1.1),
  paymentMethod: 'cash' as const,
  paymentStatus: 'completed' as const,
  amountReceived: Math.floor(itemCount * 4000 * 1.1) + 500,
  changeGiven: 500,
  syncStatus: 'synced' as const,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
})

describe('Receipt Performance Validation - BSM Testing', () => {
  
  beforeAll(() => {
    // Mock console methods to reduce test noise
    jest.spyOn(console, 'log').mockImplementation(() => {})
    jest.spyOn(console, 'warn').mockImplementation(() => {})
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })
  
  afterAll(() => {
    jest.restoreAllMocks()
  })
  
  describe('PDF Generation Performance - Target: <2s', () => {
    
    test('BSM-PERF-001: Single receipt PDF generation under 2 seconds', async () => {
      const transaction = createMockTransaction(3)
      
      // Mock the TransactionService methods
      jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValue({
        receiptNumber: 'R2024010001',
        transactionId: transaction.id!,
        items: transaction.items,
        totalAmount: transaction.totalAmount,
        paymentMethod: transaction.paymentMethod,
        createdAt: transaction.createdAt,
        salonName: 'テストサロン',
        staffName: 'テストスタッフ'
      })
      
      const startTime = performance.now()
      const result = await ReceiptService.generateReceiptPDF(transaction.id!)
      const endTime = performance.now()
      
      const generationTime = endTime - startTime
      
      expect(generationTime).toBeLessThan(2000) // <2s target
      expect(result.success).toBe(true)
      expect(result.generationTime).toBeLessThan(2000)
      
      console.log(`PDF generation time: ${generationTime.toFixed(2)}ms`)
    })
    
    test('BSM-PERF-002: Large receipt (10+ items) PDF generation under 2.5s', async () => {
      const transaction = createMockTransaction(15) // Large receipt
      
      jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValue({
        receiptNumber: 'R2024010002',
        transactionId: transaction.id!,
        items: transaction.items,
        totalAmount: transaction.totalAmount,
        paymentMethod: transaction.paymentMethod,
        createdAt: transaction.createdAt,
        salonName: 'テストサロン',
        staffName: 'テストスタッフ'
      })
      
      const startTime = performance.now()
      const result = await ReceiptService.generateReceiptPDF(transaction.id!)
      const endTime = performance.now()
      
      const generationTime = endTime - startTime
      
      // Slightly relaxed target for large receipts
      expect(generationTime).toBeLessThan(2500) // <2.5s for large receipts
      expect(result.success).toBe(true)
      
      console.log(`Large PDF generation time: ${generationTime.toFixed(2)}ms`)
    })
    
    test('BSM-PERF-003: Concurrent PDF generation maintains performance', async () => {
      const transactions = Array(3).fill(null).map(() => createMockTransaction(5))
      
      // Mock multiple transactions
      transactions.forEach((transaction, index) => {
        jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValueOnce({
          receiptNumber: `R202401000${index + 3}`,
          transactionId: transaction.id!,
          items: transaction.items,
          totalAmount: transaction.totalAmount,
          paymentMethod: transaction.paymentMethod,
          createdAt: transaction.createdAt,
          salonName: 'テストサロン',
          staffName: 'テストスタッフ'
        })
      })
      
      const startTime = performance.now()
      
      const promises = transactions.map(transaction => 
        ReceiptService.generateReceiptPDF(transaction.id!)
      )
      
      const results = await Promise.all(promises)
      const endTime = performance.now()
      
      const totalTime = endTime - startTime
      const averageTime = totalTime / transactions.length
      
      expect(averageTime).toBeLessThan(2000) // Average should still be <2s
      results.forEach(result => {
        expect(result.success).toBe(true)
      })
      
      console.log(`Concurrent PDF average time: ${averageTime.toFixed(2)}ms`)
    })
    
  })
  
  describe('Email Delivery Performance - Target: <3s', () => {
    
    test('BSM-PERF-004: Single email delivery under 3 seconds', async () => {
      const transaction = createMockTransaction(3)
      const recipientEmail = 'test@example.com'
      
      // Mock successful email delivery
      jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValue({
        receiptNumber: 'R2024010004',
        transactionId: transaction.id!,
        items: transaction.items,
        totalAmount: transaction.totalAmount,
        paymentMethod: transaction.paymentMethod,
        createdAt: transaction.createdAt,
        salonName: 'テストサロン',
        staffName: 'テストスタッフ'
      })
      
      // Mock PDF generation
      jest.spyOn(ReceiptService, 'generateReceiptPDF').mockResolvedValue({
        success: true,
        receiptUrl: 'https://example.com/receipt.pdf',
        receiptNumber: 'R2024010004',
        generationTime: 1500
      })
      
      const startTime = performance.now()
      const result = await ReceiptService.sendReceiptEmail(
        transaction.id!, 
        recipientEmail,
        '田中 太郎 様'
      )
      const endTime = performance.now()
      
      const deliveryTime = endTime - startTime
      
      expect(deliveryTime).toBeLessThan(3000) // <3s target
      expect(result.deliveryTime).toBeLessThan(3000)
      
      console.log(`Email delivery time: ${deliveryTime.toFixed(2)}ms`)
    })
    
    test('BSM-PERF-005: Email delivery with PDF attachment under 4s', async () => {
      const transaction = createMockTransaction(8)
      const recipientEmail = 'test@example.com'
      
      jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValue({
        receiptNumber: 'R2024010005',
        transactionId: transaction.id!,
        items: transaction.items,
        totalAmount: transaction.totalAmount,
        paymentMethod: transaction.paymentMethod,
        createdAt: transaction.createdAt,
        salonName: 'テストサロン',
        staffName: 'テストスタッフ'
      })
      
      // Mock slower PDF generation for larger receipt
      jest.spyOn(ReceiptService, 'generateReceiptPDF').mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 1800)) // Simulate 1.8s PDF generation
        return {
          success: true,
          receiptUrl: 'https://example.com/receipt.pdf',
          receiptNumber: 'R2024010005',
          generationTime: 1800
        }
      })
      
      const startTime = performance.now()
      await ReceiptService.sendReceiptEmail(
        transaction.id!, 
        recipientEmail,
        '鈴木 花子 様'
      )
      const endTime = performance.now()
      
      const deliveryTime = endTime - startTime
      
      // Slightly relaxed for PDF+email combination
      expect(deliveryTime).toBeLessThan(4000) // <4s for PDF+email
      
      console.log(`Email with PDF delivery time: ${deliveryTime.toFixed(2)}ms`)
    })
    
  })
  
  describe('Memory and Resource Usage', () => {
    
    test('BSM-PERF-006: Receipt generation memory usage remains stable', async () => {
      const initialMemory = process.memoryUsage()
      
      // Generate multiple receipts to test memory stability
      const transactions = Array(10).fill(null).map(() => createMockTransaction(7))
      
      transactions.forEach((transaction, index) => {
        jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValueOnce({
          receiptNumber: `R202401001${index}`,
          transactionId: transaction.id!,
          items: transaction.items,
          totalAmount: transaction.totalAmount,
          paymentMethod: transaction.paymentMethod,
          createdAt: transaction.createdAt,
          salonName: 'テストサロン',
          staffName: 'テストスタッフ'
        })
      })
      
      for (const transaction of transactions) {
        await ReceiptService.generateReceiptPDF(transaction.id!)
      }
      
      const finalMemory = process.memoryUsage()
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed
      
      // Memory increase should be reasonable (less than 50MB for 10 receipts)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024) // 50MB
      
      console.log(`Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`)
    })
    
    test('BSM-PERF-007: Cultural compliance validation is efficient', () => {
      const testTexts = [
        'お客様にご満足いただけるよう、スタッフ一同努めさせていただきます。',
        'この度はご来店いただき、ありがとうございました。',
        'またのご来店を心よりお待ちしております。'
      ]
      
      const startTime = performance.now()
      
      // Validate multiple texts multiple times
      for (let i = 0; i < 100; i++) {
        testTexts.forEach(text => {
          // Import validation function
          const { validateJapaneseCompliance } = require('../utils/culturalCompliance')
          validateJapaneseCompliance(text)
        })
      }
      
      const endTime = performance.now()
      const totalTime = endTime - startTime
      
      // Should complete 300 validations quickly
      expect(totalTime).toBeLessThan(100) // <100ms for 300 validations
      
      console.log(`Cultural validation time: ${totalTime.toFixed(2)}ms for 300 validations`)
    })
    
  })
  
  describe('Tablet Hardware Constraints', () => {
    
    test('BSM-PERF-008: Receipt display renders under 500ms on tablet', async () => {
      const transaction = createMockTransaction(5)
      
      jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValue({
        receiptNumber: 'R2024010008',
        transactionId: transaction.id!,
        items: transaction.items,
        totalAmount: transaction.totalAmount,
        paymentMethod: transaction.paymentMethod,
        createdAt: transaction.createdAt,
        salonName: 'テストサロン',
        staffName: 'テストスタッフ'
      })
      
      const startTime = performance.now()
      const receiptData = await ReceiptService.getReceiptForDisplay(transaction.id!)
      const endTime = performance.now()
      
      const renderTime = endTime - startTime
      
      expect(renderTime).toBeLessThan(500) // <500ms for display
      expect(receiptData).toBeTruthy()
      expect(receiptData?.receiptNumber).toBe('R2024010008')
      
      console.log(`Receipt display render time: ${renderTime.toFixed(2)}ms`)
    })
    
    test('BSM-PERF-009: Handles network timeout gracefully', async () => {
      const transaction = createMockTransaction(3)
      
      // Mock network timeout scenario
      jest.spyOn(TransactionService, 'generateEmailReceipt').mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 5000)) // 5s timeout
        throw new Error('Network timeout')
      })
      
      const startTime = performance.now()
      const result = await ReceiptService.generateReceiptPDF(transaction.id!)
      const endTime = performance.now()
      
      const totalTime = endTime - startTime
      
      expect(result.success).toBe(false)
      expect(result.error || '').toMatch(/(timeout|エラーが発生しました)/)
      expect(totalTime).toBeLessThan(6000) // Should timeout within reasonable time
      
      console.log(`Timeout handling time: ${totalTime.toFixed(2)}ms`)
    })
    
  })
  
  describe('Load Testing', () => {
    
    test('BSM-PERF-010: System handles peak salon hours (5 concurrent receipts)', async () => {
      const transactions = Array(5).fill(null).map(() => createMockTransaction(4))
      
      transactions.forEach((transaction, index) => {
        jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValueOnce({
          receiptNumber: `R202401002${index}`,
          transactionId: transaction.id!,
          items: transaction.items,
          totalAmount: transaction.totalAmount,
          paymentMethod: transaction.paymentMethod,
          createdAt: transaction.createdAt,
          salonName: 'テストサロン',
          staffName: 'テストスタッフ'
        })
      })
      
      const startTime = performance.now()
      
      // Simulate concurrent receipt generation during peak hours
      const promises = transactions.map(async (transaction, index) => {
        // Stagger requests slightly to simulate real usage
        await new Promise(resolve => setTimeout(resolve, index * 100))
        return ReceiptService.generateReceiptPDF(transaction.id!)
      })
      
      const results = await Promise.all(promises)
      const endTime = performance.now()
      
      const totalTime = endTime - startTime
      const averageTime = totalTime / transactions.length
      
      expect(averageTime).toBeLessThan(2500) // Average should remain reasonable
      results.forEach(result => {
        expect(result.success).toBe(true)
      })
      
      console.log(`Peak load average time: ${averageTime.toFixed(2)}ms`)
    })
    
  })
  
  describe('Error Handling Performance', () => {
    
    test('BSM-PERF-011: Error scenarios fail fast and gracefully', async () => {
      const invalidTransactionId = 'invalid-id-123'
      
      const startTime = performance.now()
      const result = await ReceiptService.generateReceiptPDF(invalidTransactionId)
      const endTime = performance.now()
      
      const errorTime = endTime - startTime
      
      expect(errorTime).toBeLessThan(1000) // Errors should fail fast <1s
      expect(result.success).toBe(false)
      expect(result.error).toBeTruthy()
      
      console.log(`Error handling time: ${errorTime.toFixed(2)}ms`)
    })
    
    test('BSM-PERF-012: Invalid email format validation is immediate', async () => {
      const invalidEmails = [
        'invalid-email',
        '@example.com',
        'test@',
        '',
        'not.an.email'
      ]
      
      for (const email of invalidEmails) {
        const startTime = performance.now()
        const result = await ReceiptService.sendReceiptEmail('test-id', email)
        const endTime = performance.now()
        
        const validationTime = endTime - startTime
        
        expect(validationTime).toBeLessThan(50) // Immediate validation <50ms
        expect(result.success).toBe(false)
        expect(result.error).toContain('メールアドレス')
      }
    })
    
  })
  
})

describe('Performance Monitoring and Alerts', () => {
  
  test('BSM-PERF-013: Performance monitoring tracks generation times', async () => {
    const transaction = createMockTransaction(6)
    
    jest.spyOn(TransactionService, 'generateEmailReceipt').mockResolvedValue({
      receiptNumber: 'R2024010013',
      transactionId: transaction.id!,
      items: transaction.items,
      totalAmount: transaction.totalAmount,
      paymentMethod: transaction.paymentMethod,
      createdAt: transaction.createdAt,
      salonName: 'テストサロン',
      staffName: 'テストスタッフ'
    })
    
    const result = await ReceiptService.generateReceiptPDF(transaction.id!)
    
    expect(result.generationTime).toBeDefined()
    expect(result.generationTime).toBeGreaterThan(0)
    expect(result.generationTime).toBeLessThan(2000)
    
    // Verify performance data is captured
    console.log(`Performance tracked: ${result.generationTime}ms`)
  })
  
  test('BSM-PERF-014: System logs performance warnings for slow operations', async () => {
    const consoleSpy = jest.spyOn(console, 'warn').mockImplementation()
    
    // Mock slow PDF generation
    jest.spyOn(ReceiptService, 'generateReceiptPDF').mockImplementation(async () => {
      await new Promise(resolve => setTimeout(resolve, 2500)) // 2.5s - over target
      return {
        success: true,
        receiptUrl: 'https://example.com/receipt.pdf',
        receiptNumber: 'R2024010014',
        generationTime: 2500
      }
    })
    
    await ReceiptService.generateReceiptPDF('test-id')
    
    // Should log performance warning
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('Receipt generation took')
    )
    expect(consoleSpy).toHaveBeenCalledWith(
      expect.stringContaining('exceeds 2s target')
    )
    
    consoleSpy.mockRestore()
  })
  
})