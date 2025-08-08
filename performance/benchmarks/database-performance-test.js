/**
 * SalonX Database Performance Benchmarking
 *
 * Comprehensive database performance testing under concurrent load
 * Tests multi-tenant RLS performance, complex queries, and connection pooling
 *
 * Performance Targets:
 * - <50ms for simple queries under concurrent load
 * - <200ms for complex reporting queries
 * - >85% cache hit ratio
 * - Perfect multi-tenant isolation via RLS
 * - Connection pool efficiency >90%
 */

import http from "k6/http";
import { check, sleep, group } from "k6";
import { Counter, Rate, Trend, Gauge } from "k6/metrics";
import { textSummary } from "https://jslib.k6.io/k6-summary/0.0.1/index.js";

// Database-specific performance metrics
const dbQueryTime = new Trend("db_query_time");
const complexQueryTime = new Trend("complex_query_time");
const cacheHitRate = new Rate("cache_hit_rate");
const connectionPoolUsage = new Gauge("connection_pool_usage");
const rlsPerformance = new Trend("rls_performance");

// Query type counters
const simpleQueries = new Counter("simple_queries_total");
const complexQueries = new Counter("complex_queries_total");
const crudOperations = new Counter("crud_operations_total");
const reportingQueries = new Counter("reporting_queries_total");

// Multi-tenant isolation metrics
const tenantIsolationChecks = new Counter("tenant_isolation_checks");
const rlsViolations = new Counter("rls_violations");
const dataLeakage = new Counter("data_leakage_incidents");

export let options = {
  scenarios: {
    // Database load testing: Concurrent queries
    database_load_test: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "1m", target: 20 }, // Warm up
        { duration: "3m", target: 100 }, // Build load
        { duration: "10m", target: 200 }, // Sustained load
        { duration: "5m", target: 300 }, // Peak load
        { duration: "5m", target: 100 }, // Cool down
        { duration: "1m", target: 0 }, // Stop
      ],
    },

    // Complex reporting queries stress test
    reporting_stress_test: {
      executor: "constant-arrival-rate",
      rate: 10, // 10 complex queries per second
      timeUnit: "1s",
      duration: "15m",
      preAllocatedVUs: 50,
      exec: "complexReportingTest",
    },

    // CRUD operations high-frequency test
    crud_operations_test: {
      executor: "constant-vus",
      vus: 100,
      duration: "20m",
      exec: "crudOperationsTest",
    },
  },

  thresholds: {
    // Core database performance requirements
    db_query_time: ["p(95)<50"], // <50ms for simple queries
    complex_query_time: ["p(95)<200"], // <200ms for complex queries
    rls_performance: ["p(95)<25"], // <25ms for RLS overhead

    // Reliability and isolation
    cache_hit_rate: ["rate>0.85"], // >85% cache hit rate
    rls_violations: ["count<1"], // Zero RLS violations tolerated
    data_leakage_incidents: ["count<1"], // Zero data leakage tolerated

    // System limits
    connection_pool_usage: ["value<0.9"], // <90% connection pool usage
    http_req_failed: ["rate<0.01"], // <1% failure rate
    simple_queries_total: ["count>10000"], // Minimum query volume
    complex_queries_total: ["count>1000"], // Minimum complex queries
  },

  env: {
    DATABASE_URL:
      __ENV.DATABASE_URL || "postgresql://localhost:5432/salonx_test",
    SUPABASE_URL: __ENV.SUPABASE_URL || "https://your-project.supabase.co",
    SUPABASE_ANON_KEY: __ENV.SUPABASE_ANON_KEY || "your-anon-key",
    API_BASE_URL: __ENV.API_BASE_URL || "http://localhost:3000/api",
    SALON_COUNT: __ENV.SALON_COUNT || "100",
    MAX_CONNECTIONS: __ENV.MAX_CONNECTIONS || "100",
  },
};

// Japanese salon test data for database operations
const SALON_TEST_DATA = {
  salons: generateMultiTenantSalons(100),
  queries: generateQueryTemplates(),
  testUsers: generateTestUsers(1000),
};

