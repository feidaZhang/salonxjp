# SalonX Tablet POS Performance Testing Suite

Comprehensive k6 performance and load testing suite for the SalonX Japanese salon management tablet POS system.

## 🎯 Overview

This testing suite validates the SalonX tablet POS system against strict performance requirements:
- **Transaction Speed**: All POS operations must complete in <300ms
- **Concurrent Users**: Support 50 simultaneous staff members without data corruption
- **Peak Load**: Handle Saturday afternoon rush hour (100+ concurrent users)
- **Memory Stability**: Maintain performance during 8-hour continuous usage sessions

## 📁 Test Files

| Test File | Purpose | Duration | Users | Requirements |
|-----------|---------|----------|-------|--------------|
| `transaction-speed.js` | POS operation speed validation | 5 minutes | 10 | <300ms response times |
| `concurrent-users.js` | Race condition & data integrity | 7 minutes | 50 | Zero data corruption |
| `peak-hour-load.js` | Saturday afternoon rush simulation | 10 minutes | 100 | >95% success rate |
| `memory-stability.js` | 8-hour continuous usage | 8 hours | 8 | <200MB memory growth |

## 🚀 Quick Start

### Prerequisites

```bash
# Install k6 (macOS)
brew install k6

# Or using npm
npm install -g k6

# Verify installation
k6 version
```

### Environment Setup

```bash
# Set environment variables
export API_BASE_URL="https://your-salonx-api.com/api"
export SALON_ID="salon_test_001"
export SUPABASE_URL="https://your-project.supabase.co"
export TEST_MODE="staging"
```

### Running Tests

```bash
# Quick smoke test (2 minutes)
k6 run --env TEST_PROFILE=smoke transaction-speed.js

# Standard load test (5 minutes)
k6 run transaction-speed.js

# Concurrent users test with race conditions
k6 run concurrent-users.js

# Peak hour load simulation
k6 run peak-hour-load.js

# 8-hour memory stability test (run overnight)
k6 run --duration 8h memory-stability.js
```

## 📊 Test Scenarios

### 1. Transaction Speed Test (`transaction-speed.js`)

**Purpose**: Validate that all POS operations complete within 300ms requirement.

**Key Operations Tested**:
- Service checkout with Japanese tax calculation (10%)
- Product addition with inventory deduction  
- Cash payment processing with change calculation
- Receipt generation with cultural formatting
- Database query performance (<100ms)
- End-of-day reconciliation operations

**Success Criteria**:
- ✅ P95 response time <300ms for POS operations
- ✅ P95 response time <200ms for API calls
- ✅ P95 response time <100ms for database queries
- ✅ 99%+ success rate with proper error handling

### 2. Concurrent Users Test (`concurrent-users.js`)

**Purpose**: Test 50 simultaneous staff using POS with race condition validation.

**Key Scenarios Tested**:
- Inventory race conditions (multiple staff accessing same items)
- Receipt number uniqueness (concurrent transaction creation)
- Cash drawer session conflicts (shared hardware access)
- Appointment scheduling conflicts (time slot booking)
- Real-time data synchronization consistency

**Success Criteria**:
- ✅ Zero receipt number collisions
- ✅ Maximum 5 inventory conflicts (properly handled)
- ✅ Maximum 3 cash drawer conflicts (graceful resolution)
- ✅ Zero data integrity violations
- ✅ 95%+ overall success rate

### 3. Peak Hour Load Test (`peak-hour-load.js`)

**Purpose**: Simulate Saturday afternoon rush hour at Japanese salon.

**Load Profile**:
- **Ramp-up**: 0→100 users over 2 minutes
- **Sustain**: 100 users for 5 minutes
- **Ramp-down**: 100→0 users over 2 minutes

**Staff Roles Simulated**:
- **Senior Stylists** (8): Complex color services, workflow management
- **Regular Stylists** (15): Quick cuts, standard services
- **Assistants** (12): Product sales, service preparation
- **Reception** (3): Appointment scheduling, payment processing

