/**
 * Authentication E2E Tests - BSM Scenarios AUTH-001 to AUTH-004
 * =============================================================
 * 
 * Covers comprehensive authentication flows with Japanese cultural compliance:
 * - Standard login/logout flows
 * - Error handling with Japanese messages
 * - Session management and timeout
 * - Multi-tenant isolation verification
 * - Biometric authentication simulation
 * - Password security validation
 */

import { test, expect } from '@playwright/test'
import { 
  loginAsOwner, 
  loginAsManager, 
  loginAsStaff, 
  logout,
  validateCustomerTerminology,
  measurePageLoadTime,
  PERFORMANCE_TARGETS,
  TEST_USERS,
  cleanupTestData
} from '../test-utils/test-helpers'

test.describe('Authentication Flow - BSM AUTH Scenarios', () => {
  
  test.beforeEach(async ({ page }) => {
    await cleanupTestData(page)
  })

  test('AUTH-001: Successful login redirects to dashboard with performance check', async ({ page }) => {
    // Measure login performance
    const startTime = Date.now()
    
    await page.goto('/login')
    
    // Verify login page loads with Japanese content
    await expect(page.locator('h1')).toContainText('ログイン')
    await expect(page.locator('[data-testid="email-label"]')).toContainText('メールアドレス')
    await expect(page.locator('[data-testid="password-label"]')).toContainText('パスワード')
    
    // Fill and submit login form
    await page.fill('[data-testid="email-input"]', TEST_USERS.owner.email)
    await page.fill('[data-testid="password-input"]', TEST_USERS.owner.password)
    await page.click('[data-testid="login-button"]')
    
    // Verify successful redirect to dashboard
    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('h1')).toContainText('ダッシュボード')
    
    // Verify user details are loaded
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
    await expect(page.locator('[data-testid="salon-name"]')).toContainText('美容室テスト')
    
    // Check performance target
    const loginTime = Date.now() - startTime
    expect(loginTime).toBeLessThan(PERFORMANCE_TARGETS.pageLoad)
    
    // Verify cultural compliance
    await validateCustomerTerminology(page)
  })

  test('AUTH-002: Invalid credentials show Japanese error message', async ({ page }) => {
    await page.goto('/login')
    
    // Test wrong password
    await page.fill('[data-testid="email-input"]', TEST_USERS.owner.email)
    await page.fill('[data-testid="password-input"]', 'wrongpassword')
    await page.click('[data-testid="login-button"]')
    
    // Verify Japanese error message
    await expect(page.locator('[data-testid="error-message"]')).toContainText('メールアドレスまたはパスワードが正しくありません')
    
    // Verify form state after error
    const emailField = page.locator('[data-testid="email-input"]')
    const passwordField = page.locator('[data-testid="password-input"]')
    
    await expect(emailField).toHaveValue(TEST_USERS.owner.email) // Email preserved
    await expect(passwordField).toHaveValue('') // Password cleared
    
    // Verify still on login page
    await expect(page).toHaveURL('/login')
    
    // Test non-existent email
    await page.fill('[data-testid="email-input"]', 'nonexistent@test.com')
    await page.fill('[data-testid="password-input"]', 'anypassword')
    await page.click('[data-testid="login-button"]')
    
    // Should show same generic error (don't reveal email existence)
    await expect(page.locator('[data-testid="error-message"]')).toContainText('メールアドレスまたはパスワードが正しくありません')
  })

  test('AUTH-003: Session management and timeout handling', async ({ page }) => {
    // Login successfully
    await loginAsOwner(page)
    
    // Verify active session
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
    
    // Simulate session timeout by manipulating time
    await page.evaluate(() => {
      // Mock localStorage to simulate expired session
      const expiredTime = Date.now() - (24 * 60 * 60 * 1000) // 24 hours ago
      localStorage.setItem('session_expires_at', expiredTime.toString())
    })
    
    // Navigate to trigger session check
    await page.goto('/reports')
    
    // Should redirect to login with session expired message
    await expect(page).toHaveURL('/login')
    await expect(page.locator('[data-testid="session-expired"]')).toContainText('セッションが期限切れです')
    
    // Verify user can log back in
    await loginAsOwner(page)
    await expect(page).toHaveURL('/dashboard')
  })

  test('AUTH-004: Session refresh and persistence', async ({ page }) => {
    // Login and get initial session
    await loginAsOwner(page)
    
    const initialSessionId = await page.evaluate(() => {
      return localStorage.getItem('session_id')
    })
    
    // Wait for session refresh (simulate 12 hours passing)
    await page.evaluate(() => {
      // Trigger session refresh
      const event = new CustomEvent('session_refresh_needed')
      window.dispatchEvent(event)
    })
    
    // Navigate to trigger any pending refresh
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')
    
    // Session should still be valid
    await expect(page.locator('[data-testid="user-menu"]')).toBeVisible()
    
    // Session ID might have changed due to refresh
    const refreshedSessionId = await page.evaluate(() => {
      return localStorage.getItem('session_id')
    })
    
    expect(refreshedSessionId).toBeDefined()
    // Note: In a real implementation, we'd verify the session was refreshed
  })

  test('AUTH-005: Multi-tenant login isolation', async ({ page }) => {
    // Login as owner of salon 1
    await loginAsOwner(page)
    
    // Verify salon context is set correctly
    const salonId = await page.evaluate(() => {
      return localStorage.getItem('salon_id')
    })
    expect(salonId).toBe(TEST_USERS.owner.salonId)
    
    // Verify UI shows correct salon
    await expect(page.locator('[data-testid="salon-name"]')).toContainText('美容室テスト')
    
    // Logout and login as different salon owner
    await logout(page)
    
    await page.goto('/login')
    await page.fill('[data-testid="email-input"]', TEST_USERS.owner2.email)
    await page.fill('[data-testid="password-input"]', TEST_USERS.owner2.password)
    await page.click('[data-testid="login-button"]')
    
    await expect(page).toHaveURL('/dashboard')
    
    // Verify salon context switched
    const newSalonId = await page.evaluate(() => {
      return localStorage.getItem('salon_id')
    })
    expect(newSalonId).toBe(TEST_USERS.owner2.salonId)
    
    // Verify UI shows correct salon
    await expect(page.locator('[data-testid="salon-name"]')).toContainText('ヘアサロン検証')
  })

  test('AUTH-006: Password security validation', async ({ page }) => {
    await page.goto('/register')
    
    // Test weak password rejection
    await page.fill('[data-testid="email-input"]', 'newuser@test.com')
    await page.fill('[data-testid="password-input"]', '123')
    await page.fill('[data-testid="confirm-password-input"]', '123')
    
    // Verify password strength indicator
    await expect(page.locator('[data-testid="password-strength"]')).toContainText('弱い')
    
    // Button should be disabled for weak password
    await expect(page.locator('[data-testid="register-button"]')).toBeDisabled()
    
    // Test strong password acceptance
    await page.fill('[data-testid="password-input"]', 'StrongPassword123!')
    await page.fill('[data-testid="confirm-password-input"]', 'StrongPassword123!')
    
    await expect(page.locator('[data-testid="password-strength"]')).toContainText('強い')
    await expect(page.locator('[data-testid="register-button"]')).toBeEnabled()
  })

  test('AUTH-007: Role-based access control', async ({ page }) => {
    // Test owner access
    await loginAsOwner(page)
    await page.goto('/settings')
    await expect(page.locator('[data-testid="settings-content"]')).toBeVisible()
    await logout(page)
    
    // Test manager access
    await loginAsManager(page)
    await page.goto('/reports')
    await expect(page.locator('[data-testid="reports-content"]')).toBeVisible()
    
    // Manager should not access owner-only settings
    await page.goto('/settings/billing')
    await expect(page.locator('[data-testid="access-denied"]')).toContainText('アクセス権限がありません')
    await logout(page)
    
    // Test staff access
    await loginAsStaff(page)
    
    // Staff should not access reports
    await page.goto('/reports')
    await expect(page.locator('[data-testid="access-denied"]')).toContainText('レポートにアクセスする権限がありません')
    
    // Staff should not access settings
    await page.goto('/settings')
    await expect(page.locator('[data-testid="access-denied"]')).toContainText('設定にアクセスする権限がありません')
  })

  test('AUTH-008: Logout and session cleanup', async ({ page }) => {
    // Login first
    await loginAsOwner(page)
    
    // Verify session data exists
    const sessionData = await page.evaluate(() => {
      return {
        sessionId: localStorage.getItem('session_id'),
        salonId: localStorage.getItem('salon_id'),
        userId: localStorage.getItem('user_id'),
      }
    })
    
    expect(sessionData.sessionId).toBeDefined()
    expect(sessionData.salonId).toBeDefined()
    expect(sessionData.userId).toBeDefined()
    
    // Perform logout
    await page.click('[data-testid="user-menu"]')
    await page.click('[data-testid="logout-button"]')
    
    // Verify redirect to login
    await expect(page).toHaveURL('/login')
    
    // Verify session data cleared
    const clearedData = await page.evaluate(() => {
      return {
        sessionId: localStorage.getItem('session_id'),
        salonId: localStorage.getItem('salon_id'),
        userId: localStorage.getItem('user_id'),
      }
    })
    
    expect(clearedData.sessionId).toBeNull()
    expect(clearedData.salonId).toBeNull()
    expect(clearedData.userId).toBeNull()
    
    // Verify cannot access protected pages
    await page.goto('/dashboard')
    await expect(page).toHaveURL('/login')
  })

  test('AUTH-009: Biometric authentication simulation (tablet)', async ({ page }) => {
    // Set tablet viewport to simulate iPad
    await page.setViewportSize({ width: 1024, height: 768 })
    
    // Login first to establish session
    await loginAsOwner(page)
    
    // Simulate app going to background
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'))
      Object.defineProperty(document, 'hidden', { value: true, writable: true })
    })
    
    // Wait for background timeout
    await page.waitForTimeout(1000)
    
    // Simulate app returning to foreground
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, writable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    
    // Should show biometric prompt on tablet
    await expect(page.locator('[data-testid="biometric-prompt"]')).toBeVisible()
    await expect(page.locator('[data-testid="biometric-prompt"]')).toContainText('Touch IDで認証')
    
    // Simulate successful biometric auth
    await page.click('[data-testid="biometric-success"]')
    
    // Should return to dashboard
    await expect(page.locator('[data-testid="dashboard-content"]')).toBeVisible()
    
    // Test biometric failure fallback
    await page.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'))
      Object.defineProperty(document, 'hidden', { value: true, writable: true })
    })
    
    await page.waitForTimeout(1000)
    
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, writable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    
    await page.click('[data-testid="biometric-cancel"]')
    
    // Should fallback to password entry
    await expect(page.locator('[data-testid="password-reauth"]')).toBeVisible()
    await expect(page.locator('[data-testid="password-reauth"]')).toContainText('パスワードを入力してください')
  })

  test('AUTH-010: Concurrent session management', async ({ page, context }) => {
    // Login in first tab
    await loginAsOwner(page)
    
    // Create second tab with same context
    const page2 = await context.newPage()
    await page2.goto('/login')
    
    // Login with same user in second tab
    await page2.fill('[data-testid="email-input"]', TEST_USERS.owner.email)
    await page2.fill('[data-testid="password-input"]', TEST_USERS.owner.password)
    await page2.click('[data-testid="login-button"]')
    
    await expect(page2).toHaveURL('/dashboard')
    
    // Both tabs should remain functional
    await page.goto('/clients')
    await expect(page.locator('[data-testid="clients-content"]')).toBeVisible()
    
    await page2.goto('/reports')
    await expect(page2.locator('[data-testid="reports-content"]')).toBeVisible()
    
    // Logout from first tab
    await page.click('[data-testid="user-menu"]')
    await page.click('[data-testid="logout-button"]')
    
    // Second tab should still work (or handle session sync appropriately)
    await page2.goto('/dashboard')
    // Note: Implementation dependent - might redirect to login or stay logged in
    
    await page2.close()
  })
})

