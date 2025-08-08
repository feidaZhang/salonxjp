/**
 * Performance Monitor - iPad POS Core Optimization
 * Specialized for iPad 9th/10th generation (A13/A14 chips) during 8+ hour salon sessions
 * 
 * Key Performance Targets:
 * - Cold start: <3s (iPad standard)
 * - POS operations: <300ms 
 * - Screen transitions: <100ms
 * - Memory usage: <180MB sustained
 * - Touch response: <50ms
 * - 60fps scrolling (55fps minimum)
 * 
 * Week 4 POS Core Integration
 */

import { AppState, DeviceEventEmitter, InteractionManager } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { MemoryProfiler } from './MemoryProfiler'
import { POSMetrics } from './POSMetrics'

interface PerformanceConfig {
  enableRemoteReporting: boolean
  sampleRate: number // 0.0 to 1.0
  maxHistoryEntries: number
  alertThresholds: PerformanceThresholds
  reportingEndpoint?: string
  salonId?: string
  staffId?: string
}

interface PerformanceThresholds {
  // Core performance targets for iPad POS
  maxColdStartTime: number        // 3000ms - App launch
  maxNavigationTime: number       // 100ms - Screen transitions  
  maxPOSOperationTime: number     // 300ms - Payment processing
  maxTouchResponseTime: number    // 50ms - Touch feedback
  maxMemoryUsage: number          // 180MB - Sustained memory
  minFrameRate: number            // 55fps - Smooth scrolling
  maxNetworkLatency: number       // 1000ms - API calls
  maxCacheLatency: number         // 10ms - Local cache access
  maxTaxCalculationTime: number   // 10ms - Tax calculations
}

interface PerformanceEvent {
  id: string
  type: 'cold_start' | 'navigation' | 'pos_operation' | 'touch_response' | 'cache_access' | 'network_request' | 'calculation'
  duration: number
  timestamp: Date
  metadata: Record<string, any>
  threshold: number
  exceededThreshold: boolean
  severity: 'info' | 'warning' | 'critical'
}

interface PerformanceSummary {
  sessionId: string
  startTime: Date
  uptime: number
  totalEvents: number
  violations: number
  criticalViolations: number
  averageOperationTime: number
  peakMemoryUsage: number
  averageFrameRate: number
  networkLatency: number
  cacheHitRate: number
  deviceInfo: DeviceInfo
}

interface DeviceInfo {
  model: string
  osVersion: string
  screenSize: { width: number; height: number }
  availableMemory: number
  batteryLevel?: number
  isLowPowerMode: boolean
}

// Optimized thresholds for iPad A13/A14 during long salon sessions
const DEFAULT_THRESHOLDS: PerformanceThresholds = {
  maxColdStartTime: 3000,      // 3 seconds cold start
  maxNavigationTime: 100,      // 100ms navigation
  maxPOSOperationTime: 300,    // 300ms POS operations
  maxTouchResponseTime: 50,    // 50ms touch response
  maxMemoryUsage: 180,         // 180MB sustained memory
  minFrameRate: 55,            // 55fps minimum (target 60)
  maxNetworkLatency: 1000,     // 1s network timeout
  maxCacheLatency: 10,         // 10ms cache access
  maxTaxCalculationTime: 10    // 10ms tax calculations
}

const DEFAULT_CONFIG: PerformanceConfig = {
  enableRemoteReporting: true,
  sampleRate: 1.0, // 100% sampling during development
  maxHistoryEntries: 1000,
  alertThresholds: DEFAULT_THRESHOLDS
}

/**
 * Advanced Performance Monitor for iPad POS Operations
 * Provides real-time monitoring, alerting, and optimization recommendations
 */
export class PerformanceMonitor {
  private config: PerformanceConfig
  private memoryProfiler: MemoryProfiler
  private posMetrics: POSMetrics
  private events: PerformanceEvent[] = []
  private sessionId: string
  private sessionStartTime: Date
  private activeOperations = new Map<string, { startTime: number; metadata: any }>()
  private frameRateMonitor?: () => void
  // Monitoring state properties
  private _isMonitoring = false // Keep for debugging and future health checks
  private performanceObserver?: any // Type will be properly defined when PerformanceObserver is available
  private deviceInfo: DeviceInfo

