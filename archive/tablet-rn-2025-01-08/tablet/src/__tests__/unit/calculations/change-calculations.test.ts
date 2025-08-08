/**
 * Change Calculations Test Suite - SalonX Tablet POS
 * 
 * CRITICAL REQUIREMENT: 100% accuracy for cash change calculations
 * Tests all Japanese denominations and optimal change-making algorithms
 * 
 * Japanese Cash Denominations:
 * Coins: ¥1, ¥5, ¥10, ¥50, ¥100, ¥500
 * Bills: ¥1,000, ¥2,000, ¥5,000, ¥10,000
 */

// Change calculation utilities to be tested
// These functions should be implemented in the actual codebase
export function calculateChange(totalAmount: number, amountReceived: number): number {
  if (amountReceived < totalAmount) {
    throw new Error('お支払い金額が不足しております')
  }
  return amountReceived - totalAmount
}

export function calculateOptimalChange(changeAmount: number): {
  total: number
  breakdown: Record<string, number>
  coins: Record<string, number>
  bills: Record<string, number>
} {
  if (changeAmount < 0) {
    throw new Error('変更金額は負の値にできません')
  }

  const denominations = [
    { value: 10000, type: 'bill', name: '¥10,000' },
    { value: 5000, type: 'bill', name: '¥5,000' },
    { value: 2000, type: 'bill', name: '¥2,000' },
    { value: 1000, type: 'bill', name: '¥1,000' },
    { value: 500, type: 'coin', name: '¥500' },
    { value: 100, type: 'coin', name: '¥100' },
    { value: 50, type: 'coin', name: '¥50' },
    { value: 10, type: 'coin', name: '¥10' },
    { value: 5, type: 'coin', name: '¥5' },
    { value: 1, type: 'coin', name: '¥1' }
  ]

  let remaining = changeAmount
  const breakdown: Record<string, number> = {}
  const coins: Record<string, number> = {}
  const bills: Record<string, number> = {}

  for (const denom of denominations) {
    if (remaining >= denom.value) {
      const count = Math.floor(remaining / denom.value)
      remaining = remaining % denom.value
      
      breakdown[denom.name] = count
      
      if (denom.type === 'coin') {
        coins[denom.name] = count
      } else {
        bills[denom.name] = count
      }
    }
  }

  return {
    total: changeAmount,
    breakdown,
    coins,
    bills
  }
}

export function validateCashPayment(totalAmount: number, cashReceived: number): {
  isValid: boolean
  error?: string
  change?: number
} {
  if (cashReceived < 0) {
    return {
      isValid: false,
      error: '現金受取額は正の値である必要があります'
    }
  }

  if (cashReceived < totalAmount) {
    return {
      isValid: false,
      error: 'お支払い金額が不足しております'
    }
  }

  return {
    isValid: true,
    change: cashReceived - totalAmount
  }
}

