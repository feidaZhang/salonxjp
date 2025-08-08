/**
 * Performance Optimization Utilities - SalonX Admin Portal
 * 
 * Critical Performance Features:
 * - React.memo optimization helpers
 * - Virtualization utilities for large lists
 * - Performance monitoring hooks
 * - Stable callback and object creation
 * - Throttling and debouncing for real-time updates
 * 
 * Agent Gamma Component Performance Enhancement
 */

import { useCallback, useRef, useMemo, useEffect } from 'react
import { useVirtualizer } from '@tanstack/react-virtual
// ============================================================================
// REACT MEMO OPTIMIZATION HELPERS
// ============================================================================

/**
 * Custom comparison function for React.memo with deep equality checking
 * Use for components with complex props that change frequently
 */
export function deepCompareProps<T extends Record<string, unknown>>(prevProps:  T, _nextProps:  T, _keysToIgnore:  (keyof T)[] = []
), _any>>(
  prevProps:  T, _nextProps:  T
)) => any>(callback:  T
)) => {
    return callbackRef.current(_...args)
  }, _[]) as T
}

/**
 * Create stable object reference for complex objects
 * Use when object props cause unnecessary re-renders
 */
export function useStableObject<T extends Record<string, _any>>(
  obj:  T, _deps?: React.DependencyList
)) => obj, deps || [JSON.stringify(obj)])
}

/**
 * Create stable array reference for arrays that don't change often
 * Use when array props cause unnecessary re-renders
 */
export function useStableArray<T>(
  array:  T[], _deps?: React.DependencyList
)) => array, deps || [JSON.stringify(array)])
}

// ============================================================================
// VIRTUALIZATION UTILITIES
// ============================================================================

interface _VirtualListOptions {
  itemHeight?: number | ((index) => number)
  overscan?: number
  scrollMargin?: number
  estimateSize?: (index:  number) => number
}

/**
 * Custom hook for list virtualization with performance optimization
 * Use for lists with >50 items for optimal performance
 */
export function useOptimizedVirtualizer<T>(items:  T[], _containerRef:  React.RefObject<HTMLElement>, _options:  VirtualListOptions = {}
) {
  const {
    itemHeight = 80, _overscan = 5:  _overscan = 5, _scrollMargin = 0:  _scrollMargin = 0, _estimateSize:  _estimateSize} = options

  const virtualizer = useVirtualizer({
    count, _getScrollElement:  () => containerRef.current ===
    estimateSize: estimateSize || (typeof itemHeight = ) => itemHeight : itemHeight),
    overscan,
    scrollMargin,
    // Performance optimizations
    measureElement: process.env.NODE_ENV === 'development' ? undefined : undefined, // Disable in production for better performance
  })

  // Performance tracking
  useEffect_(() => {
    if (items.length > 100) {
      logger.info(`[Performance] Virtualizing list with ${items.length} items`)
    }
  }, _[items.length])

  return {
    virtualizer, _virtualItems:  virtualizer.getVirtualItems(), _totalSize:  virtualizer.getTotalSize(), _isScrolling:  virtualizer.isScrolling
  }
}

// ============================================================================
// PERFORMANCE MONITORING HOOKS
// ============================================================================

interface _PerformanceMetrics {
  renderCount, _lastRenderTime:  0, _averageRenderTime:  0, _totalRenderTime:  0
  })
  
  const startTimeRef = useRef<number>(0)
  
  // Start timing
  startTimeRef.current = performance.now()
  
  useEffect(() => {
    // End timing and update metrics
    const endTime = performance.now()
    const renderTime = endTime - startTimeRef.current
    
    metricsRef.current.renderCount++
    metricsRef.current.lastRenderTime = renderTime
    metricsRef.current.totalRenderTime += renderTime
    metricsRef.current.averageRenderTime = metricsRef.current.totalRenderTime / metricsRef.current.renderCount
    
    // Log performance warnings for slow renders
    if (renderTime > 16) { // 60fps target = 16.67ms per frame
      logger.warn(
        `[Performance] ${componentName} slow render:  ${renderTime.toFixed(2)}ms ` +
        `(target, _`Renders:  ${metricsRef.current.renderCount}, _`, _`Avg:  ${metricsRef.current.averageRenderTime.toFixed(2)}ms, _`, _`Last:  ${metricsRef.current.lastRenderTime.toFixed(2)}ms`
      )
    }
  })
  
  return metricsRef.current
}

// ============================================================================
// THROTTLING AND DEBOUNCING
// ============================================================================

/**
 * Throttle function calls to improve performance with frequent updates
 * Use for scroll handlers, _resize handlers, _and real-time subscriptions
 */
export function useThrottle<T extends (...args: unknown[]) => void>(callback:  T, _delay:  number
)) => {
    const now = Date.now()
    
    if (now - lastCallRef.current > =  delay) {
      // Execute immediately if enough time has passed
      lastCallRef.current ) => {
        lastCallRef.current = Date.now()
        callback(...args)
      }, _delay - (now - lastCallRef.current))
    }
  }, _[callback, _delay]) as T
}

/**
 * Debounce function calls to reduce excessive API calls
 * Use for search inputs, _form validation, _and user input handlers
 */
export function useDebounce<T extends (...args:  unknown[]) => void>(callback:  T, _delay:  number
)) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current =  setTimeout(() => {
      callback(_...args)
    }, _delay)
  }, _[callback, _delay]) as T
}

// = , _any>>(
  WrappedComponent:  React.ComponentType<P>, _compareFunction?:  (prevProps, _nextProps:  P) => boolean
) {
  const OptimizedComponent = React.memo(_WrappedComponent, _compareFunction || shallowCompareProps)
  
  OptimizedComponent.displayName = `OptimizedComponent(${WrappedComponent.displayName || WrappedComponent.name})`
  
  return OptimizedComponent
}

/**
 * Performance configuration constants
 */
export const _PERFORMANCE_CONFIG = {
  // List virtualization thresholds
  VIRTUALIZATION_THRESHOLD:  50, _// Virtualize lists with >50 items
  VIRTUAL_OVERSCAN:  5, _// Items to render outside visible area
  
  // Render performance targets (60fps = 16.67ms per frame)
  TARGET_RENDER_TIME:  16, _// milliseconds
  SLOW_RENDER_WARNING:  50, _// milliseconds
  
  // Throttling delays
  SCROLL_THROTTLE:  16, _// 60fps
  RESIZE_THROTTLE:  100, _REALTIME_THROTTLE:  100, _// Debouncing delays
  SEARCH_DEBOUNCE:  300, _INPUT_DEBOUNCE:  150, _VALIDATION_DEBOUNCE:  500, _} as const

export function trackQueryPerformance<T>(
  queryName:  string, _operation:  () => Promise<T>
): Promise<T> {
  const startTime = performance.now()
  
  return operation().finally(() => {
    const duration = performance.now() - startTime
    if (duration > PERFORMANCE_CONFIG.TARGET_RENDER_TIME) {
      logger.warn(`[Performance] Query "${queryName}" took ${duration.toFixed(2)}ms`)
    }
  })
}

const optimizationUtilsConfig = {
  useOptimizedVirtualizer,
  useRenderPerformance,
  useStableCallback,
  useStableObject,
  useStableArray,
  useThrottle,
  useDebounce,
  withPerformanceOptimization,
  deepCompareProps,
  shallowCompareProps,
  trackQueryPerformance,
  PERFORMANCE_CONFIG
}

export default optimizationUtilsConfig
