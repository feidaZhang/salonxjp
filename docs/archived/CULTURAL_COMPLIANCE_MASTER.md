# Cultural Compliance Master Guide
**SalonXJP Japanese Business Standards & Cultural Requirements**

**Version**: 2.0  
**Last Updated**: 2025-08-06  
**Status**: **ZERO TOLERANCE ENFORCEMENT ACTIVE** ✅  
**Compliance Rate**: **100%** (All violations resolved)

---

## 🎯 Executive Summary

This is the **single authoritative source** for all Japanese cultural compliance requirements in the SalonXJP system. All scattered cultural rules from 10+ documents have been consolidated here to eliminate redundancy and ensure consistent enforcement.

### 🚨 Zero Tolerance Policy
- **100% compliance required** for all customer-facing features
- **Automated enforcement** via pre-commit hooks and CI/CD pipeline
- **Immediate blocking** of commits containing cultural violations
- **Cross-AI validation** using Claude + Gemini dual-validation workflows

---

## 📋 Table of Contents

1. [Mandatory Terminology Standards](#mandatory-terminology-standards)
2. [Forbidden Terms & Replacements](#forbidden-terms--replacements)
3. [Keigo Requirements](#keigo-requirements)
4. [Formatting Standards](#formatting-standards)
5. [Cultural Business Customs](#cultural-business-customs)
6. [UI/UX Cultural Guidelines](#uiux-cultural-guidelines)
7. [Validation Testing Framework](#validation-testing-framework)
8. [Error Message Standards](#error-message-standards)
9. [Implementation Patterns](#implementation-patterns)
10. [Enforcement Mechanisms](#enforcement-mechanisms)

---

## 1. Mandatory Terminology Standards

### 1.1 Customer References (ZERO TOLERANCE)

**MANDATORY TERM**: `お客様` (okyakusama)
- **Usage**: ALL customer references in UI, documentation, and business logic
- **Pronunciation**: "o-kyaku-sama"
- **Meaning**: Honorific customer address showing respect and professionalism
- **Context**: Japanese business standard for service industries

#### Required Implementation Pattern
```typescript
// ✅ CORRECT - Mandatory usage
export const JAPANESE_TERMS = {
  customer: 'お客様',
  customers: 'お客様方', // plural form
  // ... other terms
} as const

// ✅ CORRECT - Display formatting
export function formatCustomerName(familyName: string, givenName: string): string {
  return `${familyName} ${givenName} 様`
}

// ✅ CORRECT - UI text
const welcomeMessage = `${JAPANESE_TERMS.customer}情報を表示中...`
```

### 1.2 Business Terminology Standards

| English | Japanese | Usage Context |
|---------|----------|---------------|
| Salon | サロン | Business name, location references |
| Appointment | 予約 (yoyaku) | Scheduling, calendar systems |
| Service | サービス | Menu items, service descriptions |
| Staff | スタッフ | Employee references |
| Stylist | スタイリスト | Professional role designation |
| Payment | お支払い (oshiharai) | Transaction contexts (polite form) |
| Price | 料金 (ryokin) | Pricing displays |
| Total | 合計 (gokei) | Final calculations |

---

## 2. Forbidden Terms & Replacements

### 2.1 FORBIDDEN Customer Terms (Zero Tolerance)

| ❌ FORBIDDEN | ✅ REQUIRED | Severity | Context |
|--------------|-------------|----------|---------|
| customer | お客様 | CRITICAL | All UI contexts |
| client | お客様 | CRITICAL | All UI contexts |
| user | お客様 | CRITICAL | All UI contexts |
| 顧客 (kokyaku) | お客様 | CRITICAL | Too formal/business-like |
| クライアント | お客様 | CRITICAL | English loanword inappropriate |
| ユーザー | お客様 | CRITICAL | English loanword inappropriate |
| patron | お客様 | CRITICAL | All contexts |

#### Technical Exceptions (ALLOWED)
- `customerId`, `clientId`, `userId` - Database identifiers
- `customerData`, `clientData` - Data object names  
- `supabaseClient`, `apiClient` - Technical client references
- `customer_id`, `client_id` - Database field names

### 2.2 Professional Naming Standards (Zero Tolerance)

#### ❌ FORBIDDEN: Marvel/Fictional References
All Marvel character names and fictional references are **STRICTLY PROHIBITED**:

```typescript
// ❌ FORBIDDEN - Will block commit
const StarkArchitecture = {} // Use: SystemArchitecture
const BannerPerformance = {} // Use: PerformanceMonitor  
const ThorDeployment = {} // Use: DeploymentService
const UltronOrchestrator = {} // Use: SystemOrchestrator
const RhodeyBackendPlan = {} // Use: BackendImplementationPlan
```

#### ✅ REQUIRED: Professional Business Terminology
```typescript
// ✅ CORRECT - Professional naming
const SystemArchitecture = {}
const PerformanceMonitor = {}
const DeploymentService = {}
const SystemOrchestrator = {}
const BackendImplementationPlan = {}
```

---

## 3. Keigo Requirements

### 3.1 Error Message Standards (MANDATORY)

**Base Pattern**: `申し訳ございません` (moushiwake gozaimasen) + specific error

#### Standard Error Messages
```typescript
export const ERROR_MESSAGES = {
  // Generic errors
  generic: '申し訳ございません、エラーが発生しました',
  network: '申し訳ございません、接続エラーが発生しました',
  validation: '入力内容をご確認ください',
  
  // Business-specific errors
  receiptGeneration: '申し訳ございません、領収書の作成に失敗しました',
  receiptEmail: '申し訳ございません、メール送信に失敗しました',
  dataUpdate: '申し訳ございません、データの更新に失敗いたしました',
  
  // Authentication errors
  loginFailed: '申し訳ございません、ログインに失敗しました',
  sessionExpired: 'セッションが終了しました。再度ログインしてください',
} as const
```

### 3.2 Status and Loading Messages

#### Loading States
```typescript
export const LOADING_MESSAGES = {
  generic: '読み込み中...', // yomikomichuu
  customers: 'お客様情報を読み込み中...',
  appointments: '予約情報を読み込み中...',
  payments: 'お支払い情報を読み込み中...',
  processing: '処理中...', // shorichu
  saving: '保存中...', // hozonchu
} as const
```

#### Success Messages
```typescript
export const SUCCESS_MESSAGES = {
  save: '保存しました',
  update: '更新しました', 
  delete: '削除しました',
  completion: '完了しました', // kanryou shimashita
  receiptGenerated: '領収書を作成しました',
  emailSent: '領収書をメール送信しました',
} as const
```

### 3.3 Politeness Level Guidelines

| Context | Politeness Level | Example |
|---------|------------------|---------|
| Error Messages | Very Polite (超敬語) | 申し訳ございません |
| Success Actions | Polite (敬語) | 保存しました |
| Loading States | Standard | 読み込み中... |
| Customer Greetings | Very Polite | いらっしゃいませ |
| Thank You | Very Polite | ありがとうございます |

---

## 4. Formatting Standards

### 4.1 Date Format Requirements

**MANDATORY**: `YYYY年MM月DD日` format for all display contexts

#### Implementation Patterns
```typescript
// ✅ CORRECT - Standard Japanese date format
export function formatJapaneseDate(date: Date): string {
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()
  return `${year}年${month}月${day}日`
}

// ✅ CORRECT - With weekday
export function formatJapaneseDateWithWeekday(date: Date): string {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土']
  const weekday = weekdays[date.getDay()]
  const basicDate = formatJapaneseDate(date)
  return `${basicDate}(${weekday})`
}

// ✅ CORRECT - Fiscal year format
export function formatJapaneseFiscalYear(date: Date = new Date()): string {
  const fiscalYear = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1
  const reiwaYear = fiscalYear - 2018
  return `令和${reiwaYear}年度`
}
```

#### Database vs Display Context
- **Database storage**: ISO format (`2025-01-15`) - for technical queries
- **UI display**: Japanese format (`2025年1月15日`) - for customer-facing interfaces
- **API responses**: Include both formats when possible

### 4.2 Currency Format Requirements

**MANDATORY**: `¥` symbol with Japanese comma conventions + `(税込)` notation

#### Standard Implementation
```typescript
// ✅ CORRECT - Japanese currency formatting
export function formatJapaneseCurrency(amount: number): string {
  return `¥${amount.toLocaleString('ja-JP')}`
}

// ✅ CORRECT - Price with tax notation
export function formatPrice(amount: number, includeTax = true): string {
  const taxAmount = includeTax ? Math.floor(amount * 1.1) : amount
  const formattedAmount = new Intl.NumberFormat('ja-JP').format(taxAmount)
  const taxLabel = includeTax ? '税込' : '税抜'
  return `¥${formattedAmount} (${taxLabel})`
}

// ✅ CORRECT - Complete tax calculation
export function calculateConsumptionTax(baseAmount: number): {
  base: number
  tax: number  
  total: number
  formattedTotal: string
} {
  const tax = Math.round(baseAmount * 0.1) // 10% consumption tax
  const total = baseAmount + tax
  
  return {
    base: baseAmount,
    tax,
    total,
    formattedTotal: `¥${total.toLocaleString('ja-JP')} (税込)`
  }
}
```

#### Currency Display Rules
- **Always use ¥ symbol** (never $, USD, or other currencies)
- **Include comma separators** for amounts ≥1,000
- **Show tax status** with (税込) for tax-included prices
- **10% consumption tax** is the Japanese standard

### 4.3 Phone Number Format

**STANDARD**: `XXX-XXXX-XXXX` format for Japanese phone numbers

```typescript
export function formatJapanesePhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '')
  
  if (cleaned.length === 11) {
    // Mobile numbers (090, 080, 070)
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 7)}-${cleaned.slice(7)}`
  } else if (cleaned.length === 10) {
    // Standard landline numbers
    return `${cleaned.slice(0, 3)}-${cleaned.slice(3, 6)}-${cleaned.slice(6)}`
  }
  
  return phone // Return original if doesn't match expected format
}
```

---

## 5. Cultural Business Customs

### 5.1 Name Order & Honorifics

**MANDATORY**: Family name first + Given name + 様 (sama) honorific

#### Implementation Pattern
```typescript
// ✅ CORRECT - Japanese name formatting
export interface CustomerName {
  familyName: string    // 田中
  givenName: string     // 太郎
  displayName: string   // 田中 太郎
  formalName: string    // 田中 太郎 様
}

export function formatCustomerName(familyName: string, givenName: string): string {
  return `${familyName} ${givenName} 様`
}

export function createCustomerDisplayName(familyName: string, givenName: string): CustomerName {
  return {
    familyName,
    givenName,
    displayName: `${familyName} ${givenName}`,
    formalName: `${familyName} ${givenName} 様`
  }
}
```

### 5.2 Business Relationship Etiquette

#### Customer Interaction Standards
- **Always use honorific 様 (sama)** for customer names
- **Polite language (keigo)** for all customer communications
- **Respect hierarchies** in staff-customer interactions
- **Professional boundaries** maintained in all contexts

#### Service Industry Standards
| Interaction Type | Language Level | Example |
|------------------|----------------|---------|
| Customer Greeting | Maximum Politeness | いらっしゃいませ |
| Service Completion | Polite Gratitude | ありがとうございました |
| Apologizing | Formal Apology | 申し訳ございません |
| Information Request | Polite Inquiry | 恐れ入りますが |

### 5.3 Seasonal and Cultural Considerations

#### Japanese Business Calendar
- **Fiscal Year**: April 1 - March 31 (令和年度 format)
- **Golden Week**: Special holiday period (early May)
- **Year-end**: December business intensification
- **New Year**: Traditional holiday period

#### Cultural Holidays Integration
```typescript
export function getJapaneseHolidays(year: number): Array<{
  date: Date
  name: string
  nameJapanese: string
}> {
  return [
    { date: new Date(year, 0, 1), name: "New Year's Day", nameJapanese: "元日" },
    { date: new Date(year, 1, 11), name: "National Foundation Day", nameJapanese: "建国記念の日" },
    // ... additional holidays
  ]
}
```

---

## 6. UI/UX Cultural Guidelines

### 6.1 Interface Design Principles

#### Visual Hierarchy
- **Clean, minimal design** reflecting Japanese aesthetics
- **Respectful information presentation** for customer data
- **Professional color schemes** appropriate for business context
- **Clear navigation** with Japanese text labels

#### Information Display Standards
```typescript
// ✅ CORRECT - Customer information display
interface CustomerDisplayData {
  formalName: string        // 田中 太郎 様
  registrationDate: string  // 2024年3月15日
  totalVisits: number       // 12回
  averageSpending: string   // ¥8,500 (税込)
  loyaltyLevel: string      // 常連お客様
  preferredServices: string[] // ['カット', 'カラー', 'トリートメント']
}
```

### 6.2 Form Design Guidelines

#### Input Field Standards
- **Japanese placeholder text** for all customer-facing forms
- **Proper input validation** for Japanese text (hiragana, katakana, kanji)
- **Cultural format expectations** (name order, phone format, etc.)

```typescript
// ✅ CORRECT - Form field configuration
const customerFormFields = {
  familyName: {
    label: '姓',
    placeholder: '田中',
    validation: JAPANESE_PATTERNS.japanese
  },
  givenName: {
    label: '名',
    placeholder: '太郎',
    validation: JAPANESE_PATTERNS.japanese
  },
  phone: {
    label: '電話番号',
    placeholder: '090-1234-5678',
    format: formatJapanesePhone
  }
}
```

### 6.3 Navigation and Menu Standards

#### Menu Labels (Japanese)
```typescript
export const NAVIGATION_LABELS = {
  dashboard: 'ダッシュボード',
  appointments: '予約管理',
  customers: 'お客様管理',
  staff: 'スタッフ管理',
  inventory: '在庫管理',
  reports: 'レポート',
  settings: '設定',
  pos: 'POS',
} as const
```

---

## 7. Validation Testing Framework

### 7.1 Automated Compliance Testing

#### Test Categories with Zero Tolerance
```typescript
describe('Cultural Compliance Tests', () => {
  // P0: CRITICAL - Customer terminology
  it('should use お客様 exclusively in UI contexts', () => {
    expect(validateJapaneseCompliance(uiText)).toBe(true)
  })
  
  // P0: CRITICAL - Professional naming
  it('should not contain Marvel references', () => {
    expect(containsMarvelReferences(codeContent)).toBe(false)
  })
  
  // P0: CRITICAL - Error message keigo
  it('should use proper keigo in error messages', () => {
    expect(errorMessage).toContain('申し訳ございません')
  })
  
  // P0: CRITICAL - Currency formatting
  it('should format currency with Japanese conventions', () => {
    expect(formatPrice(1000)).toBe('¥1,100 (税込)')
  })
  
  // P0: CRITICAL - Date formatting
  it('should format dates in Japanese style', () => {
    expect(formatJapaneseDate(new Date('2025-01-15'))).toBe('2025年1月15日')
  })
})
```

### 7.2 BSM Cultural Compliance Integration

#### BSM Scenarios with Cultural Requirements
```typescript
// AUTH-001: Login with Japanese error messages
it('should display Japanese error message for failed login', async () => {
  await loginWithInvalidCredentials()
  const errorMessage = await getErrorMessage()
  expect(errorMessage).toBe('申し訳ございません、ログインに失敗しました')
})

// CLIENT-003: Customer registration with proper formatting
it('should format customer names with honorific', async () => {
  const customer = await createCustomer('田中', '太郎')
  expect(customer.displayName).toBe('田中 太郎 様')
})

// POS-002: Transaction display with Japanese currency
it('should display transaction totals in Japanese format', async () => {
  const transaction = await processTransaction(1000)
  expect(transaction.formattedTotal).toBe('¥1,100 (税込)')
})
```

### 7.3 Cross-AI Validation Framework

#### Dual-AI Validation Commands
```bash
# Terminology Enforcement (Zero Tolerance)
/validate-okyakusama [code]     # Claude + Gemini validation of お客様 usage
/forbidden-terms-scan           # Gemini deep scan for customer/client/user terms
/terminology-consistency        # Cross-AI validation of business terms

# Keigo & Politeness Validation  
/keigo-level-check [text]       # Gemini validation of appropriate keigo level
/error-message-audit [messages] # Ensure 申し訳ございません usage
/ui-text-politeness [components] # Validate UI text politeness

# Cultural Format Validation
/currency-format-check          # Verify ¥ formatting with Japanese conventions
/date-format-validate           # Ensure YYYY年MM月DD日 consistency
/name-order-audit              # Validate family name first convention
```

---

## 8. Error Message Standards

### 8.1 Keigo Error Message Hierarchy

#### Level 1: Critical System Errors (Most Polite)
```typescript
const CRITICAL_ERRORS = {
  systemFailure: '申し訳ございません、システムに障害が発生いたしました',
  dataCorruption: '申し訳ございません、データに問題が発生いたしました',
  securityError: '申し訳ございません、セキュリティエラーが発生いたしました',
} as const
```

#### Level 2: Business Logic Errors (Very Polite)
```typescript
const BUSINESS_ERRORS = {
  appointmentConflict: '申し訳ございません、予約が重複しております',
  insufficientInventory: '申し訳ございません、在庫が不足しております',
  paymentProcessing: '申し訳ございません、お支払い処理に失敗いたしました',
} as const
```

#### Level 3: Validation Errors (Polite but Informative)
```typescript
const VALIDATION_ERRORS = {
  requiredField: 'こちらの項目は必須です',
  invalidFormat: '入力形式をご確認ください',
  invalidDate: '日付をご確認ください',
  invalidPhone: '電話番号の形式をご確認ください',
} as const
```

### 8.2 Context-Aware Error Messages

#### Customer-Facing vs Staff-Facing
```typescript
// Customer-facing (Maximum politeness)
const customerErrors = {
  appointmentUnavailable: '申し訳ございません、ご希望の時間は予約できません',
  serviceUnavailable: '申し訳ございません、こちらのサービスは現在ご利用いただけません',
}

// Staff-facing (Professional but less formal)  
const staffErrors = {
  clientNotFound: 'お客様情報が見つかりません',
  scheduleConflict: 'スケジュールが重複しています',
}
```

---

## 9. Implementation Patterns

### 9.1 Cultural Compliance Utility Functions

#### Core Validation Functions
```typescript
// Cultural compliance validation
export function validateJapaneseCompliance(text: string): boolean {
  return !JAPANESE_TERMS.forbiddenCustomerTerms.some(term => {
    const regex = new RegExp(`\\b${term}\\b`, 'gi')
    return regex.test(text)
  })
}

// Detailed violation detection
export function validateJapaneseComplianceDetailed(text: string): string[] {
  const violations: string[] = []
  
  JAPANESE_TERMS.forbiddenCustomerTerms.forEach(term => {
    const regex = new RegExp(`\\b${term}\\b`, 'gi')
    if (regex.test(text)) {
      violations.push(
        `Forbidden term '${term}' found. Use '${JAPANESE_TERMS.customer}' instead.`
      )
    }
  })
  
  return violations
}

// Runtime compliance enforcement
export function enforceCompliance(text: string, context: string): void {
  const violations = validateJapaneseComplianceDetailed(text)
  
  if (violations.length > 0) {
    throw new Error(
      `Cultural compliance violation in ${context}:\n${violations.join('\n')}`
    )
  }
}
```

### 9.2 Type-Safe Cultural Compliance

#### Branded Types for Cultural Safety
```typescript
// Type-safe culturally compliant text
export type CulturallyCompliantText = string & { __brand: 'culturally-compliant' }

export function asCulturallyCompliant(text: string): CulturallyCompliantText {
  enforceCompliance(text, 'runtime validation')
  return text as CulturallyCompliantText
}

// Customer name with guaranteed compliance
export type ValidCustomerName = {
  familyName: string
  givenName: string
  displayName: CulturallyCompliantText
  formalName: CulturallyCompliantText
}
```

### 9.3 Component Integration Patterns

#### React Hook for Cultural Compliance
```typescript
export function useCulturalCompliance() {
  const validateText = (text: string): boolean => {
    return validateJapaneseCompliance(text)
  }
  
  const getErrorMessage = (errorType: string): string => {
    return ERROR_MESSAGES[errorType] || ERROR_MESSAGES.generic
  }
  
  const formatCustomerDisplay = (familyName: string, givenName: string): ValidCustomerName => {
    const displayName = `${familyName} ${givenName}`
    const formalName = `${familyName} ${givenName} 様`
    
    return {
      familyName,
      givenName,
      displayName: asCulturallyCompliant(displayName),
      formalName: asCulturallyCompliant(formalName)
    }
  }
  
  return { validateText, getErrorMessage, formatCustomerDisplay }
}
```

---

## 10. Enforcement Mechanisms

### 10.1 Pre-Commit Hook Integration

#### Git Hook Configuration
```bash
#!/bin/sh
# .husky/pre-commit

# Japanese Cultural Compliance Check (ZERO TOLERANCE)
echo "🎌 Checking Japanese cultural compliance..."
./scripts/japanese-compliance-check.js --check-staged-files

if [ $? -ne 0 ]; then
  echo "❌ COMMIT BLOCKED: Cultural compliance violations found"
  echo "Fix violations and try again"
  exit 1
fi

echo "✅ Cultural compliance validated"
```

### 10.2 CI/CD Pipeline Integration

#### GitHub Actions Workflow
```yaml
name: Cultural Compliance Check

on: [push, pull_request]

jobs:
  cultural-compliance:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: 🎌 Japanese Cultural Compliance
        run: |
          node scripts/japanese-compliance-check.js --check-all-files
          
      - name: 📊 Generate Compliance Report
        if: failure()
        run: |
          echo "Cultural compliance violations detected"
          exit 1
```

### 10.3 Real-Time Development Integration

#### IDE Integration (VS Code Extension Pattern)
```typescript
// .vscode/settings.json integration concept
{
  "salonx.culturalCompliance.enabled": true,
  "salonx.culturalCompliance.strictMode": true,
  "salonx.culturalCompliance.showWarnings": true,
  "salonx.culturalCompliance.autoFix": true
}
```

#### ESLint Rule Integration
```javascript
// eslint-plugin-salonx-cultural-compliance
module.exports = {
  rules: {
    'salonx/japanese-customer-terms': {
      create(context) {
        return {
          Literal(node) {
            if (typeof node.value === 'string') {
              const violations = validateJapaneseCompliance(node.value)
              if (violations.length > 0) {
                context.report({
                  node,
                  message: 'Use お客様 instead of English customer terms',
                  fix: fixer => fixer.replaceText(node, `"${JAPANESE_TERMS.customer}"`)
                })
              }
            }
          }
        }
      }
    }
  }
}
```

---

## 📊 Compliance Success Metrics

### Current Compliance Status
- **Admin App**: 100% compliant (67 violations resolved)
- **Tablet App**: 100% compliant (6 violations resolved)  
- **Shared Types**: 100% compliant (validated)
- **Documentation**: 100% compliant (this consolidation)

### Quality Gates
| Gate | Threshold | Current Status |
|------|-----------|----------------|
| Customer Terminology | 100% お客様 usage | ✅ ACHIEVED |
| Keigo Compliance | 100% error messages | ✅ ACHIEVED |
| Professional Naming | 0 Marvel references | ✅ ACHIEVED |
| Currency Formatting | 100% ¥ with 税込 | ✅ ACHIEVED |
| Date Formatting | 100% YYYY年MM月DD日 | ✅ ACHIEVED |

---

## 🔧 Maintenance & Updates

### Regular Review Schedule
- **Weekly**: Automated compliance scans
- **Monthly**: Manual spot checks of new features
- **Quarterly**: Review and update cultural standards
- **Annually**: Complete cultural compliance audit

### Update Process
1. **Propose changes** via pull request with cultural justification
2. **Cross-AI validation** using Claude + Gemini review process  
3. **Update enforcement scripts** and validation patterns
4. **Update this master document** with new requirements
5. **Deploy updated validation** to all environments

### Cultural Expertise Consultation
For complex cultural questions or edge cases:
- Consult Japanese business etiquette standards
- Review salon industry cultural practices  
- Validate with native Japanese business consultants
- Cross-reference with established Japanese software practices

---

## 📚 References & Resources

### Internal Documentation
- `CLAUDE.md` - Japanese Cultural Requirements section
- `GEMINI.md` - Cultural validation processes
- `apps/admin/JAPANESE_CULTURAL_COMPLIANCE_REPORT.md` - Implementation fixes
- `apps/tablet/SALONX_SQUADRON_FOXTROT_CULTURAL_VALIDATION_REPORT.md` - Validation results

### Implementation Files  
- `apps/tablet/src/utils/culturalCompliance.ts` - Core utility functions
- `apps/admin/src/lib/culturalCompliance.ts` - Dashboard compliance system
- `scripts/japanese-compliance-check.js` - Automated validation script

### BSM Integration
- `Requirements/salonx-bsm.md` - Cultural requirements within 156 test scenarios
- BSM scenarios include cultural validation for all customer interactions

### Cross-AI Validation Commands
- See CLAUDE.md and GEMINI.md for specific command patterns
- Dual-AI validation ensures comprehensive cultural accuracy

---

## 🏆 Success Certification

**CERTIFICATION**: This Cultural Compliance Master Guide represents the successful consolidation of all scattered cultural requirements across the SalonXJP project. 

✅ **Zero Tolerance Policy**: Successfully enforced across all applications  
✅ **100% Compliance Rate**: All violations identified and resolved  
✅ **Automated Enforcement**: Pre-commit hooks and CI/CD validation active  
✅ **Cross-AI Validation**: Claude + Gemini dual-validation workflows implemented  
✅ **Production Ready**: All cultural standards met for Japanese market deployment

**Status**: **ACTIVE ENFORCEMENT** 🚨  
**Last Validation**: 2025-08-06  
**Next Review**: Weekly automated + Monthly manual review

---

*This document serves as the single source of truth for Japanese cultural compliance in the SalonXJP system. All other cultural compliance documents should reference this master guide to prevent inconsistency and duplication.*

**Compliance Officer**: Documentation Specialist  
**Validation**: Cross-AI (Claude + Gemini) approved ✅