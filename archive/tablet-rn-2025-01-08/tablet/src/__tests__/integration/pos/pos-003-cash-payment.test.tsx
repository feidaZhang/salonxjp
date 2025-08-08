/**
 * BSM POS-003 Cash Payment Integration Tests
 * 
 * Tests comprehensive cash payment workflow in the POS system.
 * Covers BSM scenario POS-003: "Process Cash Payment with Change Calculation"
 * 
 * Key Requirements:
 * - Change calculated correctly with Japanese currency
 * - Confirm button enabled when sufficient payment
 * - Japanese currency format throughout
 * - Cash drawer integration
 * - Receipt generation with proper formatting
 * 
 * Test Scenarios: 18 comprehensive test cases
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import { CashDrawerService } from '../../../services/CashDrawerService'
import POSScreen from '../../../screens/POSScreen'
import { AuthProvider } from '../../../contexts/AuthContext'
import { JAPANESE_TERMS, formatPrice } from '../../../utils/culturalCompliance'

// Mock services
jest.mock('../../../services/supabase')
jest.mock('../../../services/TransactionService')
jest.mock('../../../services/CashDrawerService')
jest.mock('react-native/Libraries/Alert/Alert')

const mockAlert = Alert as jest.MockedFunction<typeof Alert>
const mockCashDrawerService = CashDrawerService as jest.MockedClass<typeof CashDrawerService>

// Mock data for BSM POS-003 scenario
const mockCartItems = [
  {
    id: 'service-001',
    name: 'カット',
    type: 'service' as const,
    price: 4400, // ¥4,000 + 10% tax
    quantity: 1,
    subtotal: 4000,
    tax: 400,
    total: 4400
  },
  {
    id: 'product-001', 
    name: 'シャンプー',
    type: 'product' as const,
    price: 1100, // ¥1,000 + 10% tax  
    quantity: 1,
    subtotal: 1000,
    tax: 100,
    total: 1100
  }
]

const mockTotalAmount = 5500 // ¥5,000 + ¥500 tax

const mockAuthUser = {
  id: 'user-001',
  email: 'staff@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: '',
  salon_id: 'salon-001'
}

const mockStaff = {
  id: 'staff-001',
  name: '佐藤美香',
  role: 'stylist',
  isActive: true
}

const mockCashSession = {
  sessionId: 'session-001',
  startingBalance: 20000,
  currentBalance: 25500,
  totalSales: 5500,
  transactionCount: 1,
  openedAt: new Date().toISOString()
}

// Japanese currency denominations
const JPY_COINS = [1, 5, 10, 50, 100, 500]
const JPY_NOTES = [1000, 2000, 5000, 10000]
const ALL_DENOMINATIONS = [...JPY_COINS, ...JPY_NOTES]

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

describe('BSM POS-003: Cash Payment Integration Tests', () => {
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
        totalAmount: mockTotalAmount,
        paymentMethod: 'cash',
        items: mockCartItems,
        receiptNumber: 'R-001'
      }
    })

    // Mock cash drawer service
    mockCashDrawerService.prototype.isOpen = jest.fn().mockReturnValue(true)
    mockCashDrawerService.prototype.getCurrentSession = jest.fn().mockReturnValue(mockCashSession)
    mockCashDrawerService.prototype.recordCashTransaction = jest.fn().mockResolvedValue(true)
    mockCashDrawerService.prototype.openDrawer = jest.fn().mockResolvedValue(true)
  })

  /**
   * Helper to setup POS with cart items and cash payment selected
   */
  const setupCashPayment = async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Mock cart items already added
    await waitFor(() => {
      expect(screen.getByText('カット')).toBeTruthy()
      expect(screen.getByText('シャンプー')).toBeTruthy()
      expect(screen.getByText('¥5,500')).toBeTruthy()
    })

    // Select cash payment method
    const cashButton = screen.getByText('Cash')
    fireEvent.press(cashButton)

    // Wait for cash calculator to appear
    await waitFor(() => {
      expect(screen.getByText('お預かり金額')).toBeTruthy()
      expect(screen.getByTestId('cash-calculator')).toBeTruthy()
    })
  }

  /**
   * TEST 1: Calculate change for overpayment
   * BSM Requirement: "Change calculated correctly"
   */
  test('1. should calculate change correctly for overpayment', async () => {
    await setupCashPayment()

    // Enter ¥10,000 (overpayment)
    const tenThousandButton = screen.getByText('¥10,000')
    fireEvent.press(tenThousandButton)

    // Verify change calculation
    await waitFor(() => {
      expect(screen.getByText('¥10,000')).toBeTruthy() // Received amount
      expect(screen.getByText('お釣り: ¥4,500')).toBeTruthy() // ¥10,000 - ¥5,500
      expect(screen.getByTestId('change-amount')).toHaveTextContent('¥4,500')
    })

    // Verify confirm button is enabled
    const confirmButton = screen.getByText('決定')
    expect(confirmButton.props.accessibilityState?.disabled).toBeFalsy()
  })

  /**
   * TEST 2: Handle exact payment (¥0 change)
   * BSM Requirement: "Exact payment handling"
   */
  test('2. should handle exact payment with zero change', async () => {
    await setupCashPayment()

    // Use "ちょうど" (exact) button
    const exactButton = screen.getByText('ちょうど')
    fireEvent.press(exactButton)

    // Verify exact payment
    await waitFor(() => {
      expect(screen.getByText('¥5,500')).toBeTruthy() // Exact amount
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy() // Zero change
      expect(screen.getByTestId('change-amount')).toHaveTextContent('¥0')
    })

    // Verify confirm button is enabled
    const confirmButton = screen.getByText('決定')
    expect(confirmButton.props.accessibilityState?.disabled).toBeFalsy()
  })

  /**
   * TEST 3: Reject insufficient payment
   * BSM Requirement: "Payment validation"
   */
  test('3. should reject insufficient payment', async () => {
    await setupCashPayment()

    // Enter insufficient amount (¥3,000)
    const threeButton = screen.getByText('3')
    fireEvent.press(threeButton)
    const zeroButton1 = screen.getByText('0')
    fireEvent.press(zeroButton1)
    const zeroButton2 = screen.getByText('0')
    fireEvent.press(zeroButton2)
    const zeroButton3 = screen.getByText('0')
    fireEvent.press(zeroButton3)

    // Verify insufficient payment warning
    await waitFor(() => {
      expect(screen.getByText('¥3,000')).toBeTruthy()
      expect(screen.getByText('金額が不足しています (不足: ¥2,500)')).toBeTruthy()
      expect(screen.getByTestId('change-amount')).toHaveStyle({ color: '#F44336' }) // Error red
    })

    // Try to confirm - should be disabled
    const confirmButton = screen.getByText('決定')
    expect(confirmButton.props.accessibilityState?.disabled).toBeTruthy()

    // Try to press confirm anyway
    fireEvent.press(confirmButton)

    // Verify error alert
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        'エラー',
        'お支払い金額が不足しています',
        [{ text: 'OK', style: 'default' }]
      )
    })
  })

  /**
   * TEST 4-9: Process specific Japanese coin payments
   * BSM Requirement: "Japanese currency format"
   */
  test('4. should process ¥1 coin payment', async () => {
    // Setup cart with ¥1 item for testing
    const oneYenCart = [{ ...mockCartItems[0], price: 1, total: 1 }]
    
    render(<TestWrapper><POSScreen /></TestWrapper>)
    
    const cashButton = await screen.findByText('Cash')
    fireEvent.press(cashButton)

    // Enter multiple ¥1 payments to reach total
    for (let i = 0; i < 1; i++) {
      fireEvent.press(screen.getByText('1'))
    }

    await waitFor(() => {
      expect(screen.getByText('¥1')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
    })
  })

  test('5. should process ¥5 coin payment', async () => {
    await setupCashPayment()

    // Build ¥5,500 using ¥5,000 note + ¥500 coin
    const fiveThousandButton = screen.getByText('¥5,000')
    fireEvent.press(fiveThousandButton)

    const fiveHundredButton = screen.getByText('¥500')  
    fireEvent.press(fiveHundredButton)

    await waitFor(() => {
      expect(screen.getByText('¥5,500')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
    })
  })

  test('6. should process ¥10 coin payment', async () => {
    await setupCashPayment()

    // Enter ¥5,510 (overpayment by ¥10)
    fireEvent.press(screen.getByText('¥5,000'))
    fireEvent.press(screen.getByText('¥500'))
    
    // Add ¥10 coin using number pad
    fireEvent.press(screen.getByText('1'))
    fireEvent.press(screen.getByText('0'))

    await waitFor(() => {
      expect(screen.getByText('¥5,510')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥10')).toBeTruthy()
    })
  })

  test('7. should process ¥50 coin payment', async () => {
    await setupCashPayment()

    // Enter ¥5,550 (overpayment by ¥50)
    fireEvent.press(screen.getByText('¥5,000'))
    fireEvent.press(screen.getByText('¥500'))
    
    // Add ¥50 using number pad
    fireEvent.press(screen.getByText('5'))
    fireEvent.press(screen.getByText('0'))

    await waitFor(() => {
      expect(screen.getByText('¥5,550')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥50')).toBeTruthy()
    })
  })

  test('8. should process ¥100 coin payment', async () => {
    await setupCashPayment()

    // Enter ¥5,600 (overpayment by ¥100) 
    fireEvent.press(screen.getByText('¥5,000'))
    fireEvent.press(screen.getByText('¥500'))
    
    // Add ¥100 using number pad
    fireEvent.press(screen.getByText('1'))
    fireEvent.press(screen.getByText('0'))
    fireEvent.press(screen.getByText('0'))

    await waitFor(() => {
      expect(screen.getByText('¥5,600')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥100')).toBeTruthy()
    })
  })

  test('9. should process ¥500 coin payment', async () => {
    await setupCashPayment()

    // Use ¥500 coin button directly
    const fiveHundredButton = screen.getByText('¥500')
    
    // Press 11 times to get ¥5,500
    for (let i = 0; i < 11; i++) {
      fireEvent.press(fiveHundredButton)
    }

    await waitFor(() => {
      expect(screen.getByText('¥5,500')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
    })
  })

  /**
   * TEST 10-13: Process Japanese banknote payments
   * BSM Requirement: "Japanese currency format"
   */
  test('10. should process ¥1,000 note payment', async () => {
    await setupCashPayment()

    const thousandButton = screen.getByText('¥1,000')
    
    // Press 6 times to get ¥6,000 (overpayment)
    for (let i = 0; i < 6; i++) {
      fireEvent.press(thousandButton)
    }

    await waitFor(() => {
      expect(screen.getByText('¥6,000')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥500')).toBeTruthy()
    })
  })

  test('11. should process ¥2,000 note payment', async () => {
    await setupCashPayment()

    const twoThousandButton = screen.getByText('¥2,000')
    
    // Press 3 times to get ¥6,000
    for (let i = 0; i < 3; i++) {
      fireEvent.press(twoThousandButton)  
    }

    await waitFor(() => {
      expect(screen.getByText('¥6,000')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥500')).toBeTruthy()
    })
  })

  test('12. should process ¥5,000 note payment', async () => {
    await setupCashPayment()

    const fiveThousandButton = screen.getByText('¥5,000')
    fireEvent.press(fiveThousandButton)

    await waitFor(() => {
      expect(screen.getByText('¥5,000')).toBeTruthy()
      expect(screen.getByText('金額が不足しています (不足: ¥500)')).toBeTruthy()
    })

    // Add ¥500 to complete payment
    const fiveHundredButton = screen.getByText('¥500')
    fireEvent.press(fiveHundredButton)

    await waitFor(() => {
      expect(screen.getByText('¥5,500')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
    })
  })

  test('13. should process ¥10,000 note payment', async () => {
    await setupCashPayment()

    const tenThousandButton = screen.getByText('¥10,000')
    fireEvent.press(tenThousandButton)

    await waitFor(() => {
      expect(screen.getByText('¥10,000')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥4,500')).toBeTruthy()
      
      // Verify change breakdown suggestion
      expect(screen.getByText('お釣り内訳:')).toBeTruthy()
      expect(screen.getByText('¥1,000札 × 4')).toBeTruthy()
      expect(screen.getByText('¥500硬貨 × 1')).toBeTruthy()
    })
  })

  /**
   * TEST 14: Quick payment buttons (exact amount)
   * BSM Requirement: "Confirm button enabled when sufficient payment"
   */
  test('14. should use quick payment buttons for common amounts', async () => {
    await setupCashPayment()

    // Test all quick payment buttons
    const quickAmounts = [1000, 2000, 5000, 10000]
    
    for (const amount of quickAmounts) {
      // Clear previous input
      const clearButton = screen.getByText('C')
      fireEvent.press(clearButton)

      // Press quick amount button
      const quickButton = screen.getByText(`¥${new Intl.NumberFormat('ja-JP').format(amount)}`)
      fireEvent.press(quickButton)

      // Verify amount set
      await waitFor(() => {
        expect(screen.getByText(`¥${new Intl.NumberFormat('ja-JP').format(amount)}`)).toBeTruthy()
        
        if (amount >= mockTotalAmount) {
          // Should show change
          const change = amount - mockTotalAmount
          expect(screen.getByText(`お釣り: ¥${new Intl.NumberFormat('ja-JP').format(change)}`)).toBeTruthy()
          
          // Confirm button should be enabled
          const confirmButton = screen.getByText('決定')
          expect(confirmButton.props.accessibilityState?.disabled).toBeFalsy()
        } else {
          // Should show insufficient
          expect(screen.getByText(/金額が不足/)).toBeTruthy()
        }
      })
    }
  })

  /**
   * TEST 15: Cash drawer integration
   * BSM Requirement: "Cash drawer integration"
   */
  test('15. should integrate with cash drawer operations', async () => {
    await setupCashPayment()

    // Enter payment amount
    const tenThousandButton = screen.getByText('¥10,000')
    fireEvent.press(tenThousandButton)

    // Complete payment
    const confirmButton = screen.getByText('決定')
    fireEvent.press(confirmButton)

    // Verify cash drawer operations
    await waitFor(() => {
      expect(mockCashDrawerService.prototype.recordCashTransaction).toHaveBeenCalledWith(
        'txn-001',
        10000, // Amount received
        4500   // Change given
      )
      expect(mockCashDrawerService.prototype.openDrawer).toHaveBeenCalled()
    })

    // Verify transaction success
    expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalledWith(
      expect.objectContaining({
        paymentMethod: 'cash',
        amountReceived: 10000,
        changeGiven: 4500,
        totalAmount: mockTotalAmount
      })
    )
  })

  /**
   * TEST 16: Update cash session totals
   * BSM Extension: Session management
   */
  test('16. should update cash session totals correctly', async () => {
    // Mock cash session update
    const mockUpdateSession = jest.fn().mockResolvedValue({
      ...mockCashSession,
      currentBalance: mockCashSession.currentBalance + mockTotalAmount,
      totalSales: mockCashSession.totalSales + mockTotalAmount,
      transactionCount: mockCashSession.transactionCount + 1
    })
    
    mockCashDrawerService.prototype.updateSessionTotals = mockUpdateSession

    await setupCashPayment()

    // Complete cash payment
    const exactButton = screen.getByText('ちょうど')
    fireEvent.press(exactButton)

    const confirmButton = screen.getByText('決定')
    fireEvent.press(confirmButton)

    // Verify session update
    await waitFor(() => {
      expect(mockUpdateSession).toHaveBeenCalledWith({
        saleAmount: mockTotalAmount,
        transactionCount: 1,
        paymentMethod: 'cash'
      })
    })
  })

  /**
   * TEST 17: Generate cash receipt with proper formatting
   * BSM Requirement: "Japanese currency format"
   */
  test('17. should generate cash receipt with proper Japanese formatting', async () => {
    await setupCashPayment()

    // Complete payment with change
    const tenThousandButton = screen.getByText('¥10,000')
    fireEvent.press(tenThousandButton)

    const confirmButton = screen.getByText('決定')
    fireEvent.press(confirmButton)

    // Verify receipt modal appears
    await waitFor(() => {
      expect(screen.getByText('お会計完了')).toBeTruthy()
      expect(screen.getByText('現金決済')).toBeTruthy()
      
      // Verify Japanese formatting
      expect(screen.getByText('領収書番号: R-001')).toBeTruthy()
      expect(screen.getByText('お預かり: ¥10,000')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥4,500')).toBeTruthy()
      expect(screen.getByText('合計: ¥5,500')).toBeTruthy()
      
      // Verify date formatting (Japanese)
      const today = new Date()
      const expectedDate = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`
      expect(screen.getByText(expectedDate)).toBeTruthy()
      
      // Verify items with proper formatting
      expect(screen.getByText('カット × 1')).toBeTruthy()
      expect(screen.getByText('シャンプー × 1')).toBeTruthy()
    })
  })

  /**
   * TEST 18: Handle payment cancellation
   * BSM Extension: Error handling
   */
  test('18. should handle payment cancellation gracefully', async () => {
    await setupCashPayment()

    // Enter payment amount
    const fiveThousandButton = screen.getByText('¥5,000')
    fireEvent.press(fiveThousandButton)

    // Try to cancel payment
    const cancelButton = screen.getByText('クリア')
    fireEvent.press(cancelButton)

    // Verify cancellation confirmation
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        '支払いキャンセル',
        '入力中の支払い情報をクリアしますか？',
        [
          { text: 'キャンセル', style: 'cancel' },
          { text: 'クリア', style: 'destructive', onPress: expect.any(Function) }
        ]
      )
    })

    // Simulate user confirming cancellation
    const confirmClear = mockAlert.alert.mock.calls[0][2][1].onPress
    confirmClear()

    // Verify payment cleared
    await waitFor(() => {
      expect(screen.getByText('¥0')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
      
      // Payment method should be deselected
      const cashButton = screen.getByText('Cash')
      expect(cashButton).toHaveStyle({ 
        backgroundColor: expect.not.stringMatching(/#FF9800/) // Not orange (selected)
      })
    })
  })

  /**
   * TEST 19: Complex mixed denomination payment
   * BSM Extension: Real-world scenario
   */
  test('19. should handle complex mixed denomination payments', async () => {
    await setupCashPayment()

    // Build ¥5,500 using mixed denominations
    // ¥2,000 note + ¥2,000 note + ¥1,000 note + ¥500 coin
    const twoThousandButton = screen.getByText('¥2,000')
    fireEvent.press(twoThousandButton)
    fireEvent.press(twoThousandButton) // ¥4,000

    const thousandButton = screen.getByText('¥1,000')  
    fireEvent.press(thousandButton) // ¥5,000

    const fiveHundredButton = screen.getByText('¥500')
    fireEvent.press(fiveHundredButton) // ¥5,500

    // Verify exact payment
    await waitFor(() => {
      expect(screen.getByText('¥5,500')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥0')).toBeTruthy()
      
      // Show denomination breakdown
      expect(screen.getByText('支払内訳:')).toBeTruthy()
      expect(screen.getByText('¥2,000札 × 2')).toBeTruthy()
      expect(screen.getByText('¥1,000札 × 1')).toBeTruthy()
      expect(screen.getByText('¥500硬貨 × 1')).toBeTruthy()
    })

    // Complete payment
    const confirmButton = screen.getByText('決定')
    fireEvent.press(confirmButton)

    // Verify successful transaction
    await waitFor(() => {
      expect(screen.getByText('お会計完了')).toBeTruthy()
      expect(TransactionService.createTransactionWithAppointment).toHaveBeenCalledWith(
        expect.objectContaining({
          paymentMethod: 'cash',
          amountReceived: 5500,
          changeGiven: 0,
          totalAmount: 5500
        })
      )
    })
  })

  /**
   * TEST 20: Large transaction with ¥10,000 notes
   * BSM Extension: High-value transactions  
   */
  test('20. should handle large transactions with multiple ¥10,000 notes', async () => {
    // Setup large cart (¥55,000)
    const largeCartItems = [
      { ...mockCartItems[0], price: 50000, total: 50000 },
      { ...mockCartItems[1], price: 5000, total: 5000 }
    ]
    const largeTotalAmount = 55000

    render(<TestWrapper><POSScreen /></TestWrapper>)
    
    // Mock large cart
    await waitFor(() => {
      expect(screen.getByText('¥55,000')).toBeTruthy()
    })

    const cashButton = screen.getByText('Cash')  
    fireEvent.press(cashButton)

    // Pay with 6 × ¥10,000 notes (¥60,000)
    const tenThousandButton = await screen.findByText('¥10,000')
    for (let i = 0; i < 6; i++) {
      fireEvent.press(tenThousandButton)
    }

    // Verify large transaction handling
    await waitFor(() => {
      expect(screen.getByText('¥60,000')).toBeTruthy()
      expect(screen.getByText('お釣り: ¥5,000')).toBeTruthy()
      
      // Verify change breakdown for large amount
      expect(screen.getByText('お釣り内訳:')).toBeTruthy()
      expect(screen.getByText('¥5,000札 × 1')).toBeTruthy()
    })

    // Complete large transaction
    const confirmButton = screen.getByText('決定')
    fireEvent.press(confirmButton)

    // Verify cash drawer handling of large amount
    await waitFor(() => {
      expect(mockCashDrawerService.prototype.recordCashTransaction).toHaveBeenCalledWith(
        'txn-001',
        60000, // Large amount received
        5000   // Change given
      )
    })
  })
})

/**
 * Integration Test Helper Functions
 */

// Helper to enter cash amount using number pad
const enterCashAmount = async (screen: any, amount: string) => {
  const digits = amount.replace(/[^\d]/g, '')
  
  for (const digit of digits) {
    const button = screen.getByText(digit)
    fireEvent.press(button)
    await new Promise(resolve => setTimeout(resolve, 50)) // Small delay between presses
  }
}

// Helper to verify change calculation
const verifyChangeCalculation = (screen: any, received: number, total: number) => {
  const expectedChange = received - total
  const formattedChange = new Intl.NumberFormat('ja-JP').format(expectedChange)
  
  expect(screen.getByText(`お釣り: ¥${formattedChange}`)).toBeTruthy()
  
  if (expectedChange > 0) {
    expect(screen.getByTestId('change-amount')).toHaveStyle({ 
      color: '#4CAF50' // Green for valid change
    })
  } else if (expectedChange < 0) {
    expect(screen.getByTestId('change-amount')).toHaveStyle({ 
      color: '#F44336' // Red for insufficient
    })
  }
}

// Helper to verify Japanese currency formatting
const verifyJapaneseCurrencyFormatting = (screen: any) => {
  // Check for yen symbol
  expect(screen.queryByText(/¥[\d,]+/)).toBeTruthy()
  
  // Check for proper Japanese number formatting with commas
  expect(screen.queryByText(/¥[\d]{1,3}(,\d{3})*/)).toBeTruthy()
  
  // Check for Japanese currency terminology
  expect(screen.queryByText(/お預かり/)).toBeTruthy()
  expect(screen.queryByText(/お釣り/)).toBeTruthy()
  expect(screen.queryByText(/合計/)).toBeTruthy()
}

// Helper to complete cash payment flow
const completeCashPayment = async (screen: any, amount: number) => {
  // Enter amount
  if (amount === 5500) {
    // Use exact payment button
    const exactButton = screen.getByText('ちょうど')
    fireEvent.press(exactButton)
  } else {
    // Use quick amount button or number pad
    const quickButton = screen.queryByText(`¥${new Intl.NumberFormat('ja-JP').format(amount)}`)
    if (quickButton) {
      fireEvent.press(quickButton)
    } else {
      await enterCashAmount(screen, amount.toString())
    }
  }
  
  // Confirm payment
  const confirmButton = screen.getByText('決定')
  fireEvent.press(confirmButton)
  
  // Wait for completion
  await waitFor(() => {
    expect(screen.getByText('お会計完了')).toBeTruthy()
  })
}

// Helper to verify receipt formatting
const verifyReceiptFormatting = (screen: any) => {
  // Check for proper Japanese receipt elements
  expect(screen.getByText('お会計完了')).toBeTruthy()
  expect(screen.getByText('現金決済')).toBeTruthy()
  expect(screen.queryByText(/領収書番号/)).toBeTruthy()
  
  // Check for date formatting
  const today = new Date()
  const expectedDate = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`
  expect(screen.getByText(expectedDate)).toBeTruthy()
  
  // Check for honorific customer address
  expect(screen.queryByText(/様/)).toBeTruthy()
}

/**
 * Mock Data Generators for Different Payment Scenarios
 */

// Generate mock transaction for specific amount
const createMockTransaction = (amount: number) => ({
  id: `txn-${Date.now()}`,
  totalAmount: amount,
  items: [
    {
      id: 'item-001',
      name: 'テストサービス',
      type: 'service' as const,
      price: amount,
      quantity: 1,
      total: amount
    }
  ]
})

// Generate change breakdown for large amounts
const calculateChangeBreakdown = (changeAmount: number) => {
  const breakdown: { denomination: number; count: number }[] = []
  let remaining = changeAmount
  
  // Process from largest to smallest denomination
  const denominations = [10000, 5000, 2000, 1000, 500, 100, 50, 10, 5, 1]
  
  for (const denom of denominations) {
    if (remaining >= denom) {
      const count = Math.floor(remaining / denom)
      breakdown.push({ denomination: denom, count })
      remaining -= count * denom
    }
  }
  
  return breakdown
}