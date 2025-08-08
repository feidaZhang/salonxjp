/**
 * Discount Calculations Test Suite - SalonX Tablet POS
 * 
 * CRITICAL REQUIREMENT: 100% accuracy for discount calculations
 * Tests percentage-based discounts and amount-based discounts
 * Ensures Japanese tax compliance in discount scenarios
 */

// Discount calculation utilities to be tested
// These functions should be implemented in the actual codebase
export function calculatePercentageDiscount(
  originalAmount: number, 
  discountPercentage: number
): {
  originalAmount: number
  discountPercentage: number
  discountAmount: number
  finalAmount: number
  isValid: boolean
  error?: string
} {
  if (discountPercentage < 0) {
    return {
      originalAmount,
      discountPercentage,
      discountAmount: 0,
      finalAmount: originalAmount,
      isValid: false,
      error: 'ディスカウント率は正の値である必要があります'
    }
  }

  if (discountPercentage > 100) {
    return {
      originalAmount,
      discountPercentage,
      discountAmount: 0,
      finalAmount: originalAmount,
      isValid: false,
      error: 'ディスカウント率は100%を超えることはできません'
    }
  }

  const discountAmount = Math.floor(originalAmount * (discountPercentage / 100))
  const finalAmount = originalAmount - discountAmount

  return {
    originalAmount,
    discountPercentage,
    discountAmount,
    finalAmount,
    isValid: true
  }
}

export function calculateAmountDiscount(
  originalAmount: number,
  discountAmount: number
): {
  originalAmount: number
  discountAmount: number
  finalAmount: number
  discountPercentage: number
  isValid: boolean
  error?: string
} {
  if (discountAmount < 0) {
    return {
      originalAmount,
      discountAmount,
      finalAmount: originalAmount,
      discountPercentage: 0,
      isValid: false,
      error: 'ディスカウント金額は正の値である必要があります'
    }
  }

  if (discountAmount > originalAmount) {
    return {
      originalAmount,
      discountAmount,
      finalAmount: originalAmount,
      discountPercentage: 0,
      isValid: false,
      error: 'ディスカウント金額は元の金額を超えることはできません'
    }
  }

  const finalAmount = originalAmount - discountAmount
  const discountPercentage = originalAmount > 0 ? (discountAmount / originalAmount) * 100 : 0

  return {
    originalAmount,
    discountAmount,
    finalAmount,
    discountPercentage: Math.round(discountPercentage * 100) / 100, // Round to 2 decimal places
    isValid: true
  }
}

export function calculateDiscountedTaxInclusive(
  baseAmount: number,
  discountPercentage: number
): {
  baseAmount: number
  discountAmount: number
  discountedAmount: number
  taxAmount: number
  finalAmountWithTax: number
} {
  const discountAmount = Math.floor(baseAmount * (discountPercentage / 100))
  const discountedAmount = baseAmount - discountAmount
  const taxAmount = Math.floor(discountedAmount * 0.1)
  const finalAmountWithTax = discountedAmount + taxAmount

  return {
    baseAmount,
    discountAmount,
    discountedAmount,
    taxAmount,
    finalAmountWithTax
  }
}

export function validateDiscountRules(
  originalAmount: number,
  discountPercentage?: number,
  discountAmount?: number,
  customerType?: 'regular' | 'vip' | 'staff' | 'student'
): {
  isValid: boolean
  appliedDiscountPercentage: number
  maxAllowedDiscount: number
  error?: string
} {
  const discountLimits = {
    regular: 30,    // 30% max
    vip: 50,       // 50% max
    staff: 70,     // 70% max for staff
    student: 20    // 20% max for students
  }

  const maxDiscount = discountLimits[customerType || 'regular']
  let appliedPercentage = 0

  if (discountPercentage !== undefined) {
    appliedPercentage = discountPercentage
  } else if (discountAmount !== undefined) {
    appliedPercentage = originalAmount > 0 ? (discountAmount / originalAmount) * 100 : 0
  }

  if (appliedPercentage > maxDiscount) {
    return {
      isValid: false,
      appliedDiscountPercentage: appliedPercentage,
      maxAllowedDiscount: maxDiscount,
      error: `${customerType || 'regular'}お客様のディスカウント上限は${maxDiscount}%です`
    }
  }

  return {
    isValid: true,
    appliedDiscountPercentage: appliedPercentage,
    maxAllowedDiscount: maxDiscount
  }
}

