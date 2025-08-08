# Client Management Testing Infrastructure

This directory contains comprehensive testing infrastructure for client management functionality in the SalonX tablet application. All tests follow the BSM (Behavioral Specification Matrix) requirements and Japanese cultural compliance standards.

## 📁 Test Files Structure

```
clients/
├── CLIENT-BSM.test.ts                      # BSM scenarios CLIENT-001 to CLIENT-006
├── ClientService.test.ts                   # Unit tests for ClientService CRUD operations
├── ClientComponents.test.ts                # Component tests with cultural compliance
├── client-performance.test.ts              # Performance benchmarks and load testing
├── japanese-compliance-client.test.ts      # Cultural compliance validation (zero tolerance)
├── client-test-utils.ts                    # Mock data and test utilities
└── README.md                               # This documentation
```

## 🎯 Test Coverage Overview

### BSM Scenario Coverage (CLIENT-BSM.test.ts)
- **CLIENT-001**: Quick Search (<200ms response, 500+ clients)
- **CLIENT-002**: New Client Registration with auto-generated ID  
- **CLIENT-003**: Photo Upload (5MB limit, compression, retry on failure)
- **CLIENT-004**: Service History (50+ visits, pagination, grouped by month)
- **CLIENT-005**: Notes Privacy (timestamp, author tracking, no deletion)
- **CLIENT-006**: Duplicate Check (name + phone validation with override)

### Service Layer Testing (ClientService.test.ts)
- CRUD operations with multi-tenant isolation
- Phone number formatting (Japanese XXX-XXXX-XXXX standard)
- Image compression and upload handling
- Cache management and performance optimization
- Offline queue management and synchronization
- Error handling with Japanese cultural compliance messages

### Component Testing (ClientComponents.test.ts)
- ClientCard rendering with proper Japanese formatting
- Search functionality with debouncing and real-time results
- Modal interactions (create, edit, photo upload, notes)
- Cultural compliance in UI text and error messages
- Accessibility testing for screen readers
- Tablet-optimized responsive design

### Performance Testing (client-performance.test.ts)
- Search speed benchmarks (<200ms requirement)
- Large dataset rendering (500+ clients)
- Memory usage monitoring (<50MB target)
- Cache efficiency (>80% hit rate target)
- Concurrent operation handling (20 users)
- Network timeout and retry mechanisms

### Cultural Compliance Testing (japanese-compliance-client.test.ts)
- 100% お客様 usage validation (ZERO TOLERANCE)
- Forbidden terminology detection (顧客, customer, user, client)
- Name formatting with 様 honorific
- Phone number formatting (XXX-XXXX-XXXX)
- Currency formatting (¥ with Japanese commas)
- Error message keigo validation
- Date formatting (YYYY年MM月DD日)

## 🚀 Running Tests

### Run All Client Tests
```bash
# All client management tests
npm test -- --testPathPattern=clients

# Specific test suites
npm test -- CLIENT-BSM.test.ts
npm test -- ClientService.test.ts
npm test -- ClientComponents.test.ts
npm test -- client-performance.test.ts
npm test -- japanese-compliance-client.test.ts
```

### Run with Coverage
```bash
npm test -- --testPathPattern=clients --coverage --coverageDirectory=coverage/clients
```

### Performance Testing
```bash
# Run performance benchmarks
npm test -- client-performance.test.ts --verbose

# With memory profiling
npm test -- client-performance.test.ts --detectLeaks --logHeapUsage
```

### Cultural Compliance Testing (Zero Tolerance)
```bash
# Run cultural compliance validation
npm test -- japanese-compliance-client.test.ts --verbose

# Will fail CI if ANY cultural violations are found
```

## 📊 Performance Requirements

Based on the Technical Architecture Blueprint (TAB) and BSM requirements:

| Metric | Target | Test Coverage |
|--------|---------|---------------|
| Search Response Time | <200ms for 1000 records | ✅ CLIENT-001, performance tests |
| Page Load Time | <500ms subsequent pages | ✅ Performance tests |
| Memory Usage | <50MB for large datasets | ✅ Memory tracking tests |
| Cache Hit Rate | >80% for repeated operations | ✅ Cache efficiency tests |
| Concurrent Users | Support 20 simultaneous | ✅ Concurrent operation tests |
| Photo Upload | <2s for compression | ✅ Photo upload performance |

## 🎌 Cultural Compliance Standards (Zero Tolerance)

### Required Terminology
- **お客様**: 100% compliance for customer references
- **様**: Always include honorific in formal names
- **税込**: Currency display with tax included
- **申し訳ございません**: Appropriate keigo in error messages

### Forbidden Terminology (Will Fail Tests)
- ❌ 顧客 (kokyaku)
- ❌ customer
- ❌ user  
- ❌ client
- ❌ クライアント
- ❌ ユーザー

