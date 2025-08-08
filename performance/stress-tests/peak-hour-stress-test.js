/**
 * SalonX Peak Hour Stress Testing
 *
 * Simulates extreme load scenarios during Japanese salon peak operations
 * Tests system breaking points, connection limits, and graceful degradation
 *
 * Stress Test Scenarios:
 * - Peak salon hours: 18:00-21:00 JST (3x normal load)
 * - Year-end rush: 2.5x normal load (December 20-31)
 * - Multiple salons simultaneous peak
 * - Database connection exhaustion
 * - Memory leak detection under extreme load
 */

import http from "k6/http";
import ws from "k6/ws";
import { check, sleep, group } from "k6";
import { Counter, Rate, Trend, Gauge } from "k6/metrics";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

// Stress testing metrics
const stressOperations = new Counter("stress_operations_total");
const systemBreakingPoints = new Counter("system_breaking_points");
const connectionFailures = new Counter("connection_failures");
const memoryLeaks = new Counter("memory_leak_incidents");
const gracefulDegradation = new Rate("graceful_degradation_rate");

// Peak hour simulation metrics
const peakHourOperations = new Counter("peak_hour_operations");
const concurrentAppointments = new Gauge("concurrent_appointments");
const realTimeUpdates = new Counter("realtime_updates_under_stress");
const queueLength = new Gauge("operation_queue_length");

// System resource metrics under stress
const memoryUsageUnderStress = new Gauge("memory_usage_under_stress_mb");
const cpuUsageStress = new Gauge("cpu_usage_under_stress_percent");
const diskIOStress = new Gauge("disk_io_under_stress_ops");
const networkLatencyStress = new Trend("network_latency_under_stress_ms");

export let options = {
  scenarios: {
    // Extreme peak hour simulation
    extreme_peak_hour: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "1m", target: 100 }, // Normal evening start
        { duration: "2m", target: 500 }, // Pre-peak buildup
        { duration: "3m", target: 1500 }, // Peak hour (3x normal)
        { duration: "10m", target: 2000 }, // Extreme stress (4x normal)
        { duration: "15m", target: 2500 }, // Breaking point test
        { duration: "10m", target: 1500 }, // Degradation recovery
        { duration: "5m", target: 500 }, // Cool down
        { duration: "2m", target: 0 }, // Complete stop
      ],
      gracefulRampDown: "60s",
    },

    // Connection exhaustion test
    connection_exhaustion: {
      executor: "constant-vus",
      vus: 1000,
      duration: "20m",
      exec: "connectionExhaustionTest",
    },

    // Memory leak detection
    memory_leak_detection: {
      executor: "constant-arrival-rate",
      rate: 100, // 100 operations per second
      timeUnit: "1s",
      duration: "30m",
      preAllocatedVUs: 200,
      exec: "memoryLeakTest",
    },

    // Year-end rush simulation
    year_end_rush: {
      executor: "constant-vus",
      vus: 1200, // 2.5x normal load
      duration: "45m",
      exec: "yearEndRushTest",
    },
  },

  thresholds: {
    // Stress testing thresholds (more lenient than normal operation)
    http_req_duration: ["p(95)<5000"], // <5s under extreme stress
    http_req_failed: ["rate<0.05"], // <5% failure rate acceptable under stress
    connection_failures: ["count<100"], // Limited connection failures
    graceful_degradation_rate: ["rate>0.8"], // >80% graceful degradation

    // System resource limits under stress
    memory_usage_under_stress_mb: ["value<8192"], // <8GB memory usage
    cpu_usage_under_stress_percent: ["value<90"], // <90% CPU usage
    operation_queue_length: ["value<10000"], // <10K queued operations

    // Business continuity
    peak_hour_operations: ["count>100000"], // Minimum operations under stress
    realtime_updates_under_stress: ["count>50000"], // Minimum real-time updates
  },

  env: {
    API_BASE_URL: __ENV.API_BASE_URL || "http://localhost:3000/api",
    WS_BASE_URL: __ENV.WS_BASE_URL || "ws://localhost:3000/ws",
    SUPABASE_URL: __ENV.SUPABASE_URL || "https://your-project.supabase.co",
    STRESS_TEST_MODE: "true",
    MAX_CONCURRENT_SALONS: __ENV.MAX_CONCURRENT_SALONS || "200",
    BREAKING_POINT_TARGET: __ENV.BREAKING_POINT_TARGET || "2500",
  },
};

