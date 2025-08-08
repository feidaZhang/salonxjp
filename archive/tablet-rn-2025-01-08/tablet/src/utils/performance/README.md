# Performance Monitoring System - Week 4 POS Core

Comprehensive performance monitoring and optimization system for iPad 9th/10th generation during 8+ hour salon sessions.

## 🎯 Performance Targets

### Critical Performance Requirements
- **Cold start**: <3s (iPad standard)
- **POS operations**: <300ms (payment processing)
- **Screen transitions**: <100ms 
- **Memory usage**: <180MB sustained for 8+ hours
- **Touch response**: <50ms
- **Tax calculations**: <10ms
- **FlatList scrolling**: 60fps (55fps minimum)
- **Network latency**: <1000ms

## 🚀 Quick Start

### Basic Integration

```typescript
import { usePerformanceOptimization } from '../hooks/usePerformanceOptimization'

// Enhanced usage (Week 4 POS Core)
const [performanceStatus, performanceActions] = usePerformanceOptimization({
  salonId: 'salon_123',
  staffId: 'staff_456',
  enableRemoteReporting: true,
  enableAutoOptimization: true,
  reportingEndpoint: 'https://api.example.com/performance'
})

// Legacy usage (backward compatible)
const { metrics, optimizedUpdate } = usePerformanceOptimization({
  enableFpsMonitoring: true,
  memoryThreshold: 180,
  onPerformanceIssue: (issue, severity) => console.warn(issue)
})
```

### Cash Payment Modal Integration

```typescript
import { useUnifiedPerformance } from '../utils/performance'

const CashPaymentModal = ({ salonId, staffId, customerId, ...props }) => {
  const { 
    startTransaction, 
    completeTransaction, 
    measureOperation, 
    measureCalculation 
  } = useUnifiedPerformance({ salonId, staffId })

  // Start transaction monitoring
  useEffect(() => {
    if (visible) {
      const txnId = startTransaction(`cash_payment_${Date.now()}`)
      setTransactionId(txnId)
    }
  }, [visible])

  // Measure calculations with performance monitoring
  const changeAmount = useMemo(() => {
    return measureCalculation('calculate_change', () => {
      return Math.max(0, paidNumber - totalAmount)
    }, { paidAmount: paidNumber, totalAmount })
  }, [paidNumber, totalAmount, measureCalculation])

  // Measure complete payment flow
  const handleComplete = async () => {
    await measureOperation('complete_cash_payment', async () => {
      // Payment processing logic
    }, { paymentMethod: 'cash', customerId })
    
    // Complete transaction with success/failure
    completeTransaction(true, undefined, {
      method: 'cash',
      amount: paidNumber,
      change: changeAmount
    })
  }
}
```

## 📊 Performance Monitoring Components

### 1. PerformanceMonitor
Main monitoring system with automatic threshold checking.

```typescript
import { performanceMonitor } from '../utils/performance'

// Measure POS operations
const result = await performanceMonitor.measurePOSOperation(
  'process_payment',
  async () => {
    // Your payment logic
    return processPayment(amount)
  },
  { amount, customerId, paymentMethod: 'cash' }
)

// Measure calculations
const taxAmount = performanceMonitor.measureCalculation(
  'calculate_tax',
  () => calculateTax(subtotal, taxRate),
  { subtotal, taxRate }
)
```

### 2. MemoryProfiler
Specialized memory management for 8+ hour sessions.

```typescript
import { memoryProfiler } from '../utils/performance'

// Trigger memory optimization
memoryProfiler.triggerOptimization('manual', 'high')

// Monitor memory pressure
memoryProfiler.onMemoryPressure((event) => {
  console.warn(`Memory pressure: ${event.memoryUsage.toFixed(1)}MB`)
})

// Get memory report
const report = memoryProfiler.generateMemoryReport()
```

### 3. POSMetrics
POS-specific operation tracking and cache performance.

```typescript
import { posMetrics } from '../utils/performance'

// Start transaction
const txnId = posMetrics.startTransaction('cash_payment')

// Record operations
posMetrics.recordOperation('tax_calculation', 8.5, true, { amount: 1000 })
posMetrics.recordCacheAccess('product_123', 5.2, true)

// Complete transaction
posMetrics.completeTransaction(true, undefined, {
  method: 'cash',
  amount: 1100
})
```

## 🔧 FlatList Optimization

For product/service grids targeting 60fps performance:

```typescript
import { useFlatListOptimization } from '../hooks/usePerformanceOptimization'

const ProductGrid = ({ products }) => {
  const { optimizedProps, measureRender } = useFlatListOptimization(
    'product_grid',
    products.length,
    true // Enable performance measurement
  )

  const renderItem = ({ item }) => {
    return measureRender(() => (
      <ProductCard product={item} />
    ))
  }

  return (
    <FlatList
      data={products}
      renderItem={renderItem}
      {...optimizedProps}
    />
  )
}
```

## 📈 Performance Benchmarking

Comprehensive benchmarking suite for all POS operations:

