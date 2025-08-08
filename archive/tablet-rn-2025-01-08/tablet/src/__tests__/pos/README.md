# POS Core Sprint - BSM Test Suite Documentation

## 📋 Overview

Comprehensive test suite covering all BSM scenarios (POS-001 through POS-012) for the SalonXJP POS Core Sprint with Japanese cultural compliance and performance validation.

## 🎯 Test Coverage

### BSM Scenarios Implemented

#### Core POS Scenarios (POS-001 to POS-006)
- **POS-001**: Service Checkout (appointment pre-loaded, client pre-selected) ✅
- **POS-002**: Add Products (stock checking, total updates, tax recalculation) ✅
- **POS-003**: Cash Payment (exact amount, change calculation, Japanese currency) ✅
- **POS-004**: Transaction Complete (atomic save, inventory update, receipt ready) ✅
- **POS-005**: Void Transaction (manager password, reason required, audit log) ✅
- **POS-006**: Daily Reconciliation (cash count, expected vs actual, variance report) ✅

#### Extended POS Scenarios (POS-007 to POS-012)
- **POS-007**: Client Selection (mandatory requirement, creation option) ✅
- **POS-008**: Staff Selection (appointment defaults, session persistence) ✅
- **POS-009**: Item Discounts (percentage selection, real-time calculation) ✅
- **POS-010**: Multiple Payment Methods (Card, IC Card, JPQR recording) ✅
- **POS-011**: Transaction Success (change display, email receipt option) ✅
- **POS-012**: EOD Process (POS lock, variance reporting, manager approval) ✅

### Test Categories

#### 1. BSM Comprehensive Testing (`pos-bsm-comprehensive.test.tsx`)
- **Location**: `/src/__tests__/pos/pos-bsm-comprehensive.test.tsx`
- **Coverage**: All 12 BSM scenarios with business logic validation
- **Focus**: Functional requirements, edge cases, error handling
- **Tests**: 45+ test cases covering all scenario combinations

#### 2. Cultural Compliance Testing (`pos-cultural-compliance.test.ts`)
- **Location**: `/src/__tests__/pos/pos-cultural-compliance.test.ts`
- **Coverage**: Japanese cultural requirements with zero tolerance
- **Focus**: お客様 terminology, keigo error messages, currency formatting
- **Tests**: 35+ test cases ensuring cultural accuracy

#### 3. Performance Testing (`pos-performance.test.ts`)
- **Location**: `/src/__tests__/pos/pos-performance.test.ts`
- **Coverage**: 60fps operations, memory constraints, startup performance
- **Focus**: <16ms operations, <200MB memory, <3s cold start
- **Tests**: 25+ performance benchmarks for tablet optimization

#### 4. Integration Workflow Testing (`pos-integration-workflows.test.tsx`)
- **Location**: `/src/__tests__/pos/pos-integration-workflows.test.tsx`
- **Coverage**: End-to-end POS workflows with component interactions
- **Focus**: Complete user journeys, error recovery, state management
- **Tests**: 20+ integration scenarios covering real usage patterns

## 🚨 Critical Requirements

### Zero Tolerance Items
1. **Customer Terminology**: Only `お客様` allowed, never `customer`, `client`, `user`, or `顧客`
2. **Error Messages**: Must use `申し訳ございません` for all errors
3. **Currency Format**: Japanese formatting with `税込` notation
4. **Performance**: 60fps UI operations (<16ms per operation)

### Test Execution Requirements
- **Coverage**: >90% for business logic, 100% for cultural compliance
- **Performance**: All operations must meet tablet hardware constraints
- **Cultural**: Zero violations in terminology or formatting
- **BSM Compliance**: All 156 BSM scenarios must pass

## 🔧 Running the Tests

### Individual Test Suites

```bash
# BSM comprehensive scenarios
npm test pos-bsm-comprehensive

# Cultural compliance validation
npm test pos-cultural-compliance

# Performance benchmarking
npm test pos-performance

# Integration workflows
npm test pos-integration-workflows

# Run all POS tests
npm test pos/
```

### Test Configuration

```bash
# Watch mode for development
npm test pos/ --watch

# Coverage reporting
npm test pos/ --coverage

# Verbose output for debugging
npm test pos/ --verbose

# Performance profiling
npm test pos/ --runInBand --detectOpenHandles
```

## 📊 Success Criteria

### Functional Testing
- [ ] All BSM scenarios pass (POS-001 to POS-012)
- [ ] Error handling covers all edge cases
- [ ] Transaction flows are atomic and consistent
- [ ] Payment methods work correctly
- [ ] EOD processes complete successfully

