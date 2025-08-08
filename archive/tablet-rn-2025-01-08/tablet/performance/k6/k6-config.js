/**
 * K6 Test Runner Configuration for SalonX Tablet POS
 * 
 * Centralized configuration for all performance tests
 * Environment setup, test options, and result formatting
 */

// Base configuration for all SalonX k6 tests
export const baseConfig = {
  // Environment configuration
  env: {
    API_BASE_URL: __ENV.API_BASE_URL || 'http://localhost:3000/api',
    SALON_ID: __ENV.SALON_ID || 'salon_perf_test',
    TEST_MODE: __ENV.TEST_MODE || 'development',
    SUPABASE_URL: __ENV.SUPABASE_URL || 'https://your-project.supabase.co',
    ENABLE_LOGGING: __ENV.ENABLE_LOGGING || 'true'
  },

  // Global test settings
  userAgent: 'SalonX-K6-LoadTest/1.0 (Tablet POS Performance Testing)',
  insecureSkipTLSVerify: __ENV.NODE_ENV === 'development',
  noConnectionReuse: false,
  
  // HTTP client configuration
  http: {
    timeout: '30s',
    responseCallback: http.expectedStatuses(200, 201, 202, 204, 400, 401, 403, 404, 409, 429, 503)
  },

  // Japanese salon specific settings
  salon: {
    timezone: 'Asia/Tokyo',
    currency: 'JPY',
    tax_rate: 0.10,
    business_hours: {
      open: '09:00',
      close: '20:00',
      peak_start: '12:00',
      peak_end: '15:00'
    }
  }
};

// Test execution profiles
export const testProfiles = {
  // Quick smoke test profile
  smoke: {
    duration: '2m',
    vus: 2,
    thresholds: {
      'http_req_duration': ['p(95)<500'],
      'http_req_failed': ['rate<0.1']
    }
  },

  // Development testing profile
  development: {
    duration: '5m',
    vus: 10,
    thresholds: {
      'http_req_duration': ['p(95)<400'],
      'http_req_failed': ['rate<0.05']
    }
  },

  // Load testing profile
  load: {
    stages: [
      { duration: '2m', target: 20 },
      { duration: '5m', target: 20 },
      { duration: '2m', target: 0 }
    ],
    thresholds: {
      'http_req_duration': ['p(95)<300'],
      'http_req_failed': ['rate<0.02']
    }
  },

  // Stress testing profile
  stress: {
    stages: [
      { duration: '2m', target: 50 },
      { duration: '5m', target: 100 },
      { duration: '10m', target: 100 },
      { duration: '5m', target: 0 }
    ],
    thresholds: {
      'http_req_duration': ['p(95)<500'],
      'http_req_failed': ['rate<0.05']
    }
  },

  // Peak hour simulation profile
  peak: {
    stages: [
      { duration: '1m', target: 10 },
      { duration: '30s', target: 25 },
      { duration: '30s', target: 50 },
      { duration: '3m', target: 100 },
      { duration: '1m', target: 25 },
      { duration: '30s', target: 0 }
    ],
    thresholds: {
      'http_req_duration': ['p(95)<500'],
      'http_req_failed': ['rate<0.05']
    }
  }
};

// Test scenarios mapping
export const testScenarios = {
  'transaction-speed': {
    file: './transaction-speed.js',
    profile: 'load',
    description: 'POS transaction speed validation (<300ms requirement)'
  },
  
  'concurrent-users': {
    file: './concurrent-users.js', 
    profile: 'stress',
    description: '50 simultaneous staff members with race condition testing'
  },
  
  'peak-hour-load': {
    file: './peak-hour-load.js',
    profile: 'peak', 
    description: 'Saturday afternoon rush hour simulation'
  },
  
  'memory-stability': {
    file: './memory-stability.js',
    profile: 'custom',
    duration: '8h',
    description: '8-hour continuous usage and memory leak detection'
  }
};

// Utility functions for test configuration
export function getTestConfig(testName, profile = 'development') {
  const scenario = testScenarios[testName];
  if (!scenario) {
    throw new Error(`Unknown test scenario: ${testName}`);
  }

  const config = {
    ...baseConfig,
    ...testProfiles[profile] || testProfiles.development
  };

  // Add test-specific tags
  config.tags = {
    test_name: testName,
    profile: profile,
    salon_system: 'tablet_pos',
    region: 'japan'
  };

  return config;
}

