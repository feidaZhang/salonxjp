/**
 * Reports System - BSM Test Scenarios
 * ==================================
 * 
 * Comprehensive behavioral specification matrix testing for Phase 5 Reports & Analytics
 * Covers REPORT-001 to REPORT-004 plus custom Customer Lifecycle scenarios
 * 
 * BSM Scenario Coverage:
 * - REPORT-001: Daily sales report validation
 * - REPORT-002: Date range filtering accuracy  
 * - REPORT-003: Staff performance metrics
 * - REPORT-004: Inventory accuracy
 * - LIFECYCLE-001 to LIFECYCLE-006: Customer lifecycle analysis
 * - EXPORT-001 to EXPORT-003: Export functionality
 * 
 * Testing Framework: Jest + React Testing Library
 * Performance Targets: API <150ms, UI <1.2s, Database <25ms
 */

import '@testing-library/jest-dom';
import { render, screen, waitFor, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createSupabaseClientMock } from '../test-utils'
import DailySalesReport from '@/app/reports/daily-sales/page'
import CustomerLifecyclePage from '@/app/reports/customer-lifecycle/page'
import InventoryReportPage from '@/app/reports/inventory/page'
import { JAPANESE_TERMS_TERMS, validateJapaneseCompliance } from '@/lib/culturalCompliance'
// Mock modules
jest.mock('@/lib/supabase/client')
jest.mock('next/navigation', () => ({
  useRouter:  () => ({ push:  jest.fn(), _back:  jest.fn() }), _useSearchParams:  () => ({
    get:  jest.fn((key) => {
      const _params = {
        startDate: '2024-01-28',
        endDate: '2024-01-28'
      }
      return params[key] || null
    })
  })
}))

// Test utilities
const _createQueryClient = () => new QueryClient({
  defaultOptions:  {
    queries, mutations:  { retry) => {
  const _queryClient = createQueryClient()
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}

describe('BSM-REPORT-001:  Daily Sales Report Validation', () => {
  let mockSupabase: { from: jest.MockedFunction<(table:  string) => unknown>; auth: { getUser: jest.MockedFunction<() => unknown> } }
  
  beforeEach_____(() => {
    _mockSupabase = createSupabaseClientMock()
    jest.clearAllMocks()
  })

  test('[REPORT-001] As owner, _I review daily performance - Happy Path', async () => {
    // Given: Valid owner user with transactions data
    const _mockSalesData = {
      salonId: 'salon-123',
      reportDate: '2024-01-28',
      dateRange: { startDate: '2024-01-28', endDate: '2024-01-28' },
      revenue: {
        total: 120000,
        service: 80000,
        product: 40000,
        tax: 12000,
        formattedTotal: '¥120,000',
        formattedService: '¥80,000',
        formattedProduct: '¥40,000'
      },
      transactions: {
        count: 15,
        averageValue: 8000,
        uniqueCustomers: 12,
        formattedAverageValue: '¥8,000'
      },
      paymentMethods: {
        cash: 72000,
        card: 48000,
        other: 0,
        cashPercentage: 60,
        cardPercentage: 40
      },
      staffPerformance: [
        {
          staffId: 'staff-1',
          staffName: '田中美咲',
          revenue: 60000,
          transactionCount: 8,
          serviceCount: 8,
          formattedRevenue: '¥60,000'
        }
      ]
    }

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // When) => {
      expect(screen.getByText('¥120, _000')).toBeInTheDocument()
      expect(screen.getByText('売上サマリー')).toBeInTheDocument()
      expect(screen.getByText('田中美咲')).toBeInTheDocument()
    })

    // Verify Japanese cultural compliance
    const _reportContent =  screen.getByTestId('sales-report')
    expect(validateJapaneseCompliance(reportContent.textContent || '')).toBe(true)
    // Verify performance metrics displayed
    expect(screen.getByText('15')).toBeInTheDocument() // transaction count
    expect(screen.getByText('¥8, _000')).toBeInTheDocument() // average value
    // Verify staff performance breakdown
    expect(screen.getByText('¥60, _000')).toBeInTheDocument()
    expect(screen.getByText('8')).toBeInTheDocument() // service count
  })

  test('[REPORT-001] Error Handling - Database Connection Failure', async () => {
    // Given: Database connection fails
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, error:  { message) => {
      expect(screen.getByText('申し訳ございません、データベースエラーが発生しました')).toBeInTheDocument()
    })
  })

  test('[REPORT-001] Performance Validation - Response Time <150ms', async () => {
    const _startTime = performance.now()
    
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('sales-report')).toBeInTheDocument()
    })

    const _responseTime = performance.now() - startTime
    expect(responseTime).toBeLessThan(150) // Performance target
  })
})

