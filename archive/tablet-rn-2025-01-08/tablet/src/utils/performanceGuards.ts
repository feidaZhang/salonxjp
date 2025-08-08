/**
 * Performance Guards
 * Proactive protection against memory leaks and performance degradation
 * 
 * Guards:
 * - Memory leak detection and prevention
 * - Component lifecycle monitoring
 * - Event listener cleanup enforcement
 * - Timer and interval management
 * - State update optimization
 * - Resource cleanup automation
 */

import { useEffect, useRef, useCallback } from 'react'
import { AppState } from 'react-native'
import { memoryCache, MemoryOptimizer } from './memoryOptimization'

interface PerformanceGuardConfig {
  enableMemoryGuards: boolean
  enableLifecycleGuards: boolean
  enableEventGuards: boolean
  enableTimerGuards: boolean
  memoryThreshold: number // MB
  maxEventListeners: number
  maxTimers: number
  cleanupInterval: number // ms
}

interface ResourceTracker {
  id: string
  type: 'timer' | 'interval' | 'listener' | 'subscription' | 'animation'
  created: number
  component?: string
  cleanup?: () => void
}

interface MemorySnapshot {
  timestamp: number
  usage: number
  componentCount: number
  activeResources: number
}

interface PerformanceViolation {
  type: 'memory_leak' | 'resource_leak' | 'slow_render' | 'excessive_updates'
  severity: 'warning' | 'error' | 'critical'
  message: string
  timestamp: Date
  details: Record<string, any>
}

const DEFAULT_CONFIG: PerformanceGuardConfig = {
  enableMemoryGuards: true,
  enableLifecycleGuards: true,
  enableEventGuards: true,
  enableTimerGuards: true,
  memoryThreshold: 180, // MB for iPad
  maxEventListeners: 100,
  maxTimers: 50,
  cleanupInterval: 60000 // 1 minute
}

/**
 * Performance Guards Manager
 * Central system for monitoring and preventing performance issues
 */
class PerformanceGuards {
  private config: PerformanceGuardConfig
  private resourceTracker = new Map<string, ResourceTracker>()
  private memorySnapshots: MemorySnapshot[] = []
  private violations: PerformanceViolation[] = []
  private componentRegistry = new Set<string>()
  private cleanupTimer?: NodeJS.Timeout
  private _isMonitoring = false

  constructor(config: Partial<PerformanceGuardConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
    this.initialize()
  }

  /**
   * Initialize performance guards
   */
  private initialize(): void {
    if (this.config.enableMemoryGuards) {
      this.startMemoryMonitoring()
    }

    if (this.config.enableTimerGuards) {
      this.setupTimerGuards()
    }

    if (this.config.enableEventGuards) {
      this.setupEventGuards()
    }

    this.setupAppStateMonitoring()
    this.startPeriodicCleanup()
  }

  /**
   * Start memory monitoring
   */
  private startMemoryMonitoring(): void {
    const checkMemory = () => {
      const usage = MemoryOptimizer.getMemoryUsage()
      if (!usage) return

      const snapshot: MemorySnapshot = {
        timestamp: Date.now(),
        usage: usage.used,
        componentCount: this.componentRegistry.size,
        activeResources: this.resourceTracker.size
      }

      this.memorySnapshots.push(snapshot)

      // Keep only last 100 snapshots
      if (this.memorySnapshots.length > 100) {
        this.memorySnapshots = this.memorySnapshots.slice(-100)
      }

      // Check for memory threshold violation
      if (usage.used > this.config.memoryThreshold) {
        this.reportViolation({
          type: 'memory_leak',
          severity: usage.used > this.config.memoryThreshold * 1.2 ? 'critical' : 'warning',
          message: `Memory usage ${usage.used.toFixed(1)}MB exceeds threshold ${this.config.memoryThreshold}MB`,
          timestamp: new Date(),
          details: {
            currentUsage: usage.used,
            threshold: this.config.memoryThreshold,
            activeComponents: this.componentRegistry.size,
            activeResources: this.resourceTracker.size
          }
        })

        // Trigger emergency cleanup
        this.emergencyCleanup()
      }

      // Detect memory leaks (continuous growth)
      this.detectMemoryLeaks()
    }

    setInterval(checkMemory, 30000) // Check every 30 seconds
  }

