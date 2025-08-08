# SalonX Testing Strategy Guide
**BSM-Driven Testing with 156 Scenarios**

---

## 🎯 Overview

This guide implements a comprehensive testing strategy based on the Behavioral Specification Matrix (BSM) with 156 test scenarios. We'll create tests that validate real salon workflows while maintaining Japanese cultural compliance.

---

## 📋 Testing Architecture

### Test Pyramid
```
         E2E Tests (20%)
        /            \
    Integration (40%)  \
   /                    \
Unit Tests (40%)         \
```

### Coverage Goals
- **Unit Tests**: 90% coverage
- **Integration Tests**: Critical paths
- **E2E Tests**: User journeys
- **Cultural Tests**: 100% compliance

---

## 🧪 Unit Tests Implementation

### 1. Japanese Cultural Validation Tests

Create `src/lib/utils/__tests__/japanese-cultural.test.ts`:
```typescript
import { describe, it, expect } from '@jest/globals'
import {
  formatJapanesePrice,
  formatCustomerName,
  validateCustomerTerminology,
  formatJapanesePhone,
  validateJapanesePhone,
  JAPANESE_TERMINOLOGY
} from '../japanese-cultural'

describe('Japanese Cultural Utilities', () => {
  describe('formatJapanesePrice', () => {
    it('should format prices with tax-included label', () => {
      expect(formatJapanesePrice(1000)).toBe('¥1,100 (税込)')
      expect(formatJapanesePrice(5000)).toBe('¥5,500 (税込)')
      expect(formatJapanesePrice(10000)).toBe('¥11,000 (税込)')
    })

    it('should handle edge cases', () => {
      expect(formatJapanesePrice(0)).toBe('¥0 (税込)')
      expect(formatJapanesePrice(999999)).toBe('¥1,099,998 (税込)')
    })

    it('should round down fractional yen', () => {
      expect(formatJapanesePrice(1001)).toBe('¥1,101 (税込)')
      expect(formatJapanesePrice(999.99)).toBe('¥1,099 (税込)')
    })
  })

  describe('formatCustomerName', () => {
    it('should format names with proper honorific', () => {
      expect(formatCustomerName('田中', '太郎')).toBe('田中 太郎 様')
      expect(formatCustomerName('山田', '花子')).toBe('山田 花子 様')
    })

    it('should handle single character names', () => {
      expect(formatCustomerName('李', '明')).toBe('李 明 様')
    })

    it('should handle long names', () => {
      const longName = '寿限無寿限無五劫'
      expect(formatCustomerName(longName, '太郎')).toBe(`${longName} 太郎 様`)
    })
  })

  describe('validateCustomerTerminology', () => {
    it('should reject all forbidden terms', () => {
      const forbiddenTests = [
        { text: '顧客の情報', expected: false },
        { text: 'customer data', expected: false },
        { text: 'user profile', expected: false },
        { text: 'client information', expected: false },
        { text: 'お客様の情報', expected: true },
        { text: '田中様のご予約', expected: true }
      ]

      forbiddenTests.forEach(({ text, expected }) => {
        expect(validateCustomerTerminology(text)).toBe(expected)
      })
    })

    it('should be case insensitive', () => {
      expect(validateCustomerTerminology('CUSTOMER')).toBe(false)
      expect(validateCustomerTerminology('Customer')).toBe(false)
      expect(validateCustomerTerminology('顧客')).toBe(false)
    })

    it('should check within larger text', () => {
      expect(validateCustomerTerminology('本日のcustomerは10名です')).toBe(false)
      expect(validateCustomerTerminology('本日のお客様は10名です')).toBe(true)
    })
  })

  describe('validateJapanesePhone', () => {
    it('should validate correct phone formats', () => {
      const validPhones = [
        '09012345678',  // Mobile 11 digits
        '08012345678',  // Mobile 11 digits
        '07012345678',  // Mobile 11 digits
        '0312345678',   // Tokyo landline 10 digits
        '0612345678',   // Osaka landline 10 digits
      ]

      validPhones.forEach(phone => {
        const result = validateJapanesePhone(phone)
        expect(result.isValid).toBe(true)
        expect(result.errors).toHaveLength(0)
      })
    })

    it('should reject invalid formats', () => {
      const invalidPhones = [
        '123456789',      // Too short
        '090123456789',   // Too long
        '1234567890',     // Doesn't start with 0
        'abc1234567',     // Contains letters
      ]

      invalidPhones.forEach(phone => {
        const result = validateJapanesePhone(phone)
        expect(result.isValid).toBe(false)
        expect(result.errors.length).toBeGreaterThan(0)
      })
    })
  })

  describe('formatJapanesePhone', () => {
    it('should format mobile numbers correctly', () => {
      expect(formatJapanesePhone('09012345678')).toBe('090-1234-5678')
      expect(formatJapanesePhone('08087654321')).toBe('080-8765-4321')
    })

    it('should format landline numbers correctly', () => {
      expect(formatJapanesePhone('0312345678')).toBe('03-1234-5678')
      expect(formatJapanesePhone('0612345678')).toBe('06-1234-5678')
    })

    it('should handle already formatted numbers', () => {
      expect(formatJapanesePhone('090-1234-5678')).toBe('090-1234-5678')
    })
  })
})
```

