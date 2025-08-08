/**
 * Appointment Test Suite Configuration
 * 
 * Comprehensive test configuration for BSM-driven appointment system testing.
 * Configures test environments, matchers, and performance thresholds for
 * all appointment-related test scenarios.
 * 
 * @fileoverview Test configuration for appointment system BSM test suite
 */

module.exports = {
  // Test Environment Configuration
  testEnvironment: 'react-native',
  preset: 'react-native',
  
  // Test File Patterns
  testMatch: [
    '**/__tests__/appointments/**/*.test.{js,jsx,ts,tsx}',
    '**/__tests__/appointments/**/*.bsm.test.{js,jsx,ts,tsx}'
  ],
  
  // Module Path Mapping
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@shared/(.*)$': '<rootDir>/../../../packages/shared-types/src/$1',
    '^@services/(.*)$': '<rootDir>/src/services/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@components/(.*)$': '<rootDir>/src/components/$1'
  },
  
  // Setup Files
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js',
    '<rootDir>/jest.cultural-compliance.setup.js',
    '<rootDir>/__tests__/appointments/appointment-test-setup.js'
  ],
  
  // Transform Configuration
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest'
  },
  
  // Mock Configuration
  moduleNameMapping: {
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$': 'identity-obj-proxy',
    '\\.(css|less|scss)$': 'identity-obj-proxy'
  },
  
  // Coverage Configuration
  collectCoverageFrom: [
    'src/services/AppointmentService.ts',
    'src/components/appointments/**/*.{js,jsx,ts,tsx}',
    'src/utils/culturalCompliance.ts',
    '!src/**/*.test.{js,jsx,ts,tsx}',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!src/**/*Example.{js,jsx,ts,tsx}'
  ],
  
  // Coverage Thresholds
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90
    },
    './src/services/AppointmentService.ts': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    './src/utils/culturalCompliance.ts': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },
  
  // Performance Testing Configuration
  testTimeout: 30000, // 30 seconds for performance tests
  
  // BSM Test Categories
  testEnvironment: 'react-native',
  globals: {
    'BSM_CATEGORIES': {
      'APPT-001': 'Create Appointment',
      'APPT-002': 'Double Booking Prevention',
      'APPT-003': 'Service Duration Validation',
      'APPT-004': 'Walk-in Client Handling',
      'APPT-005': 'Appointment Cancellation',
      'APPT-006': 'Multi-Service Appointments',
      'EDGE-001': 'Concurrency Testing',
      'EDGE-002': 'Large Data Sets',
      'EDGE-003': 'Time Zone Handling',
      'EDGE-004': 'Large Currency Values',
      'EDGE-005': 'Long Names and Unicode',
      'EDGE-006': 'Network Failures'
    },
    'PERFORMANCE_THRESHOLDS': {
      calendar_rendering: 300, // ms
      search_response: 200, // ms
      time_slot_generation: 100, // ms
      real_time_sync: 1000, // ms
      capacity_calculation: 50 // ms
    },
    'CULTURAL_COMPLIANCE': {
      customer_term: 'お客様',
      forbidden_terms: ['customer', 'client', '顧客'],
      tax_notation: '税込',
      error_politeness: '申し訳ございません'
    }
  },
  
  // Custom Matchers
  setupFilesAfterEnv: [
    '<rootDir>/__tests__/appointments/custom-matchers.js'
  ],
  
  // Test Reporter Configuration
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: './coverage/appointments',
      outputName: 'appointment-test-results.xml',
      suiteNameTemplate: '{filepath}',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}'
    }],
    ['jest-html-reporters', {
      publicPath: './coverage/appointments',
      filename: 'appointment-test-report.html',
      expand: true,
      hideIcon: false,
      pageTitle: 'SalonX Appointment System Test Report'
    }]
  ],
  
  // Parallel Testing
  maxWorkers: '50%', // Use half of available CPU cores
  
  // Cache Configuration
  cacheDirectory: '<rootDir>/.jest-cache/appointments',
  
  // Watch Mode Configuration
  watchPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/coverage/',
    '<rootDir>/.jest-cache/'
  ],
  
  // Test Result Processor
  testResultsProcessor: '<rootDir>/__tests__/appointments/bsm-results-processor.js'
}