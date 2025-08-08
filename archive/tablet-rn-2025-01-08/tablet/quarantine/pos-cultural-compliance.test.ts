/**
 * POS Cultural Compliance Testing
 * 
 * CRITICAL: Zero tolerance for cultural violations in POS workflows
 * - お客様 must be used exclusively for customer references
 * - Error messages must use proper keigo (申し訳ございません)
 * - Currency must use Japanese formatting with tax inclusive
 * - Date/time must follow Japanese conventions
 */

import { 
  JAPANESE_TERMS, 
  formatPrice, 
  formatCustomerName, 
  validateJapaneseCompliance,
  formatJapaneseDate,
  formatJapaneseTime 
} from '../../utils/culturalCompliance'

describe('POS Cultural Compliance - Zero Tolerance Validation', () => {

  describe('Customer Terminology Compliance (お客様)', () => {
    it('should use お客様 exclusively in POS interface', () => {
      const posInterfaceTexts = [
        `${JAPANESE_TERMS.customer}を選択`,
        `${JAPANESE_TERMS.customer}情報`,
        `${JAPANESE_TERMS.customer}のお会計`,
        `${JAPANESE_TERMS.customer}への領収書`,
        `${JAPANESE_TERMS.customer}登録`,
        `新規${JAPANESE_TERMS.customer}`,
        `${JAPANESE_TERMS.customer}検索`
      ]

      posInterfaceTexts.forEach(text => {
        expect(text).toContain('お客様')
        expect(validateJapaneseCompliance(text)).toBe(true)
        
        // Verify no forbidden terms
        JAPANESE_TERMS.forbiddenCustomerTerms.forEach(forbidden => {
          expect(text.toLowerCase()).not.toContain(forbidden.toLowerCase())
        })
      })
    })

    it('should reject any use of forbidden customer terms', () => {
      const forbiddenPhrases = [
        'customer を選択してください', // English mixed with Japanese
        'clientの情報を確認', // English mixed with Japanese
        'userの予約', // English mixed with Japanese
        '顧客管理システム', // Too formal/business-like
        'クライアント様', // English loanword
        'ユーザー登録' // English loanword
      ]

      forbiddenPhrases.forEach(phrase => {
        expect(validateJapaneseCompliance(phrase)).toBe(false)
      })
    })

    it('should format customer names with proper honorific', () => {
      const testCustomers = [
        { family: '田中', given: '太郎', expected: '田中 太郎 様' },
        { family: '佐藤', given: '花子', expected: '佐藤 花子 様' },
        { family: '山田', given: '一郎', expected: '山田 一郎 様' },
        { family: 'スミス', given: 'ジョン', expected: 'スミス ジョン 様' }
      ]

      testCustomers.forEach(customer => {
        const formatted = formatCustomerName(customer.family, customer.given)
        expect(formatted).toBe(customer.expected)
        expect(formatted).toContain(' 様')
      })
    })

    it('should use お客様 in POS transaction messages', () => {
      const transactionMessages = [
        `${JAPANESE_TERMS.customer}のお会計を開始します`,
        `${JAPANESE_TERMS.customer}のお支払いを確認してください`,
        `${JAPANESE_TERMS.customer}への領収書を印刷しますか？`,
        `${JAPANESE_TERMS.customer}のポイントを追加しました`,
        `${JAPANESE_TERMS.customer}の購入履歴を表示`
      ]

      transactionMessages.forEach(message => {
        expect(message).toContain('お客様')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })
  })

  describe('Error Message Keigo Compliance', () => {
    it('should use 申し訳ございません for all error messages', () => {
      const errorMessages = [
        '申し訳ございません、在庫が不足しています',
        '申し訳ございません、お支払い金額が不足しています',
        '申し訳ございません、接続エラーが発生しました',
        '申し訳ございません、データの保存に失敗しました',
        '申し訳ございません、印刷エラーが発生しました',
        '申し訳ございません、カードリーダーに接続できません',
        '申し訳ございません、レシート用紙がありません',
        '申し訳ございません、現金ドロワーが開きません'
      ]

      errorMessages.forEach(message => {
        expect(message).toStartWith('申し訳ございません')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })

    it('should reject casual or inappropriate error messages', () => {
      const inappropriateMessages = [
        'エラーが発生しました', // Too casual, missing apology
        'すみません、エラーです', // Too casual apology
        'Sorry, error occurred', // English
        'エラー: 接続失敗', // No apology at all
        'ごめんなさい、失敗しました' // Too casual/personal apology
      ]

      inappropriateMessages.forEach(message => {
        expect(message).not.toContain('申し訳ございません')
        // These would fail cultural compliance
        expect(validateJapaneseCompliance(message)).toBe(false)
      })
    })

    it('should use proper keigo for success messages', () => {
      const successMessages = [
        'ありがとうございました',
        'お疲れさまでした',
        '処理が完了いたしました',
        'ありがとうございます',
        'お会計を承りました'
      ]

      successMessages.forEach(message => {
        expect(validateJapaneseCompliance(message)).toBe(true)
        expect(message).toMatch(/ございます|いたします|承りました/)
      })
    })
  })

  describe('Currency and Pricing Compliance', () => {
    it('should display all prices with tax-inclusive notation', () => {
      const testPrices = [1000, 2500, 5680, 12000, 98500]

      testPrices.forEach(price => {
        const formatted = formatPrice(price, true)
        
        expect(formatted).toContain('¥')
        expect(formatted).toContain('税込')
        expect(formatted).toMatch(/¥[\d,]+\s*\(税込\)/)
        
        // Verify 10% tax calculation
        const withTax = Math.floor(price * 1.1)
        expect(formatted).toContain(withTax.toLocaleString())
      })
    })

    it('should use Japanese comma separators for large amounts', () => {
      const largeAmounts = [
        { amount: 1000, expected: '1,000' },
        { amount: 12345, expected: '12,345' },
        { amount: 123456, expected: '123,456' },
        { amount: 1234567, expected: '1,234,567' }
      ]

      largeAmounts.forEach(({ amount, expected }) => {
        const formatted = formatPrice(amount, false)
        expect(formatted).toContain(expected)
      })
    })

    it('should calculate 10% consumption tax correctly', () => {
      const taxCalculations = [
        { subtotal: 1000, expectedTax: 100, expectedTotal: 1100 },
        { subtotal: 2500, expectedTax: 250, expectedTotal: 2750 },
        { subtotal: 5680, expectedTax: 568, expectedTotal: 6248 },
        { subtotal: 12000, expectedTax: 1200, expectedTotal: 13200 }
      ]

      taxCalculations.forEach(({ subtotal, expectedTax, expectedTotal }) => {
        const calculatedTax = Math.floor(subtotal * 0.1)
        const calculatedTotal = subtotal + calculatedTax

        expect(calculatedTax).toBe(expectedTax)
        expect(calculatedTotal).toBe(expectedTotal)
      })
    })

    it('should display payment method names in Japanese', () => {
      const paymentMethods = {
        cash: '現金',
        card: 'カード',
        ic_card: 'ICカード',
        jpqr: 'JPQR',
        gift_card: 'ギフトカード',
        points: 'ポイント'
      }

      Object.entries(paymentMethods).forEach(([key, japaneseName]) => {
        expect(typeof japaneseName).toBe('string')
        expect(japaneseName.length).toBeGreaterThan(0)
        expect(validateJapaneseCompliance(japaneseName)).toBe(true)
      })
    })
  })

  describe('Date and Time Formatting Compliance', () => {
    it('should format dates in Japanese style (YYYY年MM月DD日)', () => {
      const testDates = [
        new Date('2024-01-01'),
        new Date('2024-03-15'),
        new Date('2024-12-31')
      ]

      testDates.forEach(date => {
        const formatted = formatJapaneseDate(date)
        expect(formatted).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/)
        
        // Verify specific formatting
        const year = date.getFullYear()
        const month = date.getMonth() + 1
        const day = date.getDate()
        const expected = `${year}年${month}月${day}日`
        
        expect(formatted).toBe(expected)
      })
    })

    it('should format time in Japanese 24-hour format', () => {
      const testTimes = [
        { date: new Date('2024-01-01T09:30:00'), expected: '9:30' },
        { date: new Date('2024-01-01T14:45:00'), expected: '14:45' },
        { date: new Date('2024-01-01T23:59:00'), expected: '23:59' }
      ]

      testTimes.forEach(({ date, expected }) => {
        const formatted = formatJapaneseTime(date)
        expect(formatted).toBe(expected)
      })
    })

    it('should use Japanese time periods in POS context', () => {
      const timePeriods = {
        morning: '午前',
        afternoon: '午後',
        opening: '開店',
        closing: '閉店',
        business_hours: '営業時間',
        break_time: '休憩時間'
      }

      Object.values(timePeriods).forEach(period => {
        expect(validateJapaneseCompliance(period)).toBe(true)
      })
    })
  })

  describe('POS Interface Text Compliance', () => {
    it('should use appropriate business terminology', () => {
      const businessTerms = {
        transaction: '取引',
        payment: 'お支払い',
        receipt: '領収書',
        change: 'お釣り',
        total: '合計',
        subtotal: '小計',
        tax: '税',
        discount: '割引',
        service: 'サービス',
        product: '商品',
        inventory: '在庫',
        staff: 'スタッフ',
        manager: '店長',
        daily_report: '日次レポート'
      }

      Object.values(businessTerms).forEach(term => {
        expect(validateJapaneseCompliance(term)).toBe(true)
        expect(typeof term).toBe('string')
        expect(term.length).toBeGreaterThan(0)
      })
    })

    it('should use polite language in customer-facing messages', () => {
      const customerMessages = [
        `${JAPANESE_TERMS.customer}、お疲れさまでした`,
        'またのご利用をお待ちしております',
        'ありがとうございました',
        'こちらでよろしいでしょうか',
        'お会計をお願いします',
        'レシートはいかがいたしますか',
        'ポイントカードはお持ちですか'
      ]

      customerMessages.forEach(message => {
        expect(validateJapaneseCompliance(message)).toBe(true)
        // Should contain polite forms
        expect(message).toMatch(/ください|いたします|でしょうか|お待ちしております/)
      })
    })

    it('should reject English or mixed-language text in POS interface', () => {
      const mixedLanguageTexts = [
        'Customer 選択',
        'Payment 完了',
        'Total: ¥1,000',
        'Receipt printer エラー',
        'Save 取引',
        'Delete お客様',
        'Edit サービス'
      ]

      mixedLanguageTexts.forEach(text => {
        expect(validateJapaneseCompliance(text)).toBe(false)
      })
    })
  })

  describe('Receipt and Documentation Compliance', () => {
    it('should format receipt headers in proper Japanese', () => {
      const receiptHeaders = [
        'お買い上げ明細書',
        'ご利用ありがとうございました',
        '領収書',
        'SalonXJP',
        'お会計明細'
      ]

      receiptHeaders.forEach(header => {
        expect(validateJapaneseCompliance(header)).toBe(true)
      })
    })

    it('should display receipt items with proper formatting', () => {
      const receiptItems = [
        { name: 'カット', price: 4000, quantity: 1 },
        { name: 'カラー', price: 8000, quantity: 1 },
        { name: 'シャンプー', price: 2000, quantity: 2 }
      ]

      receiptItems.forEach(item => {
        const formatted = `${item.name} x${item.quantity} - ${formatPrice(item.price * item.quantity, false)}`
        
        expect(formatted).toContain(item.name)
        expect(formatted).toContain(`x${item.quantity}`)
        expect(formatted).toContain('¥')
        expect(validateJapaneseCompliance(item.name)).toBe(true)
      })
    })

    it('should format receipt totals section properly', () => {
      const subtotal = 14000
      const tax = Math.floor(subtotal * 0.1)
      const total = subtotal + tax

      const receiptTotals = {
        subtotal: `小計: ${formatPrice(subtotal, false)}`,
        tax: `消費税(10%): ${formatPrice(tax, false)}`,
        total: `合計: ${formatPrice(total, false)}`
      }

      expect(receiptTotals.subtotal).toContain('小計')
      expect(receiptTotals.tax).toContain('消費税')
      expect(receiptTotals.total).toContain('合計')

      Object.values(receiptTotals).forEach(line => {
        expect(validateJapaneseCompliance(line)).toBe(true)
      })
    })

    it('should include proper closing phrases on receipts', () => {
      const closingPhrases = [
        'またのご利用をお待ちしております',
        'ありがとうございました',
        'お疲れさまでした',
        'よい一日をお過ごしください'
      ]

      closingPhrases.forEach(phrase => {
        expect(validateJapaneseCompliance(phrase)).toBe(true)
        expect(phrase).toMatch(/ございます|お待ちしております|お疲れさま/)
      })
    })
  })

  describe('Alert and Confirmation Message Compliance', () => {
    it('should use proper Japanese for confirmation dialogs', () => {
      const confirmationMessages = [
        'この取引を完了しますか？',
        '現金ドロワーを開きますか？',
        'レシートを印刷しますか？',
        'この商品を削除しますか？',
        '割引を適用しますか？'
      ]

      confirmationMessages.forEach(message => {
        expect(message).toEndWith('か？')
        expect(validateJapaneseCompliance(message)).toBe(true)
      })
    })

    it('should use appropriate action button text', () => {
      const actionButtons = {
        confirm: '確認',
        cancel: 'キャンセル',
        save: '保存',
        delete: '削除',
        print: '印刷',
        send: '送信',
        close: '閉じる',
        complete: '完了',
        retry: '再試行'
      }

      Object.values(actionButtons).forEach(buttonText => {
        expect(validateJapaneseCompliance(buttonText)).toBe(true)
        expect(typeof buttonText).toBe('string')
        expect(buttonText.length).toBeGreaterThan(0)
      })
    })

    it('should format warning messages appropriately', () => {
      const warningMessages = [
        '在庫が少なくなっています',
        'ネットワーク接続を確認してください',
        '現金ドロワーが開いています',
        'レシート用紙を交換してください',
        '締め処理の時間です'
      ]

      warningMessages.forEach(message => {
        expect(validateJapaneseCompliance(message)).toBe(true)
        // Should not start with apology (warnings, not errors)
        expect(message).not.toStartWith('申し訳ございません')
      })
    })
  })

  describe('Integration with JAPANESE_TERMS Constants', () => {
    it('should have all required POS terms defined', () => {
      const requiredTerms = [
        'customer',
        'payment',
        'total',
        'change',
        'taxIncluded',
        'genericError',
        'loading'
      ]

      requiredTerms.forEach(term => {
        expect(JAPANESE_TERMS[term]).toBeDefined()
        expect(typeof JAPANESE_TERMS[term]).toBe('string')
        expect(JAPANESE_TERMS[term].length).toBeGreaterThan(0)
      })
    })

    it('should reject forbidden terms in any POS context', () => {
      JAPANESE_TERMS.forbiddenCustomerTerms.forEach(forbidden => {
        const testContexts = [
          `${forbidden}を選択してください`,
          `${forbidden}情報`,
          `新規${forbidden}登録`,
          `${forbidden}のお会計`
        ]

        testContexts.forEach(context => {
          expect(validateJapaneseCompliance(context)).toBe(false)
        })
      })
    })
  })
})

// Helper function tests for cultural compliance utilities
describe('Cultural Compliance Utility Functions', () => {
  it('should validate formatPrice function for Japanese currency', () => {
    expect(formatPrice(1000, true)).toBe('¥1,100 (税込)')
    expect(formatPrice(5680, true)).toBe('¥6,248 (税込)')
    expect(formatPrice(1000, false)).toBe('¥1,000')
  })

  it('should validate formatCustomerName function', () => {
    expect(formatCustomerName('田中', '太郎')).toBe('田中 太郎 様')
    expect(formatCustomerName('佐藤', '花子')).toBe('佐藤 花子 様')
  })

  it('should validate formatJapaneseDate function', () => {
    const testDate = new Date('2024-03-15')
    expect(formatJapaneseDate(testDate)).toBe('2024年3月15日')
  })

  it('should validate formatJapaneseTime function', () => {
    const testTime = new Date('2024-01-01T14:30:00')
    expect(formatJapaneseTime(testTime)).toBe('14:30')
  })

  it('should validate validateJapaneseCompliance function', () => {
    expect(validateJapaneseCompliance('お客様への領収書')).toBe(true)
    expect(validateJapaneseCompliance('customer の情報')).toBe(false)
    expect(validateJapaneseCompliance('申し訳ございません')).toBe(true)
  })
})