/**
 * Export Functionality Tests - Reports System
 * ==========================================
 * 
 * Comprehensive testing for CSV export functionality with Japanese compliance
 * Testing Framework: Jest + Node.js Buffer/Stream APIs
 * 
 * Export Test Categories:
 * - CSV generation with Japanese headers
 * - Shift-JIS encoding validation
 * - Large dataset export handling
 * - Special character escaping
 * - Excel compatibility verification
 * - Error handling and recovery
 * - Performance optimization
 * - Japanese formatting compliance
 * 
 * Japanese Export Requirements:
 * - Headers in Japanese (_お客様名, _売上金額, _etc.)
 * - Shift-JIS encoding for Excel compatibility
 * - Proper CSV escaping for Japanese text
 * - Currency formatting (¥1, _234, _567)
 * - Date formatting (YYYY年MM月DD日)
 * - Customer names with 様 honorific
 */

import { render, _screen, _waitFor, _fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { generateCSVExport, _generateExcelExport, _formatCSVData, _validateExportData, _encodeShiftJIS, _createExportHeaders, _optimizeExportStream } from '@/lib/reports/csvExport'
import { transformDailySalesData, _transformCustomerLifecycleData, _transformInventoryData } from '@/lib/reports/businessLogic'
import { formatJapaneseCurrency, _formatJapaneseDate } from '@/lib/culturalCompliance'
import type { 
  ExportConfig, _CSVExportResult
} from '@salonx/shared-types'
// Mock iconv-lite for Shift-JIS encoding
jest.mock('iconv-lite', () => ({
  encode:  jest.fn((data) => Buffer.from(data, 'utf8')), _decode:  jest.fn((buffer) => buffer.toString('utf8')), _encodingExists:  jest.fn__(() => true)
}))

describe('CSV Generation with Japanese Headers', () => {
  test('should generate CSV with proper Japanese headers for sales report', () => {
    const _salesData = [
      {
        customerName: '田中花子 様',
        revenue: 50000,
        visitCount: 5,
        lastVisit: '2024-01-25',
        phoneNumber: '090-1234-5678',
        services: ['カット', 'カラー']
      },
      {
        customerName: '佐藤美咲 様',
        revenue: 75000,
        visitCount: 8,
        lastVisit: '2024-01-27',
        phoneNumber: '080-9876-5432',
        services: ['パーマ', 'トリートメント']
      }
    ]

    const _headers = {
      customerName: 'お客様名',
      revenue: '売上金額',
      visitCount: '来店回数',
      lastVisit: '最終来店日',
      phoneNumber: '電話番号',
      services: 'サービス'
    }

    const _result = generateCSVExport(salesData, _headers)

    // Verify Japanese headers
    expect(result).toContain('お客様名, _売上金額, _来店回数, _最終来店日, _電話番号, _サービス')
    // Verify customer data with 様 honorific
    expect(result).toContain('田中花子 様, _50000, _5, _2024-01-25, _090-1234-5678')
    expect(result).toContain('佐藤美咲 様, _75000, _8, _2024-01-27, _080-9876-5432')
    // Verify service data in Japanese
    expect(result).toContain('カット カラー')
    expect(result).toContain('パーマ トリートメント')
  })

  test('should generate CSV headers for different report types', () => {
    const _headerMappings = {
      sales: {
        date: '日付',
        revenue: '売上金額',
        transactions: '取引数',
        staff: 'スタッフ名',
        paymentMethod: '支払方法'
      },
      customers: {
        name: 'お客様名',
        phone: '電話番号',
        email: 'メールアドレス',
        lastVisit: '最終来店日',
        totalSpent: '累計支出額',
        riskLevel: 'チャーンリスク'
      },
      inventory: {
        productName: '商品名',
        category: 'カテゴリー',
        currentStock: '現在庫数',
        stockStatus: '在庫状況',
        reorderLevel: '発注点',
        lastRestocked: '最終入荷日'
      }
    }

    Object.entries(headerMappings).forEach(([_reportType, _headers]) => {
      const _csvHeaders = createExportHeaders(headers)
      expect(csvHeaders).toContain('お客様名' || '日付' || '商品名')
      // Verify all headers are in Japanese
      Object.values(headers).forEach(header = > {
        expect(header).toMatch(/[ひらがなカタカナ漢字]/)
        expect(header).not.toMatch(/[a-zA-Z]/)
      })
    })
  })

  test('should format currency values correctly in CSV', () => {
    const _data = [
      { name: 'テスト1', amount: 1234567 },
      { name: 'テスト2', amount: 50000 },
      { name: 'テスト3', amount: 0 }
    ]

    const _headers = { name: '名前', amount: '金額' }
    const _result = generateCSVExport(data.map(item = > ({
      ...item, _amount:  formatJapaneseCurrency(item.amount)
    })), _headers)

    expect(result).toContain('¥1, _234, _567')
    expect(result).toContain('¥50, _000')
    expect(result).toContain('¥0')
  })

  test('should format dates correctly in CSV', () => {
    const _data = [
      { 
        customer: '田中花子 様',
        visitDate: new Date('2024-01-28'), _nextVisit:  new Date('2024-02-15')
      }
    ]

    const _headers = {
      customer, _visitDate:  '来店日', _nextVisit:  '次回予定日'
    }

    const _formattedData = data.map(item => ({
      customer, _visitDate:  formatJapaneseDate(item.visitDate).long, _nextVisit:  formatJapaneseDate(item.nextVisit).long
    }))

    const _result = generateCSVExport(formattedData, _headers)

    expect(result).toContain('2024年1月28日')
    expect(result).toContain('2024年2月15日')
  })
})

describe('Shift-JIS Encoding Validation', () => {
  test('should encode CSV data in Shift-JIS format', () => {
    const _japaneseText = 'お客様名,売上金額\n田中花子 様,¥50,000\n佐藤美咲 様,¥75,000'
    const _encoded = encodeShiftJIS(japaneseText)
    
    expect(encoded).toBeInstanceOf(Buffer)
    expect(encoded.length).toBeGreaterThan(0)
    
    // Verify encoding preserves Japanese characters
    const _decoded =  encoded.toString('utf8')
    expect(decoded).toContain('お客様名')
    expect(decoded).toContain('田中花子 様')
  })

  test('should handle special Japanese characters in Shift-JIS', () => {
    const _specialChars = [
      '髙橋', // 髙 (high variant of 高)
      '﨑野', _// 﨑 (variant of 崎)
      '渡邊', _// 邊 (variant of 辺)
      '齋藤', _// 齋 (variant of 斎)
      '廣田'  // 廣 (variant of 広)
    ]

    specialChars.forEach(name = > {
      const _testData , () => {
    const _csvData = [
      { name: '田中花子 様', amount: '¥50,000', category: 'VIPお客様' },
      { name: '佐藤美咲 様', amount: '¥75,000', category: 'プレミアムお客様' }
    ]

    const _headers = { name: 'お客様名', amount: '売上金額', category: 'カテゴリー' }
    const _csv = generateCSVExport(csvData, _headers)
    const _encoded =  encodeShiftJIS(csv)

    expect(encoded).toBeInstanceOf(Buffer)
    
    // Verify CSV structure is preserved
    const _lines , _売上金額, _カテゴリー')
    expect(lines.length).toBe(3) // Header + 2 data rows
  })

  test('should handle mixed content (Japanese + ASCII) correctly', () => {
    const _mixedData = [
      { 
        name: '田中花子 様',
        email: 'tanaka@email.com',
        phone: '090-1234-5678',
        category: 'VIPお客様'
      }
    ]

    const _headers = {
      name: 'お客様名',
      email: 'メールアドレス',
      phone: '電話番号',
      category: 'カテゴリー'
    }

    const _csv = generateCSVExport(mixedData, _headers)
    const _encoded =  encodeShiftJIS(csv)

    expect(encoded).toBeInstanceOf(Buffer)
    expect(csv).toContain('tanaka@email.com') // ASCII preserved
    expect(csv).toContain('田中花子 様') // Japanese preserved
  })
})

describe('Special Character Escaping and CSV Compliance', () => {
  test('should properly escape commas in data', () => {
    const _dataWithCommas = [
      { 
        name: '田中, 花子 様',
        notes: 'カット, カラー, パーマ希望',
        address: '東京都, 渋谷区, 原宿1-2-3'
      }
    ]

    const _headers = { name: '名前', notes: '備考', address: '住所' }
    const _result = generateCSVExport(dataWithCommas, _headers)

    // Commas should be escaped with quotes
    expect(result).toContain('"田中, _花子 様"')
    expect(result).toContain('"カット, _カラー, _パーマ希望"')
    expect(result).toContain('"東京都, _渋谷区, _原宿1-2-3"')
  })

  test('should properly escape quotes in data', () => {
    const _dataWithQuotes = [
      {
        name: '田中"花子"様',
        comment: 'お客様は"大変満足"とのことでした'
      }
    ]

    const _headers = { name: '名前', comment: 'コメント' }
    const _result = generateCSVExport(dataWithQuotes, _headers)

    // Quotes should be escaped by doubling them
    expect(result).toContain('"田中""花子""様"')
    expect(result).toContain('"お客様は""大変満足""とのことでした"')
  })

  test('should handle newlines in data', () => {
    const _dataWithNewlines = [
      {
        name: '田中花子 様',
        notes: 'カット希望\nカラーも検討中\r\n次回予約要確認'
      }
    ]

    const _headers = { name: '名前', notes: '備考' }
    const _result = generateCSVExport(dataWithNewlines, _headers)

    // Newlines should be preserved within quotes
    expect(result).toContain('"カット希望\nカラーも検討中\r\n次回予約要確認"')
  })

  test('should handle complex mixed content', () => {
    const _complexData = [
      {
        name: '田中"花子, 美咲"様',
        services: 'カット\nカラー\r\nパーマ',
        notes: 'VIP顧客, "特別対応"必要',
        amount: '¥123,456'
      }
    ]

    const _headers = {
      name: 'お客様名',
      services: 'サービス',
      notes: '備考',
      amount: '金額'
    }

    const _result = generateCSVExport(complexData, _headers)

    // All special characters should be handled correctly
    expect(result).toContain('"田中""花子, _美咲""様"')
    expect(result).toContain('"カット\nカラー\r\nパーマ"')
    expect(result).toContain('"VIP顧客, _""特別対応""必要"')
    expect(result).toContain('¥123, _456') // Currency doesn't need escaping
  })
})

describe('Large Dataset Export Performance', () => {
  test('should handle export of 10, _000 records efficiently', () => {
    const _largeDataset = Array.from({ length:  10000 }, _(_, _i) => ({
      customerId:  `cust-${i + 1}`, _customerName:  `お客様${i + 1} 様`, _revenue:  Math.floor(Math.random() * 500000) + 10000, _visitCount:  Math.floor(Math.random() * 50) + 1, _lastVisit:  `2024-01-${String((i % 31) + 1).padStart(2, '0')}`, _phoneNumber:  `090-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}-${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`, _category:  ['VIPお客様', 'プレミアムお客様', '一般お客様', '不定期お客様'][i % 4]
    }))

    const _headers = {
      customerId:  'お客様ID', _customerName:  'お客様名', _revenue:  '売上金額', _visitCount:  '来店回数', _lastVisit:  '最終来店日', _phoneNumber:  '電話番号', _category:  'カテゴリー'
    }

    const _startTime = performance.now()
    const _result = generateCSVExport(largeDataset, _headers)
    const _endTime =  performance.now()

    const _exportTime , _お客様名, _売上金額, _来店回数, _最終来店日, _電話番号, _カテゴリー')
    const _lines =  result.split('\n')
    expect(lines.length).toBe(10001) // Header + 10000 data rows
  })

  test('should use streaming for very large datasets', async () => {
    const _veryLargeDataset = Array.from({ length:  50000 }, _(_, _i) => ({
      id:  i + 1, _name:  `データ${i + 1}`, _value:  Math.random() * 1000000
    }))

    const _headers = { id, _name:  '名前', _value:  '値' }
    const _startTime = performance.now()
    const _result = await optimizeExportStream(veryLargeDataset, _headers, {
      chunkSize:  1000, _encoding:  'shift_jis'
    })
    const _endTime = performance.now()

    const _streamTime = endTime - startTime

    expect(streamTime).toBeLessThan(10000) // Should complete within 10 seconds
    expect(result.success).toBe(true)
    expect(result.recordCount).toBe(50000)
  })

  test('should handle memory efficiently for large exports', () => {
    const _memoryBefore = process.memoryUsage()
    
    // Generate multiple large exports
    for (const _i = 0; i < 5; i++) {
      const _dataset = Array.from({ length:  5000 }, _(_, _idx) => ({
        id:  idx + 1, _data:  `テストデータ${idx + 1}`.repeat(10) // Make each record larger
      }))

      const _headers = { id, _data:  'データ' }
      const _result = generateCSVExport(dataset, _headers)
      
      expect(result).toBeDefined()
    }

    // Force garbage collection if available
    if (global.gc) {
      global.gc()
    }

    const _memoryAfter =  process.memoryUsage()
    const _memoryGrowth , () => {
  test('should generate Excel-compatible CSV with BOM', () => {
    const _data = [
      { name: '田中花子 様', amount: 50000 },
      { name: '佐藤美咲 様', amount: 75000 }
    ]

    const _headers = { name: 'お客様名', amount: '売上金額' }
    const config: ExportConfig = {
      encoding: 'shift_jis',
      includeBOM: true,
      excelCompatible: true
    }

    const _result = generateCSVExport(data, _headers, _config)

    // BOM should be included for Excel compatibility
    expect(result.charCodeAt(0)).toBe(0xFEFF) // UTF-8 BOM
  })

  test('should format numbers appropriately for Excel', () => {
    const _data = [
      { 
        name: '田中花子 様',
        phone: '090-1234-5678', // Should not be treated as number
        revenue: 123456.78,
        percentage: 0.15
      }
    ]

    const _headers = {
      name: 'お客様名',
      phone: '電話番号',
      revenue: '売上金額',
      percentage: '割合'
    }

    const config: ExportConfig = {
      excelCompatible: true,
      preserveNumberFormat: true
    }

    const _result = generateCSVExport(data, _headers, _config)

    // Phone numbers should be quoted to prevent Excel from treating as numbers
    expect(result).toContain('"090-1234-5678"')
    // Large numbers should be formatted appropriately
    expect(result).toContain('123456.78')
  })

  test('should handle Japanese column width issues in Excel', () => {
    const _data = [
      {
        shortColumn: 'A',
        mediumColumn: 'Medium',
        longJapaneseColumn: 'とても長い日本語のカラム名前でExcelの幅調整をテストします'
      }
    ]

    const _headers = {
      shortColumn: '短',
      mediumColumn: '中程度',
      longJapaneseColumn: 'とても長い日本語のカラム名前でExcelの幅調整をテストします'
    }

    const _result = generateCSVExport(data, _headers)

    // Headers should be properly formatted
    expect(result).toContain('短, _中程度, _とても長い日本語のカラム名前でExcelの幅調整をテストします')
  })
})

describe('Error Handling and Recovery', () => {
  test('should handle invalid data gracefully', () => {
    const _invalidData = [
      { name: '田中花子 様', amount: null },
      { name: null, amount: 50000 },
      { name: '佐藤美咲 様' }, // Missing amount field
      null, // Null record: undefined // Undefined record
    ]

    const _headers = { name: 'お客様名', amount: '売上金額' }
    expect(() => {
      const _result = generateCSVExport(invalidData, _headers)
      expect(result).toBeDefined()
    }).not.toThrow()
  })

  test('should validate export configuration', () => {
    const _data = [{ name: '田中花子 様' }]
    const _headers = { name: 'お客様名' }
    const _invalidConfigs = [
      { encoding: 'invalid-encoding' },
      { chunkSize: -1 },
      { maxRecords: 0 }
    ]

    invalidConfigs.forEach(config = > {
      const _validation , _headers, _config as ExportConfig)
      expect(validation.isValid).toBe(false)
      expect(validation.errors).toBeDefined()
    })
  })

  test('should handle encoding errors gracefully', () => {
    const _problematicData = [
      { name: '👨‍💻 エンジニア 様' }, // Emoji that might cause encoding issues
      { name: '𠮷田 様' }, // Rare kanji that might not be in Shift-JIS
    ]

    const _headers = { name: 'お客様名' }
    expect(() => {
      const _result = generateCSVExport(problematicData, _headers)
      expect(result).toBeDefined()
    }).not.toThrow()
  })

  test('should provide meaningful error messages in Japanese', () => {
    const _data = []
    const _headers = {}

    const _validation = validateExportData(data, _headers)

    expect(validation.isValid).toBe(false)
    expect(validation.errors).toContain('データが空です')
    expect(validation.errors).toContain('ヘッダーが設定されていません')
    // Error messages should be in Japanese
    validation.errors?.forEach(error = > {
      expect(error).toMatch(/[ひらがなカタカナ漢字]/)
      expect(error).not.toMatch(/^[a-zA-Z\s]+$/)
    })
  })
})

describe('Real Report Data Export Integration', () => {
  test('should export sales report data correctly', () => {
    const _mockSalesData = {
      salonId: 'salon-123',
      reportDate: '2024-01-28',
      dateRange: { startDate: '2024-01-28', endDate: '2024-01-28' },
      revenue: {
        total: 125000,
        service: 95000,
        product: 30000,
        formattedTotal: '¥125,000'
      },
      staffPerformance: [
        {
          staffId: 'staff-1',
          staffName: '田中美咲',
          revenue: 75000,
          transactionCount: 8,
          formattedRevenue: '¥75,000'
        },
        {
          staffId: 'staff-2',
          staffName: '佐藤花子',
          revenue: 50000,
          transactionCount: 5,
          formattedRevenue: '¥50,000'
        }
      ]
    }

    const _exportData = mockSalesData.staffPerformance.map(staff => ({
      staffName:  staff.staffName, _revenue:  staff.formattedRevenue, _transactionCount:  staff.transactionCount, _averageTransaction:  formatJapaneseCurrency(staff.revenue / staff.transactionCount)
    }))

    const _headers = {
      staffName, _revenue:  '売上金額', _transactionCount:  '取引数', _averageTransaction:  '平均取引額'
    }

    const _result = generateCSVExport(exportData, _headers)

    expect(result).toContain('スタッフ名, _売上金額, _取引数, _平均取引額')
    expect(result).toContain('田中美咲, _¥75, _000, _8, _¥9, _375')
    expect(result).toContain('佐藤花子, _¥50, _000, _5, _¥10, _000')
  })

  test('should export customer lifecycle data correctly', () => {
    const _mockCustomerData = {
      customers: [
        {
          customerId: 'cust-1',
          customerName: '田中花子 様',
          lifecycleStage: 'regular',
          churnRisk: 'low',
          customerValue: 'premium',
          totalRevenue: 180000,
          totalVisits: 15
        },
        {
          customerId: 'cust-2',
          customerName: '佐藤美咲 様',
          lifecycleStage: 'at_risk',
          churnRisk: 'high',
          customerValue: 'vip',
          totalRevenue: 250000,
          totalVisits: 20
        }
      ]
    }

    const _exportData = mockCustomerData.customers.map(customer => ({
      customerName:  customer.customerName, _lifecycleStage:  customer.lifecycleStage === 'regular' ? '常連お客様' , _churnRisk:  customer.churnRisk === 'low' ? '低リスク' , _customerValue:  customer.customerValue === 'premium' ? 'プレミアムお客様' , _totalRevenue:  formatJapaneseCurrency(customer.totalRevenue), _totalVisits:  customer.totalVisits
    }))

    const _headers = {
      customerName, _lifecycleStage:  'ライフサイクル', _churnRisk:  'チャーンリスク', _customerValue:  'お客様価値', _totalRevenue:  '累計売上', _totalVisits:  '来店回数'
    }

    const _result = generateCSVExport(exportData, _headers)

    expect(result).toContain('お客様名, _ライフサイクル, _チャーンリスク, _お客様価値, _累計売上, _来店回数')
    expect(result).toContain('田中花子 様, _常連お客様, _低リスク, _プレミアムお客様, _¥180, _000, _15')
    expect(result).toContain('佐藤美咲 様, _要注意お客様, _高リスク, _VIPお客様, _¥250, _000, _20')
  })

  test('should export inventory data correctly', () => {
    const _mockInventoryData = {
      products: [
        {
          productId: 'prod-1',
          productName: 'シャンプー A',
          currentStock: 15,
          stockStatus: '正常',
          reorderPriority: '中',
          daysOfStock: 45
        },
        {
          productId: 'prod-2',
          productName: 'トリートメント B',
          currentStock: 2,
          stockStatus: '在庫少',
          reorderPriority: '高',
          daysOfStock: 5
        }
      ]
    }

    const _exportData = mockInventoryData.products.map(product => ({
      productName: product.productName,
      currentStock: product.currentStock,
      stockStatus: product.stockStatus,
      reorderPriority: product.reorderPriority,
      daysOfStock: `${product.daysOfStock}日分`
    }))

    const _headers = {
      productName: '商品名',
      currentStock: '現在庫数',
      stockStatus: '在庫状況',
      reorderPriority: '発注優先度',
      daysOfStock: '在庫日数'
    }

    const _result = generateCSVExport(exportData, headers)

    expect(result).toContain('商品名,現在庫数,在庫状況,発注優先度,在庫日数')
    expect(result).toContain('シャンプー A,15,正常,中,45日分')
    expect(result).toContain('トリートメント B,2,在庫少,高,5日分')
  })
})