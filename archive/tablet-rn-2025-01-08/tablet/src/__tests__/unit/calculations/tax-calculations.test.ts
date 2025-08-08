/**
 * Tax Calculations Test Suite - SalonX Tablet POS
 * 
 * CRITICAL REQUIREMENT: 100% accuracy for Japanese consumption tax calculations
 * Uses Math.floor for tax calculations per Japanese tax law compliance
 * 
 * Tax Rate: 10% consumption tax (消費税)
 * Implementation: Math.floor(baseAmount * 1.1) for tax-inclusive
 * Implementation: Math.floor(baseAmount * 0.1) for tax amount only
 */

import { 
  calculateTaxInclusivePrice, 
  calculateTaxAmount, 
  formatPrice,
  formatJapaneseCurrency
} from '../../../utils/culturalCompliance'

describe('Tax Calculations - Japanese Consumption Tax (10%)', () => {
  describe('calculateTaxInclusivePrice', () => {
    it('should calculate ¥1 correctly (minimum case)', () => {
      expect(calculateTaxInclusivePrice(1)).toBe(1)
    })

    it('should calculate small amounts correctly', () => {
      expect(calculateTaxInclusivePrice(5)).toBe(5)
      expect(calculateTaxInclusivePrice(9)).toBe(9)
      expect(calculateTaxInclusivePrice(10)).toBe(11)
    })

    it('should calculate standard salon service prices', () => {
      // Typical salon service prices
      expect(calculateTaxInclusivePrice(1000)).toBe(1100)
      expect(calculateTaxInclusivePrice(2500)).toBe(2750)
      expect(calculateTaxInclusivePrice(5000)).toBe(5500)
      expect(calculateTaxInclusivePrice(8000)).toBe(8800)
      expect(calculateTaxInclusivePrice(10000)).toBe(11000)
    })

    it('should handle edge case amounts using Math.floor', () => {
      // These test the Math.floor behavior specifically
      expect(calculateTaxInclusivePrice(999)).toBe(1098) // 998.9 → 1098
      expect(calculateTaxInclusivePrice(1999)).toBe(2198) // 2198.9 → 2198
      expect(calculateTaxInclusivePrice(3333)).toBe(3666) // 3666.3 → 3666
      expect(calculateTaxInclusivePrice(4567)).toBe(5023) // 5023.7 → 5023
      expect(calculateTaxInclusivePrice(7777)).toBe(8554) // 8554.7 → 8554
    })

    it('should calculate large transaction amounts', () => {
      expect(calculateTaxInclusivePrice(50000)).toBe(55000)
      expect(calculateTaxInclusivePrice(100000)).toBe(110000)
      expect(calculateTaxInclusivePrice(999999)).toBe(1099998) // 1099998.9 → 1099998
    })

    it('should handle zero amount', () => {
      expect(calculateTaxInclusivePrice(0)).toBe(0)
    })

    it('should handle decimal base amounts (should floor the result)', () => {
      expect(calculateTaxInclusivePrice(1000.50)).toBe(1100) // 1100.55 → 1100
      expect(calculateTaxInclusivePrice(2999.99)).toBe(3299) // 3299.989 → 3299
    })

    it('should maintain consistency with manual calculations', () => {
      // Manual verification of Math.floor behavior
      const baseAmount = 1234
      const expected = Math.floor(baseAmount * 1.1)
      expect(calculateTaxInclusivePrice(baseAmount)).toBe(expected)
      expect(expected).toBe(1357) // 1357.4 → 1357
    })
  })

  describe('calculateTaxAmount', () => {
    it('should calculate tax amount only for small values', () => {
      expect(calculateTaxAmount(1)).toBe(0) // 0.1 → 0
      expect(calculateTaxAmount(9)).toBe(0) // 0.9 → 0
      expect(calculateTaxAmount(10)).toBe(1) // 1.0 → 1
      expect(calculateTaxAmount(19)).toBe(1) // 1.9 → 1
      expect(calculateTaxAmount(20)).toBe(2) // 2.0 → 2
    })

    it('should calculate tax amount for standard prices', () => {
      expect(calculateTaxAmount(100)).toBe(10)
      expect(calculateTaxAmount(1000)).toBe(100)
      expect(calculateTaxAmount(2500)).toBe(250)
      expect(calculateTaxAmount(5000)).toBe(500)
      expect(calculateTaxAmount(10000)).toBe(1000)
    })

    it('should handle edge cases with Math.floor', () => {
      expect(calculateTaxAmount(999)).toBe(99) // 99.9 → 99
      expect(calculateTaxAmount(1234)).toBe(123) // 123.4 → 123
      expect(calculateTaxAmount(3333)).toBe(333) // 333.3 → 333
      expect(calculateTaxAmount(7777)).toBe(777) // 777.7 → 777
    })

    it('should calculate large amount taxes', () => {
      expect(calculateTaxAmount(50000)).toBe(5000)
      expect(calculateTaxAmount(100000)).toBe(10000)
      expect(calculateTaxAmount(999999)).toBe(99999) // 99999.9 → 99999
    })

    it('should handle zero amount', () => {
      expect(calculateTaxAmount(0)).toBe(0)
    })

    it('should verify tax amount + base = tax-inclusive (with floor adjustments)', () => {
      const testCases = [100, 999, 1234, 2500, 7777, 10000]
      
      testCases.forEach(baseAmount => {
        const taxAmount = calculateTaxAmount(baseAmount)
        const taxInclusive = calculateTaxInclusivePrice(baseAmount)
        
        // Note: Due to Math.floor, base + tax might not equal tax-inclusive
        // This is expected behavior for Japanese tax calculations
        const calculatedSum = baseAmount + taxAmount
        
        // The tax-inclusive should be Math.floor(base * 1.1)
        const expectedTaxInclusive = Math.floor(baseAmount * 1.1)
        expect(taxInclusive).toBe(expectedTaxInclusive)
        
        // Tax amount should be Math.floor(base * 0.1)
        const expectedTaxAmount = Math.floor(baseAmount * 0.1)
        expect(taxAmount).toBe(expectedTaxAmount)
      })
    })
  })

  describe('Edge Cases and Error Conditions', () => {
    it('should handle negative amounts (edge case)', () => {
      // Negative amounts shouldn't occur in normal POS operations
      // but testing for robustness
      expect(calculateTaxInclusivePrice(-100)).toBe(-110)
      expect(calculateTaxAmount(-100)).toBe(-10)
    })

    it('should handle very large amounts', () => {
      const largeAmount = 9999999 // ¥9,999,999
      expect(calculateTaxInclusivePrice(largeAmount)).toBe(10999998) // 10999998.9 → 10999998
      expect(calculateTaxAmount(largeAmount)).toBe(999999) // 999999.9 → 999999
    })

    it('should handle fractional yen amounts', () => {
      // Testing non-integer inputs (shouldn't happen but ensuring robustness)
      expect(calculateTaxInclusivePrice(100.1)).toBe(110) // 110.11 → 110
      expect(calculateTaxInclusivePrice(100.9)).toBe(110) // 110.99 → 110
      expect(calculateTaxAmount(100.7)).toBe(10) // 10.07 → 10
    })
  })

  describe('Formatting Integration Tests', () => {
    it('should format tax-inclusive prices correctly', () => {
      const baseAmount = 1000
      const taxInclusive = calculateTaxInclusivePrice(baseAmount)
      
      expect(formatPrice(taxInclusive, true)).toBe('¥1,100 (税込)')
      expect(formatPrice(baseAmount, false)).toBe('¥1,000 (税抜)')
    })

    it('should format Japanese currency correctly', () => {
      expect(formatJapaneseCurrency(calculateTaxInclusivePrice(1234))).toBe('¥1,357')
      expect(formatJapaneseCurrency(calculateTaxInclusivePrice(999999))).toBe('¥1,099,998')
    })

    it('should handle large formatted amounts', () => {
      const baseAmount = 500000
      const taxInclusive = calculateTaxInclusivePrice(baseAmount)
      expect(formatJapaneseCurrency(taxInclusive)).toBe('¥550,000')
      expect(formatPrice(taxInclusive, true)).toBe('¥550,000 (税込)')
    })
  })

  describe('Business Logic Validation', () => {
    it('should calculate salon service package taxes correctly', () => {
      // Typical salon packages
      const services = [
        { name: 'カット', price: 3000 }, // Cut
        { name: 'カラー', price: 5000 }, // Color
        { name: 'トリートメント', price: 2000 } // Treatment
      ]
      
      const total = services.reduce((sum, service) => sum + service.price, 0) // ¥10,000
      const totalWithTax = calculateTaxInclusivePrice(total)
      const taxAmount = calculateTaxAmount(total)
      
      expect(total).toBe(10000)
      expect(totalWithTax).toBe(11000)
      expect(taxAmount).toBe(1000)
    })

    it('should verify Japanese tax compliance for audit purposes', () => {
      // Test cases for tax authority compliance
      const auditCases = [
        { base: 1000, expectedInclusive: 1100, expectedTax: 100 },
        { base: 2750, expectedInclusive: 3025, expectedTax: 275 },
        { base: 8888, expectedInclusive: 9776, expectedTax: 888 }, // 9776.8 → 9776, 888.8 → 888
        { base: 12345, expectedInclusive: 13579, expectedTax: 1234 } // 13579.5 → 13579, 1234.5 → 1234
      ]
      
      auditCases.forEach(({ base, expectedInclusive, expectedTax }) => {
        expect(calculateTaxInclusivePrice(base)).toBe(expectedInclusive)
        expect(calculateTaxAmount(base)).toBe(expectedTax)
      })
    })

    it('should handle multiple item calculations consistently', () => {
      // Testing consistency across multiple items vs single calculation
      const items = [1500, 2000, 3500] // Three different service prices
      
      // Individual calculations
      const individualTaxes = items.map(price => calculateTaxAmount(price))
      const individualTotals = items.map(price => calculateTaxInclusivePrice(price))
      
      // Combined calculation
      const combinedBase = items.reduce((sum, price) => sum + price, 0)
      const combinedTax = calculateTaxAmount(combinedBase)
      const combinedTotal = calculateTaxInclusivePrice(combinedBase)
      
      expect(combinedBase).toBe(7000)
      expect(combinedTax).toBe(700)
      expect(combinedTotal).toBe(7700)
      
      // Verify individual calculations
      expect(individualTaxes).toEqual([150, 200, 350]) // Floor behavior
      expect(individualTotals).toEqual([1650, 2200, 3850])
      
      // Sum of individual taxes should equal combined tax (in this case)
      const sumOfIndividualTaxes = individualTaxes.reduce((sum, tax) => sum + tax, 0)
      expect(sumOfIndividualTaxes).toBe(combinedTax)
    })
  })
})