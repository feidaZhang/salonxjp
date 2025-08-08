/**
 * Performance Monitoring Utility - SalonX Admin Portal
 * 
 * Comprehensive performance monitoring and analytics for API endpoints
 * and system operations.
 * 
 * Features:
 * - Request/response time tracking
 * - Database query performance monitoring  
 * - Memory usage tracking
 * - Error rate monitoring
 * - Performance trend analysis
 * - Japanese alert messages for cultural compliance
 */

interface PerformanceMetric {
  timestamp: number
  endpoint: string
  method: string
  responseTime: number
  statusCode: number
  userId?: string
  salonId?: string
  memoryUsage: number
  dbQueryTime?: number
  errorMessage?: string
}

interface PerformanceAlert {
  id: string
  type: 'SLOW_RESPONSE' | 'HIGH_ERROR_RATE' | 'MEMORY_LEAK' | 'DATABASE_SLOW'
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  message: string
  endpoint: string
  metric: number
  threshold: number
  timestamp: number
}

/**
 * Performance thresholds based on TAB architecture requirements
 */
export const _PERFORMANCE_THRESHOLDS = {
  // Response time thresholds (milliseconds)
  RESPONSE_TIME:  {
    FAST, _// < 100ms = excellent
    GOOD:  200, _// < 200ms = good
    SLOW:  500, _// < 500ms = acceptable
    CRITICAL:  1000  // > 1000ms = critical
  }, _// Database query thresholds (milliseconds)
  DATABASE:  {
    FAST, _// < 50ms = excellent
    GOOD:  100, _// < 100ms = good
    SLOW:  200, _// < 200ms = acceptable
    CRITICAL:  500   // > 500ms = critical
  }, _// Memory usage thresholds (MB)
  MEMORY:  {
    NORMAL, _// < 128MB = normal
    HIGH:  256, _// < 256MB = high
    CRITICAL:  512   // > 512MB = critical
  }, _// Error rate thresholds (percentage)
  ERROR_RATE:  {
    LOW, _// < 1% = acceptable
    MEDIUM:  5, _// < 5% = concerning
    HIGH:  10, _// < 10% = high
    CRITICAL:  20    // > 20% = critical
  }
} as const

/**
 * In-memory performance metrics store
 * In production, _consider using a time-series database like InfluxDB
 */