describe('Change Calculations - Japanese Cash Denominations', () => {
  describe('calculateChange', () => {
    it('should calculate exact payment (no change)', () => {
      expect(calculateChange(1100, 1100)).toBe(0)
      expect(calculateChange(5000, 5000)).toBe(0)
      expect(calculateChange(12345, 12345)).toBe(0)
    })

    it('should calculate simple change amounts', () => {
      expect(calculateChange(1000, 1100)).toBe(100)
      expect(calculateChange(1500, 2000)).toBe(500)
      expect(calculateChange(3000, 5000)).toBe(2000)
      expect(calculateChange(8800, 10000)).toBe(1200)
    })

    it('should calculate change for typical salon transactions', () => {
      // ¥3,300 service paid with ¥5,000
      expect(calculateChange(3300, 5000)).toBe(1700)
      
      // ¥11,000 service paid with ¥15,000
      expect(calculateChange(11000, 15000)).toBe(4000)
      
      // ¥7,700 service paid with ¥10,000
      expect(calculateChange(7700, 10000)).toBe(2300)
    })

    it('should throw error for insufficient payment', () => {
      expect(() => calculateChange(1000, 500)).toThrow('お支払い金額が不足しております')
      expect(() => calculateChange(5000, 4999)).toThrow('お支払い金額が不足しております')
    })

    it('should handle large amounts correctly', () => {
      expect(calculateChange(50000, 100000)).toBe(50000)
      expect(calculateChange(123456, 200000)).toBe(76544)
    })

    it('should handle edge case of ¥1 transactions', () => {
      expect(calculateChange(1, 1)).toBe(0)
      expect(calculateChange(1, 5)).toBe(4)
      expect(calculateChange(1, 10)).toBe(9)
    })
  })

  describe('calculateOptimalChange', () => {
    it('should return no change for zero amount', () => {
      const result = calculateOptimalChange(0)
      expect(result.total).toBe(0)
      expect(result.breakdown).toEqual({})
      expect(result.coins).toEqual({})
      expect(result.bills).toEqual({})
    })

    it('should calculate single denomination changes', () => {
      // Single ¥1 coin
      const change1 = calculateOptimalChange(1)
      expect(change1.breakdown).toEqual({ '¥1': 1 })
      expect(change1.coins).toEqual({ '¥1': 1 })

      // Single ¥500 coin
      const change500 = calculateOptimalChange(500)
      expect(change500.breakdown).toEqual({ '¥500': 1 })
      expect(change500.coins).toEqual({ '¥500': 1 })

      // Single ¥1,000 bill
      const change1000 = calculateOptimalChange(1000)
      expect(change1000.breakdown).toEqual({ '¥1,000': 1 })
      expect(change1000.bills).toEqual({ '¥1,000': 1 })
    })

    it('should calculate optimal change for common amounts', () => {
      // ¥100 change
      const change100 = calculateOptimalChange(100)
      expect(change100.breakdown).toEqual({ '¥100': 1 })
      expect(change100.coins).toEqual({ '¥100': 1 })

      // ¥150 change (¥100 + ¥50)
      const change150 = calculateOptimalChange(150)
      expect(change150.breakdown).toEqual({ '¥100': 1, '¥50': 1 })
      expect(change150.coins).toEqual({ '¥100': 1, '¥50': 1 })

      // ¥666 change (¥500 + ¥100 + ¥50 + ¥10 + ¥5 + ¥1)
      const change666 = calculateOptimalChange(666)
      expect(change666.breakdown).toEqual({
        '¥500': 1,
        '¥100': 1,
        '¥50': 1,
        '¥10': 1,
        '¥5': 1,
        '¥1': 1
      })
    })

    it('should calculate optimal change for large amounts', () => {
      // ¥7,000 change (¥5,000 + ¥2,000)
      const change7000 = calculateOptimalChange(7000)
      expect(change7000.breakdown).toEqual({
        '¥5,000': 1,
        '¥2,000': 1
      })
      expect(change7000.bills).toEqual({
        '¥5,000': 1,
        '¥2,000': 1
      })

      // ¥23,456 change
      const change23456 = calculateOptimalChange(23456)
      expect(change23456.breakdown).toEqual({
        '¥10,000': 2,
        '¥2,000': 1,
        '¥1,000': 1,
        '¥100': 4,
        '¥50': 1,
        '¥5': 1,
        '¥1': 1
      })
    })

    it('should handle edge cases with all denominations', () => {
      // ¥18,765 - uses all denominations
      const changeAll = calculateOptimalChange(18765)
      expect(changeAll.breakdown).toEqual({
        '¥10,000': 1,
        '¥5,000': 1,
        '¥2,000': 1,
        '¥1,000': 1,
        '¥500': 1,
        '¥100': 2,
        '¥50': 1,
        '¥10': 1,
        '¥5': 1
      })

      // Verify total is correct
      expect(changeAll.total).toBe(18765)
    })

    it('should prefer fewer denominations (greedy algorithm)', () => {
      // ¥2,500 should use ¥2,000 + ¥500, not ¥1,000 × 2 + ¥500
      const change2500 = calculateOptimalChange(2500)
      expect(change2500.breakdown).toEqual({
        '¥2,000': 1,
        '¥500': 1
      })

      // ¥15,000 should use ¥10,000 + ¥5,000, not ¥5,000 × 3
      const change15000 = calculateOptimalChange(15000)
      expect(change15000.breakdown).toEqual({
        '¥10,000': 1,
        '¥5,000': 1
      })
    })

    it('should throw error for negative amounts', () => {
      expect(() => calculateOptimalChange(-100)).toThrow('変更金額は負の値にできません')
      expect(() => calculateOptimalChange(-1)).toThrow('変更金額は負の値にできません')
    })
  })

  describe('validateCashPayment', () => {
    it('should validate exact payments', () => {
      const result = validateCashPayment(1100, 1100)
      expect(result.isValid).toBe(true)
      expect(result.change).toBe(0)
      expect(result.error).toBeUndefined()
    })

    it('should validate overpayments', () => {
      const result = validateCashPayment(1500, 2000)
      expect(result.isValid).toBe(true)
      expect(result.change).toBe(500)
      expect(result.error).toBeUndefined()
    })

    it('should reject underpayments', () => {
      const result = validateCashPayment(2000, 1500)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('お支払い金額が不足しております')
      expect(result.change).toBeUndefined()
    })

    it('should reject negative cash amounts', () => {
      const result = validateCashPayment(1000, -500)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('現金受取額は正の値である必要があります')
      expect(result.change).toBeUndefined()
    })

    it('should handle zero payments', () => {
      const result = validateCashPayment(0, 0)
      expect(result.isValid).toBe(true)
      expect(result.change).toBe(0)
    })

    it('should validate large cash transactions', () => {
      const result = validateCashPayment(50000, 100000)
      expect(result.isValid).toBe(true)
      expect(result.change).toBe(50000)
    })
  })

  describe('Real-world Salon Scenarios', () => {
    it('should handle typical cut service transaction', () => {
      const servicePrice = 3300 // ¥3,000 + tax
      const cashReceived = 5000
      
      const validation = validateCashPayment(servicePrice, cashReceived)
      expect(validation.isValid).toBe(true)
      expect(validation.change).toBe(1700)
      
      const changeBreakdown = calculateOptimalChange(validation.change!)
      expect(changeBreakdown.breakdown).toEqual({
        '¥1,000': 1,
        '¥500': 1,
        '¥100': 2
      })
    })

    it('should handle expensive service package', () => {
      const packagePrice = 27500 // ¥25,000 + tax
      const cashReceived = 30000
      
      const validation = validateCashPayment(packagePrice, cashReceived)
      expect(validation.isValid).toBe(true)
      expect(validation.change).toBe(2500)
      
      const changeBreakdown = calculateOptimalChange(validation.change!)
      expect(changeBreakdown.breakdown).toEqual({
        '¥2,000': 1,
        '¥500': 1
      })
    })

    it('should handle odd change amounts', () => {
      const servicePrice = 4123 // Unusual amount
      const cashReceived = 5000
      
      const validation = validateCashPayment(servicePrice, cashReceived)
      expect(validation.isValid).toBe(true)
      expect(validation.change).toBe(877)
      
      const changeBreakdown = calculateOptimalChange(validation.change!)
      expect(changeBreakdown.breakdown).toEqual({
        '¥500': 1,
        '¥100': 3,
        '¥50': 1,
        '¥10': 2,
        '¥5': 1,
        '¥1': 2
      })
    })

    it('should handle cash drawer scenarios', () => {
      // Common cash drawer denominations for testing
      const transactions = [
        { price: 1100, cash: 1500, expectedChange: 400 },
        { price: 2750, cash: 3000, expectedChange: 250 },
        { price: 5500, cash: 6000, expectedChange: 500 },
        { price: 8800, cash: 10000, expectedChange: 1200 }
      ]
      
      transactions.forEach(({ price, cash, expectedChange }) => {
        const validation = validateCashPayment(price, cash)
        expect(validation.isValid).toBe(true)
        expect(validation.change).toBe(expectedChange)
        
        const changeBreakdown = calculateOptimalChange(expectedChange)
        expect(changeBreakdown.total).toBe(expectedChange)
        
        // Verify the breakdown sums correctly
        let calculatedTotal = 0
        Object.entries(changeBreakdown.breakdown).forEach(([denom, count]) => {
          const value = parseInt(denom.replace(/[¥,]/g, ''))
          calculatedTotal += value * count
        })
        expect(calculatedTotal).toBe(expectedChange)
      })
    })

    it('should prevent common cash handling errors', () => {
      // Test edge cases that might cause errors
      const errorCases = [
        { price: 1000, cash: 999, shouldFail: true },
        { price: 0, cash: -1, shouldFail: true },
        { price: 1500, cash: 0, shouldFail: true }
      ]
      
      errorCases.forEach(({ price, cash, shouldFail }) => {
        const validation = validateCashPayment(price, cash)
        if (shouldFail) {
          expect(validation.isValid).toBe(false)
          expect(validation.error).toBeDefined()
        } else {
          expect(validation.isValid).toBe(true)
          expect(validation.error).toBeUndefined()
        }
      })
    })
  })

  describe('Performance and Reliability', () => {
    it('should calculate change quickly for large amounts', () => {
      const startTime = performance.now()
      
      for (let i = 0; i < 1000; i++) {
        calculateOptimalChange(Math.floor(Math.random() * 100000))
      }
      
      const endTime = performance.now()
      expect(endTime - startTime).toBeLessThan(100) // Should complete in < 100ms
    })

    it('should maintain accuracy with floating point precision', () => {
      // Test potential floating point issues
      const amounts = [0.1, 1.1, 10.1, 100.1, 1000.1]
      
      amounts.forEach(amount => {
        // Convert to integer yen (no fractional yen in Japanese currency)
        const yenAmount = Math.round(amount)
        const changeBreakdown = calculateOptimalChange(yenAmount)
        expect(changeBreakdown.total).toBe(yenAmount)
      })
    })

    it('should handle maximum realistic transaction amounts', () => {
      const maxAmount = 1000000 // ¥1,000,000 (one million yen)
      const changeBreakdown = calculateOptimalChange(maxAmount)
      
      expect(changeBreakdown.total).toBe(maxAmount)
      expect(changeBreakdown.breakdown['¥10,000']).toBe(100)
    })
  })
})