### 2. Business Logic Tests

Create `src/lib/api/__tests__/clients.test.ts`:
```typescript
import { describe, it, expect, jest, beforeEach } from '@jest/globals'
import { searchClients, createClient, updateClient } from '../clients'
import { createClient as createSupabaseClient } from '@/lib/supabase/client'

// Mock Supabase
jest.mock('@/lib/supabase/client')

describe('Clients API', () => {
  let mockSupabase: any

  beforeEach(() => {
    mockSupabase = {
      from: jest.fn().mockReturnThis(),
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      or: jest.fn().mockReturnThis(),
      single: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
    }
    
    ;(createSupabaseClient as jest.Mock).mockReturnValue(mockSupabase)
  })

  describe('searchClients', () => {
    it('should search by family name and given name', async () => {
      const mockData = [
        { id: '1', family_name: '田中', given_name: '太郎' },
        { id: '2', family_name: '田中', given_name: '花子' }
      ]
      
      mockSupabase.limit.mockResolvedValue({ data: mockData, error: null })

      const results = await searchClients('田中')

      expect(mockSupabase.or).toHaveBeenCalledWith(
        'family_name.ilike.%田中%,given_name.ilike.%田中%'
      )
      expect(results).toHaveLength(2)
      expect(results[0].displayName).toBe('田中 太郎 様')
    })

    it('should handle empty search results', async () => {
      mockSupabase.limit.mockResolvedValue({ data: [], error: null })

      const results = await searchClients('存在しない名前')
      
      expect(results).toHaveLength(0)
    })

    it('should throw on database error', async () => {
      mockSupabase.limit.mockResolvedValue({ 
        data: null, 
        error: new Error('Database error') 
      })

      await expect(searchClients('test')).rejects.toThrow('Database error')
    })

    it('should limit results to 20', async () => {
      await searchClients('test')
      
      expect(mockSupabase.limit).toHaveBeenCalledWith(20)
    })
  })

  describe('createClient', () => {
    it('should validate and create client', async () => {
      const formData = {
        familyName: '山田',
        givenName: '太郎',
        phone: '09012345678',
        email: 'yamada@example.com'
      }

      const mockCreated = {
        id: '123',
        family_name: '山田',
        given_name: '太郎',
        phone: '09012345678',
        email: 'yamada@example.com'
      }

      mockSupabase.single.mockResolvedValue({ data: mockCreated, error: null })

      const result = await createClient(formData)

      expect(mockSupabase.insert).toHaveBeenCalledWith({
        family_name: '山田',
        given_name: '太郎',
        phone: '09012345678',
        email: 'yamada@example.com'
      })
      expect(result.id).toBe('123')
    })

    it('should reject invalid email', async () => {
      const formData = {
        familyName: '山田',
        givenName: '太郎',
        email: 'invalid-email'
      }

      await expect(createClient(formData)).rejects.toThrow()
    })

    it('should require family and given names', async () => {
      const formData = {
        familyName: '',
        givenName: ''
      }

      await expect(createClient(formData)).rejects.toThrow()
    })
  })
})
```

### 3. Component Tests

