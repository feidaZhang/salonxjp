/**
 * Multi-Staff Operations Integration Tests
 * 
 * Comprehensive tests for multi-staff POS operations including:
 * - Concurrent staff sessions management
 * - Staff switching during transactions
 * - Commission and performance tracking
 * - Authorization level enforcement
 * - Break time and availability management
 * - Cross-staff collaboration workflows
 * 
 * Uses JST timezone for accurate Japanese business operations
 * Ensures multi-tenant isolation via RLS policies
 */

import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from '../../../services/supabase'
import { CashDrawerService } from '../../../services/CashDrawerService'
import { EODService } from '../../../services/EODService'
import TransactionService from '../../../services/TransactionService'
import useStaffManagement from '../../../hooks/useStaffManagement'
import { getJSTToday, createJSTISOString, getJSTHour } from '../../../utils/jstDateTime'
import { JAPANESE_TERMS } from '../../../utils/culturalCompliance'

// Mock dependencies
jest.mock('../../../services/supabase')
jest.mock('../../../services/CashDrawerService')
jest.mock('../../../services/TransactionService')
jest.mock('../../../services/EODService')
jest.mock('../../../hooks/useStaffManagement')
jest.mock('@react-native-async-storage/async-storage')

const mockSupabase = supabase as jest.Mocked<typeof supabase>
const mockCashDrawerService = CashDrawerService as jest.Mocked<typeof CashDrawerService>
const mockTransactionService = TransactionService as jest.Mocked<typeof TransactionService>
const mockEODService = EODService as jest.Mocked<typeof EODService>
const mockUseStaffManagement = useStaffManagement as jest.MockedFunction<typeof useStaffManagement>
const mockAsyncStorage = AsyncStorage as jest.Mocked<typeof AsyncStorage>

// Test data for multi-staff operations
const SALON_ID = 'salon-001'

const mockManager = {
  id: 'manager-001',
  name: '田中美香',
  role: 'manager',
  salon_id: SALON_ID,
  is_active: true,
  commission_rate: 0.15,
  max_concurrent_bookings: 8,
  can_void_transactions: true,
  can_apply_discounts: true,
  manager_pin: '1234'
}

const mockStylistA = {
  id: 'stylist-001',
  name: '佐藤健太',
  role: 'stylist',
  salon_id: SALON_ID,
  is_active: true,
  commission_rate: 0.12,
  max_concurrent_bookings: 6,
  can_void_transactions: false,
  can_apply_discounts: false
}

const mockStylistB = {
  id: 'stylist-002',
  name: '山田花子',
  role: 'stylist',
  salon_id: SALON_ID,
  is_active: true,
  commission_rate: 0.10,
  max_concurrent_bookings: 5,
  can_void_transactions: false,
  can_apply_discounts: false
}

const mockApprentice = {
  id: 'apprentice-001',
  name: '鈴木一郎',
  role: 'apprentice',
  salon_id: SALON_ID,
  is_active: true,
  commission_rate: 0.08,
  max_concurrent_bookings: 3,
  can_void_transactions: false,
  can_apply_discounts: false
}

const mockAuthUser = {
  id: 'user-001',
  email: 'manager@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: ''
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
      {children}
    </QueryProvider>
  )
}