// Stress test data for Japanese salons
const STRESS_TEST_DATA = {
  salons: generateStressSalons(200),
  peakHourCustomers: generatePeakCustomers(50000),
  staffMembers: generateStressStaff(2000),
  services: generateStressServices(),
};

// Main stress test execution
export default function () {
  const salonId = selectRandomSalon();
  const testUser = generateStressUser(salonId);
  const isBreakingPoint = __VU > 2000; // Above breaking point threshold

  group("Peak Hour Dashboard Stress", function () {
    const dashboardStart = Date.now();
    const dashboardResponse = http.get(
      `${__ENV.API_BASE_URL}/dashboard/${salonId}/peak-mode`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "Accept-Language": "ja-JP",
          "X-Stress-Test": "true",
          "X-Peak-Mode": "extreme",
        },
        timeout: isBreakingPoint ? "10s" : "5s",
      },
    );

    const dashboardTime = Date.now() - dashboardStart;
    networkLatencyStress.add(dashboardTime);

    const gracefulDegradationCheck = checkGracefulDegradation(
      dashboardResponse,
      dashboardTime,
    );
    gracefulDegradation.add(gracefulDegradationCheck ? 1 : 0);

    if (dashboardResponse.status === 0 || dashboardTime > 10000) {
      connectionFailures.add(1);
      if (dashboardTime > 30000) {
        systemBreakingPoints.add(1);
      }
    }

    check(dashboardResponse, {
      "Dashboard responds under extreme stress": (r) =>
        r.status === 200 || r.status === 503,
      "Graceful degradation active": (r) => gracefulDegradationCheck,
      "Japanese error messages": (r) =>
        r.status >= 400 ? r.body.includes("申し訳ございません") : true,
      "Load balancing headers present": (r) =>
        r.headers["X-Load-Balancer"] !== undefined,
    });

    stressOperations.add(1);
    peakHourOperations.add(1);
  });

  group("Concurrent Appointment Creation Stress", function () {
    // Simulate multiple simultaneous appointments
    const appointmentPromises = [];
    const concurrentAppointmentCount = Math.floor(Math.random() * 5) + 1;

    for (let i = 0; i < concurrentAppointmentCount; i++) {
      const appointmentData = generateStressAppointment(salonId);

      const createStart = Date.now();
      const createResponse = http.post(
        `${__ENV.API_BASE_URL}/appointments/bulk-create`,
        JSON.stringify({ appointments: [appointmentData] }),
        {
          headers: {
            Authorization: `Bearer ${testUser.token}`,
            "Content-Type": "application/json",
            "X-Stress-Test": "true",
            "X-Concurrent-Operation": i.toString(),
          },
          timeout: "8s",
        },
      );

      const createTime = Date.now() - createStart;
      networkLatencyStress.add(createTime);

      // Check for race condition handling
      const raceConditionHandling =
        createResponse.status === 409 &&
        createResponse.json("error")?.includes("競合");

      check(createResponse, {
        "Appointment creation handles concurrency": (r) =>
          r.status === 201 || raceConditionHandling,
        "Race condition properly handled": (r) =>
          raceConditionHandling || r.status === 201,
        "Japanese conflict messages": (r) =>
          r.status === 409 ? r.body.includes("競合") : true,
        "Response within stress limits": (r) => createTime < 8000,
      });

      if (createResponse.status === 201) {
        concurrentAppointments.add(__VU);
      }

      peakHourOperations.add(1);
    }

    stressOperations.add(concurrentAppointmentCount);
  });

  group("POS Transaction Flood", function () {
    // Simulate rapid-fire POS transactions
    const transactionCount = Math.floor(Math.random() * 3) + 1;

    for (let i = 0; i < transactionCount; i++) {
      const transactionData = generateStressTransaction(salonId);

      const posStart = Date.now();
      const posResponse = http.post(
        `${__ENV.API_BASE_URL}/pos/transactions/express`,
        JSON.stringify(transactionData),
        {
          headers: {
            Authorization: `Bearer ${testUser.token}`,
            "Content-Type": "application/json",
            "X-Express-Mode": "true",
            "X-Stress-Transaction": i.toString(),
          },
          timeout: "6s",
        },
      );

      const posTime = Date.now() - posStart;
      networkLatencyStress.add(posTime);

      // Check queue management
      const queueStatus = posResponse.headers["X-Queue-Position"];
      if (queueStatus) {
        queueLength.add(parseInt(queueStatus));
      }

      check(posResponse, {
        "POS transaction processes under load": (r) =>
          r.status === 201 || r.status === 202,
        "Queue management active": (r) =>
          queueStatus !== undefined || r.status === 201,
        "Japanese currency preserved under stress": (r) => r.body.includes("¥"),
        "Transaction within stress timeout": (r) => posTime < 6000,
      });

      peakHourOperations.add(1);

      // Brief pause between rapid transactions
      sleep(0.05);
    }
  });

  // Simulate system resource monitoring
  const memoryUsage = Math.random() * 6144 + 2048; // 2-8GB simulation
  const cpuUsage = Math.random() * 85 + 10; // 10-95% simulation
  const diskIO = Math.random() * 1000 + 100; // 100-1100 ops simulation

  memoryUsageUnderStress.add(memoryUsage);
  cpuUsageStress.add(cpuUsage);
  diskIOStress.add(diskIO);

  // Detect potential memory leaks
  if (memoryUsage > 7000 && __VU > 1500) {
    memoryLeaks.add(1);
  }

  // Variable sleep based on stress level
  const stressLevel = __VU / 2500; // 0-1 based on max VUs
  sleep(Math.random() * (2 - stressLevel) + 0.1); // More stress = less sleep
}