describe('Discount Calculations - Japanese Salon POS', () => {
  describe('calculatePercentageDiscount', () => {
    it('should calculate 0% discount correctly', () => {
      const result = calculatePercentageDiscount(1000, 0)
      expect(result.isValid).toBe(true)
      expect(result.discountAmount).toBe(0)
      expect(result.finalAmount).toBe(1000)
      expect(result.discountPercentage).toBe(0)
    })

    it('should calculate standard salon discounts', () => {
      // 10% discount
      const discount10 = calculatePercentageDiscount(2000, 10)
      expect(discount10.isValid).toBe(true)
      expect(discount10.discountAmount).toBe(200)
      expect(discount10.finalAmount).toBe(1800)

      // 20% discount
      const discount20 = calculatePercentageDiscount(5000, 20)
      expect(discount20.isValid).toBe(true)
      expect(discount20.discountAmount).toBe(1000)
      expect(discount20.finalAmount).toBe(4000)

      // 50% VIP discount
      const discount50 = calculatePercentageDiscount(10000, 50)
      expect(discount50.isValid).toBe(true)
      expect(discount50.discountAmount).toBe(5000)
      expect(discount50.finalAmount).toBe(5000)
    })

    it('should handle edge case percentages with Math.floor', () => {
      // Test Math.floor behavior for fractional discounts
      const discount33 = calculatePercentageDiscount(1000, 33.33)
      expect(discount33.discountAmount).toBe(333) // Math.floor(1000 * 0.3333) = 333
      expect(discount33.finalAmount).toBe(667)

      const discount15 = calculatePercentageDiscount(1234, 15)
      expect(discount15.discountAmount).toBe(185) // Math.floor(1234 * 0.15) = 185.1 → 185
      expect(discount15.finalAmount).toBe(1049)
    })

    it('should handle 100% discount (free service)', () => {
      const result = calculatePercentageDiscount(3000, 100)
      expect(result.isValid).toBe(true)
      expect(result.discountAmount).toBe(3000)
      expect(result.finalAmount).toBe(0)
    })

    it('should reject negative discount percentages', () => {
      const result = calculatePercentageDiscount(1000, -10)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('ディスカウント率は正の値である必要があります')
      expect(result.finalAmount).toBe(1000) // Should remain unchanged
    })

    it('should reject discount percentages over 100%', () => {
      const result = calculatePercentageDiscount(1000, 110)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('ディスカウント率は100%を超えることはできません')
      expect(result.finalAmount).toBe(1000) // Should remain unchanged
    })

    it('should handle small amounts accurately', () => {
      const result = calculatePercentageDiscount(10, 20)
      expect(result.isValid).toBe(true)
      expect(result.discountAmount).toBe(2) // Math.floor(10 * 0.2) = 2
      expect(result.finalAmount).toBe(8)
    })
  })

  describe('calculateAmountDiscount', () => {
    it('should calculate fixed amount discounts', () => {
      const result = calculateAmountDiscount(5000, 500)
      expect(result.isValid).toBe(true)
      expect(result.finalAmount).toBe(4500)
      expect(result.discountPercentage).toBe(10) // 500/5000 * 100 = 10%
    })

    it('should calculate discount percentage from amount', () => {
      const result = calculateAmountDiscount(3000, 300)
      expect(result.isValid).toBe(true)
      expect(result.discountPercentage).toBe(10) // 300/3000 * 100 = 10%

      const result2 = calculateAmountDiscount(8000, 2000)
      expect(result2.isValid).toBe(true)
      expect(result2.discountPercentage).toBe(25) // 2000/8000 * 100 = 25%
    })

    it('should handle exact discount amounts', () => {
      const result = calculateAmountDiscount(1000, 1000)
      expect(result.isValid).toBe(true)
      expect(result.finalAmount).toBe(0)
      expect(result.discountPercentage).toBe(100)
    })

    it('should reject negative discount amounts', () => {
      const result = calculateAmountDiscount(1000, -100)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('ディスカウント金額は正の値である必要があります')
      expect(result.finalAmount).toBe(1000) // Should remain unchanged
    })

    it('should reject discounts larger than original amount', () => {
      const result = calculateAmountDiscount(1000, 1500)
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('ディスカウント金額は元の金額を超えることはできません')
      expect(result.finalAmount).toBe(1000) // Should remain unchanged
    })

    it('should handle zero original amount edge case', () => {
      const result = calculateAmountDiscount(0, 0)
      expect(result.isValid).toBe(true)
      expect(result.finalAmount).toBe(0)
      expect(result.discountPercentage).toBe(0)
    })

    it('should round discount percentage to 2 decimal places', () => {
      const result = calculateAmountDiscount(333, 100)
      expect(result.isValid).toBe(true)
      expect(result.discountPercentage).toBe(30.03) // 100/333 * 100 = 30.030... → 30.03
    })
  })

  describe('calculateDiscountedTaxInclusive', () => {
    it('should apply discount then calculate tax (correct Japanese approach)', () => {
      const result = calculateDiscountedTaxInclusive(10000, 20) // 20% discount
      
      expect(result.baseAmount).toBe(10000)
      expect(result.discountAmount).toBe(2000) // 20% of 10000
      expect(result.discountedAmount).toBe(8000) // 10000 - 2000
      expect(result.taxAmount).toBe(800) // Math.floor(8000 * 0.1)
      expect(result.finalAmountWithTax).toBe(8800) // 8000 + 800
    })

    it('should handle small discount amounts with tax', () => {
      const result = calculateDiscountedTaxInclusive(1000, 5) // 5% discount
      
      expect(result.discountAmount).toBe(50) // Math.floor(1000 * 0.05)
      expect(result.discountedAmount).toBe(950)
      expect(result.taxAmount).toBe(95) // Math.floor(950 * 0.1)
      expect(result.finalAmountWithTax).toBe(1045)
    })

    it('should handle large discount percentages', () => {
      const result = calculateDiscountedTaxInclusive(20000, 75) // 75% staff discount
      
      expect(result.discountAmount).toBe(15000) // 75% of 20000
      expect(result.discountedAmount).toBe(5000)
      expect(result.taxAmount).toBe(500) // Math.floor(5000 * 0.1)
      expect(result.finalAmountWithTax).toBe(5500)
    })

    it('should handle 100% discount (free service)', () => {
      const result = calculateDiscountedTaxInclusive(5000, 100)
      
      expect(result.discountAmount).toBe(5000)
      expect(result.discountedAmount).toBe(0)
      expect(result.taxAmount).toBe(0)
      expect(result.finalAmountWithTax).toBe(0)
    })

    it('should verify Math.floor consistency for tax calculation', () => {
      const result = calculateDiscountedTaxInclusive(3333, 33)
      
      // Discount: Math.floor(3333 * 0.33) = 1099
      expect(result.discountAmount).toBe(1099)
      expect(result.discountedAmount).toBe(2234) // 3333 - 1099
      // Tax: Math.floor(2234 * 0.1) = 223
      expect(result.taxAmount).toBe(223)
      expect(result.finalAmountWithTax).toBe(2457) // 2234 + 223
    })
  })

  describe('validateDiscountRules', () => {
    it('should validate regular customer discount limits (30%)', () => {
      const valid = validateDiscountRules(1000, 20, undefined, 'regular')
      expect(valid.isValid).toBe(true)
      expect(valid.maxAllowedDiscount).toBe(30)

      const invalid = validateDiscountRules(1000, 40, undefined, 'regular')
      expect(invalid.isValid).toBe(false)
      expect(invalid.error).toBe('regularお客様のディスカウント上限は30%です')
    })

    it('should validate VIP customer discount limits (50%)', () => {
      const valid = validateDiscountRules(1000, 45, undefined, 'vip')
      expect(valid.isValid).toBe(true)
      expect(valid.maxAllowedDiscount).toBe(50)

      const invalid = validateDiscountRules(1000, 60, undefined, 'vip')
      expect(invalid.isValid).toBe(false)
      expect(invalid.error).toBe('vipお客様のディスカウント上限は50%です')
    })

    it('should validate staff discount limits (70%)', () => {
      const valid = validateDiscountRules(1000, 65, undefined, 'staff')
      expect(valid.isValid).toBe(true)
      expect(valid.maxAllowedDiscount).toBe(70)

      const invalid = validateDiscountRules(1000, 80, undefined, 'staff')
      expect(invalid.isValid).toBe(false)
      expect(invalid.error).toBe('staffお客様のディスカウント上限は70%です')
    })

    it('should validate student discount limits (20%)', () => {
      const valid = validateDiscountRules(1000, 15, undefined, 'student')
      expect(valid.isValid).toBe(true)
      expect(valid.maxAllowedDiscount).toBe(20)

      const invalid = validateDiscountRules(1000, 25, undefined, 'student')
      expect(invalid.isValid).toBe(false)
      expect(invalid.error).toBe('studentお客様のディスカウント上限は20%です')
    })

    it('should validate discount amount against customer type limits', () => {
      // Test with discount amount instead of percentage
      const valid = validateDiscountRules(1000, undefined, 200, 'regular') // 20%
      expect(valid.isValid).toBe(true)
      expect(valid.appliedDiscountPercentage).toBe(20)

      const invalid = validateDiscountRules(1000, undefined, 400, 'regular') // 40%
      expect(invalid.isValid).toBe(false)
      expect(invalid.appliedDiscountPercentage).toBe(40)
    })

    it('should default to regular customer limits when type not specified', () => {
      const result = validateDiscountRules(1000, 25)
      expect(result.isValid).toBe(true)
      expect(result.maxAllowedDiscount).toBe(30)

      const invalid = validateDiscountRules(1000, 35)
      expect(invalid.isValid).toBe(false)
      expect(invalid.error).toBe('regularお客様のディスカウント上限は30%です')
    })
  })

  describe('Real-world Salon Scenarios', () => {
    it('should handle typical salon service discounts', () => {
      // Scenario: ¥8,000 color service with 15% regular discount
      const servicePrice = 8000
      const discount = calculatePercentageDiscount(servicePrice, 15)
      const withTax = calculateDiscountedTaxInclusive(servicePrice, 15)
      
      expect(discount.isValid).toBe(true)
      expect(discount.discountAmount).toBe(1200) // Math.floor(8000 * 0.15)
      expect(discount.finalAmount).toBe(6800)
      
      expect(withTax.finalAmountWithTax).toBe(7480) // 6800 + Math.floor(6800 * 0.1)
    })

    it('should handle VIP customer package discount', () => {
      // Scenario: ¥25,000 premium package with 40% VIP discount
      const packagePrice = 25000
      const validation = validateDiscountRules(packagePrice, 40, undefined, 'vip')
      expect(validation.isValid).toBe(true)
      
      const discount = calculatePercentageDiscount(packagePrice, 40)
      expect(discount.finalAmount).toBe(15000) // 25000 - 10000
      
      const withTax = calculateDiscountedTaxInclusive(packagePrice, 40)
      expect(withTax.finalAmountWithTax).toBe(16500) // 15000 + 1500 tax
    })

    it('should handle staff family discount', () => {
      // Scenario: ¥12,000 treatment with 60% staff discount
      const treatmentPrice = 12000
      const validation = validateDiscountRules(treatmentPrice, 60, undefined, 'staff')
      expect(validation.isValid).toBe(true)
      
      const discount = calculatePercentageDiscount(treatmentPrice, 60)
      expect(discount.finalAmount).toBe(4800) // 12000 - 7200
      
      const withTax = calculateDiscountedTaxInclusive(treatmentPrice, 60)
      expect(withTax.finalAmountWithTax).toBe(5280) // 4800 + 480 tax
    })

    it('should handle student discount validation', () => {
      // Scenario: Student tries to get 25% discount (over limit)
      const servicePrice = 4000
      const validation = validateDiscountRules(servicePrice, 25, undefined, 'student')
      expect(validation.isValid).toBe(false)
      expect(validation.maxAllowedDiscount).toBe(20)
      
      // Apply correct 20% student discount
      const correctDiscount = calculatePercentageDiscount(servicePrice, 20)
      expect(correctDiscount.finalAmount).toBe(3200)
    })

    it('should handle mixed service discounts', () => {
      // Scenario: Multiple services with different discount eligibility
      const services = [
        { name: 'カット', price: 4000, discount: 10 },
        { name: 'カラー', price: 8000, discount: 15 },
        { name: 'トリートメント', price: 3000, discount: 20 }
      ]
      
      let totalOriginal = 0
      let totalDiscounted = 0
      
      services.forEach(service => {
        totalOriginal += service.price
        const discountResult = calculatePercentageDiscount(service.price, service.discount)
        totalDiscounted += discountResult.finalAmount
      })
      
      expect(totalOriginal).toBe(15000)
      expect(totalDiscounted).toBe(12600) // 3600 + 6800 + 2400
      
      // Calculate tax on final discounted amount
      const taxAmount = Math.floor(totalDiscounted * 0.1)
      const finalTotal = totalDiscounted + taxAmount
      expect(finalTotal).toBe(13860) // 12600 + 1260 tax
    })

    it('should prevent over-discounting attempts', () => {
      const attempts = [
        { price: 5000, discount: 110, customer: 'regular' }, // Over 100%
        { price: 3000, discount: 40, customer: 'regular' },  // Over 30% limit
        { price: 8000, discount: 60, customer: 'vip' },     // Over 50% limit
        { price: 2000, discount: 80, customer: 'staff' },   // Over 70% limit
      ]
      
      attempts.forEach(attempt => {
        if (attempt.discount > 100) {
          const result = calculatePercentageDiscount(attempt.price, attempt.discount)
          expect(result.isValid).toBe(false)
        } else {
          const validation = validateDiscountRules(
            attempt.price, 
            attempt.discount, 
            undefined, 
            attempt.customer as any
          )
          expect(validation.isValid).toBe(false)
        }
      })
    })
  })

  describe('Performance and Edge Cases', () => {
    it('should handle very large amounts', () => {
      const largeAmount = 1000000 // ¥1,000,000
      const discount = calculatePercentageDiscount(largeAmount, 25)
      
      expect(discount.isValid).toBe(true)
      expect(discount.discountAmount).toBe(250000)
      expect(discount.finalAmount).toBe(750000)
    })

    it('should handle very small amounts', () => {
      const smallAmount = 1 // ¥1
      const discount = calculatePercentageDiscount(smallAmount, 50)
      
      expect(discount.isValid).toBe(true)
      expect(discount.discountAmount).toBe(0) // Math.floor(1 * 0.5) = 0
      expect(discount.finalAmount).toBe(1)
    })

    it('should maintain precision with fractional percentages', () => {
      const amount = 7777
      const discount = calculatePercentageDiscount(amount, 12.34)
      
      expect(discount.discountAmount).toBe(959) // Math.floor(7777 * 0.1234) = 959.04 → 959
      expect(discount.finalAmount).toBe(6818)
    })

    it('should perform calculations quickly for batch operations', () => {
      const startTime = performance.now()
      
      for (let i = 0; i < 1000; i++) {
        const amount = Math.floor(Math.random() * 50000) + 1000
        const discountPercentage = Math.floor(Math.random() * 50)
        calculatePercentageDiscount(amount, discountPercentage)
        calculateDiscountedTaxInclusive(amount, discountPercentage)
      }
      
      const endTime = performance.now()
      expect(endTime - startTime).toBeLessThan(100) // Should complete in < 100ms
    })
  })
})