```typescript
import { posBenchmark } from '../utils/performance/POSBenchmark'

// Run comprehensive benchmark
const results = await posBenchmark.runComprehensiveBenchmark()

console.log(`Overall Score: ${results.overallScore}/100`)
console.log(`Memory Efficient: ${results.memoryReport.memoryEfficient}`)

// Check for critical issues
const criticalIssues = results.results.filter(r => r.severity === 'critical')
if (criticalIssues.length > 0) {
  console.error('Critical performance issues detected:', criticalIssues)
}
```

## 🔄 Remote Telemetry (Non-User-Visible)

Automatic performance reporting for production monitoring:

```typescript
import { RemoteReporting } from '../utils/performance'

// Setup automatic reporting (10-minute intervals)
const cleanup = RemoteReporting.setupAutomaticReporting(
  'https://api.salonx.com/performance',
  'salon_123',
  'staff_456',
  600000
)

// Manual report sending
await RemoteReporting.sendPerformanceReport(
  'https://api.salonx.com/performance',
  'salon_123',
  'staff_456'
)
```

## ⚡ Automatic Optimization

The system automatically triggers optimization when performance thresholds are exceeded:

### Memory Optimization Triggers
- **Warning**: >150MB usage (30MB buffer)
- **Critical**: >180MB usage or detected memory leaks

### Performance Optimization Triggers
- **Warning**: Operations >150% of threshold
- **Critical**: Operations >200% of threshold

### Optimization Actions
1. **Low Priority**: Clear expired caches, optimize images
2. **Medium Priority**: Clear low-priority data, compact structures
3. **High Priority**: Force garbage collection, clear medium-priority data
4. **Critical Priority**: Aggressive cleanup, notify components

## 📱 iPad-Specific Optimizations

### Hardware Considerations
- **iPad 9th Gen (A13)**: 3GB RAM, optimized for 180MB app usage
- **iPad 10th Gen (A14)**: 4GB RAM, optimized for sustained performance
- **Battery Management**: Automatic optimization during low power mode

### Session Management
- **8+ Hour Sessions**: Gradual memory cleanup, leak detection
- **Background Optimization**: Aggressive cleanup when app backgrounded
- **Foreground Resume**: Performance status refresh, memory check

## 🚨 Alert System

### Alert Types
- **Performance**: Slow operations, frame rate drops
- **Memory**: Memory pressure, detected leaks
- **Network**: High latency, connectivity issues
- **POS Operations**: Transaction timeouts, calculation delays
- **Benchmark**: Failed performance tests

### Alert Severity
- **Warning**: Performance degradation detected
- **Critical**: Immediate action required

## 📊 Performance Reports

### Real-time Status
```typescript
const [status, actions] = usePerformanceOptimization(config)

console.log({
  isHealthy: status.isHealthy,
  memoryUsage: status.memoryUsage,
  averageOperationTime: status.averageOperationTime,
  frameRate: status.frameRate,
  alerts: status.alerts
})
```

### Comprehensive Report
```typescript
const report = actions.getPerformanceReport()

// Includes:
// - Current performance status
// - Historical performance summary
// - Latest benchmark results
// - Configuration settings
// - Optimization recommendations
```

## 🔍 Development Tools

### Console Logging (Development Only)
```typescript
import { DevTools } from '../utils/performance'

// Enable console performance logging
DevTools.enableConsoleLogging()

// Get debug information
const debugInfo = DevTools.getDebugInfo()
```

### Performance Profiling
```typescript
// Manual performance profiling
const startTime = performance.now()
// ... your operation
const duration = performance.now() - startTime

if (duration > THRESHOLD) {
  console.warn(`Slow operation: ${duration.toFixed(2)}ms`)
}
```

## 🎯 Best Practices

### 1. Always Measure First
- Profile before optimizing
- Use actual performance data for decisions
- Benchmark after changes

### 2. Memory Management
- Monitor memory growth over time
- Clear caches during idle periods
- Use automatic optimization triggers

### 3. POS Operations
- Keep calculations under 10ms
- Batch UI updates
- Use optimistic UI patterns

### 4. FlatList Performance
- Use optimized props for large datasets
- Implement proper item sizing
- Monitor scroll performance

### 5. Remote Monitoring
- Enable telemetry in production
- Set up performance alerts
- Review reports regularly

## 🚀 Integration Checklist

- [ ] Import performance monitoring hooks
- [ ] Configure salon/staff IDs
- [ ] Enable remote reporting endpoint  
- [ ] Set up automatic optimization
- [ ] Integrate with POS components
- [ ] Add FlatList optimizations
- [ ] Configure performance alerts
- [ ] Test with benchmark suite
- [ ] Verify memory management
- [ ] Monitor production performance

## 📞 Support

For performance issues or optimization questions:
1. Check console logs for performance violations
2. Run benchmark suite to identify bottlenecks
3. Review performance reports for trends
4. Enable debug logging for detailed analysis
5. Use remote telemetry for production monitoring

The performance monitoring system is designed to be comprehensive yet lightweight, providing deep insights without impacting the user experience during critical POS operations.