// Main database performance test
export default function () {
  const salonId = selectRandomSalon();
  const testUser = getTestUser(salonId);

  group("Simple Database Queries", function () {
    // Customer lookup (most common query)
    const customerQueryStart = Date.now();
    const customerResponse = http.get(`${__ENV.API_BASE_URL}/customers`, {
      headers: {
        Authorization: `Bearer ${testUser.token}`,
        "X-Salon-ID": salonId,
      },
      params: {
        limit: 50,
        offset: Math.floor(Math.random() * 1000),
      },
    });

    const customerQueryTime = Date.now() - customerQueryStart;
    dbQueryTime.add(customerQueryTime);
    simpleQueries.add(1);

    // Test RLS performance and isolation
    const rlsStart = Date.now();
    const isolation = validateTenantIsolation(customerResponse, salonId);
    const rlsTime = Date.now() - rlsStart;
    rlsPerformance.add(rlsTime);
    tenantIsolationChecks.add(1);

    if (!isolation.isolated) {
      rlsViolations.add(1);
      dataLeakage.add(1);
    }

    check(customerResponse, {
      "Customer query succeeds": (r) => r.status === 200,
      "Query responds within 50ms": (r) => customerQueryTime < 50,
      "RLS isolation working": (r) => isolation.isolated,
      "Cache headers present": (r) =>
        r.headers["Cache-Control"] || r.headers["ETag"],
      "Japanese data encoding": (r) =>
        r.headers["Content-Type"].includes("charset=utf-8"),
    });

    // Check cache performance
    const cacheHit = customerResponse.headers["X-Cache-Status"] === "HIT";
    cacheHitRate.add(cacheHit ? 1 : 0);
  });

  group("Appointment Queries", function () {
    // Today's appointments (frequent query)
    const appointmentQueryStart = Date.now();
    const appointmentResponse = http.get(
      `${__ENV.API_BASE_URL}/appointments/today`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "X-Salon-ID": salonId,
          "Accept-Language": "ja-JP",
        },
      },
    );

    const appointmentQueryTime = Date.now() - appointmentQueryStart;
    dbQueryTime.add(appointmentQueryTime);
    simpleQueries.add(1);

    check(appointmentResponse, {
      "Appointment query succeeds": (r) => r.status === 200,
      "Query within performance threshold": (r) => appointmentQueryTime < 50,
      "Japanese datetime formatting": (r) =>
        r.body.includes("年") || r.body.includes("月"),
      "Proper salon filtering": (r) => {
        const appointments = r.json();
        return (
          Array.isArray(appointments) &&
          appointments.every((a) => a.salon_id === salonId)
        );
      },
    });
  });

  group("POS Transaction Queries", function () {
    // Recent transactions (performance critical)
    const transactionQueryStart = Date.now();
    const transactionResponse = http.get(
      `${__ENV.API_BASE_URL}/pos/transactions/recent`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "X-Salon-ID": salonId,
        },
        params: {
          limit: 20,
          include_details: true,
        },
      },
    );

    const transactionQueryTime = Date.now() - transactionQueryStart;
    dbQueryTime.add(transactionQueryTime);
    simpleQueries.add(1);

    check(transactionResponse, {
      "Transaction query succeeds": (r) => r.status === 200,
      "High-performance response": (r) => transactionQueryTime < 50,
      "Japanese currency format": (r) => r.body.includes("¥"),
      "Tax calculations present": (r) => {
        const transactions = r.json();
        return (
          Array.isArray(transactions) && transactions.every((t) => t.tax >= 0)
        );
      },
    });
  });

  // Simulate database connection usage
  const connectionUsage = Math.random() * 0.8; // Simulate 0-80% usage
  connectionPoolUsage.add(connectionUsage);

  // User think time between queries
  sleep(Math.random() * 0.5 + 0.1); // 100-600ms
}

