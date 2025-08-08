/**
 * Real-time Salon Dashboard Metrics
 * Japanese cultural compliance with professional salon operations
 */

import React, { useState, useEffect } from 'react'
import { View, StyleSheet, Animated } from 'react-native'
import { Text, Card, ProgressBar, Badge } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { formatDashboardRevenue, formatAppointmentCount, formatCustomerCount } from '../../utils/dashboardFormatting'
import { TabletCard } from '../ui/TabletCard'
import { useTabletLayout } from '../../hooks/useTabletLayout'
import { RealtimeNotifications } from './RealtimeNotifications'

interface DashboardMetricsProps {
  salonId: string
  refreshInterval?: number
}

interface SalonMetrics {
  todayRevenue: number
  appointmentCount: number
  completedAppointments: number
  newCustomers: number
  waitingCustomers: number
  activeStaff: number
  totalStaff: number
  nextAppointment?: {
    customerName: string
    serviceName: string
    scheduledTime: Date
    staffName: string
  }
  inventoryAlerts: number
}

/**
 * Animated metric card component
 */
const MetricCard: React.FC<{
  title: string
  value: string | number
  subtitle?: string | undefined
  icon?: string | undefined
  color?: string | undefined
  progress?: number | undefined
  badge?: number | undefined
}> = ({ title, value, subtitle, color, progress, badge }) => {
  const animatedValue = new Animated.Value(0)

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true
    }).start()
  }, [value])

  return (
    <Animated.View
      style={{
        opacity: animatedValue,
        transform: [{
          translateY: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [20, 0]
          })
        }]
      }}
    >
      <TabletCard size="standard" elevationLevel="medium" style={styles.metricCard}>
        <View style={styles.cardHeader}>
          {badge !== undefined && badge > 0 && (
            <Badge style={styles.alertBadge}>{badge}</Badge>
          )}
        </View>
        <Card.Content style={styles.metricContent}>
          <Text 
            style={[
              styles.metricValue, 
              color && { color: SalonXTabletTheme.colors[color as keyof typeof SalonXTabletTheme.colors] }
            ]}
          >
            {typeof value === 'number' ? value.toLocaleString('ja-JP') : value}
          </Text>
          <JapaneseText style={styles.metricTitle}>{title}</JapaneseText>
          {subtitle && (
            <JapaneseText style={styles.metricSubtitle}>{subtitle}</JapaneseText>
          )}
          {progress !== undefined && (
            <ProgressBar 
              progress={progress} 
              color={SalonXTabletTheme.colors.primary}
              style={styles.progressBar}
            />
          )}
        </Card.Content>
      </TabletCard>
    </Animated.View>
  )
}

/**
 * Next appointment countdown component
 */
