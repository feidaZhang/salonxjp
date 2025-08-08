/**
 * POS Performance Monitor Component
 * Real-time performance dashboard for iPad POS system
 * Displays comprehensive performance metrics with 60fps validation
 */

import React, { memo, useEffect, useState, useCallback } from 'react'
import { View, StyleSheet, ScrollView, Alert } from 'react-native'
import { Card, Text, ProgressBar, Chip, Badge } from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { TabletButton } from '../ui/TabletButton'
import { usePOSPerformance } from '../../hooks/usePOSPerformance'
import { useTabletOptimization } from '../../hooks/useTabletOptimization'
import { useStartupOptimization } from '../../hooks/useStartupOptimization'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

interface POSPerformanceMonitorProps {
  isVisible: boolean
  onDismiss: () => void
  enableDetailedMetrics?: boolean
  enableAlerts?: boolean
  autoOptimize?: boolean
}

interface PerformanceIndicator {
  label: string
  value: number | string
  target: number | string
  status: 'excellent' | 'good' | 'warning' | 'critical'
  unit: string
  description: string
}

export const POSPerformanceMonitor: React.FC<POSPerformanceMonitorProps> = memo(({
  isVisible,
  onDismiss,
  enableDetailedMetrics = true,
  enableAlerts = true,
  autoOptimize = false
}) => {
  // Performance hooks
  const {
    metrics: posMetrics,
    alerts: posAlerts,
    measurePOSOperation,
    runPerformanceBenchmark,
    forceGarbageCollection,
    clearCache,
    isHealthy: isPOSHealthy
  } = usePOSPerformance({
    enableRemoteMonitoring: true,
    onAlert: enableAlerts ? handlePerformanceAlert : undefined
  })

  const {
    tabletMetrics,
    touchMetrics,
    gestureOptimization,
    performanceAlerts: tabletAlerts,
    forceOptimization,
    clearPerformanceAlerts,
    isTouchResponsive,
    isThermalOptimal,
    isBatteryOptimal,
    isMemoryOptimal
  } = useTabletOptimization()

  const {
    isStartupComplete,
    startupProgress,
    startupMetrics,
    isPerformanceTarget: isStartupOptimal
  } = useStartupOptimization()

  // Component state
  const [showDetailedView, setShowDetailedView] = useState(false)
  const [benchmarkRunning, setBenchmarkRunning] = useState(false)
  const [lastBenchmarkResult, setLastBenchmarkResult] = useState<any>(null)
  const [performanceHistory, setPerformanceHistory] = useState<any[]>([])

  // Performance alert handler
  const handlePerformanceAlert = useCallback((alert: any) => {
    if (enableAlerts) {
      console.warn('Performance Alert:', alert)
      
      if (autoOptimize && alert.severity === 'critical') {
        // Auto-trigger optimization for critical alerts
        setTimeout(() => {
          forceOptimization()
        }, 1000)
      }
    }
  }, [enableAlerts, autoOptimize, forceOptimization])

  // Update performance history
  useEffect(() => {
    const updateHistory = () => {
      const newEntry = {
        timestamp: Date.now(),
        posMetrics,
        tabletMetrics,
        touchMetrics
      }
      
      setPerformanceHistory(prev => [...prev.slice(-19), newEntry]) // Keep last 20 entries
    }
    
    const interval = setInterval(updateHistory, 5000) // Update every 5 seconds
    return () => clearInterval(interval)
  }, [posMetrics, tabletMetrics, touchMetrics])

  // Performance indicators calculation
  const performanceIndicators: PerformanceIndicator[] = React.useMemo(() => {
    const indicators: PerformanceIndicator[] = []
    
    // Core Performance Metrics
    indicators.push({
      label: 'POS Response',
      value: posMetrics.transactionTime,
      target: 300,
      status: posMetrics.transactionTime < 200 ? 'excellent' : 
              posMetrics.transactionTime < 300 ? 'good' : 
              posMetrics.transactionTime < 500 ? 'warning' : 'critical',
      unit: 'ms',
      description: 'Average POS operation response time'
    })
    
    indicators.push({
      label: 'Touch Response',
      value: touchMetrics.averageResponseTime,
      target: 50,
      status: touchMetrics.averageResponseTime < 30 ? 'excellent' :
              touchMetrics.averageResponseTime < 50 ? 'good' :
              touchMetrics.averageResponseTime < 80 ? 'warning' : 'critical',
      unit: 'ms',
      description: 'Average touch response time'
    })
    
    indicators.push({
      label: 'Frame Rate',
      value: posMetrics.frameRate,
      target: 60,
      status: posMetrics.frameRate >= 58 ? 'excellent' :
              posMetrics.frameRate >= 55 ? 'good' :
              posMetrics.frameRate >= 45 ? 'warning' : 'critical',
      unit: 'fps',
      description: 'Current display frame rate'
    })
    
    indicators.push({
      label: 'Memory Usage',
      value: posMetrics.memoryUsage.toFixed(1),
      target: '150',
      status: posMetrics.memoryUsage < 120 ? 'excellent' :
              posMetrics.memoryUsage < 150 ? 'good' :
              posMetrics.memoryUsage < 180 ? 'warning' : 'critical',
      unit: 'MB',
      description: 'Current memory consumption'
    })
    
    // Network & Cache
    indicators.push({
      label: 'Network Latency',
      value: posMetrics.networkLatency,
      target: 200,
      status: posMetrics.networkLatency < 100 ? 'excellent' :
              posMetrics.networkLatency < 200 ? 'good' :
              posMetrics.networkLatency < 500 ? 'warning' : 'critical',
      unit: 'ms',
      description: 'Network response latency'
    })
    
    indicators.push({
      label: 'Cache Hit Rate',
      value: `${(posMetrics.cacheHitRate * 100).toFixed(1)}`,
      target: '90',
      status: posMetrics.cacheHitRate > 0.9 ? 'excellent' :
              posMetrics.cacheHitRate > 0.8 ? 'good' :
              posMetrics.cacheHitRate > 0.7 ? 'warning' : 'critical',
      unit: '%',
      description: 'Data cache efficiency'
    })
    
    // Device Health
    indicators.push({
      label: 'Battery Level',
      value: tabletMetrics.batteryLevel.toFixed(0),
      target: '50',
      status: tabletMetrics.batteryLevel > 70 ? 'excellent' :
              tabletMetrics.batteryLevel > 50 ? 'good' :
              tabletMetrics.batteryLevel > 20 ? 'warning' : 'critical',
      unit: '%',
      description: 'Device battery level'
    })
    
    indicators.push({
      label: 'Thermal State',
      value: tabletMetrics.thermalState,
      target: 'nominal',
      status: tabletMetrics.thermalState === 'nominal' ? 'excellent' :
              tabletMetrics.thermalState === 'fair' ? 'good' :
              tabletMetrics.thermalState === 'serious' ? 'warning' : 'critical',
      unit: '',
      description: 'Device thermal condition'
    })
    
    return indicators
  }, [posMetrics, touchMetrics, tabletMetrics])

  // Overall system health calculation
  const systemHealth = React.useMemo(() => {
    const scores = performanceIndicators.map(indicator => {
      switch (indicator.status) {
        case 'excellent': return 100
        case 'good': return 80
        case 'warning': return 60
        case 'critical': return 30
        default: return 0
      }
    })
    
    return Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
  }, [performanceIndicators])

  // Run performance benchmark
  const handleRunBenchmark = useCallback(async () => {
    setBenchmarkRunning(true)
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    
    try {
      const result = await runPerformanceBenchmark()
      setLastBenchmarkResult(result)
      
      Alert.alert(
        'ベンチマーク完了',
        `パフォーマンステストが完了しました。\n平均応答時間: ${result.averageTime?.toFixed(1)}ms`,
        [{ text: 'OK', style: 'default' }]
      )
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch (error) {
      Alert.alert(
        'ベンチマークエラー',
        'パフォーマンステストに失敗しました。',
        [{ text: 'OK', style: 'default' }]
      )
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
    } finally {
      setBenchmarkRunning(false)
    }
  }, [runPerformanceBenchmark])

  // Force optimization
  const handleForceOptimization = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
    
    Alert.alert(
      'パフォーマンス最適化',
      'システムの最適化を実行しますか？一時的に動作が重くなる場合があります。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '実行',
          style: 'default',
          onPress: () => {
            forceOptimization()
            forceGarbageCollection()
            clearCache()
            clearPerformanceAlerts()
            
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
          }
        }
      ]
    )
  }, [forceOptimization, forceGarbageCollection, clearCache, clearPerformanceAlerts])

  // Get status color for indicator
  const getStatusColor = useCallback((status: PerformanceIndicator['status']) => {
    switch (status) {
      case 'excellent': return SalonXTabletTheme.colors.success
      case 'good': return '#4CAF50'
      case 'warning': return SalonXTabletTheme.colors.warning
      case 'critical': return SalonXTabletTheme.colors.error
      default: return SalonXTabletTheme.colors.onSurfaceVariant
    }
  }, [])

  // Get health badge color
  const getHealthBadgeColor = useCallback(() => {
    if (systemHealth >= 90) return SalonXTabletTheme.colors.success
    if (systemHealth >= 80) return '#4CAF50'
    if (systemHealth >= 70) return SalonXTabletTheme.colors.warning
    return SalonXTabletTheme.colors.error
  }, [systemHealth])

  if (!isVisible) return null

  return (
    <Card style={styles.container} mode="elevated">
      <Card.Title
        title="POS パフォーマンスモニター"
        titleStyle={styles.title}
        subtitle={`システム健全性: ${systemHealth}%`}
        subtitleStyle={{ color: getHealthBadgeColor() }}
        right={() => (
          <View style={styles.headerActions}>
            <Badge
              style={[styles.healthBadge, { backgroundColor: getHealthBadgeColor() }]}
            >
              {systemHealth}%
            </Badge>
            <TabletButton
              size="small"
              variant="outline"
              onPress={onDismiss}
              icon="close"
            >
              閉じる
            </TabletButton>
          </View>
        )}
      />
      
      <Card.Content>
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled
        >
          {/* Quick Status Overview */}
          <View style={styles.statusOverview}>
            <View style={styles.statusRow}>
              <Chip
                style={[styles.statusChip, { backgroundColor: isPOSHealthy ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.error }]}
                textStyle={styles.chipText}
              >
                POS: {isPOSHealthy ? '正常' : '警告'}
              </Chip>
              
              <Chip
                style={[styles.statusChip, { backgroundColor: isTouchResponsive ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.warning }]}
                textStyle={styles.chipText}
              >
                タッチ: {isTouchResponsive ? '快適' : '遅延'}
              </Chip>
              
              <Chip
                style={[styles.statusChip, { backgroundColor: isThermalOptimal ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.warning }]}
                textStyle={styles.chipText}
              >
                温度: {tabletMetrics.thermalState}
              </Chip>
            </View>
            
            <View style={styles.statusRow}>
              <Chip
                style={[styles.statusChip, { backgroundColor: isMemoryOptimal ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.warning }]}
                textStyle={styles.chipText}
              >
                メモリ: {isMemoryOptimal ? '最適' : '高使用'}
              </Chip>
              
              <Chip
                style={[styles.statusChip, { backgroundColor: isBatteryOptimal ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.error }]}
                textStyle={styles.chipText}
              >
                バッテリー: {tabletMetrics.batteryLevel.toFixed(0)}%
              </Chip>
              
              <Chip
                style={[styles.statusChip, { backgroundColor: isStartupOptimal ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.warning }]}
                textStyle={styles.chipText}
              >
                起動: {isStartupOptimal ? '高速' : '要改善'}
              </Chip>
            </View>
          </View>

          {/* Performance Indicators Grid */}
          <View style={styles.metricsGrid}>
            {performanceIndicators.map((indicator, index) => (
              <Card key={indicator.label} style={styles.metricCard} mode="outlined">
                <Card.Content style={styles.metricContent}>
                  <View style={styles.metricHeader}>
                    <Text style={styles.metricLabel}>{indicator.label}</Text>
                    <View
                      style={[
                        styles.statusIndicator,
                        { backgroundColor: getStatusColor(indicator.status) }
                      ]}
                    />
                  </View>
                  
                  <Text style={styles.metricValue}>
                    {indicator.value}{indicator.unit}
                  </Text>
                  
                  <Text style={styles.metricTarget}>
                    目標: {indicator.target}{indicator.unit}
                  </Text>
                  
                  <Text style={styles.metricDescription}>
                    {indicator.description}
                  </Text>
                  
                  {/* Progress bar for numeric values */}
                  {typeof indicator.value === 'number' && typeof indicator.target === 'number' && (
                    <ProgressBar
                      progress={Math.min(1, indicator.value / indicator.target)}
                      color={getStatusColor(indicator.status)}
                      style={styles.progressBar}
                    />
                  )}
                </Card.Content>
              </Card>
            ))}
          </View>

          {/* Active Alerts */}
          {(posAlerts.length > 0 || tabletAlerts.length > 0) && (
            <Card style={styles.alertsCard} mode="outlined">
              <Card.Title
                title="パフォーマンス警告"
                titleStyle={styles.alertsTitle}
              />
              <Card.Content>
                {posAlerts.slice(-3).map((alert, index) => (
                  <View key={index} style={styles.alertItem}>
                    <View style={[styles.alertDot, { backgroundColor: SalonXTabletTheme.colors.error }]} />
                    <Text style={styles.alertText}>{alert.message}</Text>
                  </View>
                ))}
                {tabletAlerts.slice(-3).map((alert, index) => (
                  <View key={`tablet-${index}`} style={styles.alertItem}>
                    <View style={[styles.alertDot, { backgroundColor: SalonXTabletTheme.colors.warning }]} />
                    <Text style={styles.alertText}>{alert}</Text>
                  </View>
                ))}
              </Card.Content>
            </Card>
          )}

          {/* Performance History Chart */}
          {enableDetailedMetrics && performanceHistory.length > 0 && (
            <Card style={styles.historyCard} mode="outlined">
              <Card.Title
                title="パフォーマンス履歴"
                titleStyle={styles.historyTitle}
              />
              <Card.Content>
                <Text style={styles.historyInfo}>
                  過去 {performanceHistory.length} 回の測定データ
                </Text>
                {/* Simple text-based history for now */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <View style={styles.historyItems}>
                    {performanceHistory.slice(-10).map((entry, index) => (
                      <View key={index} style={styles.historyItem}>
                        <Text style={styles.historyValue}>
                          {entry.posMetrics.transactionTime.toFixed(0)}ms
                        </Text>
                        <Text style={styles.historyLabel}>
                          {new Date(entry.timestamp).toLocaleTimeString('ja-JP', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Text>
                      </View>
                    ))}
                  </View>
                </ScrollView>
              </Card.Content>
            </Card>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TabletButton
              size="medium"
              variant="primary"
              onPress={handleRunBenchmark}
              loading={benchmarkRunning}
              disabled={benchmarkRunning}
              icon="speedometer"
              style={styles.actionButton}
            >
              ベンチマークテスト
            </TabletButton>
            
            <TabletButton
              size="medium"
              variant="warning"
              onPress={handleForceOptimization}
              icon="tune"
              style={styles.actionButton}
            >
              最適化実行
            </TabletButton>
          </View>

          {/* Detailed View Toggle */}
          {enableDetailedMetrics && (
            <TabletButton
              size="small"
              variant="outline"
              onPress={() => setShowDetailedView(!showDetailedView)}
              style={styles.detailToggle}
            >
              {showDetailedView ? '詳細を非表示' : '詳細を表示'}
            </TabletButton>
          )}

          {/* Detailed Metrics (if enabled) */}
          {showDetailedView && enableDetailedMetrics && (
            <Card style={styles.detailCard} mode="outlined">
              <Card.Title title="詳細メトリクス" />
              <Card.Content>
                <Text style={styles.detailText}>
                  セッション稼働時間: {Math.round(posMetrics.sessionUptime / 60)} 分
                </Text>
                <Text style={styles.detailText}>
                  総タッチ数: {touchMetrics.totalTouches}
                </Text>
                <Text style={styles.detailText}>
                  タッチ精度: {touchMetrics.touchAccuracy.toFixed(1)}%
                </Text>
                <Text style={styles.detailText}>
                  画面向き: {tabletMetrics.orientation}
                </Text>
                <Text style={styles.detailText}>
                  リフレッシュレート: {tabletMetrics.refreshRate}Hz
                </Text>
                <Text style={styles.detailText}>
                  ハプティック: {gestureOptimization.enableHapticFeedback ? '有効' : '無効'}
                </Text>
                {lastBenchmarkResult && (
                  <Text style={styles.detailText}>
                    最新ベンチマーク: {lastBenchmarkResult.averageTime?.toFixed(1)}ms
                  </Text>
                )}
              </Card.Content>
            </Card>
          )}
        </ScrollView>
      </Card.Content>
    </Card>
  )
})

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: moderateScale(20),
    left: moderateScale(20),
    right: moderateScale(20),
    bottom: moderateScale(20),
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 8,
    zIndex: 1000
  },
  title: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  healthBadge: {
    minWidth: moderateScale(50)
  },
  scrollView: {
    flex: 1
  },
  statusOverview: {
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SalonXTabletTheme.spacing.sm,
    flexWrap: 'wrap',
    gap: 8
  },
  statusChip: {
    flex: 1,
    minWidth: moderateScale(100)
  },
  chipText: {
    color: 'white',
    fontSize: moderateScale(12),
    fontWeight: '600'
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SalonXTabletTheme.spacing.md,
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  metricCard: {
    width: '48%',
    minWidth: moderateScale(150),
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  metricContent: {
    padding: SalonXTabletTheme.spacing.sm
  },
  metricHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  metricLabel: {
    fontSize: moderateScale(13),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface,
    flex: 1
  },
  statusIndicator: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(6)
  },
  metricValue: {
    fontSize: moderateScale(16),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: 2
  },
  metricTarget: {
    fontSize: moderateScale(11),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: 4
  },
  metricDescription: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    lineHeight: moderateScale(12),
    marginBottom: 8
  },
  progressBar: {
    height: 4,
    borderRadius: 2
  },
  alertsCard: {
    marginBottom: SalonXTabletTheme.spacing.lg,
    backgroundColor: '#FFF3E0'
  },
  alertsTitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.error
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  alertDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: 8
  },
  alertText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurface,
    flex: 1
  },
  historyCard: {
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  historyTitle: {
    fontSize: moderateScale(14)
  },
  historyInfo: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: 12
  },
  historyItems: {
    flexDirection: 'row',
    gap: 16
  },
  historyItem: {
    alignItems: 'center',
    minWidth: moderateScale(60)
  },
  historyValue: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary
  },
  historyLabel: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.md,
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  actionButton: {
    flex: 1
  },
  detailToggle: {
    alignSelf: 'center',
    marginBottom: SalonXTabletTheme.spacing.md
  },
  detailCard: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  detailText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: 4
  }
})

export default POSPerformanceMonitor