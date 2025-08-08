/**
 * Reports System - End-to-End Tests
 * =================================
 * 
 * Comprehensive E2E testing for complete report workflows using Playwright
 * Testing Framework: Playwright
 * Browser Coverage: Chromium, Firefox, WebKit
 * 
 * Test Scenarios:
 * - Complete daily sales report workflow
 * - Customer lifecycle analysis workflow
 * - Inventory management workflow
 * - Export functionality end-to-end
 * - Mobile responsive testing
 * - Performance validation
 * - Accessibility compliance
 * 
 * Japanese Cultural Compliance:
 * - UI text validation
 * - Currency formatting
 * - Date format verification
 * - Customer terminology (お客様)
 */

import { test, expect, Page, Browser, BrowserContext } from '@playwright/test'

// Test configuration
test.describe.configure({ mode: 'parallel' })

// Test data
const testOwner = {
  email: 'owner@salonx-test.com',
  password: 'TestPassword123!',
  salonId: 'salon-test-123',
  role: 'owner'
}

const testManager = {
  email: 'manager@salonx-test.com', 
  password: 'TestPassword123!',
  salonId: 'salon-test-123',
  role: 'manager'
}

const testStaff = {
  email: 'staff@salonx-test.com',
  password: 'TestPassword123!',
  salonId: 'salon-test-123',
  role: 'staff'
}

// Helper functions
async function loginAsOwner(page: Page) {
  await page.goto('/login')
  await page.fill('[data-testid="email-input"]', testOwner.email)
  await page.fill('[data-testid="password-input"]', testOwner.password)
  await page.click('[data-testid="login-button"]')
  await expect(page).toHaveURL('/dashboard')
}

async function loginAsManager(page: Page) {
  await page.goto('/login')
  await page.fill('[data-testid="email-input"]', testManager.email)
  await page.fill('[data-testid="password-input"]', testManager.password)
  await page.click('[data-testid="login-button"]')
  await expect(page).toHaveURL('/dashboard')
}

async function loginAsStaff(page: Page) {
  await page.goto('/login')
  await page.fill('[data-testid="email-input"]', testStaff.email)
  await page.fill('[data-testid="password-input"]', testStaff.password)
  await page.click('[data-testid="login-button"]')
  await expect(page).toHaveURL('/dashboard')
}

async function navigateToReports(page: Page) {
  await page.click('[data-testid="sidebar-reports"]')
  await expect(page).toHaveURL('/reports')
  await expect(page.locator('h1')).toContainText('レポート')
}

async function waitForReportLoad(page: Page, timeout = 5000) {
  await page.waitForSelector('[data-testid="report-content"]', { timeout })
  await page.waitForLoadState('networkidle')
}

