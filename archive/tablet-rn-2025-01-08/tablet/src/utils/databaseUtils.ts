/**
 * Database Utilities for RLS Validation and Performance Testing
 * Ensures perfect multi-tenant isolation and monitors query performance
 */

import { supabaseClient, salonXClient } from '../services/supabase'
import { JAPANESE_TERMS } from './culturalCompliance'

export interface DatabaseHealth {
  status: 'healthy' | 'degraded' | 'unhealthy'
  checks: {
    connection: boolean
    authentication: boolean
    rlsIsolation: boolean
    queryPerformance: boolean
  }
  performance: {
    averageQueryTime: number
    slowQueries: number
    totalQueries: number
  }
  errors: string[]
}

export interface RLSTestResult {
  passed: boolean
  salonId: string | null
  tests: {
    clientsIsolation: boolean
    appointmentsIsolation: boolean
    staffIsolation: boolean
    transactionsIsolation: boolean
  }
  errors: string[]
}

/**
 * Test RLS policies for perfect salon isolation
 * CRITICAL: Must pass 100% - no cross-salon data leakage allowed
 */
export async function testRLSIsolation(): Promise<RLSTestResult> {
  const result: RLSTestResult = {
    passed: false,
    salonId: null,
    tests: {
      clientsIsolation: false,
      appointmentsIsolation: false,
      staffIsolation: false,
      transactionsIsolation: false
    },
    errors: []
  }

  try {
    // Get current user's salon ID
    const { salon_id } = await salonXClient.getCurrentUser()
    if (!salon_id) {
      result.errors.push('No salon_id found in user context')
      return result
    }
    
    result.salonId = salon_id

    // Test 1: Clients table isolation
    try {
      const { data: clients, error } = await supabaseClient
        .from('clients')
        .select('salon_id')
        .limit(10)

      if (error) throw error

      // Verify all returned clients belong to the current salon
      const invalidClients = clients?.filter(client => client.salon_id !== salon_id) || []
      if (invalidClients.length === 0) {
        result.tests.clientsIsolation = true
      } else {
        result.errors.push(`RLS VIOLATION: Found ${invalidClients.length} clients from other salons`)
      }
    } catch (error) {
      result.errors.push(`Clients isolation test failed: ${error}`)
    }

    // Test 2: Appointments table isolation
    try {
      const { data: appointments, error } = await supabaseClient
        .from('appointments')
        .select('salon_id')
        .limit(10)

      if (error) throw error

      const invalidAppointments = appointments?.filter(apt => apt.salon_id !== salon_id) || []
      if (invalidAppointments.length === 0) {
        result.tests.appointmentsIsolation = true
      } else {
        result.errors.push(`RLS VIOLATION: Found ${invalidAppointments.length} appointments from other salons`)
      }
    } catch (error) {
      result.errors.push(`Appointments isolation test failed: ${error}`)
    }

    // Test 3: Staff table isolation
    try {
      const { data: staff, error } = await supabaseClient
        .from('staff')
        .select('salon_id')
        .limit(10)

      if (error) throw error

      const invalidStaff = staff?.filter(s => s.salon_id !== salon_id) || []
      if (invalidStaff.length === 0) {
        result.tests.staffIsolation = true
      } else {
        result.errors.push(`RLS VIOLATION: Found ${invalidStaff.length} staff from other salons`)
      }
    } catch (error) {
      result.errors.push(`Staff isolation test failed: ${error}`)
    }

    // Test 4: Transactions table isolation
    try {
      const { data: transactions, error } = await supabaseClient
        .from('transactions')
        .select('salon_id')
        .limit(10)

      if (error) throw error

      const invalidTransactions = transactions?.filter(t => t.salon_id !== salon_id) || []
      if (invalidTransactions.length === 0) {
        result.tests.transactionsIsolation = true
      } else {
        result.errors.push(`RLS VIOLATION: Found ${invalidTransactions.length} transactions from other salons`)
      }
    } catch (error) {
      result.errors.push(`Transactions isolation test failed: ${error}`)
    }

    // Overall pass/fail
    result.passed = Object.values(result.tests).every(test => test)

    return result

  } catch (error) {
    result.errors.push(`RLS test setup failed: ${error}`)
    return result
  }
}