Create `src/components/forms/__tests__/ClientForm.test.tsx`:
```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ClientForm } from '../ClientForm'
import { createClient } from '@/lib/api/clients'
import { toast } from '@/components/ui/use-toast'

// Mock dependencies
jest.mock('@/lib/api/clients')
jest.mock('@/components/ui/use-toast')

describe('ClientForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render all form fields', () => {
    render(<ClientForm />)
    
    expect(screen.getByLabelText('姓')).toBeInTheDocument()
    expect(screen.getByLabelText('名')).toBeInTheDocument()
    expect(screen.getByLabelText('電話番号')).toBeInTheDocument()
    expect(screen.getByLabelText('メールアドレス')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '登録' })).toBeInTheDocument()
  })

  it('should show validation errors for required fields', async () => {
    render(<ClientForm />)
    
    const submitButton = screen.getByRole('button', { name: '登録' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('姓を入力してください')).toBeInTheDocument()
      expect(screen.getByText('名を入力してください')).toBeInTheDocument()
    })
  })

  it('should successfully submit valid form data', async () => {
    const mockCreatedClient = { id: '123' }
    ;(createClient as jest.Mock).mockResolvedValue(mockCreatedClient)

    render(<ClientForm />)
    
    await userEvent.type(screen.getByLabelText('姓'), '田中')
    await userEvent.type(screen.getByLabelText('名'), '太郎')
    await userEvent.type(screen.getByLabelText('電話番号'), '09012345678')
    await userEvent.type(screen.getByLabelText('メールアドレス'), 'tanaka@example.com')
    
    const submitButton = screen.getByRole('button', { name: '登録' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(createClient).toHaveBeenCalledWith({
        familyName: '田中',
        givenName: '太郎',
        phone: '09012345678',
        email: 'tanaka@example.com'
      })
      
      expect(toast).toHaveBeenCalledWith({
        title: '登録完了',
        description: 'お客様情報を登録しました'
      })
    })
  })

  it('should show error toast on submission failure', async () => {
    ;(createClient as jest.Mock).mockRejectedValue(new Error('API Error'))

    render(<ClientForm />)
    
    await userEvent.type(screen.getByLabelText('姓'), '田中')
    await userEvent.type(screen.getByLabelText('名'), '太郎')
    
    const submitButton = screen.getByRole('button', { name: '登録' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(toast).toHaveBeenCalledWith({
        title: '申し訳ございません、エラーが発生しました',
        variant: 'destructive'
      })
    })
  })

  it('should disable submit button during submission', async () => {
    ;(createClient as jest.Mock).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 1000))
    )

    render(<ClientForm />)
    
    await userEvent.type(screen.getByLabelText('姓'), '田中')
    await userEvent.type(screen.getByLabelText('名'), '太郎')
    
    const submitButton = screen.getByRole('button', { name: '登録' })
    fireEvent.click(submitButton)

    expect(submitButton).toBeDisabled()
    expect(screen.getByRole('button', { name: '読み込み中...' })).toBeInTheDocument()
  })

  it('should validate email format', async () => {
    render(<ClientForm />)
    
    await userEvent.type(screen.getByLabelText('メールアドレス'), 'invalid-email')
    
    const submitButton = screen.getByRole('button', { name: '登録' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('正しいメールアドレスを入力してください')).toBeInTheDocument()
    })
  })

  it('should validate phone number format', async () => {
    render(<ClientForm />)
    
    await userEvent.type(screen.getByLabelText('電話番号'), '123-abc-456')
    
    const submitButton = screen.getByRole('button', { name: '登録' })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText('正しい電話番号を入力してください')).toBeInTheDocument()
    })
  })
})
```

---

## 🔗 Integration Tests

### 1. Database Integration Tests

