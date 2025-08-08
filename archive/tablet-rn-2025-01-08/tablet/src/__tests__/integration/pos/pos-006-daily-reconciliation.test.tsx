/**
 * BSM POS-006 Daily Reconciliation Integration Tests
 * 
 * Tests comprehensive daily reconciliation workflow in the POS system.
 * Covers BSM scenario POS-006: "Daily Reconciliation"
 * 
 * Key Requirements:
 * - Multi-staff session aggregation
 * - Cash count validation
 * - Variance calculation
 * - Investigation workflow for variance
 * - EOD report generation
 * - System lockout after completion
 * - Next day preparation
 * - Data backup
 * - Manager approval requirement
 * - Cash drawer reset
 * - Transaction summary generation
 * - Service revenue split
 * - Product revenue split
 * - Peak hour analysis
 * - Staff performance metrics
 * - Discrepancy handling
 * - Timezone handling (JST)
 * - Month-end processing
 * - Year-end rollover
 * - Emergency unlock procedure
 * 
 * Test Scenarios: 20 comprehensive test cases
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { supabase } from '../../../services/supabase'
import { CashDrawerService } from '../../../services/CashDrawerService'
import { EODService } from '../../../services/EODService'
import { LoggingService } from '../../../services/LoggingService'
import POSScreen from '../../../screens/POSScreen'
import { AuthProvider } from '../../../contexts/AuthContext'
import { JAPANESE_TERMS } from '../../../utils/culturalCompliance'
import { getJSTToday, createJSTISOString } from '../../../utils/jstDateTime'

// Mock services
jest.mock('../../../services/supabase')
jest.mock('../../../services/CashDrawerService')
jest.mock('../../../services/EODService')
jest.mock('../../../services/LoggingService')
jest.mock('react-native/Libraries/Alert/Alert')

const mockAlert = Alert as jest.MockedFunction<typeof Alert>
const mockCashDrawerService = CashDrawerService as jest.MockedClass<typeof CashDrawerService>
const mockEODService = EODService as jest.MockedClass<typeof EODService>
const mockLoggingService = LoggingService as jest.MockedClass<typeof LoggingService>

// Mock data for BSM POS-006 scenario
const mockManagerUser = {
  id: 'manager-001',
  email: 'manager@salon.com',
  role: 'manager',
  salon_id: 'salon-001',
  pin: '1234'
}

const mockStaffSessions = [
  {
    id: 'session-001',
    staff_id: 'staff-001',
    staff_name: '佐藤美香',
    opened_at: '2024-01-15T09:00:00+09:00',
    closed_at: '2024-01-15T13:00:00+09:00',
    opening_balance: 20000,
    closing_balance: 45500,
    expected_balance: 45000,
    cash_sales: 25000,
    transaction_count: 15,
    void_count: 1,
    void_amount: 500
  },
  {
    id: 'session-002', 
    staff_id: 'staff-002',
    staff_name: '田中一郎',
    opened_at: '2024-01-15T13:00:00+09:00',
    closed_at: '2024-01-15T18:00:00+09:00',
    opening_balance: 45500,
    closing_balance: 67300,
    expected_balance: 67500,
    cash_sales: 22000,
    transaction_count: 12,
    void_count: 0,
    void_amount: 0
  }
]

const mockDailyTransactions = [
  {
    id: 'txn-001',
    amount: 3500,
    payment_method: 'cash',
    staff_id: 'staff-001',
    created_at: '2024-01-15T10:30:00+09:00',
    service_revenue: 3000,
    product_revenue: 500
  },
  {
    id: 'txn-002',
    amount: 5500,
    payment_method: 'card',
    staff_id: 'staff-001',
    created_at: '2024-01-15T11:15:00+09:00',
    service_revenue: 4400,
    product_revenue: 1100
  },
  // ... more transactions
]

const mockEODData = {
  date: '2024-01-15',
  salon_id: 'salon-001',
  total_cash_sales: 47000,
  total_card_sales: 23500,
  total_digital_sales: 1500,
  total_revenue: 72000,
  service_revenue: 58400,
  product_revenue: 13600,
  transaction_count: 27,
  void_count: 1,
  void_amount: 500,
  staff_sessions: mockStaffSessions,
  peak_hours: [
    { hour: 11, transaction_count: 5, revenue: 12500 },
    { hour: 15, transaction_count: 4, revenue: 8800 }
  ],
  variance: -200 // ¥200 short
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

describe('BSM POS-006: Daily Reconciliation Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock current JST time
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-01-15T18:30:00+09:00').getTime()
    )
    
    // Mock Supabase auth - manager user
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockManagerUser },
      error: null
    })

    // Mock EOD service
    mockEODService.getDailyData = jest.fn().mockResolvedValue(mockEODData)
    mockEODService.calculateVariance = jest.fn().mockReturnValue(-200)
    mockEODService.generateEODReport = jest.fn().mockResolvedValue({
      success: true,
      reportId: 'eod-001',
      reportUrl: 'storage.com/eod-report-001.pdf'
    })
    mockEODService.completeDailyReconciliation = jest.fn().mockResolvedValue({ success: true })

    // Mock cash drawer service
    mockCashDrawerService.prototype.getAllDailySessions = jest.fn().mockResolvedValue(mockStaffSessions)
    mockCashDrawerService.prototype.calculateDailyTotals = jest.fn().mockResolvedValue({
      totalCash: 47000,
      expectedCash: 47200,
      variance: -200
    })

    // Mock logging service
    mockLoggingService.logEODProcess = jest.fn().mockResolvedValue(true)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /**
   * Helper to setup EOD reconciliation screen
   */
  const setupEODReconciliation = async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Navigate to EOD
    const menuButton = screen.getByText('メニュー')
    fireEvent.press(menuButton)

    const eodButton = screen.getByText('日締め処理')
    fireEvent.press(eodButton)

    // Wait for data to load
    await waitFor(() => {
      expect(screen.getByText('日締め処理')).toBeTruthy()
      expect(screen.getByText(getJSTDate())).toBeTruthy()
    })
  }

  /**
   * TEST 1: Multi-staff session aggregation
   * BSM Requirement: "Cash count form"
   */
  test('1. should aggregate all staff cash sessions for the day', async () => {
    await setupEODReconciliation()

    // Verify session aggregation call
    await waitFor(() => {
      expect(mockCashDrawerService.prototype.getAllDailySessions).toHaveBeenCalledWith({
        salonId: mockManagerUser.salon_id,
        date: getJSTDate(),
        includeVoids: true
      })
    })

    // Verify all staff sessions displayed
    expect(screen.getByText('セッション合計: 2件')).toBeTruthy()
    
    // Verify individual sessions
    expect(screen.getByText('佐藤美香: ¥25,000')).toBeTruthy()
    expect(screen.getByText('田中一郎: ¥22,000')).toBeTruthy()
    
    // Verify time ranges
    expect(screen.getByText('09:00-13:00')).toBeTruthy()
    expect(screen.getByText('13:00-18:00')).toBeTruthy()

    // Verify aggregated totals
    expect(screen.getByText('合計現金売上: ¥47,000')).toBeTruthy()
    expect(screen.getByText('取引件数: 27件')).toBeTruthy()
  })

  /**
   * TEST 2: Cash count validation
   * BSM Requirement: "Expected vs actual"
   */
  test('2. should validate actual cash count against expected', async () => {
    await setupEODReconciliation()

    // Show expected cash calculation
    await waitFor(() => {
      expect(screen.getByText('期待現金残高: ¥67,200')).toBeTruthy()
      expect(screen.getByText('開始残高: ¥20,000')).toBeTruthy()
      expect(screen.getByText('現金売上: ¥47,000')).toBeTruthy()
      expect(screen.getByText('返金等: ¥-500')).toBeTruthy() // Void adjustment
    })

    // Cash count input section
    expect(screen.getByText('実際の現金をカウントしてください')).toBeTruthy()
    
    // Denomination input fields
    expect(screen.getByText('¥10,000札')).toBeTruthy()
    expect(screen.getByText('¥5,000札')).toBeTruthy()
    expect(screen.getByText('¥1,000札')).toBeTruthy()
    expect(screen.getByText('¥500硬貨')).toBeTruthy()
    expect(screen.getByText('¥100硬貨')).toBeTruthy()
    expect(screen.getByText('¥50硬貨')).toBeTruthy()
    expect(screen.getByText('¥10硬貨')).toBeTruthy()
    expect(screen.getByText('¥5硬貨')).toBeTruthy()
    expect(screen.getByText('¥1硬貨')).toBeTruthy()

    // Enter actual cash count (¥200 short)
    const tenThousandInput = screen.getByTestId('cash-count-10000')
    fireEvent.changeText(tenThousandInput, '6')

    const fiveThousandInput = screen.getByTestId('cash-count-5000')
    fireEvent.changeText(fiveThousandInput, '1')

    const thousandInput = screen.getByTestId('cash-count-1000')
    fireEvent.changeText(thousandInput, '2')

    // Total should calculate automatically
    await waitFor(() => {
      expect(screen.getByText('実際残高: ¥67,000')).toBeTruthy()
    })
  })

  /**
   * TEST 3: Variance calculation
   * BSM Requirement: "Variance highlighted"
   */
  test('3. should calculate and highlight cash variance', async () => {
    await setupEODReconciliation()

    // Enter cash count with variance
    const tenThousandInput = screen.getByTestId('cash-count-10000')
    fireEvent.changeText(tenThousandInput, '6') // ¥60,000
    
    const thousandInput = screen.getByTestId('cash-count-1000')
    fireEvent.changeText(thousandInput, '7') // ¥7,000
    // Total: ¥67,000 (¥200 short)

    await waitFor(() => {
      expect(mockEODService.calculateVariance).toHaveBeenCalledWith({
        expected: 67200,
        actual: 67000
      })
    })

    // Verify variance display
    expect(screen.getByText('差額: -¥200')).toBeTruthy()
    expect(screen.getByText('不足')).toBeTruthy()
    
    // Variance should be highlighted in red
    const varianceElement = screen.getByTestId('variance-amount')
    expect(varianceElement).toHaveStyle({ color: '#F44336' }) // Red for shortage
    
    // Show variance percentage
    expect(screen.getByText('差額率: -0.30%')).toBeTruthy()
  })

  /**
   * TEST 4: Investigation workflow for variance
   * BSM Requirement: "Investigation workflow"
   */
  test('4. should trigger investigation workflow for significant variance', async () => {
    await setupEODReconciliation()

    // Enter cash count with significant variance (>¥1000)
    const tenThousandInput = screen.getByTestId('cash-count-10000')
    fireEvent.changeText(tenThousandInput, '6')
    
    const thousandInput = screen.getByTestId('cash-count-1000')
    fireEvent.changeText(thousandInput, '5') // ¥65,000 total (¥2,200 short)

    // Should trigger investigation modal
    await waitFor(() => {
      expect(screen.getByText('差額調査が必要です')).toBeTruthy()
      expect(screen.getByText('¥2,200の不足が発生しています')).toBeTruthy()
    })

    // Investigation options
    expect(screen.getByText('可能性のある原因:')).toBeTruthy()
    expect(screen.getByText('カウント間違い')).toBeTruthy()
    expect(screen.getByText('未記録の返金')).toBeTruthy()
    expect(screen.getByText('現金紛失')).toBeTruthy()
    expect(screen.getByText('その他')).toBeTruthy()

    // Select cause
    const causeButton = screen.getByText('カウント間違い')
    fireEvent.press(causeButton)

    // Add investigation notes
    const notesInput = screen.getByPlaceholderText('調査詳細を入力してください')
    fireEvent.changeText(notesInput, '硬貨カウントを再確認中')

    // Re-count option
    const recountButton = screen.getByText('再カウント')
    expect(recountButton).toBeTruthy()
  })

  /**
   * TEST 5: EOD report generation
   * BSM Requirement: "Report generated"
   */
  test('5. should generate comprehensive EOD report', async () => {
    await setupEODReconciliation()

    // Complete cash count
    const tenThousandInput = screen.getByTestId('cash-count-10000')
    fireEvent.changeText(tenThousandInput, '6')
    const fiveThousandInput = screen.getByTestId('cash-count-5000')
    fireEvent.changeText(fiveThousandInput, '1')
    const thousandInput = screen.getByTestId('cash-count-1000')
    fireEvent.changeText(thousandInput, '2')

    // Generate report
    const generateReportButton = screen.getByText('レポート生成')
    fireEvent.press(generateReportButton)

    // Verify report generation call
    await waitFor(() => {
      expect(mockEODService.generateEODReport).toHaveBeenCalledWith({
        salonId: mockManagerUser.salon_id,
        date: getJSTDate(),
        data: {
          ...mockEODData,
          actualCash: 67000,
          variance: -200,
          investigationNotes: null,
          completedBy: mockManagerUser.id,
          completedAt: expect.any(String)
        },
        includeDetails: true,
        format: 'pdf'
      })
    })

    // Verify report sections
    expect(screen.getByText('日締めレポート作成中...')).toBeTruthy()

    await waitFor(() => {
      expect(screen.getByText('レポート完成')).toBeTruthy()
      expect(screen.getByText('PDF表示')).toBeTruthy()
      expect(screen.getByText('メール送信')).toBeTruthy()
    })

    // Report should include all required sections
    const reportSections = [
      '売上サマリー',
      'スタッフ別売上',
      '時間帯別分析',
      '支払い方法別',
      '現金差異分析',
      '取消・返金履歴'
    ]

    reportSections.forEach(section => {
      expect(screen.getByText(section)).toBeTruthy()
    })
  })

  /**
   * TEST 6: System lockout after completion
   * BSM Requirement: "System lockout after completion"
   */
  test('6. should lock POS system after EOD completion', async () => {
    await setupEODReconciliation()

    // Complete EOD process
    const tenThousandInput = screen.getByTestId('cash-count-10000')
    fireEvent.changeText(tenThousandInput, '6')
    const fiveThousandInput = screen.getByTestId('cash-count-5000')
    fireEvent.changeText(fiveThousandInput, '1')
    const thousandInput = screen.getByTestId('cash-count-1000')
    fireEvent.changeText(thousandInput, '2')
    const fiveHundredInput = screen.getByTestId('cash-count-500')
    fireEvent.changeText(fiveHundredInput, '0')
    const hundredInput = screen.getByTestId('cash-count-100')
    fireEvent.changeText(hundredInput, '2')

    const completeButton = screen.getByText('日締め完了')
    fireEvent.press(completeButton)

    // Confirm completion
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        '日締め完了確認',
        '日締め処理を完了しますか？完了後はシステムがロックされます。',
        [
          { text: 'キャンセル', style: 'cancel' },
          { text: '完了', style: 'default', onPress: expect.any(Function) }
        ]
      )
    })

    // Simulate confirmation
    const confirmCallback = mockAlert.alert.mock.calls[0][2][1].onPress
    confirmCallback()

    // Verify system lockout
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('salon_settings')
      expect(supabase.from().update).toHaveBeenCalledWith({
        pos_locked: true,
        eod_completed_at: expect.any(String),
        eod_completed_by: mockManagerUser.id,
        lock_reason: 'EOD_COMPLETED'
      })
    })

    // Show lockout confirmation
    expect(screen.getByText('システムロック完了')).toBeTruthy()
    expect(screen.getByText('明日まで新規取引は受付停止です')).toBeTruthy()
  })

  /**
   * TEST 7: Next day preparation
   * BSM Requirement: "Next day preparation"
   */
  test('7. should prepare system for next business day', async () => {
    await setupEODReconciliation()

    // Complete EOD
    const completeButton = screen.getByText('日締め完了')
    fireEvent.press(completeButton)

    // Confirm completion
    const confirmCallback = mockAlert.alert.mock.calls[0][2][1].onPress
    confirmCallback()

    // Verify next day preparation
    await waitFor(() => {
      expect(mockEODService.prepareNextDay).toHaveBeenCalledWith({
        salonId: mockManagerUser.salon_id,
        currentDate: getJSTDate(),
        nextDate: '2024-01-16', // Next JST day
        carryOverCash: 67000, // Final cash balance
        resetSequences: true,
        archiveData: true
      })
    })

    // Verify preparation steps
    expect(supabase.from).toHaveBeenCalledWith('daily_sequences')
    expect(supabase.from().upsert).toHaveBeenCalledWith({
      salon_id: mockManagerUser.salon_id,
      date: '2024-01-16',
      receipt_sequence: 1,
      transaction_sequence: 1,
      void_sequence: 1
    })

    // Reset cash drawer for next day
    expect(mockCashDrawerService.prototype.initializeNextDay).toHaveBeenCalledWith({
      openingBalance: 67000,
      date: '2024-01-16'
    })
  })

  /**
   * TEST 8: Data backup
   * BSM Requirement: "Data backup"
   */
  test('8. should create data backup before EOD completion', async () => {
    await setupEODReconciliation()

    const completeButton = screen.getByText('日締め完了')
    fireEvent.press(completeButton)

    // Verify backup creation
    await waitFor(() => {
      expect(mockEODService.createDailyBackup).toHaveBeenCalledWith({
        salonId: mockManagerUser.salon_id,
        date: getJSTDate(),
        includeData: [
          'transactions',
          'appointments',
          'clients',
          'inventory',
          'staff_sessions',
          'cash_drawer_events'
        ],
        compressionLevel: 'high',
        encryption: true
      })
    })

    // Show backup status
    expect(screen.getByText('データバックアップ中...')).toBeTruthy()
    
    await waitFor(() => {
      expect(screen.getByText('バックアップ完了')).toBeTruthy()
      expect(screen.getByText('バックアップID: backup-2024-01-15')).toBeTruthy()
    })
  })

  /**
   * TEST 9: Manager approval requirement
   * BSM Requirement: "Manager approval requirement"
   */
  test('9. should require manager approval for EOD completion', async () => {
    // Login as staff (not manager)
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: { ...mockManagerUser, role: 'staff' } },
      error: null
    })

    await setupEODReconciliation()

    // Staff should see approval required message
    expect(screen.getByText('管理者承認が必要です')).toBeTruthy()
    expect(screen.getByText('日締め処理は管理者のみ実行可能です')).toBeTruthy()

    // Complete button should be disabled
    const completeButton = screen.getByText('日締め完了')
    expect(completeButton.props.accessibilityState?.disabled).toBeTruthy()

    // Show manager PIN input
    const requestApprovalButton = screen.getByText('管理者承認要求')
    fireEvent.press(requestApprovalButton)

    await waitFor(() => {
      expect(screen.getByText('管理者PIN入力')).toBeTruthy()
      expect(screen.getByPlaceholderText('管理者PIN')).toBeTruthy()
    })

    // Enter manager PIN
    const pinInput = screen.getByPlaceholderText('管理者PIN')
    fireEvent.changeText(pinInput, '1234')
    
    const approveButton = screen.getByText('承認')
    fireEvent.press(approveButton)

    // Verify manager validation
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('staff')
      expect(supabase.from().select).toHaveBeenCalledWith('id, role, pin')
      expect(supabase.from().eq).toHaveBeenCalledWith('role', 'manager')
      expect(supabase.from().eq).toHaveBeenCalledWith('pin', '1234')
    })
  })

  /**
   * TEST 10: Cash drawer reset
   * BSM Requirement: "Cash drawer reset"
   */
  test('10. should reset cash drawer for next day operations', async () => {
    await setupEODReconciliation()

    const completeButton = screen.getByText('日締め完了')
    fireEvent.press(completeButton)

    const confirmCallback = mockAlert.alert.mock.calls[0][2][1].onPress
    confirmCallback()

    // Verify cash drawer reset
    await waitFor(() => {
      expect(mockCashDrawerService.prototype.resetForNextDay).toHaveBeenCalledWith({
        currentBalance: 67000,
        nextDayOpeningBalance: 67000,
        resetTime: expect.any(String),
        resetBy: mockManagerUser.id,
        carryOverNotes: '前日差額: -¥200'
      })
    })

    // Close all active sessions
    expect(mockCashDrawerService.prototype.closeAllSessions).toHaveBeenCalledWith({
      reason: 'EOD_COMPLETION',
      closedBy: mockManagerUser.id
    })

    // Initialize new session for tomorrow
    expect(mockCashDrawerService.prototype.createNextDaySession).toHaveBeenCalledWith({
      openingBalance: 67000,
      scheduledOpenTime: '09:00',
      createdBy: mockManagerUser.id
    })
  })

  /**
   * TEST 11: Transaction summary generation
   * BSM Requirement: "Transaction summary"
   */
  test('11. should generate detailed transaction summary', async () => {
    await setupEODReconciliation()

    // View transaction summary
    const summaryTab = screen.getByText('取引サマリー')
    fireEvent.press(summaryTab)

    // Verify summary sections
    await waitFor(() => {
      expect(screen.getByText('取引統計')).toBeTruthy()
      expect(screen.getByText('総取引数: 27件')).toBeTruthy()
      expect(screen.getByText('平均取引額: ¥2,667')).toBeTruthy()
      expect(screen.getByText('最高取引額: ¥8,800')).toBeTruthy()
      expect(screen.getByText('最低取引額: ¥1,100')).toBeTruthy()
    })

    // Payment method breakdown
    expect(screen.getByText('支払い方法別')).toBeTruthy()
    expect(screen.getByText('現金: ¥47,000 (65.3%)')).toBeTruthy()
    expect(screen.getByText('カード: ¥23,500 (32.6%)')).toBeTruthy()
    expect(screen.getByText('デジタル: ¥1,500 (2.1%)')).toBeTruthy()

    // Time distribution
    expect(screen.getByText('時間帯別分析')).toBeTruthy()
    expect(screen.getByText('ピークタイム: 11:00-12:00')).toBeTruthy()
    expect(screen.getByText('最多取引: 11時台 (5件)')).toBeTruthy()
  })

  /**
   * TEST 12: Service revenue split
   * BSM Requirement: "Service revenue split"
   */
  test('12. should analyze service revenue breakdown', async () => {
    await setupEODReconciliation()

    const serviceTab = screen.getByText('サービス分析')
    fireEvent.press(serviceTab)

    await waitFor(() => {
      expect(screen.getByText('サービス売上: ¥58,400')).toBeTruthy()
      expect(screen.getByText('全売上の81.1%')).toBeTruthy()
    })

    // Service type breakdown
    expect(screen.getByText('サービス別売上')).toBeTruthy()
    expect(screen.getByText('カット: ¥35,200 (60.3%)')).toBeTruthy()
    expect(screen.getByText('カラー: ¥15,400 (26.4%)')).toBeTruthy()
    expect(screen.getByText('パーマ: ¥7,800 (13.4%)')).toBeTruthy()

    // Staff service performance
    expect(screen.getByText('スタッフ別サービス売上')).toBeTruthy()
    expect(screen.getByText('佐藤美香: ¥32,400')).toBeTruthy()
    expect(screen.getByText('田中一郎: ¥26,000')).toBeTruthy()

    // Service efficiency metrics
    expect(screen.getByText('効率指標')).toBeTruthy()
    expect(screen.getByText('平均サービス単価: ¥3,244')).toBeTruthy()
    expect(screen.getByText('1時間あたり売上: ¥6,489')).toBeTruthy()
  })

  /**
   * TEST 13: Product revenue split
   * BSM Requirement: "Product revenue split"
   */
  test('13. should analyze product revenue breakdown', async () => {
    await setupEODReconciliation()

    const productTab = screen.getByText('商品分析')
    fireEvent.press(productTab)

    await waitFor(() => {
      expect(screen.getByText('商品売上: ¥13,600')).toBeTruthy()
      expect(screen.getByText('全売上の18.9%')).toBeTruthy()
    })

    // Product category breakdown
    expect(screen.getByText('カテゴリー別売上')).toBeTruthy()
    expect(screen.getByText('シャンプー: ¥6,800 (50.0%)')).toBeTruthy()
    expect(screen.getByText('トリートメント: ¥4,100 (30.1%)')).toBeTruthy()
    expect(screen.getByText('スタイリング剤: ¥2,700 (19.9%)')).toBeTruthy()

    // Inventory impact
    expect(screen.getByText('在庫への影響')).toBeTruthy()
    expect(screen.getByText('販売数量: 42個')).toBeTruthy()
    expect(screen.getByText('平均商品単価: ¥324')).toBeTruthy()

    // Top selling products
    expect(screen.getByText('売上TOP商品')).toBeTruthy()
    expect(screen.getByText('1位: オーガニックシャンプー (15個)')).toBeTruthy()
    expect(screen.getByText('2位: ヘアマスク (12個)')).toBeTruthy()
  })

  /**
   * TEST 14: Peak hour analysis
   * BSM Requirement: "Peak hour analysis"
   */
  test('14. should analyze peak hours and customer traffic patterns', async () => {
    await setupEODReconciliation()

    const analysisTab = screen.getByText('時間分析')
    fireEvent.press(analysisTab)

    await waitFor(() => {
      expect(screen.getByText('ピーク時間帯分析')).toBeTruthy()
    })

    // Hourly breakdown chart/table
    expect(screen.getByText('時間別取引数')).toBeTruthy()
    
    // Peak periods
    expect(screen.getByText('第1ピーク: 11:00-12:00')).toBeTruthy()
    expect(screen.getByText('取引数: 5件, 売上: ¥12,500')).toBeTruthy()
    
    expect(screen.getByText('第2ピーク: 15:00-16:00')).toBeTruthy()
    expect(screen.getByText('取引数: 4件, 売上: ¥8,800')).toBeTruthy()

    // Low traffic periods
    expect(screen.getByText('閑散時間帯')).toBeTruthy()
    expect(screen.getByText('13:00-14:00: 1件')).toBeTruthy()
    expect(screen.getByText('17:00-18:00: 2件')).toBeTruthy()

    // Recommendations
    expect(screen.getByText('スタッフ配置提案')).toBeTruthy()
    expect(screen.getByText('11-12時: 全スタッフ配置推奨')).toBeTruthy()
    expect(screen.getByText('13-14時: スタッフ1名で対応可能')).toBeTruthy()
  })

  /**
   * TEST 15: Staff performance metrics
   * BSM Requirement: "Staff performance metrics"
   */
  test('15. should calculate comprehensive staff performance metrics', async () => {
    await setupEODReconciliation()

    const staffTab = screen.getByText('スタッフ分析')
    fireEvent.press(staffTab)

    await waitFor(() => {
      expect(screen.getByText('スタッフパフォーマンス')).toBeTruthy()
    })

    // Individual staff metrics
    expect(screen.getByText('佐藤美香')).toBeTruthy()
    expect(screen.getByText('売上: ¥32,400')).toBeTruthy()
    expect(screen.getByText('取引数: 15件')).toBeTruthy()
    expect(screen.getByText('平均単価: ¥2,160')).toBeTruthy()
    expect(screen.getByText('時間効率: ¥8,100/時')).toBeTruthy()
    expect(screen.getByText('サービス完了率: 93.3%')).toBeTruthy()

    expect(screen.getByText('田中一郎')).toBeTruthy()
    expect(screen.getByText('売上: ¥26,000')).toBeTruthy()
    expect(screen.getByText('取引数: 12件')).toBeTruthy()
    expect(screen.getByText('平均単価: ¥2,167')).toBeTruthy()
    expect(screen.getByText('時間効率: ¥5,200/時')).toBeTruthy()
    expect(screen.getByText('サービス完了率: 100.0%')).toBeTruthy()

    // Team performance summary
    expect(screen.getByText('チーム平均')).toBeTruthy()
    expect(screen.getByText('平均売上: ¥29,200')).toBeTruthy()
    expect(screen.getByText('平均取引数: 13.5件')).toBeTruthy()
    expect(screen.getByText('チーム効率: ¥6,650/時')).toBeTruthy()
  })

  /**
   * TEST 16: Discrepancy handling
   * BSM Requirement: "Discrepancy handling"
   */
  test('16. should handle and document discrepancies', async () => {
    await setupEODReconciliation()

    // Enter count with major discrepancy (¥5000 short)
    const tenThousandInput = screen.getByTestId('cash-count-10000')
    fireEvent.changeText(tenThousandInput, '6')
    const thousandInput = screen.getByTestId('cash-count-1000')
    fireEvent.changeText(thousandInput, '2') // Total: ¥62,000

    await waitFor(() => {
      expect(screen.getByText('重大な差額が発生しています')).toBeTruthy()
      expect(screen.getByText('差額: -¥5,200')).toBeTruthy()
    })

    // Discrepancy investigation
    expect(screen.getByText('差額調査フォーム')).toBeTruthy()
    
    // Investigation checklist
    expect(screen.getByText('調査チェックリスト')).toBeTruthy()
    
    const checklistItems = [
      '現金カウント再確認',
      '未入力取引の確認',
      '返金記録の確認', 
      'レジ操作履歴確認',
      '盗難・紛失の可能性'
    ]

    checklistItems.forEach(item => {
      expect(screen.getByText(item)).toBeTruthy()
    })

    // Document investigation
    const investigationNotes = screen.getByPlaceholderText('詳細な調査結果を記入')
    fireEvent.changeText(investigationNotes, '硬貨を再カウントしましたが差額は解消されませんでした。盗難の可能性があります。')

    // Escalate to management
    const escalateButton = screen.getByText('本部報告')
    fireEvent.press(escalateButton)

    // Verify escalation
    await waitFor(() => {
      expect(mockLoggingService.logDiscrepancy).toHaveBeenCalledWith({
        type: 'CASH_SHORTAGE',
        amount: -5200,
        investigation: '硬貨を再カウントしましたが差額は解消されませんでした。盗難の可能性があります。',
        escalated: true,
        escalatedTo: 'management',
        reportedBy: mockManagerUser.id
      })
    })
  })

  /**
   * TEST 17: Timezone handling (JST)
   * BSM Requirement: "Timezone handling (JST)"
   */
  test('17. should handle JST timezone correctly for EOD processing', async () => {
    // Mock different system timezone
    const originalTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone
    
    await setupEODReconciliation()

    // Verify JST date calculation
    expect(mockEODService.getDailyData).toHaveBeenCalledWith({
      salonId: mockManagerUser.salon_id,
      date: '2024-01-15', // JST date
      timezone: 'Asia/Tokyo'
    })

    // Show JST time prominently
    expect(screen.getByText('JST: 2024年1月15日 18:30')).toBeTruthy()
    expect(screen.getByText('営業日: 2024年1月15日')).toBeTruthy()

    // EOD cutoff time in JST
    expect(screen.getByText('日締め期限: 23:59 JST')).toBeTruthy()
    expect(screen.getByText('残り時間: 5時間29分')).toBeTruthy()

    // Verify timezone conversion for data queries
    const startOfDay = '2024-01-15T00:00:00+09:00'
    const endOfDay = '2024-01-15T23:59:59+09:00'
    
    expect(supabase.from).toHaveBeenCalledWith('transactions')
    expect(supabase.from().gte).toHaveBeenCalledWith('created_at', startOfDay)
    expect(supabase.from().lt).toHaveBeenCalledWith('created_at', endOfDay)
  })

  /**
   * TEST 18: Month-end processing
   * BSM Requirement: "Month-end processing"
   */
  test('18. should handle month-end EOD processing with additional steps', async () => {
    // Mock month-end date (January 31st)
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-01-31T18:30:00+09:00').getTime()
    )
    
    await setupEODReconciliation()

    // Show month-end indicator
    expect(screen.getByText('月末処理')).toBeTruthy()
    expect(screen.getByText('追加処理が必要です')).toBeTruthy()

    // Month-end specific steps
    expect(screen.getByText('月次処理チェックリスト')).toBeTruthy()
    expect(screen.getByText('月次売上集計')).toBeTruthy()
    expect(screen.getByText('在庫月次調整')).toBeTruthy()
    expect(screen.getByText('スタッフ月次レポート')).toBeTruthy()
    expect(screen.getByText('月次データアーカイブ')).toBeTruthy()

    const completeButton = screen.getByText('月末日締め完了')
    fireEvent.press(completeButton)

    // Verify month-end processing
    await waitFor(() => {
      expect(mockEODService.processMonthEnd).toHaveBeenCalledWith({
        salonId: mockManagerUser.salon_id,
        month: '2024-01',
        generateMonthlyReport: true,
        archiveTransactions: true,
        resetMonthlyCounters: true,
        updateInventoryValuation: true
      })
    })

    // Month-end report generation
    expect(screen.getByText('月次レポート生成中...')).toBeTruthy()
    
    await waitFor(() => {
      expect(screen.getByText('1月分レポート完成')).toBeTruthy()
      expect(screen.getByText('次月準備完了')).toBeTruthy()
    })
  })

  /**
   * TEST 19: Year-end rollover
   * BSM Requirement: "Year-end rollover"
   */
  test('19. should handle year-end EOD processing with system rollover', async () => {
    // Mock year-end date (December 31st)
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-12-31T18:30:00+09:00').getTime()
    )
    
    await setupEODReconciliation()

    // Show year-end indicator
    expect(screen.getByText('年末処理')).toBeTruthy()
    expect(screen.getByText('特別な処理が必要です')).toBeTruthy()

    // Year-end specific steps
    expect(screen.getByText('年次処理チェックリスト')).toBeTruthy()
    expect(screen.getByText('年次売上総計')).toBeTruthy()
    expect(screen.getByText('税務用データ準備')).toBeTruthy()
    expect(screen.getByText('年次在庫評価')).toBeTruthy()
    expect(screen.getByText('システム番号リセット')).toBeTruthy()
    expect(screen.getByText('データ長期アーカイブ')).toBeTruthy()

    const completeButton = screen.getByText('年末日締め完了')
    fireEvent.press(completeButton)

    // Verify year-end processing
    await waitFor(() => {
      expect(mockEODService.processYearEnd).toHaveBeenCalledWith({
        salonId: mockManagerUser.salon_id,
        year: '2024',
        generateAnnualReport: true,
        prepareTaxReports: true,
        archiveYearData: true,
        resetSequenceNumbers: true,
        createNextYearStructure: true
      })
    })

    // Year-end rollover confirmation
    expect(screen.getByText('2024年処理完了')).toBeTruthy()
    expect(screen.getByText('2025年準備完了')).toBeTruthy()
  })

  /**
   * TEST 20: Emergency unlock procedure
   * BSM Requirement: "Emergency unlock procedure"
   */
  test('20. should provide emergency unlock procedure for system recovery', async () => {
    // Mock system in locked state after EOD
    ;(supabase.from as jest.Mock).mockImplementation(() => ({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: { pos_locked: true, eod_completed_at: '2024-01-15T19:00:00+09:00' },
            error: null
          })
        })
      }),
      update: jest.fn().mockReturnThis()
    }))

    render(<TestWrapper><POSScreen /></TestWrapper>)

    // System should show locked state
    await waitFor(() => {
      expect(screen.getByText('システムロック中')).toBeTruthy()
      expect(screen.getByText('日締め処理完了済み')).toBeTruthy()
    })

    // Show emergency unlock option (for critical situations)
    expect(screen.getByText('緊急解除')).toBeTruthy()
    
    const emergencyButton = screen.getByText('緊急解除')
    fireEvent.press(emergencyButton)

    // Emergency unlock confirmation
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        '緊急解除確認',
        '緊急事態でのみ使用してください。解除理由の記録が必要です。',
        [
          { text: 'キャンセル', style: 'cancel' },
          { text: '緊急解除', style: 'destructive', onPress: expect.any(Function) }
        ]
      )
    })

    // Simulate emergency unlock
    const emergencyCallback = mockAlert.alert.mock.calls[0][2][1].onPress
    emergencyCallback()

    // Emergency reason input
    await waitFor(() => {
      expect(screen.getByText('緊急解除理由')).toBeTruthy()
      expect(screen.getByPlaceholderText('詳細な解除理由を入力')).toBeTruthy()
    })

    const reasonInput = screen.getByPlaceholderText('詳細な解除理由を入力')
    fireEvent.changeText(reasonInput, '停電により取引データが失われた可能性があり、再確認が必要')

    // Manager PIN required for emergency unlock
    const pinInput = screen.getByPlaceholderText('管理者PIN')
    fireEvent.changeText(pinInput, '1234')

    const confirmUnlockButton = screen.getByText('緊急解除実行')
    fireEvent.press(confirmUnlockButton)

    // Verify emergency unlock
    await waitFor(() => {
      expect(supabase.from).toHaveBeenCalledWith('salon_settings')
      expect(supabase.from().update).toHaveBeenCalledWith({
        pos_locked: false,
        emergency_unlock_at: expect.any(String),
        emergency_unlock_by: mockManagerUser.id,
        emergency_unlock_reason: '停電により取引データが失われた可能性があり、再確認が必要'
      })
    })

    // Log emergency unlock
    expect(mockLoggingService.logEmergencyUnlock).toHaveBeenCalledWith({
      reason: '停電により取引データが失われた可能性があり、再確認が必要',
      unlockedBy: mockManagerUser.id,
      unlockedAt: expect.any(String),
      previousEODCompleted: true,
      riskLevel: 'HIGH'
    })

    // Show unlock confirmation
    expect(screen.getByText('緊急解除完了')).toBeTruthy()
    expect(screen.getByText('システムが利用可能になりました')).toBeTruthy()
    expect(screen.getByText('⚠️ 管理者による再確認が必要です')).toBeTruthy()
  })
})