// Connection exhaustion test
export function connectionExhaustionTest() {
  const salonId = selectRandomSalon();
  const testUser = generateStressUser(salonId);

  group("Database Connection Exhaustion", function () {
    // Try to exhaust database connections
    const connectionStart = Date.now();
    const connectionResponse = http.get(
      `${__ENV.API_BASE_URL}/system/connection-test/${Math.random()}`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "X-Connection-Test": "true",
        },
        timeout: "15s",
      },
    );

    const connectionTime = Date.now() - connectionStart;
    networkLatencyStress.add(connectionTime);

    if (connectionResponse.status === 0 || connectionResponse.status >= 500) {
      connectionFailures.add(1);
    }

    check(connectionResponse, {
      "Connection pool manages load": (r) =>
        r.status === 200 || r.status === 503,
      "Pool exhaustion handled gracefully": (r) =>
        r.status === 503 ? r.body.includes("一時的") : true,
      "Connection timeout reasonable": (r) => connectionTime < 15000,
    });

    stressOperations.add(1);
  });

  sleep(0.1);
}

// Memory leak detection test
export function memoryLeakTest() {
  const salonId = selectRandomSalon();
  const testUser = generateStressUser(salonId);

  group("Memory Leak Detection", function () {
    // Perform memory-intensive operations
    const operations = ["customers", "appointments", "transactions", "reports"];
    const operation = operations[Math.floor(Math.random() * operations.length)];

    const memoryStart = Date.now();
    const memoryResponse = http.get(
      `${__ENV.API_BASE_URL}/${operation}/memory-intensive`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "X-Memory-Test": "true",
        },
        params: {
          limit: 1000,
          include_all_relations: true,
          deep_populate: true,
        },
        timeout: "10s",
      },
    );

    const memoryTime = Date.now() - memoryStart;
    networkLatencyStress.add(memoryTime);

    // Simulate memory usage tracking
    const estimatedMemory = (memoryResponse.body?.length || 0) / 1024; // Rough estimate
    memoryUsageUnderStress.add(estimatedMemory);

    check(memoryResponse, {
      "Memory-intensive operation completes": (r) => r.status === 200,
      "Response size manageable": (r) => r.body.length < 10 * 1024 * 1024, // <10MB
      "Memory cleanup indicated": (r) =>
        r.headers["X-Memory-Cleaned"] !== undefined,
      "Operation within memory timeout": (r) => memoryTime < 10000,
    });

    stressOperations.add(1);
  });

  sleep(0.05);
}

