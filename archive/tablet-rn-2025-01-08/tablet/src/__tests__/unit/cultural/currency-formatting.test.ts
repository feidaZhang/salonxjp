/**
 * SalonX Cultural Compliance Test Suite - Currency Formatting
 * 
 * CRITICAL: All prices MUST show 税込 (tax included)
 * Currency format: ¥X,XXX (税込) - Japanese standard
 * 
 * Tests Japanese consumption tax (10%) calculation and display
 */

import {
  formatPrice,
  formatJapaneseCurrency,
  calculateTaxInclusivePrice,
  calculateTaxAmount,
  JAPANESE_TERMS
} from '../../../utils/culturalCompliance'

describe('Cultural Compliance - Currency Formatting', () => {
  
  describe('Price formatting with tax notation', () => {
    
    it('should format prices with 税込 (tax included) by default', () => {
      const testCases = [
        { amount: 1000, expected: '¥1,000 (税込)' },
        { amount: 1500, expected: '¥1,500 (税込)' },
        { amount: 10000, expected: '¥10,000 (税込)' },
        { amount: 100000, expected: '¥100,000 (税込)' },
        { amount: 500, expected: '¥500 (税込)' }
      ]
      
      testCases.forEach(({ amount, expected }) => {
        expect(formatPrice(amount)).toBe(expected)
        expect(formatPrice(amount, true)).toBe(expected)
      })
    })

    it('should format prices with 税抜 (tax excluded) when explicitly specified', () => {
      const testCases = [
        { amount: 1000, expected: '¥1,000 (税抜)' },
        { amount: 1500, expected: '¥1,500 (税抜)' },
        { amount: 10000, expected: '¥10,000 (税抜)' }
      ]
      
      testCases.forEach(({ amount, expected }) => {
        expect(formatPrice(amount, false)).toBe(expected)
      })
    })

    it('should handle edge case amounts', () => {
      expect(formatPrice(0)).toBe('¥0 (税込)')
      expect(formatPrice(1)).toBe('¥1 (税込)')
      expect(formatPrice(999999)).toBe('¥999,999 (税込)')
      expect(formatPrice(1000000)).toBe('¥1,000,000 (税込)')
    })

    it('should maintain consistent formatting for recurring amounts', () => {
      const commonSalonPrices = [
        1100, // ¥1,000 + tax
        2200, // ¥2,000 + tax
        3300, // ¥3,000 + tax
        5500, // ¥5,000 + tax
        11000 // ¥10,000 + tax
      ]
      
      commonSalonPrices.forEach(price => {
        const formatted = formatPrice(price)
        expect(formatted).toMatch(/¥[\d,]+ \(税込\)/)
        expect(formatted).toContain('¥')
        expect(formatted).toContain('(税込)')
      })
    })
  })

  describe('Japanese currency formatting', () => {
    
    it('should format currency in Japanese locale style', () => {
      const testCases = [
        { amount: 1000, expected: '¥1,000' },
        { amount: 1500, expected: '¥1,500' },
        { amount: 10000, expected: '¥10,000' },
        { amount: 100000, expected: '¥100,000' },
        { amount: 1000000, expected: '¥1,000,000' }
      ]
      
      testCases.forEach(({ amount, expected }) => {
        expect(formatJapaneseCurrency(amount)).toBe(expected)
      })
    })

    it('should handle decimal amounts correctly', () => {
      // Japanese currency typically doesn't use decimal places
      expect(formatJapaneseCurrency(1000.99)).toBe('¥1,000')
      expect(formatJapaneseCurrency(1500.50)).toBe('¥1,500')
      expect(formatJapaneseCurrency(999.01)).toBe('¥999')
    })

    it('should format zero and negative amounts', () => {
      expect(formatJapaneseCurrency(0)).toBe('¥0')
      expect(formatJapaneseCurrency(-1000)).toBe('¥-1,000')
      expect(formatJapaneseCurrency(-10000)).toBe('¥-10,000')
    })
  })

  describe('Japanese consumption tax calculations (10%)', () => {
    
    it('should calculate tax-inclusive prices correctly', () => {
      const testCases = [
        { baseAmount: 1000, expectedTotal: 1100 }, // ¥1,000 + 10% = ¥1,100
        { baseAmount: 2000, expectedTotal: 2200 }, // ¥2,000 + 10% = ¥2,200
        { baseAmount: 5000, expectedTotal: 5500 }, // ¥5,000 + 10% = ¥5,500
        { baseAmount: 10000, expectedTotal: 11000 }, // ¥10,000 + 10% = ¥11,000
        { baseAmount: 15000, expectedTotal: 16500 }, // ¥15,000 + 10% = ¥16,500
      ]
      
      testCases.forEach(({ baseAmount, expectedTotal }) => {
        expect(calculateTaxInclusivePrice(baseAmount)).toBe(expectedTotal)
      })
    })

    it('should calculate tax amounts correctly', () => {
      const testCases = [
        { baseAmount: 1000, expectedTax: 100 }, // 10% of ¥1,000 = ¥100
        { baseAmount: 2000, expectedTax: 200 }, // 10% of ¥2,000 = ¥200
        { baseAmount: 5000, expectedTax: 500 }, // 10% of ¥5,000 = ¥500
        { baseAmount: 10000, expectedTax: 1000 }, // 10% of ¥10,000 = ¥1,000
      ]
      
      testCases.forEach(({ baseAmount, expectedTax }) => {
        expect(calculateTaxAmount(baseAmount)).toBe(expectedTax)
      })
    })

    it('should handle fractional tax calculations (floor rounding)', () => {
      // Japanese tax calculation typically uses floor rounding
      const fractionalCases = [
        { baseAmount: 333, expectedTax: 33, expectedTotal: 366 }, // 33.3 → 33
        { baseAmount: 666, expectedTax: 66, expectedTotal: 732 }, // 66.6 → 66  
        { baseAmount: 999, expectedTax: 99, expectedTotal: 1098 }, // 99.9 → 99
        { baseAmount: 1234, expectedTax: 123, expectedTotal: 1357 }, // 123.4 → 123
      ]
      
      fractionalCases.forEach(({ baseAmount, expectedTax, expectedTotal }) => {
        expect(calculateTaxAmount(baseAmount)).toBe(expectedTax)
        expect(calculateTaxInclusivePrice(baseAmount)).toBe(expectedTotal)
      })
    })

    it('should maintain consistency between tax calculation and total', () => {
      const amounts = [1000, 1500, 2000, 3300, 5000, 7500, 10000]
      
      amounts.forEach(baseAmount => {
        const taxAmount = calculateTaxAmount(baseAmount)
        const totalAmount = calculateTaxInclusivePrice(baseAmount)
        
        // Total should equal base + tax (with floor rounding consideration)
        expect(totalAmount).toBe(Math.floor(baseAmount * 1.1))
        expect(taxAmount).toBe(Math.floor(baseAmount * 0.1))
      })
    })
  })

  describe('Receipt display formatting', () => {
    
    it('should format receipt line items correctly', () => {
      const lineItems = [
        { description: 'カット', basePrice: 3000, totalPrice: 3300 },
        { description: 'シャンプー', basePrice: 1000, totalPrice: 1100 },
        { description: 'カラー', basePrice: 5000, totalPrice: 5500 },
        { description: 'パーマ', basePrice: 8000, totalPrice: 8800 }
      ]
      
      lineItems.forEach(({ description, basePrice, totalPrice }) => {
        const baseFormatted = formatPrice(basePrice, false)
        const totalFormatted = formatPrice(totalPrice, true)
        
        expect(baseFormatted).toContain('(税抜)')
        expect(totalFormatted).toContain('(税込)')
        
        // Verify tax calculation consistency
        expect(calculateTaxInclusivePrice(basePrice)).toBe(totalPrice)
      })
    })

    it('should format receipt totals with proper Japanese styling', () => {
      const receiptTotals = [
        {
          subtotal: 10000,
          tax: 1000, 
          total: 11000,
          description: 'Standard service total'
        },
        {
          subtotal: 15000,
          tax: 1500,
          total: 16500, 
          description: 'Premium service total'
        }
      ]
      
      receiptTotals.forEach(({ subtotal, tax, total }) => {
        expect(formatPrice(subtotal, false)).toBe(`¥${subtotal.toLocaleString('ja-JP')} (税抜)`)
        expect(formatJapaneseCurrency(tax)).toBe(`¥${tax.toLocaleString('ja-JP')}`)
        expect(formatPrice(total, true)).toBe(`¥${total.toLocaleString('ja-JP')} (税込)`)
        
        // Verify calculation consistency
        expect(calculateTaxAmount(subtotal)).toBe(tax)
        expect(calculateTaxInclusivePrice(subtotal)).toBe(total)
      })
    })
  })

  describe('POS display formatting', () => {
    
    it('should format POS screen amounts consistently', () => {
      const posDisplayAmounts = [
        1100, 2200, 3300, 4400, 5500, 
        11000, 22000, 33000
      ]
      
      posDisplayAmounts.forEach(amount => {
        const formatted = formatPrice(amount)
        
        // Must include ¥ symbol
        expect(formatted).toMatch(/^¥/)
        
        // Must include 税込 for POS display
        expect(formatted).toContain('(税込)')
        
        // Must use Japanese number formatting
        expect(formatted).toMatch(/¥[\d,]+ \(税込\)/)
      })
    })

    it('should handle change calculations with proper formatting', () => {
      const transactions = [
        { total: 1100, paid: 2000, change: 900 },
        { total: 3300, paid: 5000, change: 1700 },
        { total: 5500, paid: 10000, change: 4500 }
      ]
      
      transactions.forEach(({ total, paid, change }) => {
        expect(formatJapaneseCurrency(total)).toMatch(/¥[\d,]+/)
        expect(formatJapaneseCurrency(paid)).toMatch(/¥[\d,]+/)
        expect(formatJapaneseCurrency(change)).toMatch(/¥[\d,]+/)
        
        // Verify change calculation
        expect(paid - total).toBe(change)
      })
    })
  })

  describe('Payment method specific formatting', () => {
    
    it('should format cash payments appropriately', () => {
      const cashAmounts = [1000, 2000, 5000, 10000]
      
      cashAmounts.forEach(amount => {
        const taxInclusive = calculateTaxInclusivePrice(amount)
        const formatted = formatPrice(taxInclusive)
        
        expect(formatted).toContain('¥')
        expect(formatted).toContain('(税込)')
      })
    })

    it('should maintain formatting consistency across payment methods', () => {
      const amount = 5000
      const taxInclusiveAmount = calculateTaxInclusivePrice(amount)
      
      // Same formatting regardless of payment method
      const cashFormat = formatPrice(taxInclusiveAmount)
      const cardFormat = formatPrice(taxInclusiveAmount)
      
      expect(cashFormat).toBe(cardFormat)
      expect(cashFormat).toBe('¥5,500 (税込)')
    })
  })

  describe('Error handling in currency formatting', () => {
    
    it('should handle invalid amounts gracefully', () => {
      // NaN should be handled
      expect(formatJapaneseCurrency(NaN)).toBe('¥NaN')
      
      // Infinity should be handled  
      expect(formatJapaneseCurrency(Infinity)).toBe('¥∞')
      expect(formatJapaneseCurrency(-Infinity)).toBe('¥-∞')
    })

    it('should handle very large amounts', () => {
      const largeAmount = 999999999
      const formatted = formatJapaneseCurrency(largeAmount)
      
      expect(formatted).toContain('¥')
      expect(formatted).toContain(',')
    })

    it('should handle very small amounts', () => {
      const smallAmounts = [0.01, 0.5, 0.99]
      
      smallAmounts.forEach(amount => {
        const formatted = formatJapaneseCurrency(amount)
        expect(formatted).toContain('¥')
      })
    })
  })

  describe('Compliance with Japanese accounting standards', () => {
    
    it('should follow Japanese tax display requirements', () => {
      // All displayed prices should clearly indicate tax status
      const baseAmount = 10000
      const taxInclusiveFormatted = formatPrice(calculateTaxInclusivePrice(baseAmount))
      const taxExclusiveFormatted = formatPrice(baseAmount, false)
      
      expect(taxInclusiveFormatted).toContain('税込')
      expect(taxExclusiveFormatted).toContain('税抜')
      
      // Should never be ambiguous
      expect(taxInclusiveFormatted).not.toContain('税抜')
      expect(taxExclusiveFormatted).not.toContain('税込')
    })

    it('should comply with Japanese receipt format standards', () => {
      const sampleReceiptAmounts = [
        { item: 'カット', price: 3000 },
        { item: 'シャンプー', price: 1000 },  
        { item: 'ブロー', price: 1500 }
      ]
      
      let subtotal = 0
      const formattedItems: string[] = []
      
      sampleReceiptAmounts.forEach(({ item, price }) => {
        subtotal += price
        const taxInclusivePrice = calculateTaxInclusivePrice(price)
        formattedItems.push(`${item}: ${formatPrice(taxInclusivePrice)}`)
      })
      
      const totalTax = calculateTaxAmount(subtotal)
      const totalWithTax = calculateTaxInclusivePrice(subtotal)
      
      // All items should show 税込
      formattedItems.forEach(item => {
        expect(item).toContain('税込')
      })
      
      // Total calculations should be consistent
      expect(totalWithTax).toBe(subtotal + totalTax)
    })
  })

  describe('Multi-currency considerations', () => {
    
    it('should always use Japanese yen symbol', () => {
      const amounts = [100, 1000, 10000, 100000]
      
      amounts.forEach(amount => {
        expect(formatJapaneseCurrency(amount)).toMatch(/^¥/)
        expect(formatPrice(amount)).toMatch(/^¥/)
        
        // Should never use other currency symbols
        expect(formatJapaneseCurrency(amount)).not.toContain('$')
        expect(formatJapaneseCurrency(amount)).not.toContain('€')
        expect(formatJapaneseCurrency(amount)).not.toContain('£')
      })
    })

    it('should use Japanese number formatting locale', () => {
      const largeAmounts = [1000, 10000, 100000, 1000000]
      
      largeAmounts.forEach(amount => {
        const formatted = formatJapaneseCurrency(amount)
        
        // Should use comma thousands separator (Japanese style)
        if (amount >= 1000) {
          expect(formatted).toContain(',')
        }
        
        // Should not use period as thousands separator
        expect(formatted.replace(/¥/, '')).not.toMatch(/\d\.\d{3}/)
      })
    })
  })

  describe('Performance with currency formatting', () => {
    
    it('should format currency efficiently for high-volume scenarios', () => {
      const startTime = Date.now()
      
      // Simulate POS high-volume formatting
      for (let i = 0; i < 1000; i++) {
        formatJapaneseCurrency(i * 100)
        formatPrice(i * 110)
      }
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Should complete 1000 formatting operations in reasonable time
      expect(duration).toBeLessThan(1000) // Less than 1 second
    })

    it('should handle batch tax calculations efficiently', () => {
      const amounts = Array.from({ length: 100 }, (_, i) => (i + 1) * 1000)
      
      const startTime = Date.now()
      
      amounts.forEach(amount => {
        calculateTaxInclusivePrice(amount)
        calculateTaxAmount(amount)
      })
      
      const endTime = Date.now()
      const duration = endTime - startTime
      
      // Should complete 100 tax calculations quickly
      expect(duration).toBeLessThan(100) // Less than 100ms
    })
  })
})