**Success Criteria**:
- ✅ P95 response time <500ms under peak load
- ✅ 95%+ success rate during rush hour
- ✅ Queue management efficiency
- ✅ Resource utilization within limits

### 4. Memory Stability Test (`memory-stability.js`)

**Purpose**: 8-hour continuous usage simulation with memory leak detection.

**Test Duration**: Full 8-hour Japanese salon shift (9:00 AM - 5:00 PM)

**Operations Throughout Shift**:
- **Continuous**: Customer checkin, payments, inventory checks
- **Memory-Intensive**: Photo uploads, report generation, bulk updates
- **Health Checks**: Every 30 minutes system monitoring

**Success Criteria**:
- ✅ <200MB memory growth over 8 hours
- ✅ <50ms performance degradation
- ✅ Zero resource exhaustion events
- ✅ 98%+ memory stability rate

## 🔧 Configuration

### Test Profiles

The suite includes multiple test profiles for different scenarios:

```javascript
// Quick development testing
k6 run --env TEST_PROFILE=development transaction-speed.js

// Production load testing  
k6 run --env TEST_PROFILE=load transaction-speed.js

// Stress testing limits
k6 run --env TEST_PROFILE=stress concurrent-users.js

// Peak hour simulation
k6 run --env TEST_PROFILE=peak peak-hour-load.js
```

### Environment Variables

```bash
# Required variables
API_BASE_URL=https://your-api.com/api          # SalonX API endpoint
SALON_ID=salon_test_001                        # Test salon identifier
SUPABASE_URL=https://project.supabase.co       # Supabase backend URL

# Optional variables
TEST_MODE=development                          # Test environment mode
ENABLE_LOGGING=true                           # Detailed logging output
CONCURRENT_USERS=50                           # Override concurrent user count
PEAK_USERS=100                               # Override peak user count
```

### Japanese Cultural Compliance

All tests include built-in Japanese cultural compliance validation:

```javascript
// Terminology validation
✅ Always use "お客様" (not customer/client/user)
✅ Polite keigo in error messages: "申し訳ございません"
✅ Japanese currency formatting: "¥1,000" with comma separators
✅ Date format: "2024年01月15日" (YYYY年MM月DD日)

// Business logic validation  
✅ 10% consumption tax calculation
✅ Japanese phone number format: "090-1234-5678"
✅ Name order: Family name first with honorific "様"
```

## 📈 Results & Reporting

### Console Output

Each test provides real-time console output with Japanese salon-specific metrics:

```
🇯🇵 Starting SalonX Tablet POS Transaction Speed Tests
📊 Testing Japanese salon workflow performance
⚡ Target: All operations < 300ms

=== Transaction Speed Test Results ===
✅ All POS operations completed under 300ms
✅ API responses completed under 200ms  
✅ Database queries completed under 100ms
✅ Japanese cultural compliance validated
✅ Multi-tenant isolation maintained

Key Metrics:
- Average Response Time: 187ms
- P95 Response Time: 276ms
- Success Rate: 99.2%
- Operations Tested: 1,247
```

### HTML Reports

Generate detailed HTML reports using k6's built-in reporter:

```bash
# Generate HTML summary report
k6 run --out html=results.html transaction-speed.js

# Generate JSON data for custom analysis
k6 run --out json=results.json concurrent-users.js

# Combine multiple output formats
k6 run --out html=report.html --out json=data.json peak-hour-load.js
```

### Custom Metrics

Each test tracks Japanese salon-specific metrics:

- **Transaction Metrics**: POS operations/minute, payment success rate
- **Cultural Compliance**: Terminology validation, formatting accuracy  
- **Multi-Tenant Metrics**: Data isolation verification, RLS policy effectiveness
- **Memory Metrics**: Usage growth, leak detection, stability rate
- **Business Metrics**: Revenue throughput, customer service efficiency

## 🐛 Debugging & Troubleshooting

### Common Issues

