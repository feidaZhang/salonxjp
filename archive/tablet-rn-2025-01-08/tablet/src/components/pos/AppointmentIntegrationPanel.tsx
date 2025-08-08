/**
 * AppointmentIntegrationPanel Component
 * 
 * Panel for POS appointment integration with real-time updates.
 * Shows only active/ongoing appointments within current time slot.
 * 
 * Features:
 * - Show only active/ongoing appointments (within current time slot)
 * - Real-time updates as appointments progress
 * - When appointment selected: auto-fill client, staff, and pre-populate services
 * - Don't lock fields - allow modifications after auto-population
 * - "Walk-in" option for non-appointment transactions
 * - Japanese cultural compliance throughout
 * - Performance optimized for tablet hardware
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ListRenderItem,
  RefreshControl
} from 'react-native'
import {
  Card,
  Badge,
  ActivityIndicator,
  Divider
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { TabletButton } from '../ui/TabletButton'
import { JAPANESE_TERMS, formatCustomerName, formatPrice, formatJapaneseDate } from '../../utils/culturalCompliance'

// ============================================
// TYPES & INTERFACES
// ============================================

export interface AppointmentForPOS {
  id: string
  salonId: string
  clientId: string
  staffId: string
  startTime: Date
  endTime: Date
  status: 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  totalPrice?: number
  notes?: string | null
  isWalkIn: boolean
  
  // Relations
  client?: {
    id: string
    salonId: string
    name: string
    nameKana?: string | null
    phone?: string | null
    email?: string | null
    displayName: string
    formalName: string
  }
  
  staff?: {
    id: string
    name: string
    role: string
  }
  
  services?: Array<{
    id: string
    serviceId: string
    staffId: string
    price: number
    durationMinutes: number
    service?: {
      id: string
      name: string
      category?: string
    }
  }>
  
  // Computed properties
  duration: number
  formattedTimeRange: string
  formattedDate: string
  statusDisplay: string
  isOngoing: boolean
  minutesUntilStart: number
  minutesUntilEnd: number
}

export interface AppointmentIntegrationPanelProps {
  /** List of active appointments */
  appointments: AppointmentForPOS[]
  
  /** Currently selected appointment ID */
  selectedAppointmentId: string | null
  
  /** Callback when appointment is selected */
  onAppointmentSelected: (appointment: AppointmentForPOS) => void
  
  /** Callback when walk-in is selected */
  onWalkInSelected: () => void
  
  /** Loading state */
  loading?: boolean
  
  /** Refresh callback */
  onRefresh?: () => Promise<void>
  
  /** Show walk-in option */
  showWalkInOption?: boolean
  
  /** Test ID for automation */
  testID?: string
}

// ============================================
// CONSTANTS
// ============================================

const APPOINTMENT_TERMS = {
  appointments: '予約一覧',
  noAppointments: '現在進行中の予約はありません',
  walkIn: 'ウォークイン',
  walkInDescription: '予約なしのお客様',
  inProgress: '施術中',
  upcoming: '次の予約',
  overdue: '時間超過',
  client: 'お客様',
  staff: 'スタッフ',
  services: 'サービス',
  duration: '所要時間',
  totalPrice: '合計金額',
  startTime: '開始時刻',
  endTime: '終了予定',
  select: '選択',
  refreshing: '更新中...'
} as const

// Time window for "active" appointments (minutes)
const ACTIVE_WINDOW_BEFORE = 30 // Show appointments starting within 30 minutes
const ACTIVE_WINDOW_AFTER = 120 // Show appointments that started up to 2 hours ago

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Check if appointment is currently active/relevant for POS
 */
function isAppointmentActive(appointment: AppointmentForPOS): boolean {
  const now = new Date()
  const startTime = appointment.startTime
  const endTime = appointment.endTime
  
  // Minutes until appointment starts
  const minutesUntilStart = (startTime.getTime() - now.getTime()) / (1000 * 60)
  
  // Minutes since appointment started
  const minutesSinceStart = (now.getTime() - startTime.getTime()) / (1000 * 60)
  
  // Show if:
  // 1. Appointment is starting within ACTIVE_WINDOW_BEFORE minutes
  // 2. Appointment started within ACTIVE_WINDOW_AFTER minutes ago and isn't completed
  // 3. Appointment is currently in progress
  
  return (
    (minutesUntilStart <= ACTIVE_WINDOW_BEFORE && minutesUntilStart >= 0) ||
    (minutesSinceStart >= 0 && minutesSinceStart <= ACTIVE_WINDOW_AFTER && appointment.status !== 'completed') ||
    appointment.status === 'in_progress'
  )
}

/**
 * Get appointment status for display
 */