describe('BSM-REPORT-002:  Date Range Filtering Accuracy', () => {
  let mockSupabase: { from: jest.MockedFunction<(table:  string) => unknown>; auth: { getUser: jest.MockedFunction<() => unknown> } }
  
  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
  })

  test('[REPORT-002] As owner, _I analyze trends with date range selection', async () => {
    // Given: Multiple days of data exist
    const _mockDateRangeData = [
      {
        transaction_date: '2024-01-28',
        total_revenue_with_tax: 120000,
        total_transactions: 15
      },
      {
        transaction_date: '2024-01-29',
        total_revenue_with_tax: 150000,
        total_transactions: 18
      }
    ]

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // When, '2024-01-28')
    await user.clear(endDateInput)
    await user.type(endDateInput, '2024-01-29')
    const _filterButton = screen.getByText('フィルター適用')
    await user.click(filterButton)

    // Then:  Data aggregated correctly, _comparisons shown, _export enabled
    await waitFor(() => {
      expect(screen.getByText('¥270, _000')).toBeInTheDocument() // Total for both days
      expect(screen.getByText('33')).toBeInTheDocument() // Total transactions
      expect(screen.getByText('エクスポート')).toBeInTheDocument() // Export button enabled
    })

    // Verify charts updated
    expect(screen.getByTestId('revenue-chart')).toBeInTheDocument()
    // Verify comparison data
    expect(screen.getByText('前日比')).toBeInTheDocument()
  })

  test('[REPORT-002] Date Range Validation - Invalid Range', async () => {
    // Given: User enters invalid date range (start > end)
    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    const _startDateInput =  screen.getByLabelText('開始日')
    const _endDateInput , '2024-01-30')
    await user.clear(endDateInput)
    await user.type(endDateInput, '2024-01-28')
    const _filterButton = screen.getByText('フィルター適用')
    await user.click(filterButton)

    // Then:  Proper validation error shown
    await waitFor(() => {
      expect(screen.getByText('開始日は終了日より前である必要があります')).toBeInTheDocument()
    })
  })

  test('[REPORT-002] Maximum 90 Days Range Limit', async () => {
    // Given: User selects range > 90 days
    render(_<QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    const _startDateInput =  screen.getByLabelLabel('開始日')
    const _endDateInput , '2024-01-01')
    await user.clear(endDateInput)
    await user.type(endDateInput, '2024-06-01') // > 90 days
    const _filterButton = screen.getByText('フィルター適用')
    await user.click(filterButton)

    // Then:  Range limit warning shown
    await waitFor(() => {
      expect(screen.getByText('日付範囲は90日以内で選択してください')).toBeInTheDocument()
    })
  })
})

describe('BSM-REPORT-003:  Staff Performance Metrics', () => {
  let mockSupabase: { from: jest.MockedFunction<(table:  string) => unknown>; auth: { getUser: jest.MockedFunction<() => unknown> } }
  
  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
  })

  test('[REPORT-003] As owner, _I track staff productivity with privacy considered', async () => {
    // Given: Staff have sales data
    const _mockStaffData = [
      {
        staff_id: 'staff-1',
        staff_name: '田中美咲',
        total_revenue_with_tax: 80000,
        total_transactions: 10,
        service_transaction_count: 8,
        average_per_transaction: 8000
      },
      {
        staff_id: 'staff-2', 
        staff_name: '佐藤花子',
        total_revenue_with_tax: 60000,
        total_transactions: 8,
        service_transaction_count: 6,
        average_per_transaction: 7500
      }
    ]

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // When, _service count, _average ticket, _commission preview shown
    await waitFor(() => {
      expect(screen.getByText('田中美咲')).toBeInTheDocument()
      expect(screen.getByText('¥80, _000')).toBeInTheDocument()
      expect(screen.getByText('10')).toBeInTheDocument() // transactions
      expect(screen.getByText('8')).toBeInTheDocument() // services
      expect(screen.getByText('¥8, _000')).toBeInTheDocument() // average
      expect(screen.getByText('佐藤花子')).toBeInTheDocument()
      expect(screen.getByText('¥60, _000')).toBeInTheDocument()
    })

    // Verify commission preview (privacy considered - no exact amounts)
    expect(screen.getByText('コミッション予覧')).toBeInTheDocument()
    // Verify Japanese formatting
    const _staffReport =  screen.getByTestId('staff-performance')
    expect(validateJapaneseCompliance(staffReport.textContent || '')).toBe(true)
  })

  test('[REPORT-003] Handle Missing Staff Data Gracefully', async () => {
    // Given: No staff performance data available
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mkReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // When) => {
      expect(screen.getByText('この期間のスタッフパフォーマンスデータはありません')).toBeInTheDocument()
    })
  })
})

