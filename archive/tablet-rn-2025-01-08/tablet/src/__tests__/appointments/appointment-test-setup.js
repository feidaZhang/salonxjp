/**
 * Appointment Test Suite Setup
 * 
 * Global setup and configuration for appointment system testing.
 * Includes BSM scenario helpers, performance measurement utilities,
 * Japanese cultural compliance validators, and mock data generators.
 * 
 * @fileoverview Test setup and utilities for appointment system BSM testing
 */

import { jest } from '@jest/globals'
import '@testing-library/jest-native/extend-expect'

// =============================================================================
// GLOBAL TEST UTILITIES
// =============================================================================

/**
 * BSM Scenario Test Helper
 * Provides structured testing for BSM scenarios with proper categorization
 */
global.bsmTest = (scenarioId, description, testFn) => {
  const category = scenarioId.split('-')[0]
  const scenarios = global.BSM_CATEGORIES || {}
  
  test(`${scenarioId}: ${scenarios[scenarioId] || description}`, async () => {
    console.log(`\n🧪 BSM Test: ${scenarioId}`)
    console.log(`📝 Description: ${description}`)
    console.log(`🏷️  Category: ${category}`)
    
    const startTime = performance.now()
    
    try {
      await testFn()
      const endTime = performance.now()
      const duration = endTime - startTime
      
      console.log(`✅ BSM Test Passed: ${scenarioId} (${duration.toFixed(2)}ms)`)
    } catch (error) {
      const endTime = performance.now()
      const duration = endTime - startTime
      
      console.log(`❌ BSM Test Failed: ${scenarioId} (${duration.toFixed(2)}ms)`)
      console.error('Error:', error.message)
      throw error
    }
  })
}

/**
 * Performance Test Wrapper
 * Measures and validates performance against BSM requirements
 */
global.performanceTest = async (operation, maxDuration, label) => {
  const startTime = performance.now()
  const result = await operation()
  const endTime = performance.now()
  const duration = endTime - startTime
  
  console.log(`⚡ Performance: ${label} completed in ${duration.toFixed(2)}ms (limit: ${maxDuration}ms)`)
  
  expect(duration).toBeLessThan(maxDuration)
  
  return { result, duration }
}

/**
 * Cultural Compliance Validator
 * Validates Japanese cultural compliance in test data and outputs
 */
global.validateCulturalCompliance = (text, context = 'general') => {
  const compliance = global.CULTURAL_COMPLIANCE || {}
  
  // Check for required お客様 usage
  if (context === 'customer' && !text.includes(compliance.customer_term)) {
    throw new Error(`Cultural compliance violation: Missing '${compliance.customer_term}' in customer context`)
  }
  
  // Check for forbidden terms
  const forbiddenTerms = compliance.forbidden_terms || []
  forbiddenTerms.forEach(term => {
    if (text.toLowerCase().includes(term.toLowerCase())) {
      throw new Error(`Cultural compliance violation: Forbidden term '${term}' found in text`)
    }
  })
  
  // Check for tax notation in prices
  if (context === 'price' && !text.includes(compliance.tax_notation)) {
    throw new Error(`Cultural compliance violation: Missing '${compliance.tax_notation}' in price context`)
  }
  
  // Check for polite error messages
  if (context === 'error' && !text.includes(compliance.error_politeness)) {
    throw new Error(`Cultural compliance violation: Missing polite language '${compliance.error_politeness}' in error context`)
  }
  
  return true
}

/**
 * Mock Data Generators
 * Generate realistic test data for appointment system testing
 */
global.createTestAppointment = (overrides = {}) => ({
  id: 'test-appointment-' + Math.random().toString(36).substr(2, 9),
  salon_id: 'test-salon-1',
  client_id: 'test-client-1',
  staff_id: 'test-staff-1',
  start_time: new Date('2024-12-15T10:00:00Z').toISOString(),
  end_time: new Date('2024-12-15T11:00:00Z').toISOString(),
  status: 'confirmed',
  total_price: 3300, // 3000 + 10% tax
  notes: 'カットをお願いします',
  is_walk_in: false,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  clients: {
    id: 'test-client-1',
    family_name: '田中',
    given_name: '太郎',
    phone: '090-1234-5678',
    email: 'tanaka@example.com'
  },
  users: {
    id: 'test-staff-1',
    name: '佐藤スタイリスト',
    email: 'sato@salon.com'
  },
  appointment_services: [{
    id: 'test-as-1',
    service_id: 'test-service-1',
    staff_id: 'test-staff-1',
    price: 3300,
    duration_minutes: 60,
    display_order: 0,
    services: {
      id: 'test-service-1',
      name: 'カット',
      category: 'ヘアケア',
      duration_minutes: 60
    }
  }],
  ...overrides
})

