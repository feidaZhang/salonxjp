/**
 * Test Helper Functions for SalonX Admin E2E Tests
 * =================================================
 * 
 * Reusable utilities for:
 * - Authentication and user management
 * - Japanese cultural compliance validation
 * - Performance measurement
 * - Data generation and cleanup
 * - Page object model helpers
 */

import { Page, expect, Locator } from '@playwright/test'

// Test user credentials
export const TEST_USERS = {
  owner: {
    email: 'owner@salonx-test.com',
    password: 'TestPassword123!',
    role: 'owner',
    salonId: 'salon-test-123',
  },
  manager: {
    email: 'manager@salonx-test.com',
    password: 'TestPassword123!',
    role: 'manager',
    salonId: 'salon-test-123',
  },
  staff: {
    email: 'staff@salonx-test.com',
    password: 'TestPassword123!',
    role: 'staff',
    salonId: 'salon-test-123',
  },
  owner2: {
    email: 'owner2@salonx-test.com',
    password: 'TestPassword123!',
    role: 'owner',
    salonId: 'salon-test-456',
  },
}

// Japanese cultural compliance constants
export const JAPANESE_COMPLIANCE = {
  customerTerm: 'お客様',
  forbiddenTerms: ['customer', 'client', 'user', 'guest', '顧客'],
  currencyFormat: /¥[\d,]+ \(税込\)/,
  dateFormat: /\d{4}年\d{1,2}月\d{1,2}日/,
  loadingText: '読み込み中',
  errorText: '申し訳ございません',
  taxIncluded: '税込',
}

// Performance thresholds
export const PERFORMANCE_TARGETS = {
  pageLoad: 2000,      // 2 seconds
  searchResponse: 200,  // 200ms
  exportGeneration: 5000, // 5 seconds
  realtimeSync: 1000,   // 1 second
  webVitals: {
    LCP: 2500,  // Largest Contentful Paint
    FID: 100,   // First Input Delay
    CLS: 0.1,   // Cumulative Layout Shift
  },
}

/**
 * Authentication Helpers
 */

export async function loginAsOwner(page: Page): Promise<void> {
  await loginAsUser(page, TEST_USERS.owner)
}

export async function loginAsManager(page: Page): Promise<void> {
  await loginAsUser(page, TEST_USERS.manager)
}

export async function loginAsStaff(page: Page): Promise<void> {
  await loginAsUser(page, TEST_USERS.staff)
}

export async function loginAsUser(page: Page, user: typeof TEST_USERS.owner): Promise<void> {
  await page.goto('/login')
  
  // Fill login form
  await page.fill('[data-testid="email-input"]', user.email)
  await page.fill('[data-testid="password-input"]', user.password)
  
  // Submit and verify redirect
  await page.click('[data-testid="login-button"]')
  await expect(page).toHaveURL('/dashboard')
  
  // Verify user is properly authenticated
  await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
}

export async function logout(page: Page): Promise<void> {
  await page.click('[data-testid="user-menu"]')
  await page.click('[data-testid="logout-button"]')
  await expect(page).toHaveURL('/login')
}

/**
 * Navigation Helpers
 */

export async function navigateToReports(page: Page): Promise<void> {
  await page.click('[data-testid="sidebar-reports"]')
  await expect(page).toHaveURL('/reports')
  await expect(page.locator('h1')).toContainText('レポート')
}

export async function navigateToClients(page: Page): Promise<void> {
  await page.click('[data-testid="sidebar-clients"]')
  await expect(page).toHaveURL('/clients')
  await expect(page.locator('h1')).toContainText('お客様')
}

export async function navigateToInventory(page: Page): Promise<void> {
  await page.click('[data-testid="sidebar-inventory"]')
  await expect(page).toHaveURL('/inventory')
  await expect(page.locator('h1')).toContainText('在庫管理')
}

export async function navigateToStaff(page: Page): Promise<void> {
  await page.click('[data-testid="sidebar-staff"]')
  await expect(page).toHaveURL('/staff')
  await expect(page.locator('h1')).toContainText('スタッフ管理')
}

