/**
 * Japanese Cultural Compliance Automation Tests
 * =============================================
 * 
 * Comprehensive validation of Japanese cultural requirements:
 * - Customer terminology validation (お客様 only)
 * - Currency formatting (¥X,XXX (税込))
 * - Date formatting (YYYY年MM月DD日)
 * - Error message politeness (keigo forms)
 * - Loading state terminology
 * - Form validation messages
 * - Navigation and UI text compliance
 */

import { test, expect } from '@playwright/test'
import { 
  loginAsOwner,
  validateCustomerTerminology,
  validateCurrencyFormatting,
  validateDateFormatting,
  validateLoadingStates,
  validateErrorMessages,
  JAPANESE_COMPLIANCE,
  cleanupTestData
} from '../test-utils/test-helpers'

test.describe('Cultural Compliance - Customer Terminology', () => {
  
  test.beforeEach(async ({ page }) => {
    await cleanupTestData(page)
  })

  test('CULTURAL-001: All customer references use お客様', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test main client management page
    await page.goto('/clients')
    
    const pageContent = await page.content()
    
    // Check for forbidden terms
    JAPANESE_COMPLIANCE.forbiddenTerms.forEach(term => {
      expect(pageContent.toLowerCase()).not.toContain(term.toLowerCase())
    })
    
    // Verify page header uses correct terminology
    await expect(page.locator('h1')).toContainText('お客様')
    
    // Check navigation labels
    await expect(page.locator('[data-testid="sidebar-clients"]')).toContainText('お客様')
    
    // Verify customer names end with 様
    const customerNames = page.locator('[data-testid="customer-name"]')
    const count = await customerNames.count()
    
    if (count > 0) {
      for (let i = 0; i < count; i++) {
        const nameText = await customerNames.nth(i).textContent()
        expect(nameText).toMatch(/様$/)
      }
    }
    
    // Test add customer form
    await page.click('[data-testid="add-customer-button"]')
    await expect(page.locator('[data-testid="form-title"]')).toContainText('お客様')
    
    // Verify form labels
    await expect(page.locator('[data-testid="family-name-label"]')).toContainText('姓')
    await expect(page.locator('[data-testid="given-name-label"]')).toContainText('名')
  })

  test('CULTURAL-002: Search and filter terminology compliance', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients')
    
    // Check search placeholder
    const searchInput = page.locator('[data-testid="search-input"]')
    const placeholder = await searchInput.getAttribute('placeholder')
    expect(placeholder).toContain('お客様')
    expect(placeholder).not.toMatch(/customer|client|user/i)
    
    // Test search results terminology
    await searchInput.fill('田中')
    await page.waitForSelector('[data-testid="search-results"]')
    
    const searchResultsContent = await page.locator('[data-testid="search-results"]').textContent()
    expect(searchResultsContent).not.toMatch(/customer|client|user/i)
    
    // Check filter labels
    const filterLabels = page.locator('[data-testid^="filter-"]')
    const filterCount = await filterLabels.count()
    
    for (let i = 0; i < filterCount; i++) {
      const filterText = await filterLabels.nth(i).textContent()
      if (filterText && filterText.includes('customer')) {
        throw new Error(`Found forbidden term 'customer' in filter: ${filterText}`)
      }
    }
  })

  test('CULTURAL-003: Reports and analytics terminology', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/customer-lifecycle')
    
    // Verify report title
    await expect(page.locator('h1')).toContainText('お客様ライフサイクル')
    
    // Check report sections
    const reportSections = [
      '[data-testid="new-customers"]',
      '[data-testid="regular-customers"]',
      '[data-testid="at-risk-customers"]',
    ]
    
    for (const section of reportSections) {
      const sectionElement = page.locator(section)
      if (await sectionElement.count() > 0) {
        const sectionText = await sectionElement.textContent()
        expect(sectionText).toContain('お客様')
        expect(sectionText).not.toMatch(/customer|client|user/i)
      }
    }
    
    // Test export functionality terminology
    if (await page.locator('[data-testid="export-button"]').count() > 0) {
      await page.click('[data-testid="export-button"]')
      
      const exportDialog = page.locator('[data-testid="export-dialog"]')
      if (await exportDialog.count() > 0) {
        const exportText = await exportDialog.textContent()
        expect(exportText).toContain('お客様')
        expect(exportText).not.toMatch(/customer|client|user/i)
      }
    }
  })
})