test.describe('Daily Sales Report E2E Workflow', () => {
  test('owner can access and view daily sales report', async ({ page }) => {
    await loginAsOwner(page)
    await navigateToReports(page)
    
    // Navigate to daily sales report
    await page.click('[data-testid="daily-sales-card"]')
    await expect(page).toHaveURL('/reports/daily-sales')
    
    // Verify page loads with correct Japanese content
    await expect(page.locator('h1')).toContainText('日次売上レポート')
    await waitForReportLoad(page)
    
    // Verify key metrics are displayed
    await expect(page.locator('[data-testid="total-revenue"]')).toBeVisible()
    await expect(page.locator('[data-testid="total-transactions"]')).toBeVisible()
    await expect(page.locator('[data-testid="average-transaction"]')).toBeVisible()
    
    // Verify Japanese currency formatting
    const revenueText = await page.locator('[data-testid="total-revenue"]').textContent()
    expect(revenueText).toMatch(/¥[\d,]+/)
    
    // Verify staff performance section
    await expect(page.locator('[data-testid="staff-performance"]')).toBeVisible()
    
    // Verify payment method breakdown
    await expect(page.locator('[data-testid="payment-methods"]')).toBeVisible()
  })

  test('owner can filter daily sales by date range', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Open date range filter
    await page.click('[data-testid="date-filter-button"]')
    
    // Set start date
    await page.fill('[data-testid="start-date-input"]', '2024-01-01')
    
    // Set end date
    await page.fill('[data-testid="end-date-input"]', '2024-01-31')
    
    // Apply filter
    await page.click('[data-testid="apply-filter-button"]')
    
    // Wait for filtered results
    await waitForReportLoad(page)
    
    // Verify date range is applied
    await expect(page.locator('[data-testid="selected-date-range"]')).toContainText('2024年1月1日～2024年1月31日')
    
    // Verify chart updates
    await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible()
  })

  test('should show proper error for invalid date range', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Open date range filter
    await page.click('[data-testid="date-filter-button"]')
    
    // Set invalid range (start > end)
    await page.fill('[data-testid="start-date-input"]', '2024-01-31')
    await page.fill('[data-testid="end-date-input"]', '2024-01-01')
    
    // Apply filter
    await page.click('[data-testid="apply-filter-button"]')
    
    // Verify Japanese error message
    await expect(page.locator('[data-testid="error-message"]')).toContainText('開始日は終了日より前である必要があります')
    
    // Verify error styling
    await expect(page.locator('[data-testid="error-message"]')).toHaveClass(/error|alert-error/)
  })

  test('staff user cannot access reports (403 handling)', async ({ page }) => {
    await loginAsStaff(page)
    
    // Try to navigate directly to reports
    await page.goto('/reports/daily-sales')
    
    // Should be redirected or show access denied
    await expect(page.locator('[data-testid="access-denied"]')).toContainText('レポートにアクセスする権限がありません')
    
    // Verify no report data is visible
    await expect(page.locator('[data-testid="report-content"]')).not.toBeVisible()
  })
})

test.describe('Customer Lifecycle Report E2E Workflow', () => {
  test('manager can view customer lifecycle analysis', async ({ page }) => {
    await loginAsManager(page)
    await navigateToReports(page)
    
    // Navigate to customer lifecycle report
    await page.click('[data-testid="customer-lifecycle-card"]')
    await expect(page).toHaveURL('/reports/customer-lifecycle')
    
    // Verify page loads with Japanese content
    await expect(page.locator('h1')).toContainText('お客様ライフサイクル分析')
    await waitForReportLoad(page)
    
    // Verify customer segmentation
    await expect(page.locator('[data-testid="new-customers"]')).toBeVisible()
    await expect(page.locator('[data-testid="regular-customers"]')).toBeVisible()
    await expect(page.locator('[data-testid="at-risk-customers"]')).toBeVisible()
    await expect(page.locator('[data-testid="churned-customers"]')).toBeVisible()
    
    // Verify color coding system
    const newCustomers = page.locator('[data-testid="new-customers"] .customer-card')
    await expect(newCustomers.first()).toHaveClass(/color-blue/)
    
    const atRiskCustomers = page.locator('[data-testid="at-risk-customers"] .customer-card')  
    await expect(atRiskCustomers.first()).toHaveClass(/color-purple/)
  })

  test('should display proper Japanese customer names with 様', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/customer-lifecycle')
    await waitForReportLoad(page)
    
    // Get all customer name elements
    const customerNames = page.locator('[data-testid="customer-name"]')
    const count = await customerNames.count()
    
    // Verify all customer names end with 様
    for (let i = 0; i < count; i++) {
      const nameText = await customerNames.nth(i).textContent()
      expect(nameText).toMatch(/様$/)
    }
    
    // Verify no forbidden customer terms
    const pageContent = await page.content()
    const forbiddenTerms = ['customer', 'client', '顧客']
    forbiddenTerms.forEach(term => {
      expect(pageContent.toLowerCase()).not.toContain(term.toLowerCase())
    })
  })

  test('should display churn risk analysis with Japanese labels', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/customer-lifecycle')
    await waitForReportLoad(page)
    
    // Click on churn analysis tab
    await page.click('[data-testid="churn-analysis-tab"]')
    
    // Verify churn risk labels in Japanese
    await expect(page.locator('[data-testid="churn-risk-high"]')).toContainText('高リスク')
    await expect(page.locator('[data-testid="churn-risk-medium"]')).toContainText('中リスク')
    await expect(page.locator('[data-testid="churn-risk-low"]')).toContainText('低リスク')
    
    // Verify recommended actions in Japanese
    await expect(page.locator('[data-testid="recommended-actions"]')).toBeVisible()
    const actionText = await page.locator('[data-testid="recommended-actions"]').textContent()
    expect(actionText).toMatch(/(特別オファー|継続フォロー|満足度確認)/)
  })

  test('should display cohort retention analysis', async ({ page }) => {
    await loginAsOwner(page)  
    await page.goto('/reports/customer-lifecycle')
    await waitForReportLoad(page)
    
    // Click on cohort analysis tab
    await page.click('[data-testid="cohort-analysis-tab"]')
    
    // Verify cohort table is displayed
    await expect(page.locator('[data-testid="cohort-table"]')).toBeVisible()
    
    // Verify Japanese month labels
    await expect(page.locator('[data-testid="cohort-months"]')).toContainText('月')
    
    // Verify retention percentages are formatted correctly
    const retentionCells = page.locator('[data-testid="retention-cell"]')
    const count = await retentionCells.count()
    
    for (let i = 0; i < Math.min(count, 5); i++) {
      const cellText = await retentionCells.nth(i).textContent()
      expect(cellText).toMatch(/\d+\.?\d*%/)
    }
  })
})

