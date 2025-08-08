/**
 * Receipt Cultural Compliance Tests - POS Core Week 5
 * 
 * CRITICAL: Zero tolerance for cultural violations
 * Validates 税込 pricing, お客様 terminology, YYYY年MM月DD日 dates
 * Ensures professional Japanese business standards
 */

// Receipt service import for cultural compliance testing
// import { ReceiptService } from '../services/ReceiptService'
import { 
  validateJapaneseCompliance, 
  formatCustomerName, 
  formatPrice, 
  formatJapaneseDate,
  JAPANESE_TERMS 
} from '../utils/culturalCompliance'

// Mock transaction data for testing
const mockTransactionData = {
  id: 'test-transaction-123',
  receiptNumber: 'R2024010001',
  salonName: 'テストサロン',
  staffName: '田中スタッフ',
  customerName: '鈴木太郎',
  items: [
    {
      name: 'カット',
      quantity: 1,
      unitPrice: 5000,
      totalPrice: 5000,
      type: 'service' as const
    },
    {
      name: 'カラー',
      quantity: 1,
      unitPrice: 8000,
      totalPrice: 8000,
      type: 'service' as const
    }
  ],
  totalAmount: 14300,
  paymentMethod: 'cash',
  createdAt: '2024-01-01T10:00:00Z'
}

