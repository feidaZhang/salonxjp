/**
 * API Integration Tests with Japanese Data Validation
 * ===================================================
 * 
 * Comprehensive API testing covering:
 * - Multi-tenant data isolation (RLS enforcement)
 * - Japanese cultural data validation
 * - Performance benchmarking
 * - Error handling and recovery
 * - Real-time sync validation
 * - Security boundary testing
 */

import { test, expect } from '@playwright/test'
import { 
  loginAsOwner, 
  loginAsManager, 
  loginAsStaff,
  generateJapaneseCustomer,
  generateJapaneseService,
  attemptCrossSalonDataAccess,
  validateDataIsolation,
  PERFORMANCE_TARGETS,
  TEST_USERS,
  cleanupTestData
} from '../test-utils/test-helpers'

test.describe('API Integration - Multi-tenant Data Isolation', () => {
  
  test.beforeEach(async ({ page }) => {
    await cleanupTestData(page)
  })

  test('API-001: Client CRUD operations with Japanese validation', async ({ page }) => {
    await loginAsOwner(page)
    
    const testClient = generateJapaneseCustomer()
    
    // CREATE: Add new client with Japanese data
    const createResponse = await page.request.post('/api/clients', {
      data: {
        familyName: testClient.familyName,
        givenName: testClient.givenName,
        phone: testClient.phone,
        email: testClient.email,
      }
    })
    
    expect(createResponse.ok()).toBeTruthy()
    const createdClient = await createResponse.json()
    
    // Verify Japanese name formatting
    expect(createdClient.displayName).toBe(`${testClient.familyName} ${testClient.givenName} 様`)
    expect(createdClient.family_name).toBe(testClient.familyName)
    expect(createdClient.given_name).toBe(testClient.givenName)
    expect(createdClient.salon_id).toBe(TEST_USERS.owner.salonId)
    
    // READ: Fetch client and verify data structure
    const readResponse = await page.request.get(`/api/clients/${createdClient.id}`)
    expect(readResponse.ok()).toBeTruthy()
    
    const fetchedClient = await readResponse.json()
    expect(fetchedClient.displayName).toMatch(/様$/) // Must end with 様
    expect(fetchedClient.salon_id).toBe(TEST_USERS.owner.salonId)
    
    // UPDATE: Modify client data
    const updateResponse = await page.request.put(`/api/clients/${createdClient.id}`, {
      data: {
        familyName: '更新後',
        givenName: '太郎',
        phone: testClient.phone,
        email: testClient.email,
      }
    })
    
    expect(updateResponse.ok()).toBeTruthy()
    const updatedClient = await updateResponse.json()
    expect(updatedClient.displayName).toBe('更新後 太郎 様')
    
    // DELETE: Remove client (soft delete)
    const deleteResponse = await page.request.delete(`/api/clients/${createdClient.id}`)
    expect(deleteResponse.ok()).toBeTruthy()
    
    // Verify soft delete - should return 404 for regular fetch
    const deletedResponse = await page.request.get(`/api/clients/${createdClient.id}`)
    expect(deletedResponse.status()).toBe(404)
  })

  test('API-002: Search API performance and Japanese text handling', async ({ page }) => {
    await loginAsOwner(page)
    
    // Create test clients with various Japanese names
    const testClients = [
      { familyName: '田中', givenName: '太郎' },
      { familyName: '田中', givenName: '花子' },
      { familyName: '山田', givenName: '太郎' },
      { familyName: '佐藤', givenName: '美雪' },
    ]
    
    // Create clients
    for (const client of testClients) {
      await page.request.post('/api/clients', { data: client })
    }
    
    // Test search performance
    const startTime = Date.now()
    const searchResponse = await page.request.get('/api/clients?search=田中')
    const searchTime = Date.now() - startTime
    
    expect(searchResponse.ok()).toBeTruthy()
    expect(searchTime).toBeLessThan(PERFORMANCE_TARGETS.searchResponse)
    
    const searchResults = await searchResponse.json()
    
    // Should find both 田中 clients
    expect(searchResults.data.length).toBe(2)
    
    // Verify Japanese formatting in results
    searchResults.data.forEach((client: any) => {
      expect(client.displayName).toMatch(/田中.*様$/)
      expect(client.salon_id).toBe(TEST_USERS.owner.salonId)
    })
    
    // Test partial search
    const partialResponse = await page.request.get('/api/clients?search=太')
    expect(partialResponse.ok()).toBeTruthy()
    
    const partialResults = await partialResponse.json()
    // Should find both 太郎 clients
    expect(partialResults.data.length).toBe(2)
  })

  test('API-003: Multi-tenant isolation enforcement', async ({ page }) => {
    await loginAsOwner(page)
    
    // Create client in salon 1
    const testClient = generateJapaneseCustomer()
    const createResponse = await page.request.post('/api/clients', {
      data: testClient
    })
    
    expect(createResponse.ok()).toBeTruthy()
    const client = await createResponse.json()
    
    // Verify client belongs to correct salon
    expect(client.salon_id).toBe(TEST_USERS.owner.salonId)
    
    // Logout and login as different salon owner
    await page.click('[data-testid="user-menu"]')
    await page.click('[data-testid="logout-button"]')
    
    await page.goto('/login')
    await page.fill('[data-testid="email-input"]', TEST_USERS.owner2.email)
    await page.fill('[data-testid="password-input"]', TEST_USERS.owner2.password)
    await page.click('[data-testid="login-button"]')
    
    // Attempt to access client from different salon - should fail
    const crossAccessResponse = await page.request.get(`/api/clients/${client.id}`)
    expect(crossAccessResponse.status()).toBe(403)
    
    // Search should not return clients from other salons
    const searchResponse = await page.request.get(`/api/clients?search=${testClient.familyName}`)
    expect(searchResponse.ok()).toBeTruthy()
    
    const searchResults = await searchResponse.json()
    expect(searchResults.data.length).toBe(0) // No results from other salon
    
    // List all clients should not include other salon's data
    const listResponse = await page.request.get('/api/clients')
    expect(listResponse.ok()).toBeTruthy()
    
    const allClients = await listResponse.json()
    allClients.data.forEach((client: any) => {
      expect(client.salon_id).toBe(TEST_USERS.owner2.salonId)
    })
  })

  test('API-004: Service management with Japanese pricing', async ({ page }) => {
    await loginAsOwner(page)
    
    const testService = generateJapaneseService()
    
    // Create service
    const createResponse = await page.request.post('/api/services', {
      data: {
        name: testService.name,
        price: testService.price,
        duration: testService.duration,
        category: 'basic',
      }
    })
    
    expect(createResponse.ok()).toBeTruthy()
    const service = await createResponse.json()
    
    // Verify Japanese pricing format
    expect(service.name).toBe(testService.name)
    expect(service.price).toBe(testService.price)
    expect(service.formatted_price).toMatch(/¥[\d,]+ \(税込\)/)
    expect(service.salon_id).toBe(TEST_USERS.owner.salonId)
    
    // Test price calculation with tax
    const expectedTaxIncluded = Math.floor(testService.price * 1.1)
    expect(service.price_with_tax).toBe(expectedTaxIncluded)
  })

  test('API-005: Inventory management with Japanese product names', async ({ page }) => {
    await loginAsOwner(page)
    
    // Create product with Japanese name
    const productData = {
      name: 'プレミアムシャンプー',
      sku: 'SHMP-001',
      price: 2500,
      stock_quantity: 10,
      low_stock_threshold: 3,
    }
    
    const createResponse = await page.request.post('/api/products', {
      data: productData
    })
    
    expect(createResponse.ok()).toBeTruthy()
    const product = await createResponse.json()
    
    expect(product.name).toBe('プレミアムシャンプー')
    expect(product.formatted_price).toMatch(/¥2,500 \(税込\)/)
    expect(product.salon_id).toBe(TEST_USERS.owner.salonId)
    
    // Test stock movement
    const movementResponse = await page.request.post('/api/inventory/movements', {
      data: {
        product_id: product.id,
        type: 'sale',
        quantity: 2,
        reason: '販売',
      }
    })
    
    expect(movementResponse.ok()).toBeTruthy()
    
    // Verify stock updated
    const updatedProductResponse = await page.request.get(`/api/products/${product.id}`)
    const updatedProduct = await updatedProductResponse.json()
    expect(updatedProduct.stock_quantity).toBe(8)
    
    // Test low stock alert
    const lowStockResponse = await page.request.post('/api/inventory/movements', {
      data: {
        product_id: product.id,
        type: 'sale',
        quantity: 6, // This should trigger low stock
        reason: '大量販売',
      }
    })
    
    expect(lowStockResponse.ok()).toBeTruthy()
    
    // Check for low stock alert
    const alertsResponse = await page.request.get('/api/inventory/alerts')
    expect(alertsResponse.ok()).toBeTruthy()
    
    const alerts = await alertsResponse.json()
    expect(alerts.data.length).toBeGreaterThan(0)
    expect(alerts.data[0].message).toContain('在庫が少なくなっています')
  })

  test('API-006: Reports API with Japanese date ranges', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test daily sales report
    const todayStr = new Date().toISOString().split('T')[0]
    const salesResponse = await page.request.get(`/api/reports/daily-sales?date=${todayStr}`)
    
    expect(salesResponse.ok()).toBeTruthy()
    const salesData = await salesResponse.json()
    
    // Verify Japanese formatting
    expect(salesData.period).toMatch(/年.*月.*日/)
    expect(salesData.total_revenue_formatted).toMatch(/¥[\d,]+ \(税込\)/)
    
    // Test date range report
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 7)
    const endDate = new Date()
    
    const rangeResponse = await page.request.get(
      `/api/reports/daily-sales?start_date=${startDate.toISOString().split('T')[0]}&end_date=${endDate.toISOString().split('T')[0]}`
    )
    
    expect(rangeResponse.ok()).toBeTruthy()
    const rangeData = await rangeResponse.json()
    
    expect(rangeData.period).toContain('～') // Japanese date range separator
    
    // Test customer insights
    const insightsResponse = await page.request.get('/api/reports/customer-insights')
    expect(insightsResponse.ok()).toBeTruthy()
    
    const insights = await insightsResponse.json()
    // Verify customer classification in Japanese
    if (insights.segments) {
      expect(insights.segments).toHaveProperty('新規お客様')
      expect(insights.segments).toHaveProperty('常連お客様')
      expect(insights.segments).toHaveProperty('離脱リスク')
    }
  })
})

