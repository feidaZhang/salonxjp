# SalonX Appointment System - Comprehensive BSM Test Suite

A comprehensive test suite covering all BSM (Behavioral Specification Matrix) scenarios APPT-001 to APPT-006 for the SalonX appointment management system. This test suite ensures complete functionality validation with Japanese cultural compliance and performance benchmarking.

## 📋 BSM Scenarios Covered

### Core Appointment Management (APPT-001 to APPT-006)

| Scenario | Description | Test Focus |
|----------|-------------|------------|
| **APPT-001** | Create Appointment | Real-time updates, tax calculation, cultural compliance |
| **APPT-002** | Double Booking | Conflict prevention, alternative suggestions |
| **APPT-003** | Service Duration | Business hours validation, duration calculations |
| **APPT-004** | Walk-in Client | Quick booking without prior appointment |
| **APPT-005** | Cancellation | Audit trail, Japanese cancellation reasons |
| **APPT-006** | Multi-Service | Multiple services, pricing aggregation |

### Edge Cases & Performance (EDGE-001 to EDGE-006)

| Edge Case | Description | Test Focus |
|-----------|-------------|------------|
| **EDGE-001** | Concurrency | Simultaneous booking conflicts, race conditions |
| **EDGE-002** | Large Data Sets | 1000+ appointments, search performance |
| **EDGE-003** | Time Zones | Japan timezone handling, DST robustness |
| **EDGE-004** | Currency | Large amounts (¥999,999), precision handling |
| **EDGE-005** | Unicode Names | Long names (30+ chars), special Japanese characters |
| **EDGE-006** | Network Failures | Connection drops, offline queuing |

## 🧪 Test Files

### 1. `appointment-bsm-comprehensive.test.tsx`
**Complete BSM scenario testing with React Native Testing Library**

- ✅ All APPT-001 to APPT-006 scenarios
- ✅ Real-time subscription testing
- ✅ Japanese cultural compliance validation
- ✅ Performance benchmarks for calendar rendering
- ✅ Integration tests with Supabase mocking

```typescript
// Example BSM test structure
describe('APPT-001: Create Appointment with Real-time Updates', () => {
  test('APPT-001-01: Should create appointment and update calendar in real-time', async () => {
    // Test implementation with cultural compliance checks
  })
})
```

### 2. `appointment-components.test.tsx`
**UI component interaction testing**

- ✅ CalendarDayView time slot interactions
- ✅ NewBookingModal form validation
- ✅ AppointmentDetailsModal editing flow
- ✅ StaffFilterDropdown accessibility
- ✅ Japanese UI text validation

```typescript
// Example component test
test('should render booking form with Japanese labels', () => {
  expect(getByTestId('modal-title')).toHaveTextContent('新規予約')
  expect(getByTestId('client-name-input')).toHaveProp('placeholder', 'お客様のお名前')
})
```

### 3. `appointment-edge-cases.test.ts`
**Edge cases and performance testing**

- ✅ Concurrency and race condition handling
- ✅ Large dataset performance (1000+ records)
- ✅ Time zone boundary testing
- ✅ Currency precision and formatting
- ✅ Unicode and long name handling
- ✅ Network failure scenarios

```typescript
// Example performance test
test('should handle large number of appointments efficiently', async () => {
  const { result, duration } = await measurePerformance(
    () => AppointmentService.getAppointments(startDate, endDate),
    'Large appointment list query'
  )
  
  expect(result).toHaveLength(1000)
  expect(duration).toBeLessThan(500) // Within 500ms
})
```

## 🚀 Running Tests

### Quick Start

```bash
# Run all appointment tests
./run-appointment-tests.sh

# Run with coverage report
./run-appointment-tests.sh --coverage

# Run in watch mode for development
./run-appointment-tests.sh --watch

# Run only BSM scenarios
./run-appointment-tests.sh --bsm-only

# Run only cultural compliance tests
./run-appointment-tests.sh --cultural

# Run performance benchmarks
./run-appointment-tests.sh --performance
```

### Individual Test Commands

```bash
# Run BSM comprehensive tests
npm test appointment-bsm-comprehensive.test.tsx

# Run component tests
npm test appointment-components.test.tsx

# Run edge case tests
npm test appointment-edge-cases.test.ts

# Run with coverage
npm test -- --coverage appointment-bsm-comprehensive.test.tsx
```

### Watch Mode for Development

```bash
# Watch BSM tests during development
npm test -- --watch appointment-bsm-comprehensive.test.tsx

# Watch all appointment tests
npm test -- --watch __tests__/appointments/
```

## 📊 Performance Benchmarks

### Target Performance Metrics