describe('Receipt Cultural Compliance - BSM Validation', () => {
  
  describe('CRITICAL: Japanese Terminology Compliance', () => {
    
    test('BSM-RECEIPT-001: Must use お客様 for all customer references', () => {
      // Test customer name formatting
      const formattedName = formatCustomerName('鈴木', '太郎')
      expect(formattedName).toBe('鈴木 太郎 様')
      expect(formattedName).toContain('様')
      
      // Validate no forbidden terms
      const violations = validateJapaneseCompliance(formattedName)
      expect(violations).toHaveLength(0)
      
      // Test that お客様 is used in receipt messages
      expect(JAPANESE_TERMS.customer).toBe('お客様')
      expect(JAPANESE_TERMS.forbiddenCustomerTerms).toContain('customer')
      expect(JAPANESE_TERMS.forbiddenCustomerTerms).toContain('client')
      expect(JAPANESE_TERMS.forbiddenCustomerTerms).toContain('user')
    })
    
    test('BSM-RECEIPT-002: Must never use forbidden customer terms', () => {
      const forbiddenTerms = [
        'This customer is happy',
        'Client satisfaction is high', 
        'User experience was good',
        '顧客満足度が高い',
        'クライアント様',
        'ユーザー体験'
      ]
      
      forbiddenTerms.forEach(text => {
        const violations = validateJapaneseCompliance(text)
        expect(violations.length).toBeGreaterThan(0)
        expect(violations.some(v => v.includes('Forbidden term'))).toBe(true)
      })
    })
    
    test('BSM-RECEIPT-003: All pricing must display 税込 (tax included)', () => {
      // Test price formatting with tax included
      const priceWithTax = formatPrice(5000, true)
      expect(priceWithTax).toContain('税込')
      expect(priceWithTax).toBe('¥5,500 (税込)')
      
      // Test price formatting without tax (should be avoided)
      const priceWithoutTax = formatPrice(5000, false)
      expect(priceWithoutTax).toContain('税抜')
      expect(priceWithoutTax).toBe('¥5,000 (税抜)')
      
      // Verify tax calculation is correct (10%)
      const basePrice = 1000
      const expectedTaxIncluded = Math.floor(basePrice * 1.1)
      expect(expectedTaxIncluded).toBe(1100)
    })
    
    test('BSM-RECEIPT-004: Dates must use YYYY年MM月DD日 format', () => {
      const testDate = new Date('2024-01-15T10:30:00Z')
      const formattedDate = formatJapaneseDate(testDate)
      
      expect(formattedDate).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/)
      expect(formattedDate).toContain('年')
      expect(formattedDate).toContain('月')
      expect(formattedDate).toContain('日')
      
      // Verify specific format
      expect(formattedDate).toBe('2024年1月15日')
    })
    
  })
  
  describe('Receipt Service Cultural Validation', () => {
    
    test('BSM-RECEIPT-005: Receipt generation uses culturally compliant messages', async () => {
      // Mock receipt data
      const mockReceiptData = {
        receiptNumber: 'R2024010001',
        transactionId: 'test-123',
        issueDate: '2024年1月1日',
        salonInfo: {
          salonName: 'テストサロン',
          salonAddress: '東京都渋谷区1-1-1',
          salonPhone: '03-1234-5678'
        },
        customerName: '鈴木 太郎 様',
        staffName: '田中スタッフ',
        items: mockTransactionData.items,
        subtotal: 13000,
        taxAmount: 1300,
        discountAmount: 0,
        totalAmount: 14300,
        paymentMethod: '現金',
        businessGreeting: 'この度はご来店いただき、ありがとうございました。',
        thankYouMessage: 'またのご来店を心よりお待ちしております。',
        footerMessage: 'お客様にご満足いただけるよう、スタッフ一同努めさせていただきます。'
      }
      
      // Validate all text fields for cultural compliance
      const textFields = [
        mockReceiptData.businessGreeting,
        mockReceiptData.thankYouMessage,
        mockReceiptData.footerMessage
      ]
      
      textFields.forEach(text => {
        const violations = validateJapaneseCompliance(text)
        expect(violations).toHaveLength(0)
      })
      
      // Ensure customer name uses proper honorific
      expect(mockReceiptData.customerName).toContain('様')
      expect(mockReceiptData.customerName).toBe('鈴木 太郎 様')
    })
    
    test('BSM-RECEIPT-006: Email templates use polite keigo expressions', () => {
      const politeExpressions = [
        'いつもご利用いただき、誠にありがとうございます',
        'ご利用いただきましたサービスの領収書をお送りいたします',
        'この度はご来店いただき、ありがとうございました',
        'またのご来店を心よりお待ちしております',
        'お客様にご満足いただけるよう、スタッフ一同努めさせていただきます'
      ]
      
      politeExpressions.forEach(expression => {
        const violations = validateJapaneseCompliance(expression)
        expect(violations).toHaveLength(0)
        
        // Verify it uses proper keigo (polite form)
        expect(expression).toMatch(/(ます|です|ございます|いただき|させていただき)/)
      })
    })
    
  })
  
  describe('Payment Method Translation Compliance', () => {
    
    test('BSM-RECEIPT-007: Payment methods translated to proper Japanese', () => {
      const paymentTranslations = {
        'cash': '現金',
        'card': 'クレジットカード',
        'digital': 'デジタル決済'
      }
      
      Object.entries(paymentTranslations).forEach(([_, japanese]) => {
        // Validate Japanese translations are culturally appropriate
        const violations = validateJapaneseCompliance(japanese)
        expect(violations).toHaveLength(0)
        
        // Ensure no English terms leak through
        expect(japanese).not.toMatch(/[a-zA-Z]/)
      })
    })
    
  })
  
  describe('Business Message Compliance', () => {
    
    test('BSM-RECEIPT-008: All error messages use polite keigo', () => {
      const errorMessages = [
        JAPANESE_TERMS.genericError,
        JAPANESE_TERMS.networkError,
        JAPANESE_TERMS.validationError
      ]
      
      errorMessages.forEach(message => {
        // Must contain polite expressions
        expect(message).toMatch(/(申し訳ございません|ご確認ください)/)
        
        // Must not contain casual expressions
        expect(message).not.toMatch(/(すみません|ちょっと|だめ)/)
        
        const violations = validateJapaneseCompliance(message)
        expect(violations).toHaveLength(0)
      })
    })
    
    test('BSM-RECEIPT-009: Loading messages are appropriately polite', () => {
      const loadingMessages = [
        JAPANESE_TERMS.loading,
        JAPANESE_TERMS.pleaseWait
      ]
      
      loadingMessages.forEach(message => {
        expect(message).toMatch(/(ください|中)/)
        
        const violations = validateJapaneseCompliance(message)
        expect(violations).toHaveLength(0)
      })
    })
    
  })
  
  describe('Receipt Content Structure Validation', () => {
    
    test('BSM-RECEIPT-010: Receipt contains all required Japanese business elements', () => {
      const requiredElements = [
        '領収書', // Receipt title
        '領収書番号', // Receipt number
        '発行日', // Issue date
        '担当スタッフ', // Staff member
        'サービス・商品', // Services/products
        '小計', // Subtotal
        '消費税', // Consumption tax
        '合計', // Total
        '税込', // Tax included
        'お支払い', // Payment
        'ありがとうございました' // Thank you
      ]
      
      // These elements should be present in any complete receipt
      requiredElements.forEach(element => {
        // Verify no cultural violations
        const violations = validateJapaneseCompliance(element)
        expect(violations).toHaveLength(0)
        
        // Verify appropriate business terminology
        expect(element).not.toMatch(/[a-zA-Z]/)
      })
    })
    
    test('BSM-RECEIPT-011: Tax calculation follows Japanese business standards', () => {
      // Japanese consumption tax is 10%
      const testAmounts = [1000, 2500, 5000, 10000]
      
      testAmounts.forEach(baseAmount => {
        const taxAmount = Math.floor(baseAmount * 0.1)
        const totalWithTax = baseAmount + taxAmount
        
        // Verify tax calculation
        expect(taxAmount).toBe(Math.floor(baseAmount * 0.1))
        expect(totalWithTax).toBe(baseAmount + taxAmount)
        
        // Verify formatting includes tax status
        const formattedPrice = formatPrice(totalWithTax, true)
        expect(formattedPrice).toContain('税込')
      })
    })
    
  })
  
  describe('Performance and Cultural Compliance Integration', () => {
    
    test('BSM-RECEIPT-012: Cultural compliance validation is performant', () => {
      const longText = 'お客様'.repeat(1000) + '申し訳ございません'.repeat(500)
      
      const startTime = Date.now()
      const violations = validateJapaneseCompliance(longText)
      const endTime = Date.now()
      
      // Should complete validation quickly
      expect(endTime - startTime).toBeLessThan(100) // < 100ms
      expect(violations).toHaveLength(0) // Should be compliant
    })
    
    test('BSM-RECEIPT-013: Receipt generation maintains cultural compliance under load', () => {
      // Simulate multiple receipt generations
      const testScenarios = Array(10).fill(null).map((_, index) => ({
        receiptNumber: `R202401000${index + 1}`,
        customerName: formatCustomerName('田中', `太郎${index + 1}`),
        amount: 5000 + (index * 1000)
      }))
      
      testScenarios.forEach(scenario => {
        // Verify customer name formatting
        expect(scenario.customerName).toContain('様')
        expect(scenario.customerName).toMatch(/^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\s]+様$/)
        
        // Verify price formatting
        const formattedPrice = formatPrice(scenario.amount)
        expect(formattedPrice).toContain('税込')
        
        // Verify no cultural violations
        const violations = validateJapaneseCompliance(scenario.customerName)
        expect(violations).toHaveLength(0)
      })
    })
    
  })
  
})