test.describe('API Error Handling and Edge Cases', () => {
  
  test('API-ERROR-001: Invalid Japanese character handling', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test invalid characters in names
    const invalidClient = {
      familyName: 'Test123!@#', // Invalid characters
      givenName: 'テスト',
      phone: '09012345678',
      email: 'test@example.com',
    }
    
    const response = await page.request.post('/api/clients', {
      data: invalidClient
    })
    
    expect(response.status()).toBe(400)
    const error = await response.json()
    expect(error.message).toContain('不正な文字が含まれています')
  })

  test('API-ERROR-002: Phone number validation', async ({ page }) => {
    await loginAsOwner(page)
    
    const invalidPhones = [
      '123456789',      // Too short
      '090123456789',   // Too long
      '1234567890',     // Doesn't start with 0
      'abc1234567',     // Contains letters
    ]
    
    for (const phone of invalidPhones) {
      const response = await page.request.post('/api/clients', {
        data: {
          familyName: '田中',
          givenName: '太郎',
          phone: phone,
          email: 'test@example.com',
        }
      })
      
      expect(response.status()).toBe(400)
      const error = await response.json()
      expect(error.message).toContain('電話番号の形式が正しくありません')
    }
  })

  test('API-ERROR-003: Concurrent inventory operations', async ({ page }) => {
    await loginAsOwner(page)
    
    // Create product
    const productResponse = await page.request.post('/api/products', {
      data: {
        name: 'テスト商品',
        sku: 'TEST-001',
        price: 1000,
        stock_quantity: 5,
      }
    })
    
    const product = await productResponse.json()
    
    // Simulate concurrent sales that would exceed stock
    const sale1Promise = page.request.post('/api/inventory/movements', {
      data: {
        product_id: product.id,
        type: 'sale',
        quantity: 3,
        reason: '販売1',
      }
    })
    
    const sale2Promise = page.request.post('/api/inventory/movements', {
      data: {
        product_id: product.id,
        type: 'sale',
        quantity: 4,
        reason: '販売2',
      }
    })
    
    const [sale1, sale2] = await Promise.all([sale1Promise, sale2Promise])
    
    // One should succeed, one should fail
    const responses = [sale1, sale2]
    const successCount = responses.filter(r => r.ok()).length
    const failureCount = responses.filter(r => !r.ok()).length
    
    expect(successCount).toBe(1)
    expect(failureCount).toBe(1)
    
    // Failed response should have proper Japanese error
    const failedResponse = responses.find(r => !r.ok())
    if (failedResponse) {
      const error = await failedResponse.json()
      expect(error.message).toContain('在庫が不足しています')
    }
  })

  test('API-ERROR-004: Rate limiting and abuse prevention', async ({ page }) => {
    await loginAsOwner(page)
    
    // Make rapid requests to trigger rate limiting
    const rapidRequests = Array(20).fill(null).map(() => 
      page.request.get('/api/clients?search=test')
    )
    
    const responses = await Promise.all(rapidRequests)
    
    // Some requests should be rate limited
    const rateLimitedCount = responses.filter(r => r.status() === 429).length
    expect(rateLimitedCount).toBeGreaterThan(0)
    
    // Rate limited response should have Japanese message
    const rateLimitedResponse = responses.find(r => r.status() === 429)
    if (rateLimitedResponse) {
      const error = await rateLimitedResponse.json()
      expect(error.message).toContain('リクエストが多すぎます')
    }
  })

  test('API-ERROR-005: Network resilience and retry logic', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test network failure simulation
    await page.route('/api/clients', route => {
      route.abort('failed')
    }, { times: 2 }) // Fail first 2 requests
    
    // Navigate to clients page which should trigger API calls
    await page.goto('/clients')
    
    // Should show network error message
    await expect(page.locator('[data-testid="network-error"]')).toContainText('ネットワークエラーが発生しました')
    
    // Should show retry button
    await expect(page.locator('[data-testid="retry-button"]')).toBeVisible()
    
    // Clear the route to allow success
    await page.unroute('/api/clients')
    
    // Click retry
    await page.click('[data-testid="retry-button"]')
    
    // Should successfully load clients
    await expect(page.locator('[data-testid="clients-list"]')).toBeVisible()
  })
})