### Formatting Standards
- **Names**: `田中 太郎 様` (Family Given 様)
- **Phone**: `090-1234-5678` (XXX-XXXX-XXXX)
- **Currency**: `¥12,500` (¥ with Japanese commas)
- **Dates**: `2024年1月1日` (YYYY年MM月DD日)
- **Visits**: `5回` (number + 回)

## 🧪 Mock Data Utilities

The `client-test-utils.ts` provides comprehensive mock data generation:

### Japanese Name Database
- 50 realistic family names (田中, 山田, 佐藤, etc.)
- 40 male given names (太郎, 健, 明, etc.)
- 40 female given names (花子, 恵子, 由美子, etc.)

### Data Generators
```typescript
import { createMockClient, generateLargeClientDataset } from './client-test-utils'

// Single client with realistic data
const client = createMockClient({
  familyName: '田中',
  givenName: '太郎'
})

// Large dataset for performance testing
const clients = generateLargeClientDataset(1000, 'salon-123')

// Edge case data
const edgeCases = createEdgeCaseClients()
```

### Cultural Compliance Validation
```typescript
import { validateClientCulturalCompliance } from './client-test-utils'

const violations = validateClientCulturalCompliance(client)
if (violations.length > 0) {
  throw new Error(`Cultural compliance violations: ${violations.join(', ')}`)
}
```

## 🔍 Debugging and Troubleshooting

### Common Test Failures

**1. Cultural Compliance Failures**
```bash
❌ Cultural Compliance: 3 VIOLATIONS FOUND
🚨 FORBIDDEN_TERMINOLOGY (2 violations):
  1. Forbidden term "customer" found. Must use "お客様" instead.
  2. Forbidden term "顧客" found. Must use "お客様" instead.
```
**Fix**: Replace all customer references with `お客様`

**2. Performance Test Failures**
```bash
❌ Search response time: 250ms (expected <200ms)
```
**Fix**: Check database query optimization and caching

**3. Phone Format Failures**
```bash
❌ Phone format incorrect. Expected: 090-1234-5678, Got: 09012345678
```
**Fix**: Use `formatJapanesePhone()` utility

### Test Environment Setup

Required mocks are automatically configured:
- Supabase client with auth context
- React Native modules (image picker, file system)
- Navigation container for component tests
- Query client with optimized test settings

### Debug Performance Issues

```typescript
import { PerformanceMeasurement } from './client-test-utils'

const perf = new PerformanceMeasurement()
perf.start('client_search')
// ... test operations
const duration = perf.end('client_search')
console.log(`Search took ${duration}ms (avg: ${perf.getAverage('client_search')}ms)`)
```

## 📈 Test Metrics and Reporting

### Coverage Targets
- **Unit Tests**: 90% code coverage
- **Integration Tests**: All BSM scenarios covered
- **Performance Tests**: All TAB requirements validated
- **Cultural Tests**: 100% compliance (zero tolerance)

### CI/CD Integration
Tests are integrated into the CI/CD pipeline with:
- Automatic cultural compliance validation
- Performance regression detection
- Test result reporting with Japanese compliance status
- Failed builds on ANY cultural violations

### Quality Gates
1. ✅ All BSM scenarios pass
2. ✅ Performance requirements met
3. ✅ Cultural compliance: 100% (zero violations)
4. ✅ Code coverage >90%
5. ✅ No TypeScript errors
6. ✅ Accessibility standards met

## 🤝 Contributing to Tests

When adding new client management features:

1. **Add BSM scenarios** to CLIENT-BSM.test.ts
2. **Unit test service logic** in ClientService.test.ts
3. **Test UI components** in ClientComponents.test.ts
4. **Validate performance** in client-performance.test.ts
5. **Ensure cultural compliance** in japanese-compliance-client.test.ts
6. **Update mock data** in client-test-utils.ts if needed

### Cultural Compliance Checklist
- [ ] All customer references use `お客様`
- [ ] Names formatted with `様` honorific
- [ ] Phone numbers in XXX-XXXX-XXXX format
- [ ] Error messages use appropriate keigo
- [ ] Currency formatted with ¥ symbol
- [ ] No forbidden terminology (顧客, customer, user, client)

### Performance Testing Checklist
- [ ] Search operations <200ms
- [ ] Memory usage <50MB for large datasets  
- [ ] Cache hit rate >80%
- [ ] Handles 20 concurrent operations
- [ ] Graceful error handling

## 📚 Related Documentation

- `Requirements/salonx-bsm.md` - Complete BSM specification
- `Requirements/salonx-tab.md` - Technical Architecture Blueprint
- `SALONX_TESTING_STRATEGY.md` - Overall testing strategy
- `SALONX_SIMPLICITY_GUIDE.md` - Anti-pattern guidance
- `apps/tablet/src/services/ClientService.ts` - Service implementation
- `apps/tablet/src/hooks/useClients.ts` - React Query hooks

---

**Remember**: These tests enforce Japanese business culture compliance with ZERO TOLERANCE for violations. Any cultural compliance failure will fail the entire test suite and block deployment.