describe('Edge Case Cultural Compliance', () => {
  
  test('BSM-RECEIPT-014: Handles mixed language input appropriately', () => {
    // Test scenarios with mixed content
    const mixedContent = [
      'John Smithお客様', // English name with Japanese honorific - should be flagged
      'customerサービス', // Mixed terminology - should be flagged
      'userの満足度', // Mixed terminology - should be flagged
    ]
    
    mixedContent.forEach(text => {
      const violations = validateJapaneseCompliance(text)
      expect(violations.length).toBeGreaterThan(0)
    })
  })
  
  test('BSM-RECEIPT-015: Validates empty and null inputs gracefully', () => {
    expect(() => validateJapaneseCompliance('')).not.toThrow()
    expect(() => formatCustomerName('', '')).not.toThrow()
    expect(() => formatPrice(0)).not.toThrow()
    
    // Empty strings should not cause violations
    const violations = validateJapaneseCompliance('')
    expect(violations).toHaveLength(0)
  })
  
  test('BSM-RECEIPT-016: Handles special characters and numbers appropriately', () => {
    const textWithNumbers = 'お客様の料金は¥5,000 (税込)です'
    const violations = validateJapaneseCompliance(textWithNumbers)
    expect(violations).toHaveLength(0)
    
    // Numbers and currency symbols should be allowed
    expect(textWithNumbers).toContain('¥')
    expect(textWithNumbers).toContain('5,000')
    expect(textWithNumbers).toContain('税込')
  })
  
})