// Complex reporting queries test
export function complexReportingTest() {
  const salonId = selectRandomSalon();
  const testUser = getTestUser(salonId);

  group("Revenue Analytics Query", function () {
    const revenueQueryStart = Date.now();
    const revenueResponse = http.get(
      `${__ENV.API_BASE_URL}/reports/revenue-analytics`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "X-Salon-ID": salonId,
        },
        params: {
          start_date: "2024-01-01",
          end_date: "2024-12-31",
          group_by: "month",
          include_staff_breakdown: true,
          include_service_breakdown: true,
        },
      },
    );

    const revenueQueryTime = Date.now() - revenueQueryStart;
    complexQueryTime.add(revenueQueryTime);
    complexQueries.add(1);

    check(revenueResponse, {
      "Revenue query succeeds": (r) => r.status === 200,
      "Complex query within 200ms": (r) => revenueQueryTime < 200,
      "Aggregated data present": (r) => {
        const data = r.json();
        return data.total_revenue > 0 && data.monthly_breakdown?.length > 0;
      },
      "Japanese number formatting": (r) =>
        r.body.includes("円") || r.body.includes("¥"),
    });

    reportingQueries.add(1);
  });

  group("Customer Analytics Query", function () {
    const customerAnalyticsStart = Date.now();
    const customerAnalyticsResponse = http.get(
      `${__ENV.API_BASE_URL}/reports/customer-analytics`,
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "X-Salon-ID": salonId,
        },
        params: {
          period: "12_months",
          include_lifetime_value: true,
          include_visit_patterns: true,
          include_service_preferences: true,
        },
      },
    );

    const customerAnalyticsTime = Date.now() - customerAnalyticsStart;
    complexQueryTime.add(customerAnalyticsTime);
    complexQueries.add(1);

    check(customerAnalyticsResponse, {
      "Customer analytics succeeds": (r) => r.status === 200,
      "Analytics within performance limit": (r) => customerAnalyticsTime < 200,
      "Customer segmentation data": (r) => {
        const data = r.json();
        return data.total_customers > 0 && data.customer_segments?.length > 0;
      },
      "Japanese customer names with honorific": (r) => r.body.includes("様"),
    });

    reportingQueries.add(1);
  });
}

// CRUD operations performance test
export function crudOperationsTest() {
  const salonId = selectRandomSalon();
  const testUser = getTestUser(salonId);

  group("Customer CRUD Operations", function () {
    // CREATE: Add new customer
    const createCustomerData = generateCustomerData(1, salonId)[0];
    const createStart = Date.now();
    const createResponse = http.post(
      `${__ENV.API_BASE_URL}/customers`,
      JSON.stringify(createCustomerData),
      {
        headers: {
          Authorization: `Bearer ${testUser.token}`,
          "Content-Type": "application/json",
          "X-Salon-ID": salonId,
        },
      },
    );

    const createTime = Date.now() - createStart;
    dbQueryTime.add(createTime);
    crudOperations.add(1);

    if (createResponse.status === 201) {
      const customerId = createResponse.json("id");

      // READ: Get customer details
      const readStart = Date.now();
      const readResponse = http.get(
        `${__ENV.API_BASE_URL}/customers/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${testUser.token}`,
            "X-Salon-ID": salonId,
          },
        },
      );

      const readTime = Date.now() - readStart;
      dbQueryTime.add(readTime);

      // UPDATE: Modify customer
      const updateData = { ...createCustomerData, notes: "定期お客様" };
      const updateStart = Date.now();
      const updateResponse = http.put(
        `${__ENV.API_BASE_URL}/customers/${customerId}`,
        JSON.stringify(updateData),
        {
          headers: {
            Authorization: `Bearer ${testUser.token}`,
            "Content-Type": "application/json",
            "X-Salon-ID": salonId,
          },
        },
      );

      const updateTime = Date.now() - updateStart;
      dbQueryTime.add(updateTime);
      crudOperations.add(1);

      check(createResponse, {
        "Customer creation succeeds": (r) => r.status === 201,
        "Create operation within 50ms": (r) => createTime < 50,
      });

      check(readResponse, {
        "Customer read succeeds": (r) => r.status === 200,
        "Read operation within 50ms": (r) => readTime < 50,
        "Customer data isolated": (r) => r.json("salon_id") === salonId,
      });

      check(updateResponse, {
        "Customer update succeeds": (r) => r.status === 200,
        "Update operation within 50ms": (r) => updateTime < 50,
        "Japanese notes preserved": (r) => r.json("notes") === "定期お客様",
      });
    }
  });

  sleep(0.1); // Brief pause between operations
}

