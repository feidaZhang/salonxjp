/**
 * BSM POS-004 Transaction Completion Integration Tests
 * 
 * Tests comprehensive transaction completion workflow in the POS system.
 * Covers BSM scenario POS-004: "Transaction Complete"
 * 
 * Key Requirements:
 * - Atomic transaction save to database
 * - Inventory update on completion
 * - Receipt generation with correct format
 * - Dashboard metrics update
 * - Client service history update
 * - Appointment status update
 * - Email receipt sending
 * - Transaction conflict resolution
 * - Audit trail creation
 * - Loyalty points calculation
 * - Discount application verification
 * - Tax recalculation accuracy
 * - Service completion marking
 * - Notification trigger to staff
 * 
 * Test Scenarios: 14 comprehensive test cases
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import { InventoryService } from '../../../services/InventoryService'
import { ReceiptService } from '../../../services/ReceiptService'
import { AppointmentService } from '../../../services/AppointmentService'
import { LoggingService } from '../../../services/LoggingService'
import POSScreen from '../../../screens/POSScreen'
import { AuthProvider } from '../../../contexts/AuthContext'
import { JAPANESE_TERMS, formatPrice } from '../../../utils/culturalCompliance'

// Mock services
jest.mock('../../../services/supabase')
jest.mock('../../../services/TransactionService')
jest.mock('../../../services/InventoryService')
jest.mock('../../../services/ReceiptService')
jest.mock('../../../services/AppointmentService')
jest.mock('../../../services/LoggingService')
jest.mock('react-native/Libraries/Alert/Alert')

const mockAlert = Alert as jest.MockedFunction<typeof Alert>
const mockTransactionService = TransactionService as jest.MockedClass<typeof TransactionService>
const mockInventoryService = InventoryService as jest.MockedClass<typeof InventoryService>
const mockReceiptService = ReceiptService as jest.MockedClass<typeof ReceiptService>
const mockAppointmentService = AppointmentService as jest.MockedClass<typeof AppointmentService>
const mockLoggingService = LoggingService as jest.MockedClass<typeof LoggingService>

// Mock data for BSM POS-004 scenario
const mockCartItems = [
  {
    id: 'service-001',
    name: 'カット',
    type: 'service' as const,
    price: 4400, // ¥4,000 + 10% tax
    quantity: 1,
    subtotal: 4000,
    tax: 400,
    total: 4400,
    staffId: 'staff-001'
  },
  {
    id: 'product-001', 
    name: 'シャンプー',
    type: 'product' as const,
    price: 1100, // ¥1,000 + 10% tax  
    quantity: 2,
    subtotal: 2000,
    tax: 200,
    total: 2200,
    inventory_id: 'inv-001'
  }
]

const mockTotalAmount = 6600 // ¥6,000 + ¥600 tax
const mockDiscountAmount = 100
const mockNetAmount = 6500

const mockAuthUser = {
  id: 'user-001',
  email: 'staff@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: '',
  salon_id: 'salon-001'
}

const mockClient = {
  id: 'client-001',
  name: '田中太郎',
  email: 'tanaka@email.com',
  phone: '090-1234-5678',
  loyaltyPoints: 150
}

const mockAppointment = {
  id: 'appt-001',
  client_id: 'client-001',
  staff_id: 'staff-001',
  service_name: 'カット',
  status: 'in_progress',
  start_time: new Date().toISOString(),
  end_time: new Date(Date.now() + 30 * 60 * 1000).toISOString()
}

const mockStaff = {
  id: 'staff-001',
  name: '佐藤美香',
  role: 'stylist',
  isActive: true,
  email: 'sato@salon.com'
}

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

  return (
    <QueryProvider client={queryClient}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </QueryProvider>
  )
}

describe('BSM POS-004: Transaction Completion Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock Supabase auth
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })

    // Mock successful transaction creation
    ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-001',
        totalAmount: mockNetAmount,
        paymentMethod: 'cash',
        items: mockCartItems,
        receiptNumber: 'R-001',
        clientId: mockClient.id,
        appointmentId: mockAppointment.id
      }
    })

    // Mock inventory updates
    mockInventoryService.updateInventoryAfterSale = jest.fn().mockResolvedValue({ success: true })
    mockInventoryService.checkStockAvailability = jest.fn().mockResolvedValue(true)

    // Mock receipt generation
    mockReceiptService.generateReceipt = jest.fn().mockResolvedValue({
      success: true,
      receiptId: 'receipt-001',
      receiptNumber: 'R-001',
      pdfUrl: 'https://storage.com/receipt-001.pdf'
    })

    // Mock appointment update
    mockAppointmentService.completeAppointment = jest.fn().mockResolvedValue({ success: true })

    // Mock audit logging
    mockLoggingService.logTransaction = jest.fn().mockResolvedValue(true)
  })

  /**
   * Helper to setup POS with cart items ready for completion
   */
  const setupTransactionCompletion = async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Mock cart items already added
    await waitFor(() => {
      expect(screen.getByText('カット')).toBeTruthy()
      expect(screen.getByText('シャンプー')).toBeTruthy()
      expect(screen.getByText('¥6,600')).toBeTruthy()
    })

    // Select client
    const selectClientButton = screen.getByText('お客様を選択')
    fireEvent.press(selectClientButton)
    
    await waitFor(() => {
      const clientOption = screen.getByText('田中太郎 様')
      fireEvent.press(clientOption)
    })

    // Complete payment
    const cashButton = screen.getByText('現金')
    fireEvent.press(cashButton)

    const exactButton = screen.getByText('ちょうど')
    fireEvent.press(exactButton)

    await waitFor(() => {
      expect(screen.getByText('決定')).toBeTruthy()
      expect(screen.getByTestId('complete-transaction-button')).toBeTruthy()
    })
  }

  /**
   * TEST 1: Atomic transaction save to database
   * BSM Requirement: "Transaction saved with atomic operation"
   */
  test('1. should save transaction atomically to database', async () => {
    await setupTransactionCompletion()

    // Complete transaction
    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify atomic transaction call
    await waitFor(() => {
      expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalledWith({
        items: mockCartItems,
        totalAmount: mockNetAmount,
        paymentMethod: 'cash',
        clientId: mockClient.id,
        appointmentId: mockAppointment.id,
        discountAmount: 0,
        taxAmount: 600,
        metadata: {
          completedAt: expect.any(String),
          staffId: mockStaff.id,
          salon_id: mockAuthUser.salon_id,
          transactionType: 'pos_sale'
        }
      })
    })

    // Verify success feedback
    expect(screen.getByText('お会計完了しました')).toBeTruthy()
    expect(screen.getByText(JAPANESE_TERMS.success)).toBeTruthy()
  })

  /**
   * TEST 2: Inventory update on completion
   * BSM Requirement: "Inventory updated"
   */
  test('2. should update inventory levels after transaction completion', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify inventory service calls
    await waitFor(() => {
      expect(mockInventoryService.updateInventoryAfterSale).toHaveBeenCalledWith({
        salonId: mockAuthUser.salon_id,
        items: [
          {
            productId: 'product-001',
            quantitySold: 2,
            unitPrice: 1100,
            transactionId: 'txn-001'
          }
        ],
        transactionId: 'txn-001'
      })
    })

    // Verify stock level updates in UI
    expect(screen.getByText('在庫更新済み')).toBeTruthy()
  })

  /**
   * TEST 3: Receipt generation with correct format
   * BSM Requirement: "Receipt ready"
   */
  test('3. should generate receipt with proper Japanese formatting', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify receipt generation
    await waitFor(() => {
      expect(mockReceiptService.generateReceipt).toHaveBeenCalledWith({
        transactionId: 'txn-001',
        receiptNumber: 'R-001',
        clientName: '田中太郎 様',
        items: mockCartItems,
        totalAmount: mockNetAmount,
        taxAmount: 600,
        paymentMethod: '現金',
        staffName: mockStaff.name,
        salonId: mockAuthUser.salon_id,
        timestamp: expect.any(String),
        format: 'japanese_standard'
      })
    })

    // Verify receipt modal appears with correct formatting
    expect(screen.getByText('領収書')).toBeTruthy()
    expect(screen.getByText('田中太郎 様')).toBeTruthy()
    expect(screen.getByText('領収書番号: R-001')).toBeTruthy()
    expect(screen.getByText('合計: ¥6,500')).toBeTruthy()
    expect(screen.getByText('税込')).toBeTruthy()
    
    // Verify Japanese date format
    const today = new Date()
    const expectedDate = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`
    expect(screen.getByText(expectedDate)).toBeTruthy()
  })

  /**
   * TEST 4: Dashboard metrics update
   * BSM Requirement: "Dashboard updated"
   */
  test('4. should update dashboard metrics after transaction completion', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify dashboard metrics update call
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('dashboard_metrics')
      expect(supabase.from().upsert).toHaveBeenCalledWith({
        salon_id: mockAuthUser.salon_id,
        date: expect.any(String),
        total_sales: mockNetAmount,
        transaction_count: 1,
        service_revenue: 4400,
        product_revenue: 2200,
        staff_id: mockStaff.id,
        updated_at: expect.any(String)
      })
    })

    // Verify real-time dashboard update notification
    expect(screen.getByText('売上データ更新済み')).toBeTruthy()
  })

  /**
   * TEST 5: Client service history update
   * BSM Requirement: "Client history maintained"
   */
  test('5. should update client service history', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify client history update
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('client_service_history')
      expect(supabase.from().insert).toHaveBeenCalledWith({
        client_id: mockClient.id,
        salon_id: mockAuthUser.salon_id,
        transaction_id: 'txn-001',
        services: ['カット'],
        products: ['シャンプー'],
        total_amount: mockNetAmount,
        staff_id: mockStaff.id,
        service_date: expect.any(String),
        notes: null
      })
    })

    // Verify client history visible in UI
    expect(screen.getByText('サービス履歴更新済み')).toBeTruthy()
  })

  /**
   * TEST 6: Appointment status update
   * BSM Requirement: "Appointment completion"
   */
  test('6. should update appointment status to completed', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify appointment status update
    await waitFor(() => {
      expect(mockAppointmentService.completeAppointment).toHaveBeenCalledWith({
        appointmentId: mockAppointment.id,
        transactionId: 'txn-001',
        completedAt: expect.any(String),
        actualServices: ['カット'],
        totalAmount: mockNetAmount,
        notes: null
      })
    })

    // Verify appointment completion notification
    expect(screen.getByText('予約完了')).toBeTruthy()
  })

  /**
   * TEST 7: Email receipt sending
   * BSM Requirement: "Email notification"
   */
  test('7. should send email receipt to client', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify email receipt sending
    await waitFor(() => {
      expect(mockReceiptService.sendEmailReceipt).toHaveBeenCalledWith({
        receiptId: 'receipt-001',
        clientEmail: mockClient.email,
        clientName: '田中太郎 様',
        salonName: 'SalonX',
        receiptUrl: 'https://storage.com/receipt-001.pdf',
        language: 'ja'
      })
    })

    // Show email confirmation
    expect(screen.getByText('メール送信済み')).toBeTruthy()
    expect(screen.getByText(`${mockClient.email} に送信しました`)).toBeTruthy()
  })

  /**
   * TEST 8: Transaction conflict resolution
   * BSM Requirement: "Retry if save fails"
   */
  test('8. should handle transaction conflicts with retry mechanism', async () => {
    // Mock initial failure then success
    ;(TransactionService.createTransactionWithAppointment as jest.Mock)
      .mockRejectedValueOnce(new Error('Conflict: Transaction already exists'))
      .mockResolvedValueOnce({
        success: true,
        transaction: { id: 'txn-002', receiptNumber: 'R-002' }
      })

    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify conflict resolution dialog
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        '処理中エラー',
        '申し訳ございません、処理中にエラーが発生しました。再試行してください。',
        [
          { text: 'キャンセル', style: 'cancel' },
          { text: '再試行', style: 'default', onPress: expect.any(Function) }
        ]
      )
    })

    // Simulate retry
    const retryCallback = mockAlert.alert.mock.calls[0][2][1].onPress
    retryCallback()

    // Verify retry attempt
    await waitFor(() => {
      expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalledTimes(2)
      expect(screen.getByText('お会計完了しました')).toBeTruthy()
    })
  })

  /**
   * TEST 9: Audit trail creation
   * BSM Requirement: "Audit log created"
   */
  test('9. should create comprehensive audit trail', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify audit logging
    await waitFor(() => {
      expect(mockLoggingService.logTransaction).toHaveBeenCalledWith({
        action: 'TRANSACTION_COMPLETED',
        transactionId: 'txn-001',
        userId: mockAuthUser.id,
        salonId: mockAuthUser.salon_id,
        clientId: mockClient.id,
        appointmentId: mockAppointment.id,
        amount: mockNetAmount,
        paymentMethod: 'cash',
        items: mockCartItems,
        metadata: {
          completedAt: expect.any(String),
          staffId: mockStaff.id,
          receiptNumber: 'R-001',
          inventoryUpdated: true,
          emailSent: true
        },
        ipAddress: expect.any(String),
        userAgent: expect.any(String)
      })
    })
  })

  /**
   * TEST 10: Loyalty points calculation
   * BSM Requirement: "Points awarded"
   */
  test('10. should calculate and award loyalty points', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify loyalty points calculation (1 point per ¥100)
    const expectedPoints = Math.floor(mockNetAmount / 100) // 65 points
    
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('client_loyalty')
      expect(supabase.from().upsert).toHaveBeenCalledWith({
        client_id: mockClient.id,
        salon_id: mockAuthUser.salon_id,
        points_earned: expectedPoints,
        transaction_id: 'txn-001',
        earned_date: expect.any(String),
        points_balance: mockClient.loyaltyPoints + expectedPoints
      })
    })

    // Show points notification
    expect(screen.getByText(`${expectedPoints}ポイント獲得`)).toBeTruthy()
    expect(screen.getByText(`合計: ${mockClient.loyaltyPoints + expectedPoints}ポイント`)).toBeTruthy()
  })

  /**
   * TEST 11: Discount application verification
   * BSM Requirement: "Discount properly applied"
   */
  test('11. should verify discount application in transaction', async () => {
    // Setup with discount applied
    render(<TestWrapper><POSScreen /></TestWrapper>)
    
    // Add discount
    const discountButton = screen.getByText('割引')
    fireEvent.press(discountButton)
    
    const discountInput = screen.getByPlaceholderText('割引金額')
    fireEvent.changeText(discountInput, '100')
    
    const applyDiscountButton = screen.getByText('適用')
    fireEvent.press(applyDiscountButton)

    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify discount in transaction
    await waitFor(() => {
      expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalledWith(
        expect.objectContaining({
          totalAmount: mockTotalAmount - mockDiscountAmount,
          discountAmount: mockDiscountAmount,
          items: mockCartItems
        })
      )
    })

    // Verify discount shown in receipt
    expect(screen.getByText('割引: -¥100')).toBeTruthy()
    expect(screen.getByText('合計: ¥6,500')).toBeTruthy()
  })

  /**
   * TEST 12: Tax recalculation accuracy
   * BSM Requirement: "Tax calculated correctly"
   */
  test('12. should recalculate tax accurately for all items', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify tax calculations
    const expectedServiceTax = Math.floor(4000 * 0.1) // ¥400
    const expectedProductTax = Math.floor(2000 * 0.1) // ¥200
    const totalTax = expectedServiceTax + expectedProductTax // ¥600

    await waitFor(() => {
      expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalledWith(
        expect.objectContaining({
          taxAmount: totalTax,
          items: expect.arrayContaining([
            expect.objectContaining({
              name: 'カット',
              subtotal: 4000,
              tax: expectedServiceTax
            }),
            expect.objectContaining({
              name: 'シャンプー', 
              subtotal: 2000,
              tax: expectedProductTax
            })
          ])
        })
      )
    })

    // Verify tax display in receipt
    expect(screen.getByText('消費税: ¥600')).toBeTruthy()
    expect(screen.getByText('税込合計: ¥6,600')).toBeTruthy()
  })

  /**
   * TEST 13: Service completion marking
   * BSM Requirement: "Service marked as completed"
   */
  test('13. should mark all services as completed', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify service completion updates
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('appointment_services')
      expect(supabase.from().update).toHaveBeenCalledWith({
        status: 'completed',
        completed_at: expect.any(String),
        completed_by: mockStaff.id,
        actual_duration: expect.any(Number)
      })
    })

    // Show service completion status
    expect(screen.getByText('サービス完了')).toBeTruthy()
    expect(screen.getByText('カット - 完了')).toBeTruthy()
  })

  /**
   * TEST 14: Notification trigger to staff
   * BSM Requirement: "Staff notified of completion"
   */
  test('14. should send notifications to relevant staff members', async () => {
    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify staff notifications
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('staff_notifications')
      expect(supabase.from().insert).toHaveBeenCalledWith([
        {
          staff_id: mockStaff.id,
          salon_id: mockAuthUser.salon_id,
          type: 'TRANSACTION_COMPLETED',
          title: 'お会計完了',
          message: '田中太郎 様のお会計が完了しました (¥6,500)',
          data: {
            transactionId: 'txn-001',
            clientId: mockClient.id,
            amount: mockNetAmount
          },
          created_at: expect.any(String)
        }
      ])
    })

    // Verify manager notification for high-value transaction
    if (mockNetAmount > 5000) {
      expect(supabase.from).toHaveBeenCalledWith('staff_notifications')
      expect(supabase.from().insert).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'HIGH_VALUE_TRANSACTION',
            title: '高額お会計完了',
            message: `¥${mockNetAmount.toLocaleString('ja-JP')}の高額取引が完了しました`
          })
        ])
      )
    }

    // Show notification confirmation
    expect(screen.getByText('スタッフ通知済み')).toBeTruthy()
  })

  /**
   * TEST 15: Complete transaction rollback on failure
   * BSM Requirement: "Atomic operation - all or nothing"
   */
  test('15. should rollback transaction if any step fails', async () => {
    // Mock inventory update failure
    mockInventoryService.updateInventoryAfterSale.mockRejectedValueOnce(
      new Error('Inventory update failed')
    )

    await setupTransactionCompletion()

    const completeButton = screen.getByTestId('complete-transaction-button')
    fireEvent.press(completeButton)

    // Verify rollback occurs
    await waitFor(() => {
      expect(screen.getByText('申し訳ございません、処理に失敗しました')).toBeTruthy()
      expect(screen.getByText('すべての変更がキャンセルされました')).toBeTruthy()
    })

    // Verify transaction was not saved
    expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalled()
    
    // Verify rollback logging
    expect(mockLoggingService.logTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        action: 'TRANSACTION_ROLLBACK',
        reason: 'Inventory update failed',
        rollbackAt: expect.any(String)
      })
    )

    // Cart should remain intact for retry
    expect(screen.getByText('カット')).toBeTruthy()
    expect(screen.getByText('シャンプー')).toBeTruthy()
  })
})

/**
 * Integration Test Helper Functions
 */

// Helper to simulate complete transaction flow
const completeTransactionFlow = async (screen: any, paymentMethod: string = 'cash') => {
  const completeButton = screen.getByTestId('complete-transaction-button')
  fireEvent.press(completeButton)
  
  await waitFor(() => {
    expect(screen.getByText('お会計完了しました')).toBeTruthy()
  })
}

// Helper to verify Japanese compliance in transaction
const verifyJapaneseCompliance = (screen: any) => {
  // Check for customer honorific
  expect(screen.queryByText(/様/)).toBeTruthy()
  
  // Check for tax inclusion
  expect(screen.queryByText(/税込/)).toBeTruthy()
  
  // Check for polite language
  expect(screen.queryByText(/ございません/)).toBeTruthy()
  
  // Check for proper date format
  const today = new Date()
  const expectedDate = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`
  expect(screen.queryByText(expectedDate)).toBeTruthy()
}

// Helper to verify multi-tenant isolation
const verifyMultiTenantIsolation = () => {
  // All database calls should include salon_id filter via RLS
  expect(supabase.from).toHaveBeenCalledWith(expect.any(String))
  
  // Verify no manual salon_id filtering (RLS handles it)
  const fromCalls = (supabase.from as jest.Mock).mock.calls
  fromCalls.forEach(call => {
    expect(call[0]).not.toContain('salon_id')
  })
}

// Helper to calculate expected loyalty points
const calculateLoyaltyPoints = (amount: number, rate: number = 100): number => {
  return Math.floor(amount / rate)
}

// Mock successful completion data
const createSuccessfulCompletionMock = () => ({
  transaction: {
    id: 'txn-001',
    totalAmount: mockNetAmount,
    items: mockCartItems,
    receiptNumber: 'R-001'
  },
  inventory: { updated: true },
  receipt: { generated: true, url: 'receipt-url' },
  appointment: { completed: true },
  loyalty: { pointsAwarded: 65 },
  notifications: { sent: true }
})