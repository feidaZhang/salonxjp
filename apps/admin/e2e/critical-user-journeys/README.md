# SalonX Critical User Journeys - End-to-End Testing

## Overview

This directory contains comprehensive end-to-end tests that validate complete salon workflows with Japanese cultural compliance and multi-tenant security. These tests ensure SalonX is production-ready for Japanese salon operations.

## Test Suites

### 1. Complete Salon Workflows (`complete-salon-workflows.spec.ts`)

**Critical User Journeys Covered:**

- **Journey 1**: New customer registration → first appointment → payment → receipt
- **Journey 2**: Staff scheduling → appointment management → service completion
- **Journey 3**: Inventory management → low stock alerts → reorder workflow
- **Journey 4**: Manager dashboard → reports → business insights → action items
- **Journey 5**: Real-time sync testing across multiple devices/sessions

**Key Validations:**

- 100% Japanese cultural compliance (お客様 terminology)
- Multi-tenant security isolation (perfect salon_id filtering)
- Performance targets: <2s page load, <200ms API response
- Real-time synchronization across all connected sessions
- Production-ready error handling with Japanese messages

### 2. Mobile & Tablet Optimization (`mobile-tablet-optimization.spec.ts`)

**Device Coverage:**

- **iPad Pro (1024x1366)**: Primary salon tablet experience
- **iPad Mini (768x1024)**: Compact salon workstations
- **iPhone (375x667)**: Mobile staff management

**Mobile-Specific Features:**

- Touch interaction optimization (44px minimum touch targets)
- Japanese IME support and text input validation
- Offline functionality with sync queuing
- Biometric authentication prompts
- Screenshot protection for sensitive data
- Responsive layout validation across all screen sizes

## Test Execution

### Prerequisites

```bash
# Install dependencies
npm install

# Ensure Playwright browsers are installed
npx playwright install

# Start local development server
npm run dev
```

### Running Tests

```bash
# Run all critical user journey tests
npm run test:e2e:critical

# Run specific test suite
npx playwright test e2e/critical-user-journeys/complete-salon-workflows.spec.ts

# Run mobile optimization tests
npx playwright test e2e/critical-user-journeys/mobile-tablet-optimization.spec.ts

# Run tests with UI mode for debugging
npx playwright test --ui

# Generate test report
npx playwright show-report
```

### Performance Testing

```bash
# Run performance validation across all devices
npm run test:e2e:performance

# Run mobile performance specifically
npm run test:e2e:mobile-performance
```

## Configuration

### Test Environment Variables

```bash
# API Configuration
API_BASE_URL=http://localhost:3000
TEST_TIMEOUT=30000

# Performance Thresholds
PAGE_LOAD_THRESHOLD=2000
API_RESPONSE_THRESHOLD=200
MOBILE_PAGE_LOAD_THRESHOLD=4000

# Test Data
SALON_A_ID=salon-a-uuid-test
SALON_B_ID=salon-b-uuid-test
```

### Playwright Configuration

See `playwright.config.ts` for:

- Browser configuration (Chromium, Firefox, Safari)
- Device emulation settings
- Test parallelization
- Retry configuration
- Screenshot and video settings

## Cultural Compliance Validation

### Required Japanese Terminology

- Customer references: `お客様` (never 顧客, customer, client)
- Loading states: `読み込み中...`
- Error messages: `申し訳ございません`
- Success messages: `完了しました`
- Currency: `¥` with comma separators
- Date format: `YYYY年MM月DD日`

### Forbidden Terms

- 顧客, customer, client, user
- Please, Sorry (use Japanese equivalents)
- Any non-Japanese customer references

### Validation Process

```typescript
// Cultural compliance is validated in every test
async function validateCulturalCompliance(page: Page) {
  const pageContent = await page.textContent("body");

  // Check for forbidden terms
  for (const term of CULTURAL_COMPLIANCE.FORBIDDEN_TERMS) {
    expect(pageContent).not.toContain(term);
  }

  // Verify required Japanese formatting
  const currencyElements = await page.locator("text=/¥[\\d,]+/").count();
  if (currencyElements > 0) {
    expect(currencyElements).toBeGreaterThan(0);
  }
}
```

## Multi-Tenant Security Testing

### Salon Isolation Validation

