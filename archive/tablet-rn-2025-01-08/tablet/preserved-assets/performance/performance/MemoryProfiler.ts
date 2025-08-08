/**
 * Memory Profiler - iPad POS Memory Management
 * Specialized for 8+ hour salon sessions on iPad 9th/10th generation
 * 
 * Key Objectives:
 * - Maintain <180MB memory usage during extended salon sessions
 * - Detect and prevent memory leaks early
 * - Optimize garbage collection timing
 * - Provide memory pressure alerts and automatic cleanup
 * 
 * Week 4 POS Core Integration
 */

import { AppState, DeviceEventEmitter } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'

interface MemoryProfilerConfig {
  maxMemoryThreshold: number      // 180MB for iPad optimization
  leakDetectionWindow: number     // Time window for leak detection (ms)
  samplingInterval: number        // Memory sampling frequency (ms)
  alertThreshold: number          // Memory pressure alert level (MB)
  sessionId: string               // Session identifier
  enableBackgroundOptimization: boolean
}

interface MemorySnapshot {
  timestamp: Date
  usedMemory: number              // MB
  totalMemory: number             // MB
  heapUsed: number               // MB
  heapTotal: number              // MB
  external: number               // MB
  arrayBuffers: number           // MB
  sessionUptime: number          // seconds
}

interface MemoryLeak {
  detectedAt: Date
  growthRate: number             // MB per hour
  timeWindow: number             // Detection window (ms)
  startMemory: number            // MB
  endMemory: number              // MB
  severity: 'low' | 'medium' | 'high' | 'critical'
  components: string[]           // Suspected components
}

interface MemoryPressureEvent {
  timestamp: Date
  memoryUsage: number            // MB
  threshold: number              // MB
  severity: 'warning' | 'critical'
  triggerSource: string
  actionsTriggered: string[]
}

interface MemoryOptimizationAction {
  action: string
  priority: 'low' | 'medium' | 'high' | 'critical'
  memoryFreed: number            // MB
  executedAt: Date
  success: boolean
  duration: number               // ms
}

interface MemoryReport {
  sessionId: string
  sessionDuration: number        // hours
  peakMemoryUsage: number        // MB
  averageMemoryUsage: number     // MB
  memoryLeaks: MemoryLeak[]
  pressureEvents: MemoryPressureEvent[]
  optimizationActions: MemoryOptimizationAction[]
  currentSnapshot: MemorySnapshot
  recommendations: string[]
}

const DEFAULT_CONFIG: MemoryProfilerConfig = {
  maxMemoryThreshold: 180,       // Conservative for 8+ hour sessions
  leakDetectionWindow: 300000,   // 5 minutes
  samplingInterval: 30000,       // 30 seconds
  alertThreshold: 150,           // Alert at 150MB (30MB buffer)
  sessionId: '',
  enableBackgroundOptimization: true
}

/**
 * Advanced Memory Profiler for iPad POS Long-running Sessions
 * Provides real-time memory monitoring, leak detection, and automatic optimization
 */
export class MemoryProfiler {
  private config: MemoryProfilerConfig
  private snapshots: MemorySnapshot[] = []
  private leaks: MemoryLeak[] = []
  private pressureEvents: MemoryPressureEvent[] = []
  private optimizationActions: MemoryOptimizationAction[] = []
  private isMonitoring = false
  private samplingTimer?: NodeJS.Timeout
  private leakDetectionTimer?: NodeJS.Timeout
  private sessionStartTime: Date
  private lastGCTime: Date
  private peakMemoryUsage = 0
  private pressureHandlers = new Set<(event: MemoryPressureEvent) => void>()

  constructor(config: Partial<MemoryProfilerConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.sessionStartTime = new Date()
    this.lastGCTime = new Date()
    
    this.initializeMonitoring()
  }

  /**
   * Initialize memory monitoring systems
   */
  private async initializeMonitoring(): Promise<void> {
    try {
      // Load previous session data for baseline
      await this.loadSessionBaseline()
      
      // Start monitoring systems
      this.startMemorySampling()
      this.startLeakDetection()
      this.setupAppStateHandlers()
      this.setupMemoryWarnings()
      
      this.isMonitoring = true
      
      // Take initial snapshot
      const initialSnapshot = this.takeMemorySnapshot()
      console.log('📊 Memory Profiler initialized')
      console.log(`💾 Initial memory: ${initialSnapshot.usedMemory.toFixed(1)}MB`)
      console.log(`🎯 Target maximum: ${this.config.maxMemoryThreshold}MB`)
      
    } catch (error) {
      console.error('Failed to initialize memory profiler:', error)
    }
  }