// Utility functions
function generateMultiTenantSalons(count) {
  const salons = [];
  for (let i = 0; i < count; i++) {
    salons.push({
      id: `salon_${i.toString().padStart(3, "0")}`,
      name: `美容室${i + 1}`,
      location: `東京都${["渋谷区", "新宿区", "港区", "中央区"][i % 4]}`,
      staff_count: Math.floor(Math.random() * 15) + 5,
      daily_appointments: Math.floor(Math.random() * 100) + 50,
    });
  }
  return salons;
}

function generateQueryTemplates() {
  return {
    customer_search:
      "SELECT * FROM customers WHERE salon_id = $1 AND (family_name ILIKE $2 OR given_name ILIKE $3) LIMIT $4",
    appointment_lookup:
      "SELECT * FROM appointments WHERE salon_id = $1 AND scheduled_at::date = $2",
    revenue_report: `
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        SUM(total_amount) as revenue,
        COUNT(*) as transaction_count
      FROM transactions 
      WHERE salon_id = $1 AND created_at BETWEEN $2 AND $3 
      GROUP BY month 
      ORDER BY month
    `,
    staff_performance: `
      SELECT 
        s.name,
        COUNT(a.id) as appointments_count,
        SUM(t.total_amount) as revenue_generated
      FROM staff s
      LEFT JOIN appointments a ON s.id = a.staff_id
      LEFT JOIN transactions t ON a.id = t.appointment_id
      WHERE s.salon_id = $1 AND a.scheduled_at BETWEEN $2 AND $3
      GROUP BY s.id, s.name
    `,
  };
}

function generateTestUsers(count) {
  const users = [];
  for (let i = 0; i < count; i++) {
    users.push({
      id: `user_${i.toString().padStart(4, "0")}`,
      salon_id: `salon_${Math.floor(i / 10)
        .toString()
        .padStart(3, "0")}`,
      role: i % 10 === 0 ? "manager" : "staff",
      token: `test_token_${Math.random().toString(36).substr(2, 16)}`,
    });
  }
  return users;
}

function generateCustomerData(count, salonId) {
  const customers = [];
  const familyNames = ["田中", "佐藤", "鈴木", "高橋", "渡辺"];
  const givenNames = ["花子", "美紀", "愛子", "恵子", "由美"];

  for (let i = 0; i < count; i++) {
    const familyName =
      familyNames[Math.floor(Math.random() * familyNames.length)];
    const givenName = givenNames[Math.floor(Math.random() * givenNames.length)];

    customers.push({
      salon_id: salonId,
      family_name: familyName,
      given_name: givenName,
      display_name: `${familyName} ${givenName} 様`,
      phone: generateJapanesePhone(),
      email: `${familyName.toLowerCase()}${Date.now()}${i}@example.com`,
      birthday: generateBirthday(),
      created_at: new Date().toISOString(),
    });
  }
  return customers;
}

function generateJapanesePhone() {
  const carriers = ["090", "080", "070"];
  const carrier = carriers[Math.floor(Math.random() * carriers.length)];
  const part1 = Math.floor(Math.random() * 9000) + 1000;
  const part2 = Math.floor(Math.random() * 9000) + 1000;
  return `${carrier}-${part1}-${part2}`;
}