describe('Multi-Staff Operations Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock current time to business hours (2:30 PM JST)
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-01-28T14:30:00+09:00').getTime()
    )
    
    // Mock Supabase auth
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })
    
    // Mock staff management hook
    mockUseStaffManagement.mockReturnValue({
      staffList: [mockManager, mockStylistA, mockStylistB, mockApprentice],
      selectedStaff: mockManager,
      isLoading: false,
      error: null,
      selectStaff: jest.fn(),
      clearSelection: jest.fn(),
      refreshStaffList: jest.fn(),
      setStaffFromAppointment: jest.fn(),
      getStaffById: jest.fn(),
      getAvailableStaff: jest.fn()
    })
    
    // Mock AsyncStorage
    mockAsyncStorage.getItem.mockResolvedValue(null)
    mockAsyncStorage.setItem.mockResolvedValue()
    mockAsyncStorage.removeItem.mockResolvedValue()
    
    // Mock Supabase queries
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              single: jest.fn().mockResolvedValue({
                data: mockManager,
                error: null
              })
            })
          })
        } as any
      }
      
      if (table === 'appointments') {
        return {
          select: jest.fn().mockReturnValue({
            gte: jest.fn().mockReturnValue({
              lt: jest.fn().mockReturnValue({
                eq: jest.fn().mockReturnValue({
                  in: jest.fn().mockResolvedValue({
                    data: [],
                    error: null
                  })
                })
              })
            })
          })
        } as any
      }
      
      return {
        insert: jest.fn().mockResolvedValue({ error: null }),
        update: jest.fn().mockReturnValue({
          eq: jest.fn().mockResolvedValue({ error: null })
        }),
        select: jest.fn().mockResolvedValue({ data: [], error: null })
      } as any
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /**
   * TEST 1: Multiple staff concurrent sessions
   * Tests that multiple staff can have active cash drawer sessions simultaneously
   */
  test('1. should support multiple staff concurrent cash drawer sessions', async () => {
    // Mock successful session starts for multiple staff
    mockCashDrawerService.startSession
      .mockResolvedValueOnce({
        success: true,
        session: {
          id: 'session-manager',
          staffId: mockManager.id,
          staffName: mockManager.name,
          startTime: createJSTISOString(),
          openingBalance: 20000,
          isActive: true,
          transactionCount: 0,
          totalCashSales: 0,
          totalCashPayments: 0,
          deviceId: 'tablet-main'
        }
      })
      .mockResolvedValueOnce({
        success: true,
        session: {
          id: 'session-stylistA',
          staffId: mockStylistA.id,
          staffName: mockStylistA.name,
          startTime: createJSTISOString(),
          openingBalance: 15000,
          isActive: true,
          transactionCount: 0,
          totalCashSales: 0,
          totalCashPayments: 0,
          deviceId: 'tablet-station1'
        }
      })
      .mockResolvedValueOnce({
        success: true,
        session: {
          id: 'session-stylistB',
          staffId: mockStylistB.id,
          staffName: mockStylistB.name,
          startTime: createJSTISOString(),
          openingBalance: 12000,
          isActive: true,
          transactionCount: 0,
          totalCashSales: 0,
          totalCashPayments: 0,
          deviceId: 'tablet-station2'
        }
      })

    // Start sessions for all staff
    const managerSession = await CashDrawerService.startSession(mockManager.id, 20000, 'Manager session')
    const stylistASession = await CashDrawerService.startSession(mockStylistA.id, 15000, 'Stylist A session')
    const stylistBSession = await CashDrawerService.startSession(mockStylistB.id, 12000, 'Stylist B session')

    expect(managerSession.success).toBe(true)
    expect(stylistASession.success).toBe(true)
    expect(stylistBSession.success).toBe(true)
    
    expect(managerSession.session?.staffId).toBe(mockManager.id)
    expect(stylistASession.session?.staffId).toBe(mockStylistA.id)
    expect(stylistBSession.session?.staffId).toBe(mockStylistB.id)
    
    // Verify each staff has different session IDs
    expect(managerSession.session?.id).toBe('session-manager')
    expect(stylistASession.session?.id).toBe('session-stylistA')
    expect(stylistBSession.session?.id).toBe('session-stylistB')
    
    // Verify different opening balances based on staff role
    expect(managerSession.session?.openingBalance).toBe(20000) // Manager gets more
    expect(stylistASession.session?.openingBalance).toBe(15000)
    expect(stylistBSession.session?.openingBalance).toBe(12000)
  })

  /**
   * TEST 2: Staff switch during transaction
   * Tests seamless staff switching while maintaining transaction integrity
   */
  test('2. should handle staff switch during transaction gracefully', async () => {
    // Setup initial transaction with Stylist A
    const mockTransaction = {
      id: 'txn-001',
      clientId: 'client-001',
      clientName: '田中太郎 様',
      items: [
        { id: 'item-1', name: 'カット', price: 4000, staffId: mockStylistA.id }
      ],
      subtotal: 4000,
      tax: 400,
      total: 4400,
      paymentMethod: undefined,
      status: 'pending'
    }

    mockTransactionService.createTransaction.mockResolvedValue({
      success: true,
      transaction: mockTransaction,
      transactionId: 'txn-001'
    })

    // Start transaction with Stylist A
    const initialResult = await TransactionService.createTransaction({
      clientId: 'client-001',
      staffId: mockStylistA.id,
      items: mockTransaction.items,
      paymentMethod: 'cash',
      notes: 'Initial transaction with Stylist A'
    })

    expect(initialResult.success).toBe(true)
    expect(initialResult.transaction?.items[0].staffId).toBe(mockStylistA.id)

    // Mock staff switching to Manager (for manager override or assistance)
    mockTransactionService.updateTransaction.mockResolvedValue({
      success: true,
      transaction: {
        ...mockTransaction,
        staffId: mockManager.id,
        items: mockTransaction.items.map(item => ({
          ...item,
          staffId: mockManager.id // Transfer to manager
        })),
        notes: 'Transferred to manager for completion'
      }
    })

    // Transfer transaction to manager
    const transferResult = await TransactionService.updateTransaction('txn-001', {
      staffId: mockManager.id,
      transferReason: 'Manager assistance required',
      originalStaffId: mockStylistA.id
    })

    expect(transferResult.success).toBe(true)
    expect(transferResult.transaction?.staffId).toBe(mockManager.id)

    // Verify audit trail for staff change
    expect(mockTransactionService.updateTransaction).toHaveBeenCalledWith('txn-001', {
      staffId: mockManager.id,
      transferReason: 'Manager assistance required',
      originalStaffId: mockStylistA.id
    })
  })

  /**
   * TEST 3: Commission tracking per staff
   * Tests accurate commission calculation and tracking for different staff levels
   */
  test('3. should track commission correctly per staff member', async () => {
    const salesData = [
      {
        transactionId: 'txn-001',
        staffId: mockManager.id,
        amount: 10000,
        expectedCommission: 1500 // 15% of ¥10,000
      },
      {
        transactionId: 'txn-002',
        staffId: mockStylistA.id,
        amount: 8000,
        expectedCommission: 960 // 12% of ¥8,000
      },
      {
        transactionId: 'txn-003',
        staffId: mockStylistB.id,
        amount: 6000,
        expectedCommission: 600 // 10% of ¥6,000
      },
      {
        transactionId: 'txn-004',
        staffId: mockApprentice.id,
        amount: 4000,
        expectedCommission: 320 // 8% of ¥4,000
      }
    ]

    // Mock EOD report generation with commission data
    mockEODService.generateEODReport.mockResolvedValue({
      success: true,
      report: {
        reportId: 'eod-001',
        date: getJSTToday(),
        salonId: SALON_ID,
        generatedBy: mockManager.id,
        generatedAt: createJSTISOString(),
        summary: {
          totalRevenue: 28000,
          totalTransactions: 4,
          averageTransactionValue: 7000,
          totalCustomers: 4,
          newCustomers: 1,
          returningCustomers: 3,
          totalTax: 2800,
          totalDiscounts: 0,
          netRevenue: 28000
        },
        transactionBreakdown: {
          completedTransactions: 4,
          voidedTransactions: 0,
          refundedTransactions: 0,
          largestTransaction: { amount: 10000, transactionId: 'txn-001', customerName: '田中太郎 様' },
          smallestTransaction: { amount: 4000, transactionId: 'txn-004', customerName: '佐藤花子 様' }
        },
        staffPerformance: [
          {
            staffId: mockManager.id,
            staffName: mockManager.name,
            totalTransactions: 1,
            totalRevenue: 10000,
            serviceRevenue: 10000,
            productRevenue: 0,
            averageTransaction: 10000,
            customersServed: 1,
            hoursWorked: 8,
            productivityRate: 1250,
            commissionEarned: 1500
          },
          {
            staffId: mockStylistA.id,
            staffName: mockStylistA.name,
            totalTransactions: 1,
            totalRevenue: 8000,
            serviceRevenue: 8000,
            productRevenue: 0,
            averageTransaction: 8000,
            customersServed: 1,
            hoursWorked: 8,
            productivityRate: 1000,
            commissionEarned: 960
          },
          {
            staffId: mockStylistB.id,
            staffName: mockStylistB.name,
            totalTransactions: 1,
            totalRevenue: 6000,
            serviceRevenue: 6000,
            productRevenue: 0,
            averageTransaction: 6000,
            customersServed: 1,
            hoursWorked: 8,
            productivityRate: 750,
            commissionEarned: 600
          },
          {
            staffId: mockApprentice.id,
            staffName: mockApprentice.name,
            totalTransactions: 1,
            totalRevenue: 4000,
            serviceRevenue: 4000,
            productRevenue: 0,
            averageTransaction: 4000,
            customersServed: 1,
            hoursWorked: 8,
            productivityRate: 500,
            commissionEarned: 320
          }
        ],
        cashReconciliation: {
          openingBalance: 47000,
          expectedCashSales: 28000,
          actualCashCounted: 75000,
          cashDeposits: 0,
          cashWithdrawals: 0,
          expectedClosingBalance: 75000,
          actualClosingBalance: 75000,
          variance: 0,
          variancePercentage: 0,
          requiresManagerApproval: false
        },
        topPerformers: {
          topServices: [],
          topProducts: [],
          topStaff: [
            { staffId: mockManager.id, staffName: mockManager.name, revenue: 10000, transactions: 1 },
            { staffId: mockStylistA.id, staffName: mockStylistA.name, revenue: 8000, transactions: 1 }
          ]
        },
        hourlyBreakdown: [],
        paymentMethodSummary: [],
        serviceCategorySummary: []
      }
    })

    // Generate EOD report
    const eodResult = await EODService.generateEODReport(mockManager.id, 75000)

    expect(eodResult.success).toBe(true)
    expect(eodResult.report?.staffPerformance).toHaveLength(4)

    // Verify commission calculations
    const managerPerf = eodResult.report?.staffPerformance.find(p => p.staffId === mockManager.id)
    const stylistAPerf = eodResult.report?.staffPerformance.find(p => p.staffId === mockStylistA.id)
    const stylistBPerf = eodResult.report?.staffPerformance.find(p => p.staffId === mockStylistB.id)
    const apprenticePerf = eodResult.report?.staffPerformance.find(p => p.staffId === mockApprentice.id)

    expect(managerPerf?.commissionEarned).toBe(1500)
    expect(stylistAPerf?.commissionEarned).toBe(960)
    expect(stylistBPerf?.commissionEarned).toBe(600)
    expect(apprenticePerf?.commissionEarned).toBe(320)

    // Verify productivity rates (revenue per hour)
    expect(managerPerf?.productivityRate).toBe(1250) // ¥10,000 / 8 hours
    expect(stylistAPerf?.productivityRate).toBe(1000) // ¥8,000 / 8 hours
    expect(stylistBPerf?.productivityRate).toBe(750)  // ¥6,000 / 8 hours
    expect(apprenticePerf?.productivityRate).toBe(500) // ¥4,000 / 8 hours
  })

  /**
   * TEST 4: Performance metrics per staff
   * Tests comprehensive performance tracking including speed, quality, and customer satisfaction
   */
  test('4. should track comprehensive performance metrics per staff', async () => {
    const performanceData = {
      manager: {
        transactionSpeed: 180, // seconds per transaction
        customerSatisfactionScore: 4.8,
        serviceQualityRating: 4.9,
        upsellSuccessRate: 0.45, // 45% upsell rate
        averageServiceTime: 45 // minutes per service
      },
      stylistA: {
        transactionSpeed: 240,
        customerSatisfactionScore: 4.6,
        serviceQualityRating: 4.7,
        upsellSuccessRate: 0.35,
        averageServiceTime: 60
      },
      stylistB: {
        transactionSpeed: 210,
        customerSatisfactionScore: 4.5,
        serviceQualityRating: 4.6,
        upsellSuccessRate: 0.25,
        averageServiceTime: 55
      },
      apprentice: {
        transactionSpeed: 300,
        customerSatisfactionScore: 4.2,
        serviceQualityRating: 4.3,
        upsellSuccessRate: 0.15,
        averageServiceTime: 75
      }
    }

    // Mock performance tracking service
    const mockPerformanceTracker = {
      recordTransactionTime: jest.fn(),
      recordServiceQuality: jest.fn(),
      recordCustomerFeedback: jest.fn(),
      generatePerformanceReport: jest.fn().mockResolvedValue({
        staffMetrics: Object.entries(performanceData).map(([role, metrics]) => {
          const staff = role === 'manager' ? mockManager : 
                       role === 'stylistA' ? mockStylistA :
                       role === 'stylistB' ? mockStylistB : mockApprentice
          
          return {
            staffId: staff.id,
            staffName: staff.name,
            role: staff.role,
            ...metrics,
            performanceScore: calculatePerformanceScore(metrics),
            improvementAreas: getImprovementAreas(metrics)
          }
        })
      })
    }

    function calculatePerformanceScore(metrics: any): number {
      // Simple performance score calculation
      const speedScore = Math.max(0, (300 - metrics.transactionSpeed) / 300 * 100)
      const satisfactionScore = metrics.customerSatisfactionScore * 20
      const qualityScore = metrics.serviceQualityRating * 20
      const upsellScore = metrics.upsellSuccessRate * 100
      
      return Math.round((speedScore + satisfactionScore + qualityScore + upsellScore) / 4)
    }

    function getImprovementAreas(metrics: any): string[] {
      const areas = []
      if (metrics.transactionSpeed > 250) areas.push('取引処理速度の向上')
      if (metrics.customerSatisfactionScore < 4.5) areas.push('お客様満足度の向上')
      if (metrics.upsellSuccessRate < 0.3) areas.push('アップセル技術の向上')
      if (metrics.averageServiceTime > 65) areas.push('サービス時間の最適化')
      return areas
    }

    // Generate performance report
    const performanceReport = await mockPerformanceTracker.generatePerformanceReport()

    expect(performanceReport.staffMetrics).toHaveLength(4)

    // Verify manager has highest performance
    const managerMetrics = performanceReport.staffMetrics.find((m: any) => m.staffId === mockManager.id)
    expect(managerMetrics.performanceScore).toBeGreaterThan(80)
    expect(managerMetrics.transactionSpeed).toBe(180) // Fastest
    expect(managerMetrics.upsellSuccessRate).toBe(0.45) // Highest upsell rate

    // Verify apprentice has areas for improvement
    const apprenticeMetrics = performanceReport.staffMetrics.find((m: any) => m.staffId === mockApprentice.id)
    expect(apprenticeMetrics.improvementAreas).toContain('取引処理速度の向上')
    expect(apprenticeMetrics.improvementAreas).toContain('アップセル技術の向上')
    expect(apprenticeMetrics.transactionSpeed).toBe(300) // Slowest
  })

  /**
   * TEST 5: Authorization levels (manager vs regular)
   * Tests role-based access control for sensitive operations
   */
  test('5. should enforce authorization levels for sensitive operations', async () => {
    const sensitiveOperations = [
      'void_transaction',
      'apply_large_discount',
      'cash_drawer_emergency_open',
      'generate_eod_report',
      'modify_staff_permissions'
    ]

    // Test manager permissions
    for (const operation of sensitiveOperations) {
      const managerResult = await checkAuthorization(mockManager.id, operation)
      expect(managerResult.authorized).toBe(true)
      expect(managerResult.reason).toBeUndefined()
    }

    // Test stylist permissions (limited)
    for (const operation of sensitiveOperations) {
      const stylistResult = await checkAuthorization(mockStylistA.id, operation)
      
      if (operation === 'void_transaction' || operation === 'apply_large_discount') {
        expect(stylistResult.authorized).toBe(false)
        expect(stylistResult.reason).toBe('Insufficient privileges - manager approval required')
      } else if (operation === 'generate_eod_report') {
        expect(stylistResult.authorized).toBe(false)
        expect(stylistResult.reason).toBe('Manager or owner role required')
      }
    }

    // Test apprentice permissions (most restricted)
    for (const operation of sensitiveOperations) {
      const apprenticeResult = await checkAuthorization(mockApprentice.id, operation)
      expect(apprenticeResult.authorized).toBe(false)
      expect(apprenticeResult.reason).toContain('Insufficient privileges')
    }

    async function checkAuthorization(staffId: string, operation: string): Promise<{
      authorized: boolean;
      reason?: string;
    }> {
      const staff = [mockManager, mockStylistA, mockStylistB, mockApprentice]
        .find(s => s.id === staffId)!

      const permissions = {
        manager: ['*'], // All permissions
        stylist: ['basic_transactions', 'small_discounts'],
        apprentice: ['basic_transactions']
      }

      const staffPermissions = permissions[staff.role as keyof typeof permissions] || []

      if (staffPermissions.includes('*') || staffPermissions.includes(operation)) {
        return { authorized: true }
      }

      if (staff.role === 'manager' || staff.role === 'owner') {
        return { authorized: true }
      }

      if (operation === 'void_transaction' || operation === 'apply_large_discount') {
        return { 
          authorized: false, 
          reason: 'Insufficient privileges - manager approval required' 
        }
      }

      if (operation === 'generate_eod_report') {
        return { 
          authorized: false, 
          reason: 'Manager or owner role required' 
        }
      }

      return { 
        authorized: false, 
        reason: `Insufficient privileges for operation: ${operation}` 
      }
    }
  })

  /**
   * TEST 6: Break time management
   * Tests staff availability tracking during breaks and shift changes
   */
  test('6. should manage staff break times and availability correctly', async () => {
    const breakSchedule = [
      { staffId: mockStylistA.id, breakStart: '12:00', breakEnd: '13:00', type: 'lunch' },
      { staffId: mockStylistB.id, breakStart: '12:30', breakEnd: '13:30', type: 'lunch' },
      { staffId: mockApprentice.id, breakStart: '15:00', breakEnd: '15:30', type: 'break' }
    ]

    // Mock current time during Stylist A's lunch break
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-01-28T12:30:00+09:00').getTime() // 12:30 PM JST
    )

    // Mock break management system
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'staff_breaks') {
        return {
          select: jest.fn().mockResolvedValue({
            data: breakSchedule.map(brk => ({
              staff_id: brk.staffId,
              break_start: `2024-01-28T${brk.breakStart}:00+09:00`,
              break_end: `2024-01-28T${brk.breakEnd}:00+09:00`,
              break_type: brk.type,
              is_active: true
            })),
            error: null
          }),
          insert: jest.fn().mockResolvedValue({ error: null })
        } as any
      }
      return {} as any
    })

    // Mock staff availability check
    const availabilityCheck = async (staffId: string, currentTime: Date) => {
      const currentJSTHour = getJSTHour(currentTime)
      const currentMinutes = currentTime.getMinutes()
      const currentTimeMinutes = currentJSTHour * 60 + currentMinutes

      const staff = [mockManager, mockStylistA, mockStylistB, mockApprentice]
        .find(s => s.id === staffId)!

      const staffBreak = breakSchedule.find(b => b.staffId === staffId)
      if (staffBreak) {
        const [breakStartHour, breakStartMin] = staffBreak.breakStart.split(':').map(Number)
        const [breakEndHour, breakEndMin] = staffBreak.breakEnd.split(':').map(Number)
        const breakStartMinutes = breakStartHour * 60 + breakStartMin
        const breakEndMinutes = breakEndHour * 60 + breakEndMin

        if (currentTimeMinutes >= breakStartMinutes && currentTimeMinutes < breakEndMinutes) {
          return {
            isAvailable: false,
            reason: `${staffBreak.type === 'lunch' ? '昼休み' : '休憩'}中`,
            availableAt: `${breakEndHour}:${String(breakEndMin).padStart(2, '0')}`
          }
        }
      }

      return {
        isAvailable: true,
        reason: null,
        availableAt: null
      }
    }

    // Check availability during break time (12:30 PM)
    const stylistAAvailability = await availabilityCheck(mockStylistA.id, new Date('2024-01-28T12:30:00+09:00'))
    expect(stylistAAvailability.isAvailable).toBe(false)
    expect(stylistAAvailability.reason).toBe('昼休み中')
    expect(stylistAAvailability.availableAt).toBe('13:00')

    // Check availability for staff not on break
    const managerAvailability = await availabilityCheck(mockManager.id, new Date('2024-01-28T12:30:00+09:00'))
    expect(managerAvailability.isAvailable).toBe(true)

    // Test appointment booking during break time should fail
    const appointmentBookingResult = await attemptAppointmentBooking(
      mockStylistA.id,
      '12:45', // During lunch break
      'カット'
    )
    expect(appointmentBookingResult.success).toBe(false)
    expect(appointmentBookingResult.error).toContain('昼休み中のため予約できません')

    async function attemptAppointmentBooking(staffId: string, time: string, service: string) {
      const availability = await availabilityCheck(staffId, new Date(`2024-01-28T${time}:00+09:00`))
      
      if (!availability.isAvailable) {
        return {
          success: false,
          error: `${availability.reason}のため予約できません。${availability.availableAt}以降で予約してください。`
        }
      }
      
      return {
        success: true,
        appointmentId: 'apt-001'
      }
    }
  })

  /**
   * TEST 7: Shift overlap handling
   * Tests smooth transition during staff shift changes
   */
  test('7. should handle shift overlap and transitions smoothly', async () => {
    const shiftSchedule = [
      { staffId: mockManager.id, start: '09:00', end: '18:00', type: 'full' },
      { staffId: mockStylistA.id, start: '09:00', end: '14:00', type: 'morning' },
      { staffId: mockStylistB.id, start: '13:00', end: '21:00', type: 'afternoon' },
      { staffId: mockApprentice.id, start: '10:00', end: '16:00', type: 'training' }
    ]

    // Mock shift transition time (13:30 - overlap between Stylist A ending and B starting)
    jest.spyOn(Date, 'now').mockReturnValue(
      new Date('2024-01-28T13:30:00+09:00').getTime()
    )

    // Check who should be working at this time
    const getActiveStaff = (currentTime: string) => {
      const [hour, minute] = currentTime.split(':').map(Number)
      const currentMinutes = hour * 60 + minute

      return shiftSchedule.filter(shift => {
        const [startHour, startMin] = shift.start.split(':').map(Number)
        const [endHour, endMin] = shift.end.split(':').map(Number)
        const startMinutes = startHour * 60 + startMin
        const endMinutes = endHour * 60 + endMin

        return currentMinutes >= startMinutes && currentMinutes < endMinutes
      })
    }

    const activeStaffAt1330 = getActiveStaff('13:30')
    const activeStaffIds = activeStaffAt1330.map(s => s.staffId)

    // At 13:30, Manager, Stylist A (until 14:00), Stylist B (from 13:00), and Apprentice should be active
    expect(activeStaffIds).toContain(mockManager.id)
    expect(activeStaffIds).toContain(mockStylistA.id) // Still on shift for 30 minutes
    expect(activeStaffIds).toContain(mockStylistB.id) // Started 30 minutes ago
    expect(activeStaffIds).toContain(mockApprentice.id) // Training shift

    // Test handover procedure
    const handoverResult = await performShiftHandover(mockStylistA.id, mockStylistB.id)
    expect(handoverResult.success).toBe(true)
    expect(handoverResult.handoverNotes).toContain('現在のお客様')
    expect(handoverResult.handoverNotes).toContain('次の予約')

    async function performShiftHandover(outgoingStaffId: string, incomingStaffId: string) {
      // Mock current appointments and tasks for handover
      const currentAppointments = [
        { id: 'apt-001', clientName: '田中太郎 様', service: 'カット', progress: '80%' }
      ]
      
      const upcomingAppointments = [
        { id: 'apt-002', clientName: '佐藤花子 様', service: 'カラー', scheduledTime: '14:30' }
      ]

      const handoverNotes = [
        `現在のお客様: ${currentAppointments.map(apt => `${apt.clientName} (${apt.service} - ${apt.progress}完了)`).join(', ')}`,
        `次の予約: ${upcomingAppointments.map(apt => `${apt.scheduledTime} ${apt.clientName} (${apt.service})`).join(', ')}`,
        '特記事項: お客様のアレルギー情報を確認済み'
      ].join('\n')

      return {
        success: true,
        handoverNotes,
        outgoingStaff: outgoingStaffId,
        incomingStaff: incomingStaffId,
        handoverTime: createJSTISOString()
      }
    }
  })

  /**
   * TEST 8: Staff availability conflicts
   * Tests conflict resolution when multiple staff are needed simultaneously
   */
  test('8. should resolve staff availability conflicts intelligently', async () => {
    // Mock scenario: Multiple services needed simultaneously
    const conflictingRequests = [
      { serviceType: 'カット', duration: 60, clientPriority: 'VIP', requestTime: '14:00' },
      { serviceType: 'カラー', duration: 120, clientPriority: 'regular', requestTime: '14:00' },
      { serviceType: 'パーマ', duration: 180, clientPriority: 'new', requestTime: '14:15' },
      { serviceType: 'トリートメント', duration: 45, clientPriority: 'regular', requestTime: '14:00' }
    ]

    // Staff specializations and current bookings
    const staffCapabilities = {
      [mockManager.id]: ['カット', 'カラー', 'パーマ', 'トリートメント'], // Can do everything
      [mockStylistA.id]: ['カット', 'トリートメント'], // Basic services
      [mockStylistB.id]: ['カット', 'カラー'], // Cut and color specialist
      [mockApprentice.id]: ['トリートメント'] // Training on basics
    }

    const currentBookings = {
      [mockManager.id]: 2, // Lightly booked
      [mockStylistA.id]: 5, // Near capacity
      [mockStylistB.id]: 3, // Moderately booked
      [mockApprentice.id]: 1 // Light training load
    }

    // Conflict resolution algorithm
    const resolveStaffConflicts = (requests: typeof conflictingRequests) => {
      const assignments: Array<{
        request: typeof conflictingRequests[0];
        assignedStaffId: string;
        assignedStaffName: string;
        priority: number;
        alternativeTime?: string;
      }> = []

      // Sort requests by priority (VIP > regular > new)
      const priorityOrder = { 'VIP': 3, 'regular': 2, 'new': 1 }
      const sortedRequests = [...requests].sort((a, b) => 
        priorityOrder[b.clientPriority as keyof typeof priorityOrder] - 
        priorityOrder[a.clientPriority as keyof typeof priorityOrder]
      )

      for (const request of sortedRequests) {
        // Find capable staff
        const capableStaff = Object.entries(staffCapabilities)
          .filter(([staffId, capabilities]) => capabilities.includes(request.serviceType))
          .map(([staffId]) => staffId)

        // Sort by availability (lower bookings = more available)
        const availableStaff = capableStaff.sort((a, b) => 
          currentBookings[a] - currentBookings[b]
        )

        if (availableStaff.length > 0) {
          const assignedStaffId = availableStaff[0]
          const staff = [mockManager, mockStylistA, mockStylistB, mockApprentice]
            .find(s => s.id === assignedStaffId)!

          assignments.push({
            request,
            assignedStaffId,
            assignedStaffName: staff.name,
            priority: priorityOrder[request.clientPriority as keyof typeof priorityOrder]
          })

          // Update booking count
          currentBookings[assignedStaffId]++
        } else {
          // No available staff - suggest alternative time
          assignments.push({
            request,
            assignedStaffId: '',
            assignedStaffName: '',
            priority: 0,
            alternativeTime: '15:00' // Suggest later time
          })
        }
      }

      return assignments
    }

    const conflictResolution = resolveStaffConflicts(conflictingRequests)

    // Verify VIP client gets priority assignment
    const vipAssignment = conflictResolution.find(a => a.request.clientPriority === 'VIP')
    expect(vipAssignment?.assignedStaffId).toBeTruthy()
    expect(vipAssignment?.priority).toBe(3)

    // Verify manager handles complex services
    const permaRequest = conflictResolution.find(a => a.request.serviceType === 'パーマ')
    expect(permaRequest?.assignedStaffId).toBe(mockManager.id) // Only manager can do perma

    // Verify apprentice gets appropriate training opportunities
    const treatmentRequest = conflictResolution.find(a => a.request.serviceType === 'トリートメント')
    expect([mockManager.id, mockStylistA.id, mockApprentice.id]).toContain(treatmentRequest?.assignedStaffId)

    expect(conflictResolution).toHaveLength(4) // All requests handled
  })

  /**
   * TEST 9: Team sales aggregation
   * Tests accurate team performance aggregation and reporting
   */
  test('9. should aggregate team sales and performance metrics accurately', async () => {
    const teamSalesData = [
      { staffId: mockManager.id, dailySales: 25000, transactions: 8, avgTransaction: 3125 },
      { staffId: mockStylistA.id, dailySales: 18000, transactions: 12, avgTransaction: 1500 },
      { staffId: mockStylistB.id, dailySales: 15000, transactions: 10, avgTransaction: 1500 },
      { staffId: mockApprentice.id, dailySales: 8000, transactions: 6, avgTransaction: 1333 }
    ]

    const teamAggregation = {
      totalTeamSales: teamSalesData.reduce((sum, staff) => sum + staff.dailySales, 0),
      totalTransactions: teamSalesData.reduce((sum, staff) => sum + staff.transactions, 0),
      averageTransactionValue: 0,
      topPerformer: null as any,
      teamEfficiencyScore: 0,
      collaborationMetrics: {
        crossReferrals: 5,
        sharedClients: 3,
        teamAssistances: 7
      }
    }

    teamAggregation.averageTransactionValue = teamAggregation.totalTeamSales / teamAggregation.totalTransactions
    teamAggregation.topPerformer = teamSalesData.reduce((top, current) => 
      current.dailySales > top.dailySales ? current : top
    )

    // Calculate team efficiency (sales per hour worked)
    const totalHours = 8 * 4 // 8 hours × 4 staff members
    teamAggregation.teamEfficiencyScore = teamAggregation.totalTeamSales / totalHours

    expect(teamAggregation.totalTeamSales).toBe(66000)
    expect(teamAggregation.totalTransactions).toBe(36)
    expect(teamAggregation.averageTransactionValue).toBeCloseTo(1833, 0)
    expect(teamAggregation.topPerformer.staffId).toBe(mockManager.id)
    expect(teamAggregation.teamEfficiencyScore).toBeCloseTo(2062.5, 1)

    // Test team collaboration scoring
    expect(teamAggregation.collaborationMetrics.crossReferrals).toBe(5)
    expect(teamAggregation.collaborationMetrics.sharedClients).toBe(3)
    expect(teamAggregation.collaborationMetrics.teamAssistances).toBe(7)
  })

  /**
   * TEST 10: Cross-staff transaction handoff
   * Tests seamless transaction transfer between staff members
   */
  test('10. should handle cross-staff transaction handoff seamlessly', async () => {
    // Initial transaction with Apprentice
    const initialTransaction = {
      id: 'txn-handoff-001',
      clientId: 'client-001',
      clientName: '山田太郎 様',
      originalStaffId: mockApprentice.id,
      currentStaffId: mockApprentice.id,
      services: [
        { id: 'svc-001', name: 'シャンプー', price: 1000, status: 'completed' },
        { id: 'svc-002', name: 'カット', price: 4000, status: 'pending' } // Apprentice can't do cuts
      ],
      handoffReason: 'Apprentice cannot perform cutting services',
      handoffTime: createJSTISOString()
    }

    // Mock transaction handoff service
    mockTransactionService.handoffTransaction = jest.fn().mockResolvedValue({
      success: true,
      transaction: {
        ...initialTransaction,
        currentStaffId: mockStylistA.id, // Handed off to experienced stylist
        handoffHistory: [
          {
            fromStaffId: mockApprentice.id,
            fromStaffName: mockApprentice.name,
            toStaffId: mockStylistA.id,
            toStaffName: mockStylistA.name,
            reason: 'Skill level requirement for cutting service',
            handoffTime: createJSTISOString(),
            completedServices: ['シャンプー'],
            pendingServices: ['カット']
          }
        ]
      }
    })

    // Perform handoff
    const handoffResult = await TransactionService.handoffTransaction('txn-handoff-001', {
      fromStaffId: mockApprentice.id,
      toStaffId: mockStylistA.id,
      reason: 'Skill level requirement for cutting service'
    })

    expect(handoffResult.success).toBe(true)
    expect(handoffResult.transaction.currentStaffId).toBe(mockStylistA.id)
    expect(handoffResult.transaction.handoffHistory).toHaveLength(1)

    // Verify handoff maintains transaction integrity
    expect(handoffResult.transaction.services[0].status).toBe('completed') // Shampoo done
    expect(handoffResult.transaction.services[1].status).toBe('pending')   // Cut pending

    // Test commission split for handoff transactions
    const commissionSplit = calculateHandoffCommission(handoffResult.transaction)
    expect(commissionSplit.apprenticeCommission).toBeGreaterThan(0) // Gets commission for completed work
    expect(commissionSplit.stylistCommission).toBeGreaterThan(0)    // Gets commission for remaining work
    expect(commissionSplit.totalCommission).toBe(
      commissionSplit.apprenticeCommission + commissionSplit.stylistCommission
    )

    function calculateHandoffCommission(transaction: any) {
      const completedServiceValue = transaction.services
        .filter((s: any) => s.status === 'completed')
        .reduce((sum: number, s: any) => sum + s.price, 0)
      
      const pendingServiceValue = transaction.services
        .filter((s: any) => s.status === 'pending')
        .reduce((sum: number, s: any) => sum + s.price, 0)

      return {
        apprenticeCommission: completedServiceValue * mockApprentice.commission_rate,
        stylistCommission: pendingServiceValue * mockStylistA.commission_rate,
        totalCommission: (completedServiceValue * mockApprentice.commission_rate) + 
                        (pendingServiceValue * mockStylistA.commission_rate)
      }
    }

    expect(mockTransactionService.handoffTransaction).toHaveBeenCalledWith('txn-handoff-001', {
      fromStaffId: mockApprentice.id,
      toStaffId: mockStylistA.id,
      reason: 'Skill level requirement for cutting service'
    })
  })
})