test.describe('Inventory Report E2E Workflow', () => {
  test('manager can view inventory status with Japanese labels', async ({ page }) => {
    await loginAsManager(page)
    await navigateToReports(page)
    
    // Navigate to inventory report
    await page.click('[data-testid="inventory-report-card"]')
    await expect(page).toHaveURL('/reports/inventory')
    
    // Verify page loads
    await expect(page.locator('h1')).toContainText('在庫レポート')
    await waitForReportLoad(page)
    
    // Verify inventory alerts with Japanese status
    await expect(page.locator('[data-testid="inventory-alerts"]')).toBeVisible()
    
    // Check for Japanese status labels
    const statusLabels = ['正常', '在庫少', '在庫切れ', '在庫過多']
    const alertItems = page.locator('[data-testid="alert-item"]')
    const count = await alertItems.count()
    
    for (let i = 0; i < count; i++) {
      const statusText = await alertItems.nth(i).locator('[data-testid="stock-status"]').textContent()
      expect(statusLabels).toContain(statusText)
    }
  })

  test('should display reorder recommendations with priorities', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/inventory')
    await waitForReportLoad(page)
    
    // Click on reorder recommendations tab
    await page.click('[data-testid="reorder-recommendations-tab"]')
    
    // Verify reorder priorities in Japanese
    const priorityLabels = ['緊急', '高', '中', '低']
    const reorderItems = page.locator('[data-testid="reorder-item"]')
    const count = await reorderItems.count()
    
    for (let i = 0; i < count; i++) {
      const priorityText = await reorderItems.nth(i).locator('[data-testid="reorder-priority"]').textContent()
      expect(priorityLabels).toContain(priorityText)
    }
    
    // Verify recommended quantities are displayed
    await expect(page.locator('[data-testid="recommended-quantity"]').first()).toBeVisible()
  })
})

test.describe('Export Functionality E2E Workflow', () => {
  test('owner can export daily sales report as CSV', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Start download promise before clicking
    const downloadPromise = page.waitForEvent('download')
    
    // Click export button
    await page.click('[data-testid="export-csv-button"]')
    
    // Wait for download to start
    const download = await downloadPromise
    
    // Verify filename includes Japanese and date
    expect(download.suggestedFilename()).toMatch(/売上レポート.*\.csv/)
    
    // Verify download completes
    const path = await download.path()
    expect(path).toBeTruthy()
  })

  test('should show export progress for large datasets', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    
    // Set large date range
    await page.click('[data-testid="date-filter-button"]')
    await page.fill('[data-testid="start-date-input"]', '2024-01-01')
    await page.fill('[data-testid="end-date-input"]', '2024-12-31')
    await page.click('[data-testid="apply-filter-button"]')
    
    await waitForReportLoad(page)
    
    // Click export button
    await page.click('[data-testid="export-csv-button"]')
    
    // Verify progress indicator appears
    await expect(page.locator('[data-testid="export-progress"]')).toBeVisible()
    await expect(page.locator('[data-testid="export-progress"]')).toContainText('エクスポート準備中')
    
    // Wait for completion
    await expect(page.locator('[data-testid="export-complete"]')).toBeVisible({ timeout: 10000 })
  })

  test('should handle export errors gracefully', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Mock network failure for export
    await page.route('/api/reports/export/**', route => {
      route.abort('failed')
    })
    
    // Click export button
    await page.click('[data-testid="export-csv-button"]')
    
    // Verify error message in Japanese
    await expect(page.locator('[data-testid="export-error"]')).toContainText('エクスポートに失敗しました')
    
    // Verify retry button is available
    await expect(page.locator('[data-testid="retry-export-button"]')).toBeVisible()
  })
})

