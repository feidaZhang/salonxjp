/**
 * Enhanced Dashboard Screen - Main overview for salon operations
 * iPad-optimized layout with real-time data and Japanese cultural compliance
 * Week 3 Implementation with QuickActions and Real-time Data Service
 */

import React, { useEffect, useState, useCallback } from 'react'
import { View, StyleSheet, StatusBar } from 'react-native'
import { Text } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../theme/tabletTheme'
import { JapaneseText } from '../theme/japaneseFonts'
import { DashboardMetrics } from '../components/dashboard/DashboardMetrics'
import { ResponsiveDashboardLayout, ResponsiveFAB } from '../components/dashboard/ResponsiveDashboardLayout'
import { PerformanceMonitor } from '../components/dashboard/PerformanceMonitor'
import { QuickActions } from '../components/dashboard/QuickActions'
import { useTabletLayout } from '../hooks/useTabletLayout'
import { formatJapaneseDate } from '../utils/culturalCompliance'
import { getDashboardDataService, SalonMetrics } from '../services/dashboardDataService'

interface DashboardScreenProps {
  route?: {
    params?: {
      salonId?: string
    }
  }
  navigation?: {
    navigate: (screenName: string) => void
  }
}

const EnhancedDashboardScreen: React.FC<DashboardScreenProps> = ({ route, navigation }) => {
  const { breakpoints, safeAreaInsets } = useTabletLayout()
  const salonId = route?.params?.salonId || 'demo-salon-001'
  const [, _setRefreshing] = useState(false)
  const [salonMetrics, _setSalonMetrics] = useState<SalonMetrics | null>(null)
  const [isLoading, _setIsLoading] = useState(true)
  const [lastUpdated, _setLastUpdated] = useState<Date>(new Date())
  
  // Initialize data service
  const dataService = getDashboardDataService()

  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      const metrics = await dataService.getSalonMetrics()
      setSalonMetrics(metrics)
      setLastUpdated(new Date())
    } catch (error) {
      console.error('Failed to refresh dashboard data:', error)
    } finally {
      setRefreshing(false)
    }
  }, [dataService])

  const handlePerformanceIssue = useCallback((issue: string, severity: 'warning' | 'critical') => {
    if (__DEV__) {
      console.warn(`Performance Issue (${severity}): ${issue}`)
    }
    // In production, could send to analytics or show user notification
  }, [])

  const handleNavigate = useCallback((screenName: string) => {
    navigation?.navigate(screenName)
  }, [navigation])

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const metrics = await dataService.getSalonMetrics()
        setSalonMetrics(metrics)
        setLastUpdated(new Date())
      } catch (error) {
        console.error('Failed to load initial dashboard data:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadInitialData()
  }, [dataService])

  // Subscribe to real-time updates
  useEffect(() => {
    const unsubscribeMetrics = dataService.subscribe('metrics_updated', (metrics: SalonMetrics) => {
      setSalonMetrics(metrics)
      setLastUpdated(new Date())
    })

    return () => {
      unsubscribeMetrics()
    }
  }, [dataService])

  return (
    <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
      {/* Status bar configuration for better visibility */}
      <StatusBar 
        barStyle="light-content" 
        backgroundColor={SalonXTabletTheme.colors.primary}
        translucent={false}
      />

      {/* Performance Monitor (development only by default) */}
      <View style={styles.performanceContainer}>
        <PerformanceMonitor
          enabled={__DEV__}
          showDetailed={false}
          onPerformanceIssue={handlePerformanceIssue}
        />
      </View>

      {/* Dashboard Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={[
            styles.title,
            { fontSize: breakpoints.isCompact ? moderateScale(24) : moderateScale(28) }
          ]}>
            ダッシュボード
          </Text>
          <JapaneseText style={styles.subtitle}>
            {formatJapaneseDate(new Date())}
          </JapaneseText>
        </View>

        {/* Header status indicators */}
        <View style={styles.headerStatus}>
          <View style={[
            styles.statusDot,
            { backgroundColor: isLoading ? SalonXTabletTheme.colors.outline : SalonXTabletTheme.colors.primary }
          ]} />
          <JapaneseText style={styles.statusText}>
            {isLoading ? '読み込み中...' : 'リアルタイム更新中'}
          </JapaneseText>
          {!isLoading && (
            <JapaneseText style={styles.lastUpdatedText}>
              最終更新: {lastUpdated.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
            </JapaneseText>
          )}
        </View>
      </View>

      {/* Main Dashboard Content with Responsive Layout */}
      <ResponsiveDashboardLayout
        enablePullToRefresh={true}
        onRefresh={handleRefresh}
      >
        {/* Quick Actions Section */}
        <QuickActions 
          onNavigate={handleNavigate}
          pendingCounts={{
            appointments: salonMetrics?.appointmentCount || 0,
            checkIns: salonMetrics?.waitingCustomers || 0,
            inventory: salonMetrics?.inventoryAlerts || 0,
            payments: salonMetrics?.paymentsPending || 0
          }}
        />
        
        {/* Dashboard Metrics */}
        <DashboardMetrics 
          salonId={salonId}
          refreshInterval={30000} // 30 seconds for real-time updates
        />
      </ResponsiveDashboardLayout>

      {/* Floating Action Button for Quick Access */}
      <ResponsiveFAB
        icon="plus"
        onPress={() => handleNavigate('Appointments')}
        position="bottom-right"
        size="medium"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  performanceContainer: {
    position: 'absolute',
    top: moderateScale(10),
    right: moderateScale(10),
    zIndex: 1000
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(24),
    paddingVertical: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline,
    marginBottom: moderateScale(8)
  },
  headerContent: {
    flex: 1
  },
  title: {
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  subtitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  headerStatus: {
    alignItems: 'flex-end'
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginBottom: moderateScale(4)
  },
  statusText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'right'
  },
  lastUpdatedText: {
    fontSize: moderateScale(10),
    color: SalonXTabletTheme.colors.outline,
    marginTop: moderateScale(2),
    textAlign: 'right'
  }
})

export default EnhancedDashboardScreen