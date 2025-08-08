/**
 * SalonX Performance Monitor
 * Enforces tablet performance constraints and quality gates
 * 
 * Performance Targets (from TAB):
 * - Cold start: <3s
 * - Navigation: <100ms  
 * - Data sync: <500ms
 * - 60fps animations
 * - Memory usage: <256MB
 */

interface PerformanceMetrics {
  renderTime: number
  navigationTime: number
  dataFetchTime: number
  memoryUsage: number
  frameRate: number
  coldStartTime?: number
}

interface PerformanceThresholds {
  maxRenderTime: number
  maxNavigationTime: number
  maxDataFetchTime: number
  maxMemoryUsage: number
  minFrameRate: number
  maxColdStartTime: number
}

// CRITICAL: Tablet performance constraints
export const TABLET_PERFORMANCE_THRESHOLDS: PerformanceThresholds = {
  maxRenderTime: 100, // ms - React component render time
  maxNavigationTime: 100, // ms - Screen transition time
  maxDataFetchTime: 500, // ms - API response time
  maxMemoryUsage: 256, // MB - Memory usage limit
  minFrameRate: 55, // fps - Minimum acceptable frame rate (target 60)
  maxColdStartTime: 3000 // ms - App cold start time
}

class PerformanceMonitor {
  private _metrics: PerformanceMetrics[] = []
  private renderStartTimes: Map<string, number> = new Map()
  private navigationStartTime: number | null = null
  private violations: string[] = []

  /**
   * Starts monitoring component render performance
   */
  startRenderMeasurement(componentName: string): void {
    this.renderStartTimes.set(componentName, performance.now())
  }

  /**
   * Ends render measurement and validates against thresholds
   */
  endRenderMeasurement(componentName: string): number {
    const startTime = this.renderStartTimes.get(componentName)
    if (!startTime) {
      console.warn(`No start time found for component: ${componentName}`)
      return 0
    }

    const renderTime = performance.now() - startTime
    this.renderStartTimes.delete(componentName)

    // CRITICAL: Validate render performance
    if (renderTime > TABLET_PERFORMANCE_THRESHOLDS.maxRenderTime) {
      const violation = `PERFORMANCE VIOLATION: ${componentName} render time ${renderTime.toFixed(2)}ms exceeds limit ${TABLET_PERFORMANCE_THRESHOLDS.maxRenderTime}ms`
      this.violations.push(violation)
      
      if (process.env.NODE_ENV === 'development') {
        console.error(violation)
      }
    }

    return renderTime
  }

  /**
   * Starts navigation performance measurement
   */
  startNavigationMeasurement(): void {
    this.navigationStartTime = performance.now()
  }

  /**
   * Ends navigation measurement and validates
   */
  endNavigationMeasurement(screenName: string): number {
    if (!this.navigationStartTime) {
      console.warn('No navigation start time found')
      return 0
    }

    const navigationTime = performance.now() - this.navigationStartTime
    this.navigationStartTime = null

    // CRITICAL: Validate navigation performance
    if (navigationTime > TABLET_PERFORMANCE_THRESHOLDS.maxNavigationTime) {
      const violation = `PERFORMANCE VIOLATION: Navigation to ${screenName} took ${navigationTime.toFixed(2)}ms exceeds limit ${TABLET_PERFORMANCE_THRESHOLDS.maxNavigationTime}ms`
      this.violations.push(violation)
      
      if (process.env.NODE_ENV === 'development') {
        console.error(violation)
      }
    }

    return navigationTime
  }

  /**
   * Measures and validates data fetch performance
   */
  async measureDataFetch<T>(
    operation: () => Promise<T>,
    operationName: string
  ): Promise<T> {
    const startTime = performance.now()
    
    try {
      const result = await operation()
      const fetchTime = performance.now() - startTime

      // CRITICAL: Validate data fetch performance
      if (fetchTime > TABLET_PERFORMANCE_THRESHOLDS.maxDataFetchTime) {
        const violation = `PERFORMANCE VIOLATION: ${operationName} took ${fetchTime.toFixed(2)}ms exceeds limit ${TABLET_PERFORMANCE_THRESHOLDS.maxDataFetchTime}ms`
        this.violations.push(violation)
        
        if (process.env.NODE_ENV === 'development') {
          console.error(violation)
        }
      }

      return result
    } catch (error) {
      const fetchTime = performance.now() - startTime
      console.error(`Data fetch failed for ${operationName} after ${fetchTime.toFixed(2)}ms:`, error)
      throw error
    }
  }

