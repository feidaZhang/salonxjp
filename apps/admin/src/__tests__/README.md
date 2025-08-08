# SalonXJP Admin Test Suite

## Overview

Comprehensive test suite for type transformations and Japanese cultural compliance following BSM (Behavioral Specification Matrix) patterns.

## Test Structure

### `/types/transformations.test.ts`

**Core Test Categories:**

1. **Database to Business Type Transformations**
   - `toBusinessClient()` - snake_case → camelCase with computed properties
   - `toBusinessAppointment()` - timezone handling, duration calculations
   - `toBusinessService()` - tax calculations, Japanese formatting
   - `toBusinessUser()` - role-based permissions

2. **Japanese Cultural Compliance (ZERO TOLERANCE)**
   - Validates mandatory use of `お客様` (never customer/client/user)
   - Detects Marvel character references (professional naming only)
   - Enforces Japanese honorifics (様) in formal names
   - Case-insensitive violation detection

3. **Formatting Functions**
   - `formatJapanesePhone()` - XXX-XXXX-XXXX format
   - `formatCustomerName()` - Always with 様 honorific
   - `formatCurrency()` - ¥X,XXX (税込) format
   - `formatDuration()` - X時間Y分 format
   - `formatJapanesePostalCode()` - XXX-XXXX format

4. **Business Rule Calculations**
   - Tax calculations (10% consumption tax, floor rounding)
   - Age calculation from birthday
   - Appointment cancellation/modification eligibility
   - Business rule constant validation

5. **Timezone Handling (Asia/Tokyo)**
   - UTC to Japan time conversion
   - Japanese date formatting (YYYY年MM月DD日)
   - Holiday recognition and naming
   - Multiple date format variants

6. **Data Validation**
   - Japanese phone number patterns
   - Postal code format validation
   - Cultural compliance patterns

7. **BSM Integration Scenarios**
   - CLIENT-001: Customer registration with compliance
   - APPT-001: Appointment scheduling with timezone
   - POS-001: Transaction processing with tax
   - SYNC-001: Data consistency across transformations
   - EDGE-001: Large data handling

8. **Performance Tests**
   - Bulk transformation efficiency (1000 records < 100ms)
   - Memory leak prevention
   - Garbage collection validation

## Test Data

Uses authentic Japanese examples:
- Names: 田中太郎, 山田花子, 鈴木一郎
- Addresses: Tokyo addresses with proper formatting
- Phone numbers: Valid Japanese mobile/landline formats
- **NO Marvel references** - professional salon context only

## Coverage Requirements

- **Business Logic**: 100% coverage (zero tolerance)
- **Cultural Compliance**: 100% coverage (critical for Japan market)
- **Type Transformations**: 100% coverage (data integrity)
- **Overall Project**: 90% coverage minimum

## Running Tests

```bash
# Run all tests
npm test

# Watch mode for TDD
npm run test:watch

# Cultural compliance only
npm run test:cultural

# With coverage report
npm test -- --coverage

# Specific test file
npm test transformations.test.ts
```

## Key Anti-Patterns Tested

Based on comprehensive analysis of 1,000+ files:

1. **Marvel Character Contamination**: 192+ files had forbidden references
2. **Over-engineering**: Tests validate simplified 3-layer type system
3. **Cultural Violations**: Zero tolerance for non-compliant terminology
4. **Performance Issues**: Validates efficient bulk operations

## BSM Alignment

Tests directly implement the 156 BSM scenarios:
- **AUTH**: Authentication and session management
- **APPT**: Appointment lifecycle and business rules
- **CLIENT**: Customer management with Japanese compliance
- **INV**: Inventory and product handling
- **POS**: Point of sale with tax calculations
- **SYNC**: Real-time data synchronization
- **EDGE**: Edge cases and performance limits

## Japanese Cultural Requirements

**Mandatory Terminology:**
- Always `お客様` (never customer/client/user)
- Error messages in polite keigo: `申し訳ございません`
- Currency: `¥` with `税込` indication
- Date format: `YYYY年MM月DD日`
- Honorifics: Always `様` for formal customer names

**Validation Patterns:**
- Phone: `XXX-XXXX-XXXX` for mobile, `XX-XXXX-XXXX` for landline
- Postal: `XXX-XXXX` format
- Names: Family name first with proper spacing

## Performance Benchmarks

- **Type transformation**: < 0.1ms per record
- **Bulk operations**: 1000 records in < 100ms
- **Cultural validation**: < 1ms per text block
- **Memory usage**: No leaks during transformations

## Error Scenarios Tested

- Malformed phone numbers and postal codes
- Missing or null database fields
- Invalid date formats and timezones
- Edge cases in business rule calculations
- Cultural compliance violations
- Performance under load

This test suite ensures data integrity, cultural compliance, and system reliability for the Japanese salon management market.