/**
 * Performance monitoring for database queries
 * Target: <100ms for simple queries, <200ms for complex queries
 */
export class QueryPerformanceMonitor {
  private static instance: QueryPerformanceMonitor
  private queryTimes: Map<string, number[]> = new Map()
  private slowQueryThreshold = 200 // ms

  static getInstance(): QueryPerformanceMonitor {
    if (!QueryPerformanceMonitor.instance) {
      QueryPerformanceMonitor.instance = new QueryPerformanceMonitor()
    }
    return QueryPerformanceMonitor.instance
  }

  recordQuery(queryName: string, duration: number): void {
    if (!this.queryTimes.has(queryName)) {
      this.queryTimes.set(queryName, [])
    }
    
    const times = this.queryTimes.get(queryName)!
    times.push(duration)
    
    // Keep only last 100 measurements per query
    if (times.length > 100) {
      times.shift()
    }

    // Log slow queries immediately
    if (duration > this.slowQueryThreshold) {
      console.warn(`🐌 Slow query detected: ${queryName} took ${duration.toFixed(2)}ms`)
    }
  }

  getStats(): Record<string, { average: number; latest: number; count: number; slowCount: number }> {
    const stats: Record<string, { average: number; latest: number; count: number; slowCount: number }> = {}
    
    this.queryTimes.forEach((times, queryName) => {
      const average = times.reduce((sum, time) => sum + time, 0) / times.length
      const latest = times[times.length - 1] || 0
      const slowCount = times.filter(time => time > this.slowQueryThreshold).length
      
      stats[queryName] = {
        average: Math.round(average * 100) / 100,
        latest: Math.round(latest * 100) / 100,
        count: times.length,
        slowCount
      }
    })
    
    return stats
  }

  clear(): void {
    this.queryTimes.clear()
  }
}

/**
 * Wrapper for timed database queries
 */
export async function timedQuery<TData>(
  queryName: string,
  queryFn: () => Promise<{ data: TData | null; error: any }>
): Promise<{ data: TData | null; error: any; duration: number }> {
  const startTime = performance.now()
  
  try {
    const result = await queryFn()
    const duration = performance.now() - startTime
    
    QueryPerformanceMonitor.getInstance().recordQuery(queryName, duration)
    
    return { ...result, duration }
  } catch (error) {
    const duration = performance.now() - startTime
    QueryPerformanceMonitor.getInstance().recordQuery(queryName, duration)
    
    return { data: null, error, duration }
  }
}

/**
 * Comprehensive database health check
 */
