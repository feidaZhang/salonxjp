/**
 * Reports Business Logic Integration Tests
 * =======================================
 * 
 * Focused integration testing for report business logic functions
 * Testing Framework: Jest
 * Coverage: Data transformation, Japanese compliance, business calculations
 * 
 * Business Logic Tested:
 * - transformDailySalesData
 * - transformCustomerLifecycleData
 * - transformInventoryData
 * - Japanese formatting compliance
 * - Data validation and error handling
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { transformDailySalesData, transformCustomerLifecycleData, transformInventoryData } from '@/lib/reports/businessLogic'
import { JAPANESE_TERMS } from '@/lib/culturalCompliance'
import type {
  DailySalesSummaryRow,
  CustomerLifecycleRow,
  InventoryMovementRow,
  SalesReportData,
  CustomerLifecycleData,
  InventoryReportData
} from '@salonx/shared-types'
// Test data fixtures
const mockSalesData: DailySalesSummaryRow[] = [
  {
    salon_id: 'salon-123',
    transaction_date: '2024-01-28',
    transaction_hour: 10,
    staff_id: 'staff-1',
    staff_name: '田中美咲',
    total_revenue_with_tax: 50000,
    total_revenue_before_tax: 45000,
    total_tax_amount: 5000,
    service_revenue: 35000,
    service_transaction_count: 3,
    product_revenue: 15000,
    product_transaction_count: 2,
    total_transactions: 5,
    cash_revenue: 30000,
    card_revenue: 20000,
    other_revenue: 0,
    average_transaction_value: 10000,
    fiscal_year: 2024,
    formatted_date_japanese: '2024年1月28日',
    last_refreshed_jst: '2024-01-28T15:00:00+09:00',
    unique_customers: 4
  }
]

const mockCustomerLifecycleData: CustomerLifecycleRow[] = [
  {
    customer_id: 'cust-1',
    salon_id: 'salon-123',
    customer_name: '田中花子',
    customer_name_kana: 'タナカハナコ',
    lifecycle_stage: 'regular',
    churn_risk: 'low',
    customer_value: 'premium',
    last_visit_date: '2024-01-25',
    last_visit_days_ago: 3,
    total_visits: 15,
    total_revenue: 180000,
    average_visit_interval: 21,
    predicted_next_visit: '2024-02-15',
    churn_probability: 0.15
  }
]

const mockInventoryData: InventoryMovementRow[] = [
  {
    salon_id: 'salon-123',
    product_id: 'prod-1',
    product_name: 'シャンプー A',
    category: 'ヘアケア',
    current_stock: 15,
    minimum_stock: 5,
    maximum_stock: 50,
    stock_status: '正常',
    movements_in: 20,
    movements_out: 5,
    net_movement: 15,
    turnover_rate: 0.33,
    velocity_category: 'medium_moving',
    days_of_stock: 45,
    reorder_priority: '中',
    reorder_quantity: 25,
    total_sold_amount: 50000,
    cost_per_unit: 500,
    revenue_per_unit: 800,
    profit_margin: 0.375
  }
]

describe('Daily Sales Report Business Logic', () => {
  test('should transform daily sales data correctly', () => {
    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    // Verify response structure
    expect(result).toBeDefined()
    expect(result.revenue.total).toBe(50000)
    expect(result.revenue.service).toBe(35000)
    expect(result.revenue.product).toBe(15000)
    expect(result.revenue.tax).toBe(5000)
    
    // Verify Japanese currency formatting
    expect(result.revenue.formattedTotal).toMatch(/¥[\d, _]+/)
    expect(result.revenue.formattedService).toMatch(/¥[\d, _]+/)
    expect(result.revenue.formattedProduct).toMatch(/¥[\d, _]+/)
    
    // Verify staff performance data
    expect(result.staffPerformance).toHaveLength(1)
    expect(result.staffPerformance[0].staffName).toBe('田中美咲')
    expect(result.staffPerformance[0].revenue).toBe(50000)
    expect(result.staffPerformance[0].formattedRevenue).toMatch(/¥[\d, _]+/)
  })

  test('should handle empty data gracefully', () => {
    const _result = transformDailySalesData([], {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    // Verify empty state handling
    expect(result.revenue.total).toBe(0)
    expect(result.revenue.service).toBe(0)
    expect(result.revenue.product).toBe(0)
    expect(result.transactions.count).toBe(0)
    expect(result.staffPerformance).toHaveLength(0)
    expect(result.revenue.formattedTotal).toMatch(/¥0/)
  })

  test('should calculate payment method percentages correctly', () => {
    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    expect(result.paymentMethods.cash).toBe(30000)
    expect(result.paymentMethods.card).toBe(20000)
    expect(result.paymentMethods.other).toBe(0)
    expect(result.paymentMethods.cashPercentage).toBe(60) // 30000/50000 * 100
    expect(result.paymentMethods.cardPercentage).toBe(40) // 20000/50000 * 100
  })
})

describe('Customer Lifecycle Report Business Logic', () => {
  test('should transform customer lifecycle data correctly', () => {
    const _result = transformCustomerLifecycleData(mockCustomerLifecycleData)

    // Verify response structure
    expect(result).toBeDefined()
    expect(result.guests).toHaveLength(1)
    expect(result.guests[0].guestName).toBe('田中花子 様')
    expect(result.guests[0].lifecycleStage).toBe('regular')
    expect(result.guests[0].churnRisk).toBe('low')
    expect(result.guests[0].guestValue).toBe('premium')
    // Verify segmentation
    expect(result.segmentation.regular).toHaveLength(1)
    expect(result.segmentation.new).toHaveLength(0)
    expect(result.segmentation.atRisk).toHaveLength(0)
    expect(result.segmentation.churned).toHaveLength(0)
  })

  test('should apply proper Japanese customer naming', () => {
    const _result = transformCustomerLifecycleData(mockCustomerLifecycleData)
    
    // Verify all guest names end with 様
    result.guests.forEach(guest = > {
      expect(guest.guestName).toMatch(/様$/)
      expect(guest.guestName).toBe('田中花子 様')
    })
  })

  test('should calculate churn analysis correctly', () => {
    const multiGuestData: CustomerLifecycleRow[] = [
      { ...mockCustomerLifecycleData[0], churn_risk: 'high' },
      { ...mockCustomerLifecycleData[0], customer_id: 'cust-2', churn_risk: 'low' },
      { ...mockCustomerLifecycleData[0], customer_id: 'cust-3', churn_risk: 'medium' }
    ]

    const _result = transformCustomerLifecycleData(multiGuestData)
    
    expect(result.churnAnalysis.totalGuests).toBe(3)
    expect(result.churnAnalysis.highRiskCount).toBe(1)
    expect(result.churnAnalysis.highRiskPercentage).toBeCloseTo(33.33, _1)
  })

  test('should handle empty customer data', () => {
    const _result = transformCustomerLifecycleData([])
    
    expect(result.guests).toHaveLength(0)
    expect(result.churnAnalysis.totalGuests).toBe(0)
    expect(result.churnAnalysis.averageChurnProbability).toBe(0)
  })
})

describe('Inventory Report Business Logic', () => {
  test('should transform inventory data correctly', () => {
    const _result = transformInventoryData(mockInventoryData)

    // Verify response structure
    expect(result).toBeDefined()
    expect(result.products).toHaveLength(1)
    expect(result.products[0].productName).toBe('シャンプー A')
    expect(result.products[0].category).toBe('ヘアケア')
    expect(result.products[0].currentStock).toBe(15)
    expect(result.products[0].stockStatus).toBe('正常')
  })

  test('should categorize alerts correctly', () => {
    const mixedInventoryData: InventoryMovementRow[] = [
      { ...mockInventoryData[0], stock_status: '正常' },
      { ...mockInventoryData[0], product_id: 'prod-2', stock_status: '在庫少', product_name: '商品B' },
      { ...mockInventoryData[0], product_id: 'prod-3', stock_status: '在庫切れ', product_name: '商品C' }
    ]

    const _result = transformInventoryData(mixedInventoryData)
    
    expect(result.alerts.normal).toHaveLength(1)
    expect(result.alerts.critical).toHaveLength(2) // Both 在庫少 and 在庫切れ are critical
    expect(result.alerts.warning).toHaveLength(0)
  })

  test('should calculate summary metrics correctly', () => {
    const _result = transformInventoryData(mockInventoryData)
    
    expect(result.summary.totalProducts).toBe(1)
    expect(result.summary.lowStockCount).toBe(0) // Stock status is 正常
    expect(result.summary.totalValue).toBe(7500) // 15 * 500
    expect(result.summary.averageTurnover).toBe(0.33)
  })

  test('should generate reorder recommendations', () => {
    const lowStockData: InventoryMovementRow[] = [
      { ...mockInventoryData[0], reorder_priority: '高', product_name: '商品A' },
      { ...mockInventoryData[0], product_id: 'prod-2', reorder_priority: '中', product_name: '商品B' },
      { ...mockInventoryData[0], product_id: 'prod-3', reorder_priority: '低', product_name: '商品C' }
    ]

    const _result = transformInventoryData(lowStockData)
    
    expect(result.reorderRecommendations).toHaveLength(2) // Only 高 and 中 priorities
    expect(result.reorderRecommendations[0].priority).toBe('高')
    expect(result.reorderRecommendations[1].priority).toBe('中')
  })
})

describe('Japanese Cultural Compliance in Business Logic', () => {
  test('should use proper Japanese customer terminology', () => {
    const _result = transformCustomerLifecycleData(mockCustomerLifecycleData)
    
    // Verify お客様 usage
    result.guests.forEach(guest = > {
      expect(guest.guestName).toContain('様')
    })
    
    // Verify no forbidden terms
    const _serialized , () => {
    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    // Verify yen symbol and comma formatting
    expect(result.revenue.formattedTotal).toMatch(/^¥[\d, _]+$/)
    expect(result.revenue.formattedService).toMatch(/^¥[\d, _]+$/)
    expect(result.revenue.formattedProduct).toMatch(/^¥[\d, _]+$/)
    
    // Verify specific formatting
    expect(result.revenue.formattedTotal).toBe('¥50, _000')
    expect(result.revenue.formattedService).toBe('¥35, _000')
    expect(result.revenue.formattedProduct).toBe('¥15, _000')
  })

  test('should maintain salon isolation in data', () => {
    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    // Verify salon ID is preserved
    expect(result.salonId).toBe('salon-123')
    // All staff performance should be from the same salon
    result.staffPerformance.forEach(staff => {
      expect(result.salonId).toBe('salon-123')
    })
  })
})

describe('Error Handling and Edge Cases', () => {
  test('should handle null/undefined values gracefully', () => {
    const invalidData: Partial<DailySalesSummaryRow>[] = [
      {
        salon_id: 'salon-123',
        transaction_date: '2024-01-28',
        staff_name: null,
        total_revenue_with_tax: undefined,
        service_revenue: 0,
        product_revenue: null
      }
    ]

    expect__(() => {
      transformDailySalesData(invalidData as DailySalesSummaryRow[], {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })
    }).not.toThrow()
  })

  test('should handle malformed data gracefully', () => {
    const malformedData: Partial<DailySalesSummaryRow>[] = [
      {
        // Missing required fields
        salon_id: 'salon-123'
      }
    ]

    expect(() => {
      transformDailySalesData(malformedData, {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })
    }).not.toThrow()
  })

  test('should handle very large numbers correctly', () => {
    const largeNumberData: DailySalesSummaryRow[] = [
      {
        ...mockSalesData[0],
        total_revenue_with_tax: 99999999,
        service_revenue: 50000000,
        product_revenue: 49999999
      }
    ]

    const _result = transformDailySalesData(largeNumberData, {
      startDate: '2024-01-28',
      endDate: '2024-01-28',
      groupBy: 'date'
    })

    expect(result.revenue.total).toBe(99999999)
    expect(result.revenue.formattedTotal).toMatch(/¥99,999,999/)
  })
})