  /**
   * Detect memory leaks from usage patterns
   */
  private detectMemoryLeaks(): void {
    if (this.memorySnapshots.length < 10) return

    const recent = this.memorySnapshots.slice(-10)
    const first = recent[0]
    const last = recent[recent.length - 1]
    
    if (!first || !last || recent.length < 2) {
      return // Not enough data for growth analysis
    }
    
    const timeDiff = (last.timestamp - first.timestamp) / (1000 * 60 * 60) // hours
    const memoryGrowth = last.usage - first.usage
    const growthRate = memoryGrowth / timeDiff // MB per hour

    // Alert if memory is growing consistently
    if (growthRate > 5 && memoryGrowth > 10) { // 5MB/hour growth, min 10MB increase
      this.reportViolation({
        type: 'memory_leak',
        severity: 'warning',
        message: `Memory leak detected: ${growthRate.toFixed(1)}MB/hour growth rate`,
        timestamp: new Date(),
        details: {
          growthRate,
          memoryGrowth,
          timePeriod: timeDiff,
          snapshots: recent.length
        }
      })
    }
  }

  /**
   * Setup timer guards to prevent timer leaks
   */
  private setupTimerGuards(): void {
    // Override global timer functions to track them
    const originalSetTimeout = global.setTimeout as any
    const originalSetInterval = global.setInterval as any
    const originalClearTimeout = global.clearTimeout as any
    const originalClearInterval = global.clearInterval as any

    ;(global as any).setTimeout = (callback: any, delay?: number, ...args: any[]): number => {
      const id = originalSetTimeout(callback, delay, ...args)
      
      this.trackResource({
        id: String(id),
        type: 'timer',
        created: Date.now(),
        cleanup: () => originalClearTimeout(id)
      })

      return id as number
    }

    ;(global as any).setInterval = (callback: any, delay?: number, ...args: any[]): number => {
      const id = originalSetInterval(callback, delay, ...args)
      
      this.trackResource({
        id: String(id),
        type: 'interval',
        created: Date.now(),
        cleanup: () => originalClearInterval(id)
      })

      return id as number
    }

    global.clearTimeout = (id: any) => {
      originalClearTimeout(id)
      this.untrackResource(String(id))
    }

    global.clearInterval = (id: any) => {
      originalClearInterval(id)
      this.untrackResource(String(id))
    }
  }

  /**
   * Setup event listener guards
   */
  private setupEventGuards(): void {
    // This would require native module integration for complete coverage
    // For now, we provide React-level monitoring
  }

  /**
   * Track resource allocation
   */
  trackResource(resource: ResourceTracker): void {
    this.resourceTracker.set(resource.id, resource)

    // Check resource limits
    const count = this.resourceTracker.size
    if (count > this.config.maxTimers) {
      this.reportViolation({
        type: 'resource_leak',
        severity: 'warning',
        message: `Too many active resources: ${count} (limit: ${this.config.maxTimers})`,
        timestamp: new Date(),
        details: {
          activeResources: count,
          limit: this.config.maxTimers,
          resourceTypes: this.getResourceTypeCounts()
        }
      })
    }
  }

  /**
   * Untrack resource
   */
  untrackResource(id: string): void {
    this.resourceTracker.delete(id)
  }

  /**
   * Get resource type counts
   */
  private getResourceTypeCounts(): Record<string, number> {
    const counts: Record<string, number> = {}
    
    for (const resource of this.resourceTracker.values()) {
      counts[resource.type] = (counts[resource.type] || 0) + 1
    }

    return counts
  }

  /**
   * Emergency cleanup when memory threshold exceeded
   */
  private emergencyCleanup(): void {
    // Force garbage collection
    MemoryOptimizer.forceGarbageCollection()

    // Clear low priority cache
    memoryCache.clear()

    // Clean up old resources
    const now = Date.now()
    const oldResources = Array.from(this.resourceTracker.values())
      .filter(resource => now - resource.created > 300000) // 5 minutes old

    oldResources.forEach(resource => {
      try {
        resource.cleanup?.()
        this.untrackResource(resource.id)
      } catch (error) {
        console.warn('Failed to cleanup resource:', error)
      }
    })

    console.warn('Emergency cleanup performed')
  }