  /**
   * Monitors frame rate using requestAnimationFrame
   */
  startFrameRateMonitoring(): () => void {
    let frameCount = 0
    let lastTime = performance.now()
    let animationId: number

    const measureFrameRate = () => {
      frameCount++
      const currentTime = performance.now()
      
      // Calculate FPS every second
      if (currentTime - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime))
        
        // CRITICAL: Validate frame rate
        if (fps < TABLET_PERFORMANCE_THRESHOLDS.minFrameRate) {
          const violation = `PERFORMANCE VIOLATION: Frame rate ${fps}fps below minimum ${TABLET_PERFORMANCE_THRESHOLDS.minFrameRate}fps`
          this.violations.push(violation)
          
          if (process.env.NODE_ENV === 'development') {
            console.error(violation)
          }
        }

        frameCount = 0
        lastTime = currentTime
      }

      animationId = requestAnimationFrame(measureFrameRate)
    }

    animationId = requestAnimationFrame(measureFrameRate)

    // Return cleanup function
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId)
      }
    }
  }

  /**
   * Measures cold start performance
   */
  measureColdStart(): void {
    const coldStartTime = performance.now()

    // CRITICAL: Validate cold start time
    if (coldStartTime > TABLET_PERFORMANCE_THRESHOLDS.maxColdStartTime) {
      const violation = `PERFORMANCE VIOLATION: Cold start time ${coldStartTime.toFixed(2)}ms exceeds limit ${TABLET_PERFORMANCE_THRESHOLDS.maxColdStartTime}ms`
      this.violations.push(violation)
      
      if (process.env.NODE_ENV === 'development') {
        console.error(violation)
      }
    }
  }

  /**
   * Gets memory usage (if available)
   */
  getMemoryUsage(): number {
    if ('memory' in performance) {
      // @ts-ignore - performance.memory is not in standard types
      const memoryInfo = (performance as any).memory as { usedJSHeapSize: number; totalJSHeapSize: number }
      const usedMB = memoryInfo.usedJSHeapSize / (1024 * 1024)
      
      // CRITICAL: Validate memory usage
      if (usedMB > TABLET_PERFORMANCE_THRESHOLDS.maxMemoryUsage) {
        const violation = `PERFORMANCE VIOLATION: Memory usage ${usedMB.toFixed(2)}MB exceeds limit ${TABLET_PERFORMANCE_THRESHOLDS.maxMemoryUsage}MB`
        this.violations.push(violation)
        
        if (process.env.NODE_ENV === 'development') {
          console.error(violation)
        }
      }

      return usedMB
    }
    
    return 0
  }

  /**
   * Gets all performance violations
   */
  getViolations(): string[] {
    return [...this.violations]
  }

  /**
   * Clears all violations (for testing)
   */
  clearViolations(): void {
    this.violations = []
  }

  /**
   * Gets performance summary
   */
  getPerformanceSummary(): {
    totalViolations: number
    violations: string[]
    thresholds: PerformanceThresholds
  } {
    return {
      totalViolations: this.violations.length,
      violations: [...this.violations],
      thresholds: TABLET_PERFORMANCE_THRESHOLDS
    }
  }
}

// Global performance monitor instance
export const performanceMonitor = new PerformanceMonitor()

/**
 * React hook for monitoring component render performance
 */
export function usePerformanceMonitoring(componentName: string) {
  const React = require('react')
  
  React.useEffect(() => {
    performanceMonitor.startRenderMeasurement(componentName)
    
    return () => {
      performanceMonitor.endRenderMeasurement(componentName)
    }
  }, [componentName])
}

/**
 * Higher-order component for automatic performance monitoring
 */
export function withPerformanceMonitoring<P extends object>(
  WrappedComponent: any,
  componentName?: string
) {
  const React = require('react')
  
  const ComponentWithPerformanceMonitoring = (props: P) => {
    const name = componentName || WrappedComponent.displayName || WrappedComponent.name
    usePerformanceMonitoring(name)
    
    return React.createElement(WrappedComponent, props)
  }

  ComponentWithPerformanceMonitoring.displayName = `withPerformanceMonitoring(${componentName || 'Component'})`
  
  return ComponentWithPerformanceMonitoring
}

/**
 * Decorator for measuring async function performance
 */
export function measurePerformance(operationName: string) {
  return function(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value

    descriptor.value = async function(...args: any[]) {
      return performanceMonitor.measureDataFetch(
        () => originalMethod.apply(this, args),
        `${target.constructor.name}.${propertyKey} (${operationName})`
      )
    }

    return descriptor
  }
}

// Initialize performance monitoring in development
if (process.env.NODE_ENV === 'development') {
  // Start frame rate monitoring
  performanceMonitor.startFrameRateMonitoring()
  
  // Monitor memory usage every 5 seconds
  setInterval(() => {
    performanceMonitor.getMemoryUsage()
  }, 5000)
  
  console.log('🚀 Performance monitoring initialized for tablet constraints')
  console.log('📊 Thresholds:', TABLET_PERFORMANCE_THRESHOLDS)
}