  constructor(config: Partial<PerformanceConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    this.sessionStartTime = new Date()
    
    this.memoryProfiler = new MemoryProfiler({
      maxMemoryThreshold: this.config.alertThresholds.maxMemoryUsage,
      sessionId: this.sessionId
    })
    
    this.posMetrics = new POSMetrics({
      operationThreshold: this.config.alertThresholds.maxPOSOperationTime,
      sessionId: this.sessionId
    })

    this.deviceInfo = this.detectDeviceInfo()
    this.initializeMonitoring()
  }

  /**
   * Initialize performance monitoring systems
   */
  private async initializeMonitoring(): Promise<void> {
    try {
      // Load previous session data for trend analysis
      await this.loadSessionHistory()
      
      // Start monitoring subsystems
      this.startFrameRateMonitoring()
      this.startMemoryMonitoring()
      this.startNetworkMonitoring()
      this.setupAppStateHandlers()
      
      // Initialize performance observer for user timing
      this.initializePerformanceObserver()
      
      this._isMonitoring = true
      
      // Log initialization with device context
      this.logEvent('pos_operation', 0, {
        deviceInfo: this.deviceInfo,
        config: this.config,
        sessionId: this.sessionId
      })
      
      console.log('🚀 Performance Monitor initialized for iPad POS operations')
      console.log(`📱 Device: ${this.deviceInfo.model}, Session: ${this.sessionId}`)
      
    } catch (error) {
      console.error('Failed to initialize performance monitor:', error)
    }
  }

  /**
   * Start measuring a POS operation
   */
  startOperation(operationId: string, type: PerformanceEvent['type'], metadata: Record<string, any> = {}): void {
    if (!this.shouldSample()) return

    const startTime = performance.now()
    this.activeOperations.set(operationId, { 
      startTime, 
      metadata: { ...metadata, type } 
    })

    // Special handling for touch response tracking
    if (type === 'touch_response') {
      InteractionManager.runAfterInteractions(() => {
        const touchDelay = performance.now() - startTime
        if (touchDelay > this.config.alertThresholds.maxTouchResponseTime) {
          this.logEvent('touch_response', touchDelay, {
            operationId,
            ...metadata
          })
        }
      })
    }
  }

  /**
   * End measuring a POS operation
   */
  endOperation(operationId: string, additionalMetadata: Record<string, any> = {}): PerformanceEvent | null {
    if (!this.shouldSample()) return null

    const operation = this.activeOperations.get(operationId)
    if (!operation) {
      console.warn(`Performance Monitor: No active operation found for ${operationId}`)
      return null
    }

    const duration = performance.now() - operation.startTime
    this.activeOperations.delete(operationId)

    const metadata = { ...operation.metadata, ...additionalMetadata, operationId }
    const type = metadata.type as PerformanceEvent['type']
    
    return this.logEvent(type, duration, metadata)
  }

  /**
   * Measure POS operation with automatic timing
   */
  async measurePOSOperation<T>(
    operationName: string,
    operation: () => Promise<T>,
    metadata: Record<string, any> = {}
  ): Promise<T> {
    const operationId = `${operationName}_${Date.now()}`
    this.startOperation(operationId, 'pos_operation', { operationName, ...metadata })

    try {
      const result = await operation()
      this.endOperation(operationId, { success: true })
      return result
    } catch (error) {
      this.endOperation(operationId, { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      })
      throw error
    }
  }

  /**
   * Measure synchronous calculations (tax, totals, etc.)
   */
  measureCalculation<T>(
    calculationName: string,
    calculation: () => T,
    metadata: Record<string, any> = {}
  ): T {
    if (!this.shouldSample()) return calculation()

    const startTime = performance.now()
    
    try {
      const result = calculation()
      const duration = performance.now() - startTime
      
      this.logEvent('calculation', duration, {
        calculationName,
        success: true,
        ...metadata
      })
      
      return result
    } catch (error) {
      const duration = performance.now() - startTime
      
      this.logEvent('calculation', duration, {
        calculationName,
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        ...metadata
      })
      
      throw error
    }
  }

