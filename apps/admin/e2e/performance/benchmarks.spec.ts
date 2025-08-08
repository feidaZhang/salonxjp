/**
 * Performance Benchmarking and Regression Detection
 * =================================================
 * 
 * Comprehensive performance testing covering:
 * - Page load time optimization (<2s target)
 * - Search response optimization (<200ms target)
 * - Export generation performance (<5s target)
 * - Real-time sync latency (<1s target)
 * - Core Web Vitals monitoring
 * - Memory usage tracking
 * - Bundle size regression detection
 */

import { test, expect } from '@playwright/test'
import { 
  loginAsOwner,
  measurePageLoadTime,
  measureSearchResponseTime,
  measureWebVitals,
  PERFORMANCE_TARGETS,
  waitForPageLoad,
  cleanupTestData
} from '../test-utils/test-helpers'

test.describe('Performance Benchmarks - Core Web Vitals', () => {
  
  test.beforeEach(async ({ page }) => {
    await cleanupTestData(page)
  })

  test('PERF-001: Dashboard load performance meets targets', async ({ page }) => {
    // Measure initial page load
    const loadTime = await measurePageLoadTime(page, '/login')
    expect(loadTime).toBeLessThan(PERFORMANCE_TARGETS.pageLoad)
    
    // Login and measure dashboard load
    await page.fill('[data-testid="email-input"]', 'owner@salonx-test.com')
    await page.fill('[data-testid="password-input"]', 'TestPassword123!')
    
    const dashboardStartTime = Date.now()
    await page.click('[data-testid="login-button"]')
    
    await page.waitForSelector('[data-testid="dashboard-content"]')
    await page.waitForLoadState('networkidle')
    
    const dashboardLoadTime = Date.now() - dashboardStartTime
    expect(dashboardLoadTime).toBeLessThan(PERFORMANCE_TARGETS.pageLoad)
    
    // Measure Core Web Vitals
    const vitals = await measureWebVitals(page)
    
    if (vitals.LCP) {
      expect(vitals.LCP).toBeLessThan(PERFORMANCE_TARGETS.webVitals.LCP)
    }
    
    if (vitals.FID) {
      expect(vitals.FID).toBeLessThan(PERFORMANCE_TARGETS.webVitals.FID)
    }
    
    if (vitals.CLS) {
      expect(vitals.CLS).toBeLessThan(PERFORMANCE_TARGETS.webVitals.CLS)
    }
    
    // Log metrics for trend analysis
    console.log('Performance Metrics:', {
      loginLoad: loadTime,
      dashboardLoad: dashboardLoadTime,
      LCP: vitals.LCP,
      FID: vitals.FID,
      CLS: vitals.CLS,
    })
  })

  test('PERF-002: Client search response time optimization', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients')
    await waitForPageLoad(page)
    
    // Measure search performance with different query sizes
    const searchQueries = ['田', '田中', '田中太郎']
    
    for (const query of searchQueries) {
      const responseTime = await measureSearchResponseTime(page, query)
      expect(responseTime).toBeLessThan(PERFORMANCE_TARGETS.searchResponse)
      
      console.log(`Search "${query}" response time: ${responseTime}ms`)
      
      // Clear search for next test
      await page.locator('[data-testid="search-input"]').fill('')
      await page.waitForTimeout(100)
    }
  })

  test('PERF-003: Report generation performance', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForPageLoad(page)
    
    // Measure initial report load
    const initialLoadTime = Date.now()
    await page.waitForSelector('[data-testid="report-content"]')
    const reportLoadTime = Date.now() - initialLoadTime
    
    expect(reportLoadTime).toBeLessThan(3000) // 3 second target for reports
    
    // Test date range filtering performance
    const filterStartTime = Date.now()
    
    await page.click('[data-testid="date-filter-button"]')
    await page.fill('[data-testid="start-date-input"]', '2024-01-01')
    await page.fill('[data-testid="end-date-input"]', '2024-01-31')
    await page.click('[data-testid="apply-filter-button"]')
    
    await page.waitForSelector('[data-testid="report-content"]')
    await page.waitForLoadState('networkidle')
    
    const filterTime = Date.now() - filterStartTime
    expect(filterTime).toBeLessThan(1000) // 1 second for filtering
    
    console.log('Report Performance:', {
      initialLoad: reportLoadTime,
      filterApplication: filterTime,
    })
  })

  test('PERF-004: Export functionality performance', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/reports/daily-sales')
    await waitForPageLoad(page)
    
    // Measure CSV export performance
    const exportStartTime = Date.now()
    
    const downloadPromise = page.waitForEvent('download')
    await page.click('[data-testid="export-csv-button"]')
    
    const download = await downloadPromise
    const exportTime = Date.now() - exportStartTime
    
    expect(exportTime).toBeLessThan(PERFORMANCE_TARGETS.exportGeneration)
    expect(download.suggestedFilename()).toMatch(/売上レポート.*\.csv/)
    
    console.log(`CSV export time: ${exportTime}ms`)
  })

  test('PERF-005: Real-time sync latency measurement', async ({ page, context }) => {
    await loginAsOwner(page)
    await page.goto('/clients')
    await waitForPageLoad(page)
    
    // Open second tab to simulate multi-user scenario
    const page2 = await context.newPage()
    await loginAsOwner(page2)
    await page2.goto('/clients')
    await waitForPageLoad(page2)
    
    // Create client in first tab and measure sync to second tab
    const syncStartTime = Date.now()
    
    await page.click('[data-testid="add-client-button"]')
    await page.fill('[data-testid="family-name-input"]', '同期テスト')
    await page.fill('[data-testid="given-name-input"]', '太郎')
    await page.click('[data-testid="save-client-button"]')
    
    // Wait for client to appear in second tab
    await page2.waitForSelector('[data-testid="client-同期テスト"]', { timeout: 5000 })
    
    const syncTime = Date.now() - syncStartTime
    expect(syncTime).toBeLessThan(PERFORMANCE_TARGETS.realtimeSync)
    
    console.log(`Real-time sync latency: ${syncTime}ms`)
    
    await page2.close()
  })

  test('PERF-006: Memory usage monitoring', async ({ page }) => {
    await loginAsOwner(page)
    
    // Measure initial memory usage
    const initialMemory = await page.evaluate(() => {
      return (performance as any).memory ? {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit,
      } : null
    })
    
    if (initialMemory) {
      console.log('Initial memory usage:', initialMemory)
    }
    
    // Navigate through multiple pages to test for memory leaks
    const pages = ['/dashboard', '/clients', '/reports', '/inventory', '/settings']
    
    for (const pagePath of pages) {
      await page.goto(pagePath)
      await waitForPageLoad(page)
      await page.waitForTimeout(1000) // Allow GC
    }
    
    // Measure memory after navigation
    const finalMemory = await page.evaluate(() => {
      return (performance as any).memory ? {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit,
      } : null
    })
    
    if (initialMemory && finalMemory) {
      const memoryIncrease = finalMemory.usedJSHeapSize - initialMemory.usedJSHeapSize
      const memoryIncreasePercent = (memoryIncrease / initialMemory.usedJSHeapSize) * 100
      
      console.log('Memory increase:', { 
        bytes: memoryIncrease, 
        percent: memoryIncreasePercent.toFixed(2) 
      })
      
      // Memory should not increase by more than 50% during normal navigation
      expect(memoryIncreasePercent).toBeLessThan(50)
    }
  })

  test('PERF-007: Large dataset handling performance', async ({ page }) => {
    await loginAsOwner(page)
    
    // Create large dataset scenario (simulate 1000+ clients)
    await page.goto('/clients')
    
    // Mock API to return large dataset
    await page.route('/api/clients*', route => {
      const largeDataset = {
        data: Array(1000).fill(null).map((_, i) => ({
          id: `client-${i}`,
          family_name: '田中',
          given_name: `太郎${i}`,
          displayName: `田中 太郎${i} 様`,
          phone: `090123456${String(i).padStart(2, '0')}`,
          email: `client${i}@test.com`,
          salon_id: 'salon-test-123',
        })),
        pagination: {
          total: 1000,
          page: 1,
          limit: 20,
          pages: 50,
        }
      }
      
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(largeDataset)
      })
    })
    
    const largeDataStartTime = Date.now()
    await page.reload()
    await page.waitForSelector('[data-testid="clients-list"]')
    const largeDataLoadTime = Date.now() - largeDataStartTime
    
    expect(largeDataLoadTime).toBeLessThan(3000) // 3 seconds for large dataset
    
    // Test pagination performance
    const paginationStartTime = Date.now()
    await page.click('[data-testid="next-page-button"]')
    await page.waitForSelector('[data-testid="clients-list"]')
    const paginationTime = Date.now() - paginationStartTime
    
    expect(paginationTime).toBeLessThan(500) // 500ms for pagination
    
    console.log('Large dataset performance:', {
      initialLoad: largeDataLoadTime,
      pagination: paginationTime,
    })
  })
})