/**
 * Integration Test Helper Functions
 */

// Helper to simulate cash count entry
const enterCashCount = async (screen: any, denominations: Record<string, number>) => {
  for (const [denom, count] of Object.entries(denominations)) {
    const input = screen.getByTestId(`cash-count-${denom}`)
    fireEvent.changeText(input, count.toString())
    await new Promise(resolve => setTimeout(resolve, 50)) // Small delay between entries
  }
}

// Helper to calculate total cash from denominations
const calculateTotalCash = (denominations: Record<string, number>): number => {
  const denomValues = {
    '10000': 10000,
    '5000': 5000,
    '2000': 2000,
    '1000': 1000,
    '500': 500,
    '100': 100,
    '50': 50,
    '10': 10,
    '5': 5,
    '1': 1
  }
  
  return Object.entries(denominations).reduce((total, [denom, count]) => {
    return total + (denomValues[denom as keyof typeof denomValues] || 0) * count
  }, 0)
}

// Helper to verify EOD data integrity
const verifyEODDataIntegrity = (eodData: any) => {
  // Verify totals match
  const expectedTotal = eodData.total_cash_sales + eodData.total_card_sales + eodData.total_digital_sales
  expect(eodData.total_revenue).toBe(expectedTotal)
  
  // Verify service + product totals match
  const expectedRevenue = eodData.service_revenue + eodData.product_revenue
  expect(eodData.total_revenue).toBe(expectedRevenue)
  
  // Verify transaction counts
  expect(eodData.transaction_count).toBeGreaterThan(0)
  expect(eodData.void_count).toBeGreaterThanOrEqual(0)
}

// Helper to verify Japanese compliance in EOD reports
const verifyEODJapaneseCompliance = (screen: any) => {
  // Check for Japanese date format
  const today = getJSTDate()
  const [year, month, day] = today.split('-')
  const japaneseDate = `${year}年${parseInt(month)}月${parseInt(day)}日`
  expect(screen.queryByText(japaneseDate)).toBeTruthy()
  
  // Check for Japanese currency formatting
  expect(screen.queryByText(/¥[\d,]+/)).toBeTruthy()
  
  // Check for polite language
  expect(screen.queryByText(/ございます/)).toBeTruthy()
}

// Mock JST date utilities for testing