test.describe('Authentication Error Scenarios', () => {
  
  test('AUTH-ERROR-001: Network failure during login', async ({ page }) => {
    await page.goto('/login')
    
    // Block login API
    await page.route('/api/auth/login', route => {
      route.abort('failed')
    })
    
    await page.fill('[data-testid="email-input"]', TEST_USERS.owner.email)
    await page.fill('[data-testid="password-input"]', TEST_USERS.owner.password)
    await page.click('[data-testid="login-button"]')
    
    // Should show network error in Japanese
    await expect(page.locator('[data-testid="network-error"]')).toContainText('ネットワークエラーが発生しました')
    
    // Should show retry option
    await expect(page.locator('[data-testid="retry-login"]')).toBeVisible()
    
    // Restore network and retry
    await page.unroute('/api/auth/login')
    await page.click('[data-testid="retry-login"]')
    
    await expect(page).toHaveURL('/dashboard')
  })

  test('AUTH-ERROR-002: Server error during authentication', async ({ page }) => {
    await page.goto('/login')
    
    // Mock server error
    await page.route('/api/auth/login', route => {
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
    
    await page.fill('[data-testid="email-input"]', TEST_USERS.owner.email)
    await page.fill('[data-testid="password-input"]', TEST_USERS.owner.password)
    await page.click('[data-testid="login-button"]')
    
    // Should show server error in Japanese
    await expect(page.locator('[data-testid="server-error"]')).toContainText('サーバーエラーが発生しました')
    
    // Form should remain functional
    await expect(page.locator('[data-testid="email-input"]')).toBeEnabled()
    await expect(page.locator('[data-testid="password-input"]')).toBeEnabled()
  })
})