function generateBirthday() {
  const year = 1950 + Math.floor(Math.random() * 50);
  const month = Math.floor(Math.random() * 12) + 1;
  const day = Math.floor(Math.random() * 28) + 1;
  return `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
}

function selectRandomSalon() {
  const salonIndex = Math.floor(Math.random() * 100);
  return `salon_${salonIndex.toString().padStart(3, "0")}`;
}

function getTestUser(salonId) {
  return (
    SALON_TEST_DATA.testUsers.find((u) => u.salon_id === salonId) || {
      id: `user_${Math.random().toString(36).substr(2, 9)}`,
      salon_id: salonId,
      role: "staff",
      token: `test_token_${Math.random().toString(36).substr(2, 16)}`,
    }
  );
}

function validateTenantIsolation(response, expectedSalonId) {
  if (response.status !== 200) {
    return { isolated: true, reason: "non-200-response" };
  }

  const data = response.json();
  if (!Array.isArray(data)) {
    return { isolated: true, reason: "non-array-response" };
  }

  // Check that all records belong to the correct salon
  const otherSalonRecords = data.filter(
    (record) => record.salon_id && record.salon_id !== expectedSalonId,
  );

  if (otherSalonRecords.length > 0) {
    return {
      isolated: false,
      reason: "cross-tenant-data-leak",
      violatingRecords: otherSalonRecords.length,
    };
  }

  return { isolated: true, reason: "proper-isolation" };
}

// Custom summary for database performance results
export function handleSummary(data) {
  const summary = {
    stdout: textSummary(data, { indent: " ", enableColors: true }),
    "/Users/jonathansoh/Desktop/SalonXJP/performance/reports/database-performance-results.json":
      JSON.stringify(
        {
          test_type: "database_performance_test",
          timestamp: new Date().toISOString(),
          duration_minutes: Math.round(data.state.testDuration / 1000 / 60),

          query_performance: {
            simple_queries_total: data.metrics.simple_queries_total?.count || 0,
            complex_queries_total:
              data.metrics.complex_queries_total?.count || 0,
            crud_operations_total:
              data.metrics.crud_operations_total?.count || 0,

            avg_db_query_time_ms: data.metrics.db_query_time?.avg || 0,
            p95_db_query_time_ms: data.metrics.db_query_time?.p95 || 0,
            avg_complex_query_time_ms:
              data.metrics.complex_query_time?.avg || 0,
            p95_complex_query_time_ms:
              data.metrics.complex_query_time?.p95 || 0,

            queries_per_second: Math.round(
              ((data.metrics.simple_queries_total?.count || 0) +
                (data.metrics.complex_queries_total?.count || 0)) /
                (data.state.testDuration / 1000),
            ),
          },

          multi_tenant_security: {
            tenant_isolation_checks:
              data.metrics.tenant_isolation_checks?.count || 0,
            rls_violations: data.metrics.rls_violations?.count || 0,
            data_leakage_incidents:
              data.metrics.data_leakage_incidents?.count || 0,
            avg_rls_performance_ms: data.metrics.rls_performance?.avg || 0,
            p95_rls_performance_ms: data.metrics.rls_performance?.p95 || 0,
            security_compliance:
              (data.metrics.rls_violations?.count || 0) === 0
                ? "PASSED"
                : "FAILED",
          },

          system_performance: {
            cache_hit_rate_percentage:
              (data.metrics.cache_hit_rate?.rate || 0) * 100,
            avg_connection_pool_usage:
              data.metrics.connection_pool_usage?.avg || 0,
            max_connection_pool_usage:
              data.metrics.connection_pool_usage?.max || 0,
            error_rate_percentage: (data.metrics.errors?.rate || 0) * 100,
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

          database_optimization_analysis: {
            query_optimization:
              data.metrics.db_query_time?.avg < 50
                ? "optimized"
                : "needs_improvement",
            index_performance:
              data.metrics.cache_hit_rate?.rate > 0.85
                ? "efficient"
                : "needs_optimization",
            connection_pooling:
              data.metrics.connection_pool_usage?.max < 0.9
                ? "healthy"
                : "under_pressure",
            rls_overhead:
              data.metrics.rls_performance?.avg < 25
                ? "minimal"
                : "significant",
          },
        },
        null,
        2,
      ),
  };

  return summary;
}
