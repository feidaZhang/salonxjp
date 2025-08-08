/**
 * POS Metrics - Specialized Performance Tracking for iPad POS Operations
 * Optimized for salon workflows with real-time transaction monitoring
 * 
 * Key Focus Areas:
 * - Transaction completion times (<300ms target)
 * - Cash payment interface optimization
 * - Service/product grid performance (FlatList 60fps)
 * - Cache efficiency for frequent lookups
 * - Real-time performance reporting (non-user-visible)
 * 
 * Week 4 POS Core Integration
 */

import { DeviceEventEmitter } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

interface POSMetricsConfig {
  operationThreshold: number      // 300ms for POS operations
  sessionId: string
  enableDetailedTracking: boolean
  maxHistorySize: number
  reportingInterval: number       // ms between reports
}

interface POSOperation {
  id: string
  type: 'payment' | 'product_search' | 'client_lookup' | 'calculation' | 
        'cache_access' | 'tax_calculation' | 'change_calculation' | 'cart_update'
  operationName: string
  startTime: number
  endTime: number
  duration: number
  success: boolean
  metadata: Record<string, any>
  threshold: number
  violated: boolean
  severity: 'normal' | 'warning' | 'critical'
}

interface CacheMetrics {
  key: string
  hitCount: number
  missCount: number
  totalRequests: number
  hitRate: number
  averageAccessTime: number
  lastAccessTime: Date
}

interface TransactionMetrics {
  transactionId: string
  startTime: Date
  endTime?: Date
  totalDuration?: number
  operationCount: number
  operations: POSOperation[]
  success: boolean
  errorMessage?: string
  customerInfo?: {
    customerId?: string
    isNewCustomer: boolean
  }
  paymentInfo?: {
    method: 'cash' | 'card' | 'other'
    amount: number
    change?: number
  }
}

interface PerformanceAlerts {
  slowOperations: POSOperation[]
  cacheIssues: { key: string; issue: string; impact: string }[]
  systemIssues: { type: string; message: string; severity: string }[]
  recommendations: string[]
}

interface POSPerformanceSummary {
  sessionId: string
  period: { start: Date; end: Date }
  operationStats: {
    totalOperations: number
    successRate: number
    averageDuration: number
    slowOperations: number
    criticalViolations: number
  }
  transactionStats: {
    totalTransactions: number
    completedTransactions: number
    averageTransactionTime: number
    fastestTransaction: number
    slowestTransaction: number
  }
  cacheStats: {
    overallHitRate: number
    totalCacheAccesses: number
    averageAccessTime: number
    problematicKeys: string[]
  }
  alerts: PerformanceAlerts
  devicePerformance: {
    memoryUsage: number
    frameRate: number
    networkLatency: number
  }
}

const DEFAULT_CONFIG: POSMetricsConfig = {
  operationThreshold: 300,        // 300ms threshold for POS operations
  sessionId: '',
  enableDetailedTracking: true,
  maxHistorySize: 500,           // Keep last 500 operations
  reportingInterval: 300000      // Report every 5 minutes
}

/**
 * POS Metrics Tracker - Specialized for iPad POS Performance
 * Provides detailed tracking of all POS operations with automatic optimization
 */
export class POSMetrics {
  private config: POSMetricsConfig
  private operations: POSOperation[] = []
  private transactions: TransactionMetrics[] = []
  private cacheMetrics = new Map<string, CacheMetrics>()
  private currentTransaction?: TransactionMetrics
  private reportingTimer?: NodeJS.Timeout
  private sessionStartTime: Date
  private operationIdCounter = 0

  constructor(config: Partial<POSMetricsConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.sessionStartTime = new Date()
    
    this.initializeTracking()
  }

  /**
   * Initialize tracking systems
   */
  private async initializeTracking(): Promise<void> {
    try {
      // Load previous session data for baseline comparison
      await this.loadPreviousSessionData()
      
      // Setup periodic reporting
      if (this.config.reportingInterval > 0) {
        this.startPeriodicReporting()
      }
      
      // Setup event listeners for external events
      this.setupEventListeners()
      
      console.log('📊 POS Metrics tracking initialized')
      console.log(`🎯 Operation threshold: ${this.config.operationThreshold}ms`)
      
    } catch (error) {
      console.error('Failed to initialize POS metrics:', error)
    }
  }