export async function checkDatabaseHealth(): Promise<DatabaseHealth> {
  const result: DatabaseHealth = {
    status: 'healthy',
    checks: {
      connection: false,
      authentication: false,
      rlsIsolation: false,
      queryPerformance: false
    },
    performance: {
      averageQueryTime: 0,
      slowQueries: 0,
      totalQueries: 0
    },
    errors: []
  }

  // Test 1: Database connection
  try {
    const { error } = await supabaseClient
      .from('salons')
      .select('id')
      .limit(1)
    
    result.checks.connection = !error
    if (error) {
      result.errors.push(`Database connection failed: ${error.message}`)
    }
  } catch (error) {
    result.errors.push(`Database connection test failed: ${error}`)
  }

  // Test 2: Authentication
  try {
    const { data: { user }, error } = await supabaseClient.auth.getUser()
    result.checks.authentication = !error && !!user
    if (error || !user) {
      result.errors.push('Authentication check failed')
    }
  } catch (error) {
    result.errors.push(`Authentication test failed: ${error}`)
  }

  // Test 3: RLS isolation
  if (result.checks.authentication) {
    try {
      const rlsResult = await testRLSIsolation()
      result.checks.rlsIsolation = rlsResult.passed
      if (!rlsResult.passed) {
        result.errors.push(...rlsResult.errors)
      }
    } catch (error) {
      result.errors.push(`RLS isolation test failed: ${error}`)
    }
  }

  // Test 4: Query performance
  try {
    const perfStats = QueryPerformanceMonitor.getInstance().getStats()
    const queryNames = Object.keys(perfStats)
    
    if (queryNames.length > 0) {
      const totalQueries = queryNames.reduce((sum, name) => sum + perfStats[name].count, 0)
      const totalTime = queryNames.reduce((sum, name) => sum + (perfStats[name].average * perfStats[name].count), 0)
      const slowQueries = queryNames.reduce((sum, name) => sum + perfStats[name].slowCount, 0)
      
      result.performance = {
        averageQueryTime: totalQueries > 0 ? totalTime / totalQueries : 0,
        slowQueries,
        totalQueries
      }
      
      // Performance is considered good if average query time < 100ms and slow queries < 10%
      const slowQueryPercentage = totalQueries > 0 ? (slowQueries / totalQueries) * 100 : 0
      result.checks.queryPerformance = result.performance.averageQueryTime < 100 && slowQueryPercentage < 10
      
      if (!result.checks.queryPerformance) {
        result.errors.push(`Poor query performance: avg ${result.performance.averageQueryTime.toFixed(2)}ms, ${slowQueryPercentage.toFixed(1)}% slow queries`)
      }
    } else {
      result.checks.queryPerformance = true // No queries yet, assume healthy
    }
  } catch (error) {
    result.errors.push(`Performance check failed: ${error}`)
  }

  // Determine overall status
  const passedChecks = Object.values(result.checks).filter(check => check).length
  const totalChecks = Object.keys(result.checks).length
  
  if (passedChecks === totalChecks) {
    result.status = 'healthy'
  } else if (passedChecks >= totalChecks * 0.75) {
    result.status = 'degraded'
  } else {
    result.status = 'unhealthy'
  }

  return result
}

/**
 * Japanese formatting for database status messages
 */
export function formatDatabaseStatus(health: DatabaseHealth): {
  statusText: string
  message: string
  color: string
} {
  const statusMap = {
    healthy: {
      statusText: '正常',
      message: 'データベース接続は正常です',
      color: '#4CAF50'
    },
    degraded: {
      statusText: '注意',
      message: 'データベース接続に問題があります',
      color: '#FF9800'
    },
    unhealthy: {
      statusText: 'エラー',
      message: JAPANESE_TERMS.networkError,
      color: '#F44336'
    }
  }

  return statusMap[health.status]
}

/**
 * Connection quality indicator based on query performance
 */
export function getConnectionQuality(): {
  quality: 'excellent' | 'good' | 'fair' | 'poor'
  message: string
  color: string
} {
  const stats = QueryPerformanceMonitor.getInstance().getStats()
  const queryNames = Object.keys(stats)
  
  if (queryNames.length === 0) {
    return {
      quality: 'good',
      message: '接続品質を測定中...',
      color: '#2196F3'
    }
  }

  const averages = queryNames.map(name => stats[name].average)
  const overallAverage = averages.reduce((sum, avg) => sum + avg, 0) / averages.length

  if (overallAverage < 50) {
    return {
      quality: 'excellent',
      message: '接続品質: 優秀',
      color: '#4CAF50'
    }
  } else if (overallAverage < 100) {
    return {
      quality: 'good',
      message: '接続品質: 良好',
      color: '#8BC34A'
    }
  } else if (overallAverage < 200) {
    return {
      quality: 'fair',
      message: '接続品質: 普通',
      color: '#FF9800'
    }
  } else {
    return {
      quality: 'poor',
      message: '接続品質: 低下',
      color: '#F44336'
    }
  }
}

/**
 * Export performance monitor instance for global access
 */
export const queryPerformanceMonitor = QueryPerformanceMonitor.getInstance()