test.describe('Cultural Compliance - Currency Formatting', () => {
  
  test('CULTURAL-004: Price formatting with tax indication', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/services')
    
    // Check service price formatting
    const priceElements = page.locator('[data-testid*="price"]')
    const priceCount = await priceElements.count()
    
    if (priceCount > 0) {
      for (let i = 0; i < priceCount; i++) {
        const priceText = await priceElements.nth(i).textContent()
        if (priceText && priceText.includes('¥')) {
          // Should match format: ¥X,XXX (税込)
          expect(priceText).toMatch(/¥[\d,]+ \(税込\)/)
        }
      }
    }
    
    // Test service creation form
    await page.click('[data-testid="add-service-button"]')
    await page.fill('[data-testid="service-name-input"]', 'テストサービス')
    await page.fill('[data-testid="service-price-input"]', '5000')
    
    // Verify price preview formatting
    const pricePreview = page.locator('[data-testid="price-preview"]')
    if (await pricePreview.count() > 0) {
      await expect(pricePreview).toContainText('¥5,000 (税込)')
    }
  })

  test('CULTURAL-005: Transaction and payment formatting', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    
    // Check revenue formatting in reports
    const revenueElements = page.locator('[data-testid*="revenue"], [data-testid*="total"]')
    const revenueCount = await revenueElements.count()
    
    for (let i = 0; i < revenueCount; i++) {
      const revenueText = await revenueElements.nth(i).textContent()
      if (revenueText && revenueText.includes('¥')) {
        expect(revenueText).toMatch(/¥[\d,]+/)
        
        // Check for tax indication where appropriate
        if (revenueText.includes('(')) {
          expect(revenueText).toContain('税込')
        }
      }
    }
    
    // Test chart tooltips if present
    const charts = page.locator('[data-testid*="chart"]')
    if (await charts.count() > 0) {
      await charts.first().hover()
      
      const tooltip = page.locator('[data-testid="chart-tooltip"]')
      if (await tooltip.count() > 0) {
        const tooltipText = await tooltip.textContent()
        if (tooltipText && tooltipText.includes('¥')) {
          expect(tooltipText).toMatch(/¥[\d,]+/)
        }
      }
    }
  })

  test('CULTURAL-006: Inventory and product pricing', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/inventory')
    
    // Check product price displays
    const productCards = page.locator('[data-testid="product-card"]')
    const productCount = await productCards.count()
    
    for (let i = 0; i < productCount; i++) {
      const productCard = productCards.nth(i)
      const priceElement = productCard.locator('[data-testid*="price"]')
      
      if (await priceElement.count() > 0) {
        const priceText = await priceElement.textContent()
        if (priceText && priceText.includes('¥')) {
          expect(priceText).toMatch(/¥[\d,]+ \(税込\)/)
        }
      }
    }
    
    // Test product creation form
    if (await page.locator('[data-testid="add-product-button"]').count() > 0) {
      await page.click('[data-testid="add-product-button"]')
      await page.fill('[data-testid="product-name-input"]', 'テスト商品')
      await page.fill('[data-testid="product-price-input"]', '2500')
      
      // Check calculated price display
      const calculatedPrice = page.locator('[data-testid="calculated-price"]')
      if (await calculatedPrice.count() > 0) {
        await expect(calculatedPrice).toContainText('¥2,500 (税込)')
      }
    }
  })
})