/**
 * Wait Helpers
 */

export async function waitForPageLoad(page: Page, timeout = 5000): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout })
}

export async function waitForReportLoad(page: Page, timeout = 5000): Promise<void> {
  await page.waitForSelector('[data-testid="report-content"]', { timeout })
  await page.waitForLoadState('networkidle')
}

export async function waitForDashboardLoad(page: Page, timeout = 5000): Promise<void> {
  await page.waitForSelector('[data-testid="dashboard-content"]', { timeout })
  await page.waitForLoadState('networkidle')
}

/**
 * Japanese Cultural Compliance Validation
 */

export async function validateCustomerTerminology(page: Page): Promise<void> {
  const content = await page.content()
  
  // Check for forbidden terms
  JAPANESE_COMPLIANCE.forbiddenTerms.forEach(term => {
    expect(content.toLowerCase()).not.toContain(term.toLowerCase())
  })
  
  // Verify customer names end with 様
  const customerNames = page.locator('[data-testid="customer-name"]')
  const count = await customerNames.count()
  
  for (let i = 0; i < count; i++) {
    const nameText = await customerNames.nth(i).textContent()
    expect(nameText).toMatch(/様$/)
  }
}

export async function validateCurrencyFormatting(page: Page): Promise<void> {
  const priceElements = page.locator('[data-testid*="price"], [class*="price"], .currency')
  const count = await priceElements.count()
  
  for (let i = 0; i < count; i++) {
    const priceText = await priceElements.nth(i).textContent()
    if (priceText && priceText.includes('¥')) {
      expect(priceText).toMatch(JAPANESE_COMPLIANCE.currencyFormat)
    }
  }
}

export async function validateDateFormatting(page: Page): Promise<void> {
  const dateElements = page.locator('[data-testid*="date"], [class*="date"], .date')
  const count = await dateElements.count()
  
  for (let i = 0; i < count; i++) {
    const dateText = await dateElements.nth(i).textContent()
    if (dateText && dateText.includes('年')) {
      expect(dateText).toMatch(JAPANESE_COMPLIANCE.dateFormat)
    }
  }
}

export async function validateLoadingStates(page: Page): Promise<void> {
  // Look for loading indicators
  const loadingElements = page.locator('[data-testid*="loading"], [class*="loading"], .loading')
  const count = await loadingElements.count()
  
  for (let i = 0; i < count; i++) {
    const loadingText = await loadingElements.nth(i).textContent()
    if (loadingText && loadingText.includes('読み込み')) {
      expect(loadingText).toContain(JAPANESE_COMPLIANCE.loadingText)
    }
  }
}

export async function validateErrorMessages(page: Page): Promise<void> {
  const errorElements = page.locator('[data-testid*="error"], [class*="error"], .error')
  const count = await errorElements.count()
  
  for (let i = 0; i < count; i++) {
    const errorText = await errorElements.nth(i).textContent()
    if (errorText && errorText.includes('申し訳')) {
      expect(errorText).toContain(JAPANESE_COMPLIANCE.errorText)
    }
  }
}

/**
 * Performance Measurement
 */

export async function measurePageLoadTime(page: Page, url: string): Promise<number> {
  const startTime = Date.now()
  
  await page.goto(url)
  await page.waitForLoadState('networkidle')
  
  const loadTime = Date.now() - startTime
  return loadTime
}

export async function measureSearchResponseTime(page: Page, searchTerm: string): Promise<number> {
  const searchInput = page.locator('[data-testid="search-input"]')
  
  const startTime = Date.now()
  await searchInput.fill(searchTerm)
  
  // Wait for search results to appear
  await page.waitForSelector('[data-testid="search-results"]')
  
  const responseTime = Date.now() - startTime
  return responseTime
}

