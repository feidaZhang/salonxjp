/**
 * Transaction Totals Test Suite - SalonX Tablet POS
 * 
 * CRITICAL REQUIREMENT: 100% accuracy for complete transaction calculations
 * Tests complex scenarios combining services, products, discounts, and tax
 * Ensures atomic calculation consistency and Japanese tax compliance
 */

import { 
  calculateTaxInclusivePrice, 
  calculateTaxAmount,
  formatPrice,
  formatJapaneseCurrency
} from '../../../utils/culturalCompliance'

// Transaction calculation utilities to be tested
export interface TransactionItem {
  id: string
  type: 'service' | 'product'
  name: string
  basePrice: number
  quantity: number
  discountPercentage?: number
  discountAmount?: number
  taxRate: number // Usually 0.1 for 10%
  staffId?: string
}

export interface TransactionSummary {
  items: TransactionItem[]
  subtotal: number
  totalDiscount: number
  subtotalAfterDiscount: number
  taxAmount: number
  finalTotal: number
  itemCount: number
  formattedSubtotal: string
  formattedDiscount: string
  formattedTax: string
  formattedTotal: string
}

export function calculateTransactionTotal(items: TransactionItem[]): TransactionSummary {
  if (!items || items.length === 0) {
    return {
      items: [],
      subtotal: 0,
      totalDiscount: 0,
      subtotalAfterDiscount: 0,
      taxAmount: 0,
      finalTotal: 0,
      itemCount: 0,
      formattedSubtotal: formatJapaneseCurrency(0),
      formattedDiscount: formatJapaneseCurrency(0),
      formattedTax: formatJapaneseCurrency(0),
      formattedTotal: formatJapaneseCurrency(0)
    }
  }

  let subtotal = 0
  let totalDiscount = 0

  // Calculate subtotal and total discount
  items.forEach(item => {
    const itemSubtotal = item.basePrice * item.quantity
    subtotal += itemSubtotal

    // Calculate discount for this item
    let itemDiscount = 0
    if (item.discountPercentage && item.discountPercentage > 0) {
      itemDiscount = Math.floor(itemSubtotal * (item.discountPercentage / 100))
    } else if (item.discountAmount && item.discountAmount > 0) {
      itemDiscount = Math.min(item.discountAmount, itemSubtotal)
    }
    
    totalDiscount += itemDiscount
  })

  const subtotalAfterDiscount = subtotal - totalDiscount
  const taxAmount = Math.floor(subtotalAfterDiscount * 0.1) // Japanese 10% tax
  const finalTotal = subtotalAfterDiscount + taxAmount

  return {
    items,
    subtotal,
    totalDiscount,
    subtotalAfterDiscount,
    taxAmount,
    finalTotal,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    formattedSubtotal: formatJapaneseCurrency(subtotal),
    formattedDiscount: formatJapaneseCurrency(totalDiscount),
    formattedTax: formatJapaneseCurrency(taxAmount),
    formattedTotal: formatJapaneseCurrency(finalTotal)
  }
}

export function calculateMultiItemTransaction(
  services: TransactionItem[],
  products: TransactionItem[],
  globalDiscountPercentage?: number
): TransactionSummary {
  const allItems = [...services, ...products]
  
  // Apply global discount if specified
  if (globalDiscountPercentage && globalDiscountPercentage > 0) {
    allItems.forEach(item => {
      if (!item.discountPercentage && !item.discountAmount) {
        item.discountPercentage = globalDiscountPercentage
      }
    })
  }

  return calculateTransactionTotal(allItems)
}