test.describe('Cultural Compliance - Date and Time Formatting', () => {
  
  test('CULTURAL-007: Japanese date format validation', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    
    // Check date pickers
    const datePickers = page.locator('[data-testid*="date"]')
    const dateCount = await datePickers.count()
    
    for (let i = 0; i < dateCount; i++) {
      const dateElement = datePickers.nth(i)
      const dateText = await dateElement.textContent()
      
      if (dateText && dateText.includes('年')) {
        expect(dateText).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/)
      }
    }
    
    // Test date range selector
    if (await page.locator('[data-testid="date-range-selector"]').count() > 0) {
      await page.click('[data-testid="date-range-selector"]')
      
      const dateRangeText = page.locator('[data-testid="selected-date-range"]')
      if (await dateRangeText.count() > 0) {
        const rangeText = await dateRangeText.textContent()
        if (rangeText && rangeText.includes('年')) {
          expect(rangeText).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/)
          expect(rangeText).toContain('～') // Japanese date range separator
        }
      }
    }
  })

  test('CULTURAL-008: Appointment and schedule date formatting', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/appointments')
    
    // Check calendar date displays
    const calendarDates = page.locator('[data-testid*="calendar-date"]')
    const calendarCount = await calendarDates.count()
    
    for (let i = 0; i < Math.min(calendarCount, 5); i++) {
      const dateElement = calendarDates.nth(i)
      const dateText = await dateElement.textContent()
      
      if (dateText && (dateText.includes('月') || dateText.includes('日'))) {
        expect(dateText).toMatch(/\d{1,2}月|\d{1,2}日/)
      }
    }
    
    // Test appointment details
    const appointmentCards = page.locator('[data-testid="appointment-card"]')
    if (await appointmentCards.count() > 0) {
      const firstAppointment = appointmentCards.first()
      const appointmentDate = firstAppointment.locator('[data-testid*="date"]')
      
      if (await appointmentDate.count() > 0) {
        const dateText = await appointmentDate.textContent()
        if (dateText && dateText.includes('年')) {
          expect(dateText).toMatch(/\d{4}年\d{1,2}月\d{1,2}日/)
        }
      }
    }
  })

  test('CULTURAL-009: Time format validation', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/appointments')
    
    // Check time displays in appointments
    const timeElements = page.locator('[data-testid*="time"]')
    const timeCount = await timeElements.count()
    
    for (let i = 0; i < timeCount; i++) {
      const timeElement = timeElements.nth(i)
      const timeText = await timeElement.textContent()
      
      if (timeText && timeText.includes(':')) {
        // Should use 24-hour format HH:MM
        expect(timeText).toMatch(/\d{1,2}:\d{2}/)
        // Should not use AM/PM
        expect(timeText).not.toMatch(/AM|PM|am|pm/)
      }
    }
  })
})

test.describe('Cultural Compliance - Error Messages and UI Text', () => {
  
  test('CULTURAL-010: Error message politeness validation', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients/new')
    
    // Test form validation errors
    await page.click('[data-testid="save-button"]') // Submit empty form
    
    const errorMessages = page.locator('[data-testid*="error"], .error')
    const errorCount = await errorMessages.count()
    
    for (let i = 0; i < errorCount; i++) {
      const errorText = await errorMessages.nth(i).textContent()
      if (errorText) {
        // Should use polite forms
        expect(errorText).toMatch(/してください$|が必要です$|してください。$/)
        // Should not use harsh imperative forms
        expect(errorText).not.toMatch(/しろ$|だめ$|ダメ$/)
      }
    }
    
    // Test network error simulation
    await page.route('/api/clients', route => {
      route.abort('failed')
    })
    
    await page.fill('[data-testid="family-name-input"]', '田中')
    await page.fill('[data-testid="given-name-input"]', '太郎')
    await page.click('[data-testid="save-button"]')
    
    const networkError = page.locator('[data-testid="network-error"]')
    if (await networkError.count() > 0) {
      await expect(networkError).toContainText('申し訳ございません')
    }
  })

  test('CULTURAL-011: Loading state terminology', async ({ page }) => {
    await loginAsOwner(page)
    
    // Check loading indicators
    await page.goto('/reports/daily-sales')
    
    // Look for loading text during initial load
    const loadingElements = page.locator('[data-testid*="loading"], .loading')
    const loadingCount = await loadingElements.count()
    
    for (let i = 0; i < loadingCount; i++) {
      const loadingText = await loadingElements.nth(i).textContent()
      if (loadingText && loadingText.includes('読み込み')) {
        expect(loadingText).toContain('読み込み中')
        expect(loadingText).not.toMatch(/loading|Loading/i)
      }
    }
    
    // Test search loading state
    await page.goto('/clients')
    await page.fill('[data-testid="search-input"]', '田中')
    
    // Check for search loading indicator
    const searchLoading = page.locator('[data-testid="search-loading"]')
    if (await searchLoading.count() > 0) {
      const searchLoadingText = await searchLoading.textContent()
      expect(searchLoadingText).toContain('検索中')
    }
  })

  test('CULTURAL-012: Success message validation', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients/new')
    
    // Create successful form submission
    await page.fill('[data-testid="family-name-input"]', '成功')
    await page.fill('[data-testid="given-name-input"]', 'テスト')
    await page.fill('[data-testid="phone-input"]', '09012345678')
    await page.click('[data-testid="save-button"]')
    
    // Check success message
    const successMessage = page.locator('[data-testid="success-message"], .success')
    if (await successMessage.count() > 0) {
      const successText = await successMessage.textContent()
      
      // Should use polite completion forms
      expect(successText).toMatch(/ました$|完了$|成功$/)
      // Should contain appropriate Japanese terms
      expect(successText).toContain('お客様')
      expect(successText).not.toMatch(/customer|client|user/i)
    }
  })

  test('CULTURAL-013: Navigation and menu terminology', async ({ page }) => {
    await loginAsOwner(page)
    
    // Check main navigation
    const navItems = page.locator('[data-testid^="sidebar-"]')
    const navCount = await navItems.count()
    
    const expectedNavTerms = {
      'sidebar-dashboard': 'ダッシュボード',
      'sidebar-clients': 'お客様',
      'sidebar-appointments': '予約',
      'sidebar-inventory': '在庫',
      'sidebar-staff': 'スタッフ',
      'sidebar-reports': 'レポート',
      'sidebar-settings': '設定',
    }
    
    for (const [testId, expectedText] of Object.entries(expectedNavTerms)) {
      const navElement = page.locator(`[data-testid="${testId}"]`)
      if (await navElement.count() > 0) {
        await expect(navElement).toContainText(expectedText)
      }
    }
    
    // Check user menu
    await page.click('[data-testid="user-menu"]')
    
    const userMenuItems = page.locator('[data-testid^="user-menu-"]')
    const userMenuCount = await userMenuItems.count()
    
    for (let i = 0; i < userMenuCount; i++) {
      const menuText = await userMenuItems.nth(i).textContent()
      if (menuText) {
        // Should not contain English menu terms
        expect(menuText).not.toMatch(/profile|settings|logout/i)
      }
    }
  })
})

