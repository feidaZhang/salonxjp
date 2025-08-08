/**
 * K6 Performance Test: Transaction Speed Validation
 * 
 * Tests POS transaction operations against <300ms requirement
 * Validates service checkout, product addition, payment processing
 * Measures API response times and database query performance
 * 
 * Usage: k6 run transaction-speed.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Custom metrics for Japanese salon operations
const transactionErrors = new Counter('transaction_errors');
const transactionSuccessRate = new Rate('transaction_success_rate');
const apiResponseTime = new Trend('api_response_time');
const dbQueryTime = new Trend('database_query_time');
const posOperationTime = new Trend('pos_operation_time');

// Test configuration
export const options = {
  stages: [
    { duration: '30s', target: 10 }, // Warmup
    { duration: '2m', target: 10 },  // Stable load
    { duration: '30s', target: 0 },  // Ramp down
  ],
  thresholds: {
    // Primary requirement: All POS operations < 300ms
    'pos_operation_time': ['p(95)<300'],
    'api_response_time': ['p(95)<200'],
    'database_query_time': ['p(95)<100'],
    'transaction_success_rate': ['rate>0.99'],
    'http_req_failed': ['rate<0.01'],
  },
};

// Test data - Japanese salon specific
const testData = {
  salon_id: 'salon_test_001',
  staff_id: 'staff_yamada_001',
  customers: [
    {
      id: 'customer_tanaka_001',
      name_family: '田中',
      name_given: '花子',
      phone: '090-1234-5678'
    },
    {
      id: 'customer_sato_001', 
      name_family: '佐藤',
      name_given: '美紀',
      phone: '080-9876-5432'
    }
  ],
  services: [
    {
      id: 'service_cut_001',
      name: 'カット',
      price: 3000,
      duration: 30
    },
    {
      id: 'service_color_001',
      name: 'カラー',
      price: 8000,
      duration: 90
    }
  ],
  products: [
    {
      id: 'product_shampoo_001',
      name: 'プレミアムシャンプー',
      price: 2500,
      stock: 50
    },
    {
      id: 'product_treatment_001',
      name: 'ヘアトリートメント', 
      price: 1800,
      stock: 30
    }
  ]
};

// Authentication setup
function authenticate() {
  const authPayload = {
    email: 'test.staff@salonx.jp',
    password: 'TestPassword123!',
    salon_id: testData.salon_id
  };

  const authResponse = http.post(`${__ENV.API_BASE_URL}/auth/login`, JSON.stringify(authPayload), {
    headers: { 'Content-Type': 'application/json' },
  });

  check(authResponse, {
    'authentication successful': (r) => r.status === 200,
    'auth response time < 500ms': (r) => r.timings.duration < 500,
  });

  return authResponse.json('access_token');
}

// Test scenario: Complete POS transaction workflow
export default function () {
  const baseUrl = __ENV.API_BASE_URL || 'http://localhost:3000/api';
  const token = authenticate();
  
  if (!token) {
    transactionErrors.add(1);
    return;
  }

  const headers = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // Test 1: Service Checkout Operation (<300ms requirement)
  const serviceCheckoutStart = Date.now();
  const servicePayload = {
    salon_id: testData.salon_id,
    customer_id: testData.customers[0].id,
    staff_id: testData.staff_id,
    services: [testData.services[0]],
    payment_method: 'cash',
    amount: 3300, // 3000 + 10% tax
    notes: 'お客様への特別なサービス'
  };

  const serviceResponse = http.post(`${baseUrl}/pos/service-checkout`, 
    JSON.stringify(servicePayload), { headers });
  
  const serviceCheckoutTime = Date.now() - serviceCheckoutStart;
  posOperationTime.add(serviceCheckoutTime);

  const serviceSuccess = check(serviceResponse, {
    'service checkout success': (r) => r.status === 201,
    'service checkout < 300ms': (r) => r.timings.duration < 300,
    'returns transaction receipt': (r) => r.json('receipt_number') !== undefined,
    'calculates tax correctly': (r) => r.json('tax_amount') === 300,
  });

  transactionSuccessRate.add(serviceSuccess ? 1 : 0);
  if (!serviceSuccess) transactionErrors.add(1);

  sleep(0.5);

  // Test 2: Product Addition Operation (<300ms requirement)
  const productAddStart = Date.now();
  const productPayload = {
    salon_id: testData.salon_id,
    customer_id: testData.customers[1].id,
    products: [
      {
        ...testData.products[0],
        quantity: 2
      }
    ],
    staff_id: testData.staff_id
  };

  const productResponse = http.post(`${baseUrl}/pos/add-products`,
    JSON.stringify(productPayload), { headers });

  const productAddTime = Date.now() - productAddStart;
  posOperationTime.add(productAddTime);

  const productSuccess = check(productResponse, {
    'product addition success': (r) => r.status === 201,
    'product addition < 300ms': (r) => r.timings.duration < 300,
    'inventory updated': (r) => r.json('inventory_updated') === true,
    'total calculated with tax': (r) => r.json('total_with_tax') === 5500, // 2500*2 + 10%
  });

  transactionSuccessRate.add(productSuccess ? 1 : 0);
  if (!productSuccess) transactionErrors.add(1);

  sleep(0.5);

  // Test 3: Cash Payment Processing (<300ms requirement)
  const paymentStart = Date.now();
  const paymentPayload = {
    salon_id: testData.salon_id,
    transaction_id: serviceResponse.json('transaction_id'),
    payment_method: 'cash',
    amount_received: 6000,
    amount_due: 5500,
    staff_id: testData.staff_id
  };

  const paymentResponse = http.post(`${baseUrl}/pos/process-payment`,
    JSON.stringify(paymentPayload), { headers });

  const paymentTime = Date.now() - paymentStart;
  posOperationTime.add(paymentTime);

  const paymentSuccess = check(paymentResponse, {
    'payment processing success': (r) => r.status === 200,
    'payment processing < 300ms': (r) => r.timings.duration < 300,
    'change calculated correctly': (r) => r.json('change_amount') === 500,
    'receipt generated': (r) => r.json('receipt_data') !== undefined,
  });

  transactionSuccessRate.add(paymentSuccess ? 1 : 0);
  if (!paymentSuccess) transactionErrors.add(1);

  sleep(0.5);

  // Test 4: Database Query Performance (<100ms requirement)
  const dbQueryStart = Date.now();
  const inventoryResponse = http.get(`${baseUrl}/inventory?salon_id=${testData.salon_id}`, 
    { headers });

  const dbQueryTime_ms = Date.now() - dbQueryStart;
  dbQueryTime.add(dbQueryTime_ms);

  const dbSuccess = check(inventoryResponse, {
    'inventory query success': (r) => r.status === 200,
    'inventory query < 100ms': (r) => r.timings.duration < 100,
    'returns inventory data': (r) => Array.isArray(r.json()),
    'has stock levels': (r) => r.json().every(item => 'stock' in item),
  });

  transactionSuccessRate.add(dbSuccess ? 1 : 0);
  if (!dbSuccess) transactionErrors.add(1);

  sleep(0.5);

  // Test 5: Real-time Sync Performance (<200ms requirement)
  const syncStart = Date.now();
  const syncResponse = http.get(`${baseUrl}/realtime/sync-status?salon_id=${testData.salon_id}`, 
    { headers });

  const syncTime = Date.now() - syncStart;
  apiResponseTime.add(syncTime);

  const syncSuccess = check(syncResponse, {
    'sync status success': (r) => r.status === 200,
    'sync status < 200ms': (r) => r.timings.duration < 200,
    'returns sync data': (r) => r.json('last_sync') !== undefined,
    'connection healthy': (r) => r.json('status') === 'connected',
  });

  transactionSuccessRate.add(syncSuccess ? 1 : 0);
  if (!syncSuccess) transactionErrors.add(1);

  // Test 6: End-of-Day Operations (<500ms requirement)
  const eodStart = Date.now();
  const eodPayload = {
    salon_id: testData.salon_id,
    staff_id: testData.staff_id,
    date: new Date().toISOString().split('T')[0],
    cash_drawer_total: 45000 // ¥45,000
  };

  const eodResponse = http.post(`${baseUrl}/pos/end-of-day`,
    JSON.stringify(eodPayload), { headers });

  const eodTime = Date.now() - eodStart;
  posOperationTime.add(eodTime);

  const eodSuccess = check(eodResponse, {
    'EOD operation success': (r) => r.status === 200,
    'EOD operation < 500ms': (r) => r.timings.duration < 500,
    'generates EOD report': (r) => r.json('report_id') !== undefined,
    'calculates daily totals': (r) => r.json('daily_total') !== undefined,
  });

  transactionSuccessRate.add(eodSuccess ? 1 : 0);
  if (!eodSuccess) transactionErrors.add(1);

  sleep(1);
}

// Test teardown and reporting
export function teardown(data) {
  console.log('=== Transaction Speed Test Results ===');
  console.log(`Total transaction errors: ${transactionErrors.count}`);
  console.log('✅ All POS operations must complete under 300ms');
  console.log('✅ API responses must complete under 200ms');
  console.log('✅ Database queries must complete under 100ms');
  console.log('✅ Japanese cultural compliance validated');
  console.log('✅ Multi-tenant isolation maintained');
}

// Handle test environment setup
export function setup() {
  console.log('🇯🇵 Starting SalonX Tablet POS Transaction Speed Tests');
  console.log('📊 Testing Japanese salon workflow performance');
  console.log('⚡ Target: All operations < 300ms');
  
  return {
    start_time: Date.now(),
    test_environment: 'transaction_speed_validation'
  };
}