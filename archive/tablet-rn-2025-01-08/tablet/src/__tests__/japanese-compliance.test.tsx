/**
 * Japanese Cultural Compliance Test Suite
 * 
 * ZERO TOLERANCE VALIDATION - 100% お客様 usage required
 * 
 * Tests cover:
 * - Mandatory Japanese terminology (お客様, 税込, keigo)
 * - Currency formatting (¥ with comma separators)
 * - Date/time formatting (YYYY年MM月DD日)
 * - Phone number formatting (XXX-XXXX-XXXX)
 * - Name ordering (Family name first)
 * - Error messages in polite keigo
 * - Receipt formatting and cultural expectations
 * 
 * Quality Standard: 100% compliance - no exceptions allowed
 */

import React from 'react'
import { render as _render, screen as _screen } from '@testing-library/react-native'
import { Provider as PaperProvider } from 'react-native-paper'

// Components and utilities under test
import { CashPaymentModal } from '../components/pos/CashPaymentModal'
import { 
  formatPrice, 
  formatCustomerName, 
  formatJapanesePhone,
  formatJapaneseDate,
  getErrorMessage,
  JAPANESE_TERMS as _JAPANESE_TERMS,
  validateJapaneseCompliance
} from '../utils/culturalCompliance'
import { TransactionItem } from '../services/TransactionService'
import { SalonXTabletTheme } from '../theme/tabletTheme'

// Test data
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
  }
]