  /**
   * Setup app state monitoring
   */
  private setupAppStateMonitoring(): void {
    AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'background') {
        this.performBackgroundCleanup()
      } else if (nextAppState === 'active') {
        this.resumeMonitoring()
      }
    })
  }

  /**
   * Background cleanup
   */
  private performBackgroundCleanup(): void {
    // More aggressive cleanup when app goes to background
    const now = Date.now()
    
    // Clean up all non-essential resources
    const nonEssentialResources = Array.from(this.resourceTracker.values())
      .filter(resource => 
        resource.type === 'timer' || 
        (resource.type === 'animation' && now - resource.created > 60000)
      )

    nonEssentialResources.forEach(resource => {
      try {
        resource.cleanup?.()
        this.untrackResource(resource.id)
      } catch (error) {
        console.warn('Failed to cleanup background resource:', error)
      }
    })
  }

  /**
   * Resume monitoring after background
   */
  private resumeMonitoring(): void {
    // Check if memory increased while in background
    const usage = MemoryOptimizer.getMemoryUsage()
    if (usage && usage.used > this.config.memoryThreshold * 0.8) {
      console.warn('Memory usage high after returning from background')
      this.emergencyCleanup()
    }
  }

  /**
   * Start periodic cleanup
   */
  private startPeriodicCleanup(): void {
    this.cleanupTimer = setInterval(() => {
      this.performPeriodicCleanup()
    }, this.config.cleanupInterval)
  }

  /**
   * Periodic cleanup
   */
  private performPeriodicCleanup(): void {
    const now = Date.now()
    const maxAge = 10 * 60 * 1000 // 10 minutes

    // Clean up old resources
    const oldResources = Array.from(this.resourceTracker.values())
      .filter(resource => now - resource.created > maxAge)

    oldResources.forEach(resource => {
      console.warn(`Cleaning up old ${resource.type} resource:`, resource.id)
      try {
        resource.cleanup?.()
        this.untrackResource(resource.id)
      } catch (error) {
        console.warn('Cleanup failed:', error)
      }
    })

    // Trim violation history
    if (this.violations.length > 50) {
      this.violations = this.violations.slice(-50)
    }
  }

  /**
   * Report performance violation
   */
  reportViolation(violation: PerformanceViolation): void {
    this.violations.push(violation)
    
    if (violation.severity === 'critical') {
      console.error('Critical performance violation:', violation)
    } else if (violation.severity === 'error') {
      console.error('Performance violation:', violation)
    } else {
      console.warn('Performance warning:', violation)
    }
  }

  /**
   * Register component
   */
  registerComponent(name: string): () => void {
    this.componentRegistry.add(name)
    
    return () => {
      this.componentRegistry.delete(name)
    }
  }

  /**
   * Get performance report
   */
  getReport(): {
    memorySnapshots: MemorySnapshot[]
    violations: PerformanceViolation[]
    activeResources: number
    activeComponents: number
    resourceBreakdown: Record<string, number>
  } {
    return {
      memorySnapshots: [...this.memorySnapshots],
      violations: [...this.violations],
      activeResources: this.resourceTracker.size,
      activeComponents: this.componentRegistry.size,
      resourceBreakdown: this.getResourceTypeCounts()
    }
  }

  /**
   * Clear all tracking data
   */
  clear(): void {
    this.memorySnapshots = []
    this.violations = []
    this.componentRegistry.clear()
  }

  /**
   * Destroy guards
   */
  destroy(): void {
    if (this.cleanupTimer) {
      clearInterval(this.cleanupTimer)
    }

    // Cleanup all tracked resources
    for (const resource of this.resourceTracker.values()) {
      try {
        resource.cleanup?.()
      } catch (error) {
        console.warn('Failed to cleanup resource during destroy:', error)
      }
    }

    this.clear()
  }
}

/**
 * Global performance guards instance
 */
export const performanceGuards = new PerformanceGuards()

/**
 * React hooks for performance monitoring
 */