function getAppointmentStatusInfo(appointment: AppointmentForPOS): {
  text: string
  color: string
  backgroundColor: string
} {
  const now = new Date()
  const minutesUntilStart = (appointment.startTime.getTime() - now.getTime()) / (1000 * 60)
  const minutesUntilEnd = (appointment.endTime.getTime() - now.getTime()) / (1000 * 60)
  
  if (appointment.status === 'in_progress') {
    return {
      text: APPOINTMENT_TERMS.inProgress,
      color: '#2E7D32',
      backgroundColor: '#E8F5E8'
    }
  }
  
  if (appointment.status === 'completed') {
    return {
      text: '完了',
      color: '#1565C0',
      backgroundColor: '#E3F2FD'
    }
  }
  
  if (minutesUntilEnd < 0) {
    return {
      text: APPOINTMENT_TERMS.overdue,
      color: '#D32F2F',
      backgroundColor: '#FFEBEE'
    }
  }
  
  if (minutesUntilStart <= 10 && minutesUntilStart >= 0) {
    return {
      text: '開始間近',
      color: '#F57C00',
      backgroundColor: '#FFF8E1'
    }
  }
  
  return {
    text: APPOINTMENT_TERMS.upcoming,
    color: '#1565C0',
    backgroundColor: '#E3F2FD'
  }
}

/**
 * Get services summary text
 */
function getServicesSummary(appointment: AppointmentForPOS): string {
  if (!appointment.services || appointment.services.length === 0) {
    return 'サービス未設定'
  }
  
  if (appointment.services.length === 1) {
    return appointment.services[0].service?.name || 'サービス'
  }
  
  const firstService = appointment.services[0].service?.name || 'サービス'
  return `${firstService} 他${appointment.services.length - 1}件`
}

// ============================================
// MAIN COMPONENT
// ============================================