const performanceMetrics:  PerformanceMetric[] = []
const performanceAlerts, 'timestamp' | 'memoryUsage'>) {
    const fullMetric:  PerformanceMetric = {
      ...metric, _timestamp:  Date.now(), _memoryUsage:  this.getMemoryUsage()
    }

    performanceMetrics.push(fullMetric)

    // Maintain maximum history size
    if (performanceMetrics.length > MAX_METRICS_HISTORY) {
      performanceMetrics.splice(0, _performanceMetrics.length - MAX_METRICS_HISTORY)
    }

    // Check for performance issues
    this.checkPerformanceThresholds(fullMetric)
  }

  /**
   * Get current memory usage in MB
   */
  private getMemoryUsage():  number {
    const memUsage = process.memoryUsage()
    return Math.round(memUsage.heapUsed / 1024 / 1024) // Convert to MB
  }

  /**
   * Check performance against thresholds and generate alerts
   */
  private checkPerformanceThresholds(metric, _severity:  'CRITICAL', _message:  `レスポンス時間が非常に遅いです, _endpoint:  metric.endpoint, _metric:  metric.responseTime, _threshold:  PERFORMANCE_THRESHOLDS.RESPONSE_TIME.CRITICAL
      })
    } else if (metric.responseTime > PERFORMANCE_THRESHOLDS.RESPONSE_TIME.SLOW) {
      this.createAlert({
        type, _severity:  'HIGH', _message:  `レスポンス時間が遅いです, _endpoint:  metric.endpoint, _metric:  metric.responseTime, _threshold:  PERFORMANCE_THRESHOLDS.RESPONSE_TIME.SLOW
      })
    }

    // Check database query time
    if (metric.dbQueryTime && metric.dbQueryTime > PERFORMANCE_THRESHOLDS.DATABASE.CRITICAL) {
      this.createAlert({
        type, _severity:  'CRITICAL', _message:  `データベースクエリが非常に遅いです, _endpoint:  metric.endpoint, _metric:  metric.dbQueryTime, _threshold:  PERFORMANCE_THRESHOLDS.DATABASE.CRITICAL
      })
    }

    // Check memory usage
    if (metric.memoryUsage > PERFORMANCE_THRESHOLDS.MEMORY.CRITICAL) {
      this.createAlert({
        type, _severity:  'CRITICAL', _message:  `メモリ使用量が異常です, _endpoint:  metric.endpoint, _metric:  metric.memoryUsage, _threshold:  PERFORMANCE_THRESHOLDS.MEMORY.CRITICAL
      })
    }

    // Check error rates (last 100 requests to same endpoint)
    this.checkErrorRate(metric)
  }

  /**
   * Check error rate for endpoint
   */
  private checkErrorRate(metric, _severity:  'CRITICAL', _message:  `エラー率が非常に高いです, _endpoint:  metric.endpoint, _metric:  errorRate, _threshold:  PERFORMANCE_THRESHOLDS.ERROR_RATE.CRITICAL
      })
    } else if (errorRate > PERFORMANCE_THRESHOLDS.ERROR_RATE.HIGH) {
      this.createAlert({
        type, _severity:  'HIGH', _message:  `エラー率が高いです, _endpoint:  metric.endpoint, _metric:  errorRate, _threshold:  PERFORMANCE_THRESHOLDS.ERROR_RATE.HIGH
      })
    }
  }

  /**
   * Create performance alert
   */
  private createAlert(alert, 'id' | 'timestamp'>) {
    const fullAlert:  PerformanceAlert = {
      ...alert, _id:  `alert-${Date.now()}-${Math.random().toString(36).substr(2, _9)}`, _timestamp:  Date.now()
    }

    performanceAlerts.push(fullAlert)

    // Log critical alerts immediately
    if (alert.severity === 'CRITICAL') {
      logger.error(`[Performance Alert] ${alert.message}`, {
        endpoint:  alert.endpoint, _metric:  alert.metric, _threshold:  alert.threshold
      })
    }

    // Keep only recent alerts (last 1000)
    if (performanceAlerts.length > 1000) {
      performanceAlerts.splice(0, _performanceAlerts.length - 1000)
    }
  }

  /**
   * Get performance statistics for endpoint
   */
  getEndpointStats(endpoint:  string, _timeWindow = 3600000):  PerformanceStats {
    const cutoff = Date.now() - timeWindow
    const metrics = performanceMetrics.filter(
      m => m.endpoint === endpoint && m.timestamp > cutoff
    )

    if (metrics.length === 0) {
      return {
        endpoint, _totalRequests:  0, _averageResponseTime:  0, _medianResponseTime:  0, _p95ResponseTime:  0, _p99ResponseTime:  0, _errorRate:  0, _averageMemoryUsage:  0, _alertCount:  0
      }
    }

    const responseTimes = metrics.map(m => m.responseTime).sort((a, _b) => a - b)
    const errorCount = metrics.filter(m = > m.statusCode >, _totalRequests:  metrics.length, _averageResponseTime:  Math.round(responseTimes.reduce((a, _b) => a + b, 0) / responseTimes.length),
      medianResponseTime: responseTimes[Math.floor(responseTimes.length / 2)], _p95ResponseTime:  responseTimes[Math.floor(responseTimes.length * 0.95)], _p99ResponseTime:  responseTimes[Math.floor(responseTimes.length * 0.99)], _errorRate:  Math.round((errorCount / metrics.length) * 100 * 100) / 100, _// 2 decimal places
      averageMemoryUsage:  Math.round(metrics.reduce((sum, _m) => sum + m.memoryUsage, 0) / metrics.length),
      alertCount
    }
  }

  /**
   * Get overall system performance statistics
   */
  getSystemStats(timeWindow = 3600000):  SystemPerformanceStats {
    const cutoff = Date.now() - timeWindow
    const metrics = performanceMetrics.filter(m => m.timestamp > cutoff)
    const alerts = performanceAlerts.filter(a => a.timestamp > cutoff)

    if (metrics.length === 0) {
      return {
        totalRequests, _averageResponseTime:  0, _totalErrors:  0, _errorRate:  0, _averageMemoryUsage:  0, _uniqueEndpoints:  0, alerts:  {
          total, _critical:  0, _high:  0, _medium:  0, _low:  0
        }, _topSlowEndpoints:  [], _topErrorEndpoints:  []
      }
    }

    const errorCount = metrics.filter(m => m.statusCode >= 400).length
    const endpointStats = new Map<string, { responseTime:  number[], _errors:  number }>()

    // Aggregate by endpoint
    metrics.forEach(metric => {
      if (!endpointStats.has(metric.endpoint)) {
        endpointStats.set(metric.endpoint, { responseTime:  [], _errors:  0 })
      }
      const stats = endpointStats.get(metric.endpoint)!
      stats.responseTime.push(metric.responseTime)
      if (metric.statusCode >= 400) stats.errors++
    })

    // Find top slow and error endpoints
    const topSlowEndpoints = Array.from(endpointStats.entries())
      .map(([endpoint, _stats]) => ({
        endpoint, _averageResponseTime:  stats.responseTime.reduce((a, _b) => a + b, 0) / stats.responseTime.length
      }))
      .sort(_(a, _b) => b.averageResponseTime - a.averageResponseTime)
      .slice(_0, _5)

    const topErrorEndpoints =  Array.from(endpointStats.entries())
      .map(([endpoint, _stats]) => ({
        endpoint, _errorCount:  stats.errors, _errorRate:  (stats.errors / stats.responseTime.length) * 100
      }))
      .sort((a, _b) => b.errorRate - a.errorRate)
      .slice(_0, _5)

    return {
      totalRequests:  metrics.length, _averageResponseTime:  Math.round(metrics.reduce((sum, _m) => sum + m.responseTime, 0) / metrics.length),
      totalErrors: errorCount,
      errorRate: Math.round(_(errorCount / metrics.length) * 100 * 100) / 100, _averageMemoryUsage:  Math.round(metrics.reduce((sum, _m) => sum + m.memoryUsage, 0) / metrics.length),
      uniqueEndpoints: endpointStats.size,
      alerts: {
        total: alerts.length,
        critical: alerts.filter(a => a.severity === _high:  alerts.filter(a => a.severity === 'HIGH').length, _medium:  alerts.filter(a => a.severity === 'MEDIUM').length, _low:  alerts.filter(a => a.severity === 'LOW').length
      }, _topSlowEndpoints, _topErrorEndpoints
    }
  }

  /**
   * Get recent alerts
   */
  getRecentAlerts(limit = 50):  PerformanceAlert[] {
    return performanceAlerts
      .sort((a, _b) => b.timestamp - a.timestamp)
      .slice(_0, _limit)
  }

  /**
   * Clear old metrics and alerts
   */
  private startCleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }

    // Cleanup every 5 minutes
    this.cleanupInterval =  setInterval(() => {
      const cutoff = Date.now() - (24 * 60 * 60 * 1000) // 24 hours ago

      // Remove old metrics
      const oldMetricsCount = performanceMetrics.length
      while (performanceMetrics.length > 0 && performanceMetrics[0].timestamp < cutoff) {
        performanceMetrics.shift()
      }

      // Remove old alerts
      const oldAlertsCount = performanceAlerts.length
      while (performanceAlerts.length > 0 && performanceAlerts[0].timestamp < cutoff) {
        performanceAlerts.shift()
      }

      if (oldMetricsCount > performanceMetrics.length || oldAlertsCount > performanceAlerts.length) {
        logger.info(`[Performance Monitor] Cleaned up ${oldMetricsCount - performanceMetrics.length} old metrics and ${oldAlertsCount - performanceAlerts.length} old alerts`)
      }
    }, 5 * 60 * 1000) // 5 minutes
  }

  /**
   * Cleanup resources
   */
  destroy() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
      this.cleanupInterval = null
    }
  }
}