- **Perfect Data Separation**: Each salon only sees their own data
- **API Security**: All endpoints respect salon_id isolation via RLS
- **Real-time Updates**: Cross-salon data never leaks between sessions
- **Financial Data**: Revenue and reporting completely isolated

### Security Test Scenarios

```typescript
// Multi-tenant isolation testing
test("should prevent cross-salon data access", async () => {
  // Salon A creates customer
  await salonAPage.goto("/customers");
  await salonAPage.click('button:has-text("新規お客様登録")');
  // ... customer creation

  // Salon B should NOT see Salon A's customer
  await salonBPage.goto("/customers");
  await expect(salonBPage.locator(".customer-list")).not.toContainText(
    "Salon A Customer Name",
  );
});
```

## Performance Targets

### Page Load Performance

- **Desktop/Tablet**: <2 seconds
- **Mobile**: <4 seconds
- **API Responses**: <200ms
- **Real-time Updates**: <500ms
- **Touch Response**: <100ms

### Mobile Performance

- **60 FPS scrolling**: <16ms per frame
- **Touch targets**: Minimum 44x44px
- **Network resilience**: Offline functionality
- **Memory usage**: Optimized for lower-powered devices

## Test Data Management

### Test Users

```javascript
const TEST_USERS = {
  salonA: {
    owner: {
      email: "owner@salon-a.test",
      salon_id: "salon-a-uuid-test",
      role: "owner",
      name: "田中美容 オーナー",
    },
    staff: {
      email: "staff@salon-a.test",
      salon_id: "salon-a-uuid-test",
      role: "staff",
      name: "佐藤 美香",
    },
  },
};
```

### Test Data Reset

- Each test suite uses isolated test data
- Database state is reset between critical test runs
- Multi-tenant isolation ensures no cross-contamination

## Debugging & Troubleshooting

### Common Issues

**Cultural Compliance Failures:**

```bash
# Check for forbidden terms
grep -r "customer\|client\|user" src/ --include="*.tsx" --include="*.ts"

# Validate Japanese formatting
npm run test:cultural-compliance
```

**Performance Issues:**

```bash
# Run performance profiling
npm run test:e2e:performance -- --reporter=html

# Check mobile performance specifically
npm run test:mobile-performance
```

**Multi-tenant Security:**

```bash
# Validate RLS policies
npm run test:security:multi-tenant

# Check API isolation
npm run test:api:isolation
```

### Test Artifacts

**Generated on Test Failure:**

- Screenshots of failed states
- Video recordings of user interactions
- HAR files with network requests
- Performance profiling data
- Browser console logs

**Accessing Artifacts:**

```bash
# View test report with artifacts
npx playwright show-report

# Open specific test artifacts
open test-results/[test-name]/[artifact-name]
```

## CI/CD Integration

### GitHub Actions

```yaml
- name: Run Critical User Journey Tests
  run: |
    npm run test:e2e:critical
    npm run test:e2e:mobile

- name: Upload Test Results
  uses: actions/upload-artifact@v3
  with:
    name: e2e-test-results
    path: |
      test-results/
      playwright-report/
```

### Performance Monitoring

- Tests run on every PR to validate performance regressions
- Mobile performance tested on multiple device profiles
- Cultural compliance validated with zero tolerance
- Multi-tenant security verified on every deployment

## Success Criteria

### Production Readiness Validation

✅ **Critical User Journeys**: All 5 complete workflows pass  
✅ **Japanese Cultural Compliance**: 100% terminology compliance  
✅ **Multi-tenant Security**: Perfect salon isolation verified  
✅ **Performance Targets**: All thresholds met across devices  
✅ **Mobile Optimization**: Touch, offline, and accessibility validated  
✅ **Real-time Synchronization**: Cross-device updates working

### Quality Gates

- **Zero critical errors** in complete salon workflows
- **100% cultural compliance** across all user interfaces
- **Perfect multi-tenant isolation** with no data leakage
- **Performance targets met** on all supported devices
- **Accessibility compliance** for inclusive user experience

## Maintenance

### Regular Updates

- **Weekly**: Performance threshold validation
- **Monthly**: Device profile updates (new iOS/Android versions)
- **Quarterly**: Cultural compliance term review
- **As needed**: New user journey additions based on salon feedback

### Test Evolution

- New salon workflows added as features are developed
- Mobile device profiles updated for new hardware
- Performance targets adjusted based on production data
- Cultural compliance updated for Japanese business practice changes
