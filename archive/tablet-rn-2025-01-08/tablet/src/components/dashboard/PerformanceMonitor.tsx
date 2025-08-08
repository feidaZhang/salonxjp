/**
 * Performance Monitor for Dashboard
 * Ensures 60fps performance on iPad with real-time monitoring
 */

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { View, StyleSheet, InteractionManager } from 'react-native'
import { Text, Card, ProgressBar } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'

interface PerformanceMetrics {
  fps: number
  memoryUsage: number
  renderTime: number
  interactionDelay: number
  bundleSize: number
  jsThreadUtil: number
}

interface PerformanceMonitorProps {
  enabled?: boolean
  showDetailed?: boolean
  onPerformanceIssue?: (issue: string, severity: 'warning' | 'critical') => void
}

/**
 * FPS Counter Hook
 */
const useFPSCounter = (enabled: boolean) => {
  const [fps, _setFps] = useState(60)
  const frameCountRef = useRef(0)
  const lastTimeRef = useRef(Date.now())
  const animationRef = useRef<number>()

  const measureFrame = useCallback(() => {
    if (!enabled) return

    frameCountRef.current++
    const now = Date.now()
    const elapsed = now - lastTimeRef.current

    if (elapsed >= 1000) { // Update every second
      const currentFps = Math.round((frameCountRef.current * 1000) / elapsed)
      setFps(Math.min(currentFps, 60)) // Cap at 60fps
      
      frameCountRef.current = 0
      lastTimeRef.current = now
    }

    animationRef.current = requestAnimationFrame(measureFrame)
  }, [enabled])

  useEffect(() => {
    if (enabled) {
      lastTimeRef.current = Date.now()
      measureFrame()
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [enabled, measureFrame])

  return fps
}

/**
 * Memory Usage Hook
 */
const useMemoryMonitor = (enabled: boolean) => {
  const [memoryUsage, _setMemoryUsage] = useState(0)

  useEffect(() => {
    if (!enabled) return

    const checkMemory = () => {
      // Simulated memory usage (in real app, use native modules)
      const simulatedUsage = Math.random() * 100
      setMemoryUsage(simulatedUsage)
    }

    const interval = setInterval(checkMemory, 2000) // Check every 2 seconds
    return () => clearInterval(interval)
  }, [enabled])

  return memoryUsage
}

/**
 * Render Time Monitor Hook
 */
const useRenderTimeMonitor = (enabled: boolean) => {
  const [renderTime, _setRenderTime] = useState(0)
  const renderStartRef = useRef<number>()

  const startRenderMeasure = useCallback(() => {
    if (!enabled) return
    renderStartRef.current = performance.now()
  }, [enabled])

  const endRenderMeasure = useCallback(() => {
    if (!enabled || !renderStartRef.current) return
    
    const renderDuration = performance.now() - renderStartRef.current
    setRenderTime(renderDuration)
  }, [enabled])

  useEffect(() => {
    if (enabled) {
      startRenderMeasure()
      
      // Use interaction manager to measure render completion
      InteractionManager.runAfterInteractions(() => {
        endRenderMeasure()
      })
    }
  }, [enabled, startRenderMeasure, endRenderMeasure])

  return renderTime
}

/**
 * Performance Status Component
 */
const PerformanceStatus: React.FC<{
  metrics: PerformanceMetrics
  showDetailed: boolean
}> = ({ metrics, showDetailed }) => {
  const getPerformanceStatus = () => {
    if (metrics.fps >= 55) return { status: 'excellent', color: SalonXTabletTheme.colors.primary }
    if (metrics.fps >= 45) return { status: 'good', color: SalonXTabletTheme.colors.tertiary }
    if (metrics.fps >= 30) return { status: 'warning', color: SalonXTabletTheme.colors.secondary }
    return { status: 'critical', color: SalonXTabletTheme.colors.error }
  }

  const performanceStatus = getPerformanceStatus()

  const getStatusText = (status: string) => {
    switch (status) {
      case 'excellent': return '優秀'
      case 'good': return '良好'
      case 'warning': return '注意'
      case 'critical': return '危険'
      default: return '不明'
    }
  }

  if (!showDetailed) {
    return (
      <View style={styles.compactStatus}>
        <View style={[
          styles.statusIndicator,
          { backgroundColor: performanceStatus.color }
        ]} />
        <Text style={styles.compactStatusText}>
          {Math.round(metrics.fps)} FPS
        </Text>
      </View>
    )
  }

  return (
    <Card style={styles.performanceCard}>
      <Card.Content>
        <View style={styles.performanceHeader}>
          <JapaneseText style={styles.performanceTitle}>
            パフォーマンス監視
          </JapaneseText>
          <Text style={[
            styles.statusBadge,
            { backgroundColor: performanceStatus.color }
          ]}>
            {getStatusText(performanceStatus.status)}
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          {/* FPS Metric */}
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>
              {Math.round(metrics.fps)}
            </Text>
            <JapaneseText style={styles.metricLabel}>FPS</JapaneseText>
            <ProgressBar
              progress={metrics.fps / 60}
              color={performanceStatus.color}
              style={styles.metricProgress}
            />
          </View>

          {/* Memory Usage */}
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>
              {Math.round(metrics.memoryUsage)}
            </Text>
            <JapaneseText style={styles.metricLabel}>メモリ (%)</JapaneseText>
            <ProgressBar
              progress={metrics.memoryUsage / 100}
              color={metrics.memoryUsage > 80 ? SalonXTabletTheme.colors.error : SalonXTabletTheme.colors.primary}
              style={styles.metricProgress}
            />
          </View>

          {/* Render Time */}
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>
              {Math.round(metrics.renderTime)}
            </Text>
            <JapaneseText style={styles.metricLabel}>描画時間 (ms)</JapaneseText>
            <ProgressBar
              progress={Math.min(metrics.renderTime / 16.67, 1)} // 16.67ms = 60fps target
              color={metrics.renderTime > 16.67 ? SalonXTabletTheme.colors.error : SalonXTabletTheme.colors.primary}
              style={styles.metricProgress}
            />
          </View>
        </View>

        {/* Performance Tips */}
        {performanceStatus.status !== 'excellent' && (
          <View style={styles.performanceTips}>
            <JapaneseText style={styles.tipsTitle}>
              最適化のヒント:
            </JapaneseText>
            {metrics.fps < 45 && (
              <JapaneseText style={styles.tipText}>
                • 不要なコンポーネントの再レンダリングを削減
              </JapaneseText>
            )}
            {metrics.memoryUsage > 80 && (
              <JapaneseText style={styles.tipText}>
                • メモリ使用量が高くなっています
              </JapaneseText>
            )}
            {metrics.renderTime > 16.67 && (
              <JapaneseText style={styles.tipText}>
                • 描画時間が遅くなっています
              </JapaneseText>
            )}
          </View>
        )}
      </Card.Content>
    </Card>
  )
}

/**
 * Main Performance Monitor Component
 */
export const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  enabled = __DEV__, // Only enabled in development by default
  showDetailed = false,
  onPerformanceIssue
}) => {
  const fps = useFPSCounter(enabled)
  const memoryUsage = useMemoryMonitor(enabled)
  const renderTime = useRenderTimeMonitor(enabled)

  const [metrics, _setMetrics] = useState<PerformanceMetrics>({
    fps: 60,
    memoryUsage: 0,
    renderTime: 0,
    interactionDelay: 0,
    bundleSize: 0,
    jsThreadUtil: 0
  })

  useEffect(() => {
    setMetrics(prev => ({
      ...prev,
      fps,
      memoryUsage,
      renderTime
    }))
  }, [fps, memoryUsage, renderTime])

  // Performance issue detection
  useEffect(() => {
    if (!enabled || !onPerformanceIssue) return

    if (metrics.fps < 30) {
      onPerformanceIssue('低FPS検出: アプリの反応が遅くなっています', 'critical')
    } else if (metrics.fps < 45) {
      onPerformanceIssue('FPS低下検出: パフォーマンスが低下しています', 'warning')
    }

    if (metrics.memoryUsage > 90) {
      onPerformanceIssue('メモリ使用量警告: メモリ不足の可能性があります', 'critical')
    } else if (metrics.memoryUsage > 75) {
      onPerformanceIssue('メモリ使用量注意: メモリ使用量が高くなっています', 'warning')
    }

    if (metrics.renderTime > 33.33) { // 30fps threshold
      onPerformanceIssue('描画遅延検出: 画面描画が遅くなっています', 'critical')
    } else if (metrics.renderTime > 16.67) { // 60fps threshold
      onPerformanceIssue('描画時間警告: 描画時間が長くなっています', 'warning')
    }
  }, [metrics, enabled, onPerformanceIssue])

  if (!enabled) return null

  return (
    <PerformanceStatus 
      metrics={metrics} 
      showDetailed={showDetailed}
    />
  )
}