**Authentication Failures**:
```bash
# Check API endpoint accessibility
curl -X POST ${API_BASE_URL}/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'

# Verify environment variables
echo $API_BASE_URL
echo $SALON_ID
```

**Performance Threshold Failures**:
```bash
# Run with increased verbosity
k6 run --verbose transaction-speed.js

# Enable detailed HTTP logging
k6 run --http-debug="full" transaction-speed.js
```

**Memory Issues**:
```bash
# Monitor k6 process memory usage
top -pid $(pgrep k6)

# Run shorter test duration for debugging
k6 run --duration 30s memory-stability.js
```

### Test Data Cleanup

After load testing, clean up test data:

```bash
# Clear test salon data (be careful!)
curl -X DELETE ${API_BASE_URL}/admin/test-data \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -d '{"salon_id":"salon_test_001"}'
```

## 🎌 Japanese Salon Context

### Business Hours Simulation
- **Opening**: 9:00 AM (light load)
- **Morning**: 10:00-12:00 PM (building traffic)  
- **Lunch Rush**: 12:00-14:00 PM (peak load)
- **Afternoon**: 14:00-16:00 PM (maximum capacity)
- **Evening**: 16:00-18:00 PM (steady decline)
- **Closing**: 18:00-20:00 PM (cleanup, EOD)

### Service Types
- **Quick Services**: クイックカット (20 min, high volume)
- **Standard Services**: カット (35 min, regular volume)
- **Complex Services**: カット＋カラー (90 min, low volume, high value)
- **Premium Services**: パーマ (120 min, appointment only)

### Staff Roles
- **Manager** (店長): Oversight, complex decisions, VIP customers
- **Senior Stylist** (先輩スタイリスト): Advanced services, training
- **Stylist** (スタイリスト): Standard services, customer service
- **Assistant** (アシスタント): Support, product sales, preparation

## 🔄 Continuous Integration

### GitHub Actions Integration

```yaml
# .github/workflows/performance-tests.yml
name: SalonX Performance Tests

on:
  schedule:
    - cron: '0 2 * * *'  # Daily at 2 AM JST
  push:
    branches: [main, develop]

jobs:
  performance-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Install k6
        run: |
          sudo gpg -k
          sudo gpg --no-default-keyring --keyring /usr/share/keyrings/k6-archive-keyring.gpg --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
          echo "deb [signed-by=/usr/share/keyrings/k6-archive-keyring.gpg] https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
          sudo apt-get update
          sudo apt-get install k6
      - name: Run Performance Tests
        env:
          API_BASE_URL: ${{ secrets.API_BASE_URL }}
          SALON_ID: ${{ secrets.TEST_SALON_ID }}
        run: |
          k6 run apps/tablet/performance/k6/transaction-speed.js
          k6 run apps/tablet/performance/k6/concurrent-users.js
```

### Performance Budgets

Set performance budgets as quality gates:

```javascript
// Performance budget thresholds
const performanceBudgets = {
  pos_operations: 300,      // 300ms max for POS
  api_calls: 200,           // 200ms max for API
  database_queries: 100,    // 100ms max for DB
  memory_growth: 200,       // 200MB max growth
  error_rate: 0.02,         // 2% max error rate
  concurrent_users: 50,     // 50 simultaneous users
  peak_users: 100           // 100 peak hour users
};
```

## 📚 Additional Resources

- [k6 Documentation](https://k6.io/docs/)
- [SalonX API Documentation](../../../docs/api/)
- [Japanese Salon Compliance Guide](../../../docs/cultural-compliance/)
- [Performance Optimization Guide](../../../docs/performance/)
- [Multi-Tenant Architecture](../../../docs/architecture/multi-tenant/)

## 🤝 Contributing

When adding new performance tests:

1. Follow Japanese cultural compliance requirements
2. Include multi-tenant isolation validation  
3. Add comprehensive success criteria
4. Document performance thresholds
5. Include realistic salon workflow scenarios
6. Test with actual Japanese text and formatting

## 📄 License

Copyright (c) 2024 SalonXJP. All rights reserved.