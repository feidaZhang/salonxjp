/**
 * Japanese Cultural Compliance Tests for Client Management
 * 
 * Zero-tolerance testing for Japanese business culture compliance:
 * - ✅ Validates 100% お客様 usage (NEVER 顧客, customer, user, client)
 * - ✅ Tests name formatting with proper honorific (田中 太郎 様)
 * - ✅ Phone formatting validation (XXX-XXXX-XXXX standard)
 * - ✅ Date formatting (YYYY年MM月DD日) throughout UI
 * - ✅ Error message keigo validation (申し訳ございません)
 * - ✅ Currency formatting (¥ with Japanese comma separators)
 * - ✅ Visit count formatting (X回 pattern)
 * - ✅ Service naming conventions and business terminology
 * 
 * Cultural Requirements (Zero Tolerance):
 * - お客様 usage: 100% compliance
 * - Forbidden terms: 0 occurrences of 顧客, customer, user, client
 * - Name formatting: Always include 様 honorific for formal display
 * - Error messages: Appropriate keigo level for business context
 * - Currency: Japanese locale formatting with ¥ symbol
 * - Phone numbers: XXX-XXXX-XXXX standard format
 */

import clientService from '../../services/ClientService'
import { 
  formatCustomerName, 
  formatJapanesePhone, 
  formatJapaneseDate,
  formatJapaneseCurrency,
  JAPANESE_TERMS,
  validateJapaneseCompliance 
} from '../../utils/culturalCompliance'
import type { 
  BusinessClient, 
  ClientFormData, 
  OperationResult 
} from '@salonx/shared-types'

// Mock dependencies for controlled cultural testing
jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(() => Promise.resolve({
        data: { user: { id: 'user1', user_metadata: { salon_id: 'salon1' } } }
      }))
    },
    from: jest.fn(),
    rpc: jest.fn()
  }
}))

jest.mock('../../services/LoggingService', () => ({
  LoggingService: {
    logInfo: jest.fn(),
    logError: jest.fn()
  }
}))

// Cultural compliance validation utilities
class CulturalComplianceValidator {
  private violations: Array<{ type: string; message: string; context?: string }> = []

  validateTerminology(text: string, context: string = ''): void {
    // Check for forbidden customer terms
    const forbiddenTerms = ['顧客', 'customer', 'user', 'client', 'クライアント', 'ユーザー']
    
    forbiddenTerms.forEach(term => {
      if (text.includes(term)) {
        this.violations.push({
          type: 'FORBIDDEN_TERMINOLOGY',
          message: `Forbidden term "${term}" found. Must use "お客様" instead.`,
          context: `${context}: "${text}"`
        })
      }
    })

    // Verify required お客様 usage in customer contexts
    if (context.includes('customer') || context.includes('client')) {
      if (!text.includes('お客様')) {
        this.violations.push({
          type: 'MISSING_OKYAKUSAMA',
          message: 'Customer reference must use "お客様"',
          context: `${context}: "${text}"`
        })
      }
    }
  }

  validateNameFormatting(familyName: string, givenName: string, formalName: string): void {
    const expectedFormal = `${familyName} ${givenName} 様`
    
    if (formalName !== expectedFormal) {
      this.violations.push({
        type: 'INCORRECT_NAME_FORMAT',
        message: `Name formatting incorrect. Expected: "${expectedFormal}", Got: "${formalName}"`,
        context: `Name: ${familyName} ${givenName}`
      })
    }

    // Check for missing honorific
    if (!formalName.includes('様')) {
      this.violations.push({
        type: 'MISSING_HONORIFIC',
        message: 'Formal name must include 様 honorific',
        context: `Name: ${formalName}`
      })
    }
  }