  /**
   * Start a new transaction
   */
  startTransaction(transactionId?: string): string {
    const id = transactionId || `txn_${Date.now()}_${++this.operationIdCounter}`
    
    this.currentTransaction = {
      transactionId: id,
      startTime: new Date(),
      operationCount: 0,
      operations: [],
      success: false
    }

    return id
  }

  /**
   * Complete the current transaction
   */
  completeTransaction(
    success: boolean = true, 
    errorMessage?: string,
    paymentInfo?: TransactionMetrics['paymentInfo']
  ): TransactionMetrics | null {
    if (!this.currentTransaction) {
      console.warn('No active transaction to complete')
      return null
    }

    this.currentTransaction.endTime = new Date()
    this.currentTransaction.totalDuration = 
      this.currentTransaction.endTime.getTime() - this.currentTransaction.startTime.getTime()
    this.currentTransaction.success = success
    this.currentTransaction.errorMessage = errorMessage
    this.currentTransaction.paymentInfo = paymentInfo

    // Store completed transaction
    this.transactions.push(this.currentTransaction)
    
    // Maintain transaction history
    if (this.transactions.length > 100) {
      this.transactions = this.transactions.slice(-100)
    }

    // Analyze transaction performance
    this.analyzeTransactionPerformance(this.currentTransaction)

    const completedTransaction = this.currentTransaction
    this.currentTransaction = undefined

    return completedTransaction
  }

  /**
   * Record a POS operation
   */
  recordOperation(
    operationName: string,
    duration: number,
    success: boolean = true,
    metadata: Record<string, any> = {}
  ): POSOperation {
    const operationType = this.determineOperationType(operationName, metadata)
    const threshold = this.getThresholdForOperation(operationType)
    const violated = duration > threshold
    const severity = this.calculateSeverity(duration, threshold)

    const operation: POSOperation = {
      id: `op_${Date.now()}_${++this.operationIdCounter}`,
      type: operationType,
      operationName,
      startTime: performance.now() - duration,
      endTime: performance.now(),
      duration,
      success,
      metadata,
      threshold,
      violated,
      severity
    }

    // Store operation
    this.operations.push(operation)
    
    // Add to current transaction if active
    if (this.currentTransaction) {
      this.currentTransaction.operations.push(operation)
      this.currentTransaction.operationCount++
    }

    // Maintain operation history
    if (this.operations.length > this.config.maxHistorySize) {
      this.operations = this.operations.slice(-this.config.maxHistorySize)
    }

    // Handle performance issues
    if (violated) {
      this.handlePerformanceViolation(operation)
    }

    // Emit operation event
    DeviceEventEmitter.emit('posOperationCompleted', operation)

    return operation
  }

  /**
   * Record cache access metrics
   */
  recordCacheAccess(key: string, accessTime: number, hit: boolean): void {
    let metrics = this.cacheMetrics.get(key)
    
    if (!metrics) {
      metrics = {
        key,
        hitCount: 0,
        missCount: 0,
        totalRequests: 0,
        hitRate: 0,
        averageAccessTime: 0,
        lastAccessTime: new Date()
      }
      this.cacheMetrics.set(key, metrics)
    }

    // Update metrics
    if (hit) {
      metrics.hitCount++
    } else {
      metrics.missCount++
    }
    
    metrics.totalRequests++
    metrics.hitRate = metrics.hitCount / metrics.totalRequests
    metrics.averageAccessTime = (metrics.averageAccessTime * (metrics.totalRequests - 1) + accessTime) / metrics.totalRequests
    metrics.lastAccessTime = new Date()

    // Check for cache performance issues
    if (metrics.totalRequests > 10) {
      if (metrics.hitRate < 0.7) {
        this.reportCacheIssue(key, 'low_hit_rate', `Hit rate: ${(metrics.hitRate * 100).toFixed(1)}%`)
      }
      
      if (metrics.averageAccessTime > 20) {
        this.reportCacheIssue(key, 'slow_access', `Average access: ${metrics.averageAccessTime.toFixed(1)}ms`)
      }
    }
  }