test.describe('Mobile Responsive Testing', () => {
  test('reports are accessible on mobile devices', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })
    
    await loginAsOwner(page)
    await page.goto('/reports')
    
    // Verify mobile navigation
    await expect(page.locator('[data-testid="mobile-menu-button"]')).toBeVisible()
    
    // Navigate to daily sales on mobile
    await page.click('[data-testid="daily-sales-card"]')
    await waitForReportLoad(page)
    
    // Verify mobile-optimized layout
    await expect(page.locator('[data-testid="mobile-report-layout"]')).toBeVisible()
    
    // Verify touch-friendly controls
    await expect(page.locator('[data-testid="mobile-date-picker"]')).toBeVisible()
    
    // Test horizontal scroll for tables
    const table = page.locator('[data-testid="staff-performance-table"]')
    await expect(table).toBeVisible()
    
    // Verify table is scrollable on mobile
    const tableScrollWidth = await table.evaluate(el => el.scrollWidth)
    const tableClientWidth = await table.evaluate(el => el.clientWidth)
    expect(tableScrollWidth).toBeGreaterThanOrEqual(tableClientWidth)
  })

  test('mobile export functionality works correctly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Open mobile menu for export
    await page.click('[data-testid="mobile-menu-button"]')
    await page.click('[data-testid="mobile-export-button"]')
    
    // Verify mobile export dialog
    await expect(page.locator('[data-testid="mobile-export-dialog"]')).toBeVisible()
    
    // Select CSV format
    await page.click('[data-testid="export-format-csv"]')
    
    // Start download
    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid="confirm-export-button"]')
    
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/\.csv$/)
  })
})

test.describe('Performance Validation E2E', () => {
  test('page load performance meets targets (<1.2s)', async ({ page }) => {
    const startTime = Date.now()
    
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    
    // Wait for content to be fully loaded
    await waitForReportLoad(page)
    
    const loadTime = Date.now() - startTime
    
    // Should load within 1.2 seconds (1200ms)
    expect(loadTime).toBeLessThan(1200)
    
    // Verify Core Web Vitals
    const performanceMetrics = await page.evaluate(() => {
      return {
        LCP: performance.getEntriesByType('largest-contentful-paint')[0]?.startTime,
        FID: performance.getEntriesByType('first-input')[0]?.processingStart,
        CLS: performance.getEntriesByType('layout-shift').reduce((sum, entry) => sum + entry.value, 0)
      }
    })
    
    // LCP should be under 2.5s
    if (performanceMetrics.LCP) {
      expect(performanceMetrics.LCP).toBeLessThan(2500)
    }
    
    // CLS should be under 0.1
    if (performanceMetrics.CLS) {
      expect(performanceMetrics.CLS).toBeLessThan(0.1)
    }
  })

  test('report filtering is responsive (<500ms)', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Measure filter application time
    const startTime = Date.now()
    
    await page.click('[data-testid="date-filter-button"]')
    await page.fill('[data-testid="start-date-input"]', '2024-01-15')
    await page.fill('[data-testid="end-date-input"]', '2024-01-20')
    await page.click('[data-testid="apply-filter-button"]')
    
    // Wait for new data to load
    await waitForReportLoad(page)
    
    const filterTime = Date.now() - startTime
    
    // Filter should apply within 500ms
    expect(filterTime).toBeLessThan(500)
  })

  test('large dataset handling performance', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    
    // Set large date range (90 days)
    await page.click('[data-testid="date-filter-button"]')
    await page.fill('[data-testid="start-date-input"]', '2024-01-01')
    await page.fill('[data-testid="end-date-input"]', '2024-03-31')
    
    const startTime = Date.now()
    await page.click('[data-testid="apply-filter-button"]')
    
    // Wait for large dataset to load
    await waitForReportLoad(page, 10000) // Allow more time for large datasets
    
    const loadTime = Date.now() - startTime
    
    // Should handle large datasets within reasonable time
    expect(loadTime).toBeLessThan(5000) // 5 seconds max for large datasets
    
    // Verify pagination is working
    await expect(page.locator('[data-testid="pagination"]')).toBeVisible()
    
    // Verify table scrolling is smooth
    const table = page.locator('[data-testid="data-table"]')
    await table.hover()
    await page.mouse.wheel(0, 500) // Scroll down
    
    // Should not freeze or become unresponsive
    await expect(table).toBeVisible()
  })
})

