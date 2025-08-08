/**
 * BSM POS-001 Service Checkout Integration Tests
 * 
 * Tests the complete service checkout workflow from appointment selection to transaction completion.
 * Covers BSM scenario POS-001: "As staff, I process payments"
 * 
 * Key Requirements:
 * - Services pre-loaded from appointment
 * - Client pre-selected 
 * - Price calculated with 10% tax
 * - Staff assignment validation
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import AppointmentService from '../../../services/AppointmentService'
import POSScreen from '../../../screens/POSScreen'
import { AuthProvider } from '../../../contexts/AuthContext'
import { JAPANESE_TERMS } from '../../../utils/culturalCompliance'

// Mock services
jest.mock('../../../services/supabase')
jest.mock('../../../services/TransactionService')
jest.mock('../../../services/AppointmentService')
jest.mock('react-native/Libraries/Alert/Alert')

const mockAlert = Alert as jest.MockedFunction<typeof Alert>

// Mock data for BSM POS-001 scenario
const mockActiveAppointment = {
  appointmentId: 'apt-001',
  clientId: 'client-001',
  clientName: '田中太郎',
  clientFormalName: '田中太郎 様',
  staffId: 'staff-001',
  staffName: '佐藤美香',
  startTime: new Date('2024-01-28T10:00:00'),
  endTime: new Date('2024-01-28T11:30:00'),
  status: 'confirmed',
  totalPrice: 5500, // ¥5,000 + 10% tax
  services: [
    {
      serviceId: 'service-001',
      serviceName: 'カット',
      price: 4400, // ¥4,000 + tax
      durationMinutes: 60,
      staffId: 'staff-001',
      staffName: '佐藤美香'
    },
    {
      serviceId: 'service-002', 
      serviceName: 'シャンプー',
      price: 1100, // ¥1,000 + tax
      durationMinutes: 30,
      staffId: 'staff-001',
      staffName: '佐藤美香'
    }
  ],
  canCheckout: true,
  timeRemainingMinutes: -30 // Appointment completed
}

const mockClient = {
  id: 'client-001',
  salonId: 'salon-001',
  familyName: '田中',
  givenName: '太郎',
  displayName: '田中太郎',
  formalName: '田中太郎 様',
  phone: '090-1234-5678',
  email: 'tanaka@example.com',
  totalVisits: 5,
  totalSpent: 25000,
  loyaltyLevel: 'regular'
}

const mockStaff = {
  id: 'staff-001',
  name: '佐藤美香',
  role: 'stylist',
  isActive: true
}

const mockAuthUser = {
  id: 'user-001',
  email: 'staff@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: '',
  salon_id: 'salon-001'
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

describe('BSM POS-001: Service Checkout Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock Supabase auth
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })

    // Mock transaction service
    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([mockActiveAppointment])
    ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-001',
        totalAmount: 5500,
        paymentMethod: 'cash',
        items: mockActiveAppointment.services,
        appointmentLinked: true
      },
      receiptNumber: 'R-001'
    })

    // Mock appointment service
    ;(AppointmentService.getAppointmentById as jest.Mock).mockResolvedValue({
      id: 'apt-001',
      client: mockClient,
      staff: mockStaff,
      services: mockActiveAppointment.services,
      status: 'confirmed',
      totalPrice: 5500,
      canBeModified: true
    })
  })

  /**
   * TEST 1: Auto-populate services from active appointment
   * BSM Requirement: "Services pre-loaded from appointment"
   */
  test('1. should auto-populate services from active appointment', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Wait for appointment panel to load
    await waitFor(() => {
      expect(screen.getByText('予約 (1)')).toBeTruthy()
    })

    // Select the active appointment
    const appointmentButton = screen.getByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Verify services are pre-loaded
    await waitFor(() => {
      expect(screen.getByText('カット')).toBeTruthy()
      expect(screen.getByText('シャンプー')).toBeTruthy()
      expect(screen.getByText('¥5,500')).toBeTruthy() // Total with tax
    })

    expect(TransactionService.getActiveAppointmentsForPOS).toHaveBeenCalledTimes(1)
  })

  /**
   * TEST 2: Verify client pre-selection from appointment
   * BSM Requirement: "Client pre-selected"
   */
  test('2. should verify client pre-selection from appointment', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select appointment to trigger client pre-selection
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Verify client is pre-selected
    await waitFor(() => {
      expect(screen.getByText('田中太郎')).toBeTruthy()
      expect(screen.queryByText('お客様未選択')).toBeFalsy()
    })

    // Verify client button shows selected state
    const clientButton = screen.getByText('田中太郎')
    expect(clientButton).toBeTruthy()
  })

  /**
   * TEST 3: Calculate service total with tax (10% consumption tax)
   * BSM Requirement: "Price calculated with 10% tax"
   */
  test('3. should calculate service total with 10% consumption tax', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Wait for cart to populate
    await waitFor(() => {
      // Verify individual service prices (including tax)
      expect(screen.getByText('¥4,400')).toBeTruthy() // Cut with tax
      expect(screen.getByText('¥1,100')).toBeTruthy() // Shampoo with tax
      
      // Verify total calculation
      expect(screen.getByText('¥5,500')).toBeTruthy() // Total: ¥5,000 + 10% tax
    })

    // Verify subtotal and tax breakdown in payment panel
    const paymentPanel = screen.getByTestId('payment-panel')
    within(paymentPanel).getByText('小計: ¥5,000')
    within(paymentPanel).getByText('消費税(10%): ¥500')
    within(paymentPanel).getByText('合計: ¥5,500')
  })

  /**
   * TEST 4: Validate staff assignment for each service
   * BSM Requirement: "Staff assignment validation"
   */
  test('4. should validate staff assignment for each service', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Verify staff is pre-selected from appointment
    await waitFor(() => {
      expect(screen.getByText('佐藤美香')).toBeTruthy()
      expect(screen.queryByText('スタッフ未選択')).toBeFalsy()
    })

    // Try to complete payment without staff (simulate cleared staff)
    const completeButton = screen.getByText('支払い完了')
    
    // Mock cleared staff selection
    fireEvent.press(screen.getByText('佐藤美香')) // Open staff modal
    fireEvent.press(screen.getByText('キャンセル')) // Cancel without selection
    
    fireEvent.press(completeButton)

    // Verify staff validation error
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        'エラー',
        'スタッフを選択してください',
        [{ text: 'OK', style: 'default' }]
      )
    })
  })

  /**
   * TEST 5: Handle multiple services in single checkout
   * BSM Extension: Multiple services per appointment
   */
  test('5. should handle multiple services in single checkout', async () => {
    // Mock appointment with 3 services
    const multiServiceAppointment = {
      ...mockActiveAppointment,
      services: [
        ...mockActiveAppointment.services,
        {
          serviceId: 'service-003',
          serviceName: 'トリートメント',
          price: 2200, // ¥2,000 + tax
          durationMinutes: 45,
          staffId: 'staff-001',
          staffName: '佐藤美香'
        }
      ],
      totalPrice: 7700 // ¥7,000 + 10% tax
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([multiServiceAppointment])

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Verify all services are loaded
    await waitFor(() => {
      expect(screen.getByText('カット')).toBeTruthy()
      expect(screen.getByText('シャンプー')).toBeTruthy()
      expect(screen.getByText('トリートメント')).toBeTruthy()
      expect(screen.getByText('¥7,700')).toBeTruthy() // Total with tax
    })

    // Verify cart item count
    expect(screen.getByText('3点')).toBeTruthy() // 3 items in cart
  })

  /**
   * TEST 6: Apply service-specific discounts
   * BSM Extension: Discount handling
   */
  test('6. should apply service-specific discounts', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Wait for services to load
    await waitFor(() => {
      expect(screen.getByText('カット')).toBeTruthy()
    })

    // Apply 10% discount to cut service
    const cutServiceRow = screen.getByTestId('service-カット')
    const discountButton = within(cutServiceRow).getByText('割引')
    fireEvent.press(discountButton)

    // Enter discount percentage
    const discountInput = screen.getByPlaceholderText('割引率 (%)')
    fireEvent.changeText(discountInput, '10')
    fireEvent.press(screen.getByText('適用'))

    // Verify discount application
    await waitFor(() => {
      // Original price: ¥4,400, 10% discount: ¥440 off = ¥3,960
      expect(screen.getByText('¥3,960')).toBeTruthy()
      expect(screen.getByText('(¥440割引)')).toBeTruthy()
      
      // New total: ¥3,960 + ¥1,100 = ¥5,060
      expect(screen.getByText('¥5,060')).toBeTruthy()
    })
  })

  /**
   * TEST 7: Update appointment status to 'completed'
   * BSM Requirement: Workflow completion
   */
  test('7. should update appointment status to completed after checkout', async () => {
    ;(AppointmentService.completeAppointment as jest.Mock).mockResolvedValue({
      success: true,
      appointment: { ...mockActiveAppointment, status: 'completed' }
    })

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Complete checkout workflow
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    await waitFor(() => {
      expect(screen.getByText('支払い完了')).toBeTruthy()
    })

    // Complete payment
    const payButton = screen.getByText('支払い完了')
    fireEvent.press(payButton)

    // Verify appointment completion
    await waitFor(() => {
      expect(AppointmentService.completeAppointment).toHaveBeenCalledWith(
        'apt-001',
        'POS checkout completed'
      )
    })
  })

  /**
   * TEST 8: Generate receipt with correct formatting
   * BSM Requirement: Japanese receipt formatting
   */
  test('8. should generate receipt with correct Japanese formatting', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Complete checkout
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    await waitFor(() => {
      fireEvent.press(screen.getByText('支払い完了'))
    })

    // Verify transaction success modal
    await waitFor(() => {
      expect(screen.getByText('お会計完了')).toBeTruthy()
      expect(screen.getByText('田中太郎 様')).toBeTruthy() // Customer with honorific
      expect(screen.getByText('領収書番号: R-001')).toBeTruthy()
      expect(screen.getByText('2024年01月28日')).toBeTruthy() // Japanese date format
      expect(screen.getByText('¥5,500')).toBeTruthy()
    })

    // Verify receipt contains all services
    expect(screen.getByText('カット × 1')).toBeTruthy()
    expect(screen.getByText('シャンプー × 1')).toBeTruthy()
  })

  /**
   * TEST 9: Update client service history
   * BSM Extension: Client history tracking
   */
  test('9. should update client service history', async () => {
    const mockAddServiceHistory = jest.fn().mockResolvedValue({ success: true })
    const MockClientService = {
      addServiceHistoryEntry: mockAddServiceHistory
    }
    jest.doMock('../../../services/ClientService', () => MockClientService)

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Complete checkout
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    await waitFor(() => {
      fireEvent.press(screen.getByText('支払い完了'))
    })

    // Wait for transaction completion
    await waitFor(() => {
      expect(mockAddServiceHistory).toHaveBeenCalledWith({
        clientId: 'client-001',
        transactionId: 'txn-001',
        items: expect.arrayContaining([
          expect.objectContaining({ name: 'カット' }),
          expect.objectContaining({ name: 'シャンプー' })
        ]),
        totalAmount: 5500,
        paymentMethod: 'cash',
        staffId: 'staff-001',
        type: 'pos_transaction'
      })
    })
  })

  /**
   * TEST 10: Update dashboard metrics in real-time
   * BSM Extension: Real-time metrics
   */
  test('10. should update dashboard metrics in real-time', async () => {
    // Mock dashboard service
    const mockUpdateMetrics = jest.fn()
    const MockDashboardService = {
      updateDailyMetrics: mockUpdateMetrics
    }
    jest.doMock('../../../services/dashboardDataService', () => MockDashboardService)

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Complete transaction
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    await waitFor(() => {
      fireEvent.press(screen.getByText('支払い完了'))
    })

    // Verify metrics update
    await waitFor(() => {
      expect(mockUpdateMetrics).toHaveBeenCalledWith({
        revenue: 5500,
        transactions: 1,
        services: 2,
        timestamp: expect.any(String)
      })
    })
  })

  /**
   * TEST 11: Handle service duration conflicts
   * BSM Edge Case: Timing validation
   */
  test('11. should handle service duration conflicts', async () => {
    // Mock appointment with conflicting next booking
    const conflictingAppointment = {
      ...mockActiveAppointment,
      nextAppointment: {
        startTime: new Date('2024-01-28T11:00:00'), // Overlaps with current
        clientName: '山田花子 様'
      }
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([conflictingAppointment])

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select conflicting appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Verify conflict warning
    await waitFor(() => {
      expect(screen.getByText('⚠️ 次の予約との重複があります')).toBeTruthy()
      expect(screen.getByText('11:00 - 山田花子 様')).toBeTruthy()
    })
  })

  /**
   * TEST 12: Process peak hour pricing adjustments
   * BSM Extension: Dynamic pricing
   */
  test('12. should process peak hour pricing adjustments', async () => {
    // Mock peak hour appointment (Saturday afternoon)
    const peakHourAppointment = {
      ...mockActiveAppointment,
      startTime: new Date('2024-01-27T15:00:00'), // Saturday 3pm
      services: mockActiveAppointment.services.map(service => ({
        ...service,
        price: Math.floor(service.price * 1.2), // 20% peak hour surcharge
        isPeakHour: true
      })),
      totalPrice: 6600 // Increased price with peak hour surcharge
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([peakHourAppointment])

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select peak hour appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 15:00-16:30')
    fireEvent.press(appointmentButton)

    // Verify peak hour pricing
    await waitFor(() => {
      expect(screen.getByText('🕐 ピークタイム料金')).toBeTruthy()
      expect(screen.getByText('¥6,600')).toBeTruthy() // Increased total
      expect(screen.getByText('(+20%)')).toBeTruthy() // Surcharge indicator
    })
  })

  /**
   * TEST 13: Apply package discounts correctly
   * BSM Extension: Package deals
   */
  test('13. should apply package discounts correctly', async () => {
    // Mock package deal appointment
    const packageAppointment = {
      ...mockActiveAppointment,
      isPackage: true,
      packageDiscount: 15, // 15% package discount
      originalPrice: 6000,
      packagePrice: 5100, // 15% off ¥6,000
      services: [
        ...mockActiveAppointment.services,
        {
          serviceId: 'service-003',
          serviceName: 'カラー',
          price: 5500,
          durationMinutes: 90,
          staffId: 'staff-001',
          staffName: '佐藤美香'
        }
      ]
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([packageAppointment])

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Select package appointment
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    // Verify package discount
    await waitFor(() => {
      expect(screen.getByText('📦 パッケージ割引')).toBeTruthy()
      expect(screen.getByText('¥5,100')).toBeTruthy() // Discounted price
      expect(screen.getByText('¥900お得')).toBeTruthy() // Savings amount
    })
  })

  /**
   * TEST 14: Sync with other devices in real-time
   * BSM Requirement: Real-time sync
   */
  test('14. should sync with other devices in real-time', async () => {
    // Mock real-time channel
    const mockChannel = {
      on: jest.fn().mockReturnThis(),
      subscribe: jest.fn(),
      send: jest.fn()
    }
    ;(supabase.channel as jest.Mock).mockReturnValue(mockChannel)

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Complete transaction
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    await waitFor(() => {
      fireEvent.press(screen.getByText('支払い完了'))
    })

    // Verify real-time sync broadcast
    await waitFor(() => {
      expect(mockChannel.send).toHaveBeenCalledWith({
        type: 'broadcast',
        event: 'transaction_completed',
        payload: {
          appointmentId: 'apt-001',
          transactionId: 'txn-001',
          totalAmount: 5500,
          timestamp: expect.any(String)
        }
      })
    })
  })

  /**
   * TEST 15: Handle offline mode gracefully
   * BSM Requirement: Offline resilience
   */
  test('15. should handle offline mode gracefully', async () => {
    // Mock offline scenario
    ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockRejectedValue(
      new Error('Network request failed')
    )

    // Mock offline service
    const mockOfflineService = {
      queueTransaction: jest.fn().mockResolvedValue('offline-001'),
      isOnline: jest.fn().mockReturnValue(false)
    }
    jest.doMock('../../../services/OfflineService', () => mockOfflineService)

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Complete transaction while offline
    const appointmentButton = await screen.findByText('田中太郎 様 - 10:00-11:30')
    fireEvent.press(appointmentButton)

    await waitFor(() => {
      fireEvent.press(screen.getByText('支払い完了'))
    })

    // Verify offline handling
    await waitFor(() => {
      expect(screen.getByText('🔄 オフラインで保存済み')).toBeTruthy()
      expect(screen.getByText('インターネット接続時に同期されます')).toBeTruthy()
      expect(mockOfflineService.queueTransaction).toHaveBeenCalled()
    })
  })
})

/**
 * Integration Test Helper Functions
 */

// Helper to simulate appointment selection
const selectAppointment = async (screen: any, appointmentText: string) => {
  const appointmentButton = await screen.findByText(appointmentText)
  fireEvent.press(appointmentButton)
  
  await waitFor(() => {
    expect(screen.queryByText('読み込み中...')).toBeFalsy()
  })
}

// Helper to complete payment flow
const completePayment = async (screen: any, amount: number = 5500) => {
  const payButton = screen.getByText('支払い完了')
  fireEvent.press(payButton)
  
  // Enter cash amount if required
  if (screen.queryByText('お預かり金額')) {
    const cashInput = screen.getByPlaceholderText('お預かり金額')
    fireEvent.changeText(cashInput, amount.toString())
  }
  
  // Confirm payment
  const confirmButton = screen.getByText('確定')
  fireEvent.press(confirmButton)
  
  await waitFor(() => {
    expect(screen.getByText('お会計完了')).toBeTruthy()
  })
}

// Helper to verify Japanese formatting
const verifyJapaneseFormatting = (screen: any) => {
  // Check for proper honorifics
  expect(screen.queryByText(/様$/)).toBeTruthy()
  
  // Check for yen symbol
  expect(screen.queryByText(/¥/)).toBeTruthy()
  
  // Check for Japanese date format
  expect(screen.queryByText(/年.*月.*日/)).toBeTruthy()
  
  // Check for proper tax terminology
  expect(screen.queryByText('税込')).toBeTruthy()
}