test.describe('Performance Regression Detection', () => {
  
  test('PERF-REGRESSION-001: Bundle size monitoring', async ({ page }) => {
    // Check bundle size from performance entries
    const bundleInfo = await page.evaluate(() => {
      const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
      const resourceEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[]
      
      const jsResources = resourceEntries.filter(entry => 
        entry.name.includes('.js') && !entry.name.includes('node_modules')
      )
      
      const cssResources = resourceEntries.filter(entry => 
        entry.name.includes('.css')
      )
      
      const totalJSSize = jsResources.reduce((sum, entry) => {
        return sum + (entry.transferSize || 0)
      }, 0)
      
      const totalCSSSize = cssResources.reduce((sum, entry) => {
        return sum + (entry.transferSize || 0)
      }, 0)
      
      return {
        totalJSSize,
        totalCSSSize,
        jsFileCount: jsResources.length,
        cssFileCount: cssResources.length,
        navigationTiming: navEntries[0] ? {
          domContentLoaded: navEntries[0].domContentLoadedEventEnd - navEntries[0].navigationStart,
          loadComplete: navEntries[0].loadEventEnd - navEntries[0].navigationStart,
        } : null
      }
    })
    
    console.log('Bundle analysis:', bundleInfo)
    
    // Set reasonable limits for bundle sizes (adjust based on your app)
    expect(bundleInfo.totalJSSize).toBeLessThan(1024 * 1024) // 1MB for JS
    expect(bundleInfo.totalCSSSize).toBeLessThan(256 * 1024) // 256KB for CSS
    
    // Should not have excessive number of files (affects HTTP/2 efficiency)
    expect(bundleInfo.jsFileCount).toBeLessThan(20)
    expect(bundleInfo.cssFileCount).toBeLessThan(10)
  })

  test('PERF-REGRESSION-002: API response time trending', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test multiple API endpoints for response time consistency
    const apiEndpoints = [
      '/api/clients',
      '/api/services',
      '/api/products',
      '/api/reports/daily-sales',
    ]
    
    const apiResponseTimes: Record<string, number> = {}
    
    for (const endpoint of apiEndpoints) {
      const startTime = Date.now()
      const response = await page.request.get(endpoint)
      const responseTime = Date.now() - startTime
      
      expect(response.ok()).toBeTruthy()
      expect(responseTime).toBeLessThan(1000) // 1 second max for API calls
      
      apiResponseTimes[endpoint] = responseTime
    }
    
    console.log('API response times:', apiResponseTimes)
    
    // Store results for trend analysis (in real CI, this would go to a database)
    const performanceResults = {
      timestamp: new Date().toISOString(),
      apiResponseTimes,
      userAgent: await page.evaluate(() => navigator.userAgent),
    }
    
    console.log('Performance baseline:', JSON.stringify(performanceResults, null, 2))
  })

  test('PERF-REGRESSION-003: Mobile performance validation', async ({ page }) => {
    // Set mobile viewport and network conditions
    await page.setViewportSize({ width: 375, height: 667 })
    
    // Simulate slower mobile network
    await page.route('**/*', async route => {
      await new Promise(resolve => setTimeout(resolve, 50)) // 50ms network delay
      await route.continue()
    })
    
    const mobileLoadTime = await measurePageLoadTime(page, '/dashboard')
    
    // Mobile should still load within reasonable time
    expect(mobileLoadTime).toBeLessThan(4000) // 4 seconds for mobile
    
    // Verify mobile-specific optimizations
    const mobileMetrics = await page.evaluate(() => {
      const images = document.querySelectorAll('img')
      const lazyImages = document.querySelectorAll('img[loading="lazy"]')
      
      return {
        totalImages: images.length,
        lazyImages: lazyImages.length,
        lazyLoadPercentage: images.length > 0 ? (lazyImages.length / images.length) * 100 : 0,
      }
    })
    
    console.log('Mobile optimization metrics:', mobileMetrics)
    
    // Most images should be lazy loaded on mobile
    if (mobileMetrics.totalImages > 0) {
      expect(mobileMetrics.lazyLoadPercentage).toBeGreaterThan(50)
    }
  })

  test('PERF-REGRESSION-004: Japanese text rendering performance', async ({ page }) => {
    await loginAsOwner(page)
    await page.goto('/clients')
    
    // Measure time to render Japanese text
    const renderStartTime = Date.now()
    
    // Wait for Japanese text to be visible
    await page.waitForSelector('[data-testid="customer-name"]')
    
    const renderTime = Date.now() - renderStartTime
    expect(renderTime).toBeLessThan(1000)
    
    // Verify font loading performance
    const fontMetrics = await page.evaluate(() => {
      const fontFaces = (document as any).fonts
      if (!fontFaces) return null
      
      return {
        loadingFonts: fontFaces.size,
        status: fontFaces.status,
      }
    })
    
    if (fontMetrics) {
      console.log('Font loading metrics:', fontMetrics)
      expect(fontMetrics.status).toBe('loaded')
    }
    
    // Test Japanese input performance
    const inputStartTime = Date.now()
    
    await page.click('[data-testid="search-input"]')
    await page.type('[data-testid="search-input"]', 'あいうえおかきくけこ')
    
    const inputTime = Date.now() - inputStartTime
    expect(inputTime).toBeLessThan(500) // Input should be responsive
    
    console.log('Japanese text performance:', {
      renderTime,
      inputTime,
    })
  })
})