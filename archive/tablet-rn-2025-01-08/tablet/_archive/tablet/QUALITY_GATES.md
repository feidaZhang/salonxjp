# SalonX Quality Gates System
## Zero Tolerance Enforcement for Professional Development

This document outlines the comprehensive quality gates system implemented to prevent the anti-patterns that caused previous implementation failures.

## 🚨 Critical Anti-Patterns Blocked

### 1. Marvel Character Naming (ZERO TOLERANCE)
```bash
# Blocked patterns (case insensitive):
stark, iron, banner, hulk, thor, cap, captain, america, widow, hawk, eye, 
spider, ant, strange, vision, loki, fury, ultron, pepper, rhodey, war, 
machine, falcon, panther, marvel, avenger, hero, super
```

**ESLint Rule**: `no-restricted-syntax` with Marvel character detection
**Pre-commit**: Automatic scanning of all staged files
**Result**: Commit blocked if ANY Marvel references found

### 2. Japanese Cultural Compliance (ZERO TOLERANCE)
```typescript
// ❌ FORBIDDEN TERMS
customer, client, user, 顧客, クライアント, ユーザー

// ✅ REQUIRED TERM
お客様 (okyakusama) - the ONLY acceptable customer reference
```

**ESLint Rule**: `no-restricted-properties` for forbidden customer terms
**Pre-commit**: Japanese terminology validation
**Runtime**: Cultural compliance enforcement with error throwing

### 3. TypeScript Strict Mode (ZERO TOLERANCE)
```typescript
// ❌ FORBIDDEN
any, @ts-ignore, ! assertions, undefined access

// ✅ REQUIRED  
100% type safety, strict null checks, exact optional properties
```

**TSConfig**: Maximum strictness enabled
**ESLint**: `no-explicit-any` set to ERROR
**Pre-commit**: TypeScript compilation must pass

### 4. Over-Engineering Prevention
```bash
# Complexity Limits:
- Max 5 custom hooks total
- Max 5 type definition files  
- Max 10 cyclomatic complexity
- Max 4 function parameters
- Max 50 lines per function
```

**ESLint Rules**: Complexity limits enforced
**Pre-commit**: Hook and type file counting
**Quality Dashboard**: Complexity metrics tracking

### 5. Security Bypass Prevention
```typescript
// ❌ FORBIDDEN HARDCODED BYPASSES
const DEMO_MODE = true
const DISABLE_AUTH = true  
const BYPASS_SECURITY = true

// ✅ REQUIRED ENVIRONMENT-BASED
const isDevelopment = process.env.NODE_ENV === 'development'
const authBypass = process.env.AUTH_BYPASS === 'true'
```

## 🛠️ Quality Gate Components

### 1. ESLint Configuration (`.eslintrc.js`)
```javascript
// CRITICAL rules enforced:
'@typescript-eslint/no-explicit-any': 'error'           // Zero any types
'no-restricted-syntax': Marvel character detection       // Block Marvel names  
'no-restricted-properties': Customer terminology         // Enforce お客様
'complexity': { max: 10 }                               // Prevent over-engineering
'max-lines-per-function': { max: 50 }                   // Keep functions simple
```

### 2. Pre-Commit Hooks (`.husky/pre-commit`)
```bash
# Automated checks before every commit:
✓ Marvel character name scanning
✓ Japanese cultural compliance validation  
✓ TypeScript strict type checking
✓ ESLint with custom rules
✓ Hardcoded bypass detection
✓ Complexity metrics validation
```

### 3. Jest Configuration (`jest.config.js`)
```javascript
// CRITICAL coverage requirements:
coverageThreshold: {
  global: { branches: 90, functions: 90, lines: 90, statements: 90 },
  'src/services/**/*.ts': { branches: 95, functions: 95, lines: 95, statements: 95 },
  'src/utils/**/*.ts': { branches: 100, functions: 100, lines: 100, statements: 100 }
}
```

### 4. TypeScript Configuration (`tsconfig.json`)
```json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### 5. Quality Dashboard (`quality-gates-dashboard.js`)
Comprehensive reporting system that validates:
- TypeScript compilation status
- ESLint violations count
- Test coverage percentages
- Marvel naming violations
- Cultural compliance status
- Code complexity metrics

## 🎌 Japanese Cultural Compliance System

### Terminology Enforcement
```typescript
// Required usage patterns:
JAPANESE_TERMS.customer          // 'お客様'
JAPANESE_TERMS.taxIncluded       // '税込'  
JAPANESE_TERMS.loading          // '読み込み中...'
JAPANESE_TERMS.genericError     // '申し訳ございません、エラーが発生しました'

// Formatting functions:
formatCustomerName('田中', '太郎')     // '田中 太郎 様'
formatPrice(1000, true)              // '¥1,100 (税込)'
formatJapanesePhone('09012345678')   // '090-1234-5678'
```

### Runtime Validation
```typescript
// Throws error if cultural violations found:
enforceCompliance(text, 'context')   

// Custom Jest matchers:
expect(text).toBeCulturallyCompliant()
expect(price).toIncludeTaxNotation()
expect(text).toUseProperCustomerTerminology()
```

## ⚡ Performance Monitoring

### Tablet Performance Constraints
```typescript
TABLET_PERFORMANCE_THRESHOLDS = {
  maxRenderTime: 100,        // ms - Component render time
  maxNavigationTime: 100,    // ms - Screen transition time  
  maxDataFetchTime: 500,     // ms - API response time
  maxMemoryUsage: 256,       // MB - Memory usage limit
  minFrameRate: 55,          // fps - Minimum frame rate
  maxColdStartTime: 3000     // ms - App startup time
}
```

### Monitoring Tools
```typescript
// Component performance tracking:
usePerformanceMonitoring('ComponentName')
withPerformanceMonitoring(Component)