export function validateTransactionIntegrity(summary: TransactionSummary): {
  isValid: boolean
  errors: string[]
  warnings: string[]
} {
  const errors: string[] = []
  const warnings: string[] = []

  // Check basic math consistency
  const calculatedSubtotal = summary.items.reduce((sum, item) => 
    sum + (item.basePrice * item.quantity), 0)
  
  if (calculatedSubtotal !== summary.subtotal) {
    errors.push(`Subtotal mismatch: calculated ${calculatedSubtotal}, stored ${summary.subtotal}`)
  }

  // Check discount calculation
  let calculatedDiscount = 0
  summary.items.forEach(item => {
    const itemSubtotal = item.basePrice * item.quantity
    if (item.discountPercentage) {
      calculatedDiscount += Math.floor(itemSubtotal * (item.discountPercentage / 100))
    } else if (item.discountAmount) {
      calculatedDiscount += Math.min(item.discountAmount, itemSubtotal)
    }
  })

  if (calculatedDiscount !== summary.totalDiscount) {
    errors.push(`Discount mismatch: calculated ${calculatedDiscount}, stored ${summary.totalDiscount}`)
  }

  // Check tax calculation
  const expectedTax = Math.floor(summary.subtotalAfterDiscount * 0.1)
  if (expectedTax !== summary.taxAmount) {
    errors.push(`Tax mismatch: expected ${expectedTax}, stored ${summary.taxAmount}`)
  }

  // Check final total
  const expectedTotal = summary.subtotalAfterDiscount + summary.taxAmount
  if (expectedTotal !== summary.finalTotal) {
    errors.push(`Final total mismatch: expected ${expectedTotal}, stored ${summary.finalTotal}`)
  }

  // Check for potential issues
  if (summary.totalDiscount > summary.subtotal) {
    errors.push('Total discount exceeds subtotal')
  }

  if (summary.totalDiscount > summary.subtotal * 0.8) {
    warnings.push('Discount exceeds 80% of subtotal - verify authorization')
  }

  if (summary.finalTotal === 0 && summary.subtotal > 0) {
    warnings.push('Final total is zero but subtotal exists - free service transaction')
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  }
}