/**
 * Performance Optimization HOC
 */
export const withPerformanceOptimization = <P extends object>(
  Component: React.ComponentType<P>
) => {
  return React.memo((props: P) => {
    const renderStartTime = useRef<number>()

    useEffect(() => {
      renderStartTime.current = performance.now()
    })

    useEffect(() => {
      if (renderStartTime.current) {
        const renderDuration = performance.now() - renderStartTime.current
        if (renderDuration > 16.67 && __DEV__) {
          console.warn(
            `Component ${Component.displayName || Component.name} took ${renderDuration.toFixed(2)}ms to render (target: <16.67ms)`
          )
        }
      }
    })

    return <Component {...props} />
  })
}

/**
 * Performance optimization utilities
 */
export const PerformanceUtils = {
  /**
   * Throttle function calls for 60fps
   */
  throttleFor60FPS: (func: Function) => {
    let lastCall = 0
    return (...args: any[]) => {
      const now = Date.now()
      if (now - lastCall >= 16.67) { // 60fps = 16.67ms
        lastCall = now
        return func.apply(null, args)
      }
    }
  },

  /**
   * Debounce for smooth interactions
   */
  debounceForPerformance: (func: Function, delay: number = 100) => {
    let timeoutId: NodeJS.Timeout
    return (...args: any[]) => {
      clearTimeout(timeoutId)
      timeoutId = setTimeout(() => func.apply(null, args), delay)
    }
  },

  /**
   * Optimize image loading
   */
  getOptimizedImageProps: (uri: string, size: { width: number; height: number }) => ({
    source: { uri },
    style: size,
    resizeMode: 'cover' as const,
    fadeDuration: 200,
    loadingIndicatorSource: { uri: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7' }
  }),

  /**
   * Lazy load components
   */
  createLazyComponent: (importFunc: () => Promise<any>) => {
    return React.lazy(importFunc)
  }
}

const styles = StyleSheet.create({
  compactStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  statusIndicator: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: moderateScale(6)
  },
  compactStatusText: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  performanceCard: {
    margin: moderateScale(8),
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  performanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  performanceTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  statusBadge: {
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12),
    fontSize: moderateScale(12),
    color: 'white',
    fontWeight: '500'
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: moderateScale(16)
  },
  metricItem: {
    alignItems: 'center',
    flex: 1
  },
  metricValue: {
    fontSize: moderateScale(20),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  metricLabel: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    marginBottom: moderateScale(8)
  },
  metricProgress: {
    width: '80%',
    height: moderateScale(4)
  },
  performanceTips: {
    marginTop: moderateScale(12),
    padding: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.errorContainer,
    borderRadius: moderateScale(8)
  },
  tipsTitle: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onErrorContainer,
    marginBottom: moderateScale(6)
  },
  tipText: {
    fontSize: moderateScale(11),
    color: SalonXTabletTheme.colors.onErrorContainer,
    marginBottom: moderateScale(2)
  }
})

export default PerformanceMonitor