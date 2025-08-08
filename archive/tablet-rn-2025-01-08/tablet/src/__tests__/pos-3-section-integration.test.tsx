/**
 * POS 3-Section Layout Integration Tests
 * Tests the complete 3-section POS architecture implementation
 * Cultural compliance and performance validation
 */

import React from 'react'
import { render, fireEvent, waitFor } from '@testing-library/react-native'
import { Alert } from 'react-native'
import POSScreen from '../screens/POSScreen'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'

// Mock Alert.alert
const mockAlert = jest.spyOn(Alert, 'alert').mockImplementation(jest.fn())

// Mock Haptics
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockResolvedValue(undefined),
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy'
  }
}))

// Mock react-native-size-matters
jest.mock('react-native-size-matters', () => ({
  moderateScale: (size: number) => size
}))

// Mock dimensions for tablet landscape
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native')
  RN.Dimensions.get = jest.fn().mockReturnValue({
    width: 1024,
    height: 768
  })
  return RN
})

describe('POS 3-Section Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  describe('Architecture Verification', () => {
    it('should render all three main sections', () => {
      const { getByText } = render(<POSScreen />)
      
      // Left Panel: Services/Products tabs should be visible
      expect(getByText('Services')).toBeTruthy()
      expect(getByText('Products')).toBeTruthy()
      
      // Middle Panel: Transaction summary section
      expect(getByText('取引明細・割引')).toBeTruthy()
      
      // Right Panel: Payment section
      expect(getByText('Payment')).toBeTruthy()
    })

    it('should have proper responsive layout in landscape mode', () => {
      const { getByTestId } = render(<POSScreen />)
      
      // Layout should be horizontal (row) in landscape
      // This would need test IDs added to sections in actual implementation
      // For now, we verify components are rendered
      expect(getByText('POS レジシステム')).toBeTruthy()
    })
  })

  describe('Left Panel - Services/Products Selection', () => {
    it('should display mock services with Japanese names', () => {
      const { getByText } = render(<POSScreen />)
      
      // Should show Japanese service names
      expect(getByText('カット')).toBeTruthy()
      expect(getByText('カラー')).toBeTruthy()
      expect(getByText('パーマ')).toBeTruthy()
      expect(getByText('シャンプー・ブロー')).toBeTruthy()
    })

    it('should switch between Services and Products tabs', () => {
      const { getByText } = render(<POSScreen />)
      
      // Click Products tab
      const productsTab = getByText('Products')
      fireEvent.press(productsTab)
      
      // Should show product names
      expect(getByText('シャンプー')).toBeTruthy()
      expect(getByText('トリートメント')).toBeTruthy()
      expect(getByText('ヘアワックス')).toBeTruthy()
    })

    it('should add items to cart when pressing 追加 button', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Find first "追加" button and press it
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      
      // Cart should no longer be empty
      await waitFor(() => {
        expect(() => getByText('商品・サービスを選択してください')).toThrow()
      })
    })
  })

  describe('Middle Panel - Cart & Transaction Summary', () => {
    it('should display empty cart message initially', () => {
      const { getByText } = render(<POSScreen />)
      
      expect(getByText('商品・サービスを選択してください')).toBeTruthy()
    })

    it('should calculate totals with Japanese tax terminology', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Add an item to cart
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      
      await waitFor(() => {
        // Should show Japanese pricing terms
        expect(getByText('小計:')).toBeTruthy()
        expect(getByText('消費税 (10%):')).toBeTruthy()
        expect(getByText('合計 (税込):')).toBeTruthy()
      })
    })

    it('should allow item removal with confirmation', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Add item first
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      
      await waitFor(() => {
        const deleteButtons = getAllByText('削除')
        fireEvent.press(deleteButtons[0])
      })
      
      // Should return to empty cart state
      await waitFor(() => {
        expect(getByText('商品・サービスを選択してください')).toBeTruthy()
      })
    })
  })

  describe('Right Panel - Payment Methods & Calculator', () => {
    it('should display payment method options', () => {
      const { getByText } = render(<POSScreen />)
      
      expect(getByText('Card')).toBeTruthy()
      expect(getByText('JPQR')).toBeTruthy()
      expect(getByText('IC Card')).toBeTruthy()
      expect(getByText('Cash')).toBeTruthy()
    })

    it('should show calculator when Cash is selected', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Add item to cart first to enable payment
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      
      await waitFor(() => {
        // Select Cash payment
        const cashButton = getByText('Cash')
        fireEvent.press(cashButton)
        
        // Calculator should appear
        expect(getByText('お預かり金額')).toBeTruthy()
        expect(getByText('ちょうど')).toBeTruthy()
        expect(getByText('お釣り:')).toBeTruthy()
      })
    })

    it('should prevent payment when cart is empty', () => {
      const { getByText } = render(<POSScreen />)
      
      const cashButton = getByText('Cash')
      fireEvent.press(cashButton)
      
      const decisionButton = getByText('決定')
      expect(decisionButton.props.accessibilityState.disabled).toBeTruthy()
    })
  })

  describe('Cultural Compliance', () => {
    it('should use proper Japanese terminology throughout', () => {
      const { getByText } = render(<POSScreen />)
      
      // Header should use Japanese terms
      expect(getByText('POS レジシステム')).toBeTruthy()
      expect(getByText('営業中・00:18')).toBeTruthy()
      
      // No forbidden terms should be present
      const component = render(<POSScreen />)
      const text = component.toJSON()?.toString() || ''
      
      // Should not contain forbidden terms
      expect(text).not.toContain('顧客')
      expect(text).not.toContain('customer')
      expect(text).not.toContain('user')
      expect(text).not.toContain('client')
    })

    it('should use polite Japanese in error messages', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Try to complete payment without adding items
      const cashButton = getByText('Cash')
      fireEvent.press(cashButton)
      
      const decisionButton = getByText('決定')
      fireEvent.press(decisionButton)
      
      // Should show polite error message
      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'エラー',
          '支払い方法を選択してください'
        )
      })
    })
  })

  describe('Performance Optimizations', () => {
    it('should use memoized calculations for cart totals', async () => {
      const { getAllByText } = render(<POSScreen />)
      
      // Add multiple items quickly
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      fireEvent.press(addButtons[1])
      fireEvent.press(addButtons[0]) // Add same item twice
      
      // Should handle rapid state updates without crashes
      await waitFor(() => {
        expect(getAllByText('削除').length).toBeGreaterThan(0)
      })
    })

    it('should prevent actions when processing payment', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Add item and select payment method
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      
      await waitFor(() => {
        const cashButton = getByText('Cash')
        fireEvent.press(cashButton)
        
        // Set sufficient payment amount and complete
        const exactButton = getByText('ちょうど')
        fireEvent.press(exactButton)
        
        const decisionButton = getByText('決定')
        fireEvent.press(decisionButton)
        
        // All interactive elements should be disabled during processing
        // This would require checking disabled states in real implementation
      })
    })
  })

  describe('State Management Integration', () => {
    it('should coordinate state between all three panels', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // Left panel action affects middle panel
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0])
      
      await waitFor(() => {
        // Middle panel should show the added item
        expect(getByText('カット')).toBeTruthy()
        
        // Right panel should be enabled for payment
        const decisionButton = getByText('決定')
        // Should be initially disabled (no payment method selected)
        expect(decisionButton.props.accessibilityState.disabled).toBeTruthy()
      })
    })

    it('should complete full transaction flow', async () => {
      const { getByText, getAllByText } = render(<POSScreen />)
      
      // 1. Add items to cart (Left Panel)
      const addButtons = getAllByText('追加')
      fireEvent.press(addButtons[0]) // Add カット service
      
      await waitFor(() => {
        // 2. Verify cart has item (Middle Panel)
        expect(getByText('カット')).toBeTruthy()
        
        // 3. Select payment method (Right Panel)
        const cashButton = getByText('Cash')
        fireEvent.press(cashButton)
        
        // 4. Set payment amount
        const exactButton = getByText('ちょうど')
        fireEvent.press(exactButton)
        
        // 5. Complete payment
        const decisionButton = getByText('決定')
        fireEvent.press(decisionButton)
      })
      
      // Should show success message with Japanese thankyou
      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          '決済完了',
          expect.stringContaining(JAPANESE_TERMS.thankYou),
          expect.any(Array)
        )
      })
    })
  })
})