  /**
   * Take a comprehensive memory snapshot
   */
  takeMemorySnapshot(): MemorySnapshot {
    const memoryInfo = this.getMemoryInfo()
    const sessionUptime = (Date.now() - this.sessionStartTime.getTime()) / 1000
    
    const snapshot: MemorySnapshot = {
      timestamp: new Date(),
      usedMemory: memoryInfo.used,
      totalMemory: memoryInfo.total,
      heapUsed: memoryInfo.heapUsed,
      heapTotal: memoryInfo.heapTotal,
      external: memoryInfo.external,
      arrayBuffers: memoryInfo.arrayBuffers,
      sessionUptime
    }

    // Update peak memory tracking
    if (snapshot.usedMemory > this.peakMemoryUsage) {
      this.peakMemoryUsage = snapshot.usedMemory
    }

    // Store snapshot
    this.snapshots.push(snapshot)
    
    // Maintain snapshot history (keep last 2 hours of data)
    const maxSnapshots = Math.floor((2 * 60 * 60 * 1000) / this.config.samplingInterval)
    if (this.snapshots.length > maxSnapshots) {
      this.snapshots = this.snapshots.slice(-maxSnapshots)
    }

    // Check for memory pressure
    this.checkMemoryPressure(snapshot)

    return snapshot
  }

  /**
   * Start continuous memory sampling
   */
  private startMemorySampling(): void {
    this.samplingTimer = setInterval(() => {
      if (this.isMonitoring) {
        this.takeMemorySnapshot()
      }
    }, this.config.samplingInterval)
  }

  /**
   * Start memory leak detection
   */
  private startLeakDetection(): void {
    this.leakDetectionTimer = setInterval(() => {
      if (this.isMonitoring) {
        this.detectMemoryLeaks()
      }
    }, this.config.leakDetectionWindow)
  }

  /**
   * Detect memory leaks using trend analysis
   */
  private detectMemoryLeaks(): void {
    if (this.snapshots.length < 10) return // Need sufficient data

    const windowStart = Date.now() - this.config.leakDetectionWindow
    const windowSnapshots = this.snapshots.filter(s => s.timestamp.getTime() > windowStart)
    
    if (windowSnapshots.length < 5) return

    // Calculate memory growth rate
    const firstSnapshot = windowSnapshots[0]
    const lastSnapshot = windowSnapshots[windowSnapshots.length - 1]
    const timeDiff = lastSnapshot.timestamp.getTime() - firstSnapshot.timestamp.getTime()
    const memoryDiff = lastSnapshot.usedMemory - firstSnapshot.usedMemory
    const growthRate = (memoryDiff / (timeDiff / (1000 * 60 * 60))) // MB per hour

    // Detect concerning growth patterns
    if (growthRate > 2.0) { // More than 2MB/hour growth
      const severity = this.calculateLeakSeverity(growthRate, lastSnapshot.usedMemory)
      
      const leak: MemoryLeak = {
        detectedAt: new Date(),
        growthRate,
        timeWindow: this.config.leakDetectionWindow,
        startMemory: firstSnapshot.usedMemory,
        endMemory: lastSnapshot.usedMemory,
        severity,
        components: this.identifySuspectedComponents(windowSnapshots)
      }

      this.leaks.push(leak)
      
      console.warn(`🚨 Memory leak detected: ${growthRate.toFixed(2)}MB/hour growth`)
      console.warn(`📈 Usage increased from ${firstSnapshot.usedMemory.toFixed(1)}MB to ${lastSnapshot.usedMemory.toFixed(1)}MB`)
      
      // Emit leak event
      DeviceEventEmitter.emit('memoryLeakDetected', leak)
      
      // Trigger automatic optimization for high severity leaks
      if (severity === 'high' || severity === 'critical') {
        this.triggerOptimization('leak_detected', 'high')
      }
    }
  }

