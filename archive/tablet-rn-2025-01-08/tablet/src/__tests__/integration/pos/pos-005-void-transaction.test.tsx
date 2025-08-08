/**
 * BSM POS-005 Void Transaction Integration Tests
 * 
 * Tests comprehensive transaction void workflow in the POS system.
 * Covers BSM scenario POS-005: "Void Transaction"
 * 
 * Key Requirements:
 * - Manager PIN requirement
 * - Void reason requirement
 * - Inventory restoration
 * - Cash drawer adjustment
 * - Receipt void marking
 * - Time limit enforcement (24 hours)
 * - Partial void handling
 * - Void reporting
 * - Audit log creation
 * - Double void prevention
 * - Service reversal
 * - Appointment reopening
 * - Client history update
 * - Staff metrics adjustment
 * - Dashboard reflection
 * - Notification to manager
 * 
 * Test Scenarios: 16 comprehensive test cases
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import { InventoryService } from '../../../services/InventoryService'
import { CashDrawerService } from '../../../services/CashDrawerService'
import { AppointmentService } from '../../../services/AppointmentService'
import { LoggingService } from '../../../services/LoggingService'
import POSScreen from '../../../screens/POSScreen'
import { AuthProvider } from '../../../contexts/AuthContext'
import { JAPANESE_TERMS } from '../../../utils/culturalCompliance'

// Mock services
jest.mock('../../../services/supabase')
jest.mock('../../../services/TransactionService')
jest.mock('../../../services/InventoryService')
jest.mock('../../../services/CashDrawerService')
jest.mock('../../../services/AppointmentService')
jest.mock('../../../services/LoggingService')
jest.mock('react-native/Libraries/Alert/Alert')

const mockAlert = Alert as jest.MockedFunction<typeof Alert>
const mockTransactionService = TransactionService as jest.MockedClass<typeof TransactionService>
const mockInventoryService = InventoryService as jest.MockedClass<typeof InventoryService>
const mockCashDrawerService = CashDrawerService as jest.MockedClass<typeof CashDrawerService>
const mockAppointmentService = AppointmentService as jest.MockedClass<typeof AppointmentService>
const mockLoggingService = LoggingService as jest.MockedClass<typeof LoggingService>

// Mock data for BSM POS-005 scenario
const mockCompletedTransaction = {
  id: 'txn-001',
  receiptNumber: 'R-001',
  totalAmount: 6500,
  paymentMethod: 'cash',
  clientId: 'client-001',
  appointmentId: 'appt-001',
  staffId: 'staff-001',
  salonId: 'salon-001',
  completedAt: new Date().toISOString(),
  status: 'completed',
  items: [
    {
      id: 'service-001',
      name: 'カット',
      type: 'service' as const,
      price: 4400,
      quantity: 1,
      staffId: 'staff-001'
    },
    {
      id: 'product-001',
      name: 'シャンプー',
      type: 'product' as const,
      price: 2200,
      quantity: 2,
      inventory_id: 'inv-001'
    }
  ]
}

const mockOldTransaction = {
  ...mockCompletedTransaction,
  id: 'txn-old',
  completedAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString() // 25 hours ago
}

const mockManagerUser = {
  id: 'manager-001',
  email: 'manager@salon.com',
  role: 'manager',
  salon_id: 'salon-001',
  pin: '1234'
}

const mockStaffUser = {
  id: 'staff-001',
  email: 'staff@salon.com',
  role: 'staff',
  salon_id: 'salon-001'
}

const mockClient = {
  id: 'client-001',
  name: '田中太郎',
  email: 'tanaka@email.com',
  loyaltyPoints: 215 // Had 150, gained 65 from transaction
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

describe('BSM POS-005: Void Transaction Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock Supabase auth - default to staff user
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockStaffUser },
      error: null
    })

    // Mock transaction lookup
    ;(TransactionService.getTransaction as jest.Mock).mockResolvedValue(mockCompletedTransaction)

    // Mock void transaction success
    ;(TransactionService.voidTransaction as jest.Mock).mockResolvedValue({
      success: true,
      voidedTransaction: {
        ...mockCompletedTransaction,
        status: 'voided',
        voidedAt: new Date().toISOString(),
        voidReason: 'Test void reason',
        voidedBy: mockManagerUser.id
      }
    })

    // Mock inventory restoration
    mockInventoryService.restoreInventoryAfterVoid = jest.fn().mockResolvedValue({ success: true })

    // Mock cash drawer adjustment
    mockCashDrawerService.prototype.adjustForVoid = jest.fn().mockResolvedValue({ success: true })

    // Mock appointment reopening
    mockAppointmentService.reopenAppointment = jest.fn().mockResolvedValue({ success: true })

    // Mock logging
    mockLoggingService.logTransactionVoid = jest.fn().mockResolvedValue(true)
  })

  /**
   * Helper to setup void transaction scenario
   */
  const setupVoidTransaction = async (transaction = mockCompletedTransaction) => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Navigate to transaction history
    const historyButton = screen.getByText('取引履歴')
    fireEvent.press(historyButton)

    // Find and select transaction to void
    await waitFor(() => {
      expect(screen.getByText(`領収書番号: ${transaction.receiptNumber}`)).toBeTruthy()
    })

    const transactionItem = screen.getByTestId(`transaction-${transaction.id}`)
    fireEvent.press(transactionItem)

    // Press void button
    const voidButton = screen.getByText('取引取消')
    fireEvent.press(voidButton)
  }

  /**
   * TEST 1: Manager PIN requirement
   * BSM Requirement: "Requires password"
   */
  test('1. should require manager PIN for void authorization', async () => {
    await setupVoidTransaction()

    // Verify PIN entry modal appears
    await waitFor(() => {
      expect(screen.getByText('管理者認証が必要です')).toBeTruthy()
      expect(screen.getByText('取引を取り消すには管理者PINを入力してください')).toBeTruthy()
      expect(screen.getByPlaceholderText('管理者PIN')).toBeTruthy()
    })

    // Enter incorrect PIN
    const pinInput = screen.getByPlaceholderText('管理者PIN')
    fireEvent.changeText(pinInput, '0000')
    
    const submitButton = screen.getByText('認証')
    fireEvent.press(submitButton)

    // Verify rejection
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        'エラー',
        '申し訳ございません、PINが正しくありません',
        [{ text: 'OK', style: 'default' }]
      )
    })

    // Clear and enter correct PIN
    fireEvent.changeText(pinInput, '1234')
    fireEvent.press(submitButton)

    // Verify PIN validation service call
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('staff')
      expect(supabase.from().select).toHaveBeenCalledWith('id, role, pin')
      expect(supabase.from().eq).toHaveBeenCalledWith('salon_id', mockStaffUser.salon_id)
      expect(supabase.from().eq).toHaveBeenCalledWith('role', 'manager')
      expect(supabase.from().eq).toHaveBeenCalledWith('pin', '1234')
    })
  })

  /**
   * TEST 2: Void reason requirement
   * BSM Requirement: "Reason required"
   */
  test('2. should require void reason before processing', async () => {
    // Mock manager auth
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Skip PIN (manager already authenticated)
    // Verify reason entry modal appears
    await waitFor(() => {
      expect(screen.getByText('取消理由を選択してください')).toBeTruthy()
    })

    // Verify predefined reasons
    expect(screen.getByText('金額間違い')).toBeTruthy()
    expect(screen.getByText('サービス不満足')).toBeTruthy()
    expect(screen.getByText('システムエラー')).toBeTruthy()
    expect(screen.getByText('お客様都合')).toBeTruthy()
    expect(screen.getByText('その他')).toBeTruthy()

    // Try to proceed without reason
    const proceedButton = screen.getByText('取消実行')
    expect(proceedButton.props.accessibilityState?.disabled).toBeTruthy()

    // Select reason
    const reasonButton = screen.getByText('金額間違い')
    fireEvent.press(reasonButton)

    // Add optional custom note
    const noteInput = screen.getByPlaceholderText('詳細理由（任意）')
    fireEvent.changeText(noteInput, 'カット料金を間違えました')

    // Now proceed button should be enabled
    await waitFor(() => {
      expect(proceedButton.props.accessibilityState?.disabled).toBeFalsy()
    })
  })

  /**
   * TEST 3: Inventory restoration
   * BSM Requirement: "Inventory restored"
   */
  test('3. should restore inventory levels after void', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('金額間違い')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify inventory restoration call
    await waitFor(() => {
      expect(mockInventoryService.restoreInventoryAfterVoid).toHaveBeenCalledWith({
        salonId: mockCompletedTransaction.salonId,
        items: [
          {
            productId: 'product-001',
            quantity: 2, // Restore 2 shampoo units
            unitPrice: 1100,
            transactionId: mockCompletedTransaction.id
          }
        ],
        voidTransactionId: mockCompletedTransaction.id,
        reason: '金額間違い'
      })
    })

    // Verify inventory restoration confirmation
    expect(screen.getByText('在庫復元完了')).toBeTruthy()
    expect(screen.getByText('シャンプー: +2個')).toBeTruthy()
  })

  /**
   * TEST 4: Cash drawer adjustment
   * BSM Requirement: "Cash drawer adjustment"
   */
  test('4. should adjust cash drawer for voided cash transaction', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('システムエラー')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify cash drawer adjustment
    await waitFor(() => {
      expect(mockCashDrawerService.prototype.adjustForVoid).toHaveBeenCalledWith({
        transactionId: mockCompletedTransaction.id,
        amount: mockCompletedTransaction.totalAmount,
        paymentMethod: 'cash',
        voidReason: 'システムエラー',
        adjustmentType: 'VOID_REFUND'
      })
    })

    // Show cash adjustment instruction
    expect(screen.getByText('レジ調整が必要です')).toBeTruthy()
    expect(screen.getByText('現金を¥6,500お客様にお返しください')).toBeTruthy()
  })

  /**
   * TEST 5: Receipt void marking
   * BSM Requirement: "Receipt void marking"
   */
  test('5. should mark original receipt as voided', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('お客様都合')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify receipt void marking
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('receipts')
      expect(supabase.from().update).toHaveBeenCalledWith({
        status: 'voided',
        void_reason: 'お客様都合',
        voided_at: expect.any(String),
        voided_by: mockManagerUser.id,
        void_receipt_number: expect.stringMatching(/V-R-001-\d+/)
      })
    })

    // Generate void receipt
    expect(screen.getByText('取消領収書発行')).toBeTruthy()
    expect(screen.getByText('元の領収書: R-001')).toBeTruthy()
    expect(screen.getByText('取消領収書番号')).toBeTruthy()
  })

  /**
   * TEST 6: Time limit enforcement (24 hours)
   * BSM Requirement: "Within same day"
   */
  test('6. should enforce 24-hour time limit for voids', async () => {
    await setupVoidTransaction(mockOldTransaction)

    // Verify time limit error
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        '取消期限超過',
        '申し訳ございません、この取引は24時間を超過しているため取消できません',
        [{ text: '了解', style: 'default' }]
      )
    })

    // Verify void button is disabled for old transactions
    const voidButton = screen.getByText('取引取消')
    expect(voidButton.props.accessibilityState?.disabled).toBeTruthy()

    // Show time limit info
    expect(screen.getByText('取消期限: 24時間以内')).toBeTruthy()
    expect(screen.getByText('この取引は期限を過ぎています')).toBeTruthy()
  })

  /**
   * TEST 7: Partial void handling
   * BSM Requirement: "Partial void support"
   */
  test('7. should support partial void of transaction items', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Select partial void option
    const partialVoidOption = screen.getByText('一部取消')
    fireEvent.press(partialVoidOption)

    // Show items selection
    await waitFor(() => {
      expect(screen.getByText('取消対象を選択してください')).toBeTruthy()
    })

    // Select only shampoo for void
    const shampooItem = screen.getByTestId('void-item-product-001')
    fireEvent.press(shampooItem)

    // Verify partial amount calculation
    expect(screen.getByText('一部取消金額: ¥2,200')).toBeTruthy()
    expect(screen.getByText('返金予定額: ¥2,200')).toBeTruthy()

    // Select reason and proceed
    const reasonButton = screen.getByText('サービス不満足')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('一部取消実行')
    fireEvent.press(proceedButton)

    // Verify partial void call
    await waitFor(() => {
      expect(TransactionService.voidTransaction).toHaveBeenCalledWith({
        transactionId: mockCompletedTransaction.id,
        voidType: 'partial',
        items: ['product-001'],
        amount: 2200,
        reason: 'サービス不満足',
        voidedBy: mockManagerUser.id
      })
    })
  })

  /**
   * TEST 8: Void reporting
   * BSM Requirement: "Void reporting"
   */
  test('8. should generate void transaction report', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('金額間違い')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify void report creation
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('void_reports')
      expect(supabase.from().insert).toHaveBeenCalledWith({
        salon_id: mockCompletedTransaction.salonId,
        transaction_id: mockCompletedTransaction.id,
        original_amount: mockCompletedTransaction.totalAmount,
        void_amount: mockCompletedTransaction.totalAmount,
        void_reason: '金額間違い',
        voided_by: mockManagerUser.id,
        voided_at: expect.any(String),
        original_receipt_number: mockCompletedTransaction.receiptNumber,
        void_receipt_number: expect.any(String),
        client_id: mockCompletedTransaction.clientId,
        staff_id: mockCompletedTransaction.staffId
      })
    })

    // Show void report confirmation
    expect(screen.getByText('取消レポート作成済み')).toBeTruthy()
  })

  /**
   * TEST 9: Audit log creation
   * BSM Requirement: "Audit log created"
   */
  test('9. should create detailed audit log for void transaction', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('システムエラー')
    fireEvent.press(reasonButton)

    const noteInput = screen.getByPlaceholderText('詳細理由（任意）')
    fireEvent.changeText(noteInput, 'POSシステムに不具合が発生')

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify audit log creation
    await waitFor(() => {
      expect(mockLoggingService.logTransactionVoid).toHaveBeenCalledWith({
        action: 'TRANSACTION_VOIDED',
        transactionId: mockCompletedTransaction.id,
        originalAmount: mockCompletedTransaction.totalAmount,
        voidReason: 'システムエラー',
        voidNote: 'POSシステムに不具合が発生',
        voidedBy: mockManagerUser.id,
        voidedAt: expect.any(String),
        affectedItems: mockCompletedTransaction.items,
        inventoryRestored: true,
        cashAdjusted: true,
        clientNotified: true,
        metadata: {
          originalReceiptNumber: mockCompletedTransaction.receiptNumber,
          voidReceiptNumber: expect.any(String),
          clientId: mockCompletedTransaction.clientId,
          appointmentId: mockCompletedTransaction.appointmentId
        }
      })
    })
  })

  /**
   * TEST 10: Double void prevention
   * BSM Requirement: "Double void prevention"
   */
  test('10. should prevent double void of same transaction', async () => {
    // Mock already voided transaction
    const voidedTransaction = {
      ...mockCompletedTransaction,
      status: 'voided',
      voidedAt: new Date().toISOString()
    }
    ;(TransactionService.getTransaction as jest.Mock).mockResolvedValue(voidedTransaction)

    await setupVoidTransaction(voidedTransaction)

    // Verify void prevention
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        '取消済み取引',
        'この取引は既に取り消されています',
        [{ text: '了解', style: 'default' }]
      )
    })

    // Verify void button is disabled
    const voidButton = screen.getByText('取引取消')
    expect(voidButton.props.accessibilityState?.disabled).toBeTruthy()

    // Show void status
    expect(screen.getByText('ステータス: 取消済み')).toBeTruthy()
    expect(screen.getByText(`取消日時: ${new Date(voidedTransaction.voidedAt).toLocaleDateString('ja-JP')}`)).toBeTruthy()
  })

  /**
   * TEST 11: Service reversal
   * BSM Requirement: "Service reversal"
   */
  test('11. should reverse completed services after void', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('サービス不満足')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify service reversal
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('appointment_services')
      expect(supabase.from().update).toHaveBeenCalledWith({
        status: 'cancelled',
        cancelled_at: expect.any(String),
        cancellation_reason: 'transaction_voided'
      })
    })

    // Show service reversal confirmation
    expect(screen.getByText('サービス取消完了')).toBeTruthy()
    expect(screen.getByText('カット - 取消済み')).toBeTruthy()
  })

  /**
   * TEST 12: Appointment reopening
   * BSM Requirement: "Appointment reopening"
   */
  test('12. should reopen appointment after transaction void', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('お客様都合')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify appointment reopening
    await waitFor(() => {
      expect(mockAppointmentService.reopenAppointment).toHaveBeenCalledWith({
        appointmentId: mockCompletedTransaction.appointmentId,
        reason: 'transaction_voided',
        reopenedBy: mockManagerUser.id,
        reopenedAt: expect.any(String),
        notes: 'Transaction voided - appointment available for rebooking'
      })
    })

    // Show appointment status update
    expect(screen.getByText('予約再オープン完了')).toBeTruthy()
    expect(screen.getByText('予約ステータス: 利用可能')).toBeTruthy()
  })

  /**
   * TEST 13: Client history update
   * BSM Requirement: "Client history update"
   */
  test('13. should update client service history after void', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('システムエラー')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify client history void entry
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('client_service_history')
      expect(supabase.from().insert).toHaveBeenCalledWith({
        client_id: mockCompletedTransaction.clientId,
        salon_id: mockCompletedTransaction.salonId,
        transaction_id: mockCompletedTransaction.id,
        action_type: 'VOID',
        services: ['カット'],
        products: ['シャンプー'],
        original_amount: mockCompletedTransaction.totalAmount,
        void_reason: 'システムエラー',
        voided_by: mockManagerUser.id,
        voided_at: expect.any(String)
      })
    })

    // Update loyalty points (reverse)
    expect(supabase.from).toHaveBeenCalledWith('client_loyalty')
    expect(supabase.from().update).toHaveBeenCalledWith({
      points_balance: mockClient.loyaltyPoints - 65, // Remove earned points
      last_void_adjustment: -65,
      updated_at: expect.any(String)
    })
  })

  /**
   * TEST 14: Staff metrics adjustment
   * BSM Requirement: "Staff metrics adjustment"
   */
  test('14. should adjust staff performance metrics after void', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('金額間違い')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify staff metrics adjustment
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('staff_metrics')
      expect(supabase.from().upsert).toHaveBeenCalledWith({
        staff_id: mockCompletedTransaction.staffId,
        salon_id: mockCompletedTransaction.salonId,
        date: expect.any(String),
        total_sales: -mockCompletedTransaction.totalAmount, // Negative adjustment
        void_count: 1,
        void_amount: mockCompletedTransaction.totalAmount,
        transaction_count: -1, // Negative adjustment
        updated_at: expect.any(String)
      })
    })

    // Show staff metrics update
    expect(screen.getByText('スタッフ売上調整済み')).toBeTruthy()
  })

  /**
   * TEST 15: Dashboard reflection
   * BSM Requirement: "Dashboard reflection"
   */
  test('15. should reflect void in dashboard metrics', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('サービス不満足')
    fireEvent.press(reasonButton)

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify dashboard metrics update
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('dashboard_metrics')
      expect(supabase.from().upsert).toHaveBeenCalledWith({
        salon_id: mockCompletedTransaction.salonId,
        date: expect.any(String),
        total_sales: -mockCompletedTransaction.totalAmount,
        void_count: 1,
        void_amount: mockCompletedTransaction.totalAmount,
        transaction_count: -1,
        service_revenue: -4400,
        product_revenue: -2200,
        updated_at: expect.any(String)
      })
    })

    // Verify real-time dashboard notification
    expect(supabase.channel).toHaveBeenCalledWith('dashboard_updates')
    expect(screen.getByText('ダッシュボード更新済み')).toBeTruthy()
  })

  /**
   * TEST 16: Notification to manager
   * BSM Requirement: "Notification to manager"
   */
  test('16. should send notification to salon manager about void', async () => {
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    await setupVoidTransaction()

    // Complete void process
    const reasonButton = screen.getByText('お客様都合')
    fireEvent.press(reasonButton)

    const noteInput = screen.getByPlaceholderText('詳細理由（任意）')
    fireEvent.changeText(noteInput, 'お客様がサービスに満足されず')

    const proceedButton = screen.getByText('取消実行')
    fireEvent.press(proceedButton)

    // Verify manager notification
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('staff_notifications')
      expect(supabase.from().insert).toHaveBeenCalledWith([
        {
          staff_id: mockManagerUser.id,
          salon_id: mockCompletedTransaction.salonId,
          type: 'TRANSACTION_VOIDED',
          priority: 'HIGH',
          title: '取引取消完了',
          message: `¥${mockCompletedTransaction.totalAmount.toLocaleString('ja-JP')}の取引が取り消されました`,
          data: {
            transactionId: mockCompletedTransaction.id,
            voidReason: 'お客様都合',
            voidAmount: mockCompletedTransaction.totalAmount,
            voidedBy: mockManagerUser.id,
            clientName: '田中太郎 様',
            receiptNumber: mockCompletedTransaction.receiptNumber
          },
          created_at: expect.any(String)
        }
      ])
    })

    // Show notification confirmation
    expect(screen.getByText('管理者通知送信済み')).toBeTruthy()
    
    // For high-value voids (>¥5000), send additional alert
    if (mockCompletedTransaction.totalAmount > 5000) {
      expect(supabase.from().insert).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            type: 'HIGH_VALUE_VOID',
            priority: 'URGENT',
            title: '高額取引取消',
            message: `¥${mockCompletedTransaction.totalAmount.toLocaleString('ja-JP')}の高額取引が取り消されました`
          })
        ])
      )
    }
  })
})