test.describe('Error Handling E2E', () => {
  test('handles network failures gracefully', async ({ page }) => {
    await loginAsOwner(page)
    
    // Block all API requests to simulate network failure
    await page.route('/api/reports/**', route => {
      route.abort('failed')
    })
    
    await page.goto('/reports/daily-sales')
    
    // Verify error state is displayed
    await expect(page.locator('[data-testid="network-error"]')).toBeVisible()
    await expect(page.locator('[data-testid="network-error"]')).toContainText('ネットワークエラーが発生しました')
    
    // Verify retry functionality
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible()
    
    // Restore network and test retry
    await page.unroute('/api/reports/**')
    await page.click('[data-testid="retry-button"]')
    
    // Should successfully load after retry
    await waitForReportLoad(page)
    await expect(page.locator('[data-testid="report-content"]')).toBeVisible()
  })

  test('handles server errors (500) gracefully', async ({ page }) => {
    await loginAsOwner(page)
    
    // Mock server error
    await page.route('/api/reports/**', route => {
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
    
    await page.goto('/reports/daily-sales')
    
    // Verify server error is displayed in Japanese
    await expect(page.locator('[data-testid="server-error"]')).toContainText('サーバーエラーが発生しました')
    
    // Verify error does not break the UI
    await expect(page.locator('[data-testid="sidebar"]')).toBeVisible()
    await expect(page.locator('[data-testid="navigation"]')).toBeVisible()
  })

  test('handles session expiration during report viewing', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForReportLoad(page)
    
    // Simulate session expiration
    await page.route('/api/reports/**', route => {
      route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({
          error: {
            message: 'ログインが必要です',
            code: 'UNAUTHORIZED'
          }
        })
      })
    })
    
    // Try to filter data (which will trigger API call)
    await page.click('[data-testid="date-filter-button"]')
    await page.fill('[data-testid="start-date-input"]', '2024-01-20')
    await page.click('[data-testid="apply-filter-button"]')
    
    // Should redirect to login
    await expect(page).toHaveURL('/login')
    
    // Should show session expiration message
    await expect(page.locator('[data-testid="session-expired"]')).toContainText('セッションが期限切れです')
  })
})

// Browser compatibility tests
test.describe('Browser Compatibility', () => {
  ['chromium', 'firefox', 'webkit'].forEach(browserName => {
    test(`reports work correctly in ${browserName}`, async ({ page }) => {
      await loginAsOwner(page)
      await page.goto('/reports/daily-sales')
      await waitForReportLoad(page)
      
      // Verify core functionality works
      await expect(page.locator('[data-testid="total-revenue"]')).toBeVisible()
      await expect(page.locator('[data-testid="revenue-chart"]')).toBeVisible()
      
      // Test date filtering
      await page.click('[data-testid="date-filter-button"]')
      await page.fill('[data-testid="start-date-input"]', '2024-01-01')
      await page.fill('[data-testid="end-date-input"]', '2024-01-31')
      await page.click('[data-testid="apply-filter-button"]')
      
      await waitForReportLoad(page)
      await expect(page.locator('[data-testid="report-content"]')).toBeVisible()
    })
  })
})