/**
 * Real-time Calendar Example for SalonX Tablet
 * 
 * Demonstrates integration of useRealtimeAppointments hook with calendar views.
 * Shows proper usage patterns, error handling, and performance optimization.
 */

import React, { useState, useCallback, useMemo } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { Card, Button, ActivityIndicator, Chip } from 'react-native-paper'
import { useRealtimeCalendar, useRealtimeAppointmentMetrics } from '../../src/hooks/useRealtimeAppointments'
import { JAPANESE_TERMS } from '../../src/utils/culturalCompliance'
import { LoggingService } from '../../src/services/LoggingService'

interface RealtimeCalendarExampleProps {
  selectedDate: Date
  selectedStaffIds?: string[]
  onAppointmentPress?: (appointmentId: string) => void
  onCreateAppointment?: () => void
}

export function RealtimeCalendarExample({
  selectedDate,
  selectedStaffIds,
  onAppointmentPress,
  onCreateAppointment
}: RealtimeCalendarExampleProps) {
  // const [refreshing, _setRefreshing] = useState(false) // Not used in example

  // Calculate date range for the week view
  const dateRange = useMemo(() => {
    const startOfWeek = new Date(selectedDate)
    startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay())
    
    const endOfWeek = new Date(startOfWeek)
    endOfWeek.setDate(startOfWeek.getDate() + 6)
    
    return { startDate: startOfWeek, endDate: endOfWeek }
  }, [selectedDate])

  // Main real-time calendar hook
  const {
    appointments,
    calendarAppointments,
    isLoading,
    isRefreshing,
    error,
    hasError,
    connectionState,
    isOnline,
    isReconnecting,
    hasOptimisticUpdates,
    optimisticUpdateCount,
    refresh,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    isCreating,
    isUpdating,
    isCancelling
  } = useRealtimeCalendar(dateRange, selectedStaffIds)

  // Appointment metrics for dashboard display
  const {
    metrics,
    isLoading: metricsLoading
  } = useRealtimeAppointmentMetrics(dateRange)

  // Manual refresh handler
  const handleRefresh = useCallback(async () => {
    try {
      setRefreshing(true)
      await refresh()
      
      LoggingService.logInfo('calendar_manual_refresh', {
        dateRange,
        staffIds: selectedStaffIds,
        appointmentCount: appointments.length
      })
    } catch (error) {
      Alert.alert(
        'エラー',
        'カレンダーの更新に失敗しました。もう一度お試しください。',
        [{ text: 'OK' }]
      )
    } finally {
      setRefreshing(false)
    }
  }, [refresh, dateRange, selectedStaffIds, appointments.length])

  // Handle appointment press
  const handleAppointmentPress = useCallback((appointmentId: string) => {
    const appointment = appointments.find(apt => apt.id === appointmentId)
    if (!appointment) return

    LoggingService.logInfo('calendar_appointment_pressed', {
      appointmentId,
      status: appointment.status,
      clientName: appointment.client?.formalName
    })

    onAppointmentPress?.(appointmentId)
  }, [appointments, onAppointmentPress])

  // Handle appointment cancellation with confirmation
  const handleCancelAppointment = useCallback(async (appointmentId: string) => {
    const appointment = appointments.find(apt => apt.id === appointmentId)
    if (!appointment || !appointment.canBeCancelled) return

    Alert.alert(
      '予約キャンセル',
      `${appointment.client?.formalName || 'お客様'}の予約をキャンセルしますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'キャンセル実行',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelAppointment({
                appointmentId,
                reason: 'スタッフによるキャンセル'
              })

              Alert.alert('完了', '予約をキャンセルしました。')
            } catch (error) {
              Alert.alert(
                'エラー',
                'キャンセルに失敗しました。もう一度お試しください。'
              )
            }
          }
        }
      ]
    )
  }, [appointments, cancelAppointment])

  // Connection status indicator
  const ConnectionStatus = useCallback(() => {
    if (isReconnecting) {
      return (
        <View style={styles.statusIndicator}>
          <ActivityIndicator size="small" color="#F59E0B" />
          <Text style={styles.statusText}>再接続中...</Text>
        </View>
      )
    }

    if (!isOnline) {
      return (
        <View style={[styles.statusIndicator, styles.offlineStatus]}>
          <Text style={styles.statusText}>オフライン</Text>
          <Chip compact mode="outlined" textStyle={styles.chipText}>
            ポーリング中
          </Chip>
        </View>
      )
    }

    if (hasOptimisticUpdates) {
      return (
        <View style={[styles.statusIndicator, styles.optimisticStatus]}>
          <Text style={styles.statusText}>
            同期中 ({optimisticUpdateCount})
          </Text>
        </View>
      )
    }

    return (
      <View style={[styles.statusIndicator, styles.onlineStatus]}>
        <Text style={styles.statusText}>リアルタイム同期</Text>
      </View>
    )
  }, [isReconnecting, isOnline, hasOptimisticUpdates, optimisticUpdateCount])

  // Metrics display
  const MetricsCard = useCallback(() => (
    <Card style={styles.metricsCard}>
      <Card.Content>
        <Text style={styles.metricsTitle}>本日の予約状況</Text>
        {metricsLoading ? (
          <ActivityIndicator size="small" />
        ) : (
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{metrics.totalAppointments}</Text>
              <Text style={styles.metricLabel}>総予約数</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{metrics.confirmedAppointments}</Text>
              <Text style={styles.metricLabel}>確定済み</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>{metrics.completedAppointments}</Text>
              <Text style={styles.metricLabel}>完了済み</Text>
            </View>
            <View style={styles.metricItem}>
              <Text style={styles.metricValue}>
                ¥{metrics.totalRevenue.toLocaleString()}
              </Text>
              <Text style={styles.metricLabel}>売上 (税込)</Text>
            </View>
          </View>
        )}
      </Card.Content>
    </Card>
  ), [metrics, metricsLoading])

  // Appointment list display
  const AppointmentList = useCallback(() => (
    <View style={styles.appointmentList}>
      {appointments.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content>
            <Text style={styles.emptyText}>
              この期間に予約はありません
            </Text>
            <Button 
              mode="contained" 
              onPress={onCreateAppointment}
              style={styles.createButton}
            >
              新規予約
            </Button>
          </Card.Content>
        </Card>
      ) : (
        appointments.map((appointment) => (
          <Card 
            key={appointment.id} 
            style={[
              styles.appointmentCard,
              appointment.id.startsWith('optimistic-') && styles.optimisticCard
            ]}
            onPress={() => handleAppointmentPress(appointment.id)}
          >
            <Card.Content>
              <View style={styles.appointmentHeader}>
                <Text style={styles.appointmentTime}>
                  {appointment.formattedTimeRange}
                </Text>
                <Chip 
                  compact 
                  mode="outlined"
                  textStyle={styles.statusChipText}
                  style={[
                    styles.statusChip,
                    { backgroundColor: getStatusColor(appointment.status) }
                  ]}
                >
                  {appointment.statusDisplay}
                </Chip>
              </View>
              
              <Text style={styles.clientName}>
                {appointment.client?.formalName || 'お客様'}
              </Text>
              
              <Text style={styles.serviceName}>
                {appointment.services?.map(s => s.service?.name).join(' & ') || 'サービス'}
              </Text>
              
              <View style={styles.appointmentFooter}>
                <Text style={styles.appointmentPrice}>
                  {appointment.formattedTotalPrice}
                </Text>
                
                {appointment.canBeCancelled && (
                  <Button 
                    mode="outlined" 
                    compact
                    onPress={() => handleCancelAppointment(appointment.id)}
                    disabled={isCancelling}
                    loading={isCancelling}
                  >
                    キャンセル
                  </Button>
                )}
              </View>
              
              {appointment.id.startsWith('optimistic-') && (
                <Text style={styles.optimisticLabel}>同期中...</Text>
              )}
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  ), [appointments, handleAppointmentPress, handleCancelAppointment, isCancelling, onCreateAppointment])

  // Error display
  if (hasError && !isLoading) {
    return (
      <View style={styles.errorContainer}>
        <Card style={styles.errorCard}>
          <Card.Content>
            <Text style={styles.errorTitle}>接続エラー</Text>
            <Text style={styles.errorMessage}>
              {error?.message || JAPANESE_TERMS.networkError}
            </Text>
            <Button 
              mode="contained" 
              onPress={handleRefresh}
              style={styles.retryButton}
            >
              再試行
            </Button>
          </Card.Content>
        </Card>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <ConnectionStatus />
      
      <MetricsCard />
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>予約カレンダー</Text>
          <Button 
            mode="outlined" 
            compact
            onPress={handleRefresh}
            disabled={isRefreshing}
            loading={isRefreshing}
          >
            更新
          </Button>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" />
            <Text style={styles.loadingText}>読み込み中...</Text>
          </View>
        ) : (
          <AppointmentList />
        )}
      </View>
    </View>
  )
}

// Helper function to get status color
function getStatusColor(status: string): string {
  const colorMap: Record<string, string> = {
    confirmed: '#3B82F6',
    completed: '#10B981',
    cancelled: '#EF4444',
    no_show: '#F59E0B'
  }
  return colorMap[status] || '#6B7280'
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#10B981',
    justifyContent: 'center'
  },
  offlineStatus: {
    backgroundColor: '#EF4444'
  },
  optimisticStatus: {
    backgroundColor: '#F59E0B'
  },
  onlineStatus: {
    backgroundColor: '#10B981'
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    marginRight: 8
  },
  chipText: {
    fontSize: 10,
    color: 'white'
  },
  metricsCard: {
    margin: 16,
    elevation: 2
  },
  metricsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333'
  },
  metricsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  metricItem: {
    alignItems: 'center',
    flex: 1
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3B82F6'
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4
  },
  content: {
    flex: 1,
    paddingHorizontal: 16
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333'
  },
  appointmentList: {
    flex: 1
  },
  appointmentCard: {
    marginBottom: 8,
    elevation: 1
  },
  optimisticCard: {
    opacity: 0.8,
    borderColor: '#F59E0B',
    borderWidth: 1
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  appointmentTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333'
  },
  statusChip: {
    minWidth: 60
  },
  statusChipText: {
    color: 'white',
    fontSize: 10
  },
  clientName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4
  },
  serviceName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8
  },
  appointmentFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  appointmentPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981'
  },
  optimisticLabel: {
    fontSize: 10,
    color: '#F59E0B',
    fontStyle: 'italic',
    marginTop: 4
  },
  emptyCard: {
    padding: 20,
    alignItems: 'center'
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center'
  },
  createButton: {
    marginTop: 8
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  errorCard: {
    width: '100%',
    maxWidth: 400
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#EF4444',
    marginBottom: 8
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center'
  },
  retryButton: {
    marginTop: 8
  }
})

export default RealtimeCalendarExample