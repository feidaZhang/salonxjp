module.exports = {
  preset: 'jest-expo',
  testMatch: [
    '**/__tests__/**/*.(js|jsx|ts|tsx)',
    '**/*.(test|spec).(js|jsx|ts|tsx)',
    '**/*.bsm.test.(js|jsx|ts|tsx)' // BSM scenario tests
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/.expo/'
  ],
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest'
  },
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|expo|@expo|expo-modules-core|react-native-vector-icons|react-native-paper|react-native-reanimated|react-native-gesture-handler|react-native-screens|react-native-safe-area-context)/)'
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  
  // CRITICAL: Strict coverage requirements (90%+ mandatory)
  collectCoverageFrom: [
    'src/**/*.(js|jsx|ts|tsx)',
    '!src/**/*.d.ts',
    '!src/**/*.test.(js|jsx|ts|tsx)',
    '!src/**/*.bsm.test.(js|jsx|ts|tsx)',
    '!src/**/__tests__/**',
    '!src/**/*.stories.(js|jsx|ts|tsx)',
    '!src/types/**', // Type files don't need coverage
    '!src/constants/**' // Constants don't need coverage
  ],
  
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html', 'json-summary'],
  
  // CRITICAL: Coverage thresholds (Zero tolerance)
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90, 
      lines: 90,
      statements: 90
    },
    // Business logic must have 95% coverage
    'src/services/**/*.ts': {
      branches: 95,
      functions: 95,
      lines: 95,
      statements: 95
    },
    // Utils (including cultural compliance) must have 100% coverage
    'src/utils/**/*.ts': {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },
  
  testEnvironment: 'jsdom',
  
  // Test result processor for BSM compliance reporting
  testResultsProcessor: '<rootDir>/jest.bsm-processor.js',
  
  // Global test setup for cultural compliance
  globalSetup: '<rootDir>/jest.global-setup.js',
  
  // Verbose output for CI/CD quality gates
  verbose: true,
  
  // Fail tests on console errors (enforce clean tests)
  setupFilesAfterEnv: [
    '<rootDir>/jest.setup.js',
    '<rootDir>/jest.cultural-compliance.setup.js'
  ],
  
  // Test timeout for tablet performance constraints
  testTimeout: 10000,
  
  // Clear mocks between tests for isolation
  clearMocks: true,
  restoreMocks: true,
  
  // Collect coverage on all test runs
  collectCoverage: false,
  
  // BSM scenario grouping
  
  
  // Parallel test execution (tablet performance simulation)
  maxWorkers: 2, // Simulate tablet resource constraints
  
  // Watch mode configuration for development
  watchPlugins: [
    'jest-watch-typeahead/filename',
    'jest-watch-typeahead/testname'
  ]
}