Create `src/lib/supabase/__tests__/clients.integration.test.ts`:
```typescript
import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals'
import { createClient } from '@supabase/supabase-js'
import { searchClients, createClient as apiCreateClient } from '@/lib/api/clients'

// Only run in integration test environment
const INTEGRATION_TEST = process.env.INTEGRATION_TEST === 'true'

describe.skipIf(!INTEGRATION_TEST)('Clients Database Integration', () => {
  let supabase: any
  let testSalonId: string

  beforeAll(async () => {
    supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Create test salon
    const { data: salon } = await supabase
      .from('salons')
      .insert({ name: 'Test Salon' })
      .select()
      .single()
    
    testSalonId = salon.id
  })

  afterAll(async () => {
    // Clean up test data
    await supabase
      .from('salons')
      .delete()
      .eq('id', testSalonId)
  })

  beforeEach(async () => {
    // Clear clients for test salon
    await supabase
      .from('clients')
      .delete()
      .eq('salon_id', testSalonId)
  })

  it('should create and retrieve client', async () => {
    const clientData = {
      familyName: '統合',
      givenName: 'テスト',
      phone: '09012345678',
      email: 'test@example.com'
    }

    // Create client
    const created = await apiCreateClient(clientData)
    expect(created.id).toBeDefined()
    expect(created.family_name).toBe('統合')

    // Search for client
    const results = await searchClients('統合')
    expect(results).toHaveLength(1)
    expect(results[0].displayName).toBe('統合 テスト 様')
  })

  it('should enforce unique email per salon', async () => {
    const clientData = {
      familyName: 'テスト',
      givenName: '一郎',
      email: 'unique@example.com'
    }

    await apiCreateClient(clientData)

    // Try to create another client with same email
    const duplicateData = {
      familyName: 'テスト',
      givenName: '二郎',
      email: 'unique@example.com'
    }

    await expect(apiCreateClient(duplicateData)).rejects.toThrow()
  })

  it('should handle concurrent searches', async () => {
    // Create multiple clients
    const clients = Array.from({ length: 5 }, (_, i) => ({
      familyName: '並行',
      givenName: `テスト${i}`,
    }))

    await Promise.all(clients.map(c => apiCreateClient(c)))

    // Perform concurrent searches
    const searches = Array(10).fill('並行')
    const results = await Promise.all(searches.map(q => searchClients(q)))

    results.forEach(result => {
      expect(result).toHaveLength(5)
    })
  })

  it('should respect RLS policies', async () => {
    // Create client for test salon
    const client = await apiCreateClient({
      familyName: 'RLS',
      givenName: 'テスト'
    })

    // Try to access from different salon context
    const { data } = await supabase
      .from('clients')
      .select('*')
      .eq('id', client.id)
      .eq('salon_id', 'different-salon-id')

    expect(data).toHaveLength(0) // RLS should prevent access
  })
})
```

### 2. Real-time Integration Tests

Create `src/hooks/__tests__/useRealtimeClients.integration.test.tsx`:
```typescript
import { renderHook, waitFor } from '@testing-library/react'
import { useRealtimeClients } from '../useRealtimeClients'
import { createClient } from '@/lib/supabase/client'

describe('useRealtimeClients Integration', () => {
  const testSalonId = 'test-salon-123'
  let supabase: any

  beforeEach(() => {
    supabase = createClient()
  })

  it('should receive real-time updates for new clients', async () => {
    const { result } = renderHook(() => useRealtimeClients(testSalonId))

    // Initial state should be empty
    expect(result.current).toHaveLength(0)

    // Add a new client via Supabase
    const newClient = {
      salon_id: testSalonId,
      family_name: 'リアルタイム',
      given_name: 'テスト'
    }

    await supabase
      .from('clients')
      .insert(newClient)

    // Wait for real-time update
    await waitFor(() => {
      expect(result.current).toHaveLength(1)
      expect(result.current[0].family_name).toBe('リアルタイム')
    }, { timeout: 5000 })
  })

  it('should handle updates to existing clients', async () => {
    // Create initial client
    const { data: client } = await supabase
      .from('clients')
      .insert({
        salon_id: testSalonId,
        family_name: '更新前',
        given_name: 'テスト'
      })
      .select()
      .single()

    const { result } = renderHook(() => useRealtimeClients(testSalonId))

    // Wait for initial load
    await waitFor(() => {
      expect(result.current).toHaveLength(1)
    })

    // Update the client
    await supabase
      .from('clients')
      .update({ family_name: '更新後' })
      .eq('id', client.id)

    // Wait for real-time update
    await waitFor(() => {
      expect(result.current[0].family_name).toBe('更新後')
    })
  })

  it('should handle client deletions', async () => {
    // Create client
    const { data: client } = await supabase
      .from('clients')
      .insert({
        salon_id: testSalonId,
        family_name: '削除',
        given_name: 'テスト'
      })
      .select()
      .single()

    const { result } = renderHook(() => useRealtimeClients(testSalonId))

    // Wait for initial load
    await waitFor(() => {
      expect(result.current).toHaveLength(1)
    })

    // Delete the client
    await supabase
      .from('clients')
      .delete()
      .eq('id', client.id)

    // Wait for real-time update
    await waitFor(() => {
      expect(result.current).toHaveLength(0)
    })
  })
})
```