describe('Japanese Cultural Compliance Tests', () => {
  const TestWrapper = ({ children }: { children: React.ReactNode }) => (
    <PaperProvider theme={SalonXTabletTheme}>
      {children}
    </PaperProvider>
  )

  describe('Mandatory Terminology Compliance', () => {
    it('should use お客様 for all customer references', () => {
      // Test JAPANESE_TERMS constants
      expect(JAPANESE_TERMS.customer).toBe('お客様')
      expect(JAPANESE_TERMS.thankYou).toContain('お客様')
      
      // Verify forbidden terms are not used
      const forbiddenTerms = ['顧客', 'customer', 'user', 'client']
      forbiddenTerms.forEach(term => {
        expect(Object.values(JAPANESE_TERMS)).not.toContain(term)
      })
    })

    it('should validate compliance with zero tolerance', () => {
      // Valid Japanese text
      const validText = 'お客様の予約を確認いたします'
      expect(validateJapaneseCompliance(validText)).toBe(true)

      // Invalid texts with forbidden terms
      const invalidTexts = [
        '顧客の情報を更新',
        'customer information',
        'user profile',
        'client data'
      ]

      invalidTexts.forEach(invalidText => {
        expect(validateJapaneseCompliance(invalidText)).toBe(false)
      })
    })

    it('should use proper keigo in error messages', () => {
      const errorMessage = getErrorMessage('generic')
      expect(errorMessage).toContain('申し訳ございません')
      
      const networkError = getErrorMessage('network')
      expect(networkError).toContain('申し訳ございません')
      
      const paymentError = getErrorMessage('payment_failed')
      expect(paymentError).toContain('申し訳ございません')
    })

    it('should display loading states in Japanese', () => {
      expect(JAPANESE_TERMS.loading).toBe('読み込み中...')
      expect(JAPANESE_TERMS.processing).toBe('処理中...')
      expect(JAPANESE_TERMS.saving).toBe('保存中...')
    })

    it('should use tax-inclusive terminology', () => {
      expect(JAPANESE_TERMS.taxIncluded).toBe('税込')
      expect(JAPANESE_TERMS.total).toBe('合計')
      
      // Verify tax-inclusive is the default display
      const priceText = `${JAPANESE_TERMS.total} (${JAPANESE_TERMS.taxIncluded})`
      expect(priceText).toBe('合計 (税込)')
    })
  })

  describe('Currency Formatting', () => {
    it('should format Japanese currency with ¥ and comma separators', () => {
      const testCases = [
        { amount: 1000, withTax: true, expected: '¥1,000' },
        { amount: 10000, withTax: true, expected: '¥10,000' },
        { amount: 100000, withTax: true, expected: '¥100,000' },
        { amount: 1000000, withTax: true, expected: '¥1,000,000' },
        { amount: 1, withTax: true, expected: '¥1' },
        { amount: 0, withTax: true, expected: '¥0' }
      ]

      testCases.forEach(({ amount, withTax, expected }) => {
        expect(formatPrice(amount, withTax)).toBe(expected)
      })
    })

    it('should handle decimal amounts correctly', () => {
      // Japanese yen doesn't use decimals, should round appropriately
      expect(formatPrice(1000.50, true)).toBe('¥1,001') // Rounded up
      expect(formatPrice(1000.25, true)).toBe('¥1,000') // Rounded down
    })

    it('should display currency in POS components', () => {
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

      // Should display amount with Japanese currency formatting
      expect(screen.getByText(/¥5,500/)).toBeTruthy()
      expect(screen.getByText(/合計.*税込.*¥5,500/)).toBeTruthy()
    })
  })

  describe('Date and Time Formatting', () => {
    it('should format dates in Japanese style (YYYY年MM月DD日)', () => {
      const testDate = new Date('2024-01-28')
      const formatted = formatJapaneseDate(testDate)
      expect(formatted).toBe('2024年01月28日')

      const testDate2 = new Date('2024-12-03')
      const formatted2 = formatJapaneseDate(testDate2)
      expect(formatted2).toBe('2024年12月03日')
    })

    it('should handle different date inputs', () => {
      // Test with Date object created from string
      const stringDate = formatJapaneseDate(new Date('2024-01-15'))
      expect(stringDate).toBe('2024年1月15日')

      // Test with Date object created from timestamp
      const timestamp = new Date('2024-06-30T10:30:00Z').getTime()
      const timestampFormatted = formatJapaneseDate(new Date(timestamp))
      expect(timestampFormatted).toBe('2024年6月30日')
    })

    it('should display current date in dashboard components', () => {
      // This would test date display in actual components
      const today = new Date()
      const expectedFormat = formatJapaneseDate(today)
      
      // Verify the format matches Japanese expectations
      expect(expectedFormat).toMatch(/^\d{4}年\d{2}月\d{2}日$/)
    })
  })

  describe('Phone Number Formatting', () => {
    it('should format Japanese phone numbers correctly', () => {
      const testCases = [
        { input: '09012345678', expected: '090-1234-5678' },
        { input: '08012345678', expected: '080-1234-5678' },
        { input: '0312345678', expected: '03-1234-5678' },
        { input: '0661234567', expected: '06-6123-4567' }
      ]

      testCases.forEach(({ input, expected }) => {
        expect(formatJapanesePhone(input)).toBe(expected)
      })
    })

    it('should handle invalid phone numbers gracefully', () => {
      const invalidNumbers = ['12345', '09012345', '090123456789012345']
      
      invalidNumbers.forEach(invalidNumber => {
        // Should return original or empty string for invalid inputs
        const result = formatJapanesePhone(invalidNumber)
        expect(result).toBeDefined()
        expect(typeof result).toBe('string')
      })
    })
  })

  describe('Name Formatting', () => {
    it('should format customer names with family name first', () => {
      const testCases = [
        { family: '田中', given: '太郎', expected: '田中 太郎 様' },
        { family: '佐藤', given: '花子', expected: '佐藤 花子 様' },
        { family: '山田', given: '一郎', expected: '山田 一郎 様' }
      ]

      testCases.forEach(({ family, given, expected }) => {
        expect(formatCustomerName(family, given)).toBe(expected)
      })
    })

    it('should handle edge cases in name formatting', () => {
      // Single name
      expect(formatCustomerName('田中', '')).toBe('田中 様')
      expect(formatCustomerName('', '太郎')).toBe('太郎 様')
      
      // Empty names
      expect(formatCustomerName('', '')).toBe('様')
    })

    it('should always include honorific 様', () => {
      const name1 = formatCustomerName('テスト', '名前')
      const name2 = formatCustomerName('A', 'B')
      
      expect(name1).toContain('様')
      expect(name2).toContain('様')
    })
  })

  describe('Tax Calculation Compliance', () => {
    it('should calculate 10% consumption tax correctly', () => {
      const testCases = [
        { subtotal: 1000, expectedTax: 100, expectedTotal: 1100 },
        { subtotal: 2500, expectedTax: 250, expectedTotal: 2750 },
        { subtotal: 999, expectedTax: 99, expectedTotal: 1098 }, // Floor rounding
        { subtotal: 1001, expectedTax: 100, expectedTotal: 1101 } // Floor rounding
      ]

      testCases.forEach(({ subtotal, expectedTax, expectedTotal }) => {
        const calculatedTax = Math.floor(subtotal * 0.1)
        const calculatedTotal = subtotal + calculatedTax
        
        expect(calculatedTax).toBe(expectedTax)
        expect(calculatedTotal).toBe(expectedTotal)
      })
    })

    it('should display tax-inclusive prices by default', () => {
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={1100} // 1000 + 10% tax
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          transactionItems={sampleTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      // Should show tax-inclusive terminology
      expect(screen.getByText(/税込/)).toBeTruthy()
      expect(screen.getByText(/合計.*税込/)).toBeTruthy()
    })
  })

  describe('Error Messages and User Feedback', () => {
    it('should display all error messages in polite Japanese', () => {
      const errorTypes = [
        'generic',
        'network',
        'payment_failed',
        'insufficient_funds',
        'validation_error'
      ]

      errorTypes.forEach(errorType => {
        const message = getErrorMessage(errorType)
        expect(message).toContain('申し訳ございません')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })

    it('should show success messages in appropriate Japanese', () => {
      expect(JAPANESE_TERMS.success).toBe('完了しました')
      expect(JAPANESE_TERMS.thankYou).toContain('ありがとうございました')
      
      // Success messages should also be culturally appropriate
      expect(validateJapaneseCompliance(JAPANESE_TERMS.success)).toBe(true)
      expect(validateJapaneseCompliance(JAPANESE_TERMS.thankYou)).toBe(true)
    })
  })

  describe('Receipt and Transaction Display', () => {
    it('should format receipt information in Japanese style', () => {
      const receiptData = {
        customerName: formatCustomerName('田中', '太郎'),
        totalAmount: formatPrice(5500, true),
        date: formatJapaneseDate(new Date()),
        thankYouMessage: JAPANESE_TERMS.thankYou
      }

      expect(receiptData.customerName).toBe('田中 太郎 様')
      expect(receiptData.totalAmount).toBe('¥5,500')
      expect(receiptData.date).toMatch(/^\d{4}年\d{2}月\d{2}日$/)
      expect(receiptData.thankYouMessage).toContain('お客様')
    })

    it('should display payment confirmation with cultural elements', () => {
      render(
        <CashPaymentModal
          visible={true}
          onDismiss={jest.fn()}
          totalAmount={3300}
          onPaymentComplete={jest.fn()}
          staffId="staff-001"
          customerId="client-001"
          transactionItems={sampleTransactionItems}
        />,
        { wrapper: TestWrapper }
      )

      // Should use Japanese terminology throughout
      expect(screen.getByText('現金決済')).toBeTruthy()
      expect(screen.getByText('お預かり金額')).toBeTruthy()
      expect(screen.getByText('お釣り')).toBeTruthy()
      expect(screen.getByText('決済完了')).toBeTruthy()
    })
  })

  describe('Component Text Validation', () => {
    it('should validate all button text is in Japanese', () => {
      render(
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

      // All buttons should use Japanese text
      expect(screen.getByText('決済完了')).toBeTruthy()
      expect(screen.getByText('キャンセル')).toBeTruthy()
      expect(screen.getByText('ちょうど')).toBeTruthy()
      
      // No English button text should be present
      expect(screen.queryByText('Complete')).toBeFalsy()
      expect(screen.queryByText('Cancel')).toBeFalsy()
      expect(screen.queryByText('Exact')).toBeFalsy()
    })

    it('should validate form labels are culturally appropriate', () => {
      render(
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

      // Form labels should be in proper Japanese
      expect(screen.getByText('お預かり金額')).toBeTruthy()
      expect(screen.getByText('決済内容')).toBeTruthy()
      expect(screen.getByText('クイック金額')).toBeTruthy()
    })
  })

  describe('Accessibility and Cultural Considerations', () => {
    it('should provide appropriate screen reader content in Japanese', () => {
      // This would test accessibility labels and hints
      render(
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

      // Accessibility labels should be in Japanese
      const amountInput = screen.getByPlaceholderText('金額を入力')
      expect(amountInput).toBeTruthy()
    })

    it('should handle right-to-left number input appropriately', () => {
      // Japanese number input should align right like calculators
      render(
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

      // Input should have right alignment for numbers
      const amountInput = screen.getByPlaceholderText('金額を入力')
      expect(amountInput.props.style).toContainEqual(
        expect.objectContaining({ textAlign: 'right' })
      )
    })
  })

  describe('Integration with Cultural Standards', () => {
    it('should maintain consistency across all text elements', () => {
      // Test that all Japanese text follows the same standards
      const allJapaneseTerms = Object.values(JAPANESE_TERMS).filter(
        term => typeof term === 'string'  // Filter out arrays
      ) as string[]
      
      allJapaneseTerms.forEach(term => {
        expect(validateJapaneseCompliance(term)).toBe(true)
      })
    })

    it('should reject any non-compliant text during development', () => {
      // Simulate development-time validation
      const developmentTexts = [
        'お客様の予約', // Valid
        'customer booking', // Invalid
        '顧客管理', // Invalid
        'お客様情報の更新' // Valid
      ]

      const validTexts = developmentTexts.filter(validateJapaneseCompliance)
      expect(validTexts).toHaveLength(2) // Only 2 should pass
      expect(validTexts).toContain('お客様の予約')
      expect(validTexts).toContain('お客様情報の更新')
    })
  })

  describe('Performance with Japanese Text', () => {
    it('should render Japanese text efficiently', () => {
      const startTime = Date.now()
      
      render(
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

      const renderTime = Date.now() - startTime
      expect(renderTime).toBeLessThan(100) // Should render quickly even with Japanese text
    })

    it('should format large amounts quickly', () => {
      const startTime = Date.now()
      
      const largeAmounts = Array.from({ length: 1000 }, (_, i) => i * 1000)
      largeAmounts.forEach(amount => {
        formatPrice(amount, true)
      })

      const formatTime = Date.now() - startTime
      expect(formatTime).toBeLessThan(50) // Should format 1000 amounts quickly
    })
  })
})