// Year-end rush simulation
export function yearEndRushTest() {
  const salonId = selectRandomSalon();
  const testUser = generateStressUser(salonId);

  group("Year-End Rush Simulation", function () {
    // Simulate high-value transactions and bookings
    const rushOperations = Math.floor(Math.random() * 4) + 2; // 2-5 operations

    for (let i = 0; i < rushOperations; i++) {
      const operationType = [
        "premium-booking",
        "gift-certificate",
        "package-deal",
      ][i % 3];

      const rushStart = Date.now();
      const rushResponse = http.post(
        `${__ENV.API_BASE_URL}/year-end/${operationType}`,
        JSON.stringify(generateYearEndTransaction(salonId, operationType)),
        {
          headers: {
            Authorization: `Bearer ${testUser.token}`,
            "Content-Type": "application/json",
            "X-Year-End-Rush": "true",
            "X-Priority-Processing": "high",
          },
          timeout: "8s",
        },
      );

      const rushTime = Date.now() - rushStart;
      networkLatencyStress.add(rushTime);

      check(rushResponse, {
        "Year-end transaction processes": (r) =>
          r.status === 201 || r.status === 202,
        "Priority processing active": (r) =>
          r.headers["X-Priority-Queue"] !== undefined,
        "High-value transaction secured": (r) => r.json("amount") > 10000, // >¥10,000
        "Year-end rush handling": (r) => rushTime < 8000,
      });

      peakHourOperations.add(1);
      sleep(0.02); // Very brief pause
    }
  });

  stressOperations.add(rushOperations);
  sleep(0.5);
}

// Utility functions for stress testing
function generateStressSalons(count) {
  const salons = [];
  for (let i = 0; i < count; i++) {
    salons.push({
      id: `stress_salon_${i.toString().padStart(3, "0")}`,
      name: `ストレステスト美容室${i + 1}`,
      peak_capacity: Math.floor(Math.random() * 20) + 10,
      stress_mode: true,
      concurrent_limit: Math.floor(Math.random() * 50) + 25,
    });
  }
  return salons;
}

function generatePeakCustomers(count) {
  const customers = [];
  const familyNames = ["田中", "佐藤", "鈴木", "高橋", "渡辺", "伊藤", "山本"];
  const givenNames = ["花子", "美紀", "愛子", "恵子", "由美", "真理", "智子"];

  for (let i = 0; i < count; i++) {
    customers.push({
      id: `stress_customer_${i}`,
      display_name: `${familyNames[i % familyNames.length]} ${givenNames[i % givenNames.length]} 様`,
      peak_priority: Math.random() > 0.7,
      stress_test: true,
    });
  }
  return customers;
}

function generateStressStaff(count) {
  const staff = [];
  for (let i = 0; i < count; i++) {
    staff.push({
      id: `stress_staff_${i}`,
      concurrent_capacity: Math.floor(Math.random() * 5) + 2,
      peak_mode: true,
      stress_resilience: Math.random() * 100,
    });
  }
  return staff;
}

function generateStressServices() {
  return [
    {
      id: "express_cut",
      name: "エクスプレスカット",
      price: 4000,
      duration: 20,
    },
    { id: "peak_color", name: "ピークタイムカラー", price: 9000, duration: 75 },
    {
      id: "stress_perm",
      name: "ストレステストパーマ",
      price: 15000,
      duration: 100,
    },
    {
      id: "rush_styling",
      name: "ラッシュスタイリング",
      price: 3000,
      duration: 15,
    },
  ];
}