  /**
   * Measure navigation performance
   */
  measureNavigation(screenName: string, navigationPromise: Promise<any>): Promise<any> {
    const operationId = `navigation_${screenName}_${Date.now()}`
    this.startOperation(operationId, 'navigation', { screenName })

    return navigationPromise.then(
      (result) => {
        this.endOperation(operationId, { success: true })
        return result
      },
      (error) => {
        this.endOperation(operationId, { success: false, error: error.message })
        throw error
      }
    )
  }

  /**
   * Measure cache access performance
   */
  measureCacheAccess<T>(
    cacheKey: string,
    cacheOperation: () => T,
    metadata: Record<string, any> = {}
  ): T {
    if (!this.shouldSample()) return cacheOperation()

    const startTime = performance.now()
    
    try {
      const result = cacheOperation()
      const duration = performance.now() - startTime
      
      this.logEvent('cache_access', duration, {
        cacheKey,
        hit: result !== null && result !== undefined,
        ...metadata
      })

      // Update POS metrics for cache performance
      this.posMetrics.recordCacheAccess(cacheKey, duration, result !== null)
      
      return result
    } catch (error) {
      const duration = performance.now() - startTime
      
      this.logEvent('cache_access', duration, {
        cacheKey,
        hit: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        ...metadata
      })
      
      throw error
    }
  }