---

## 🎬 E2E Tests (BSM Scenarios)

### 1. Authentication Flow (AUTH-001 to AUTH-004)

Create `e2e/auth.spec.ts`:
```typescript
import { test, expect } from '@playwright/test'

test.describe('Authentication Flow', () => {
  test('AUTH-001: Successful login redirects to dashboard', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[type="email"]', 'test@salonx.jp')
    await page.fill('input[type="password"]', 'testpass123')
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL('/dashboard')
    await expect(page.locator('h1')).toContainText('SalonX Admin')
  })

  test('AUTH-002: Shows error for invalid credentials', async ({ page }) => {
    await page.goto('/login')
    
    await page.fill('input[type="email"]', 'test@salonx.jp')
    await page.fill('input[type="password"]', 'wrongpassword')
    await page.click('button[type="submit"]')

    await expect(page.locator('text=メールアドレスまたはパスワードが正しくありません')).toBeVisible()
    
    // Password field should be cleared
    const passwordField = page.locator('input[type="password"]')
    await expect(passwordField).toHaveValue('')
    
    // Email should remain
    const emailField = page.locator('input[type="email"]')
    await expect(emailField).toHaveValue('test@salonx.jp')
  })

  test('AUTH-004: Session refresh after 12 hours', async ({ page, context }) => {
    // Login
    await page.goto('/login')
    await page.fill('input[type="email"]', 'test@salonx.jp')
    await page.fill('input[type="password"]', 'testpass123')
    await page.click('button[type="submit"]')

    // Get initial session
    const cookies = await context.cookies()
    const sessionCookie = cookies.find(c => c.name.includes('auth-token'))
    
    // Manipulate time (requires test environment setup)
    await page.evaluate(() => {
      // Mock date 12 hours later
      const future = new Date()
      future.setHours(future.getHours() + 12)
      Date.now = () => future.getTime()
    })

    // Navigate to trigger refresh
    await page.goto('/dashboard')
    
    // Should still be logged in
    await expect(page).toHaveURL('/dashboard')
    
    // Session should be refreshed
    const newCookies = await context.cookies()
    const newSessionCookie = newCookies.find(c => c.name.includes('auth-token'))
    expect(newSessionCookie?.value).not.toBe(sessionCookie?.value)
  })
})
```

### 2. Client Management Flow (CLIENT-001 to CLIENT-006)