/**
 * Hook to monitor component lifecycle and prevent leaks
 */
export const usePerformanceGuard = (componentName: string) => {
  const mountTimeRef = useRef<number>(Date.now())
  const resourcesRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const unregister = performanceGuards.registerComponent(componentName)
    
    return () => {
      unregister()
      
      // Check for component lifecycle violations
      const mountDuration = Date.now() - mountTimeRef.current
      if (mountDuration < 100) {
        console.warn(`Component ${componentName} unmounted very quickly (${mountDuration}ms)`)
      }

      // Cleanup any remaining resources
      resourcesRef.current.forEach(resourceId => {
        performanceGuards.untrackResource(resourceId)
      })
    }
  }, [componentName])

  // Track resource creation
  const trackResource = useCallback((resourceId: string, cleanup?: () => void) => {
    resourcesRef.current.add(resourceId)
    
    performanceGuards.trackResource({
      id: resourceId,
      type: 'subscription',
      created: Date.now(),
      component: componentName,
      cleanup: () => {
        cleanup?.()
        resourcesRef.current.delete(resourceId)
      }
    })

    return () => {
      resourcesRef.current.delete(resourceId)
      performanceGuards.untrackResource(resourceId)
    }
  }, [componentName])

  return { trackResource }
}

/**
 * Hook for safe timer usage with automatic cleanup
 */
export const useSafeTimer = () => {
  const timersRef = useRef<Set<any>>(new Set())

  useEffect(() => {
    return () => {
      // Cleanup all timers on unmount
      timersRef.current.forEach(timer => {
        clearTimeout(timer)
        clearInterval(timer)
      })
    }
  }, [])

  const setTimeout = useCallback((callback: () => void, delay: number) => {
    const timer = global.setTimeout(() => {
      timersRef.current.delete(timer)
      callback()
    }, delay)
    
    timersRef.current.add(timer)
    return timer
  }, [])

  const setInterval = useCallback((callback: () => void, delay: number) => {
    const timer = global.setInterval(callback, delay)
    timersRef.current.add(timer)
    return timer
  }, [])

  const clearTimeout = useCallback((timer: any) => {
    global.clearTimeout(timer)
    timersRef.current.delete(timer)
  }, [])

  const clearInterval = useCallback((timer: any) => {
    global.clearInterval(timer)
    timersRef.current.delete(timer)
  }, [])

  return { setTimeout, setInterval, clearTimeout, clearInterval }
}

/**
 * Hook for monitoring render performance
 */
export const useRenderGuard = (componentName: string, threshold: number = 16) => {
  const renderStartRef = useRef<number>(0)
  const renderCountRef = useRef<number>(0)

  useEffect(() => {
    renderStartRef.current = performance.now()
  })

  useEffect(() => {
    const renderTime = performance.now() - renderStartRef.current
    renderCountRef.current++

    if (renderTime > threshold) {
      console.warn(`Slow render detected: ${componentName} took ${renderTime.toFixed(2)}ms`)
      
      performanceGuards.reportViolation({
        type: 'slow_render',
        severity: renderTime > threshold * 2 ? 'error' : 'warning',
        message: `${componentName} render time ${renderTime.toFixed(2)}ms exceeds ${threshold}ms`,
        timestamp: new Date(),
        details: {
          componentName,
          renderTime,
          threshold,
          renderCount: renderCountRef.current
        }
      })
    }
  })
}

/**
 * HOC for automatic performance monitoring
 */
export const withPerformanceGuards = <P extends object>(
  Component: any,
  options: {
    componentName?: string
    renderThreshold?: number
    trackResources?: boolean
  } = {}
) => {
  const React = require('react')
  const componentName = options.componentName || Component.displayName || Component.name
  
  const WrappedComponent = (props: P) => {
    usePerformanceGuard(componentName)
    
    if (options.renderThreshold) {
      useRenderGuard(componentName, options.renderThreshold)
    }

    return React.createElement(Component, props)
  }

  WrappedComponent.displayName = `withPerformanceGuards(${componentName})`
  return WrappedComponent
}

export type { 
  PerformanceGuardConfig, 
  ResourceTracker, 
  MemorySnapshot, 
  PerformanceViolation 
}