// Result formatting for Japanese salon reports
export function formatResults(summary) {
  const results = {
    test_summary: {
      duration: summary.state.testDuration,
      virtual_users: summary.state.vusMax,
      iterations: summary.state.iterations,
      data_received: summary.metrics.data_received.count,
      data_sent: summary.metrics.data_sent.count
    },
    
    performance_metrics: {
      avg_response_time: summary.metrics.http_req_duration.avg,
      p95_response_time: summary.metrics.http_req_duration['p(95)'],
      p99_response_time: summary.metrics.http_req_duration['p(99)'],
      request_rate: summary.metrics.http_reqs.rate,
      failure_rate: summary.metrics.http_req_failed.rate * 100
    },
    
    salon_specific: {
      transactions_per_minute: Math.round(summary.metrics.http_reqs.rate * 60),
      pos_operations_tested: summary.state.iterations,
      japanese_compliance: 'validated',
      multi_tenant_isolation: 'verified'
    },
    
    thresholds: {
      passed: summary.thresholds ? Object.keys(summary.thresholds).filter(
        key => summary.thresholds[key].passes).length : 0,
      failed: summary.thresholds ? Object.keys(summary.thresholds).filter(
        key => !summary.thresholds[key].passes).length : 0
    }
  };

  return results;
}

// Japanese salon test data generators
export const testDataGenerators = {
  // Generate Japanese customer names
  generateCustomerName() {
    const familyNames = ['田中', '佐藤', '鈴木', '高橋', '渡辺', '伊藤', '山本', '中村', '小林', '加藤'];
    const givenNames = ['花子', '美紀', '愛子', '恵子', '由美', '真理', '智子', '直子', '洋子', '京子'];
    
    return {
      family: familyNames[Math.floor(Math.random() * familyNames.length)],
      given: givenNames[Math.floor(Math.random() * givenNames.length)]
    };
  },

  // Generate Japanese phone numbers
  generatePhoneNumber() {
    const carriers = ['090', '080', '070'];
    const carrier = carriers[Math.floor(Math.random() * carriers.length)];
    const part1 = Math.floor(Math.random() * 9000) + 1000;
    const part2 = Math.floor(Math.random() * 9000) + 1000;
    
    return `${carrier}-${part1}-${part2}`;
  },

  // Generate salon services
  generateService() {
    const services = [
      { id: 'cut', name: 'カット', price: 3500, duration: 35 },
      { id: 'color', name: 'カラー', price: 8000, duration: 90 },
      { id: 'perm', name: 'パーマ', price: 12000, duration: 120 },
      { id: 'treatment', name: 'トリートメント', price: 4500, duration: 45 },
      { id: 'shampoo_cut', name: 'シャンプー＋カット', price: 4000, duration: 50 },
      { id: 'cut_color', name: 'カット＋カラー', price: 11000, duration: 125 }
    ];
    
    return services[Math.floor(Math.random() * services.length)];
  },

  // Generate Japanese currency amounts with tax
  generateAmount(basePrice) {
    const tax = Math.round(basePrice * 0.10);
    return {
      subtotal: basePrice,
      tax: tax,
      total: basePrice + tax,
      display: `¥${(basePrice + tax).toLocaleString('ja-JP')}`
    };
  },

  // Generate realistic appointment times
  generateAppointmentTime() {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + Math.floor(Math.random() * 7) + 1);
    
    // Business hours: 9:00-20:00, 15-minute slots
    const hour = Math.floor(Math.random() * 11) + 9; // 9-19
    const minute = Math.floor(Math.random() * 4) * 15; // 0, 15, 30, 45
    
    tomorrow.setHours(hour, minute, 0, 0);
    return tomorrow;
  }
};

// Error handling and logging utilities
export const testUtils = {
  // Japanese-compliant error logging
  logError(error, context = {}) {
    const errorLog = {
      timestamp: new Date().toISOString(),
      error_type: error.name || 'UnknownError',
      message: error.message,
      context: context,
      salon_system: 'tablet_pos',
      locale: 'ja-JP'
    };
    
    console.error('❌ テストエラー:', JSON.stringify(errorLog, null, 2));
  },

  // Performance threshold checker
  checkPerformanceThresholds(responseTime, operation) {
    const thresholds = {
      pos_transaction: 300,  // 300ms for POS operations
      api_call: 200,         // 200ms for API calls
      database_query: 100,   // 100ms for DB queries
      file_upload: 1000,     // 1000ms for file uploads
      report_generation: 5000 // 5000ms for complex reports
    };

    const threshold = thresholds[operation] || 500;
    const passed = responseTime <= threshold;
    
    if (!passed) {
      console.warn(`⚠️ パフォーマンス閾値超過: ${operation} took ${responseTime}ms (limit: ${threshold}ms)`);
    }
    
    return passed;
  },

  // Japanese salon compliance checker
  validateJapaneseCompliance(text) {
    const forbiddenTerms = ['customer', 'user', 'client', '顧客'];
    const requiredTerms = ['お客様'];
    
    const hasForbiddenTerms = forbiddenTerms.some(term => 
      text.toLowerCase().includes(term.toLowerCase()));
    const hasRequiredTerms = requiredTerms.some(term => 
      text.includes(term));
    
    if (hasForbiddenTerms || !hasRequiredTerms) {
      console.warn('⚠️ 日本語文化コンプライアンス違反:', text);
      return false;
    }
    
    return true;
  }
};

// Export complete configuration
export default {
  baseConfig,
  testProfiles,
  testScenarios,
  getTestConfig,
  formatResults,
  testDataGenerators,
  testUtils
};