const NextAppointmentCard: React.FC<{
  appointment?: SalonMetrics['nextAppointment']
}> = ({ appointment }) => {
  const [countdown, _setCountdown] = useState<string>('')

  useEffect(() => {
    if (!appointment) return

    const updateCountdown = () => {
      const now = new Date()
      const scheduledTime = new Date(appointment.scheduledTime)
      const timeDiff = scheduledTime.getTime() - now.getTime()

      if (timeDiff <= 0) {
        setCountdown('開始時刻です')
        return
      }

      const hours = Math.floor(timeDiff / (1000 * 60 * 60))
      const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60))

      if (hours > 0) {
        setCountdown(`${hours}時間${minutes}分後`)
      } else {
        setCountdown(`${minutes}分後`)
      }
    }

    updateCountdown()
    const interval = setInterval(updateCountdown, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [appointment])

  if (!appointment) {
    return (
      <TabletCard size="expanded" elevationLevel="low" style={styles.nextAppointmentCard}>
        <Card.Content style={styles.noAppointmentContent}>
          <JapaneseText style={styles.noAppointmentText}>
            次の予約はありません
          </JapaneseText>
        </Card.Content>
      </TabletCard>
    )
  }

  return (
    <TabletCard size="expanded" elevationLevel="medium" style={styles.nextAppointmentCard}>
      <Card.Content style={styles.appointmentContent}>
        <View style={styles.appointmentHeader}>
          <JapaneseText style={styles.appointmentTitle}>次の予約</JapaneseText>
          <Badge style={styles.countdownBadge}>{countdown}</Badge>
        </View>
        
        <View style={styles.appointmentDetails}>
          <View style={styles.appointmentRow}>
            <JapaneseText style={styles.appointmentLabel}>お客様：</JapaneseText>
            <Text style={styles.appointmentValue}>{appointment.customerName}</Text>
          </View>
          
          <View style={styles.appointmentRow}>
            <JapaneseText style={styles.appointmentLabel}>サービス：</JapaneseText>
            <Text style={styles.appointmentValue}>{appointment.serviceName}</Text>
          </View>
          
          <View style={styles.appointmentRow}>
            <JapaneseText style={styles.appointmentLabel}>担当：</JapaneseText>
            <Text style={styles.appointmentValue}>{appointment.staffName}</Text>
          </View>
          
          <View style={styles.appointmentRow}>
            <JapaneseText style={styles.appointmentLabel}>予定時刻：</JapaneseText>
            <Text style={styles.appointmentValue}>
              {appointment.scheduledTime.toLocaleTimeString('ja-JP', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </Text>
          </View>
        </View>
      </Card.Content>
    </TabletCard>
  )
}

/**
 * Main dashboard metrics component
 */
export const DashboardMetrics: React.FC<DashboardMetricsProps> = ({
  salonId,
  refreshInterval = 30000 // 30 seconds default
}) => {
  const { orientation } = useTabletLayout()
  const [metrics, _setMetrics] = useState<SalonMetrics>({
    todayRevenue: 127500,
    appointmentCount: 14,
    completedAppointments: 8,
    newCustomers: 3,
    waitingCustomers: 2,
    activeStaff: 4,
    totalStaff: 6,
    nextAppointment: {
      customerName: '田中 花子 様',
      serviceName: 'カット + カラー',
      scheduledTime: new Date(Date.now() + 45 * 60 * 1000), // 45 minutes from now
      staffName: '佐藤 スタイリスト'
    },
    inventoryAlerts: 1
  })

  const [lastUpdated, _setLastUpdated] = useState<Date>(new Date())

  // Simulate real-time data updates
  useEffect(() => {
    const updateMetrics = () => {
      // Simulate small changes in metrics
      setMetrics(prev => ({
        ...prev,
        todayRevenue: prev.todayRevenue + Math.floor(Math.random() * 5000),
        waitingCustomers: Math.max(0, prev.waitingCustomers + (Math.random() > 0.7 ? 1 : -1))
      }))
      setLastUpdated(new Date())
    }

    const interval = setInterval(updateMetrics, refreshInterval)
    return () => clearInterval(interval)
  }, [refreshInterval])

  const appointmentProgress = metrics.completedAppointments / metrics.appointmentCount
  const staffUtilizationProgress = metrics.activeStaff / metrics.totalStaff

  return (
    <View style={styles.container}>
      {/* Header with last updated time */}
      <View style={styles.headerContainer}>
        <JapaneseText style={styles.sectionTitle}>
          {JAPANESE_TERMS.today}の状況
        </JapaneseText>
        <JapaneseText style={styles.lastUpdated}>
          最終更新: {lastUpdated.toLocaleTimeString('ja-JP')}
        </JapaneseText>
      </View>

      {/* Main metrics grid */}
      <View style={[
        styles.metricsGrid,
        {
          flexDirection: orientation === 'landscape' ? 'row' : 'column',
          flexWrap: orientation === 'landscape' ? 'wrap' : 'nowrap'
        }
      ]}>
        {/* Revenue Metric */}
        <View style={[styles.metricWrapper, { flex: orientation === 'landscape' ? 0.5 : 1 }]}>
          <MetricCard
            title="今日の売上"
            value={formatDashboardRevenue(metrics.todayRevenue)}
            color="primary"
          />
        </View>

        {/* Appointments Metric */}
        <View style={[styles.metricWrapper, { flex: orientation === 'landscape' ? 0.5 : 1 }]}>
          <MetricCard
            title="予約件数"
            value={formatAppointmentCount(metrics.appointmentCount)}
            subtitle={`完了: ${formatAppointmentCount(metrics.completedAppointments)}`}
            progress={appointmentProgress}
            color="secondary"
          />
        </View>

        {/* New Customers Metric */}
        <View style={[styles.metricWrapper, { flex: orientation === 'landscape' ? 0.33 : 1 }]}>
          <MetricCard
            title={`新規${JAPANESE_TERMS.customer}`}
            value={formatCustomerCount(metrics.newCustomers, 'new')}
            color="tertiary"
          />
        </View>

        {/* Waiting Customers Metric */}
        <View style={[styles.metricWrapper, { flex: orientation === 'landscape' ? 0.33 : 1 }]}>
          <MetricCard
            title={`待機中の${JAPANESE_TERMS.customer}`}
            value={formatCustomerCount(metrics.waitingCustomers, 'waiting')}
            color={metrics.waitingCustomers > 0 ? "error" : "outline"}
            badge={metrics.waitingCustomers > 3 ? metrics.waitingCustomers : undefined}
          />
        </View>

        {/* Staff Status Metric */}
        <View style={[styles.metricWrapper, { flex: orientation === 'landscape' ? 0.34 : 1 }]}>
          <MetricCard
            title="スタッフ状況"
            value={`${metrics.activeStaff}/${metrics.totalStaff}`}
            subtitle="稼働中/総数"
            progress={staffUtilizationProgress}
            color="success"
          />
        </View>
      </View>

      {/* Real-time Notifications Section */}
      <RealtimeNotifications 
        salonId={salonId}
        onNotificationAction={(notificationId, action) => {
          console.log(`Notification ${notificationId} action: ${action}`)
          // In real app, handle notification actions here
        }}
      />

      {/* Next Appointment Section */}
      <View style={styles.nextAppointmentSection}>
        <NextAppointmentCard appointment={metrics.nextAppointment} />
      </View>

      {/* Quick Alerts */}
      {metrics.inventoryAlerts > 0 && (
        <TabletCard size="compact" elevationLevel="high" style={styles.alertCard}>
          <Card.Content style={styles.alertContent}>
            <Badge style={styles.alertIcon}>{metrics.inventoryAlerts}</Badge>
            <JapaneseText style={styles.alertText}>
              在庫アラートがあります
            </JapaneseText>
          </Card.Content>
        </TabletCard>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: moderateScale(16)
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  sectionTitle: {
    fontSize: moderateScale(22),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onSurface
  },
  lastUpdated: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  metricsGrid: {
    gap: moderateScale(16),
    marginBottom: moderateScale(24)
  },
  metricWrapper: {
    minWidth: moderateScale(200)
  },
  metricCard: {
    height: moderateScale(140)
  },
  cardHeader: {
    position: 'absolute',
    top: moderateScale(8),
    right: moderateScale(8),
    zIndex: 1
  },
  alertBadge: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  metricContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  metricValue: {
    fontSize: moderateScale(28),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(4)
  },
  metricTitle: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'center',
    marginBottom: moderateScale(4)
  },
  metricSubtitle: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  progressBar: {
    marginTop: moderateScale(8),
    width: '80%',
    height: moderateScale(4)
  },
  nextAppointmentSection: {
    marginBottom: moderateScale(16)
  },
  nextAppointmentCard: {
    minHeight: moderateScale(160)
  },
  noAppointmentContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  noAppointmentText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  appointmentContent: {
    flex: 1
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  appointmentTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  countdownBadge: {
    backgroundColor: SalonXTabletTheme.colors.primary,
    fontSize: moderateScale(12)
  },
  appointmentDetails: {
    gap: moderateScale(8)
  },
  appointmentRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  appointmentLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    minWidth: moderateScale(80)
  },
  appointmentValue: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface,
    flex: 1
  },
  alertCard: {
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(12)
  },
  alertIcon: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  alertText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onErrorContainer,
    flex: 1
  }
})

export default DashboardMetrics