  /**
   * Calculate leak severity based on growth rate and current usage
   */
  private calculateLeakSeverity(growthRate: number, currentUsage: number): MemoryLeak['severity'] {
    const usageRatio = currentUsage / this.config.maxMemoryThreshold
    
    if (growthRate > 10 || usageRatio > 0.9) {
      return 'critical'
    } else if (growthRate > 5 || usageRatio > 0.8) {
      return 'high'
    } else if (growthRate > 3 || usageRatio > 0.7) {
      return 'medium'
    } else {
      return 'low'
    }
  }

  /**
   * Identify suspected components causing memory leaks
   */
  private identifySuspectedComponents(snapshots: MemorySnapshot[]): string[] {
    // This would integrate with component tracking in a real implementation
    // For now, return common culprits based on memory patterns
    const suspects: string[] = []
    
    const avgHeapGrowth = snapshots.reduce((sum, s, i) => {
      if (i === 0) return 0
      return sum + (s.heapUsed - snapshots[i - 1].heapUsed)
    }, 0) / (snapshots.length - 1)

    const avgExternalGrowth = snapshots.reduce((sum, s, i) => {
      if (i === 0) return 0
      return sum + (s.external - snapshots[i - 1].external)
    }, 0) / (snapshots.length - 1)

    if (avgHeapGrowth > 2) {
      suspects.push('JavaScript heap (closures, event listeners)')
    }
    
    if (avgExternalGrowth > 1) {
      suspects.push('External resources (images, network buffers)')
    }

    return suspects
  }

  /**
   * Check for memory pressure and trigger alerts
   */
  private checkMemoryPressure(snapshot: MemorySnapshot): void {
    const usageRatio = snapshot.usedMemory / this.config.maxMemoryThreshold
    
    if (snapshot.usedMemory > this.config.alertThreshold) {
      const severity = snapshot.usedMemory > this.config.maxMemoryThreshold ? 'critical' : 'warning'
      
      const pressureEvent: MemoryPressureEvent = {
        timestamp: new Date(),
        memoryUsage: snapshot.usedMemory,
        threshold: this.config.alertThreshold,
        severity,
        triggerSource: 'memory_sampling',
        actionsTriggered: []
      }

      // Determine optimization actions based on severity
      const optimizationLevel = severity === 'critical' ? 'critical' : 
                                usageRatio > 0.85 ? 'high' : 'medium'

      // Trigger optimization
      const actions = this.triggerOptimization('memory_pressure', optimizationLevel)
      pressureEvent.actionsTriggered = actions

      this.pressureEvents.push(pressureEvent)
      
      // Notify pressure handlers
      this.pressureHandlers.forEach(handler => handler(pressureEvent))
      
      // Emit pressure event
      DeviceEventEmitter.emit('memoryPressure', pressureEvent)
      
      console.warn(`⚠️ Memory pressure: ${snapshot.usedMemory.toFixed(1)}MB (${(usageRatio * 100).toFixed(1)}% of limit)`)
    }
  }

  /**
   * Trigger memory optimization with different intensity levels
   */
  triggerOptimization(
    triggerSource: string, 
    priority: MemoryOptimizationAction['priority']
  ): string[] {
    const actions: string[] = []
    const startTime = performance.now()
    const memoryBefore = this.getCurrentMemoryUsage()

    try {
      // Level 1: Light optimization (always safe)
      if (priority === 'low' || priority === 'medium' || priority === 'high' || priority === 'critical') {
        this.clearExpiredCaches()
        actions.push('cleared_expired_caches')
        
        this.optimizeImageCache()
        actions.push('optimized_image_cache')
      }

      // Level 2: Moderate optimization
      if (priority === 'medium' || priority === 'high' || priority === 'critical') {
        this.clearLowPriorityData()
        actions.push('cleared_low_priority_data')
        
        this.compactDataStructures()
        actions.push('compacted_data_structures')
      }

      // Level 3: Aggressive optimization
      if (priority === 'high' || priority === 'critical') {
        this.forceGarbageCollection()
        actions.push('forced_garbage_collection')
        
        this.clearMediumPriorityData()
        actions.push('cleared_medium_priority_data')
      }

      // Level 4: Critical optimization (last resort)
      if (priority === 'critical') {
        this.performCriticalCleanup()
        actions.push('critical_cleanup')
        
        this.notifyComponentsToOptimize()
        actions.push('notified_components')
      }

      const duration = performance.now() - startTime
      const memoryAfter = this.getCurrentMemoryUsage()
      const memoryFreed = Math.max(0, memoryBefore - memoryAfter)

      // Record optimization action
      const optimizationAction: MemoryOptimizationAction = {
        action: actions.join(', '),
        priority,
        memoryFreed,
        executedAt: new Date(),
        success: true,
        duration
      }

      this.optimizationActions.push(optimizationAction)
      
      console.log(`🧹 Memory optimization completed: ${memoryFreed.toFixed(1)}MB freed in ${duration.toFixed(0)}ms`)
      
      // Emit optimization event
      DeviceEventEmitter.emit('memoryOptimized', optimizationAction)

    } catch (error) {
      const duration = performance.now() - startTime
      
      const failedAction: MemoryOptimizationAction = {
        action: `FAILED: ${actions.join(', ')}`,
        priority,
        memoryFreed: 0,
        executedAt: new Date(),
        success: false,
        duration
      }

      this.optimizationActions.push(failedAction)
      console.error('Memory optimization failed:', error)
    }

    return actions
  }