  /**
   * Optimize operation cache based on performance data
   */
  optimizeOperationCache(): void {
    const slowOperations = this.operations
      .filter(op => op.violated && op.severity !== 'normal')
      .reduce((acc, op) => {
        acc[op.operationName] = (acc[op.operationName] || 0) + 1
        return acc
      }, {} as Record<string, number>)

    // Identify operations that need caching
    const operationsToCache = Object.entries(slowOperations)
      .filter(([, count]) => count > 3)
      .map(([name]) => name)

    if (operationsToCache.length > 0) {
      console.log('🔧 Optimizing cache for slow operations:', operationsToCache)
      DeviceEventEmitter.emit('optimizePOSCache', { operations: operationsToCache })
    }
  }

  /**
   * Get cache hit rate for reporting
   */
  getCacheHitRate(): number {
    if (this.cacheMetrics.size === 0) return 1.0

    const totalRequests = Array.from(this.cacheMetrics.values())
      .reduce((sum, metrics) => sum + metrics.totalRequests, 0)
    
    const totalHits = Array.from(this.cacheMetrics.values())
      .reduce((sum, metrics) => sum + metrics.hitCount, 0)

    return totalRequests > 0 ? totalHits / totalRequests : 1.0
  }

  /**
   * Determine operation type from name and metadata
   */
  private determineOperationType(
    operationName: string, 
    metadata: Record<string, any>
  ): POSOperation['type'] {
    const name = operationName.toLowerCase()
    
    if (name.includes('payment') || name.includes('cash') || name.includes('card')) {
      return 'payment'
    } else if (name.includes('product') || name.includes('service')) {
      return 'product_search'
    } else if (name.includes('client') || name.includes('customer')) {
      return 'client_lookup'
    } else if (name.includes('tax') || name.includes('change')) {
      return 'calculation'
    } else if (name.includes('cache')) {
      return 'cache_access'
    } else {
      return 'calculation' // Default to calculation for unknown operations
    }
  }

  /**
   * Get performance threshold for operation type
   */
  private getThresholdForOperation(type: POSOperation['type']): number {
    switch (type) {
      case 'payment': return 500 // Payment operations can take longer
      case 'product_search': return 200 // Fast search required
      case 'client_lookup': return 150 // Quick client lookup
      case 'calculation': return 10 // Tax/change calculations must be instant
      case 'cache_access': return 10 // Cache should be very fast
      case 'tax_calculation': return 5 // Tax calculations must be instant
      case 'change_calculation': return 5 // Change calculations must be instant
      case 'cart_update': return 50 // Cart updates should be fast
      default: return this.config.operationThreshold
    }
  }

  /**
   * Calculate severity of performance violation
   */
  private calculateSeverity(duration: number, threshold: number): POSOperation['severity'] {
    if (duration <= threshold) {
      return 'normal'
    } else if (duration <= threshold * 2) {
      return 'warning'
    } else {
      return 'critical'
    }
  }

  /**
   * Handle performance violations
   */
  private handlePerformanceViolation(operation: POSOperation): void {
    const message = `POS operation '${operation.operationName}' took ${operation.duration.toFixed(2)}ms (threshold: ${operation.threshold}ms)`
    
    if (operation.severity === 'critical') {
      console.error(`🚨 CRITICAL POS Performance: ${message}`)
    } else {
      console.warn(`⚠️ POS Performance Warning: ${message}`)
    }

    // Emit violation event for external handling
    DeviceEventEmitter.emit('posPerformanceViolation', operation)
  }

  /**
   * Report cache performance issues
   */
  private reportCacheIssue(key: string, issue: string, impact: string): void {
    console.warn(`🗄️ Cache issue for '${key}': ${issue} (${impact})`)
    
    DeviceEventEmitter.emit('posCacheIssue', {
      key,
      issue,
      impact,
      timestamp: new Date()
    })
  }

  /**
   * Analyze transaction performance
   */
  private analyzeTransactionPerformance(transaction: TransactionMetrics): void {
    if (!transaction.totalDuration) return

    const slowOperations = transaction.operations.filter(op => op.violated)
    
    if (slowOperations.length > 0) {
      console.warn(`⚠️ Transaction ${transaction.transactionId} had ${slowOperations.length} slow operations`)
    }

    // Check total transaction time
    if (transaction.totalDuration > 5000) { // More than 5 seconds
      console.warn(`⚠️ Long transaction: ${transaction.transactionId} took ${(transaction.totalDuration / 1000).toFixed(1)}s`)
    }
  }