describe('BSM-REPORT-004:  Inventory Report Accuracy', () => {
  let mockSupabase: { from: jest.MockedFunction<(table:  string) => unknown>; auth: { getUser: jest.MockedFunction<() => unknown> } }
  
  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
  })

  test('[REPORT-004] As manager, _I track stock with movement history and CSV export', async () => {
    // Given: Products sold with movement data
    const _mockInventoryData = [
      {
        product_id: 'prod-1',
        product_name: 'シャンプー A',
        current_stock: 15,
        stock_status: '正常',
        movements_in: 20,
        movements_out: 5,
        turnover_rate: 0.33,
        days_of_stock: 45,
        reorder_priority: '中',
        total_sold_amount: 50000
      },
      {
        product_id: 'prod-2',
        product_name: 'トリートメント B',
        current_stock: 2,
        stock_status: '在庫少',
        movements_in: 10,
        movements_out: 8,
        turnover_rate: 0.8,
        days_of_stock: 5,
        reorder_priority: '高',
        total_sold_amount: 32000
      }
    ]

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // When, _current levels, _low stock items, _turnover rate shown
    await waitFor(() => {
      expect(screen.getByText('シャンプー A')).toBeInTheDocument()
      expect(screen.getByText('15')).toBeInTheDocument() // current stock
      expect(screen.getByText('正常')).toBeInTheDocument() // status
      expect(screen.getByText('45日')).toBeInTheDocument() // days of stock
      expect(screen.getByText('トリートメント B')).toBeInTheDocument()
      expect(screen.getByText('在庫少')).toBeInTheDocument()
      expect(screen.getByText('5日')).toBeInTheDocument()
    })

    // Verify low stock items highlighted
    const _lowStockItems =  screen.getByTestId('low-stock-alerts')
    expect(lowStockItems).toHaveClass('alert-warning')
    // Verify CSV export enabled
    const _exportButton ) => {
      expect(screen.getByText('エクスポート準備中...')).toBeInTheDocument()
    })
  })

  test('[REPORT-004] Include Adjustments in Inventory Movements', async () => {
    // Given: Manual adjustments exist
    const _mockAdjustmentData = [
      {
        product_name: 'シャンプー A',
        adjustment_type: '手動調整',
        adjustment_reason: '物理在庫確認',
        quantity_before: 10,
        quantity_after: 15,
        adjustment_amount: 5,
        adjusted_by: '田中店長',
        adjustment_date: '2024-01-28T10:00:00Z'
      }
    ]

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    render(
      <QueryClientProvider client={queryClient}>
        <InventoryReportPage />
      </QueryClientProvider>
    )

    const _adjustmentsTab = screen.getByText('在庫調整履歴')
    await user.click(adjustmentsTab)

    // Then) => {
      expect(screen.getByText('手動調整')).toBeInTheDocument()
      expect(screen.getByText('物理在庫確認')).toBeInTheDocument()
      expect(screen.getByText('田中店長')).toBeInTheDocument()
      expect(screen.getByText('+5')).toBeInTheDocument()
    })
  })
})