  /**
   * Clear expired caches (safe operation)
   */
  private clearExpiredCaches(): void {
    // Implementation would clear expired cache entries
    // This is a placeholder for the actual cache management
    if (global.gc) {
      setTimeout(() => global.gc(), 100)
    }
  }

  /**
   * Optimize image cache by removing least recently used images
   */
  private optimizeImageCache(): void {
    // Implementation would optimize image cache
    // This is a placeholder for actual image cache management
    DeviceEventEmitter.emit('optimizeImageCache', { priority: 'medium' })
  }

  /**
   * Clear low priority data (safe)
   */
  private clearLowPriorityData(): void {
    // Implementation would clear low priority cached data
    DeviceEventEmitter.emit('clearLowPriorityData')
  }

  /**
   * Compact data structures to reduce memory fragmentation
   */
  private compactDataStructures(): void {
    // Implementation would compact arrays and objects
    // This is a placeholder for actual data structure optimization
  }

  /**
   * Force garbage collection if available
   */
  private forceGarbageCollection(): void {
    if (global.gc) {
      global.gc()
      this.lastGCTime = new Date()
    }
  }

  /**
   * Clear medium priority data (moderate impact)
   */
  private clearMediumPriorityData(): void {
    DeviceEventEmitter.emit('clearMediumPriorityData')
  }

  /**
   * Perform critical cleanup (high impact)
   */
  private performCriticalCleanup(): void {
    DeviceEventEmitter.emit('performCriticalCleanup')
  }

  /**
   * Notify components to optimize their memory usage
   */
  private notifyComponentsToOptimize(): void {
    DeviceEventEmitter.emit('componentMemoryOptimization', { priority: 'critical' })
  }