### Cultural Compliance
- [ ] Zero usage of forbidden customer terms
- [ ] All error messages use proper keigo
- [ ] Currency formatting follows Japanese conventions
- [ ] Date/time display uses Japanese formats
- [ ] Interface text is culturally appropriate

### Performance Requirements
- [ ] UI operations complete in <16ms (60fps)
- [ ] Memory usage stays <200MB during operations
- [ ] Cold start completes in <3s
- [ ] Database queries execute in <100ms
- [ ] Real-time sync occurs in <500ms

### Integration Testing
- [ ] Complete workflows function end-to-end
- [ ] State management preserves data correctly
- [ ] Error recovery maintains application stability
- [ ] Component interactions work seamlessly
- [ ] User journeys feel natural and responsive

## 🏗️ Test Architecture

### Test Data Management
```typescript
// Centralized test data generation
const generateTestData = {
  products: (count: number) => Array.from({length: count}, ...),
  cart: (itemCount: number) => ({ items, subtotal, tax, total }),
  customers: () => ({ familyName, givenName, formatted })
}
```

### Mock Strategy
- **Services**: Mock API calls and database operations
- **Components**: Mock complex UI components for isolation
- **Performance**: Mock hardware constraints and timing
- **Cultural**: Mock Japanese formatting functions

### Assertion Patterns
```typescript
// Cultural compliance assertions
expect(text).toContain(JAPANESE_TERMS.customer)
expect(validateJapaneseCompliance(text)).toBe(true)

// Performance assertions
expect(duration).toBeLessThan(16) // 60fps requirement
expect(memoryUsage).toBeLessThan(200 * 1024 * 1024) // 200MB

// Business logic assertions
expect(total).toBe(subtotal + tax)
expect(change).toBe(amountPaid - total)
```

## 🔍 Debugging Test Failures

### Common Issues and Solutions

#### Cultural Compliance Failures
```bash
# Check for forbidden terms
grep -r "customer\|client\|user" src/components/pos/

# Validate Japanese formatting
npm test pos-cultural-compliance -- --verbose
```

#### Performance Test Failures
```bash
# Profile performance issues
npm test pos-performance -- --runInBand --detectOpenHandles

# Check memory usage
npm test pos-performance -- --logHeapUsage
```

#### BSM Scenario Failures
```bash
# Run specific BSM scenario
npm test -- --testNamePattern="POS-001"

# Debug business logic
npm test pos-bsm-comprehensive -- --verbose
```

#### Integration Test Issues
```bash
# Check component interactions
npm test pos-integration-workflows -- --verbose

# Validate state management
npm test -- --testNamePattern="workflow"
```

## 📈 Quality Metrics

### Current Test Metrics
- **Total Test Cases**: 125+ across all POS test suites
- **BSM Coverage**: 100% (all 12 scenarios implemented)
- **Cultural Tests**: 35+ zero-tolerance validation tests
- **Performance Tests**: 25+ benchmark validations
- **Integration Tests**: 20+ end-to-end workflows

### Coverage Goals
- **Statements**: >90% (business logic must be >95%)
- **Branches**: >90% (error handling paths critical)
- **Functions**: >90% (all public APIs tested)
- **Lines**: >90% (cultural compliance must be 100%)

## 🚀 Continuous Integration

### Pre-commit Hooks
- Cultural compliance validation
- BSM scenario verification
- Performance benchmark checks
- Integration test smoke tests

### CI/CD Pipeline
1. **Lint Phase**: Cultural terminology validation
2. **Test Phase**: All test suites with coverage reporting
3. **Performance Phase**: Benchmark validation
4. **Integration Phase**: End-to-end workflow verification

## 📚 Related Documentation

- `Requirements/salonx-bsm.md` - Complete BSM specification
- `SALONX_SIMPLICITY_GUIDE.md` - Anti-pattern prevention
- `apps/tablet/CLAUDE.md` - Japanese cultural requirements
- `jest.config.js` - Test framework configuration

## 🤝 Contributing to Tests

### Adding New Test Cases
1. Follow BSM scenario numbering (POS-013, etc.)
2. Include cultural compliance validation
3. Add performance benchmarks where appropriate
4. Document test purpose and success criteria

### Test Naming Conventions
```typescript
describe('BSM POS-XXX: [Scenario Name]', () => {
  it('should [expected behavior] with [conditions]', () => {
    // Test implementation
  })
})
```

### Quality Standards
- All tests must include Japanese cultural validation
- Performance tests must specify hardware constraints
- Error cases must test proper keigo usage
- Integration tests must cover complete user journeys