describe('BSM-LIFECYCLE-001 to 006:  Customer Lifecycle Analysis', () => {
  let mockSupabase: { from: jest.MockedFunction<(table:  string) => unknown>; auth: { getUser: jest.MockedFunction<() => unknown> } }
  
  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
  })

  test('[LIFECYCLE-001] Color Coding Accuracy - Blue/Pink/Purple/Red Classification', async () => {
    // Given: Customers with different lifecycle stages
    const _mockCustomerData = [
      {
        customer_id: 'cust-1',
        customer_name: '田中花子 様',
        lifecycle_stage: 'new',
        churn_risk: 'low',
        customer_value: 'premium',
        last_visit_days_ago: 7,
        total_visits: 2,
        color_code: 'blue'
      },
      {
        customer_id: 'cust-2',
        customer_name: '佐藤美咲 様',
        lifecycle_stage: 'regular',
        churn_risk: 'medium',
        customer_value: 'vip',
        last_visit_days_ago: 45,
        total_visits: 15,
        color_code: 'pink'
      },
      {
        customer_id: 'cust-3',
        customer_name: '山田太郎 様',
        lifecycle_stage: 'at_risk',
        churn_risk: 'high',
        customer_value: 'regular',
        last_visit_days_ago: 90,
        total_visits: 8,
        color_code: 'purple'
      },
      {
        customer_id: 'cust-4',
        customer_name: '鈴木一郎 様',
        lifecycle_stage: 'churned',
        churn_risk: 'very_high',
        customer_value: 'occasional',
        last_visit_days_ago: 180,
        total_visits: 3,
        color_code: 'red'
      }
    ]

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // When) => {
      const _newCustomer = screen.getByTestId('customer-cust-1')
      expect(newCustomer).toHaveClass('lifecycle-new', 'color-blue')
      const _regularCustomer =  screen.getByTestId('customer-cust-2')
      expect(regularCustomer).toHaveClass('lifecycle-regular', 'color-pink')
      const _atRiskCustomer =  screen.getByTestId('customer-cust-3')
      expect(atRiskCustomer).toHaveClass('lifecycle-at-risk', 'color-purple')
      const _churnedCustomer =  screen.getByTestId('customer-cust-4')
      expect(churnedCustomer).toHaveClass('lifecycle-churned', 'color-red')
    })

    // Verify Japanese customer names with 様
    expect(screen.getByText('田中花子 様')).toBeInTheDocument()
    expect(screen.getByText('佐藤美咲 様')).toBeInTheDocument()
  })

  test('[LIFECYCLE-002] Cohort Calculation Verification', async () => {
    // Given: Customer cohort data
    const _mockCohortData = {
      cohort_month: '2024-01',
      new_customers: 25,
      month_1_retention: 20,
      month_2_retention: 18,
      month_3_retention: 15,
      retention_rate_month_1: 80.0,
      retention_rate_month_2: 72.0,
      retention_rate_month_3: 60.0
    }

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _single:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    render(
      <QueryClientProvider client={queryClient}>
        <CustomerLifecyclePage />
      </QueryClientProvider>
    )

    const _cohortTab = screen.getByText('コホート分析')
    await user.click(cohortTab)

    // Then) => {
      expect(screen.getByText('2024年1月')).toBeInTheDocument()
      expect(screen.getByText('25')).toBeInTheDocument() // new customers
      expect(screen.getByText('80.0%')).toBeInTheDocument() // month 1 retention
      expect(screen.getByText('72.0%')).toBeInTheDocument() // month 2 retention
      expect(screen.getByText('60.0%')).toBeInTheDocument() // month 3 retention
    })

    // Verify cohort visualization
    expect(screen.getByTestId('cohort-chart')).toBeInTheDocument()
  })

  test('[LIFECYCLE-003] Churn Prediction Accuracy', async () => {
    // Given: Customer churn prediction data
    const _mockChurnData = [
      {
        customer_id: 'cust-1',
        churn_probability: 0.85,
        churn_risk: 'high',
        recommended_action: '特別オファー送信',
        factors: ['長期未来店', '予約キャンセル多'],
        last_visit_days: 75
      }
    ]

    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _eq:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mixResolvedValue({
        data, _error:  null
      })
    })

    render(
      <QueryClientProvider client={queryClient}>
        <CustomerLifecyclePage />
      </QueryClientProvider>
    )

    const _churnTab = screen.getByText('チャーン予測')
    await user.click(churnTab)

    // Then) => {
      expect(screen.getByText('85%')).toBeInTheDocument() // probability
      expect(screen.getByText('高リスク')).toBeInTheDocument() // risk level
      expect(screen.getByText('特別オファー送信')).toBeInTheDocument() // recommendation
      expect(screen.getByText('長期未来店')).toBeInTheDocument() // factor
    })
  })
})