test.describe('Cultural Compliance - Form Validation', () => {
  
  test('CULTURAL-014: Japanese name validation rules', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients/new')
    
    // Test invalid characters in names
    await page.fill('[data-testid="family-name-input"]', 'Test123!@#')
    await page.fill('[data-testid="given-name-input"]', 'テスト')
    await page.click('[data-testid="save-button"]')
    
    const nameError = page.locator('[data-testid="family-name-error"]')
    if (await nameError.count() > 0) {
      const errorText = await nameError.textContent()
      expect(errorText).toContain('文字')
      expect(errorText).toMatch(/ひらがな|カタカナ|漢字/)
    }
    
    // Test valid Japanese names
    await page.fill('[data-testid="family-name-input"]', '田中')
    await page.fill('[data-testid="given-name-input"]', 'たろう')
    
    // Error should disappear
    if (await nameError.count() > 0) {
      await expect(nameError).not.toBeVisible()
    }
  })

  test('CULTURAL-015: Phone number format validation', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients/new')
    
    // Test invalid phone formats
    const invalidPhones = [
      '123456789',      // Too short
      '090123456789',   // Too long
      '1234567890',     // Doesn't start with 0
      'abc1234567',     // Contains letters
    ]
    
    for (const phone of invalidPhones) {
      await page.fill('[data-testid="phone-input"]', phone)
      await page.blur('[data-testid="phone-input"]') // Trigger validation
      
      const phoneError = page.locator('[data-testid="phone-error"]')
      if (await phoneError.count() > 0) {
        const errorText = await phoneError.textContent()
        expect(errorText).toContain('電話番号')
        expect(errorText).toContain('形式')
      }
    }
    
    // Test valid phone format
    await page.fill('[data-testid="phone-input"]', '09012345678')
    
    const phoneError = page.locator('[data-testid="phone-error"]')
    if (await phoneError.count() > 0) {
      await expect(phoneError).not.toBeVisible()
    }
  })

  test('CULTURAL-016: Email validation with Japanese messages', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients/new')
    
    // Test invalid email
    await page.fill('[data-testid="email-input"]', 'invalid-email')
    await page.blur('[data-testid="email-input"]')
    
    const emailError = page.locator('[data-testid="email-error"]')
    if (await emailError.count() > 0) {
      const errorText = await emailError.textContent()
      expect(errorText).toContain('メールアドレス')
      expect(errorText).toMatch(/正しい|有効な/)
    }
    
    // Test valid email
    await page.fill('[data-testid="email-input"]', 'test@example.com')
    
    if (await emailError.count() > 0) {
      await expect(emailError).not.toBeVisible()
    }
  })
})