test.describe('API Performance and Load Testing', () => {
  
  test('API-PERF-001: Bulk operations performance', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test bulk client creation
    const bulkClients = Array(50).fill(null).map(() => generateJapaneseCustomer())
    
    const startTime = Date.now()
    
    const bulkCreateResponse = await page.request.post('/api/clients/bulk', {
      data: { clients: bulkClients }
    })
    
    const bulkTime = Date.now() - startTime
    
    expect(bulkCreateResponse.ok()).toBeTruthy()
    expect(bulkTime).toBeLessThan(5000) // Should complete within 5 seconds
    
    const result = await bulkCreateResponse.json()
    expect(result.created_count).toBe(50)
    
    // Test bulk search performance
    const searchStartTime = Date.now()
    const searchResponse = await page.request.get('/api/clients?limit=100')
    const searchTime = Date.now() - searchStartTime
    
    expect(searchResponse.ok()).toBeTruthy()
    expect(searchTime).toBeLessThan(PERFORMANCE_TARGETS.searchResponse)
  })

  test('API-PERF-002: Large dataset pagination', async ({ page }) => {
    await loginAsOwner(page)
    
    // Test pagination with large dataset
    const pageResponse = await page.request.get('/api/clients?page=1&limit=20')
    expect(pageResponse.ok()).toBeTruthy()
    
    const pageData = await pageResponse.json()
    expect(pageData.data.length).toBeLessThanOrEqual(20)
    expect(pageData.pagination).toBeDefined()
    expect(pageData.pagination.total).toBeGreaterThanOrEqual(0)
    expect(pageData.pagination.pages).toBeGreaterThanOrEqual(1)
    
    // Test different page sizes
    const largePage = await page.request.get('/api/clients?page=1&limit=100')
    expect(largePage.ok()).toBeTruthy()
    
    const largePageData = await largePage.json()
    expect(largePageData.data.length).toBeLessThanOrEqual(100)
  })

  test('API-PERF-003: Real-time sync performance', async ({ page }) => {
    await loginAsOwner(page)
    
    // Navigate to clients page to establish real-time connection
    await page.goto('/clients')
    await page.waitForSelector('[data-testid="clients-list"]')
    
    // Create client via API and measure sync time
    const startTime = Date.now()
    const testClient = generateJapaneseCustomer()
    
    await page.request.post('/api/clients', {
      data: testClient
    })
    
    // Wait for real-time update to appear in UI
    await page.waitForSelector(`[data-testid="client-${testClient.familyName}"]`)
    
    const syncTime = Date.now() - startTime
    expect(syncTime).toBeLessThan(PERFORMANCE_TARGETS.realtimeSync)
  })
})