Create `e2e/clients.spec.ts`:
```typescript
import { test, expect } from '@playwright/test'

test.describe('Client Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.fill('input[type="email"]', 'test@salonx.jp')
    await page.fill('input[type="password"]', 'testpass123')
    await page.click('button[type="submit"]')
    await page.waitForURL('/dashboard')
  })

  test('CLIENT-001: Quick search with real-time results', async ({ page }) => {
    await page.goto('/clients')
    
    const searchInput = page.locator('input[placeholder="お客様を検索"]')
    
    // Start typing
    await searchInput.type('田中')
    
    // Results should appear quickly
    const startTime = Date.now()
    await expect(page.locator('[data-testid="search-results"]')).toBeVisible()
    const responseTime = Date.now() - startTime
    
    expect(responseTime).toBeLessThan(200) // Must be under 200ms
    
    // Should show matching results
    await expect(page.locator('text=田中')).toBeVisible()
    
    // Should show last visit date
    await expect(page.locator('text=最終来店:')).toBeVisible()
  })

  test('CLIENT-002: Register new client with minimal fields', async ({ page }) => {
    await page.goto('/clients/new')
    
    // Fill only required fields
    await page.fill('input[name="familyName"]', '新規')
    await page.fill('input[name="givenName"]', '顧客')
    
    await page.click('button:has-text("登録")')
    
    // Should show success message
    await expect(page.locator('text=お客様情報を登録しました')).toBeVisible()
    
    // Should redirect to client detail
    await expect(page).toHaveURL(/\/clients\/[a-f0-9-]+/)
    
    // Should display formal name
    await expect(page.locator('h1')).toContainText('新規 顧客 様')
  })

  test('CLIENT-003: Photo upload with compression', async ({ page }) => {
    // Navigate to existing client
    await page.goto('/clients/test-client-id')
    
    // Upload photo
    const fileInput = page.locator('input[type="file"]')
    await fileInput.setInputFiles('./test-fixtures/large-photo.jpg') // 5MB file
    
    // Should show upload progress
    await expect(page.locator('[data-testid="upload-progress"]')).toBeVisible()
    
    // Should complete upload
    await expect(page.locator('text=アップロード完了')).toBeVisible({ timeout: 10000 })
    
    // Should show thumbnail
    const thumbnail = page.locator('[data-testid="photo-thumbnail"]')
    await expect(thumbnail).toBeVisible()
    
    // Verify compression (check network request)
    const uploadRequest = page.waitForRequest(req => 
      req.url().includes('/storage/v1/object') && req.method() === 'POST'
    )
    
    const request = await uploadRequest
    const contentLength = request.headers()['content-length']
    expect(parseInt(contentLength)).toBeLessThan(1024 * 1024) // Under 1MB
  })

  test('CLIENT-006: Duplicate client warning', async ({ page }) => {
    await page.goto('/clients/new')
    
    // Enter name that already exists
    await page.fill('input[name="familyName"]', '山田')
    await page.fill('input[name="givenName"]', '太郎')
    
    // Tab out to trigger check
    await page.press('input[name="givenName"]', 'Tab')
    
    // Should show warning
    await expect(page.locator('text=類似のお客様が見つかりました')).toBeVisible()
    
    // Should show existing client
    await expect(page.locator('[data-testid="duplicate-warning"]')).toContainText('山田 太郎')
    await expect(page.locator('[data-testid="duplicate-warning"]')).toContainText('090-1234-5678')
    
    // Can still proceed
    const proceedButton = page.locator('button:has-text("新規登録を続ける")')
    await expect(proceedButton).toBeEnabled()
  })
})
```

### 3. Appointment Flow (APPT-001 to APPT-006)

Create `e2e/appointments.spec.ts`:
```typescript
import { test, expect } from '@playwright/test'

test.describe('Appointment Management', () => {
  test('APPT-002: Prevents double booking with suggestions', async ({ page }) => {
    await page.goto('/appointments')
    
    // Try to book already taken slot
    await page.click('[data-time="14:00"][data-date="2024-02-01"]')
    
    // Fill appointment form
    await page.selectOption('select[name="clientId"]', 'client-123')
    await page.selectOption('select[name="serviceId"]', 'haircut')
    await page.click('button:has-text("予約する")')
    
    // Should show conflict warning
    await expect(page.locator('.alert-dialog')).toBeVisible()
    await expect(page.locator('.alert-dialog')).toContainText('この時間は既に予約があります')
    
    // Should show conflicting appointment details
    await expect(page.locator('.conflict-details')).toContainText('田中 様')
    await expect(page.locator('.conflict-details')).toContainText('14:00 - 15:00')
    
    // Should suggest nearby slots
    await expect(page.locator('.suggested-slots')).toContainText('13:00')
    await expect(page.locator('.suggested-slots')).toContainText('15:00')
    
    // Can select suggested slot
    await page.click('.suggested-slots button:has-text("15:00")')
    await expect(page.locator('input[name="time"]')).toHaveValue('15:00')
  })

  test('APPT-004: Walk-in appointment quick booking', async ({ page }) => {
    await page.goto('/appointments')
    
    // Click walk-in button
    await page.click('button:has-text("ウォークイン")')
    
    // Form should have current time
    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${Math.floor(now.getMinutes() / 30) * 30}`
    await expect(page.locator('input[name="time"]')).toHaveValue(currentTime)
    
    // Client creation should be optional
    await expect(page.locator('input[name="clientName"]')).toHaveAttribute('placeholder', 'お名前（任意）')
    
    // Select service
    await page.selectOption('select[name="serviceId"]', 'quickcut')
    
    // Submit
    await page.click('button:has-text("予約する")')
    
    // Should complete quickly
    await expect(page.locator('text=予約を登録しました')).toBeVisible({ timeout: 2000 })
    
    // Should appear on calendar immediately
    await expect(page.locator(`[data-time="${currentTime}"] .appointment-card`)).toBeVisible()
  })
})
```

---

## 🏃 Performance Tests

Create `performance/load-test.js`:
```javascript
import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [
    { duration: '2m', target: 20 }, // Ramp up to 20 users
    { duration: '5m', target: 20 }, // Stay at 20 users
    { duration: '2m', target: 0 },  // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'], // 95% of requests under 200ms
    http_req_failed: ['rate<0.1'],    // Error rate under 10%
  },
}