describe('BSM-EXPORT-001 to 003:  Export Functionality Validation', () => {
  test('[EXPORT-001] Shift-JIS Encoding Validation', async () => {
    // Given: Japanese text data for export
    const _mockExportData = [
      { name: '田中花子 様', revenue: '¥50,000', visit_count: 5 },
      { name: '佐藤美咲 様', revenue: '¥75,000', visit_count: 8 }
    ]

    // Mock fetch for export API
    global.fetch = jest.fn().mockResolvedValue({
      ok:  true, _blob:  () => Promise.resolve(new Blob(['test data'], { type:  'text/csv' })), _headers:  new Map([
        ['content-type', 'text/csv; charset = shift_jis'], ['content-disposition', 'attachment; filename="customer_report_20240128.csv"']
      ])
    })

    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    const _exportButton = screen.getByText('CSVエクスポート')
    await user.click(exportButton)

    // Then:  Shift-JIS encoding specified in response
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/reports/export'), _expect.objectContaining({
          headers:  expect.objectContaining({
            'Accept', async () => {
    // Test CSV headers are in Japanese
    const _csvContent = `お客様名,売上金額,来店回数,最終来店日
田中花子 様,¥50000,5,2024年1月25日
佐藤美咲 様,¥75000,8,2024年1月27日`

    global.fetch = jest.fn().mockResolvedValue({
      ok:  true, _text:  () => Promise.resolve(csvContent), _headers:  new Map([
        ['content-type', 'text/csv; charset=shift_jis']
      ])
    })

    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    const _exportButton = screen.getByText('CSVエクスポート')
    await user.click(exportButton)

    // Then:  Japanese headers validated
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled()
    })

    const _response =  await fetch('/api/reports/export')
    const _content , async () => {
    // Given: Large dataset (_>10, _000 records)
    const _largeDataset = Array.from({ length:  10000 }, _(_, _i) => ({
      customer_id:  `cust-${i}`, _name:  `お客様${i}`, _revenue:  50000 + (i * 100)
    }))

    global.fetch = jest.fn().mockResolvedValue({
      ok, _blob:  () => Promise.resolve(new Blob(['large data'], { type:  'text/csv' }))
    })

    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    const _exportButton = screen.getByText('CSVエクスポート')
    await user.click(exportButton)

    // Then) => {
      expect(screen.getByText('エクスポート処理中...')).toBeInTheDocument()
    })

    // Verify streaming or chunked processing indicated
    await waitFor(() => {
      expect(screen.getByText('エクスポート完了')).toBeInTheDocument()
    }, { timeout:  10000 })
  })
})

describe('Performance and Error Handling Tests', () => {
  test('API Response Time Validation <150ms', async () => {
    const _startTime = performance.now()
    
    // Mock fast API response
    global.fetch = jest.fn().mockResolvedValue({
      ok:  true, _json:  () => Promise.resolve({ data:  [] })
    })

    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    await waitFor(() => {
      expect(screen.getByTestId('sales-report')).toBeInTheDocument()
    })

    const _responseTime =  performance.now() - startTime
    expect(responseTime).toBeLessThan(150)
  })

  test('Network Failure Graceful Handling', async () => {
    // Given: Network failure occurs
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'))
    render(
      <QueryClientProvider client={queryClient}>
        <DailySalesReport />
      </QueryClientProvider>
    )

    // Then:  Graceful error message in Japanese
    await waitFor(() => {
      expect(screen.getByText('ネットワークエラーが発生しました。しばらくしてから再試行してください。')).toBeInTheDocument()
    })

    // Verify retry button available
    expect(screen.getByText('再試行')).toBeInTheDocument()
  })

  test('Concurrent User Load Testing', async () => {
    // Simulate multiple concurrent requests
    const _requests = Array(_10).fill(null).map(() => 
      fetch('/api/reports/daily-sales?startDate = 2024-01-28&endDate, () => {
  test('100% お客様 Usage Validation', () => {
    const _testContent = 'お客様の売上データを表示しています。お客様情報を更新しました。'
    expect(validateJapaneseCompliance(testContent)).toBe(true)
    
    const _invalidContent = 'customer data showing. client information updated.'
    expect(validateJapaneseCompliance(invalidContent)).toBe(false)
  })

  test('Currency Formatting ¥1, _234, _567', () => {
    const _amount = 1234567
    const _formatted = new Intl.NumberFormat('ja-JP', {
      style:  'currency', _currency:  'JPY'
    }).format(amount)
    
    expect(formatted).toBe('¥1, _234, _567')
  })

  test('Date Format YYYY年MM月DD日', () => {
    const _date = new Date('2024-01-28')
    const _formatted = date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
    
    expect(formatted).toBe('2024年1月28日')
  })
})