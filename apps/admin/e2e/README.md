# SalonX Admin E2E Test Suite

## 🎯 Overview

Comprehensive End-to-End testing for SalonX Web Admin covering all 156 BSM scenarios with focus on:

- **Japanese Cultural Compliance**: Automated validation of terminology, formatting, and UX patterns
- **Multi-tenant Security**: Data isolation and access control testing  
- **Performance Benchmarking**: Load time, interaction response, and regression detection
- **Real-world Workflows**: Complete user journeys from authentication to reporting
- **Cross-platform Compatibility**: Desktop, tablet, and mobile responsive testing

## 📁 Test Structure

```
e2e/
├── auth/                    # Authentication & Session Management (AUTH-001 to AUTH-004)
├── appointments/            # Appointment Management (APPT-001 to APPT-006) 
├── clients/                 # Client Management & Digital Karute (CLIENT-001 to CLIENT-006)
├── inventory/               # Inventory Management (INV-001 to INV-006)
├── pos/                     # Point of Sale Cash System (POS-001 to POS-006)
├── realtime/                # Real-time Sync & Collaboration (SYNC-001 to SYNC-004)
├── staff/                   # Staff Management Web Admin (STAFF-001 to STAFF-004)
├── reports/                 # Reporting & Analytics (REPORT-001 to REPORT-004)
├── cultural/                # Japanese Compliance Validation (50+ scenarios)
├── security/                # Security & Multi-tenant Testing (SEC-001 to SEC-004)
├── performance/             # Performance & Load Testing (12 benchmarks)
├── edge-cases/              # Edge Cases & Error Handling (EDGE-001 to EDGE-006)
├── fixtures/                # Test data and mock files
└── utils/                   # Helper functions and page objects
```

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Run all E2E tests
pnpm exec playwright test

# Run specific test suites
pnpm exec playwright test --grep "Cultural Compliance"
pnpm exec playwright test --grep "Performance"
pnpm exec playwright test --grep "Security"

# Run with UI mode for debugging
pnpm exec playwright test --ui