| Operation | Target | BSM Reference |
|-----------|--------|---------------|
| Calendar rendering | <300ms for 100 appointments | EDGE-002 |
| Client search | <200ms for 1000 records | EDGE-002 |
| Time slot generation | <100ms for daily view | Performance requirement |
| Real-time sync | <1s to propagate updates | APPT-001 |
| Capacity calculation | <50ms per staff | Performance requirement |

### Performance Test Examples

```typescript
test('should generate time slots within 100ms', async () => {
  const { result, duration } = await measurePerformance(
    () => AppointmentService.generateAvailableSlots(staffId, date, 60),
    'Time slot generation'
  )
  
  expect(result.length).toBeGreaterThan(0)
  expect(duration).toBeLessThan(100)
})
```

## 🎌 Japanese Cultural Compliance

### Mandatory Requirements

| Requirement | Implementation | Test Validation |
|-------------|----------------|-----------------|
| Customer terminology | Always use `お客様` | `validateCulturalCompliance()` |
| Price formatting | Include `税込` notation | `formatPrice()` validation |
| Error messages | Polite keigo (`申し訳ございません`) | Error message testing |
| Date formatting | Japanese format (`2024年12月15日`) | Date formatting tests |
| Name formatting | Include honorific (`田中 太郎 様`) | `formatCustomerName()` validation |

### Cultural Compliance Tests

```typescript
test('should enforce お客様 terminology in all customer references', () => {
  expect(JAPANESE_TERMS.customer).toBe('お客様')
  expect(JAPANESE_TERMS.forbiddenCustomerTerms).toContain('customer')
  expect(JAPANESE_TERMS.forbiddenCustomerTerms).toContain('client')
})

test('should format customer names with proper honorific', () => {
  const formalName = formatCustomerName('田中', '太郎')
  expect(formalName).toBe('田中 太郎 様')
  expect(formalName).toIncludeJapaneseHonorific()
})
```

## 🛠️ Test Configuration

### Jest Configuration

```javascript
// appointment-test-suite.config.js
module.exports = {
  testEnvironment: 'react-native',
  testMatch: ['**/__tests__/appointments/**/*.test.{js,jsx,ts,tsx}'],
  setupFilesAfterEnv: ['<rootDir>/__tests__/appointments/appointment-test-setup.js'],
  coverageThreshold: {
    global: { branches: 90, functions: 90, lines: 90, statements: 90 },
    './src/services/AppointmentService.ts': { branches: 95, functions: 95 }
  }
}
```

### Custom Matchers

```typescript
// Custom Jest matchers for appointment testing
expect.extend({
  toBeJapaneseCulturallyCompliant(received, context) {
    // Validates Japanese cultural compliance
  },
  toCompleteWithinThreshold(received, threshold) {
    // Validates performance thresholds
  },
  toIncludeJapaneseTax(received) {
    // Validates tax formatting (税込)
  },
  toIncludeJapaneseHonorific(received) {
    // Validates honorific usage (様)
  }
})
```

## 📁 File Structure

```
__tests__/appointments/
├── README.md                              # This documentation
├── appointment-bsm-comprehensive.test.tsx # Complete BSM scenario testing
├── appointment-components.test.tsx        # UI component testing
├── appointment-edge-cases.test.ts         # Edge cases & performance
├── appointment-test-setup.js              # Global test setup & utilities
├── appointment-test-suite.config.js       # Jest configuration
└── run-appointment-tests.sh               # Comprehensive test runner
```

## 🔧 Development Setup

### Prerequisites

```bash
# Required dependencies
npm install --save-dev @testing-library/react-native
npm install --save-dev @testing-library/jest-native
npm install --save-dev jest
npm install --save-dev react-test-renderer
```

### Environment Variables

```bash
# Test environment configuration
export NODE_ENV=test
export JEST_ENVIRONMENT=react-native
export BSM_VALIDATION=enabled
export CULTURAL_COMPLIANCE=strict
```

### IDE Configuration

#### VS Code Settings

```json
{
  "jest.autoRun": {
    "watch": false,
    "onStartup": ["all-tests"]
  },
  "jest.testExplorer": {
    "showClassicStatus": true,
    "showInlineError": true
  }
}
```

## 📈 Coverage Reports

### Coverage Targets

- **Global Coverage**: 90% (branches, functions, lines, statements)
- **AppointmentService**: 95% (critical business logic)
- **Cultural Compliance**: 100% (zero tolerance for violations)

### Viewing Coverage

```bash
# Generate and open coverage report
./run-appointment-tests.sh --coverage

# Coverage files location
./coverage/appointments/lcov-report/index.html
```

## 🐛 Debugging Tests

### Common Issues & Solutions