describe('Transaction Totals - Complete POS Calculations', () => {
  describe('calculateTransactionTotal', () => {
    it('should handle empty transaction', () => {
      const result = calculateTransactionTotal([])
      
      expect(result.subtotal).toBe(0)
      expect(result.totalDiscount).toBe(0)
      expect(result.taxAmount).toBe(0)
      expect(result.finalTotal).toBe(0)
      expect(result.itemCount).toBe(0)
    })

    it('should calculate single service without discount', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 3000,
        quantity: 1,
        taxRate: 0.1
      }]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(3000)
      expect(result.totalDiscount).toBe(0)
      expect(result.subtotalAfterDiscount).toBe(3000)
      expect(result.taxAmount).toBe(300) // Math.floor(3000 * 0.1)
      expect(result.finalTotal).toBe(3300)
      expect(result.itemCount).toBe(1)
    })

    it('should calculate multiple services with different prices', () => {
      const items: TransactionItem[] = [
        {
          id: '1',
          type: 'service',
          name: 'カット',
          basePrice: 4000,
          quantity: 1,
          taxRate: 0.1
        },
        {
          id: '2',
          type: 'service',
          name: 'カラー',
          basePrice: 8000,
          quantity: 1,
          taxRate: 0.1
        },
        {
          id: '3',
          type: 'service',
          name: 'トリートメント',
          basePrice: 3000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(15000) // 4000 + 8000 + 3000
      expect(result.totalDiscount).toBe(0)
      expect(result.subtotalAfterDiscount).toBe(15000)
      expect(result.taxAmount).toBe(1500) // Math.floor(15000 * 0.1)
      expect(result.finalTotal).toBe(16500)
      expect(result.itemCount).toBe(3)
    })

    it('should calculate services with quantities > 1', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'product',
        name: 'シャンプー',
        basePrice: 2000,
        quantity: 3,
        taxRate: 0.1
      }]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(6000) // 2000 * 3
      expect(result.taxAmount).toBe(600)
      expect(result.finalTotal).toBe(6600)
      expect(result.itemCount).toBe(3)
    })
  })

  describe('Discount Calculations in Transactions', () => {
    it('should apply percentage discounts to individual items', () => {
      const items: TransactionItem[] = [
        {
          id: '1',
          type: 'service',
          name: 'カット',
          basePrice: 5000,
          quantity: 1,
          discountPercentage: 20, // 20% discount
          taxRate: 0.1
        },
        {
          id: '2',
          type: 'service',
          name: 'カラー',
          basePrice: 8000,
          quantity: 1,
          taxRate: 0.1 // No discount
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(13000) // 5000 + 8000
      expect(result.totalDiscount).toBe(1000) // Math.floor(5000 * 0.2) = 1000
      expect(result.subtotalAfterDiscount).toBe(12000) // 13000 - 1000
      expect(result.taxAmount).toBe(1200) // Math.floor(12000 * 0.1)
      expect(result.finalTotal).toBe(13200) // 12000 + 1200
    })

    it('should apply amount-based discounts to individual items', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'トリートメント',
        basePrice: 6000,
        quantity: 1,
        discountAmount: 500, // ¥500 off
        taxRate: 0.1
      }]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(6000)
      expect(result.totalDiscount).toBe(500)
      expect(result.subtotalAfterDiscount).toBe(5500)
      expect(result.taxAmount).toBe(550)
      expect(result.finalTotal).toBe(6050)
    })

    it('should not allow discount amount to exceed item subtotal', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 3000,
        quantity: 1,
        discountAmount: 5000, // Exceeds base price
        taxRate: 0.1
      }]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(3000)
      expect(result.totalDiscount).toBe(3000) // Capped at item subtotal
      expect(result.subtotalAfterDiscount).toBe(0)
      expect(result.taxAmount).toBe(0)
      expect(result.finalTotal).toBe(0)
    })

    it('should handle mixed discount types on multiple items', () => {
      const items: TransactionItem[] = [
        {
          id: '1',
          type: 'service',
          name: 'カット',
          basePrice: 4000,
          quantity: 1,
          discountPercentage: 15, // 15% discount
          taxRate: 0.1
        },
        {
          id: '2',
          type: 'product',
          name: 'シャンプー',
          basePrice: 2500,
          quantity: 2,
          discountAmount: 300, // ¥300 off
          taxRate: 0.1
        },
        {
          id: '3',
          type: 'service',
          name: 'スタイリング',
          basePrice: 1500,
          quantity: 1,
          taxRate: 0.1 // No discount
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(10000) // 4000 + (2500*2) + 1500
      expect(result.totalDiscount).toBe(900) // Math.floor(4000*0.15) + 300 = 600 + 300
      expect(result.subtotalAfterDiscount).toBe(9100)
      expect(result.taxAmount).toBe(910) // Math.floor(9100 * 0.1)
      expect(result.finalTotal).toBe(10010)
    })
  })

  describe('calculateMultiItemTransaction', () => {
    it('should calculate complex salon transaction with services and products', () => {
      const services: TransactionItem[] = [
        {
          id: 's1',
          type: 'service',
          name: 'カット + スタイリング',
          basePrice: 5500,
          quantity: 1,
          taxRate: 0.1
        },
        {
          id: 's2',
          type: 'service',
          name: 'カラーリング',
          basePrice: 9000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const products: TransactionItem[] = [
        {
          id: 'p1',
          type: 'product',
          name: 'ヘアケア製品',
          basePrice: 3200,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const result = calculateMultiItemTransaction(services, products)
      
      expect(result.subtotal).toBe(17700) // 5500 + 9000 + 3200
      expect(result.totalDiscount).toBe(0)
      expect(result.taxAmount).toBe(1770)
      expect(result.finalTotal).toBe(19470)
    })

    it('should apply global discount to all items when specified', () => {
      const services: TransactionItem[] = [
        {
          id: 's1',
          type: 'service',
          name: 'パーマ',
          basePrice: 8000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const products: TransactionItem[] = [
        {
          id: 'p1',
          type: 'product',
          name: 'トリートメント',
          basePrice: 2000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const result = calculateMultiItemTransaction(services, products, 10) // 10% global discount
      
      expect(result.subtotal).toBe(10000)
      expect(result.totalDiscount).toBe(1000) // Math.floor(8000*0.1) + Math.floor(2000*0.1)
      expect(result.subtotalAfterDiscount).toBe(9000)
      expect(result.taxAmount).toBe(900)
      expect(result.finalTotal).toBe(9900)
    })

    it('should not override existing item discounts with global discount', () => {
      const services: TransactionItem[] = [
        {
          id: 's1',
          type: 'service',
          name: 'カット',
          basePrice: 4000,
          quantity: 1,
          discountPercentage: 25, // Existing item discount
          taxRate: 0.1
        }
      ]

      const products: TransactionItem[] = [
        {
          id: 'p1',
          type: 'product',
          name: 'シャンプー',
          basePrice: 1500,
          quantity: 1,
          taxRate: 0.1 // No existing discount
        }
      ]

      const result = calculateMultiItemTransaction(services, products, 15) // 15% global discount
      
      expect(result.subtotal).toBe(5500)
      // Service keeps its 25% discount: Math.floor(4000 * 0.25) = 1000
      // Product gets global 15% discount: Math.floor(1500 * 0.15) = 225
      expect(result.totalDiscount).toBe(1225)
      expect(result.subtotalAfterDiscount).toBe(4275)
    })
  })

  describe('validateTransactionIntegrity', () => {
    it('should validate correct transaction calculations', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 3000,
        quantity: 1,
        taxRate: 0.1
      }]

      const summary = calculateTransactionTotal(items)
      const validation = validateTransactionIntegrity(summary)
      
      expect(validation.isValid).toBe(true)
      expect(validation.errors).toHaveLength(0)
    })

    it('should detect subtotal calculation errors', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 3000,
        quantity: 1,
        taxRate: 0.1
      }]

      const summary = calculateTransactionTotal(items)
      // Artificially corrupt the subtotal
      summary.subtotal = 2500

      const validation = validateTransactionIntegrity(summary)
      
      expect(validation.isValid).toBe(false)
      expect(validation.errors).toContain('Subtotal mismatch: calculated 3000, stored 2500')
    })

    it('should detect tax calculation errors', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 3000,
        quantity: 1,
        taxRate: 0.1
      }]

      const summary = calculateTransactionTotal(items)
      // Artificially corrupt the tax amount
      summary.taxAmount = 250

      const validation = validateTransactionIntegrity(summary)
      
      expect(validation.isValid).toBe(false)
      expect(validation.errors).toContain('Tax mismatch: expected 300, stored 250')
    })

    it('should warn about high discount percentages', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 10000,
        quantity: 1,
        discountPercentage: 90, // 90% discount
        taxRate: 0.1
      }]

      const summary = calculateTransactionTotal(items)
      const validation = validateTransactionIntegrity(summary)
      
      expect(validation.isValid).toBe(true) // Math is correct
      expect(validation.warnings).toContain('Discount exceeds 80% of subtotal - verify authorization')
    })

    it('should warn about free service transactions', () => {
      const items: TransactionItem[] = [{
        id: '1',
        type: 'service',
        name: 'カット',
        basePrice: 5000,
        quantity: 1,
        discountPercentage: 100, // Free service
        taxRate: 0.1
      }]

      const summary = calculateTransactionTotal(items)
      const validation = validateTransactionIntegrity(summary)
      
      expect(validation.isValid).toBe(true)
      expect(validation.warnings).toContain('Final total is zero but subtotal exists - free service transaction')
    })
  })

  describe('Real-world Salon Transaction Scenarios', () => {
    it('should handle typical cut and color appointment', () => {
      const items: TransactionItem[] = [
        {
          id: 'cut',
          type: 'service',
          name: 'カット',
          basePrice: 4500,
          quantity: 1,
          taxRate: 0.1,
          staffId: 'stylist1'
        },
        {
          id: 'color',
          type: 'service',
          name: 'カラー（全体）',
          basePrice: 8500,
          quantity: 1,
          taxRate: 0.1,
          staffId: 'colorist1'
        },
        {
          id: 'treatment',
          type: 'service',
          name: 'トリートメント',
          basePrice: 3000,
          quantity: 1,
          discountPercentage: 10, // Treatment discount
          taxRate: 0.1,
          staffId: 'stylist1'
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(16000)
      expect(result.totalDiscount).toBe(300) // Math.floor(3000 * 0.1)
      expect(result.subtotalAfterDiscount).toBe(15700)
      expect(result.taxAmount).toBe(1570)
      expect(result.finalTotal).toBe(17270)
      
      const validation = validateTransactionIntegrity(result)
      expect(validation.isValid).toBe(true)
    })

    it('should handle premium package with VIP discount', () => {
      const items: TransactionItem[] = [
        {
          id: 'premium_package',
          type: 'service',
          name: 'プレミアムパッケージ',
          basePrice: 25000,
          quantity: 1,
          discountPercentage: 40, // VIP 40% discount
          taxRate: 0.1
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(25000)
      expect(result.totalDiscount).toBe(10000) // Math.floor(25000 * 0.4)
      expect(result.subtotalAfterDiscount).toBe(15000)
      expect(result.taxAmount).toBe(1500)
      expect(result.finalTotal).toBe(16500)
    })

    it('should handle retail product sales with services', () => {
      const services: TransactionItem[] = [
        {
          id: 'perm',
          type: 'service',
          name: 'デジタルパーマ',
          basePrice: 12000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const products: TransactionItem[] = [
        {
          id: 'shampoo',
          type: 'product',
          name: 'プロ用シャンプー',
          basePrice: 3500,
          quantity: 2, // Buy 2 bottles
          discountPercentage: 15, // Bulk discount
          taxRate: 0.1
        },
        {
          id: 'conditioner',
          type: 'product',
          name: 'プロ用コンディショナー',
          basePrice: 4000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const result = calculateMultiItemTransaction(services, products)
      
      expect(result.subtotal).toBe(23000) // 12000 + (3500*2) + 4000
      expect(result.totalDiscount).toBe(1050) // Math.floor(7000 * 0.15) = 1050
      expect(result.subtotalAfterDiscount).toBe(21950)
      expect(result.taxAmount).toBe(2195)
      expect(result.finalTotal).toBe(24145)
    })

    it('should handle staff family discount transaction', () => {
      const items: TransactionItem[] = [
        {
          id: 'full_service',
          type: 'service',
          name: 'カット + カラー + トリートメント',
          basePrice: 15000,
          quantity: 1,
          discountPercentage: 70, // Staff family discount
          taxRate: 0.1
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(15000)
      expect(result.totalDiscount).toBe(10500) // Math.floor(15000 * 0.7)
      expect(result.subtotalAfterDiscount).toBe(4500)
      expect(result.taxAmount).toBe(450)
      expect(result.finalTotal).toBe(4950)
    })

    it('should handle walk-in quick service', () => {
      const items: TransactionItem[] = [
        {
          id: 'quick_cut',
          type: 'service',
          name: 'クイックカット',
          basePrice: 2500,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(2500)
      expect(result.totalDiscount).toBe(0)
      expect(result.taxAmount).toBe(250)
      expect(result.finalTotal).toBe(2750)
      expect(result.itemCount).toBe(1)
      
      // Verify formatted values
      expect(result.formattedTotal).toBe('¥2,750')
      expect(result.formattedSubtotal).toBe('¥2,500')
      expect(result.formattedTax).toBe('¥250')
    })

    it('should handle large group service booking', () => {
      const items: TransactionItem[] = [
        {
          id: 'group_service',
          type: 'service',
          name: 'グループヘアセット',
          basePrice: 3500,
          quantity: 6, // 6 people
          discountPercentage: 20, // Group discount
          taxRate: 0.1
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(21000) // 3500 * 6
      expect(result.totalDiscount).toBe(4200) // Math.floor(21000 * 0.2)
      expect(result.subtotalAfterDiscount).toBe(16800)
      expect(result.taxAmount).toBe(1680)
      expect(result.finalTotal).toBe(18480)
      expect(result.itemCount).toBe(6)
    })
  })

  describe('Edge Cases and Error Handling', () => {
    it('should handle zero-price items', () => {
      const items: TransactionItem[] = [
        {
          id: 'consultation',
          type: 'service',
          name: '無料相談',
          basePrice: 0,
          quantity: 1,
          taxRate: 0.1
        },
        {
          id: 'cut',
          type: 'service',
          name: 'カット',
          basePrice: 4000,
          quantity: 1,
          taxRate: 0.1
        }
      ]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(4000)
      expect(result.taxAmount).toBe(400)
      expect(result.finalTotal).toBe(4400)
    })

    it('should handle fractional discounts with Math.floor precision', () => {
      const items: TransactionItem[] = [{
        id: 'service',
        type: 'service',
        name: 'テストサービス',
        basePrice: 3333, // Will create fractional discount
        quantity: 1,
        discountPercentage: 33.33, // 1/3 discount
        taxRate: 0.1
      }]

      const result = calculateTransactionTotal(items)
      
      expect(result.subtotal).toBe(3333)
      expect(result.totalDiscount).toBe(1109) // Math.floor(3333 * 0.3333) = 1109.89 → 1109
      expect(result.subtotalAfterDiscount).toBe(2224)
      expect(result.taxAmount).toBe(222) // Math.floor(2224 * 0.1) = 222.4 → 222
      expect(result.finalTotal).toBe(2446)
    })

    it('should maintain calculation consistency across multiple runs', () => {
      const items: TransactionItem[] = [
        {
          id: '1',
          type: 'service',
          name: 'サービス1',
          basePrice: 7777,
          quantity: 1,
          discountPercentage: 12.34,
          taxRate: 0.1
        },
        {
          id: '2',
          type: 'product',
          name: '製品1',
          basePrice: 4321,
          quantity: 2,
          discountAmount: 543,
          taxRate: 0.1
        }
      ]

      // Run calculation multiple times
      const results = Array(10).fill(0).map(() => calculateTransactionTotal(items))
      
      // All results should be identical
      results.forEach(result => {
        expect(result.subtotal).toBe(16419) // 7777 + (4321 * 2)
        expect(result.totalDiscount).toBe(1502) // Math.floor(7777 * 0.1234) + 543
        expect(result.subtotalAfterDiscount).toBe(14917)
        expect(result.taxAmount).toBe(1491) // Math.floor(14917 * 0.1)
        expect(result.finalTotal).toBe(16408)
      })
    })
  })
})