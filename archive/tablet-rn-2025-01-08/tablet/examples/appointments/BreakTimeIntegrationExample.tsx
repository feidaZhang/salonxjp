/**
 * BreakTimeIntegrationExample - Complete Integration Demo
 * 
 * Demonstrates comprehensive break time management integration with:
 * - Calendar view with break blocks
 * - Quick break booking from calendar
 * - Break editing and deletion
 * - Real-time break updates
 * - Staff permission handling
 * - Recurring break management
 * - Japanese cultural compliance
 */

import React, { useState, useCallback, useEffect } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { Surface, FAB, Portal } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'

// Components
import { CalendarDayView } from '../../src/components/appointments/CalendarDayView'
import BreakTimeManager from '../../src/components/appointments/BreakTimeManager'
import NewBookingModal from '../../src/components/appointments/NewBookingModal'

// Services
import { BreakService } from '../../src/services/BreakService'
import { AppointmentService } from '../../src/services/AppointmentService'

// Types
import type {
  BusinessUser,
  BusinessStaffSchedule,
  BusinessAppointment,
  TimeSlot
} from '@salonx/shared-types'
import type { StaffBreakData } from '../../src/services/BreakService'

// Theme
import { SalonXTabletTheme } from '../../src/theme/tabletTheme'
import { JapaneseText } from '../../src/theme/japaneseFonts'

// ============================================
// INTERFACES & TYPES
// ============================================

interface BreakTimeIntegrationExampleProps {
  /** Available staff for the salon */
  availableStaff: BusinessUser[]
  
  /** Current user information */
  currentUser: BusinessUser
  
  /** Selected date for calendar */
  selectedDate: Date
  
  /** Callback when date changes */
  onDateChange?: (date: Date) => void
}

// ============================================
// MAIN COMPONENT
// ============================================