  /**
   * Setup event listeners for external performance events
   */
  private setupEventListeners(): void {
    // Listen for memory optimization events
    DeviceEventEmitter.addListener('memoryOptimized', () => {
      this.recordOperation('memory_optimization', 0, true, { 
        type: 'system_optimization',
        triggered_by: 'memory_pressure'
      })
    })

    // Listen for frame rate drops
    DeviceEventEmitter.addListener('frameRateDrop', (data) => {
      this.recordOperation('frame_rate_monitoring', data.duration || 0, false, {
        type: 'frame_rate_issue',
        frame_rate: data.frameRate,
        target_frame_rate: 60
      })
    })
  }

  /**
   * Start periodic performance reporting
   */
  private startPeriodicReporting(): void {
    this.reportingTimer = setInterval(() => {
      this.generatePerformanceReport()
    }, this.config.reportingInterval)
  }

  /**
   * Generate comprehensive performance report
   */
  generatePerformanceReport(): POSPerformanceSummary {
    const now = new Date()
    const recentOperations = this.operations.filter(
      op => now.getTime() - op.endTime < this.config.reportingInterval
    )

    const operationStats = {
      totalOperations: recentOperations.length,
      successRate: recentOperations.length > 0 
        ? recentOperations.filter(op => op.success).length / recentOperations.length 
        : 1,
      averageDuration: recentOperations.length > 0 
        ? recentOperations.reduce((sum, op) => sum + op.duration, 0) / recentOperations.length 
        : 0,
      slowOperations: recentOperations.filter(op => op.violated).length,
      criticalViolations: recentOperations.filter(op => op.severity === 'critical').length
    }

    const recentTransactions = this.transactions.filter(
      txn => now.getTime() - txn.startTime.getTime() < this.config.reportingInterval
    )

    const transactionStats = {
      totalTransactions: recentTransactions.length,
      completedTransactions: recentTransactions.filter(txn => txn.success).length,
      averageTransactionTime: recentTransactions.length > 0 
        ? recentTransactions.reduce((sum, txn) => sum + (txn.totalDuration || 0), 0) / recentTransactions.length 
        : 0,
      fastestTransaction: recentTransactions.length > 0 
        ? Math.min(...recentTransactions.map(txn => txn.totalDuration || Infinity)) 
        : 0,
      slowestTransaction: recentTransactions.length > 0 
        ? Math.max(...recentTransactions.map(txn => txn.totalDuration || 0)) 
        : 0
    }

    const cacheStats = {
      overallHitRate: this.getCacheHitRate(),
      totalCacheAccesses: Array.from(this.cacheMetrics.values())
        .reduce((sum, metrics) => sum + metrics.totalRequests, 0),
      averageAccessTime: Array.from(this.cacheMetrics.values())
        .reduce((sum, metrics) => sum + metrics.averageAccessTime, 0) / (this.cacheMetrics.size || 1),
      problematicKeys: Array.from(this.cacheMetrics.entries())
        .filter(([, metrics]) => metrics.hitRate < 0.7 || metrics.averageAccessTime > 20)
        .map(([key]) => key)
    }

    const alerts = this.generateAlerts(recentOperations)

    const report: POSPerformanceSummary = {
      sessionId: this.config.sessionId,
      period: { 
        start: new Date(now.getTime() - this.config.reportingInterval), 
        end: now 
      },
      operationStats,
      transactionStats,
      cacheStats,
      alerts,
      devicePerformance: {
        memoryUsage: 0, // Will be populated by external monitor
        frameRate: 60,  // Will be populated by external monitor
        networkLatency: 0 // Will be populated by external monitor
      }
    }

    // Emit report for external processing
    DeviceEventEmitter.emit('posPerformanceReport', report)

    return report
  }