const BASE_URL = 'http://localhost:3000'

export default function () {
  // Search clients
  const searchRes = http.get(`${BASE_URL}/api/clients?search=田中`)
  check(searchRes, {
    'search status is 200': (r) => r.status === 200,
    'search response time < 200ms': (r) => r.timings.duration < 200,
    'search returns results': (r) => JSON.parse(r.body).data.length > 0,
  })

  sleep(1)

  // Create appointment
  const appointmentData = {
    clientId: 'test-client-123',
    serviceId: 'test-service-123',
    staffId: 'test-staff-123',
    startTime: new Date().toISOString(),
  }

  const createRes = http.post(
    `${BASE_URL}/api/appointments`,
    JSON.stringify(appointmentData),
    { headers: { 'Content-Type': 'application/json' } }
  )

  check(createRes, {
    'create status is 201': (r) => r.status === 201,
    'create response time < 200ms': (r) => r.timings.duration < 200,
  })

  sleep(2)
}
```

---

## 🎯 Test Execution Strategy

### 1. Local Development
```bash
# Unit tests (watch mode)
pnpm test:unit --watch

# Integration tests
pnpm test:integration

# E2E tests
pnpm test:e2e

# All tests with coverage
pnpm test:all --coverage
```

### 2. CI/CD Pipeline
```yaml
name: Test Suite

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: supabase/postgres
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: pnpm install
        
      - name: Run unit tests
        run: pnpm test:unit --coverage
        
      - name: Run integration tests
        run: pnpm test:integration
        env:
          INTEGRATION_TEST: true
          
      - name: Run E2E tests
        run: pnpm test:e2e
        
      - name: Upload coverage
        uses: codecov/codecov-action@v3
```

### 3. Test Reporting

Create custom test reporter for Japanese output:
```typescript
class JapaneseReporter {
  onRunComplete(contexts, results) {
    console.log('\n📊 テスト結果サマリー\n')
    console.log(`✅ 成功: ${results.numPassedTests}`)
    console.log(`❌ 失敗: ${results.numFailedTests}`)
    console.log(`⏭️  スキップ: ${results.numPendingTests}`)
    console.log(`📁 テストスイート: ${results.numTotalTestSuites}`)
    console.log(`🧪 総テスト数: ${results.numTotalTests}`)
    console.log(`⏱️  実行時間: ${(results.testResults.reduce((acc, r) => acc + r.perfStats.runtime, 0) / 1000).toFixed(2)}秒`)
    
    if (results.numFailedTests > 0) {
      console.log('\n❌ 失敗したテスト:')
      results.testResults.forEach(suite => {
        suite.testResults
          .filter(test => test.status === 'failed')
          .forEach(test => {
            console.log(`  - ${test.fullName}`)
            console.log(`    ${test.failureMessages[0]}`)
          })
      })
    }
    
    console.log('\n📈 カバレッジ:')
    console.log(`  - ライン: ${results.coverageMap?.getCoverageSummary().lines.pct.toFixed(1)}%`)
    console.log(`  - 関数: ${results.coverageMap?.getCoverageSummary().functions.pct.toFixed(1)}%`)
    console.log(`  - ブランチ: ${results.coverageMap?.getCoverageSummary().branches.pct.toFixed(1)}%`)
  }
}
```

---

## 📋 Testing Checklist

### Before Each Feature
- [ ] Write unit tests for utilities
- [ ] Write component tests
- [ ] Write integration tests
- [ ] Write E2E tests for user journey
- [ ] Verify Japanese compliance
- [ ] Check performance benchmarks

### Before Each Release
- [ ] All tests passing
- [ ] Coverage > 80%
- [ ] No console errors
- [ ] Performance tests pass
- [ ] Security tests pass
- [ ] Japanese terminology validated

This comprehensive testing strategy ensures the SalonX system is reliable, performant, and culturally compliant.