const BreakTimeIntegrationExample: React.FC<BreakTimeIntegrationExampleProps> = ({
  availableStaff,
  currentUser,
  selectedDate
  // onDateChange - not used in example
}) => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [staffSchedules, _setStaffSchedules] = useState<BusinessStaffSchedule[]>([])
  const [loading, _setLoading] = useState(false)
  const [error, _setError] = useState<string | null>(null)

  // Modal states
  const [showBreakManager, _setShowBreakManager] = useState(false)
  const [showBookingModal, _setShowBookingModal] = useState(false)
  
  // Selected data for modals
  const [selectedStaffId, _setSelectedStaffId] = useState<string | null>(null)
  const [selectedTimeSlot, _setSelectedTimeSlot] = useState<TimeSlot | null>(null)
  const [_selectedBreak, _setSelectedBreak] = useState<StaffBreakData | null>(null)

  // ============================================
  // DATA LOADING
  // ============================================

  const loadCalendarData = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Load staff schedules for the selected date
      const schedules = await AppointmentService.getStaffSchedulesForDate(selectedDate)
      setStaffSchedules(schedules)
    } catch (err) {
      console.error('Failed to load calendar data:', err)
      setError('カレンダーデータの読み込みに失敗しました')
    } finally {
      setLoading(false)
    }
  }, [selectedDate])

  useEffect(() => {
    loadCalendarData()
  }, [loadCalendarData])

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const handleCreateAppointment = useCallback((staffId: string, timeSlot: TimeSlot) => {
    setSelectedStaffId(staffId)
    setSelectedTimeSlot(timeSlot)
    setShowBookingModal(true)
  }, [])

  const handleAppointmentPress = useCallback((appointment: BusinessAppointment) => {
    // Handle appointment viewing/editing
    Alert.alert(
      '予約詳細',
      `${appointment.client?.familyName} ${appointment.client?.givenName} 様\n${appointment.formattedTimeRange}`,
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: '編集', onPress: () => console.log('Edit appointment', appointment.id) },
        { text: '詳細', onPress: () => console.log('View details', appointment.id) }
      ]
    )
  }, [])

  const handleBreakPress = useCallback((breakData: StaffBreakData) => {
    _setSelectedBreak(breakData)
    
    Alert.alert(
      '休憩時間',
      `${breakData.breakTypeDisplay}\n${breakData.formattedTimeRange}`,
      [
        { text: 'キャンセル', style: 'cancel' },
        ...(breakData.canBeEdited ? [
          { 
            text: '編集', 
            onPress: () => {
              setSelectedStaffId(breakData.staffId)
              setShowBreakManager(true)
            }
          }
        ] : []),
        ...(breakData.canBeDeleted ? [
          { 
            text: '削除', 
            style: 'destructive',
            onPress: () => handleDeleteBreak(breakData.id!)
          }
        ] : [])
      ]
    )
  }, [])

  const handleDeleteBreak = useCallback(async (breakId: string) => {
    Alert.alert(
      '確認',
      '休憩時間を削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await BreakService.deleteBreak(breakId)
              if (result.success) {
                Alert.alert('成功', '休憩時間を削除しました')
                loadCalendarData() // Refresh calendar
              } else {
                Alert.alert('エラー', result.error || '削除に失敗しました')
              }
            } catch (error) {
              console.error('Delete break error:', error)
              Alert.alert('エラー', '削除中にエラーが発生しました')
            }
          }
        }
      ]
    )
  }, [loadCalendarData])

  const handleStaffPress = useCallback((staffId: string) => {
    // Show staff options
    Alert.alert(
      'スタッフメニュー',
      'どの操作を行いますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        { 
          text: '休憩時間を設定', 
          onPress: () => {
            setSelectedStaffId(staffId)
            setSelectedTimeSlot(null)
            setShowBreakManager(true)
          }
        },
        { text: 'スケジュール確認', onPress: () => console.log('View schedule', staffId) }
      ]
    )
  }, [])

  const handleBreakCreated = useCallback((breakData: StaffBreakData) => {
    console.log('Break created:', breakData)
    setShowBreakManager(false)
    setSelectedStaffId(null)
    setSelectedTimeSlot(null)
    loadCalendarData() // Refresh calendar to show new break
  }, [loadCalendarData])

  const handleBreakUpdated = useCallback((breakData: StaffBreakData) => {
    console.log('Break updated:', breakData)
    setShowBreakManager(false)
    _setSelectedBreak(null)
    loadCalendarData() // Refresh calendar
  }, [loadCalendarData])

  const handleBreakDeleted = useCallback((breakId: string) => {
    console.log('Break deleted:', breakId)
    setShowBreakManager(false)
    _setSelectedBreak(null)
    loadCalendarData() // Refresh calendar
  }, [loadCalendarData])

  const handleBookingCreated = useCallback((appointment: BusinessAppointment) => {
    console.log('Appointment created:', appointment)
    setShowBookingModal(false)
    setSelectedStaffId(null)
    setSelectedTimeSlot(null)
    loadCalendarData() // Refresh calendar to show new appointment
  }, [loadCalendarData])

  const handleQuickBreak = useCallback(() => {
    // Show quick break menu for current user
    setSelectedStaffId(currentUser.id)
    setSelectedTimeSlot(null)
    setShowBreakManager(true)
  }, [currentUser.id])

  // ============================================
  // COMPUTED VALUES
  // ============================================

  const canManageAllStaff = currentUser.role === 'manager' || currentUser.role === 'admin'

  // ============================================
  // RENDER
  // ============================================

  return (
    <Surface style={styles.container} elevation={1}>
      {/* Header */}
      <View style={styles.header}>
        <JapaneseText style={styles.title}>
          休憩時間管理システム - デモ
        </JapaneseText>
        <JapaneseText style={styles.subtitle}>
          タップして予約や休憩時間を管理
        </JapaneseText>
      </View>

      {/* Calendar View */}
      <CalendarDayView
        selectedDate={selectedDate}
        staffSchedules={staffSchedules}
        loading={loading}
        error={error}
        onCreateAppointment={handleCreateAppointment}
        onAppointmentPress={handleAppointmentPress}
        onBreakPress={handleBreakPress}
        onStaffPress={handleStaffPress}
        operatingHours={{ start: '09:00', end: '18:00' }}
        intervalMinutes={10}
      />

      {/* Quick Break FAB */}
      <Portal>
        <FAB
          icon="coffee"
          label="休憩時間"
          style={styles.fab}
          onPress={handleQuickBreak}
        />
      </Portal>

      {/* Break Time Manager Modal */}
      <BreakTimeManager
        visible={showBreakManager}
        onDismiss={() => {
          setShowBreakManager(false)
          setSelectedStaffId(null)
          setSelectedTimeSlot(null)
          _setSelectedBreak(null)
        }}
        availableStaff={availableStaff}
        selectedDate={selectedDate}
        preSelectedStaffId={selectedStaffId || undefined}
        preSelectedTimeSlot={selectedTimeSlot || undefined}
        onBreakCreated={handleBreakCreated}
        onBreakUpdated={handleBreakUpdated}
        onBreakDeleted={handleBreakDeleted}
        currentUserRole={currentUser.role as 'owner' | 'manager' | 'stylist' | 'assistant'}
        currentUserId={currentUser.id}
      />

      {/* New Booking Modal */}
      <NewBookingModal
        visible={showBookingModal}
        onDismiss={() => {
          setShowBookingModal(false)
          setSelectedStaffId(null)
          setSelectedTimeSlot(null)
        }}
        onBookingCreated={handleBookingCreated}
        prefilledData={{
          selectedDate,
          selectedStaff: selectedStaffId || undefined,
          selectedServices: []
        }}
        availableStaff={availableStaff}
        availableServices={[]} // Load from service management
      />

      {/* Usage Instructions */}
      <View style={styles.instructions}>
        <JapaneseText style={styles.instructionsTitle}>使用方法</JapaneseText>
        <View style={styles.instructionsList}>
          <JapaneseText style={styles.instructionItem}>
            • 空きスロットをタップ → 予約または休憩時間を作成
          </JapaneseText>
          <JapaneseText style={styles.instructionItem}>
            • グレーのブロックをタップ → 休憩時間を編集
          </JapaneseText>
          <JapaneseText style={styles.instructionItem}>
            • スタッフ名をタップ → スタッフメニューを表示
          </JapaneseText>
          <JapaneseText style={styles.instructionItem}>
            • FABボタン → クイック休憩時間設定
          </JapaneseText>
          {canManageAllStaff && (
            <JapaneseText style={[styles.instructionItem, styles.managerNote]}>
              • 管理者権限: 全スタッフの休憩時間を管理可能
            </JapaneseText>
          )}
        </View>
      </View>
    </Surface>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  },
  header: {
    padding: moderateScale(24),
    backgroundColor: SalonXTabletTheme.colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: moderateScale(8)
  },
  subtitle: {
    fontSize: moderateScale(16),
    color: '#FFFFFF',
    opacity: 0.9
  },
  fab: {
    position: 'absolute',
    right: moderateScale(24),
    bottom: moderateScale(24),
    backgroundColor: SalonXTabletTheme.colors.secondary
  },
  instructions: {
    padding: moderateScale(24),
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline
  },
  instructionsTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(16)
  },
  instructionsList: {
    gap: moderateScale(8)
  },
  instructionItem: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    lineHeight: moderateScale(20)
  },
  managerNote: {
    color: SalonXTabletTheme.colors.secondary,
    fontWeight: '500'
  }
})

export default BreakTimeIntegrationExample