/**
 * Integration Test Helper Functions
 */

// Helper to simulate manager PIN authentication
const authenticateManager = async (screen: any, pin: string = '1234') => {
  const pinInput = screen.getByPlaceholderText('管理者PIN')
  fireEvent.changeText(pinInput, pin)
  
  const submitButton = screen.getByText('認証')
  fireEvent.press(submitButton)
  
  await waitFor(() => {
    expect(screen.queryByText('管理者認証が必要です')).toBeFalsy()
  })
}

// Helper to complete void process
const completeVoidProcess = async (screen: any, reason: string, note?: string) => {
  const reasonButton = screen.getByText(reason)
  fireEvent.press(reasonButton)
  
  if (note) {
    const noteInput = screen.getByPlaceholderText('詳細理由（任意）')
    fireEvent.changeText(noteInput, note)
  }
  
  const proceedButton = screen.getByText('取消実行')
  fireEvent.press(proceedButton)
  
  await waitFor(() => {
    expect(screen.getByText('取消完了')).toBeTruthy()
  })
}

// Helper to verify void transaction integrity
const verifyVoidTransactionIntegrity = (mockCalls: any[]) => {
  // Ensure all void-related updates are atomic
  expect(mockCalls).toContainEqual(
    expect.objectContaining({
      table: 'transactions',
      action: 'UPDATE',
      status: 'voided'
    })
  )
  
  expect(mockCalls).toContainEqual(
    expect.objectContaining({
      table: 'inventory',
      action: 'RESTORE'
    })
  )
  
  expect(mockCalls).toContainEqual(
    expect.objectContaining({
      table: 'cash_drawer',
      action: 'ADJUST'
    })
  )
}

// Helper to calculate void impact on metrics
const calculateVoidImpact = (transaction: any) => {
  return {
    salesAdjustment: -transaction.totalAmount,
    transactionCountAdjustment: -1,
    voidCount: 1,
    voidAmount: transaction.totalAmount,
    serviceRevenueAdjustment: -transaction.items
      .filter((item: any) => item.type === 'service')
      .reduce((sum: number, item: any) => sum + item.price, 0),
    productRevenueAdjustment: -transaction.items
      .filter((item: any) => item.type === 'product')
      .reduce((sum: number, item: any) => sum + item.price, 0)
  }
}

// Mock void reasons for testing
const VOID_REASONS = [
  '金額間違い',
  'サービス不満足',
  'システムエラー', 
  'お客様都合',
  'その他'
] as const

// Mock time-based void validation
const isVoidAllowed = (completedAt: string): boolean => {
  const transactionTime = new Date(completedAt).getTime()
  const currentTime = Date.now()
  const hoursDiff = (currentTime - transactionTime) / (1000 * 60 * 60)
  
  return hoursDiff <= 24
}