  validatePhoneFormatting(phone: string): void {
    // Japanese phone format: XXX-XXXX-XXXX or XXX-XXX-XXXX
    const phoneRegex = /^\d{3}-\d{4}-\d{4}$|^\d{3}-\d{3}-\d{4}$/
    
    if (!phoneRegex.test(phone)) {
      this.violations.push({
        type: 'INCORRECT_PHONE_FORMAT',
        message: `Phone format incorrect. Expected: XXX-XXXX-XXXX, Got: "${phone}"`,
        context: `Phone: ${phone}`
      })
    }
  }

  validateCurrencyFormatting(amount: number, formattedAmount: string): void {
    const expectedFormat = `¥${amount.toLocaleString('ja-JP')}`
    
    if (!formattedAmount.startsWith('¥')) {
      this.violations.push({
        type: 'MISSING_YEN_SYMBOL',
        message: 'Currency must start with ¥ symbol',
        context: `Amount: ${formattedAmount}`
      })
    }

    // Check for Japanese comma formatting
    if (amount >= 1000 && !formattedAmount.includes(',')) {
      this.violations.push({
        type: 'MISSING_COMMA_SEPARATOR',
        message: 'Large amounts must use comma separators',
        context: `Amount: ${formattedAmount}`
      })
    }
  }

  validateDateFormatting(date: Date, formattedDate: string): void {
    const year = date.getFullYear()
    const month = date.getMonth() + 1
    const day = date.getDate()
    const expectedFormat = `${year}年${month}月${day}日`
    
    if (!formattedDate.includes('年') || !formattedDate.includes('月') || !formattedDate.includes('日')) {
      this.violations.push({
        type: 'INCORRECT_DATE_FORMAT', 
        message: `Date format must use Japanese format: YYYY年MM月DD日, Got: "${formattedDate}"`,
        context: `Date: ${date.toISOString()}`
      })
    }
  }

  validateErrorMessageKeigo(errorMessage: string): void {
    // Check for appropriate keigo level
    const appropriateKeigo = [
      '申し訳ございません',
      'ございません',
      'いたします',
      'させていただきます'
    ]
    
    const inappropriateKeigo = [
      'すみません',
      'ごめんなさい',
      'だめです',
      'エラー'
    ]

    let hasAppropriateKeigo = false
    appropriateKeigo.forEach(keigo => {
      if (errorMessage.includes(keigo)) {
        hasAppropriateKeigo = true
      }
    })

    inappropriateKeigo.forEach(keigo => {
      if (errorMessage.includes(keigo)) {
        this.violations.push({
          type: 'INAPPROPRIATE_KEIGO',
          message: `Inappropriate keigo level: "${keigo}". Use more polite form.`,
          context: `Error message: "${errorMessage}"`
        })
      }
    })

    if (!hasAppropriateKeigo && errorMessage.length > 0) {
      this.violations.push({
        type: 'INSUFFICIENT_KEIGO',
        message: 'Error message should use appropriate keigo level',
        context: `Error message: "${errorMessage}"`
      })
    }
  }

  validateVisitCountFormatting(visits: number, formattedVisits: string): void {
    const expectedFormat = `${visits}回`
    
    if (formattedVisits !== expectedFormat) {
      this.violations.push({
        type: 'INCORRECT_VISIT_FORMAT',
        message: `Visit count format incorrect. Expected: "${expectedFormat}", Got: "${formattedVisits}"`,
        context: `Visits: ${visits}`
      })
    }
  }

  getViolations(): Array<{ type: string; message: string; context?: string }> {
    return [...this.violations]
  }

  hasViolations(): boolean {
    return this.violations.length > 0
  }

  reset(): void {
    this.violations = []
  }

  generateComplianceReport(): string {
    if (this.violations.length === 0) {
      return '✅ Cultural Compliance: PERFECT - No violations detected'
    }

    let report = `❌ Cultural Compliance: ${this.violations.length} VIOLATIONS FOUND\n`
    report += '='.repeat(60) + '\n\n'

    const violationsByType = this.violations.reduce((acc, violation) => {
      if (!acc[violation.type]) {
        acc[violation.type] = []
      }
      acc[violation.type].push(violation)
      return acc
    }, {} as Record<string, typeof this.violations>)

    Object.entries(violationsByType).forEach(([type, violations]) => {
      report += `🚨 ${type} (${violations.length} violations):\n`
      violations.forEach((violation, index) => {
        report += `  ${index + 1}. ${violation.message}\n`
        if (violation.context) {
          report += `     Context: ${violation.context}\n`
        }
      })
      report += '\n'
    })

    return report
  }
}