  /**
   * Setup app state handlers for background optimization
   */
  private setupAppStateHandlers(): void {
    AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        this.performBackgroundOptimization()
      }
    })
  }

  /**
   * Setup memory warning handlers
   */
  private setupMemoryWarnings(): void {
    // Listen for system memory warnings (iOS specific)
    DeviceEventEmitter.addListener('memoryWarning', () => {
      console.warn('🚨 System memory warning received')
      this.triggerOptimization('system_warning', 'critical')
    })
  }

  /**
   * Perform background optimization when app is backgrounded
   */
  performBackgroundOptimization(): void {
    console.log('🌙 Performing background memory optimization')
    
    // More aggressive cleanup when app is not visible
    this.triggerOptimization('background', 'high')
    
    // Save current state
    this.saveMemoryReport()
  }

  /**
   * Get current memory usage information
   */
  getCurrentMemoryUsage(): number {
    const memoryInfo = this.getMemoryInfo()
    return memoryInfo.used
  }

  /**
   * Get peak memory usage for the session
   */
  getPeakMemoryUsage(): number {
    return this.peakMemoryUsage
  }

  /**
   * Get detailed memory information
   */
  private getMemoryInfo(): {
    used: number
    total: number
    heapUsed: number
    heapTotal: number
    external: number
    arrayBuffers: number
  } {
    if ('memory' in performance) {
      const memoryInfo = (performance as any).memory
      return {
        used: memoryInfo.usedJSHeapSize / (1024 * 1024),
        total: memoryInfo.totalJSHeapSize / (1024 * 1024),
        heapUsed: memoryInfo.usedJSHeapSize / (1024 * 1024),
        heapTotal: memoryInfo.totalJSHeapSize / (1024 * 1024),
        external: 0, // Not available in performance.memory
        arrayBuffers: 0 // Not available in performance.memory
      }
    }
    
    // Fallback if performance.memory is not available
    return {
      used: 0,
      total: 0,
      heapUsed: 0,
      heapTotal: 0,
      external: 0,
      arrayBuffers: 0
    }
  }

  /**
   * Record memory usage manually (for external tracking)
   */
  recordMemoryUsage(memoryUsage: number): void {
    if (memoryUsage > this.peakMemoryUsage) {
      this.peakMemoryUsage = memoryUsage
    }
  }

  /**
   * Add memory pressure handler
   */
  onMemoryPressure(handler: (event: MemoryPressureEvent) => void): () => void {
    this.pressureHandlers.add(handler)
    
    return () => {
      this.pressureHandlers.delete(handler)
    }
  }

  /**
   * Generate comprehensive memory report
   */
  generateMemoryReport(): MemoryReport {
    const sessionDuration = (Date.now() - this.sessionStartTime.getTime()) / (1000 * 60 * 60)
    const averageMemoryUsage = this.snapshots.length > 0 
      ? this.snapshots.reduce((sum, s) => sum + s.usedMemory, 0) / this.snapshots.length 
      : 0

    const recommendations = this.generateRecommendations()

    return {
      sessionId: this.config.sessionId,
      sessionDuration,
      peakMemoryUsage: this.peakMemoryUsage,
      averageMemoryUsage,
      memoryLeaks: [...this.leaks],
      pressureEvents: [...this.pressureEvents],
      optimizationActions: [...this.optimizationActions],
      currentSnapshot: this.takeMemorySnapshot(),
      recommendations
    }
  }

  /**
   * Generate optimization recommendations
   */
  private generateRecommendations(): string[] {
    const recommendations: string[] = []
    
    if (this.peakMemoryUsage > this.config.maxMemoryThreshold * 0.9) {
      recommendations.push('Consider implementing more aggressive background cleanup')
    }
    
    if (this.leaks.length > 0) {
      recommendations.push('Investigate memory leaks in identified components')
    }
    
    if (this.pressureEvents.length > 5) {
      recommendations.push('Review memory allocation patterns and implement lazy loading')
    }
    
    const failedOptimizations = this.optimizationActions.filter(a => !a.success).length
    if (failedOptimizations > 0) {
      recommendations.push('Review failed optimization attempts and improve error handling')
    }

    return recommendations
  }

  /**
   * Load session baseline from previous runs
   */
  private async loadSessionBaseline(): Promise<void> {
    try {
      const baselineData = await AsyncStorage.getItem('memory_profiler_baseline')
      if (baselineData) {
        const baseline = JSON.parse(baselineData)
        console.log('📊 Loaded memory baseline:', baseline.averageUsage?.toFixed(1), 'MB')
      }
    } catch (error) {
      console.warn('Failed to load memory baseline:', error)
    }
  }

  /**
   * Save memory report to storage
   */
  private async saveMemoryReport(): Promise<void> {
    try {
      const report = this.generateMemoryReport()
      await AsyncStorage.setItem(
        `memory_report_${this.config.sessionId}`, 
        JSON.stringify(report)
      )
    } catch (error) {
      console.warn('Failed to save memory report:', error)
    }
  }

  /**
   * Cleanup and shutdown profiler
   */
  destroy(): void {
    this.isMonitoring = false
    
    if (this.samplingTimer) {
      clearInterval(this.samplingTimer)
    }
    
    if (this.leakDetectionTimer) {
      clearInterval(this.leakDetectionTimer)
    }
    
    this.saveMemoryReport()
    
    console.log('📊 Memory profiler destroyed')
  }
}

// Export singleton instance for global use
export const memoryProfiler = new MemoryProfiler()

// Export types
export type { 
  MemoryProfilerConfig, 
  MemorySnapshot, 
  MemoryLeak,
  MemoryPressureEvent,
  MemoryOptimizationAction,
  MemoryReport 
}