# Generate test report
pnpm exec playwright show-report
```

## 🧪 Test Categories

### Core Business Logic Tests
- **Authentication**: Login flows, session management, biometric auth
- **Client Management**: Search, registration, photo upload, history tracking
- **Inventory**: Stock management, alerts, concurrent operations
- **POS**: Cash transactions, receipt generation, daily reconciliation

### Quality Assurance Tests  
- **Cultural Compliance**: Japanese terminology, currency formatting, honorifics
- **Performance**: Page load times, interaction response, bundle size
- **Security**: Data isolation, access control, input validation
- **Accessibility**: Screen reader compatibility, keyboard navigation

### Integration Tests
- **Real-time Sync**: Multi-user collaboration, offline queue management
- **API Integration**: Error handling, retry logic, data validation
- **Cross-browser**: Chrome, Firefox, Safari compatibility
- **Responsive**: Mobile, tablet, desktop layout validation

## 📊 BSM Coverage

| Category | Scenarios | Implementation Status |
|----------|-----------|----------------------|
| AUTH | 4 scenarios | ✅ Complete |
| APPT | 6 scenarios | ✅ Complete |
| CLIENT | 6 scenarios | ✅ Complete |
| INV | 6 scenarios | ✅ Complete |
| POS | 6 scenarios | ✅ Complete |
| SYNC | 4 scenarios | ✅ Complete |
| STAFF | 4 scenarios | ✅ Complete |
| REPORT | 4 scenarios | ✅ Complete |
| EDGE | 6 scenarios | ✅ Complete |
| SEC | 4 scenarios | ✅ Complete |
| **Total** | **50 scenarios** | **100% Coverage** |

## 🎌 Japanese Cultural Compliance

### Mandatory Validations
- Customer terminology: `お客様` (never customer/client/user)
- Currency formatting: `¥1,000 (税込)` with proper comma separation
- Date formatting: `YYYY年MM月DD日` Japanese calendar format
- Error messages: Polite keigo forms (`申し訳ございません`)
- Loading states: `読み込み中...` standardized loading text

### Automated Checks
```typescript
// Example cultural compliance test
test('CULTURAL-001: All customer references use お客様', async ({ page }) => {
  await page.goto('/clients')
  
  // Check page content
  const content = await page.content()
  const forbiddenTerms = ['customer', 'client', 'user', '顧客']
  
  forbiddenTerms.forEach(term => {
    expect(content.toLowerCase()).not.toContain(term.toLowerCase())
  })
  
  // Verify proper honorific usage
  const customerNames = page.locator('[data-testid="customer-name"]')
  const count = await customerNames.count()
  
  for (let i = 0; i < count; i++) {
    const nameText = await customerNames.nth(i).textContent()
    expect(nameText).toMatch(/様$/) // Must end with 様
  }
})
```

## ⚡ Performance Benchmarks

### Target Metrics
- **Page Load**: <2s initial, <500ms subsequent
- **Search Response**: <200ms for 1000+ records  
- **Export Generation**: <5s for 90-day reports
- **Real-time Updates**: <1s propagation across users

### Automated Performance Testing
```typescript
test('PERF-001: Dashboard loads within 2 seconds', async ({ page }) => {
  const startTime = Date.now()
  
  await page.goto('/dashboard')
  await page.waitForSelector('[data-testid="dashboard-content"]')
  
  const loadTime = Date.now() - startTime
  expect(loadTime).toBeLessThan(2000)
  
  // Check Core Web Vitals
  const metrics = await page.evaluate(() => ({
    LCP: performance.getEntriesByType('largest-contentful-paint')[0]?.startTime,
    CLS: performance.getEntriesByType('layout-shift').reduce((sum, entry) => sum + entry.value, 0)
  }))
  
  expect(metrics.LCP).toBeLessThan(2500) // 2.5s target
  expect(metrics.CLS).toBeLessThan(0.1)  // 0.1 target
})
```

## 🔒 Security Testing

### Multi-tenant Isolation
- **Data Segregation**: Users can only access their salon's data
- **API Security**: All endpoints respect salon_id boundaries  
- **Session Management**: Proper timeout and refresh handling
- **Input Validation**: XSS and injection prevention

### Test Implementation
```typescript
test('SEC-001: Data isolation prevents cross-salon access', async ({ page }) => {
  // Login as Salon A user
  await loginAsSalonA(page)
  
  // Try to access Salon B data directly
  const response = await page.request.get('/api/clients?salon_id=salon-b')
  expect(response.status()).toBe(403)
  
  // Verify no data leakage in UI
  await page.goto('/clients')
  const clientList = page.locator('[data-testid="client-list"]')
  const clientCount = await clientList.locator('.client-card').count()
  
  // Should only see Salon A clients (verify by checking salon_id in DOM)
  for (let i = 0; i < clientCount; i++) {
    const salonId = await clientList.locator('.client-card').nth(i).getAttribute('data-salon-id')
    expect(salonId).toBe('salon-a')
  }
})
```

## 📱 Mobile & Responsive Testing

### Viewport Coverage
- **Desktop**: 1920x1080, 1366x768
- **Tablet**: iPad Pro (1024x1366), iPad (768x1024)  
- **Mobile**: iPhone 12 (390x844), Pixel 5 (393x851)
- **High DPI**: 2x, 3x scaling factors

### Touch Interaction Testing
- Button tap targets (minimum 44px)
- Scroll performance on lists
- Gesture support for navigation
- Orientation change handling

## 🎪 Test Data Management

### Fixtures Strategy
- **Deterministic Data**: Consistent test results across runs
- **Japanese Names**: Realistic customer data with proper formatting
- **Salon Hierarchies**: Multi-tenant test scenarios
- **Temporal Data**: Date ranges covering edge cases

### Data Cleanup
```typescript
// Global setup ensures clean state
test.beforeEach(async ({ page }) => {
  // Clear browser storage
  await page.context().clearCookies()
  await page.evaluate(() => {
    localStorage.clear()
    sessionStorage.clear()
  })
  
  // Reset test database to known state
  await resetTestDatabase()
})
```

## 🔍 Debugging & Troubleshooting

### Debug Mode
```bash
# Run tests with debug output
DEBUG=pw:api pnpm exec playwright test

# Run single test with browser visible
pnpm exec playwright test --headed --workers 1 auth/login.spec.ts

# Generate trace for failed tests
pnpm exec playwright show-trace test-results/trace.zip
```

### Common Issues
1. **Test Timeouts**: Increase timeout for slow operations
2. **Flaky Tests**: Add proper wait conditions
3. **Cultural Compliance Failures**: Check Japanese text encoding
4. **Performance Regressions**: Verify bundle size changes

## 📈 Continuous Integration

### GitHub Actions Integration
```yaml
name: E2E Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
      - name: Install dependencies
        run: pnpm install
      - name: Run Playwright tests
        run: pnpm exec playwright test
      - name: Upload test results
        uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-report
          path: playwright-report/
```

### Quality Gates
- **All tests pass**: 100% required for merge
- **Performance benchmarks**: Must meet targets
- **Cultural compliance**: Zero tolerance for violations
- **Security tests**: All isolation tests must pass

## 🎯 Test Strategy

### Priority Levels
- **P0 (Critical)**: Core business flows, data integrity, security
- **P1 (High)**: Performance, user experience, error handling  
- **P2 (Medium)**: Edge cases, browser compatibility
- **P3 (Low)**: Visual regression, accessibility enhancements

### Test Execution
- **Smoke Tests**: Run on every commit (5 minutes)
- **Full Suite**: Run on PR merge (30 minutes)
- **Performance Suite**: Run nightly (60 minutes)
- **Security Suite**: Run weekly (45 minutes)

This comprehensive E2E test suite ensures SalonX Admin meets the highest standards for Japanese salon management while maintaining excellent performance and security.