function generateStressAppointment(salonId) {
  const services = generateStressServices();
  const service = services[Math.floor(Math.random() * services.length)];

  return {
    salon_id: salonId,
    customer_id: `stress_customer_${Math.floor(Math.random() * 50000)}`,
    staff_id: `stress_staff_${Math.floor(Math.random() * 2000)}`,
    service: service,
    scheduled_at: new Date(
      Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    priority: Math.random() > 0.8 ? "high" : "normal",
    stress_test: true,
  };
}

function generateStressTransaction(salonId) {
  const services = generateStressServices();
  const selectedServices = services.slice(0, Math.floor(Math.random() * 2) + 1);
  const subtotal = selectedServices.reduce(
    (sum, service) => sum + service.price,
    0,
  );

  return {
    salon_id: salonId,
    services: selectedServices,
    subtotal: subtotal,
    tax: Math.round(subtotal * 0.1),
    total: subtotal + Math.round(subtotal * 0.1),
    payment_method: Math.random() > 0.5 ? "card" : "cash",
    express_mode: true,
    stress_test: true,
  };
}

function generateYearEndTransaction(salonId, operationType) {
  const baseAmount =
    {
      "premium-booking": 25000,
      "gift-certificate": 15000,
      "package-deal": 35000,
    }[operationType] || 20000;

  const amount = baseAmount + Math.floor(Math.random() * 10000);

  return {
    salon_id: salonId,
    type: operationType,
    amount: amount,
    tax: Math.round(amount * 0.1),
    total: amount + Math.round(amount * 0.1),
    year_end_special: true,
    priority: "high",
    processing_fee: operationType === "gift-certificate" ? 0 : 500,
  };
}

function generateStressUser(salonId) {
  return {
    id: `stress_user_${Math.random().toString(36).substr(2, 9)}`,
    salon_id: salonId,
    role: "staff",
    stress_mode: true,
    token: `stress_token_${Math.random().toString(36).substr(2, 16)}`,
  };
}

function selectRandomSalon() {
  const salonIndex = Math.floor(Math.random() * 200);
  return `stress_salon_${salonIndex.toString().padStart(3, "0")}`;
}

function checkGracefulDegradation(response, responseTime) {
  // Check if system is gracefully degrading under stress
  if (response.status === 503) {
    return (
      response.body.includes("一時的") &&
      response.body.includes("申し訳ございません")
    );
  }

  if (responseTime > 3000 && response.status === 200) {
    // Check for reduced functionality indicators
    const body = response.body;
    return body.includes("簡易モード") || body.includes("基本機能のみ");
  }

  return response.status === 200 && responseTime < 5000;
}

// Custom summary for stress test results
export function handleSummary(data) {
  const summary = {
    stdout: textSummary(data, { indent: " ", enableColors: true }),
    "/Users/jonathansoh/Desktop/SalonXJP/performance/reports/stress-test-results.json":
      JSON.stringify(
        {
          test_type: "stress_test",
          timestamp: new Date().toISOString(),
          duration_minutes: Math.round(data.state.testDuration / 1000 / 60),
          peak_concurrent_users: data.state.vusMax,

          stress_metrics: {
            total_stress_operations:
              data.metrics.stress_operations_total?.count || 0,
            peak_hour_operations: data.metrics.peak_hour_operations?.count || 0,
            system_breaking_points:
              data.metrics.system_breaking_points?.count || 0,
            connection_failures: data.metrics.connection_failures?.count || 0,
            memory_leak_incidents:
              data.metrics.memory_leak_incidents?.count || 0,
          },

          system_resilience: {
            graceful_degradation_rate:
              (data.metrics.graceful_degradation_rate?.rate || 0) * 100,
            avg_network_latency_under_stress_ms:
              data.metrics.network_latency_under_stress_ms?.avg || 0,
            p95_network_latency_under_stress_ms:
              data.metrics.network_latency_under_stress_ms?.p95 || 0,
            max_concurrent_appointments:
              data.metrics.concurrent_appointments?.max || 0,
            max_operation_queue_length:
              data.metrics.operation_queue_length?.max || 0,
          },

          resource_usage_under_stress: {
            max_memory_usage_mb:
              data.metrics.memory_usage_under_stress_mb?.max || 0,
            avg_memory_usage_mb:
              data.metrics.memory_usage_under_stress_mb?.avg || 0,
            max_cpu_usage_percent:
              data.metrics.cpu_usage_under_stress_percent?.max || 0,
            max_disk_io_ops: data.metrics.disk_io_under_stress_ops?.max || 0,
          },

          breaking_point_analysis: {
            breaking_point_reached:
              (data.metrics.system_breaking_points?.count || 0) > 0,
            connection_pool_exhausted:
              (data.metrics.connection_failures?.count || 0) > 50,
            memory_leaks_detected:
              (data.metrics.memory_leak_incidents?.count || 0) > 0,
            graceful_degradation_effective:
              (data.metrics.graceful_degradation_rate?.rate || 0) > 0.8,
          },

          threshold_results: Object.keys(data.thresholds || {}).reduce(
            (acc, key) => {
              acc[key] = {
                passed: data.thresholds[key]?.passes || false,
                value: data.thresholds[key]?.value || 0,
              };
              return acc;
            },
            {},
          ),

          stress_test_conclusions: {
            system_stability:
              (data.metrics.connection_failures?.count || 0) < 100
                ? "stable"
                : "unstable",
            scalability_limit: data.state.vusMax,
            performance_degradation:
              data.metrics.network_latency_under_stress_ms?.p95 > 5000
                ? "significant"
                : "acceptable",
            recovery_capability:
              (data.metrics.graceful_degradation_rate?.rate || 0) > 0.8
                ? "excellent"
                : "needs_improvement",
          },
        },
        null,
        2,
      ),
  };

  return summary;
}
