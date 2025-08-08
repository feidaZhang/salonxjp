/**
 * Reports Business Logic - Unit Tests
 * ==================================
 * 
 * Comprehensive unit testing for all report business logic components
 * Testing Framework: Jest
 * Coverage Target: 90%+ for business logic functions
 * 
 * Test Categories:
 * - Data transformation functions
 * - Calculation engines
 * - Japanese formatting utilities
 * - Performance optimization functions
 * - Cache strategies
 * - Export utilities
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { transformDailySalesData, transformCustomerLifecycleData, transformInventoryData, calculateCustomerChurnRisk, calculateCohortRetention, formatJapaneseCurrency, formatJapaneseDate, generateCSVExport, validateDateRange, optimizeReportQuery, getCacheKey, shouldRefreshCache } from '@/lib/reports/businessLogic'
import { calculateTotalRevenue, calculateAverageTransactionValue, calculateGrowthRate, categorizeCustomerValue, determineChurnRiskLevel, formatInventoryStatus } from '@/lib/reports/calculationEngine'
import { JAPANESE_TERMS } from '@/lib/culturalCompliance'
import type { 
  DailySalesSummaryRow,
  CustomerLifecycleRow,
  InventoryMovementRow,
  SalesReportData,
  CustomerLifecycleData,
  InventoryReportData
} from '@salonx/shared-types'
describe('Data Transformation Functions', () => {
  describe('transformDailySalesData', () => {
    const mockRawData: DailySalesSummaryRow[] = [
      {
        salon_id: 'salon-123',
        transaction_date: '2024-01-28',
        transaction_hour: 10,
        staff_id: 'staff-1',
        staff_name: '田中美咲',
        total_revenue_with_tax: 50000,
        service_revenue: 35000,
        product_revenue: 15000,
        total_tax_amount: 5000,
        total_transactions: 5,
        service_transaction_count: 3,
        product_transaction_count: 2,
        cash_revenue: 30000,
        card_revenue: 20000,
        other_revenue: 0,
        unique_customers: 4
      },
      {
        salon_id: 'salon-123',
        transaction_date: '2024-01-28',
        transaction_hour: 14,
        staff_id: 'staff-2',
        staff_name: '佐藤花子',
        total_revenue_with_tax: 75000,
        service_revenue: 60000,
        product_revenue: 15000,
        total_tax_amount: 7500,
        total_transactions: 6,
        service_transaction_count: 4,
        product_transaction_count: 2,
        cash_revenue: 45000,
        card_revenue: 30000,
        other_revenue: 0,
        unique_customers: 5
      }
    ]

    test('should aggregate revenue correctly', () => {
      const _result = transformDailySalesData(mockRawData, {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })

      expect(result.revenue.total).toBe(125000) // 50000 + 75000
      expect(result.revenue.service).toBe(95000) // 35000 + 60000
      expect(result.revenue.product).toBe(30000) // 15000 + 15000
      expect(result.revenue.tax).toBe(12500) // 5000 + 7500
    })

    test('should calculate transaction metrics correctly', () => {
      const _result = transformDailySalesData(mockRawData, {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })

      expect(result.transactions.count).toBe(11) // 5 + 6
      expect(result.transactions.averageValue).toBeCloseTo(11363.64, _2) // 125000 / 11
      expect(result.transactions.uniqueCustomers).toBe(9) // 4 + 5
    })

    test('should format Japanese currency correctly', () => {
      const _result = transformDailySalesData(mockRawData, {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })

      expect(result.revenue.formattedTotal).toBe('¥125, _000')
      expect(result.revenue.formattedService).toBe('¥95, _000')
      expect(result.revenue.formattedProduct).toBe('¥30, _000')
    })

    test('should calculate payment method breakdown', () => {
      const _result = transformDailySalesData(mockRawData, {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })

      expect(result.paymentMethods.cash).toBe(75000) // 30000 + 45000
      expect(result.paymentMethods.card).toBe(50000) // 20000 + 30000
      expect(result.paymentMethods.cashPercentage).toBe(60) // 75000/125000 * 100
      expect(result.paymentMethods.cardPercentage).toBe(40) // 50000/125000 * 100
    })

    test('should generate staff performance breakdown', () => {
      const _result = transformDailySalesData(mockRawData, {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })

      expect(result.staffPerformance).toHaveLength(2)
      
      const _staff1 = result.staffPerformance.find(s => s.staffId === 'staff-1')
      expect(staff1).toEqual({
        staffId, _staffName:  '田中美咲', _revenue:  50000, _transactionCount:  5, _serviceCount:  3, _averagePerTransaction:  10000, _formattedRevenue:  '¥50, _000'
      })

      const _staff2 = result.staffPerformance.find(s => s.staffId === 'staff-2')
      expect(staff2).toEqual({
        staffId:  'staff-2', _staffName:  '佐藤花子', _revenue:  75000, _transactionCount:  6, _serviceCount:  4, _averagePerTransaction:  12500, _formattedRevenue:  '¥75, _000'
      })
    })

    test('should handle empty data gracefully', () => {
      const _result = transformDailySalesData([], {
        startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
      })

      expect(result.revenue.total).toBe(0)
      expect(result.transactions.count).toBe(0)
      expect(result.staffPerformance).toHaveLength(0)
    })
  })

  describe('transformCustomerLifecycleData', () => {
    const mockLifecycleData: CustomerLifecycleRow[] = [
      {
        customer_id: 'cust-1',
        customer_name: '田中花子',
        customer_name_kana: 'タナカハナコ',
        lifecycle_stage: 'new',
        churn_risk: 'low',
        customer_value: 'premium',
        last_visit_date: '2024-01-25',
        last_visit_days_ago: 3,
        total_visits: 2,
        total_revenue: 25000,
        average_visit_interval: 14,
        predicted_next_visit: '2024-02-08',
        churn_probability: 0.1,
        recommended_action: '継続フォロー'
      },
      {
        customer_id: 'cust-2',
        customer_name: '佐藤美咲',
        customer_name_kana: 'サトウミサキ',
        lifecycle_stage: 'at_risk',
        churn_risk: 'high',
        customer_value: 'vip',
        last_visit_date: '2024-01-01',
        last_visit_days_ago: 27,
        total_visits: 15,
        total_revenue: 180000,
        average_visit_interval: 30,
        predicted_next_visit: '2024-01-31',
        churn_probability: 0.85,
        recommended_action: '特別オファー送信'
      }
    ]

    test('should categorize customers by lifecycle stage', () => {
      const _result = transformCustomerLifecycleData(mockLifecycleData)

      const _newCustomers =  result.segmentation.new
      const _atRiskCustomers , () => {
      const _result = transformCustomerLifecycleData(mockLifecycleData)

      result.customers.forEach(customer = > {
        expect(customer.customerName).toMatch(/様$/)
      })
    })

    test('should calculate churn statistics', () => {
      const _result = transformCustomerLifecycleData(mockLifecycleData)

      expect(result.churnAnalysis.totalCustomers).toBe(2)
      expect(result.churnAnalysis.highRiskCount).toBe(1)
      expect(result.churnAnalysis.highRiskPercentage).toBe(50)
      expect(result.churnAnalysis.averageChurnProbability).toBe(0.475) // (0.1 + 0.85) / 2
    })

    test('should assign correct color codes', () => {
      const _result = transformCustomerLifecycleData(mockLifecycleData)

      const _newCustomer =  result.customers.find(c , () => {
    const mockInventoryData: InventoryMovementRow[] = [
      {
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
        velocity_category: 'medium',
        days_of_stock: 45,
        reorder_priority: '中',
        reorder_quantity: 25,
        total_sold_amount: 50000,
        cost_per_unit: 800,
        revenue_per_unit: 2000,
        profit_margin: 0.6
      },
      {
        product_id: 'prod-2',
        product_name: 'トリートメント B',
        category: 'ヘアケア',
        current_stock: 2,
        minimum_stock: 8,
        maximum_stock: 30,
        stock_status: '在庫少',
        movements_in: 10,
        movements_out: 8,
        net_movement: 2,
        turnover_rate: 0.8,
        velocity_category: 'high',
        days_of_stock: 5,
        reorder_priority: '高',
        reorder_quantity: 20,
        total_sold_amount: 32000,
        cost_per_unit: 1200,
        revenue_per_unit: 2500,
        profit_margin: 0.52
      }
    ]

    test('should categorize products by stock status', () => {
      const _result = transformInventoryData(mockInventoryData)

      expect(result.alerts.critical).toHaveLength(1)
      expect(result.alerts.critical[0].productName).toBe('トリートメント B')
      expect(result.alerts.critical[0].priority).toBe('緊急')
      expect(result.alerts.normal).toHaveLength(1)
      expect(result.alerts.normal[0].productName).toBe('シャンプー A')
    })

    test('should calculate inventory metrics', () => {
      const _result = transformInventoryData(mockInventoryData)

      expect(result.summary.totalProducts).toBe(2)
      expect(result.summary.lowStockCount).toBe(1)
      expect(result.summary.totalValue).toBe(14400) // (15 * 800) + (2 * 1200)
      expect(result.summary.averageTurnover).toBe(0.565) // (0.33 + 0.8) / 2
    })

    test('should generate reorder recommendations', () => {
      const _result = transformInventoryData(mockInventoryData)

      const _highPriorityReorders =  result.reorderRecommendations.filter(r , () => {
      const _result = transformInventoryData(mockInventoryData)

      result.products.forEach(product = > {
        expect(['正常', '在庫少', '在庫切れ', '在庫過多']).toContain(product.stockStatus)
      })
    })
  })
})

describe('Calculation Engine Functions', () => {
  describe('calculateTotalRevenue', () => {
    test('should calculate total revenue with tax', () => {
      const _transactions = [
        { amount: 10000, tax: 1000 },
        { amount: 15000, tax: 1500 },
        { amount: 8000, tax: 800 }
      ]

      const _result = calculateTotalRevenue(transactions)
      expect(result.subtotal).toBe(33000)
      expect(result.tax).toBe(3300)
      expect(result.total).toBe(36300)
    })

    test('should handle empty transactions', () => {
      const _result = calculateTotalRevenue([])
      expect(result.total).toBe(0)
      expect(result.subtotal).toBe(0)
      expect(result.tax).toBe(0)
    })
  })

  describe('calculateAverageTransactionValue', () => {
    test('should calculate average correctly', () => {
      const _transactions = [10000, 15000, 20000, 5000]
      const _result = calculateAverageTransactionValue(transactions)
      expect(result).toBe(12500)
    })

    test('should handle zero transactions', () => {
      const _result = calculateAverageTransactionValue([])
      expect(result).toBe(0)
    })
  })

  describe('calculateGrowthRate', () => {
    test('should calculate positive growth rate', () => {
      const _current = 120000
      const _previous = 100000
      const _result = calculateGrowthRate(current, _previous)
      
      expect(result.rate).toBe(20) // 20% growth
      expect(result.direction).toBe('up')
      expect(result.formattedRate).toBe('+20.0%')
    })

    test('should calculate negative growth rate', () => {
      const _current = 80000
      const _previous = 100000
      const _result = calculateGrowthRate(current, _previous)
      
      expect(result.rate).toBe(-20) // -20% decline
      expect(result.direction).toBe('down')
      expect(result.formattedRate).toBe('-20.0%')
    })

    test('should handle zero previous value', () => {
      const _current = 50000
      const _previous = 0
      const _result = calculateGrowthRate(current, _previous)
      
      expect(result.rate).toBeNull()
      expect(result.direction).toBe('new')
      expect(result.formattedRate).toBe('新規')
    })
  })

  describe('categorizeCustomerValue', () => {
    test('should categorize VIP customers', () => {
      const _customer = {
        totalRevenue: 500000,
        visitCount: 20,
        averageSpend: 25000
      }
      
      const _result = categorizeCustomerValue(customer)
      expect(result).toBe('vip')
    })

    test('should categorize premium customers', () => {
      const _customer = {
        totalRevenue: 200000,
        visitCount: 15,
        averageSpend: 13333
      }
      
      const _result = categorizeCustomerValue(customer)
      expect(result).toBe('premium')
    })

    test('should categorize regular customers', () => {
      const _customer = {
        totalRevenue: 80000,
        visitCount: 10,
        averageSpend: 8000
      }
      
      const _result = categorizeCustomerValue(customer)
      expect(result).toBe('regular')
    })

    test('should categorize occasional customers', () => {
      const _customer = {
        totalRevenue: 25000,
        visitCount: 3,
        averageSpend: 8333
      }
      
      const _result = categorizeCustomerValue(customer)
      expect(result).toBe('occasional')
    })
  })

  describe('determineChurnRiskLevel', () => {
    test('should determine high risk', () => {
      const _factors = {
        daysSinceLastVisit: 90,
        visitFrequencyDecline: 0.6,
        cancelationRate: 0.4,
        averageSpendDecline: 0.3
      }
      
      const _result = determineChurnRiskLevel(factors)
      expect(result.level).toBe('high')
      expect(result.probability).toBeGreaterThan(0.7)
      expect(result.japaneseLabel).toBe('高リスク')
    })

    test('should determine medium risk', () => {
      const _factors = {
        daysSinceLastVisit: 45,
        visitFrequencyDecline: 0.3,
        cancelationRate: 0.2,
        averageSpendDecline: 0.1
      }
      
      const _result = determineChurnRiskLevel(factors)
      expect(result.level).toBe('medium')
      expect(result.probability).toBeLessThan(0.7)
      expect(result.probability).toBeGreaterThan(0.3)
      expect(result.japaneseLabel).toBe('中リスク')
    })

    test('should determine low risk', () => {
      const _factors = {
        daysSinceLastVisit: 14,
        visitFrequencyDecline: 0.1,
        cancelationRate: 0.05,
        averageSpendDecline: 0
      }
      
      const _result = determineChurnRiskLevel(factors)
      expect(result.level).toBe('low')
      expect(result.probability).toBeLessThan(0.3)
      expect(result.japaneseLabel).toBe('低リスク')
    })
  })

  describe('formatInventoryStatus', () => {
    test('should format normal stock status', () => {
      const _result = formatInventoryStatus(_15, _5, _50)
      expect(result.status).toBe('正常')
      expect(result.colorClass).toBe('text-green-600')
      expect(result.priority).toBe('正常')
    })

    test('should format low stock status', () => {
      const _result = formatInventoryStatus(_3, _5, _50)
      expect(result.status).toBe('在庫少')
      expect(result.colorClass).toBe('text-yellow-600')
      expect(result.priority).toBe('注意')
    })

    test('should format out of stock status', () => {
      const _result = formatInventoryStatus(_0, _5, _50)
      expect(result.status).toBe('在庫切れ')
      expect(result.colorClass).toBe('text-red-600')
      expect(result.priority).toBe('緊急')
    })

    test('should format overstock status', () => {
      const _result = formatInventoryStatus(_60, _5, _50)
      expect(result.status).toBe('在庫過多')
      expect(result.colorClass).toBe('text-blue-600')
      expect(result.priority).toBe('確認')
    })
  })
})

describe('Japanese Formatting Utilities', () => {
  describe('formatJapaneseCurrency', () => {
    test('should format currency with yen symbol', () => {
      expect(formatJapaneseCurrency(1234567)).toBe('¥1, _234, _567')
      expect(formatJapaneseCurrency(1000)).toBe('¥1, _000')
      expect(formatJapaneseCurrency(0)).toBe('¥0')
    })

    test('should handle negative amounts', () => {
      expect(formatJapaneseCurrency(-5000)).toBe('-¥5, _000')
    })

    test('should round decimal amounts', () => {
      expect(formatJapaneseCurrency(1234.56)).toBe('¥1, _235')
      expect(formatJapaneseCurrency(1234.44)).toBe('¥1, _234')
    })
  })

  describe('formatJapaneseDate', () => {
    test('should format date in Japanese style', () => {
      const _date = new Date('2024-01-28')
      const _result =  formatJapaneseDate(date)
      expect(result.long).toBe('2024年1月28日')
      expect(result.short).toBe('1/28')
      expect(result.withWeekday).toMatch(/2024年1月28日\([月火水木金土日]\)/)
    })

    test('should handle fiscal year formatting', () => {
      const _date = new Date('2024-04-01') // Start of Japanese fiscal year
      const _result =  formatJapaneseDate(date, { fiscalYear:  true })
      expect(result.fiscalYear).toBe('令和6年度')
    })

    test('should format time periods', () => {
      const _startDate = new Date('2024-01-01')
      const _endDate =  new Date('2024-01-31')
      const _result , { endDate })
      expect(result.period).toBe('2024年1月1日～2024年1月31日')
    })
  })
})

describe('Export Utilities', () => {
  describe('generateCSVExport', () => {
    const _mockData = [
      { 
        customerName: '田中花子 様',
        revenue: 50000,
        visitCount: 5,
        lastVisit: '2024-01-25'
      },
      {
        customerName: '佐藤美咲 様', 
        revenue: 75000,
        visitCount: 8,
        lastVisit: '2024-01-27'
      }
    ]

    test('should generate CSV with Japanese headers', () => {
      const _headers = {
        customerName: 'お客様名',
        revenue: '売上金額',
        visitCount: '来店回数',
        lastVisit: '最終来店日'
      }

      const _result = generateCSVExport(mockData, _headers)
      
      expect(result).toContain('お客様名, _売上金額, _来店回数, _最終来店日')
      expect(result).toContain('田中花子 様, _50000, _5, _2024-01-25')
      expect(result).toContain('佐藤美咲 様, _75000, _8, _2024-01-27')
    })

    test('should handle special characters correctly', () => {
      const _dataWithSpecialChars = [
        { name: 'テスト"カンマ,データ"', value: '特殊\n文字' }
      ]
      
      const _headers = { name: '名前', value: '値' }
      const _result = generateCSVExport(dataWithSpecialChars, _headers)
      
      expect(result).toContain('"テスト""カンマ, _データ"""')
      expect(result).toContain('"特殊\n文字"')
    })

    test('should handle empty data', () => {
      const _result = generateCSVExport([], { name:  '名前' })
      expect(result).toBe('名前\n')
    })
  })
})

describe('Validation Functions', () => {
  describe('validateDateRange', () => {
    test('should validate correct date range', () => {
      const _result = validateDateRange('2024-01-01', '2024-01-31')
      expect(result.isValid).toBe(true)
      expect(result.error).toBeNull()
    })

    test('should reject invalid date format', () => {
      const _result = validateDateRange('invalid-date', '2024-01-31')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('日付の形式が正しくありません (YYYY-MM-DD)')
    })

    test('should reject start date after end date', () => {
      const _result = validateDateRange('2024-01-31', '2024-01-01')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('開始日は終了日より前である必要があります')
    })

    test('should reject range exceeding 90 days', () => {
      const _result = validateDateRange('2024-01-01', '2024-06-01')
      expect(result.isValid).toBe(false)
      expect(result.error).toBe('日付範囲は90日以内で選択してください')
    })
  })
})

describe('Performance Optimization Functions', () => {
  describe('optimizeReportQuery', () => {
    test('should optimize simple queries', () => {
      const _originalQuery = {
        from: 'transactions',
        select: '*',
        filters: [
          { field: 'date', operator: 'gte', value: '2024-01-01' },
          { field: 'date', operator: 'lte', value: '2024-01-31' }
        ]
      }

      const _optimizedQuery = optimizeReportQuery(originalQuery)
      
      expect(optimizedQuery.useIndex).toBe(true)
      expect(optimizedQuery.selectFields).not.toContain('*')
      expect(optimizedQuery.indexHint).toBe('idx_transactions_date_salon')
    })

    test('should suggest materialized view for complex queries', () => {
      const _complexQuery = {
        from: 'transactions',
        joins: ['clients', 'staff', 'services'],
        aggregates: ['SUM', 'COUNT', 'AVG'],
        groupBy: ['date', 'staff_id']
      }

      const _optimizedQuery = optimizeReportQuery(complexQuery)
      
      expect(optimizedQuery.useMaterializedView).toBe(true)
      expect(optimizedQuery.suggestedView).toBe('mv_daily_sales_summary')
    })
  })

  describe('Cache Strategy Functions', () => {
    test('getCacheKey should generate consistent keys', () => {
      const _params = {
        reportType: 'sales',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        salonId: 'salon-123'
      }

      const _key1 = getCacheKey(params)
      const _key2 =  getCacheKey(params)
      
      expect(key1).toBe(key2)
      expect(key1).toContain('sales')
      expect(key1).toContain('salon-123')
    })

    test('shouldRefreshCache should respect TTL', () => {
      const _cacheEntry = {
        timestamp: Date.now() - (5 * 60 * 1000), _// 5 minutes ago
        ttl:  10 * 60 * 1000 // 10 minutes TTL
      }

      expect(shouldRefreshCache(cacheEntry)).toBe(false)

      const _expiredEntry = {
        timestamp, _// 15 minutes ago
        ttl:  10 * 60 * 1000 // 10 minutes TTL
      }

      expect(shouldRefreshCache(expiredEntry)).toBe(true)
    })
  })
})

describe('Customer Lifecycle Calculations', () => {
  describe('calculateCustomerChurnRisk', () => {
    test('should calculate churn risk based on visit patterns', () => {
      const _customer = {
        customerId: 'cust-1',
        lastVisitDate: new Date('2024-01-01'), _averageVisitInterval:  30, _visitHistory:  [
          { date, _amount:  8000 }, { date:  '2023-12-01', _amount:  10000 }, { date:  '2023-11-01', _amount:  12000 }
        ]
      }

      const _result = calculateCustomerChurnRisk(customer)
      
      expect(result.riskLevel).toBe('high')
      expect(result.probability).toBeGreaterThan(0.7)
      expect(result.factors).toContain('長期未来店')
      expect(result.recommendedAction).toContain('特別オファー')
    })

    test('should identify declining spend patterns', () => {
      const _customer = {
        customerId: 'cust-2',
        lastVisitDate: new Date(_Date.now() - (7 * 24 * 60 * 60 * 1000)), _// 7 days ago
        averageVisitInterval:  21, _visitHistory:  [
          { date, _amount:  6000 }, { date:  '2024-01-04', _amount:  8000 }, { date:  '2023-12-14', _amount:  10000 }
        ]
      }

      const _result = calculateCustomerChurnRisk(customer)
      
      expect(result.factors).toContain('支出減少傾向')
      expect(result.recommendedAction).toContain('サービス満足度確認')
    })
  })

  describe('calculateCohortRetention', () => {
    test('should calculate monthly cohort retention', () => {
      const _cohortData = [
        { customerId: 'c1', registrationMonth: '2024-01', visitMonth: '2024-01' },
        { customerId: 'c2', registrationMonth: '2024-01', visitMonth: '2024-01' },
        { customerId: 'c3', registrationMonth: '2024-01', visitMonth: '2024-01' },
        { customerId: 'c1', registrationMonth: '2024-01', visitMonth: '2024-02' },
        { customerId: 'c2', registrationMonth: '2024-01', visitMonth: '2024-02' },
        { customerId: 'c1', registrationMonth: '2024-01', visitMonth: '2024-03' }
      ]

      const _result = calculateCohortRetention(cohortData, '2024-01')
      expect(result.initialSize).toBe(3)
      expect(result.retentionRates.month1).toBeCloseTo(66.67, _2) // 2/3 * 100
      expect(result.retentionRates.month2).toBeCloseTo(33.33, _2) // 1/3 * 100
      expect(result.averageRetention).toBeCloseTo(50, _1)
    })

    test('should handle cohorts with no retention', () => {
      const _cohortData = [
        { customerId: 'c1', registrationMonth: '2024-01', visitMonth: '2024-01' },
        { customerId: 'c2', registrationMonth: '2024-01', visitMonth: '2024-01' }
      ]

      const _result = calculateCohortRetention(cohortData, '2024-01')
      expect(result.initialSize).toBe(2)
      expect(result.retentionRates.month1).toBe(0)
      expect(result.retentionRates.month2).toBe(0)
    })
  })
})

describe('Edge Cases and Error Handling', () => {
  test('should handle null and: undefined values gracefully', () => {
    expect(formatJapaneseCurrency(null as unknown)).toBe('¥0')
    expect(formatJapaneseCurrency(undefined as unknown)).toBe('¥0')
    expect(calculateTotalRevenue(null as unknown).total).toBe(0)
    expect(calculateAverageTransactionValue(undefined as unknown)).toBe(0)
  })

  test('should handle very large numbers', () => {
    const _largeAmount = 999999999
    expect(formatJapaneseCurrency(largeAmount)).toBe('¥999, _999, _999')
    const _transactions =  Array(1000).fill(largeAmount)
    const _average , () => {
    // Leap year
    const _leapYearDate = new Date('2024-02-29')
    const _formatted =  formatJapaneseDate(leapYearDate)
    expect(formatted.long).toBe('2024年2月29日')
    // Year boundary
    const _yearBoundary , () => {
    const _startTime = performance.now()
    
    // Generate large dataset
    const _largeDataset = Array.from({ length:  10000 }, _(_, _i) => ({
      id: i,
      amount: Math.random() * 100000,
      date: new Date(2024, 0, Math.floor(Math.random() * 31) + 1)
    }))

    const _total = calculateTotalRevenue(largeDataset.map(d => ({ amount: d.amount, tax: d.amount * 0.1 })))
    
    const _endTime = performance.now()
    const _executionTime = endTime - startTime

    expect(total.total).toBeGreaterThan(0)
    expect(executionTime).toBeLessThan(100) // Should complete within 100ms
  })
})