// Function performance measurement:
@measurePerformance('operationName')
async function apiCall() { ... }

// Manual measurement:
performanceMonitor.measureDataFetch(operation, 'name')
```

## 🧪 BSM (Behavioral Specification Matrix) Testing

### 156 Test Scenarios Coverage
```typescript
BSM_SCENARIOS = {
  AUTH: 4 scenarios,      // Authentication flows
  APPT: 6 scenarios,      // Appointment management  
  CLIENT: 6 scenarios,    // Client management
  INV: 6 scenarios,       // Inventory tracking
  POS: 6 scenarios,       // Point of sale
  SYNC: 4 scenarios,      // Real-time synchronization
  EDGE: 6 scenarios       // Edge cases and limits
}
```

### Test Categories
```bash
npm run test:bsm         # Run BSM scenario tests
npm run test:cultural    # Run cultural compliance tests  
npm run test:performance # Run performance tests
npm run test:coverage    # Run tests with coverage report
```

## 📊 NPM Scripts Reference

### Quality Assurance Commands
```bash
# CRITICAL: Full quality validation
npm run quality:full        # Complete quality gate check
npm run quality:check       # Quality dashboard report
npm run pre-deploy         # Production readiness validation

# Code Quality
npm run lint               # ESLint with custom rules
npm run lint:fix           # Auto-fix ESLint issues
npm run type-check         # TypeScript strict checking
npm run type-check:strict  # Extra strict TypeScript

# Cultural Compliance  
npm run cultural:validate  # Japanese terminology validation
npm run cultural:test      # Cultural compliance tests
npm run lint:cultural      # Grep-based cultural check

# Security & Anti-patterns
npm run security:check     # Security bypass detection
npm run antipattern:check  # Combined anti-pattern validation
npm run lint:marvel        # Marvel character name detection

# Performance Analysis
npm run perf:analyze       # Bundle size analysis
npm run perf:profile       # Performance profiling

# Testing with BSM
npm run test:bsm          # BSM scenario tests
npm run test:ci           # CI/CD test execution  
npm run test:coverage     # Coverage report generation
```

## 🚦 Development Workflow

### 1. Before Starting Development
```bash
git checkout -b feature/new-feature
npm run quality:check      # Ensure clean starting state
```

### 2. During Development
```bash
npm run test:watch        # TDD with cultural compliance
npm run lint:fix          # Auto-fix issues continuously
```

### 3. Before Committing
```bash
# Pre-commit hook automatically runs:
✓ Marvel character detection
✓ Cultural compliance validation
✓ TypeScript compilation
✓ ESLint validation  
✓ Complexity checks
✓ Security scan
```

### 4. Before Deployment
```bash
npm run pre-deploy        # Full validation + performance analysis
npm run quality:full      # Complete quality gate validation
```

## 🎯 Quality Metrics Targets

### Code Quality
- **Test Coverage**: 90%+ global, 95%+ business logic, 100%+ utilities
- **TypeScript**: 100% type safety, zero `any` types
- **ESLint**: Zero violations with custom rules
- **Complexity**: Max 10 cyclomatic complexity per function

### Cultural Compliance  
- **Japanese Terminology**: 100% compliance, zero forbidden terms
- **Error Messages**: 100% polite keigo usage
- **Customer References**: 100% お客様 usage
- **Price Display**: 100% tax notation compliance

### Performance (Tablet Constraints)
- **Cold Start**: <3 seconds
- **Navigation**: <100ms screen transitions  
- **Data Fetch**: <500ms API responses
- **Memory Usage**: <256MB total
- **Frame Rate**: >55fps minimum

### Anti-Pattern Prevention
- **Marvel Naming**: Zero tolerance, automatic blocking
- **Over-Engineering**: Max 5 hooks, max 5 type files
- **Security Bypasses**: Zero hardcoded bypasses allowed
- **Cultural Violations**: Zero tolerance enforcement

## 🆘 Troubleshooting Common Issues

### Pre-commit Hook Failures
```bash
# Fix TypeScript errors:
npm run type-check
# Fix in IDE, ensure no 'any' types

# Fix ESLint violations:  
npm run lint:fix
# Manual fixes for Marvel names and cultural compliance

# Fix test coverage:
npm run test:coverage
# Add tests to reach 90%+ coverage

# Fix cultural compliance:
# Replace customer/client/user with お客様
# Use polite keigo for error messages
# Include 税込/税抜 in all prices
```

### Quality Dashboard Failures
```bash
# Run detailed analysis:
npm run quality:check

# Fix specific violations shown in dashboard
# Re-run until all quality gates pass
```

### Performance Issues
```bash
# Analyze bundle size:
npm run perf:analyze

# Profile performance:
npm run perf:profile  

# Check performance violations:
# Review performanceMonitor.getViolations()
```

## 🎉 Success Indicators

### ✅ Quality Gates Passing
- All pre-commit hooks passing without manual intervention
- Quality dashboard showing 100% compliance  
- CI/CD pipeline completing successfully
- Zero security vulnerabilities detected

### ✅ Cultural Compliance
- No customer/client/user terminology in codebase
- All customer references using お客様
- All error messages in polite keigo
- All prices showing tax notation

### ✅ Professional Code Quality
- No Marvel character references anywhere
- TypeScript strict mode passing  
- 90%+ test coverage achieved
- Performance targets met for tablet constraints

---

**Remember**: This system has zero tolerance for violations. Fix all issues before attempting to commit. The quality gates exist to prevent the failures that plagued previous implementations.

**Philosophy**: "Build for a salon, not for NASA" - Keep solutions simple, professional, and focused on real Japanese salon workflows.