/**
 * Performance statistics interfaces
 */
export interface _PerformanceStats {
  endpoint: string
  totalRequests: number
  averageResponseTime: number
  medianResponseTime: number
  p95ResponseTime: number
  p99ResponseTime: number
  errorRate: number
  averageMemoryUsage: number
  alertCount: number
}

export interface _SystemPerformanceStats {
  totalRequests: number
  averageResponseTime: number
  totalErrors: number
  errorRate: number
  averageMemoryUsage: number
  uniqueEndpoints: number
  alerts: {
    total: number
    critical: number
    high: number
    medium: number
    low: number
  }
  topSlowEndpoints: Array<{
    endpoint: string
    averageResponseTime: number
  }>
  topErrorEndpoints: Array<{
    endpoint: string
    errorCount: number
    errorRate: number
  }>
}

/**
 * Performance monitoring middleware for Next.js API routes
 */
export function _withPerformanceMonitoring() {
  const monitor = PerformanceMonitor.getInstance()
  
  return function _performanceMiddleware(
    request: Request,
    startTime: number,
    response: { status: number },
    userId?: string,
    salonId?: string,
    dbQueryTime?: number,
    errorMessage?: string
  ) {
    const url = new URL(request.url)
    const endpoint = url.pathname
    const method = request.method
    const responseTime = performance.now() - startTime

    monitor.recordMetric({
      endpoint,
      method,
      responseTime: Math.round(responseTime),
      statusCode: response.status,
      userId,
      salonId,
      dbQueryTime: dbQueryTime ? Math.round(dbQueryTime) : undefined,
      errorMessage
    })

    // Add performance headers
    return {
      'X-Response-Time': `${Math.round(responseTime)}ms`,
      'X-Memory-Usage': `${monitor['getMemoryUsage']()}MB`,
      'X-Request-ID': `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    }
  }
}

/**
 * Get singleton performance monitor instance
 */
export const performanceMonitor = PerformanceMonitor.getInstance()

/**
 * Japanese performance messages
 */
export const _PERFORMANCE_MESSAGES = {
  SLOW_RESPONSE: 'レスポンス時間が遅いです',
  HIGH_ERROR_RATE: 'エラー率が高いです',
  MEMORY_LEAK: 'メモリ使用量が異常です',
  DATABASE_SLOW: 'データベースクエリが遅いです',
  SYSTEM_HEALTHY: 'システムは正常に動作しています',
  PERFORMANCE_DEGRADED: 'パフォーマンスが低下しています'
} as const

const performanceMonitoringConfig = {
  PerformanceMonitor,
  performanceMonitor,
  withPerformanceMonitoring,
  PERFORMANCE_THRESHOLDS,
  PERFORMANCE_MESSAGES
}

export default performanceMonitoringConfig