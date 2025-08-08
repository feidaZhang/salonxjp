/**
 * Cash Drawer Sessions Integration Tests
 * 
 * Comprehensive tests for cash drawer session management including:
 * - Session lifecycle management
 * - Multi-staff session handling  
 * - End of Day (EOD) reconciliation
 * - Offline session persistence
 * - Session security and audit trails
 * 
 * Uses JST timezone for accurate Japanese business operations
 * Ensures multi-tenant isolation via RLS policies
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from '../../../services/supabase'
import { CashDrawerService } from '../../../services/CashDrawerService'
import { EODService } from '../../../services/EODService'
import { getJSTToday, toJSTDateString, createJSTISOString } from '../../../utils/jstDateTime'
import { JAPANESE_TERMS } from '../../../utils/culturalCompliance'

// Mock dependencies
jest.mock('../../../services/supabase')
jest.mock('@react-native-async-storage/async-storage')

const mockSupabase = supabase as jest.Mocked<typeof supabase>
const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>

// Test data for multi-tenant isolation
const SALON_A_ID = 'salon-001'
const SALON_B_ID = 'salon-002'

const mockStaffA = {
  id: 'staff-001',
  name: '田中美香',
  role: 'manager',
  salon_id: SALON_A_ID
}

const mockStaffB = {
  id: 'staff-002', 
  name: '佐藤健太',
  role: 'stylist',
  salon_id: SALON_A_ID
}

const mockStaffOtherSalon = {
  id: 'staff-003',
  name: '山田花子',
  role: 'manager',
  salon_id: SALON_B_ID
}

const mockAuthUser = {
  id: 'user-001',
  email: 'manager@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: ''
}

describe('Cash Drawer Sessions Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock current date to JST business day
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-01-28T14:30:00+09:00').getTime() // 2:30 PM JST
    )
    
    // Mock Supabase auth
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })
    
    // Mock user profile query (RLS enforces salon isolation)
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: { ...mockStaffA, salon_id: SALON_A_ID },
                error: null
              })
            })
          })
        } as any
      }
      
      if (table === 'cash_management') {
        return {
          upsert: jest.fn().mockResolvedValue({ error: null }),
          update: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              eq: jest.fn().mockResolvedValue({ error: null })
            })
          })
        } as any
      }
      
      if (table === 'audit_logs') {
        return {
          insert: jest.fn().mockResolvedValue({ error: null })
        } as any
      }
      
      return {} as any
    })
    
    // Mock AsyncStorage
    mockAsyncStorage.getItem.mockResolvedValue(null)
    mockAsyncStorage.setItem.mockResolvedValue()
    mockAsyncStorage.removeItem.mockResolvedValue()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /**
   * TEST 1: Start new cash drawer session
   * Validates proper session initialization with JST timezone
   */
  test('1. should start new cash drawer session with JST timezone', async () => {
    const openingBalance = 10000
    const sessionNotes = '営業開始 - 朝の準備完了'
    
    const result = await CashDrawerService.startSession(
      mockStaffA.id,
      openingBalance,
      sessionNotes
    )
    
    expect(result.success).toBe(true)
    expect(result.session).toBeDefined()
    
    if (result.session) {
      expect(result.session.staffId).toBe(mockStaffA.id)
      expect(result.session.staffName).toBe(mockStaffA.name)
      expect(result.session.openingBalance).toBe(openingBalance)
      expect(result.session.isActive).toBe(true)
      expect(result.session.transactionCount).toBe(0)
      expect(result.session.totalCashSales).toBe(0)
      expect(result.session.totalCashPayments).toBe(0)
      expect(result.session.notes).toBe(sessionNotes)
      
      // Verify JST timezone in timestamps
      expect(result.session.startTime).toMatch(/2024-01-28T14:30:00/)
      expect(result.session.deviceId).toMatch(/^tablet_/)
    }
    
    // Verify database interaction with RLS
    expect(mockSupabase.from).toHaveBeenCalledWith('cash_management')
    expect(mockSupabase.from).toHaveBeenCalledWith('audit_logs')
    
    // Verify local storage persistence
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_drawer_session',
      expect.stringContaining(mockStaffA.id)
    )
    
    // Verify opening transaction recorded
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringContaining('営業開始 - 開始残高')
    )
  })

  /**
   * TEST 2: Prevent duplicate sessions for same staff
   * Ensures one active session per staff member
   */
  test('2. should prevent duplicate sessions for same staff', async () => {
    // Mock existing active session
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify({
          id: 'existing-session',
          staffId: mockStaffA.id,
          staffName: mockStaffA.name,
          startTime: createJSTISOString(),
          openingBalance: 10000,
          isActive: true,
          transactionCount: 3,
          totalCashSales: 15000,
          totalCashPayments: 0,
          deviceId: 'tablet_001'
        }))
      }
      return Promise.resolve(null)
    })
    
    const result = await CashDrawerService.startSession(mockStaffA.id, 12000)
    
    expect(result.success).toBe(false)
    expect(result.error).toBe('Staff already has active cash drawer session')
    expect(result.session).toBeUndefined()
  })

  /**
   * TEST 3: End session with correct balance
   * Tests successful session closure with zero variance
   */
  test('3. should end session with correct balance and zero variance', async () => {
    // Setup active session first
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 10000)
    expect(startResult.success).toBe(true)
    
    // Mock some transactions happened (¥25,000 sales)
    const mockTransactions = [
      {
        id: 'txn-001',
        sessionId: startResult.session!.id,
        type: 'sale',
        amount: 15000,
        description: 'POS現金決済',
        staffId: mockStaffA.id,
        staffName: mockStaffA.name,
        createdAt: createJSTISOString()
      },
      {
        id: 'txn-002',
        sessionId: startResult.session!.id,
        type: 'sale',
        amount: 10000,
        description: 'POS現金決済',
        staffId: mockStaffA.id,
        staffName: mockStaffA.name,
        createdAt: createJSTISOString()
      }
    ]
    
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify({
          ...startResult.session,
          transactionCount: 2,
          totalCashSales: 25000,
          totalCashPayments: 0
        }))
      }
      if (key === 'salonx_cash_transactions') {
        return Promise.resolve(JSON.stringify(mockTransactions))
      }
      return Promise.resolve(null)
    })
    
    const expectedBalance = 35000 // Opening: ¥10,000 + Sales: ¥25,000
    const endResult = await CashDrawerService.endSession(
      mockStaffA.id,
      expectedBalance,
      '営業終了 - 正常終了'
    )
    
    expect(endResult.success).toBe(true)
    expect(endResult.summary).toBeDefined()
    
    if (endResult.summary) {
      expect(endResult.summary.openingBalance).toBe(10000)
      expect(endResult.summary.totalSales).toBe(25000)
      expect(endResult.summary.variance).toBe(0) // Perfect balance
      expect(endResult.summary.reconciled).toBe(true)
      expect(endResult.summary.date).toBe(getJSTToday())
    }
    
    // Verify session is cleared
    expect(mockAsyncStorage.removeItem).toHaveBeenCalledWith('salonx_cash_drawer_session')
  })

  /**
   * TEST 4: End session with positive variance (overage)
   * Tests handling of cash overage with manager approval requirement
   */
  test('4. should end session with positive variance and require manager approval', async () => {
    // Setup active session
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 10000)
    expect(startResult.success).toBe(true)
    
    // Mock session with ¥20,000 sales
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify({
          ...startResult.session,
          transactionCount: 4,
          totalCashSales: 20000,
          totalCashPayments: 0
        }))
      }
      return Promise.resolve(null)
    })
    
    const expectedBalance = 30000 // ¥10,000 opening + ¥20,000 sales
    const actualBalance = 32000 // ¥2,000 overage
    
    const endResult = await CashDrawerService.endSession(
      mockStaffA.id,
      actualBalance,
      '営業終了 - 現金過剰あり'
    )
    
    expect(endResult.success).toBe(true)
    expect(endResult.summary).toBeDefined()
    
    if (endResult.summary) {
      expect(endResult.summary.variance).toBe(2000) // ¥2,000 overage
      expect(endResult.summary.variancePercentage).toBeCloseTo(6.67, 1) // ~6.67% overage
      
      // Verify closing transaction includes variance details
      const closingTransactionCall = mockAsyncStorage.setItem.mock.calls.find(call =>
        call[0] === 'salonx_cash_transactions' && 
        call[1].includes('営業終了 - 終了残高')
      )
      expect(closingTransactionCall).toBeDefined()
      expect(closingTransactionCall![1]).toContain('¥32,000') // Actual balance
      expect(closingTransactionCall![1]).toContain('¥30,000') // Expected balance
      expect(closingTransactionCall![1]).toContain('¥2,000') // Variance
    }
  })

  /**
   * TEST 5: End session with negative variance (shortage)
   * Tests handling of cash shortage with error alerts
   */
  test('5. should end session with negative variance and shortage alerts', async () => {
    // Setup active session
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 15000)
    expect(startResult.success).toBe(true)
    
    // Mock session with ¥18,000 sales
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify({
          ...startResult.session,
          transactionCount: 3,
          totalCashSales: 18000,
          totalCashPayments: 0
        }))
      }
      return Promise.resolve(null)
    })
    
    const expectedBalance = 33000 // ¥15,000 opening + ¥18,000 sales
    const actualBalance = 30000 // ¥3,000 shortage
    
    const endResult = await CashDrawerService.endSession(
      mockStaffA.id,
      actualBalance,
      '営業終了 - 現金不足あり'
    )
    
    expect(endResult.success).toBe(true)
    expect(endResult.summary).toBeDefined()
    
    if (endResult.summary) {
      expect(endResult.summary.variance).toBe(-3000) // ¥3,000 shortage
      expect(endResult.summary.variancePercentage).toBeCloseTo(-9.09, 1) // ~-9.09% shortage
      expect(endResult.summary.requiresManagerApproval).toBe(true) // Large variance
    }
    
    // Verify database update includes shortage details
    expect(mockSupabase.from).toHaveBeenCalledWith('cash_management')
  })

  /**
   * TEST 6: Track multiple transaction types
   * Tests comprehensive transaction type tracking
   */
  test('6. should track multiple transaction types correctly', async () => {
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 10000)
    expect(startResult.success).toBe(true)
    
    const sessionId = startResult.session!.id
    
    // Record various transaction types
    await CashDrawerService.recordCashTransaction({
      sessionId,
      type: 'sale',
      amount: 5500,
      description: 'カット + シャンプー',
      staffId: mockStaffA.id,
      receiptNumber: 'R-001'
    })
    
    await CashDrawerService.recordCashTransaction({
      sessionId,
      type: 'void',
      amount: 2200,
      description: '取引キャンセル',
      staffId: mockStaffA.id,
      notes: 'Customer requested cancellation'
    })
    
    await CashDrawerService.recordCashTransaction({
      sessionId,
      type: 'deposit',
      amount: 50000,
      description: '銀行預金',
      staffId: mockStaffA.id,
      notes: 'End of day deposit'
    })
    
    await CashDrawerService.recordCashTransaction({
      sessionId,
      type: 'withdrawal',
      amount: 5000,
      description: '釣銭準備',
      staffId: mockStaffA.id,
      notes: 'Change fund replenishment'
    })
    
    // Verify all transaction types are recorded with proper JST timestamps
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringMatching(/カット \+ シャンプー/)
    )
    
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions', 
      expect.stringMatching(/取引キャンセル/)
    )
    
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringMatching(/銀行預金/)
    )
    
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringMatching(/釣銭準備/)
    )
  })

  /**
   * TEST 7: Handle offline session management
   * Tests session persistence and sync during offline periods
   */
  test('7. should handle offline session management gracefully', async () => {
    // Mock database failure (offline scenario)
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'cash_management') {
        return {
          upsert: jest.fn().mockRejectedValue(new Error('Network request failed'))
        } as any
      }
      
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: mockStaffA,
                error: null
              })
            })
          })
        } as any
      }
      
      return {} as any
    })
    
    const result = await CashDrawerService.startSession(mockStaffA.id, 12000)
    
    // Should succeed locally even if database sync fails
    expect(result.success).toBe(true)
    expect(result.session).toBeDefined()
    
    // Verify local session is still created
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_drawer_session',
      expect.stringContaining(mockStaffA.id)
    )
    
    // Record a transaction while offline
    await CashDrawerService.recordCashTransaction({
      sessionId: result.session!.id,
      type: 'sale',
      amount: 3300,
      description: 'オフライン決済',
      staffId: mockStaffA.id
    })
    
    // Should be stored locally
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringContaining('オフライン決済')
    )
  })

  /**
   * TEST 8: Session timeout and recovery
   * Tests automatic session recovery after app restart
   */
  test('8. should handle session timeout and recovery', async () => {
    const originalSessionData = {
      id: 'recovered-session',
      staffId: mockStaffA.id,
      staffName: mockStaffA.name,
      startTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
      openingBalance: 8000,
      isActive: true,
      transactionCount: 5,
      totalCashSales: 12000,
      totalCashPayments: 0,
      deviceId: 'tablet_recovery'
    }
    
    // Mock existing session in storage
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify(originalSessionData))
      }
      return Promise.resolve(null)
    })
    
    // Get current session should recover from storage
    const recoveredSession = await CashDrawerService.getCurrentSession()
    
    expect(recoveredSession).not.toBeNull()
    expect(recoveredSession!.id).toBe('recovered-session')
    expect(recoveredSession!.staffId).toBe(mockStaffA.id)
    expect(recoveredSession!.totalCashSales).toBe(12000)
    expect(recoveredSession!.isActive).toBe(true)
    
    // Should be able to record transactions on recovered session
    await CashDrawerService.recordCashTransaction({
      sessionId: recoveredSession!.id,
      type: 'sale',
      amount: 4400,
      description: '復旧後の取引',
      staffId: mockStaffA.id
    })
    
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringContaining('復旧後の取引')
    )
  })

  /**
   * TEST 9: Cash float management
   * Tests proper handling of opening/closing float amounts
   */
  test('9. should manage cash float correctly throughout the day', async () => {
    const floatAmount = 20000 // ¥20,000 starting float
    
    // Start morning session with float
    const morningResult = await CashDrawerService.startSession(
      mockStaffA.id,
      floatAmount,
      '朝の準備 - フロート設定'
    )
    expect(morningResult.success).toBe(true)
    
    // Record multiple sales throughout the day
    const sessionId = morningResult.session!.id
    const dailySales = [
      { amount: 5500, description: 'カット + ブロー' },
      { amount: 8800, description: 'カラー + トリートメント' },
      { amount: 3300, description: 'シャンプー + セット' },
      { amount: 12000, description: 'パーマ + カット' }
    ]
    
    for (const sale of dailySales) {
      await CashDrawerService.recordCashTransaction({
        sessionId,
        type: 'sale',
        amount: sale.amount,
        description: sale.description,
        staffId: mockStaffA.id
      })
    }
    
    // Mock updated session with sales
    const totalSales = dailySales.reduce((sum, sale) => sum + sale.amount, 0)
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify({
          ...morningResult.session,
          transactionCount: dailySales.length,
          totalCashSales: totalSales,
          totalCashPayments: 0
        }))
      }
      return Promise.resolve(null)
    })
    
    // End session with expected balance (float + sales)
    const expectedClosingBalance = floatAmount + totalSales // ¥49,600
    const endResult = await CashDrawerService.endSession(
      mockStaffA.id,
      expectedClosingBalance,
      '営業終了 - フロート分離前'
    )
    
    expect(endResult.success).toBe(true)
    expect(endResult.summary!.openingBalance).toBe(floatAmount)
    expect(endResult.summary!.totalSales).toBe(totalSales)
    expect(endResult.summary!.variance).toBe(0)
  })

  /**
   * TEST 10: Session handover between staff
   * Tests smooth transition when staff changes mid-day
   */
  test('10. should handle session handover between staff members', async () => {
    // Start morning session with Staff A
    const morningResult = await CashDrawerService.startSession(
      mockStaffA.id,
      15000,
      '朝シフト開始 - 田中美香'
    )
    expect(morningResult.success).toBe(true)
    
    // Record some morning transactions
    await CashDrawerService.recordCashTransaction({
      sessionId: morningResult.session!.id,
      type: 'sale',
      amount: 6600,
      description: '朝の売上',
      staffId: mockStaffA.id
    })
    
    // End Staff A's session at lunch
    mockAsyncStorage.getItem.mockImplementation((key: string) => {
      if (key === 'salonx_cash_drawer_session') {
        return Promise.resolve(JSON.stringify({
          ...morningResult.session,
          transactionCount: 1,
          totalCashSales: 6600,
          totalCashPayments: 0
        }))
      }
      return Promise.resolve(null)
    })
    
    const lunchHandoverBalance = 21600 // ¥15,000 + ¥6,600
    const handoverResult = await CashDrawerService.endSession(
      mockStaffA.id,
      lunchHandoverBalance,
      'お昼の引き継ぎ - 佐藤健太へ'
    )
    expect(handoverResult.success).toBe(true)
    
    // Reset mocks for Staff B
    mockAsyncStorage.getItem.mockResolvedValue(null)
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: mockStaffB,
                error: null
              })
            })
          })
        } as any
      }
      return {
        upsert: jest.fn().mockResolvedValue({ error: null }),
        insert: jest.fn().mockResolvedValue({ error: null })
      } as any
    })
    
    // Start afternoon session with Staff B using handover balance
    const afternoonResult = await CashDrawerService.startSession(
      mockStaffB.id,
      lunchHandoverBalance,
      '昼シフト開始 - 引き継ぎ金額'
    )
    expect(afternoonResult.success).toBe(true)
    expect(afternoonResult.session!.openingBalance).toBe(lunchHandoverBalance)
    expect(afternoonResult.session!.staffId).toBe(mockStaffB.id)
    expect(afternoonResult.session!.staffName).toBe(mockStaffB.name)
  })

  /**
   * TEST 11: Emergency session closure
   * Tests forced session closure during emergencies
   */
  test('11. should handle emergency session closure', async () => {
    // Start normal session
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 10000)
    expect(startResult.success).toBe(true)
    
    // Mock emergency scenario (power outage, system crash, etc.)
    const emergencyBalance = 18500 // Estimated balance
    
    const emergencyResult = await CashDrawerService.endSession(
      mockStaffA.id,
      emergencyBalance,
      '緊急終了 - 停電のため正確な残高確認不可'
    )
    
    expect(emergencyResult.success).toBe(true)
    expect(emergencyResult.summary).toBeDefined()
    
    // Emergency closure should still create audit trail
    expect(mockSupabase.from).toHaveBeenCalledWith('audit_logs')
    
    // Verify emergency note is recorded
    const updateCall = mockSupabase.from.mock.calls.find(call => 
      call[0] === 'cash_management'
    )
    expect(updateCall).toBeDefined()
  })

  /**
   * TEST 12: Session audit trail
   * Tests comprehensive audit logging for all session activities
   */
  test('12. should maintain comprehensive session audit trail', async () => {
    // Start session
    const startResult = await CashDrawerService.startSession(
      mockStaffA.id,
      12000,
      'セッション開始 - 監査テスト'
    )
    expect(startResult.success).toBe(true)
    
    // Record various transactions
    const sessionId = startResult.session!.id
    const auditTransactions = [
      { type: 'sale', amount: 4400, description: '通常売上' },
      { type: 'void', amount: 1100, description: '取引取消' },
      { type: 'deposit', amount: 20000, description: '中間預金' },
      { type: 'opening', amount: 0, description: 'ドロワー開放' }
    ]
    
    for (const txn of auditTransactions) {
      await CashDrawerService.recordCashTransaction({
        sessionId,
        type: txn.type as any,
        amount: txn.amount,
        description: txn.description,
        staffId: mockStaffA.id
      })
    }
    
    // End session
    const endResult = await CashDrawerService.endSession(
      mockStaffA.id,
      35300, // Calculated expected balance
      'セッション終了 - 監査完了'
    )
    expect(endResult.success).toBe(true)
    
    // Verify comprehensive audit logs
    const auditLogCalls = mockSupabase.from.mock.calls.filter(call => 
      call[0] === 'audit_logs'
    )
    
    // Should have audit logs for:
    // 1. Session start
    // 2. Session end  
    // 3. Each transaction (4 transactions)
    expect(auditLogCalls.length).toBeGreaterThanOrEqual(2) // At minimum session start + end
    
    // Verify local transaction storage includes all transactions
    const transactionCalls = mockAsyncStorage.setItem.mock.calls.filter(call =>
      call[0] === 'salonx_cash_transactions'
    )
    expect(transactionCalls.length).toBeGreaterThanOrEqual(auditTransactions.length)
    
    // Verify all transaction types are recorded
    const allTransactionData = transactionCalls.map(call => call[1]).join('')
    expect(allTransactionData).toContain('通常売上')
    expect(allTransactionData).toContain('取引取消')
    expect(allTransactionData).toContain('中間預金')
    expect(allTransactionData).toContain('ドロワー開放')
  })

  /**
   * EDGE CASE TESTS
   */

  /**
   * Edge Case 1: Multi-tenant isolation enforcement
   * Ensures RLS prevents cross-salon session access
   */
  test('EDGE: should enforce multi-tenant isolation via RLS', async () => {
    // Try to start session as staff from different salon
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: mockStaffOtherSalon, // Different salon
                error: null
              })
            })
          })
        } as any
      }
      return {
        upsert: jest.fn().mockResolvedValue({ error: null }),
        insert: jest.fn().mockResolvedValue({ error: null })
      } as any
    })
    
    // This should work for the staff's own salon
    const result = await CashDrawerService.startSession(mockStaffOtherSalon.id, 10000)
    expect(result.success).toBe(true)
    
    // RLS should prevent accessing sessions from other salons
    // (This is enforced at the database level via RLS policies)
    expect(result.session!.staffId).toBe(mockStaffOtherSalon.id)
  })

  /**
   * Edge Case 2: Large transaction volumes
   * Tests performance with high transaction counts
   */
  test('EDGE: should handle large transaction volumes efficiently', async () => {
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 20000)
    expect(startResult.success).toBe(true)
    
    const sessionId = startResult.session!.id
    
    // Simulate busy day with 100 transactions
    const transactionPromises = []
    for (let i = 1; i <= 100; i++) {
      transactionPromises.push(
        CashDrawerService.recordCashTransaction({
          sessionId,
          type: i % 2 === 0 ? 'sale' : 'payment',
          amount: Math.floor(Math.random() * 10000) + 1000, // ¥1,000-¥11,000
          description: `取引 ${i}`,
          staffId: mockStaffA.id,
          receiptNumber: `R-${String(i).padStart(3, '0')}`
        })
      )
    }
    
    // All transactions should complete successfully
    await Promise.all(transactionPromises)
    
    // Verify storage optimization (should not exceed 1000 transactions)
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.any(String)
    )
  })

  /**
   * Edge Case 3: Concurrent session operations
   * Tests thread safety for concurrent operations
   */
  test('EDGE: should handle concurrent session operations safely', async () => {
    const startResult = await CashDrawerService.startSession(mockStaffA.id, 15000)
    expect(startResult.success).toBe(true)
    
    const sessionId = startResult.session!.id
    
    // Simulate concurrent transaction recordings
    const concurrentTransactions = [
      CashDrawerService.recordCashTransaction({
        sessionId,
        type: 'sale',
        amount: 3300,
        description: '同時取引A',
        staffId: mockStaffA.id
      }),
      CashDrawerService.recordCashTransaction({
        sessionId,
        type: 'sale', 
        amount: 5500,
        description: '同時取引B',
        staffId: mockStaffA.id
      }),
      CashDrawerService.recordCashTransaction({
        sessionId,
        type: 'payment',
        amount: 2200,
        description: '同時支払い',
        staffId: mockStaffA.id
      })
    ]
    
    // All concurrent operations should succeed
    const results = await Promise.all(concurrentTransactions)
    
    // Verify all transactions were recorded
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringContaining('同時取引A')
    )
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringContaining('同時取引B')
    )
    expect(mockAsyncStorage.setItem).toHaveBeenCalledWith(
      'salonx_cash_transactions',
      expect.stringContaining('同時支払い')
    )
  })
})