export async function measureWebVitals(page: Page): Promise<{
  LCP?: number
  FID?: number
  CLS?: number
}> {
  return await page.evaluate(() => {
    return new Promise((resolve) => {
      const metrics: any = {}
      
      // Largest Contentful Paint
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        metrics.LCP = lastEntry.startTime
      })
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true })
      
      // First Input Delay
      const fidObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries()
        entries.forEach((entry: any) => {
          metrics.FID = entry.processingStart - entry.startTime
        })
      })
      fidObserver.observe({ type: 'first-input', buffered: true })
      
      // Cumulative Layout Shift
      let clsValue = 0
      const clsObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach((entry: any) => {
          if (!entry.hadRecentInput) {
            clsValue += entry.value
          }
        })
        metrics.CLS = clsValue
      })
      clsObserver.observe({ type: 'layout-shift', buffered: true })
      
      // Return metrics after a delay to capture measurements
      setTimeout(() => {
        resolve(metrics)
      }, 2000)
    })
  })
}

/**
 * Data Generation Helpers
 */

export function generateJapaneseCustomer() {
  const familyNames = ['田中', '山田', '佐藤', '鈴木', '高橋', '小林', '伊藤', '山口']
  const givenNames = ['太郎', '花子', '一郎', '美雪', '次郎', '恵子', '三郎', '由美']
  
  return {
    familyName: familyNames[Math.floor(Math.random() * familyNames.length)],
    givenName: givenNames[Math.floor(Math.random() * givenNames.length)],
    phone: `090${Math.random().toString().slice(2, 10)}`,
    email: `test${Math.random().toString(36).slice(2, 8)}@example.com`,
  }
}

export function generateJapaneseService() {
  const services = [
    { name: 'カット', price: 3000, duration: 60 },
    { name: 'カラー', price: 5000, duration: 90 },
    { name: 'パーマ', price: 7000, duration: 120 },
    { name: 'トリートメント', price: 2000, duration: 30 },
    { name: 'シャンプー・ブロー', price: 1500, duration: 45 },
  ]
  
  return services[Math.floor(Math.random() * services.length)]
}

/**
 * Security Testing Helpers
 */

export async function attemptCrossSalonDataAccess(page: Page, targetSalonId: string): Promise<boolean> {
  try {
    const response = await page.request.get(`/api/clients?salon_id=${targetSalonId}`)
    return response.status() === 200
  } catch (error) {
    return false
  }
}

export async function validateDataIsolation(page: Page, expectedSalonId: string): Promise<void> {
  // Check that all data elements have the correct salon_id
  const dataElements = page.locator('[data-salon-id]')
  const count = await dataElements.count()
  
  for (let i = 0; i < count; i++) {
    const salonId = await dataElements.nth(i).getAttribute('data-salon-id')
    expect(salonId).toBe(expectedSalonId)
  }
}

/**
 * Mobile Testing Helpers
 */

export async function setMobileViewport(page: Page): Promise<void> {
  await page.setViewportSize({ width: 375, height: 667 })
}

export async function setTabletViewport(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1024, height: 768 })
}

export async function setDesktopViewport(page: Page): Promise<void> {
  await page.setViewportSize({ width: 1920, height: 1080 })
}

/**
 * Error Simulation Helpers
 */

export async function simulateNetworkFailure(page: Page): Promise<void> {
  await page.route('/api/**', route => {
    route.abort('failed')
  })
}

export async function simulateSlowNetwork(page: Page, delay = 1000): Promise<void> {
  await page.route('/api/**', async route => {
    await new Promise(resolve => setTimeout(resolve, delay))
    await route.continue()
  })
}

export async function simulateServerError(page: Page): Promise<void> {
  await page.route('/api/**', route => {
    route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({
        error: {
          message: 'サーバーエラーが発生しました',
          code: 'INTERNAL_ERROR'
        }
      })
    })
  })
}

/**
 * Test Data Cleanup
 */

export async function cleanupTestData(page: Page): Promise<void> {
  // Clear browser storage
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
  
  // Clear cookies
  await page.context().clearCookies()
}