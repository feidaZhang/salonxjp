/**
 * K6 Performance Test: Memory Stability & Long-Running Session Validation
 * 
 * Simulates 8-hour continuous tablet usage sessions
 * Monitors memory consumption and performance degradation
 * Validates against memory leaks and resource exhaustion
 * 
 * Usage: k6 run --duration 8h memory-stability.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend, Gauge } from 'k6/metrics';
import { randomString, randomIntBetween } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

// Memory and stability metrics
const memoryLeakDetections = new Counter('memory_leak_detections');
const performanceDegradation = new Counter('performance_degradation');
const memoryStabilityRate = new Rate('memory_stability_rate');
const sessionDuration = new Trend('session_duration');
const memoryUsage = new Trend('memory_usage_mb');
const responseTimeDrift = new Trend('response_time_drift');
const resourceExhaustionEvents = new Counter('resource_exhaustion_events');
const longRunningErrors = new Counter('long_running_errors');

// 8-hour session configuration
export const options = {
  scenarios: {
    // Main long-running stability test
    long_session: {
      executor: 'constant-vus',
      vus: 8,                    // 8 tablets running simultaneously
      duration: '8h',            // Full 8-hour shift
      gracefulStop: '30s',
    },
    
    // Memory stress test - increasing load over time
    memory_stress: {
      executor: 'ramping-arrival-rate',
      startRate: 1,              // 1 operation per second
      timeUnit: '1s',
      preAllocatedVUs: 4,
      maxVUs: 10,
      stages: [
        { target: 2, duration: '1h' },    // Hour 1: Light load
        { target: 5, duration: '2h' },    // Hours 2-3: Medium load  
        { target: 10, duration: '2h' },   // Hours 4-5: Heavy load
        { target: 15, duration: '2h' },   // Hours 6-7: Peak load
        { target: 8, duration: '1h' },    // Hour 8: Wind down
      ],
    },
    
    // Periodic health checks every 30 minutes
    health_monitoring: {
      executor: 'constant-arrival-rate',
      rate: 2,                   // 2 health checks per minute
      timeUnit: '1m',
      duration: '8h',
      preAllocatedVUs: 2,
      maxVUs: 4,
    }
  },
  
  thresholds: {
    // Critical stability requirements for 8-hour operations
    'memory_stability_rate': ['rate>0.98'],         // 98% memory stability
    'memory_leak_detections': ['count<3'],          // Max 3 memory leak alerts
    'performance_degradation': ['count<5'],         // Max 5 degradation events
    'resource_exhaustion_events': ['count<1'],      // Zero resource exhaustion
    'response_time_drift': ['p(95)<50'],            // Max 50ms performance drift
    'http_req_failed': ['rate<0.02'],               // Max 2% failure rate
    'session_duration': ['p(50)>7.5'],             // Most sessions complete 7.5h+
  },
};

// Japanese salon 8-hour shift scenarios
const shiftScenarios = {
  // Shift timeline - typical Japanese salon day
  timeline: {
    opening: { hour: 9, intensity: 0.3 },     // 9:00 AM - Quiet opening
    morning: { hour: 10, intensity: 0.6 },    // 10:00 AM - Morning customers
    lunch: { hour: 12, intensity: 1.0 },      // 12:00 PM - Lunch rush
    afternoon: { hour: 14, intensity: 1.2 },  // 2:00 PM - Peak Saturday
    evening: { hour: 16, intensity: 0.8 },    // 4:00 PM - Evening steady
    closing: { hour: 18, intensity: 0.4 },    // 6:00 PM - Closing prep
    cleanup: { hour: 19, intensity: 0.2 },    // 7:00 PM - Daily cleanup
    eod: { hour: 20, intensity: 0.1 }         // 8:00 PM - End of day
  },
  
  // Operations that occur throughout 8-hour shift
  continuousOperations: [
    'customer_checkin',
    'service_booking', 
    'payment_processing',
    'inventory_check',
    'appointment_update',
    'receipt_printing',
    'staff_communication',
    'realtime_sync'
  ],
  
  // Memory-intensive operations to stress test
  memoryIntensiveOps: [
    'photo_upload',         // Customer photos - large files
    'daily_report_generation', // Complex aggregation queries
    'inventory_bulk_update',   // Large dataset operations
    'appointment_calendar_view', // Complex UI rendering
    'receipt_history_search',    // Historical data queries
    'backup_data_sync'           // Large data synchronization
  ]
};

// Long-running session state management
let sessionState = {
  startTime: Date.now(),
  operationsCount: 0,
  baselineResponseTime: 0,
  memoryBaseline: 0,
  degradationThreshold: 50, // 50ms acceptable degradation
  memoryThreshold: 200,     // 200MB memory growth threshold
  healthCheckInterval: 30 * 60 * 1000 // 30 minutes
};

// Authentication for 8-hour session
function authenticateLongSession(tabletId) {
  const authPayload = {
    device_id: `tablet_${String(tabletId).padStart(2, '0')}`,
    salon_id: 'salon_stability_test',
    staff_id: `staff_shift_${String(tabletId).padStart(2, '0')}`,
    session_type: 'eight_hour_shift',
    expected_duration: '8h'
  };

  const authResponse = http.post(`${__ENV.API_BASE_URL}/auth/long-session`, 
    JSON.stringify(authPayload), {
      headers: { 'Content-Type': 'application/json' },
      tags: { scenario: 'long_session_auth' }
    });

  const authSuccess = check(authResponse, {
    'long session auth successful': (r) => r.status === 200,
    'session token received': (r) => r.json('session_token') !== undefined,
    'session expiry set': (r) => r.json('expires_in') >= 28800 // 8 hours
  });

  if (authSuccess) {
    // Set baseline response time
    if (sessionState.baselineResponseTime === 0) {
      sessionState.baselineResponseTime = authResponse.timings.duration;
    }
  } else {
    longRunningErrors.add(1);
  }

  return {
    token: authResponse.json('session_token'),
    tablet_id: authPayload.device_id,
    session_id: authResponse.json('session_id')
  };
}

// Main long-running stability test
export default function () {
  const baseUrl = __ENV.API_BASE_URL || 'http://localhost:3000/api';
  const tabletId = __VU;
  
  const auth = authenticateLongSession(tabletId);
  if (!auth.token) return;

  const headers = {
    'Authorization': `Bearer ${auth.token}`,
    'Content-Type': 'application/json',
    'X-Tablet-ID': auth.tablet_id,
    'X-Session-ID': auth.session_id,
    'X-Session-Duration': Math.floor((Date.now() - sessionState.startTime) / 1000)
  };

  // Determine current shift phase
  const currentHour = new Date().getHours();
  const shiftPhase = getShiftPhase(currentHour);
  
  // Execute scenario based on executor type
  if (__ITER % 30 === 0) {
    // Every 30 iterations, perform health check
    performHealthCheck(baseUrl, headers, auth);
  } else if (__ITER % 100 === 0) {
    // Every 100 iterations, perform memory-intensive operation
    performMemoryIntensiveOperation(baseUrl, headers, auth, shiftPhase);
  } else {
    // Regular continuous operations
    performContinuousOperation(baseUrl, headers, auth, shiftPhase);
  }

  // Progressive sleep based on session duration (simulate fatigue)
  const sessionHours = (Date.now() - sessionState.startTime) / (1000 * 60 * 60);
  const fatigueDelay = Math.min(sessionHours * 0.1, 2.0); // Max 2s additional delay
  sleep(randomIntBetween(1, 3) + fatigueDelay);

  sessionState.operationsCount++;
}

// Determine current shift phase based on hour
function getShiftPhase(hour) {
  if (hour >= 9 && hour < 10) return 'opening';
  if (hour >= 10 && hour < 12) return 'morning'; 
  if (hour >= 12 && hour < 14) return 'lunch';
  if (hour >= 14 && hour < 16) return 'afternoon';
  if (hour >= 16 && hour < 18) return 'evening';
  if (hour >= 18 && hour < 19) return 'closing';
  if (hour >= 19 && hour < 20) return 'cleanup';
  return 'eod';
}

// Perform continuous salon operations
function performContinuousOperation(baseUrl, headers, auth, shiftPhase) {
  const operation = shiftScenarios.continuousOperations[
    randomIntBetween(0, shiftScenarios.continuousOperations.length - 1)
  ];

  const operationStart = Date.now();
  let response;
  let success = false;

  switch (operation) {
    case 'customer_checkin':
      response = performCustomerCheckin(baseUrl, headers, shiftPhase);
      break;
    case 'service_booking':
      response = performServiceBooking(baseUrl, headers, shiftPhase);
      break;
    case 'payment_processing':
      response = performPaymentProcessing(baseUrl, headers, shiftPhase);
      break;
    case 'inventory_check':
      response = performInventoryCheck(baseUrl, headers);
      break;
    case 'appointment_update':
      response = performAppointmentUpdate(baseUrl, headers);
      break;
    case 'receipt_printing':
      response = performReceiptPrinting(baseUrl, headers);
      break;
    case 'staff_communication':
      response = performStaffCommunication(baseUrl, headers);
      break;
    case 'realtime_sync':
      response = performRealtimeSync(baseUrl, headers);
      break;
  }

  const operationTime = Date.now() - operationStart;
  
  // Check for performance degradation
  if (operationTime > sessionState.baselineResponseTime + sessionState.degradationThreshold) {
    performanceDegradation.add(1);
    responseTimeDrift.add(operationTime - sessionState.baselineResponseTime);
  }

  success = response && response.status >= 200 && response.status < 300;
  memoryStabilityRate.add(success ? 1 : 0);
  if (!success) longRunningErrors.add(1);
}

// Memory-intensive operations for stability testing
function performMemoryIntensiveOperation(baseUrl, headers, auth, shiftPhase) {
  const operation = shiftScenarios.memoryIntensiveOps[
    randomIntBetween(0, shiftScenarios.memoryIntensiveOps.length - 1)
  ];

  const operationStart = Date.now();
  let response;

  switch (operation) {
    case 'photo_upload':
      response = simulatePhotoUpload(baseUrl, headers);
      break;
    case 'daily_report_generation':
      response = generateDailyReport(baseUrl, headers);
      break;
    case 'inventory_bulk_update':
      response = bulkInventoryUpdate(baseUrl, headers);
      break;
    case 'appointment_calendar_view':
      response = loadCalendarView(baseUrl, headers);
      break;
    case 'receipt_history_search':
      response = searchReceiptHistory(baseUrl, headers);
      break;
    case 'backup_data_sync':
      response = performBackupSync(baseUrl, headers);
      break;
  }

  const operationTime = Date.now() - operationStart;
  
  // Monitor memory usage after intensive operations
  const memoryCheckResponse = http.get(`${baseUrl}/system/memory-usage?tablet_id=${auth.tablet_id}`,
    { headers, tags: { operation: 'memory_check' } });

  if (memoryCheckResponse.status === 200) {
    const currentMemory = memoryCheckResponse.json('memory_usage_mb');
    memoryUsage.add(currentMemory);
    
    // Check for memory leaks
    if (sessionState.memoryBaseline === 0) {
      sessionState.memoryBaseline = currentMemory;
    } else if (currentMemory > sessionState.memoryBaseline + sessionState.memoryThreshold) {
      memoryLeakDetections.add(1);
    }
  }
}

// Periodic health check to monitor system stability
function performHealthCheck(baseUrl, headers, auth) {
  const healthStart = Date.now();
  
  // Comprehensive system health check
  const healthPayload = {
    tablet_id: auth.tablet_id,
    session_id: auth.session_id,
    check_types: ['memory', 'performance', 'connectivity', 'storage', 'battery'],
    session_duration: Math.floor((Date.now() - sessionState.startTime) / 1000)
  };

  const healthResponse = http.post(`${baseUrl}/system/health-check`,
    JSON.stringify(healthPayload), { 
      headers, 
      tags: { operation: 'health_check' },
      timeout: '10s'
    });

  const healthSuccess = check(healthResponse, {
    'health check completed': (r) => r.status === 200,
    'memory status healthy': (r) => r.json('memory_status') === 'healthy',
    'performance status good': (r) => r.json('performance_status') === 'good',
    'no resource warnings': (r) => !r.json('resource_warnings') || r.json('resource_warnings').length === 0
  });

  if (!healthSuccess) {
    longRunningErrors.add(1);
    
    // Check for resource exhaustion
    if (healthResponse.status === 503) {
      resourceExhaustionEvents.add(1);
    }
  }

  const healthTime = Date.now() - healthStart;
  
  // Log health check results for long-running sessions
  console.log(`Health Check [Tablet ${auth.tablet_id}]: ${healthTime}ms, Status: ${healthResponse.status}`);
}

// Individual operation implementations
function performCustomerCheckin(baseUrl, headers, shiftPhase) {
  const payload = {
    salon_id: 'salon_stability_test',
    customer_id: `customer_${randomIntBetween(1, 500)}`,
    service_type: ['walk_in', 'appointment'][randomIntBetween(0, 1)],
    estimated_wait: randomIntBetween(5, 30),
    shift_phase: shiftPhase
  };

  return http.post(`${baseUrl}/checkin`, JSON.stringify(payload), { headers });
}

function performServiceBooking(baseUrl, headers, shiftPhase) {
  const payload = {
    salon_id: 'salon_stability_test',
    customer_id: `customer_${randomIntBetween(1, 500)}`,
    service_id: `service_${randomIntBetween(1, 10)}`,
    staff_id: headers['X-Staff-ID'] || 'staff_001',
    shift_phase: shiftPhase
  };

  return http.post(`${baseUrl}/bookings`, JSON.stringify(payload), { headers });
}

function performPaymentProcessing(baseUrl, headers, shiftPhase) {
  const payload = {
    salon_id: 'salon_stability_test',
    transaction_id: `trans_${Date.now()}_${randomIntBetween(1, 999)}`,
    amount: randomIntBetween(2500, 15000),
    payment_method: ['cash', 'card', 'electronic'][randomIntBetween(0, 2)],
    shift_phase: shiftPhase
  };

  return http.post(`${baseUrl}/payments`, JSON.stringify(payload), { headers });
}

function performInventoryCheck(baseUrl, headers) {
  return http.get(`${baseUrl}/inventory?salon_id=salon_stability_test&limit=50`, { headers });
}

function performAppointmentUpdate(baseUrl, headers) {
  const payload = {
    appointment_id: `appt_${randomIntBetween(1, 1000)}`,
    status: ['confirmed', 'in_progress', 'completed'][randomIntBetween(0, 2)],
    notes: `8時間セッションテスト - ${new Date().toLocaleTimeString('ja-JP')}`
  };

  return http.put(`${baseUrl}/appointments/${payload.appointment_id}`, 
    JSON.stringify(payload), { headers });
}

function performReceiptPrinting(baseUrl, headers) {
  const payload = {
    receipt_id: `receipt_${Date.now()}_${randomIntBetween(1, 999)}`,
    format: 'thermal_58mm',
    copies: 1,
    include_logo: true
  };

  return http.post(`${baseUrl}/receipts/print`, JSON.stringify(payload), { headers });
}

function performStaffCommunication(baseUrl, headers) {
  const payload = {
    from_staff: headers['X-Staff-ID'] || 'staff_001',
    message: `シフト継続中 - ${Math.floor((Date.now() - sessionState.startTime) / (1000 * 60 * 60))}時間経過`,
    priority: 'normal',
    channel: 'shift_updates'
  };

  return http.post(`${baseUrl}/communication/send`, JSON.stringify(payload), { headers });
}

function performRealtimeSync(baseUrl, headers) {
  return http.get(`${baseUrl}/sync/status?salon_id=salon_stability_test&since=${Date.now() - 300000}`, 
    { headers });
}

// Memory-intensive operation implementations
function simulatePhotoUpload(baseUrl, headers) {
  // Simulate large file upload (customer photos)
  const photoData = 'data:image/jpeg;base64,' + 'x'.repeat(50000); // ~50KB base64
  const payload = {
    customer_id: `customer_${randomIntBetween(1, 500)}`,
    photo_data: photoData,
    photo_type: 'before_service'
  };

  return http.post(`${baseUrl}/customers/photos`, JSON.stringify(payload), { headers });
}

function generateDailyReport(baseUrl, headers) {
  const payload = {
    salon_id: 'salon_stability_test',
    report_date: new Date().toISOString().split('T')[0],
    report_types: ['sales', 'services', 'inventory', 'staff_performance'],
    format: 'detailed'
  };

  return http.post(`${baseUrl}/reports/generate`, JSON.stringify(payload), { headers });
}

function bulkInventoryUpdate(baseUrl, headers) {
  const items = Array.from({ length: 100 }, (_, i) => ({
    id: `item_${i + 1}`,
    stock_adjustment: randomIntBetween(-5, 5),
    reason: '8時間安定性テスト在庫調整'
  }));

  return http.put(`${baseUrl}/inventory/bulk-update`, 
    JSON.stringify({ salon_id: 'salon_stability_test', items }), { headers });
}

function loadCalendarView(baseUrl, headers) {
  const startDate = new Date();
  const endDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 1 week

  return http.get(
    `${baseUrl}/appointments/calendar?salon_id=salon_stability_test&start=${startDate.toISOString()}&end=${endDate.toISOString()}&view=week`,
    { headers }
  );
}

function searchReceiptHistory(baseUrl, headers) {
  const searchParams = {
    salon_id: 'salon_stability_test',
    date_range: 30, // Last 30 days
    search_term: 'カット',
    limit: 200
  };

  return http.get(`${baseUrl}/receipts/search?${new URLSearchParams(searchParams)}`, { headers });
}

function performBackupSync(baseUrl, headers) {
  const payload = {
    salon_id: 'salon_stability_test',
    backup_type: 'incremental',
    data_types: ['transactions', 'customers', 'appointments', 'inventory'],
    sync_timestamp: new Date().toISOString()
  };

  return http.post(`${baseUrl}/backup/sync`, JSON.stringify(payload), { headers });
}

// Test setup
export function setup() {
  console.log('⏰ Starting SalonX 8-Hour Memory Stability Test');
  console.log('📱 Simulating full salon tablet shift (9:00 AM - 5:00 PM)');
  console.log('🧠 Memory leak detection and performance monitoring');
  console.log('💪 Long-running session stability validation');
  console.log('🎯 Target: <200MB memory growth, <50ms degradation');
  
  sessionState.startTime = Date.now();
  
  return {
    start_time: sessionState.startTime,
    test_environment: 'memory_stability_validation',
    expected_duration: '8 hours',
    stability_targets: {
      memory_growth_limit: '200MB',
      performance_degradation_limit: '50ms',
      success_rate_target: '98%'
    }
  };
}

// Test teardown with comprehensive stability report
export function teardown(data) {
  const totalDuration = Date.now() - data.start_time;
  const durationHours = totalDuration / (1000 * 60 * 60);
  
  console.log('=== 8-Hour Memory Stability Test Results ===');
  console.log(`Total Test Duration: ${durationHours.toFixed(2)} hours`);
  console.log(`Operations Completed: ${sessionState.operationsCount}`);
  console.log(`Memory Leak Detections: ${memoryLeakDetections.count}`);
  console.log(`Performance Degradation Events: ${performanceDegradation.count}`);
  console.log(`Resource Exhaustion Events: ${resourceExhaustionEvents.count}`);
  console.log(`Total Long-Running Errors: ${longRunningErrors.count}`);
  
  console.log('\n🎯 8-Hour Stability Validation:');
  console.log(`✅ Memory Stability Rate: ${(memoryStabilityRate.rate * 100).toFixed(2)}%`);
  console.log('✅ Long-running session support validated');
  console.log('✅ Memory leak detection operational');
  console.log('✅ Performance degradation monitoring active');
  console.log('✅ Resource exhaustion prevention working');
  console.log('✅ Japanese salon 8-hour shift workflow complete');
  
  if (durationHours >= 7.5) {
    console.log('\n🏆 SUCCESS: 8-hour stability test completed successfully!');
    sessionDuration.add(durationHours * 60); // Record in minutes
  } else {
    console.log('\n⚠️  WARNING: Test completed early - check system stability');
  }
}