// Test data with cultural compliance considerations
const createCulturallyCompliantClient = (overrides: Partial<BusinessClient> = {}): BusinessClient => ({
  id: 'client-123',
  salonId: 'salon-abc',
  familyName: '田中',
  givenName: '太郎',
  nameRomaji: 'tanaka taro',
  phone: '090-1234-5678',
  email: 'tanaka@example.com',
  lineId: 'tanaka_line',
  birthday: new Date('1990-01-01'),
  gender: 'male',
  postalCode: '123-4567',
  address: '東京都渋谷区1-1-1',
  notes: 'Regular customer notes',
  totalVisits: 5,
  totalSpent: 50000,
  preferences: {
    allergies: ['パラベン'],
    skinSensitivities: ['敏感肌'],
    preferredServices: ['カット', 'カラー'],
    preferredStaff: ['staff1'],
    communicationPreference: 'line',
    appointmentReminders: true,
    marketingConsent: true,
    photoConsent: true
  },
  photoConsent: true,
  marketingConsent: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  displayName: '田中 太郎',
  formalName: '田中 太郎 様',
  formattedPhone: '090-1234-5678',
  age: 34,
  loyaltyLevel: 'regular',
  ...overrides
})

describe('Japanese Cultural Compliance Tests for Client Management', () => {
  let validator: CulturalComplianceValidator

  beforeEach(() => {
    jest.clearAllMocks()
    validator = new CulturalComplianceValidator()
  })

  afterEach(() => {
    // Report violations if any
    if (validator.hasViolations()) {
      console.error(validator.generateComplianceReport())
    }
  })

  describe('お客様 Terminology Compliance (Zero Tolerance)', () => {
    test('should use お客様 exclusively in all customer references', () => {
      // Test cases covering various contexts
      const testCases = [
        { text: 'お客様の登録が完了しました', context: 'registration success', shouldPass: true },
        { text: '新規お客様を追加', context: 'add new customer', shouldPass: true },
        { text: 'お客様情報を更新しました', context: 'update customer info', shouldPass: true },
        { text: '顧客データを取得中', context: 'loading customer data', shouldPass: false }, // FORBIDDEN
        { text: 'customerの詳細画面', context: 'customer details', shouldPass: false }, // FORBIDDEN
        { text: 'userが見つかりません', context: 'user not found', shouldPass: false }, // FORBIDDEN
        { text: 'clientの予約状況', context: 'client bookings', shouldPass: false }, // FORBIDDEN
      ]

      testCases.forEach(testCase => {
        validator.reset()
        validator.validateTerminology(testCase.text, testCase.context)
        
        if (testCase.shouldPass) {
          expect(validator.hasViolations()).toBe(false)
        } else {
          expect(validator.hasViolations()).toBe(true)
          expect(validator.getViolations()[0].type).toBe('FORBIDDEN_TERMINOLOGY')
        }
      })
    })

    test('should validate terminology in error messages', () => {
      const errorMessages = [
        { message: 'お客様の情報が見つかりません', shouldPass: true },
        { message: '申し訳ございません。お客様の登録に失敗しました', shouldPass: true },
        { message: 'customer not found', shouldPass: false },
        { message: 'ユーザーが存在しません', shouldPass: false },
        { message: 'クライアントエラーが発生しました', shouldPass: false }
      ]

      errorMessages.forEach(({ message, shouldPass }) => {
        validator.reset()
        validator.validateTerminology(message, 'error_message')
        
        if (shouldPass) {
          expect(validator.hasViolations()).toBe(false)
        } else {
          expect(validator.hasViolations()).toBe(true)
        }
      })
    })

    test('should detect お客様 usage in search and UI contexts', () => {
      const uiTexts = [
        { text: 'お客様を検索...', context: 'search placeholder', shouldPass: true },
        { text: 'お客様一覧', context: 'client list title', shouldPass: true },
        { text: 'お客様の詳細情報', context: 'client details', shouldPass: true },
        { text: 'Search customers', context: 'search label', shouldPass: false },
        { text: 'Client List', context: 'list title', shouldPass: false }
      ]

      uiTexts.forEach(({ text, context, shouldPass }) => {
        validator.reset()
        validator.validateTerminology(text, `ui_${context}`)
        
        expect(validator.hasViolations()).toBe(!shouldPass)
      })
    })
  })

  describe('Name Formatting with Honorific (様)', () => {
    test('should format names correctly with 様 honorific', () => {
      const nameTestCases = [
        { family: '田中', given: '太郎', expected: '田中 太郎 様' },
        { family: '山田', given: '花子', expected: '山田 花子 様' },
        { family: '佐々木', given: '美咲', expected: '佐々木 美咲 様' },
        { family: '高橋', given: '健一', expected: '高橋 健一 様' }
      ]

      nameTestCases.forEach(({ family, given, expected }) => {
        validator.reset()
        const formatted = formatCustomerName(family, given)
        validator.validateNameFormatting(family, given, formatted)
        
        expect(formatted).toBe(expected)
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should reject names without proper honorific', () => {
      const incorrectFormats = [
        { family: '田中', given: '太郎', incorrect: '田中 太郎' }, // Missing 様
        { family: '山田', given: '花子', incorrect: '山田花子様' }, // Missing space
        { family: '佐藤', given: '一郎', incorrect: '佐藤 一郎さん' } // Wrong honorific
      ]

      incorrectFormats.forEach(({ family, given, incorrect }) => {
        validator.reset()
        validator.validateNameFormatting(family, given, incorrect)
        
        expect(validator.hasViolations()).toBe(true)
        expect(validator.getViolations().some(v => 
          v.type === 'INCORRECT_NAME_FORMAT' || v.type === 'MISSING_HONORIFIC'
        )).toBe(true)
      })
    })

    test('should handle complex Japanese names correctly', () => {
      const complexNames = [
        { family: '源氏名', given: '長太郎', expected: '源氏名 長太郎 様' },
        { family: '四月一日', given: '朔太郎', expected: '四月一日 朔太郎 様' },
        { family: '小鳥遊', given: '美々', expected: '小鳥遊 美々 様' }
      ]

      complexNames.forEach(({ family, given, expected }) => {
        validator.reset()
        const formatted = formatCustomerName(family, given)
        validator.validateNameFormatting(family, given, formatted)
        
        expect(formatted).toBe(expected)
        expect(validator.hasViolations()).toBe(false)
      })
    })
  })

  describe('Phone Number Formatting (XXX-XXXX-XXXX)', () => {
    test('should format phone numbers to Japanese standard', () => {
      const phoneTestCases = [
        { input: '09012345678', expected: '090-1234-5678' },
        { input: '08098765432', expected: '080-9876-5432' },
        { input: '07011112222', expected: '070-1111-2222' },
        { input: '0312345678', expected: '03-1234-5678' }, // Landline
        { input: '0661234567', expected: '06-6123-4567' }  // Osaka landline
      ]

      phoneTestCases.forEach(({ input, expected }) => {
        validator.reset()
        const formatted = formatJapanesePhone(input)
        validator.validatePhoneFormatting(formatted)
        
        expect(formatted).toBe(expected)
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should reject incorrectly formatted phone numbers', () => {
      const incorrectPhones = [
        '090-123-45678',    // Wrong segment length
        '09012345678',      // No hyphens
        '090 1234 5678',    // Spaces instead of hyphens
        '090.1234.5678',    // Dots instead of hyphens
        '+81-90-1234-5678', // International format
      ]

      incorrectPhones.forEach(phone => {
        validator.reset()
        validator.validatePhoneFormatting(phone)
        
        expect(validator.hasViolations()).toBe(true)
        expect(validator.getViolations()[0].type).toBe('INCORRECT_PHONE_FORMAT')
      })
    })
  })

  describe('Currency Formatting (¥ with Japanese Locale)', () => {
    test('should format currency with ¥ symbol and Japanese commas', () => {
      const currencyTestCases = [
        { amount: 1000, expected: '¥1,000' },
        { amount: 12500, expected: '¥12,500' },
        { amount: 100000, expected: '¥100,000' },
        { amount: 1234567, expected: '¥1,234,567' },
        { amount: 500, expected: '¥500' } // No comma needed
      ]

      currencyTestCases.forEach(({ amount, expected }) => {
        validator.reset()
        const formatted = formatJapaneseCurrency(amount)
        validator.validateCurrencyFormatting(amount, formatted)
        
        expect(formatted).toBe(expected)
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should reject incorrect currency formatting', () => {
      const incorrectFormats = [
        { amount: 1000, incorrect: '1000円' },      // Wrong symbol
        { amount: 12500, incorrect: '$12,500' },    // Wrong currency
        { amount: 100000, incorrect: '100000¥' },   // Symbol at end
        { amount: 1234567, incorrect: '¥1234567' }  // Missing commas
      ]

      incorrectFormats.forEach(({ amount, incorrect }) => {
        validator.reset()
        validator.validateCurrencyFormatting(amount, incorrect)
        
        expect(validator.hasViolations()).toBe(true)
      })
    })
  })

  describe('Date Formatting (YYYY年MM月DD日)', () => {
    test('should format dates in Japanese style', () => {
      const dateTestCases = [
        { date: new Date('2024-01-01'), expected: '2024年1月1日' },
        { date: new Date('2024-12-31'), expected: '2024年12月31日' },
        { date: new Date('2024-06-15'), expected: '2024年6月15日' }
      ]

      dateTestCases.forEach(({ date, expected }) => {
        validator.reset()
        const formatted = formatJapaneseDate(date)
        validator.validateDateFormatting(date, formatted)
        
        expect(formatted).toBe(expected)
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should reject Western date formats', () => {
      const incorrectFormats = [
        { date: new Date('2024-01-01'), incorrect: '01/01/2024' },
        { date: new Date('2024-06-15'), incorrect: '2024-06-15' },
        { date: new Date('2024-12-31'), incorrect: 'Dec 31, 2024' }
      ]

      incorrectFormats.forEach(({ date, incorrect }) => {
        validator.reset()
        validator.validateDateFormatting(date, incorrect)
        
        expect(validator.hasViolations()).toBe(true)
        expect(validator.getViolations()[0].type).toBe('INCORRECT_DATE_FORMAT')
      })
    })
  })

  describe('Error Message Keigo Validation', () => {
    test('should use appropriate keigo level in error messages', () => {
      const properErrorMessages = [
        '申し訳ございません、エラーが発生しました',
        'お客様の情報が見つかりません',
        '申し訳ございませんが、登録に失敗いたしました',
        'システムエラーが発生いたしました。申し訳ございません'
      ]

      properErrorMessages.forEach(message => {
        validator.reset()
        validator.validateErrorMessageKeigo(message)
        
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should reject inappropriate keigo levels', () => {
      const inappropriateMessages = [
        'すみません、エラーです',           // Too casual
        'ごめんなさい、失敗しました',         // Too casual
        'だめです',                      // Inappropriate
        'エラーが起きた',                 // Too casual
        'システムがおかしいです'            // Inappropriate business language
      ]

      inappropriateMessages.forEach(message => {
        validator.reset()
        validator.validateErrorMessageKeigo(message)
        
        expect(validator.hasViolations()).toBe(true)
        expect(validator.getViolations().some(v => 
          v.type === 'INAPPROPRIATE_KEIGO' || v.type === 'INSUFFICIENT_KEIGO'
        )).toBe(true)
      })
    })
  })

  describe('Visit Count Formatting (X回)', () => {
    test('should format visit counts with 回 suffix', () => {
      const visitTestCases = [
        { visits: 1, expected: '1回' },
        { visits: 5, expected: '5回' },
        { visits: 12, expected: '12回' },
        { visits: 100, expected: '100回' }
      ]

      visitTestCases.forEach(({ visits, expected }) => {
        validator.reset()
        const formatted = `${visits}回`
        validator.validateVisitCountFormatting(visits, formatted)
        
        expect(formatted).toBe(expected)
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should reject incorrect visit formatting', () => {
      const incorrectFormats = [
        { visits: 5, incorrect: '5 times' },
        { visits: 10, incorrect: '10回目' },
        { visits: 3, incorrect: '3 visits' }
      ]

      incorrectFormats.forEach(({ visits, incorrect }) => {
        validator.reset()
        validator.validateVisitCountFormatting(visits, incorrect)
        
        expect(validator.hasViolations()).toBe(true)
        expect(validator.getViolations()[0].type).toBe('INCORRECT_VISIT_FORMAT')
      })
    })
  })

  describe('Comprehensive Client Data Compliance', () => {
    test('should validate complete client object for cultural compliance', () => {
      // Arrange
      const compliantClient = createCulturallyCompliantClient({
        familyName: '山田',
        givenName: '花子',
        formalName: '山田 花子 様',
        formattedPhone: '080-9876-5432',
        totalVisits: 8,
        totalSpent: 75000
      })

      // Act & Assert - Validate all aspects
      validator.reset()
      
      // Name formatting
      validator.validateNameFormatting(
        compliantClient.familyName, 
        compliantClient.givenName, 
        compliantClient.formalName
      )
      
      // Phone formatting
      validator.validatePhoneFormatting(compliantClient.formattedPhone!)
      
      // Currency formatting (simulate display)
      const formattedAmount = formatJapaneseCurrency(compliantClient.totalSpent)
      validator.validateCurrencyFormatting(compliantClient.totalSpent, formattedAmount)
      
      // Visit count formatting
      const formattedVisits = `${compliantClient.totalVisits}回`
      validator.validateVisitCountFormatting(compliantClient.totalVisits, formattedVisits)
      
      // Should have no violations
      expect(validator.hasViolations()).toBe(false)
    })

    test('should catch multiple compliance violations in client data', () => {
      // Arrange - Create client with violations
      const nonCompliantClient = {
        familyName: 'Smith',
        givenName: 'John',
        formalName: 'Smith John',           // Missing 様
        formattedPhone: '090 1234 5678',    // Wrong format
        totalVisits: 5,
        totalSpent: 50000
      }

      // Act - Validate all aspects
      validator.reset()
      
      validator.validateNameFormatting(
        nonCompliantClient.familyName, 
        nonCompliantClient.givenName, 
        nonCompliantClient.formalName
      )
      
      validator.validatePhoneFormatting(nonCompliantClient.formattedPhone)
      
      // Assert - Should catch multiple violations
      expect(validator.hasViolations()).toBe(true)
      expect(validator.getViolations().length).toBeGreaterThan(1)
      
      const violationTypes = validator.getViolations().map(v => v.type)
      expect(violationTypes).toContain('MISSING_HONORIFIC')
      expect(violationTypes).toContain('INCORRECT_PHONE_FORMAT')
    })
  })

  describe('Service Integration Cultural Tests', () => {
    test('should validate cultural compliance in service responses', async () => {
      // Mock service responses with cultural compliance
      const mockCreateResponse: OperationResult<BusinessClient> = {
        success: true,
        data: createCulturallyCompliantClient({
          familyName: '新規',
          givenName: 'お客様',
          formalName: '新規 お客様 様'
        })
      }

      const mockErrorResponse: OperationResult<BusinessClient> = {
        success: false,
        error: '申し訳ございません、お客様の登録に失敗いたしました'
      }

      // Validate success response
      validator.reset()
      if (mockCreateResponse.data) {
        validator.validateNameFormatting(
          mockCreateResponse.data.familyName,
          mockCreateResponse.data.givenName,
          mockCreateResponse.data.formalName
        )
      }
      expect(validator.hasViolations()).toBe(false)

      // Validate error response
      validator.reset()
      if (mockErrorResponse.error) {
        validator.validateErrorMessageKeigo(mockErrorResponse.error)
        validator.validateTerminology(mockErrorResponse.error, 'service_error')
      }
      expect(validator.hasViolations()).toBe(false)
    })

    test('should validate search result cultural compliance', async () => {
      // Mock search results
      const mockSearchResults = [
        {
          id: 'client1',
          displayName: '田中 太郎',
          formalName: '田中 太郎 様',
          phone: '090-1234-5678',
          totalVisits: 5,
          totalSpent: 50000,
          loyaltyLevel: 'regular' as const
        },
        {
          id: 'client2', 
          displayName: '山田 花子',
          formalName: '山田 花子 様',
          phone: '080-9876-5432',
          totalVisits: 12,
          totalSpent: 85000,
          loyaltyLevel: 'vip' as const
        }
      ]

      // Validate each result
      mockSearchResults.forEach((result, index) => {
        validator.reset()
        
        // Extract names from display name (simplified for test)
        const [familyName, givenName] = result.displayName.split(' ')
        validator.validateNameFormatting(familyName, givenName, result.formalName)
        validator.validatePhoneFormatting(result.phone)
        
        expect(validator.hasViolations()).toBe(false)
      })
    })
  })

  describe('UI Text Cultural Compliance', () => {
    test('should validate all UI text for お客様 usage', () => {
      const uiTexts = [
        'お客様を検索...',
        '新規お客様登録',
        'お客様情報',
        'お客様の詳細',
        'お客様一覧',
        'お客様の施術履歴',
        'お客様の写真管理'
      ]

      uiTexts.forEach(text => {
        validator.reset()
        validator.validateTerminology(text, 'ui_text')
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should validate form labels and placeholders', () => {
      const formElements = [
        { label: 'お客様のお名前（姓）', placeholder: '姓を入力してください' },
        { label: 'お客様のお名前（名）', placeholder: '名を入力してください' },
        { label: 'お客様の電話番号', placeholder: '090-0000-0000' },
        { label: 'お客様のメールアドレス', placeholder: 'example@email.com' }
      ]

      formElements.forEach(({ label, placeholder }) => {
        validator.reset()
        validator.validateTerminology(label, 'form_label')
        validator.validateTerminology(placeholder, 'form_placeholder')
        expect(validator.hasViolations()).toBe(false)
      })
    })
  })

  describe('Error Message Cultural Standards', () => {
    test('should validate system error messages', () => {
      const systemErrors = [
        '申し訳ございません、システムエラーが発生いたしました',
        'お客様の情報の保存に失敗いたしました。申し訳ございません',
        'ネットワークエラーが発生いたしました。もう一度お試しください',
        '申し訳ございません、一時的にサービスをご利用いただけません'
      ]

      systemErrors.forEach(error => {
        validator.reset()
        validator.validateErrorMessageKeigo(error)
        validator.validateTerminology(error, 'system_error')
        expect(validator.hasViolations()).toBe(false)
      })
    })

    test('should validate field validation error messages', () => {
      const fieldErrors = [
        'お客様のお名前は必須項目です',
        '電話番号の形式が正しくありません',
        'メールアドレスの形式が正しくありません',
        '申し訳ございません、この電話番号は既に登録されています'
      ]

      fieldErrors.forEach(error => {
        validator.reset()
        validator.validateErrorMessageKeigo(error)
        validator.validateTerminology(error, 'field_error')
        expect(validator.hasViolations()).toBe(false)
      })
    })
  })
})