export const AppointmentIntegrationPanel: React.FC<AppointmentIntegrationPanelProps> = ({
  appointments,
  selectedAppointmentId,
  onAppointmentSelected,
  onWalkInSelected,
  loading = false,
  onRefresh,
  showWalkInOption = true,
  testID = 'appointment-integration-panel'
}) => {
  const [refreshing, setRefreshing] = useState(false)

  // Filter active appointments
  const activeAppointments = useMemo(() => {
    return appointments
      .filter(isAppointmentActive)
      .sort((a, b) => {
        // Sort by start time, with in-progress appointments first
        if (a.status === 'in_progress' && b.status !== 'in_progress') return -1
        if (b.status === 'in_progress' && a.status !== 'in_progress') return 1
        return a.startTime.getTime() - b.startTime.getTime()
      })
  }, [appointments])

  // Handle refresh
  const handleRefresh = useCallback(async () => {
    if (!onRefresh) return
    
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }, [onRefresh])

  // Handle appointment selection
  const handleAppointmentPress = useCallback((appointment: AppointmentForPOS) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onAppointmentSelected(appointment)
  }, [onAppointmentSelected])

  // Handle walk-in selection
  const handleWalkInPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onWalkInSelected()
  }, [onWalkInSelected])

  // Render appointment item
  const renderAppointmentItem: ListRenderItem<AppointmentForPOS> = useCallback(({ item }) => {
    const isSelected = selectedAppointmentId === item.id
    const statusInfo = getAppointmentStatusInfo(item)
    const servicesSummary = getServicesSummary(item)
    
    return (
      <TouchableOpacity
        style={[
          styles.appointmentItem,
          isSelected && styles.appointmentItemSelected
        ]}
        onPress={() => handleAppointmentPress(item)}
        activeOpacity={0.8}
        testID={`appointment-item-${item.id}`}
      >
        <Card style={[
          styles.appointmentCard,
          isSelected && styles.appointmentCardSelected
        ]} mode="outlined">
          <Card.Content style={styles.appointmentContent}>
            {/* Header with time and status */}
            <View style={styles.appointmentHeader}>
              <View style={styles.timeContainer}>
                <JapaneseText style={styles.timeRange} weight="bold">
                  {item.formattedTimeRange}
                </JapaneseText>
                <Text style={styles.duration}>
                  ({item.duration}分)
                </Text>
              </View>
              
              <Badge
                style={[
                  styles.statusBadge,
                  { backgroundColor: statusInfo.backgroundColor }
                ]}
              >
                <Text style={[
                  styles.statusText,
                  { color: statusInfo.color }
                ]}>
                  {statusInfo.text}
                </Text>
              </Badge>
            </View>

            <Divider style={styles.divider} />

            {/* Client and Staff Info */}
            <View style={styles.infoSection}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{APPOINTMENT_TERMS.client}:</Text>
                <JapaneseText style={styles.infoValue} weight="medium">
                  {item.client?.formalName || 'お客様'}
                </JapaneseText>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{APPOINTMENT_TERMS.staff}:</Text>
                <Text style={styles.infoValue}>
                  {item.staff?.name || 'スタッフ'}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{APPOINTMENT_TERMS.services}:</Text>
                <Text style={styles.infoValue} numberOfLines={1}>
                  {servicesSummary}
                </Text>
              </View>
              
              {item.totalPrice && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{APPOINTMENT_TERMS.totalPrice}:</Text>
                  <JapaneseText style={styles.priceValue} weight="bold">
                    {formatPrice(item.totalPrice / 1.1, true)}
                  </JapaneseText>
                </View>
              )}
            </View>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    )
  }, [selectedAppointmentId, handleAppointmentPress])

  // Get key extractor
  const keyExtractor = useCallback((item: AppointmentForPOS) => item.id, [])

  return (
    <View style={styles.container} testID={testID}>
      {/* Header */}
      <View style={styles.header}>
        <JapaneseText style={styles.headerTitle} weight="bold">
          {APPOINTMENT_TERMS.appointments}
        </JapaneseText>
        {onRefresh && (
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={handleRefresh}
            disabled={refreshing}
          >
            {refreshing ? (
              <ActivityIndicator size="small" color={SalonXTabletTheme.colors.primary} />
            ) : (
              <Text style={styles.refreshIcon}>↻</Text>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Walk-in Option */}
      {showWalkInOption && (
        <TouchableOpacity
          style={[
            styles.walkInItem,
            selectedAppointmentId === null && styles.walkInItemSelected
          ]}
          onPress={handleWalkInPress}
          activeOpacity={0.8}
          testID="walk-in-option"
        >
          <Card style={[
            styles.walkInCard,
            selectedAppointmentId === null && styles.walkInCardSelected
          ]} mode="outlined">
            <Card.Content style={styles.walkInContent}>
              <View style={styles.walkInIcon}>
                <Text style={styles.walkInIconText}>🚶‍♂️</Text>
              </View>
              <View style={styles.walkInInfo}>
                <JapaneseText style={styles.walkInTitle} weight="bold">
                  {APPOINTMENT_TERMS.walkIn}
                </JapaneseText>
                <Text style={styles.walkInDescription}>
                  {APPOINTMENT_TERMS.walkInDescription}
                </Text>
              </View>
            </Card.Content>
          </Card>
        </TouchableOpacity>
      )}

      {/* Appointments List */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={SalonXTabletTheme.colors.primary} />
          <Text style={styles.loadingText}>{JAPANESE_TERMS.loading}</Text>
        </View>
      ) : activeAppointments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {APPOINTMENT_TERMS.noAppointments}
          </Text>
        </View>
      ) : (
        <FlatList
          data={activeAppointments}
          renderItem={renderAppointmentItem}
          keyExtractor={keyExtractor}
          style={styles.appointmentsList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRefresh ? (
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[SalonXTabletTheme.colors.primary]}
                tintColor={SalonXTabletTheme.colors.primary}
              />
            ) : undefined
          }
          maxToRenderPerBatch={5}
          windowSize={3}
          removeClippedSubviews={true}
        />
      )}
    </View>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  
  // Header Styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline
  },
  
  headerTitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface
  },
  
  refreshButton: {
    width: moderateScale(32),
    height: moderateScale(32),
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  
  refreshIcon: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.primary,
    fontWeight: 'bold'
  },
  
  // Walk-in Option Styles
  walkInItem: {
    marginHorizontal: moderateScale(12),
    marginTop: moderateScale(8),
    marginBottom: moderateScale(4)
  },
  
  walkInItemSelected: {
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4
  },
  
  walkInCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderColor: SalonXTabletTheme.colors.outline
  },
  
  walkInCardSelected: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    borderColor: SalonXTabletTheme.colors.primary,
    borderWidth: 2
  },
  
  walkInContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: moderateScale(8)
  },
  
  walkInIcon: {
    marginRight: moderateScale(12)
  },
  
  walkInIconText: {
    fontSize: moderateScale(24)
  },
  
  walkInInfo: {
    flex: 1
  },
  
  walkInTitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(2)
  },
  
  walkInDescription: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  // Appointments List Styles
  appointmentsList: {
    flex: 1,
    paddingHorizontal: moderateScale(12)
  },
  
  appointmentItem: {
    marginVertical: moderateScale(4)
  },
  
  appointmentItemSelected: {
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4
  },
  
  appointmentCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderColor: SalonXTabletTheme.colors.outline
  },
  
  appointmentCardSelected: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    borderColor: SalonXTabletTheme.colors.primary,
    borderWidth: 2
  },
  
  appointmentContent: {
    paddingVertical: moderateScale(12)
  },
  
  // Appointment Header Styles
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8)
  },
  
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  
  timeRange: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    marginRight: moderateScale(4)
  },
  
  duration: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  statusBadge: {
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12)
  },
  
  statusText: {
    fontSize: moderateScale(10),
    fontWeight: '600'
  },
  
  divider: {
    marginVertical: moderateScale(8)
  },
  
  // Info Section Styles
  infoSection: {
    gap: moderateScale(4)
  },
  
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  
  infoLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    flex: 1
  },
  
  infoValue: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurface,
    flex: 2,
    textAlign: 'right'
  },
  
  priceValue: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.primary,
    flex: 2,
    textAlign: 'right'
  },
  
  // Loading and Empty States
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(40)
  },
  
  loadingText: {
    marginTop: moderateScale(12),
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(40)
  },
  
  emptyText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  }
})

export default AppointmentIntegrationPanel