  /**
   * Log performance event with automatic threshold checking
   */
  private logEvent(
    type: PerformanceEvent['type'], 
    duration: number, 
    metadata: Record<string, any> = {}
  ): PerformanceEvent {
    const threshold = this.getThresholdForType(type)
    const exceededThreshold = duration > threshold
    const severity = this.calculateSeverity(type, duration, threshold)

    const event: PerformanceEvent = {
      id: `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      duration,
      timestamp: new Date(),
      metadata,
      threshold,
      exceededThreshold,
      severity
    }

    // Store event
    this.events.push(event)
    
    // Maintain history limit
    if (this.events.length > this.config.maxHistoryEntries) {
      this.events = this.events.slice(-this.config.maxHistoryEntries)
    }

    // Update specialized metrics
    this.updateMetrics(event)

    // Handle alerts and reporting
    if (exceededThreshold) {
      this.handlePerformanceViolation(event)
    }

    // Emit event for real-time monitoring
    DeviceEventEmitter.emit('performanceEvent', event)

    return event
  }

  /**
   * Get threshold for performance event type
   */
  private getThresholdForType(type: PerformanceEvent['type']): number {
    const thresholds = this.config.alertThresholds
    
    switch (type) {
      case 'cold_start': return thresholds.maxColdStartTime
      case 'navigation': return thresholds.maxNavigationTime
      case 'pos_operation': return thresholds.maxPOSOperationTime
      case 'touch_response': return thresholds.maxTouchResponseTime
      case 'cache_access': return thresholds.maxCacheLatency
      case 'network_request': return thresholds.maxNetworkLatency
      case 'calculation': return thresholds.maxTaxCalculationTime
      default: return 1000 // Default 1s threshold
    }
  }

  /**
   * Calculate severity based on threshold violation
   */
  private calculateSeverity(
    type: PerformanceEvent['type'], // Keep for future severity customization by type
    duration: number, 
    threshold: number
  ): PerformanceEvent['severity'] {
    // Temporarily suppress unused parameter warning
    void type
    if (duration <= threshold) {
      return 'info'
    } else if (duration <= threshold * 1.5) {
      return 'warning'
    } else {
      return 'critical'
    }
  }

  /**
   * Update specialized metrics systems
   */
  private updateMetrics(event: PerformanceEvent): void {
    // Update POS-specific metrics
    if (event.type === 'pos_operation') {
      this.posMetrics.recordOperation(
        event.metadata['operationName'] || 'unknown',
        event.duration,
        !event.exceededThreshold,
        event.metadata
      )
    }

    // Update memory profiler if memory-related
    if (event.metadata['memoryUsage']) {
      this.memoryProfiler.recordMemoryUsage(event.metadata['memoryUsage'])
    }
  }

  /**
   * Handle performance violations with alerts and optimization
   */
  private handlePerformanceViolation(event: PerformanceEvent): void {
    const violationMessage = `Performance violation: ${event.type} took ${event.duration.toFixed(2)}ms (threshold: ${event.threshold}ms)`
    
    if (event.severity === 'critical') {
      console.error(`🚨 CRITICAL: ${violationMessage}`, event.metadata)
      
      // Trigger automatic optimization for critical violations
      this.triggerOptimization(event)
      
    } else if (event.severity === 'warning') {
      console.warn(`⚠️ WARNING: ${violationMessage}`, event.metadata)
    }

    // Remote reporting for production monitoring
    if (this.config.enableRemoteReporting && this.config.reportingEndpoint) {
      this.reportViolation(event)
    }

    // Emit alert event
    DeviceEventEmitter.emit('performanceAlert', {
      event,
      sessionId: this.sessionId,
      deviceInfo: this.deviceInfo
    })
  }

  /**
   * Trigger automatic optimization based on violation type
   */
  private triggerOptimization(event: PerformanceEvent): void {
    switch (event.type) {
      case 'pos_operation':
        // Optimize POS operation caching
        this.posMetrics.optimizeOperationCache()
        break
        
      case 'navigation':
        // Preload next likely screen
        this.optimizeNavigation(event.metadata.screenName)
        break
        
      case 'cache_access':
        // Optimize cache strategy
        this.optimizeCacheStrategy(event.metadata.cacheKey)
        break
        
      default:
        // General memory optimization
        this.memoryProfiler.triggerOptimization()
    }
  }

  /**
   * Start frame rate monitoring optimized for 60fps target
   */
  private startFrameRateMonitoring(): void {
    let frameCount = 0
    let lastFrameTime = performance.now()
    let animationId: number

    const measureFrameRate = () => {
      frameCount++
      const currentTime = performance.now()
      
      // Calculate FPS every second
      if (currentTime - lastFrameTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastFrameTime))
        
        // Check frame rate threshold
        if (fps < this.config.alertThresholds.minFrameRate) {
          this.logEvent('navigation', 1000 / fps, {
            frameRate: fps,
            frameDrops: 60 - fps,
            type: 'frame_rate_drop'
          })
        }

        frameCount = 0
        lastFrameTime = currentTime
      }

      animationId = requestAnimationFrame(measureFrameRate)
    }

    animationId = requestAnimationFrame(measureFrameRate)

    this.frameRateMonitor = () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }

  /**
   * Start memory monitoring for sustained sessions
   */
  private startMemoryMonitoring(): void {
    const checkMemory = () => {
      const memoryUsage = this.memoryProfiler.getCurrentMemoryUsage()
      
      if (memoryUsage && memoryUsage > this.config.alertThresholds.maxMemoryUsage) {
        this.logEvent('pos_operation', memoryUsage, {
          type: 'memory_pressure',
          memoryUsage,
          threshold: this.config.alertThresholds.maxMemoryUsage
        })
      }
    }

    // Check memory every 30 seconds
    setInterval(checkMemory, 30000)
  }

  /**
   * Start network latency monitoring
   */
  private startNetworkMonitoring(): void {
    const checkNetworkLatency = async () => {
      const startTime = performance.now()
      
      try {
        // Ping Supabase endpoint
        await fetch('https://api.supabase.co/ping', { 
          method: 'HEAD',
          cache: 'no-cache'
        })
        
        const latency = performance.now() - startTime
        
        this.logEvent('network_request', latency, {
          endpoint: 'supabase_ping',
          type: 'latency_check'
        })
        
      } catch (error) {
        this.logEvent('network_request', 10000, {
          endpoint: 'supabase_ping',
          type: 'network_error',
          error: error instanceof Error ? error.message : 'Network failure'
        })
      }
    }

    // Check network every 2 minutes
    setInterval(checkNetworkLatency, 120000)
  }

  /**
   * Setup app state handlers for background optimization
   */
  private setupAppStateHandlers(): void {
    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'background') {
        this.handleAppBackground()
      } else if (nextAppState === 'active') {
        this.handleAppForeground()
      }
    }
    
    AppState.addEventListener('change', handleAppStateChange)
  }

  /**
   * Initialize performance observer for detailed timing
   */
  private initializePerformanceObserver(): void {
    try {
      if (typeof PerformanceObserver !== 'undefined') {
        this.performanceObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'measure') {
              this.logEvent('pos_operation', entry.duration, {
                name: entry.name,
                type: 'user_timing'
              })
            }
          }
        })

        this.performanceObserver.observe({ entryTypes: ['measure'] })
      }
    } catch (error) {
      console.warn('PerformanceObserver not available:', error)
    }
  }

  /**
   * Handle app going to background
   */
  private handleAppBackground(): void {
    // Save current session data
    this.saveSessionData()
    
    // Optimize memory usage
    this.memoryProfiler.performBackgroundOptimization()
    
    // Pause intensive monitoring
    if (this.frameRateMonitor) {
      this.frameRateMonitor()
    }
  }

  /**
   * Handle app returning to foreground
   */
  private handleAppForeground(): void {
    // Resume monitoring
    this.startFrameRateMonitoring()
    
    // Check for memory pressure after resume
    setTimeout(() => {
      const memoryUsage = this.memoryProfiler.getCurrentMemoryUsage()
      if (memoryUsage) {
        this.logEvent('cold_start', 0, {
          type: 'app_resume',
          memoryUsage
        })
      }
    }, 100)
  }

  /**
   * Get comprehensive performance summary
   */
  getPerformanceSummary(): PerformanceSummary {
    const now = new Date()
    const uptime = (now.getTime() - this.sessionStartTime.getTime()) / 1000
    const violations = this.events.filter(e => e.exceededThreshold).length
    const criticalViolations = this.events.filter(e => e.severity === 'critical').length
    
    const operationEvents = this.events.filter(e => e.type === 'pos_operation')
    const averageOperationTime = operationEvents.length > 0 
      ? operationEvents.reduce((sum, e) => sum + e.duration, 0) / operationEvents.length 
      : 0

    return {
      sessionId: this.sessionId,
      startTime: this.sessionStartTime,
      uptime,
      totalEvents: this.events.length,
      violations,
      criticalViolations,
      averageOperationTime,
      peakMemoryUsage: this.memoryProfiler.getPeakMemoryUsage(),
      averageFrameRate: this.calculateAverageFrameRate(),
      networkLatency: this.calculateAverageNetworkLatency(),
      cacheHitRate: this.posMetrics.getCacheHitRate(),
      deviceInfo: this.deviceInfo
    }
  }

  /**
   * Get optimization recommendations based on performance data
   */
  getOptimizationRecommendations(): string[] {
    const recommendations: string[] = []
    const violations = this.events.filter(e => e.exceededThreshold)

    // Analyze violation patterns
    const violationsByType = violations.reduce((acc, v) => {
      acc[v.type] = (acc[v.type] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    // Generate recommendations
    if (violationsByType.pos_operation > 5) {
      recommendations.push('Consider optimizing POS operation caching and database queries')
    }

    if (violationsByType.navigation > 3) {
      recommendations.push('Implement navigation preloading and reduce component complexity')
    }

    if (violationsByType.cache_access > 10) {
      recommendations.push('Optimize cache strategy and increase cache size limits')
    }

    if (this.memoryProfiler.getPeakMemoryUsage() > 150) {
      recommendations.push('Implement aggressive memory cleanup during idle periods')
    }

    if (this.calculateAverageFrameRate() < 50) {
      recommendations.push('Optimize animations and reduce main thread blocking operations')
    }

    return recommendations
  }

  /**
   * Detect device information for optimization context
   */
  private detectDeviceInfo(): DeviceInfo {
    try {
      const { Dimensions } = require('react-native')
      const { width, height } = Dimensions.get('screen')
    
      return {
        model: 'iPad', // Will be detected from device info in production
        osVersion: '17.0', // Will be detected from device info
        screenSize: { width, height },
        availableMemory: 0, // Will be detected from device capabilities
        isLowPowerMode: false // Will be detected from battery state
      }
    } catch (error) {
      console.warn('Failed to detect device info:', error)
      return {
        model: 'Unknown',
        osVersion: 'Unknown',
        screenSize: { width: 768, height: 1024 },
        availableMemory: 0,
        isLowPowerMode: false
      }
    }
  }

  /**
   * Calculate average frame rate from events
   */
  private calculateAverageFrameRate(): number {
    const frameEvents = this.events.filter(e => e.metadata.frameRate)
    if (frameEvents.length === 0) return 60
    
    return frameEvents.reduce((sum, e) => sum + e.metadata.frameRate, 0) / frameEvents.length
  }

  /**
   * Calculate average network latency
   */
  private calculateAverageNetworkLatency(): number {
    const networkEvents = this.events.filter(e => e.type === 'network_request')
    if (networkEvents.length === 0) return 0
    
    return networkEvents.reduce((sum, e) => sum + e.duration, 0) / networkEvents.length
  }

  /**
   * Determine if event should be sampled based on configuration
   */
  private shouldSample(): boolean {
    return Math.random() < this.config.sampleRate
  }

  /**
   * Optimize navigation preloading
   */
  private optimizeNavigation(screenName: string): void {
    // Implementation would preload likely next screens
    console.log(`Optimizing navigation for ${screenName}`)
  }

  /**
   * Optimize cache strategy
   */
  private optimizeCacheStrategy(cacheKey: string): void {
    // Implementation would adjust cache parameters
    console.log(`Optimizing cache strategy for ${cacheKey}`)
  }

  /**
   * Load previous session history for trend analysis
   */
  private async loadSessionHistory(): Promise<void> {
    try {
      const historyData = await AsyncStorage.getItem('performance_session_history')
      if (historyData) {
        const history = JSON.parse(historyData)
        // Process historical data for trend analysis
        console.log('Loaded performance history:', history.sessionCount || 0, 'sessions')
      }
    } catch (error) {
      console.warn('Failed to load session history:', error)
    }
  }

  /**
   * Save current session data
   */
  private async saveSessionData(): Promise<void> {
    try {
      const sessionData = {
        sessionId: this.sessionId,
        summary: this.getPerformanceSummary(),
        violations: this.events.filter(e => e.exceededThreshold),
        recommendations: this.getOptimizationRecommendations(),
        timestamp: new Date()
      }

      await AsyncStorage.setItem(`performance_session_${this.sessionId}`, JSON.stringify(sessionData))
    } catch (error) {
      console.warn('Failed to save session data:', error)
    }
  }

  /**
   * Report violation to remote monitoring system
   */
  private async reportViolation(event: PerformanceEvent): Promise<void> {
    if (!this.config.reportingEndpoint) return

    try {
      const reportData = {
        sessionId: this.sessionId,
        event,
        deviceInfo: this.deviceInfo,
        salonId: this.config.salonId,
        staffId: this.config.staffId,
        timestamp: new Date()
      }

      // Non-blocking remote report
      fetch(this.config.reportingEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reportData)
      }).catch(reportError => {
        console.warn('Failed to report performance violation:', reportError)
      })
    } catch (error) {
      console.warn('Error creating violation report:', error)
    }
  }

  /**
   * Cleanup and shutdown monitoring
   */
  destroy(): void {
    if (this.frameRateMonitor) {
      this.frameRateMonitor()
    }

    if (this.performanceObserver) {
      this.performanceObserver.disconnect()
    }

    this.saveSessionData()
    this._isMonitoring = false
    
    console.log('Performance monitor destroyed')
  }
}

// Export singleton instance for global use
export const performanceMonitor = new PerformanceMonitor()

// Export types
export type { 
  PerformanceConfig, 
  PerformanceThresholds, 
  PerformanceEvent, 
  PerformanceSummary,
  DeviceInfo 
}