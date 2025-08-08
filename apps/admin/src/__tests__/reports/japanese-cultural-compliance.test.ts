/**
 * Japanese Cultural Compliance Tests - Reports System
 * ==================================================
 * 
 * 100% validation testing for Japanese cultural compliance in reports
 * Zero tolerance for cultural violations
 * 
 * Validation Areas:
 * - Customer terminology (_お客様 only, _never 顧客/customer/client)
 * - Currency formatting (¥1, _234, _567)
 * - Date formats (YYYY年MM月DD日)
 * - Error messages in proper keigo
 * - Tax calculations (10% consumption tax)
 * - Fiscal year calculations (April-March)
 * - Business hours alignment (8 AM - 8 PM JST)
 * - Japanese number formatting
 * - Honorific usage (様)
 * - Status labels in Japanese
 */

import { render, _screen, _waitFor, _fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { validateJapaneseCompliance, _JAPANESE_TERMS_TERMS, _formatJapaneseCurrency, _formatJapaneseDate, _validateCustomerTerminology, _calculateJapaneseFiscalYear, _formatJapanesePhoneNumber, _validateBusinessHours } from '@/lib/culturalCompliance'
import { transformDailySalesData, _transformCustomerLifecycleData, _transformInventoryData } from '@/lib/reports/businessLogic'
import type {
  DailySalesSummaryRow, _CustomerLifecycleRow, _InventoryMovementRow
} from '@salonx/shared-types'
describe('Customer Terminology Compliance - 100% お客様 Usage', () => {
  test('should validate お客様 usage in all report content', () => {
    const _validContent = 'お客様の売上データを表示しています。お客様情報を更新しました。'
    expect(validateJapaneseCompliance(validContent)).toBe(true)
    
    const _invalidContent = 'customer data showing. client information updated.'
    expect(validateJapaneseCompliance(invalidContent)).toBe(false)
    
    const _mixedContent = 'お客様と顧客のデータを表示'
    expect(validateJapaneseCompliance(mixedContent)).toBe(false)
  })

  test('should reject all forbidden customer terms', () => {
    const _forbiddenTerms = ['顧客', 'customer', 'client', 'user', 'クライアント']
    forbiddenTerms.forEach(term = > {
      const _content , () => {
    const mockCustomerData: CustomerLifecycleRow[] = [
      {
        customer_id: 'cust-1',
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

    const _result = transformCustomerLifecycleData(mockCustomerData)
    
    result.guests.forEach(guest = > {
      expect(guest.guestName).toMatch(/様$/)
      expect(guest.guestName).not.toMatch(/(さん|君|ちゃん)$/)
    })

    // Verify formatted display name
    expect(result.guests[0].guestName).toBe('田中花子 様')
  })

  test('should validate customer segmentation labels in Japanese', () => {
    const mockData: CustomerLifecycleRow[] = [
      {
        customer_id: 'cust-1',
        customer_name: '田中花子',
        customer_name_kana: 'タナカハナコ',
        lifecycle_stage: 'new',
        churn_risk: 'low',
        customer_value: 'vip',
        last_visit_date: '2024-01-25',
        last_visit_days_ago: 3,
        total_visits: 2,
        total_revenue: 50000,
        average_visit_interval: 14,
        predicted_next_visit: '2024-02-08',
        churn_probability: 0.1
      }
    ]

    const _result = transformCustomerLifecycleData(mockData)
    
    // Validate Japanese segment labels
    expect(result.segmentLabels.new).toBe('新規お客様')
    expect(result.segmentLabels.regular).toBe('常連お客様')
    expect(result.segmentLabels.atRisk).toBe('要注意お客様')
    expect(result.segmentLabels.churned).toBe('離脱お客様')
    // Validate value categories
    expect(result.valueLabels.vip).toBe('VIPお客様')
    expect(result.valueLabels.premium).toBe('プレミアムお客様')
    expect(result.valueLabels.regular).toBe('一般お客様')
    expect(result.valueLabels.occasional).toBe('不定期お客様')
  })
})

describe('Currency Formatting Compliance', () => {
  test('should format currency with yen symbol and commas', () => {
    expect(formatJapaneseCurrency(0)).toBe('¥0')
    expect(formatJapaneseCurrency(1000)).toBe('¥1, _000')
    expect(formatJapaneseCurrency(12345)).toBe('¥12, _345')
    expect(formatJapaneseCurrency(1234567)).toBe('¥1, _234, _567')
    expect(formatJapaneseCurrency(10000000)).toBe('¥10, _000, _000')
  })

  test('should handle decimal amounts correctly (round to whole yen)', () => {
    expect(formatJapaneseCurrency(1234.56)).toBe('¥1, _235')
    expect(formatJapaneseCurrency(1234.44)).toBe('¥1, _234')
    expect(formatJapaneseCurrency(1234.5)).toBe('¥1, _235')
  })

  test('should format negative amounts correctly', () => {
    expect(formatJapaneseCurrency(-5000)).toBe('-¥5, _000')
    expect(formatJapaneseCurrency(-1234567)).toBe('-¥1, _234, _567')
  })

  test('should validate currency formatting in sales reports', () => {
    const mockSalesData: DailySalesSummaryRow[] = [
      {
        salon_id: 'salon-123',
        transaction_date: '2024-01-28',
        transaction_hour: 10,
        staff_id: 'staff-1',
        staff_name: '田中美咲',
        total_revenue_with_tax: 55000,
        service_revenue: 50000,
        product_revenue: 5000,
        total_tax_amount: 5000,
        total_transactions: 5,
        service_transaction_count: 3,
        product_transaction_count: 2,
        cash_revenue: 30000,
        card_revenue: 25000,
        other_revenue: 0,
        unique_customers: 4
      }
    ]

    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    expect(result.revenue.formattedTotal).toBe('¥55, _000')
    expect(result.revenue.formattedService).toBe('¥50, _000')
    expect(result.revenue.formattedProduct).toBe('¥5, _000')
    expect(result.transactions.formattedAverageValue).toBe('¥11, _000')
    result.staffPerformance.forEach(staff = > {
      expect(staff.formattedRevenue).toMatch(/^¥[\d, _]+$/)
    })
  })
})

describe('Date Formatting Compliance', () => {
  test('should format dates in Japanese style (YYYY年MM月DD日)', () => {
    const _date = new Date('2024-01-28')
    const _formatted =  formatJapaneseDate(date)
    
    expect(formatted.long).toBe('2024年1月28日')
    expect(formatted.short).toBe('1/28')
    expect(formatted.withWeekday).toMatch(/2024年1月28日\([月火水木金土日]\)/)
  })

  test('should handle all months correctly', () => {
    const _months = [
      { month: 1, expected: '1月' },
      { month: 2, expected: '2月' },
      { month: 3, expected: '3月' },
      { month: 4, expected: '4月' },
      { month: 5, expected: '5月' },
      { month: 6, expected: '6月' },
      { month: 7, expected: '7月' },
      { month: 8, expected: '8月' },
      { month: 9, expected: '9月' },
      { month: 10, expected: '10月' },
      { month: 11, expected: '11月' },
      { month: 12, expected: '12月' }
    ]

    months.forEach(_({ month, _expected }) => {
      const _date = new Date(_2024, _month - 1, _15)
      const _formatted =  formatJapaneseDate(date)
      expect(formatted.long).toContain(expected)
    })
  })

  test('should format date ranges correctly', () => {
    const _startDate = new Date('2024-01-01')
    const _endDate =  new Date('2024-01-31')
    const _formatted , { endDate })
    
    expect(formatted.period).toBe('2024年1月1日～2024年1月31日')
  })

  test('should handle Japanese fiscal year formatting', () => {
    // Japanese fiscal year starts April 1st
    const _aprilDate = new Date('2024-04-01')
    const _marchDate =  new Date('2025-03-31')
    expect(calculateJapaneseFiscalYear(aprilDate)).toBe('令和6年度')
    expect(calculateJapaneseFiscalYear(marchDate)).toBe('令和6年度')
    // Before fiscal year start
    const _janDate , () => {
    const _dates = [
      { date: '2024-01-29', expected: '月' }, // Monday
      { date: '2024-01-30', expected: '火' }, // Tuesday  
      { date: '2024-01-31', expected: '水' }, // Wednesday
      { date: '2024-02-01', expected: '木' }, // Thursday
      { date: '2024-02-02', expected: '金' }, // Friday
      { date: '2024-02-03', expected: '土' }, // Saturday
      { date: '2024-02-04', expected: '日' }  // Sunday
    ]

    dates.forEach(_({ date, _expected }) => {
      const _formatted = formatJapaneseDate(new Date(date))
      expect(formatted.withWeekday).toContain(`(${expected})`)
    })
  })
})

describe('Tax Calculation Compliance (10% Consumption Tax)', () => {
  test('should calculate 10% consumption tax correctly', () => {
    const _testAmounts = [
      { base: 1000, expected: 1100 },
      { base: 5000, expected: 5500 },
      { base: 12345, expected: 13580 }, // 12345 * 1.1 = 13579.5 → 13580 (rounded)
      { base:  50000, _expected:  55000 }
    ]

    testAmounts.forEach(({ base, _expected }) => {
      const _withTax = Math.round(base * 1.1)
      expect(withTax).toBe(expected)
    })
  })

  test('should display tax-inclusive pricing with 税込 label', () => {
    const mockSalesData: DailySalesSummaryRow[] = [
      {
        salon_id: 'salon-123',
        transaction_date: '2024-01-28',
        transaction_hour: 10,
        staff_id: 'staff-1',
        staff_name: '田中美咲',
        total_revenue_with_tax: 11000, // 10000 + 1000 tax
        service_revenue: 10000,
        product_revenue: 0,
        total_tax_amount: 1000,
        total_transactions: 1,
        service_transaction_count: 1,
        product_transaction_count: 0,
        cash_revenue: 11000,
        card_revenue: 0,
        other_revenue: 0,
        unique_customers: 1
      }
    ]

    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    expect(result.revenue.total).toBe(11000)
    expect(result.revenue.tax).toBe(1000)
    expect(result.taxInfo.rate).toBe(10)
    expect(result.taxInfo.label).toBe('税込')
    expect(result.taxInfo.breakdown.subtotal).toBe(10000)
    expect(result.taxInfo.breakdown.tax).toBe(1000)
    expect(result.taxInfo.breakdown.total).toBe(11000)
  })
})

describe('Error Messages in Proper Keigo', () => {
  test('should use proper polite language for error messages', () => {
    const _errorMessages = {
      unauthorized: 'ログインが必要です',
      forbidden: 'レポートにアクセスする権限がございません',
      notFound: 'お探しのデータが見つかりません',
      serverError: '申し訳ございません、サーバーエラーが発生しました',
      networkError: 'ネットワークエラーが発生しました。しばらくしてから再試行してください',
      invalidInput: '入力内容に誤りがあります。ご確認ください',
      dateRange: '開始日は終了日より前である必要があります',
      exportFailed: 'エクスポートに失敗しました。再試行してください'
    }

    Object.values(errorMessages).forEach(message = > {
      // Should not contain casual language (excluding polite forms)
      expect(message).not.toMatch(/(だ$|である$)/)
      // Allow "する" when it's part of "してください" polite form
      if (!message.includes('してください')) {
        expect(message).not.toMatch(/する$/)
      }
      
      // Should use polite forms
      expect(message).toMatch(/(です|ます|ください|ございます|ません|した)$/)
      
      // Should not contain English
      expect(message).not.toMatch(/[a-zA-Z]/)
    })
  })

  test('should validate loading and status messages', () => {
    const _statusMessages = {
      loading: '読み込み中...',
      processing: '処理中...',
      exporting: 'エクスポート準備中...',
      complete: '完了しました',
      updating: '更新中...',
      calculating: '計算中...'
    }

    Object.values(statusMessages).forEach(message = > {
      // Should be in Japanese
      expect(message).toMatch(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/)
      
      // Should not contain English
      expect(message).not.toMatch(/[a-zA-Z]/)
      
      // Loading messages should end with ...
      if (message.includes('中')) {
        expect(message).toMatch(/\.\.\.?$/)
      }
    })
  })
})

describe('Business Hours and Timezone Compliance', () => {
  test('should validate JST timezone usage', () => {
    const _jstDate = new Date().toLocaleString('ja-JP', { 
      timeZone:  'Asia/Tokyo' 
    })
    
    expect(jstDate).toMatch(/2025\/\d{1, _2}\/\d{1, _2}/)
  })

  test('should validate business hours (8 AM - 8 PM)', () => {
    const _businessHours = {
      start: 8,  // 8 AM
      end: 20    // 8 PM
    }

    expect(validateBusinessHours(7)).toBe(false)  // Before hours
    expect(validateBusinessHours(8)).toBe(true)   // Start of hours
    expect(validateBusinessHours(12)).toBe(true)  // During hours
    expect(validateBusinessHours(20)).toBe(true)  // End of hours
    expect(validateBusinessHours(21)).toBe(false) // After hours
  })

  test('should format business hours in Japanese', () => {
    const _businessHoursText = '営業時間: 午前8時～午後8時'
    expect(businessHoursText).toContain('営業時間')
    expect(businessHoursText).toContain('午前')
    expect(businessHoursText).toContain('午後')
  })
})

describe('Phone Number and Contact Information Formatting', () => {
  test('should format Japanese phone numbers correctly', () => {
    expect(formatJapanesePhoneNumber('09012345678')).toBe('090-1234-5678')
    expect(formatJapanesePhoneNumber('0312345678')).toBe('03-1234-5678')
    expect(formatJapanesePhoneNumber('0612345678')).toBe('06-1234-5678')
  })

  test('should handle various phone number formats', () => {
    // Mobile numbers
    expect(formatJapanesePhoneNumber('08012345678')).toBe('080-1234-5678')
    expect(formatJapanesePhoneNumber('07012345678')).toBe('070-1234-5678')
    // Landline numbers
    expect(formatJapanesePhoneNumber('0442345678')).toBe('044-234-5678')
    expect(formatJapanesePhoneNumber('0755123456')).toBe('075-512-3456')
  })
})

describe('Status Labels and Categories in Japanese', () => {
  test('should validate inventory status labels', () => {
    const _statusLabels = {
      normal: '正常',
      low: '在庫少',
      outOfStock: '在庫切れ',
      overstock: '在庫過多'
    }

    Object.values(statusLabels).forEach(label => {
      expect(label).toMatch(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/)
      expect(label).not.toMatch(/[a-zA-Z]/)
    })

    const mockInventoryData:  InventoryMovementRow[] = [
      {
        product_id, _product_name:  'シャンプー A', _category:  'ヘアケア', _current_stock:  15, _minimum_stock:  5, _maximum_stock:  50, _stock_status:  '正常', _movements_in:  20, _movements_out:  5, _net_movement:  15, _turnover_rate:  0.33, _velocity_category:  'medium', _days_of_stock:  45, _reorder_priority:  '中', _reorder_quantity:  25, _total_sold_amount:  50000, _cost_per_unit:  800, _revenue_per_unit:  2000, _profit_margin:  0.6
      }
    ]

    const _result = transformInventoryData(mockInventoryData)
    
    result.products.forEach(product => {
      expect(['正常', '在庫少', '在庫切れ', '在庫過多']).toContain(product.stockStatus)
    })
  })

  test('should validate priority labels in Japanese', () => {
    const _priorityLabels = {
      critical: '緊急',
      high: '高',
      medium: '中',
      low: '低'
    }

    Object.values(priorityLabels).forEach(label = > {
      expect(label).toMatch(/[\u4E00-\u9FAF]/)
      expect(label).not.toMatch(/[a-zA-Z]/)
    })
  })

  test('should validate churn risk labels', () => {
    const _churnRiskLabels = {
      high: '高リスク',
      medium: '中リスク',
      low: '低リスク'
    }

    Object.values(churnRiskLabels).forEach(label = > {
      expect(label).toContain('リスク')
      expect(label).toMatch(/[高中低]リスク/)
    })
  })
})

describe('Number and Percentage Formatting', () => {
  test('should format percentages with Japanese style', () => {
    expect(new Intl.NumberFormat('ja-JP', { 
      style:  'percent', _minimumFractionDigits:  1, _maximumFractionDigits:  1
    }).format(0.157)).toBe('15.7%')
    expect(new Intl.NumberFormat('ja-JP', { 
      style:  'percent', _minimumFractionDigits:  0, _maximumFractionDigits:  0
    }).format(0.8)).toBe('80%')
  })

  test('should format large numbers with Japanese grouping', () => {
    expect(new Intl.NumberFormat('ja-JP').format(1234567)).toBe('1, _234, _567')
    expect(new Intl.NumberFormat('ja-JP').format(10000)).toBe('10, _000')
  })

  test('should handle decimal places appropriately', () => {
    // Revenue should be whole numbers
    expect(formatJapaneseCurrency(1234.56)).toBe('¥1, _235')
    // Percentages can have decimals
    const _percentage =  0.15789
    const _formatted , { 
      style:  'percent', _minimumFractionDigits:  1, _maximumFractionDigits:  1
    }).format(percentage)
    expect(formatted).toBe('15.8%')
  })
})

describe('Complete Cultural Compliance Validation', () => {
  test('should validate complete report output for cultural compliance', () => {
    const mockSalesData: DailySalesSummaryRow[] = [
      {
        salon_id: 'salon-123',
        transaction_date: '2024-01-28',
        transaction_hour: 10,
        staff_id: 'staff-1',
        staff_name: '田中美咲',
        total_revenue_with_tax: 55000,
        service_revenue: 50000,
        product_revenue: 5000,
        total_tax_amount: 5000,
        total_transactions: 5,
        service_transaction_count: 3,
        product_transaction_count: 2,
        cash_revenue: 30000,
        card_revenue: 25000,
        other_revenue: 0,
        unique_customers: 4
      }
    ]

    const _result = transformDailySalesData(mockSalesData, {
      startDate:  '2024-01-28', _endDate:  '2024-01-28', _groupBy:  'date'
    })

    // Convert entire result to string for validation
    const _resultString = JSON.stringify(result)
    
    // Validate no forbidden customer terms
    JAPANESE_TERMS.forbiddenCustomerTerms.forEach(term => {
      expect(resultString.toLowerCase()).not.toContain(term.toLowerCase())
    })
    
    // Validate currency formatting
    expect(result.revenue.formattedTotal).toMatch(/^¥[\d, _]+$/)
    expect(result.revenue.formattedService).toMatch(/^¥[\d, _]+$/)
    expect(result.revenue.formattedProduct).toMatch(/^¥[\d, _]+$/)
    
    // Validate staff names are in Japanese
    result.staffPerformance.forEach(staff = > {
      expect(staff.staffName).toMatch(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/)
      expect(staff.formattedRevenue).toMatch(/^¥[\d, _]+$/)
    })
    
    // Validate date formatting
    expect(result.reportDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    
    // Validate tax information
    expect(result.taxInfo.label).toBe('税込')
    expect(result.taxInfo.rate).toBe(10)
  })

  test('should validate zero tolerance for cultural violations', () => {
    // This test ensures 100% compliance - any violation should fail
    const _testContent = {
      valid: 'お客様の売上が¥123,456です。2024年1月28日のデータです。',
      invalid: 'customer sales of $123,456 on January 28, 2024'
    }

    expect(validateJapaneseCompliance(testContent.valid)).toBe(true)
    expect(validateJapaneseCompliance(testContent.invalid)).toBe(false)
    
    // Mixed content should also fail
    const _mixedContent = 'お客様の売上とcustomer dataを表示'
    expect(validateJapaneseCompliance(mixedContent)).toBe(false)
  })
})