global.createTestClient = (overrides = {}) => ({
  id: 'test-client-' + Math.random().toString(36).substr(2, 9),
  salon_id: 'test-salon-1',
  family_name: '田中',
  given_name: '花子',
  name_kana: 'たなか はなこ',
  phone: '090-1234-5678',
  email: 'tanaka@example.com',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides
})

global.createTestService = (overrides = {}) => ({
  id: 'test-service-' + Math.random().toString(36).substr(2, 9),
  salon_id: 'test-salon-1',
  name: 'カット',
  category: 'ヘアケア',
  duration_minutes: 60,
  price: 3000,
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides
})

global.createTestStaff = (overrides = {}) => ({
  id: 'test-staff-' + Math.random().toString(36).substr(2, 9),
  salon_id: 'test-salon-1',
  name: '佐藤スタイリスト',
  email: 'sato@salon.com',
  role: 'stylist',
  is_active: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  ...overrides
})

// =============================================================================
// MOCK SETUP
// =============================================================================

/**
 * Global Mock Setup
 * Sets up consistent mocks across all appointment tests
 */
beforeEach(() => {
  // Reset all mocks
  jest.clearAllMocks()
  
  // Mock console methods to reduce test noise
  global.console = {
    ...console,
    log: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
  
  // Mock performance.now for consistent timing
  const mockPerformanceNow = jest.fn()
  let mockTime = 0
  mockPerformanceNow.mockImplementation(() => {
    mockTime += 1
    return mockTime
  })
  global.performance = { now: mockPerformanceNow }
  
  // Mock crypto.randomUUID for consistent IDs
  global.crypto = {
    randomUUID: jest.fn(() => 'test-uuid-' + Math.random().toString(36).substr(2, 9))
  }
  
  // Mock Date.now for consistent timestamps
  const mockDate = new Date('2024-12-15T09:00:00Z')
  jest.spyOn(global, 'Date').mockImplementation(() => mockDate)
  Date.now = jest.fn(() => mockDate.getTime())
  
  // Mock window and navigator objects for React Native environment
  global.window = {
    addEventListener: jest.fn(),
    removeEventListener: jest.fn()
  }
  
  global.navigator = {
    onLine: true
  }
})

afterEach(() => {
  // Restore original implementations
  jest.restoreAllMocks()
})

// =============================================================================
// CUSTOM JEST MATCHERS
// =============================================================================

/**
 * Custom matchers for appointment system testing
 */
expect.extend({
  /**
   * Check if appointment follows Japanese cultural conventions
   */
  toBeJapaneseCulturallyCompliant(received, context) {
    const pass = (() => {
      try {
        validateCulturalCompliance(received, context)
        return true
      } catch (error) {
        return false
      }
    })()
    
    if (pass) {
      return {
        message: () => `Expected ${received} not to be culturally compliant`,
        pass: true
      }
    } else {
      return {
        message: () => `Expected ${received} to be culturally compliant for context: ${context}`,
        pass: false
      }
    }
  },
  
  /**
   * Check if operation completes within performance threshold
   */
  toCompleteWithinThreshold(received, threshold) {
    const pass = received < threshold
    
    if (pass) {
      return {
        message: () => `Expected ${received}ms not to be within threshold of ${threshold}ms`,
        pass: true
      }
    } else {
      return {
        message: () => `Expected ${received}ms to be within threshold of ${threshold}ms`,
        pass: false
      }
    }
  },
  
  /**
   * Check if price includes proper Japanese tax formatting
   */
  toIncludeJapaneseTax(received) {
    const pass = received.includes('税込') && received.includes('¥')
    
    if (pass) {
      return {
        message: () => `Expected ${received} not to include Japanese tax formatting`,
        pass: true
      }
    } else {
      return {
        message: () => `Expected ${received} to include Japanese tax formatting (税込 and ¥)`,
        pass: false
      }
    }
  },
  
  /**
   * Check if customer name includes proper honorific
   */
  toIncludeJapaneseHonorific(received) {
    const pass = received.includes('様')
    
    if (pass) {
      return {
        message: () => `Expected ${received} not to include Japanese honorific`,
        pass: true
      }
    } else {
      return {
        message: () => `Expected ${received} to include Japanese honorific (様)`,
        pass: false
      }
    }
  },
  
  /**
   * Check if appointment data structure is valid
   */
  toBeValidAppointmentStructure(received) {
    const requiredFields = ['id', 'salon_id', 'client_id', 'staff_id', 'start_time', 'end_time', 'status']
    const hasRequiredFields = requiredFields.every(field => received.hasOwnProperty(field))
    
    const validStatus = ['confirmed', 'completed', 'cancelled', 'no_show'].includes(received.status)
    const validTimestamp = !isNaN(new Date(received.start_time).getTime())
    
    const pass = hasRequiredFields && validStatus && validTimestamp
    
    if (pass) {
      return {
        message: () => `Expected ${JSON.stringify(received)} not to be a valid appointment structure`,
        pass: true
      }
    } else {
      return {
        message: () => `Expected ${JSON.stringify(received)} to be a valid appointment structure`,
        pass: false
      }
    }
  }
})

// =============================================================================
// BSM TEST CATEGORIES
// =============================================================================

/**
 * BSM Test Category Helpers
 * Provides structured testing for each BSM category
 */
global.BSM_TEST_CATEGORIES = {
  APPOINTMENT_CRUD: 'APPT-001',
  CONFLICT_PREVENTION: 'APPT-002',
  DURATION_VALIDATION: 'APPT-003',
  WALK_IN_HANDLING: 'APPT-004',
  CANCELLATION_FLOW: 'APPT-005',
  MULTI_SERVICE: 'APPT-006',
  CONCURRENCY: 'EDGE-001',
  LARGE_DATASETS: 'EDGE-002',
  TIMEZONE_HANDLING: 'EDGE-003',
  CURRENCY_LIMITS: 'EDGE-004',
  UNICODE_NAMES: 'EDGE-005',
  NETWORK_FAILURES: 'EDGE-006'
}

/**
 * BSM Test Runner Helper
 * Runs all tests for a specific BSM category
 */
global.runBSMCategory = (category, tests) => {
  describe(`BSM Category: ${category}`, () => {
    tests.forEach(({ scenarioId, description, testFn }) => {
      bsmTest(scenarioId, description, testFn)
    })
  })
}

// =============================================================================
// PERFORMANCE MONITORING
// =============================================================================

/**
 * Performance Monitor
 * Tracks test execution times and identifies slow tests
 */
const performanceLog = []

global.beforeEach(() => {
  global.testStartTime = performance.now()
})

global.afterEach(() => {
  const testEndTime = performance.now()
  const duration = testEndTime - global.testStartTime
  
  performanceLog.push({
    testName: expect.getState().currentTestName,
    duration: duration,
    timestamp: new Date().toISOString()
  })
  
  // Warn about slow tests
  if (duration > 5000) { // 5 seconds
    console.warn(`⚠️  Slow test detected: ${expect.getState().currentTestName} (${duration.toFixed(2)}ms)`)
  }
})

// Export performance log for analysis
global.getPerformanceLog = () => performanceLog

// =============================================================================
// ERROR HANDLERS
// =============================================================================

/**
 * Global Error Handlers
 * Catches and properly formats test errors
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
})

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error)
})

// =============================================================================
// TEST ENVIRONMENT VALIDATION
// =============================================================================

/**
 * Validate Test Environment
 * Ensures test environment is properly configured
 */
const validateTestEnvironment = () => {
  const requiredGlobals = ['expect', 'jest', 'describe', 'test', 'beforeEach', 'afterEach']
  const missingGlobals = requiredGlobals.filter(global => typeof window[global] === 'undefined')
  
  if (missingGlobals.length > 0) {
    throw new Error(`Missing required test globals: ${missingGlobals.join(', ')}`)
  }
  
  // Validate BSM configuration
  if (!global.BSM_CATEGORIES) {
    console.warn('⚠️  BSM_CATEGORIES not configured')
  }
  
  if (!global.PERFORMANCE_THRESHOLDS) {
    console.warn('⚠️  PERFORMANCE_THRESHOLDS not configured')
  }
  
  if (!global.CULTURAL_COMPLIANCE) {
    console.warn('⚠️  CULTURAL_COMPLIANCE not configured')
  }
  
  console.log('✅ Test environment validation complete')
}

// Run validation
validateTestEnvironment()

console.log('🚀 Appointment Test Suite Setup Complete')
console.log('📊 BSM Categories:', Object.keys(global.BSM_CATEGORIES || {}).length)
console.log('⚡ Performance Thresholds:', Object.keys(global.PERFORMANCE_THRESHOLDS || {}).length)
console.log('🎌 Cultural Compliance Rules:', Object.keys(global.CULTURAL_COMPLIANCE || {}).length)