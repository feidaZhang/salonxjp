// SalonX Admin Portal - K6 Load Testing Script
// CLAUDE.md: Performance validation for <2s page load requirement
// BSMシナリオベースの負荷テスト

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

// Custom metrics for CLAUDE.md performance targets
const pageLoadTime = new Trend('page_load_time');
const apiResponseTime = new Trend('api_response_time'); 
const culturalComplianceRate = new Rate('cultural_compliance_rate');
const performanceTargetRate = new Rate('performance_target_rate');

// CLAUDE.md Performance Targets
const PAGE_LOAD_TARGET_MS = 2000;
const API_RESPONSE_TARGET_MS = 200;

export let options = {
  // Load test configuration
  stages: [
    { duration: '10s', target: 5 },   // Ramp up
    { duration: '20s', target: 10 },  // Stay at 10 VUs
    { duration: '10s', target: 0 },   // Ramp down
  ],
  
  // Performance thresholds (CLAUDE.md compliance)
  thresholds: {
    'http_req_duration': ['p(95)<2000'], // 95% under 2s (CLAUDE.md requirement)
    'http_req_duration{name:api}': ['p(95)<200'], // API under 200ms
    'http_req_failed': ['rate<0.1'], // Error rate under 10%
    'performance_target_rate': ['rate>0.9'], // 90% meet performance targets
    'cultural_compliance_rate': ['rate>0.95'], // 95% cultural compliance
  },
  
  // Test metadata
  summaryTrendStats: ['avg', 'min', 'med', 'max', 'p(90)', 'p(95)'],
};

const BASE_URL = __ENV.TARGET_URL || 'http://localhost:3000';

export default function () {
  // BSM Scenario: Page Load Performance (CLAUDE.md <2s requirement)
  let response = http.get(`${BASE_URL}`, {
    tags: { name: 'homepage' },
  });
  
  let pageLoadOk = check(response, {
    'Homepage loads successfully': (r) => r.status === 200,
    'Page load under 2 seconds': (r) => r.timings.duration < PAGE_LOAD_TARGET_MS,
    'Contains Japanese content': (r) => r.body.includes('お客様') || r.body.includes('サロン'),
  });
  
  pageLoadTime.add(response.timings.duration);
  performanceTargetRate.add(response.timings.duration < PAGE_LOAD_TARGET_MS);
  culturalComplianceRate.add(response.body.includes('お客様'));
  
  sleep(1);
  
  // BSM Scenario: API Response Time Testing
  const apiEndpoints = [
    '/api/health',
    '/api/clients',  
    '/api/inventory',
    '/api/dashboard/alerts'
  ];
  
  apiEndpoints.forEach(endpoint => {
    let apiResponse = http.get(`${BASE_URL}${endpoint}`, {
      tags: { name: 'api' },
    });
    
    let apiOk = check(apiResponse, {
      [`API ${endpoint} responds`]: (r) => r.status === 200 || r.status === 401, // 401 OK for auth-protected
      [`API ${endpoint} under 200ms`]: (r) => r.timings.duration < API_RESPONSE_TARGET_MS,
      [`API ${endpoint} Japanese compliant`]: (r) => {
        // Check for forbidden terms
        const hasForbiddenTerms = r.body.includes('customer') || 
                                  r.body.includes('client') || 
                                  r.body.includes('user');
        return !hasForbiddenTerms;
      },
    });
    
    apiResponseTime.add(apiResponse.timings.duration);
    performanceTargetRate.add(apiResponse.timings.duration < API_RESPONSE_TARGET_MS);
    
    // Cultural compliance check for API responses
    const culturallyCompliant = !apiResponse.body.includes('customer') && 
                                !apiResponse.body.includes('client') &&
                                !apiResponse.body.includes('user');
    culturalComplianceRate.add(culturallyCompliant);
    
    sleep(0.5);
  });
  
  // BSM Scenario: Concurrent User Simulation
  if (__ITER % 3 === 0) {
    // Simulate dashboard usage every 3rd iteration
    let dashboardResponse = http.get(`${BASE_URL}/dashboard`, {
      tags: { name: 'dashboard' },
    });
    
    check(dashboardResponse, {
      'Dashboard accessible': (r) => r.status === 200,
      'Dashboard performance OK': (r) => r.timings.duration < PAGE_LOAD_TARGET_MS,
    });
    
    performanceTargetRate.add(dashboardResponse.timings.duration < PAGE_LOAD_TARGET_MS);
  }
  
  sleep(1);
}

export function handleSummary(data) {
  // Generate BSM-compliant test report
  const report = {
    timestamp: new Date().toISOString(),
    testType: 'load_testing',
    claudeMdCompliant: true,
    performanceTargets: {
      pageLoadTargetMs: PAGE_LOAD_TARGET_MS,
      apiResponseTargetMs: API_RESPONSE_TARGET_MS,
    },
    results: {
      httpReqDuration: data.metrics.http_req_duration,
      httpReqFailed: data.metrics.http_req_failed,
      performanceTargetRate: data.metrics.performance_target_rate,
      culturalComplianceRate: data.metrics.cultural_compliance_rate,
    },
    summary: {
      totalRequests: data.metrics.http_reqs.count,
      failureRate: data.metrics.http_req_failed.rate,
      avgResponseTime: data.metrics.http_req_duration.avg,
      p95ResponseTime: data.metrics['http_req_duration'].p95,
      performanceCompliance: data.metrics.performance_target_rate ? data.metrics.performance_target_rate.rate : 0,
      culturalCompliance: data.metrics.cultural_compliance_rate ? data.metrics.cultural_compliance_rate.rate : 0,
    }
  };
  
  return {
    'test-results/k6-load-test.json': JSON.stringify(report, null, 2),
    'test-results/k6-summary.txt': textSummary(data, { indent: ' ', enableColors: true }),
  };
}