  /**
   * Generate performance alerts based on operation data
   */
  private generateAlerts(operations: POSOperation[]): PerformanceAlerts {
    const slowOperations = operations.filter(op => op.violated)
    
    const cacheIssues = Array.from(this.cacheMetrics.entries())
      .filter(([, metrics]) => metrics.hitRate < 0.7 || metrics.averageAccessTime > 20)
      .map(([key, metrics]) => ({
        key,
        issue: metrics.hitRate < 0.7 ? 'Low hit rate' : 'Slow access',
        impact: metrics.hitRate < 0.7 
          ? `${(metrics.hitRate * 100).toFixed(1)}% hit rate` 
          : `${metrics.averageAccessTime.toFixed(1)}ms average access`
      }))

    const systemIssues: PerformanceAlerts['systemIssues'] = []
    
    // Check for system-wide issues
    if (slowOperations.length > operations.length * 0.2) {
      systemIssues.push({
        type: 'high_slow_operation_rate',
        message: `${((slowOperations.length / operations.length) * 100).toFixed(1)}% of operations are slow`,
        severity: 'warning'
      })
    }

    const recommendations = this.generateRecommendations(slowOperations, cacheIssues)

    return {
      slowOperations: slowOperations.slice(-10), // Last 10 slow operations
      cacheIssues,
      systemIssues,
      recommendations
    }
  }

  /**
   * Generate performance optimization recommendations
   */
  private generateRecommendations(slowOperations: POSOperation[], cacheIssues: any[]): string[] {
    const recommendations: string[] = []

    if (slowOperations.some(op => op.type === 'calculation')) {
      recommendations.push('Optimize tax and change calculations - consider pre-computation')
    }

    if (slowOperations.some(op => op.type === 'product_search')) {
      recommendations.push('Implement product search caching and indexing')
    }

    if (slowOperations.some(op => op.type === 'client_lookup')) {
      recommendations.push('Optimize client lookup with better caching strategy')
    }

    if (cacheIssues.length > 0) {
      recommendations.push('Review cache configuration and increase cache sizes for problematic keys')
    }

    if (slowOperations.filter(op => op.type === 'payment').length > 2) {
      recommendations.push('Optimize payment processing flow and reduce UI blocking operations')
    }

    return recommendations
  }

  /**
   * Load previous session data for baseline comparison
   */
  private async loadPreviousSessionData(): Promise<void> {
    try {
      const previousData = await AsyncStorage.getItem('pos_metrics_baseline')
      if (previousData) {
        const baseline = JSON.parse(previousData)
        console.log('📊 Loaded POS metrics baseline')
      }
    } catch (error) {
      console.warn('Failed to load previous session data:', error)
    }
  }

  /**
   * Save current metrics as baseline for future sessions
   */
  async saveAsBaseline(): Promise<void> {
    try {
      const baseline = {
        averageOperationTime: this.operations.length > 0 
          ? this.operations.reduce((sum, op) => sum + op.duration, 0) / this.operations.length 
          : 0,
        cacheHitRate: this.getCacheHitRate(),
        sessionDuration: Date.now() - this.sessionStartTime.getTime(),
        timestamp: new Date()
      }

      await AsyncStorage.setItem('pos_metrics_baseline', JSON.stringify(baseline))
    } catch (error) {
      console.warn('Failed to save baseline:', error)
    }
  }

  /**
   * Get detailed operation statistics
   */
  getOperationStatistics(): Record<string, any> {
    const stats = {
      total: this.operations.length,
      byType: {} as Record<string, number>,
      byStatus: {
        success: this.operations.filter(op => op.success).length,
        failure: this.operations.filter(op => !op.success).length
      },
      performance: {
        violations: this.operations.filter(op => op.violated).length,
        critical: this.operations.filter(op => op.severity === 'critical').length,
        averageDuration: this.operations.length > 0 
          ? this.operations.reduce((sum, op) => sum + op.duration, 0) / this.operations.length 
          : 0
      }
    }

    // Count operations by type
    this.operations.forEach(op => {
      stats.byType[op.type] = (stats.byType[op.type] || 0) + 1
    })

    return stats
  }

  /**
   * Cleanup and shutdown metrics tracking
   */
  destroy(): void {
    if (this.reportingTimer) {
      clearInterval(this.reportingTimer)
    }

    this.saveAsBaseline()
    
    console.log('📊 POS Metrics tracking destroyed')
  }
}

// Export singleton instance for global use
export const posMetrics = new POSMetrics()

// Export types
export type { 
  POSMetricsConfig, 
  POSOperation, 
  TransactionMetrics,
  CacheMetrics,
  POSPerformanceSummary,
  PerformanceAlerts 
}