#### 1. Mock Setup Issues
```typescript
// Ensure proper mock setup in beforeEach
beforeEach(() => {
  jest.clearAllMocks()
  
  // Mock authenticated user
  ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
    data: { user: { id: 'test-user-1' } }
  })
})
```

#### 2. Async Test Problems
```typescript
// Use proper async/await patterns
test('should handle async operations', async () => {
  const result = await AppointmentService.createAppointment(data, services)
  expect(result.success).toBe(true)
})
```

#### 3. Cultural Compliance Failures
```typescript
// Check for forbidden terms
const validateText = (text) => {
  const forbiddenTerms = ['customer', 'client', '顧客']
  forbiddenTerms.forEach(term => {
    if (text.includes(term)) {
      throw new Error(`Cultural compliance violation: ${term}`)
    }
  })
}
```

### Debug Commands

```bash
# Run single test with verbose output
npm test -- --verbose appointment-bsm-comprehensive.test.tsx

# Debug specific test case
npm test -- --testNamePattern="APPT-001-01" --verbose

# Run tests with debug logging
DEBUG=true npm test appointment-bsm-comprehensive.test.tsx
```

## 📊 Test Metrics & Reporting

### Automated Reports

The test suite generates comprehensive reports including:

- **BSM Scenario Coverage**: All APPT-001 to APPT-006 scenarios
- **Performance Benchmarks**: Response times and throughput metrics
- **Cultural Compliance**: Japanese terminology validation
- **Code Coverage**: Line, branch, function, and statement coverage
- **Edge Case Results**: All EDGE-001 to EDGE-006 scenarios

### Sample Test Report Output

```
============================================================================
SalonX Appointment System - Test Report
============================================================================

BSM Scenarios: ✅ 6/6 PASSED
Edge Cases: ✅ 6/6 PASSED
Performance: ✅ 5/5 PASSED
Cultural Compliance: ✅ 100% COMPLIANT
Code Coverage: ✅ 92% (Target: 90%)

Test Details:
- APPT-001: Create Appointment ✅ PASSED (45ms)
- APPT-002: Double Booking ✅ PASSED (23ms)
- APPT-003: Service Duration ✅ PASSED (18ms)
- APPT-004: Walk-in Client ✅ PASSED (31ms)
- APPT-005: Cancellation ✅ PASSED (27ms)
- APPT-006: Multi-Service ✅ PASSED (52ms)

Performance Benchmarks:
- Calendar Rendering: 187ms ✅ (Target: <300ms)
- Search Response: 143ms ✅ (Target: <200ms)
- Time Slot Generation: 67ms ✅ (Target: <100ms)
```

## 🤝 Contributing

### Adding New Tests

1. **Follow BSM Pattern**: Use the BSM test structure for consistency
2. **Include Cultural Compliance**: Validate Japanese terminology
3. **Add Performance Metrics**: Include timing measurements
4. **Document Test Purpose**: Clear description of what's being tested

### Test Naming Convention

```typescript
// BSM Scenario Tests
test('APPT-001-01: Should create appointment with real-time updates', ...)
test('APPT-002-01: Should detect double booking conflicts', ...)

// Edge Case Tests  
test('EDGE-001-01: Should handle simultaneous booking conflicts', ...)

// Performance Tests
test('Performance: Should generate time slots within 100ms', ...)

// Cultural Compliance Tests
test('Cultural: Should use お客様 in all customer references', ...)
```

## 📚 References

- [SalonX BSM Document](../../Requirements/salonx-bsm.md) - Complete behavioral specifications
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/) - Testing framework documentation
- [Jest Documentation](https://jestjs.io/docs/getting-started) - Jest testing framework
- [Japanese Cultural Compliance Guide](../../CLAUDE.md) - Cultural requirements and anti-patterns

---

## 🎯 Quick Commands Reference

```bash
# Most common commands
./run-appointment-tests.sh                    # Run all tests
./run-appointment-tests.sh --coverage         # Run with coverage
./run-appointment-tests.sh --watch            # Development mode
./run-appointment-tests.sh --bsm-only         # BSM scenarios only
./run-appointment-tests.sh --cultural         # Cultural compliance only
./run-appointment-tests.sh --performance      # Performance benchmarks

# Individual test files
npm test appointment-bsm-comprehensive.test.tsx    # BSM scenarios
npm test appointment-components.test.tsx           # UI components
npm test appointment-edge-cases.test.ts            # Edge cases & performance

# Debug and development
npm test -- --watch --verbose appointment-bsm-comprehensive.test.tsx
npm test -- --testNamePattern="APPT-001" --verbose
```

---

**Generated by SalonX Development Team**  
*Last Updated: December 2024*  
*BSM Version: 1.0.0*