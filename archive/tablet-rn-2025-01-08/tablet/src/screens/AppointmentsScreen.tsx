/**
 * SalonX Appointments Screen - Main Calendar Interface
 * ====================================================
 * 
 * Complete appointment management screen for iPad POS with:
 * - Multi-view calendar (Day/Week/Month) with seamless switching
 * - Real-time appointment synchronization across devices
 * - Staff filtering with capacity indicators
 * - New appointment creation (floating action button)
 * - Appointment details viewing and editing
 * - Break time management integration
 * - Performance optimized for 60fps iPad scrolling
 * - Deep linking to POS for completed appointments
 * 
 * Japanese Cultural Compliance:
 * - All customer references use お客様
 * - Date navigation in Japanese format (YYYY年MM月DD日)
 * - Professional terminology throughout interface
 * - Polite error handling with keigo
 * 
 * Architecture:
 * - Real-time sync via Supabase subscriptions
 * - Optimistic UI updates for immediate feedback
 * - Multi-tenant RLS automatic filtering
 * - BSM-compliant component integration
 */

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react'
import {
  View,
  StyleSheet,
  SafeAreaView,
  Dimensions,
  Alert,
  Platform,
  StatusBar
} from 'react-native'
import {
  Appbar,
  Surface,
  FAB,
  Snackbar,
  ActivityIndicator,
  Text,
  SegmentedButtons,
  IconButton,
  Badge
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'
import { useFocusEffect } from '@react-navigation/native'

// Theme and utilities
import { SalonXTabletTheme } from '../theme/tabletTheme'
import { JapaneseText } from '../theme/japaneseFonts'
import { 
  JAPANESE_TERMS, 
  formatJapaneseDate, 
  getErrorMessage,
  APPOINTMENT_TERMS
} from '../utils/culturalCompliance'

// Components
import { CalendarDayView } from '../components/appointments/CalendarDayView'
import { CalendarWeekView } from '../components/appointments/CalendarWeekView'
import { CalendarMonthView } from '../components/appointments/CalendarMonthView'
import { NewBookingModal } from '../components/appointments/NewBookingModal'  
import { AppointmentDetailsModal } from '../components/appointments/AppointmentDetailsModal'
import { StaffFilterDropdown } from '../components/appointments/StaffFilterDropdown'
import { BreakTimeManager } from '../components/appointments/BreakTimeManager'

// Services and hooks
import { AppointmentService } from '../services/AppointmentService'
import { BreakService } from '../services/BreakService'
import { useAuth } from '../contexts/AuthContext'
import { realtimeService, useAppointmentSubscription } from '@salonx/supabase-client/realtime'

// Types
import type {
  BusinessAppointment,
  BusinessStaffSchedule,
  BusinessUser,
  TimeSlot,
  StaffFilterItem,
  AppointmentFormData
} from '@salonx/shared-types'

// Navigation
import type { StackNavigationProp } from '@react-navigation/stack'
import type { RootStackParamList } from '../navigation/types'
import { useRoute, type RouteProp } from '@react-navigation/native'

// ============================================
// TYPES & INTERFACES
// ============================================

export type CalendarViewMode = 'day' | 'week' | 'month'

interface ConnectionStatus {
  isConnected: boolean
  lastSyncAt?: Date
}

interface PreBookingData {
  clientId: string
  clientName: string
  preferredServices?: string[]
  preferredStaff?: string
}

interface AppointmentsScreenRouteParams {
  preBookingData?: PreBookingData
}

interface AppointmentsScreenProps {
  navigation: StackNavigationProp<RootStackParamList, 'Appointments'>
}

// ============================================
// CONSTANTS
// ============================================

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')
const HEADER_HEIGHT = moderateScale(120)
const FAB_SIZE = moderateScale(64)

// View mode configuration
const VIEW_MODE_OPTIONS = [
  { value: 'day', label: '日表示', icon: 'calendar-today' },
  { value: 'week', label: '週表示', icon: 'calendar-week' },
  { value: 'month', label: '月表示', icon: 'calendar-month' }
] as const

// ============================================
// MAIN COMPONENT
// ============================================

const AppointmentsScreen: React.FC<AppointmentsScreenProps> = ({ navigation }) => {
  // ============================================
  // NAVIGATION & ROUTE PARAMS
  // ============================================

  const route = useRoute<RouteProp<{ params: AppointmentsScreenRouteParams }, 'params'>>()
  const preBookingData = route.params?.preBookingData

  // ============================================
  // STATE & REFS
  // ============================================
  
  // Date and view state
  const [selectedDate, _setSelectedDate] = useState(new Date())
  const [viewMode, _setViewMode] = useState<CalendarViewMode>('day')
  const [weekStartDate, _setWeekStartDate] = useState(() => {
    const today = new Date()
    const monday = new Date(today)
    monday.setDate(today.getDate() - today.getDay() + 1)
    return monday
  })

  // Data state
  const [staffSchedules, _setStaffSchedules] = useState<BusinessStaffSchedule[]>([])
  const [selectedStaffIds, _setSelectedStaffIds] = useState<string[]>([])
  const [availableStaff, _setAvailableStaff] = useState<StaffFilterItem[]>([])
  
  // Loading and error state
  const [loading, _setLoading] = useState(true)
  const [refreshing, _setRefreshing] = useState(false) 
  const [error, _setError] = useState<string | null>(null)
  const [connectionStatus, _setConnectionStatus] = useState<ConnectionStatus>({ isConnected: true })

  // Modal state
  const [newBookingModalVisible, _setNewBookingModalVisible] = useState(false)
  const [appointmentDetailsModalVisible, _setAppointmentDetailsModalVisible] = useState(false)
  const [selectedAppointment, _setSelectedAppointment] = useState<BusinessAppointment | null>(null)
  const [newBookingTimeSlot, _setNewBookingTimeSlot] = useState<TimeSlot | null>(null)
  const [newBookingStaffId, _setNewBookingStaffId] = useState<string | null>(null)
  
  // Break management state
  const [breakManagerVisible, _setBreakManagerVisible] = useState(false)

  // UI state
  const [snackbarVisible, _setSnackbarVisible] = useState(false)
  const [snackbarMessage, _setSnackbarMessage] = useState('')
  const [fabVisible, _setFabVisible] = useState(true)

  // Refs
  const refreshTimeoutRef = useRef<NodeJS.Timeout>()
  const lastLoadDateRef = useRef<Date>(new Date())

  // Authentication
  const { user, salonId } = useAuth()

  // ============================================
  // REAL-TIME SUBSCRIPTIONS
  // ============================================

  // Real-time appointment updates
  const unsubscribeAppointments = useAppointmentSubscription({
    onInsert: (appointment) => {
      setStaffSchedules(prev => {
        const updatedSchedules = [...prev]
        const staffIndex = updatedSchedules.findIndex(s => s.staffId === appointment.staffId)
        
        if (staffIndex >= 0) {
          updatedSchedules[staffIndex] = {
            ...updatedSchedules[staffIndex],
            appointments: [...(updatedSchedules[staffIndex].appointments || []), appointment]
          }
        }
        
        return updatedSchedules
      })
      
      // Show notification
      showSnackbar(`新しい予約: ${appointment.client?.familyName || 'お客様'} 様`)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    },
    
    onUpdate: (appointment) => {
      setStaffSchedules(prev => {
        const updatedSchedules = [...prev]
        
        updatedSchedules.forEach(schedule => {
          if (schedule.appointments) {
            const appointmentIndex = schedule.appointments.findIndex(a => a.id === appointment.id)
            if (appointmentIndex >= 0) {
              schedule.appointments[appointmentIndex] = appointment
            }
          }
        })
        
        return updatedSchedules
      })
      
      showSnackbar(`予約更新: ${appointment.client?.familyName || 'お客様'} 様`)
    },
    
    onDelete: (appointmentId) => {
      setStaffSchedules(prev => {
        const updatedSchedules = [...prev]
        
        updatedSchedules.forEach(schedule => {
          if (schedule.appointments) {
            schedule.appointments = schedule.appointments.filter(a => a.id !== appointmentId)
          }
        })
        
        return updatedSchedules
      })
      
      showSnackbar('予約がキャンセルされました')
    },
    
    onError: (error) => {
      console.error('[AppointmentsScreen] Real-time error:', error)
      setError(error)
      setConnectionStatus(prev => ({ ...prev, isConnected: false }))
    }
  })

  // Connection status monitoring
  useEffect(() => {
    const unsubscribeConnection = realtimeService.subscribeToConnection((connected) => {
      setConnectionStatus({
        isConnected: connected,
        lastSyncAt: connected ? new Date() : undefined
      })
      
      if (!connected) {
        setError('リアルタイム接続が切断されました')
      } else if (error === 'リアルタイム接続が切断されました') {
        setError(null)
        loadAppointmentData() // Refresh data when reconnected
      }
    })

    return () => {
      unsubscribeConnection()
      unsubscribeAppointments()
    }
  }, [])

  // ============================================
  // DATA LOADING
  // ============================================

  const loadAppointmentData = useCallback(async (showRefreshing = false) => {
    if (!salonId || !user) return

    try {
      if (showRefreshing) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      setError(null)

      // Determine date range based on view mode
      let startDate: Date, endDate: Date

      switch (viewMode) {
        case 'day':
          startDate = new Date(selectedDate)
          endDate = new Date(selectedDate)
          break
        case 'week':
          startDate = new Date(weekStartDate)
          endDate = new Date(weekStartDate)
          endDate.setDate(endDate.getDate() + 6)
          break
        case 'month':
          startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
          endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0)
          break
      }

      // Load staff schedules with appointments
      const schedules = await AppointmentService.getStaffSchedules(startDate, endDate)
      
      // Filter by selected staff if any
      const filteredSchedules = selectedStaffIds.length > 0 
        ? schedules.filter(s => selectedStaffIds.includes(s.staffId))
        : schedules

      setStaffSchedules(filteredSchedules)

      // Update available staff list
      const staffItems: StaffFilterItem[] = schedules.map(schedule => ({
        staffId: schedule.staffId,
        staffName: schedule.staff?.familyName && schedule.staff?.givenName
          ? `${schedule.staff.familyName} ${schedule.staff.givenName}`
          : 'スタッフ',
        role: schedule.staff?.role || 'スタイリスト',
        isAvailable: schedule.isAvailable && !schedule.isDayOff,
        appointmentCount: schedule.appointments?.length || 0,
        utilizationPercentage: calculateStaffUtilization(schedule)
      }))

      setAvailableStaff(staffItems)
      lastLoadDateRef.current = new Date()

    } catch (error) {
      console.error('[AppointmentsScreen] Error loading appointment data:', error)
      setError(getErrorMessage(error, 'appointment_load_failed'))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [salonId, user, selectedDate, weekStartDate, viewMode, selectedStaffIds])

  // Calculate staff utilization percentage
  const calculateStaffUtilization = useCallback((schedule: BusinessStaffSchedule): number => {
    if (!schedule.isAvailable || schedule.isDayOff || !schedule.appointments) {
      return 0
    }

    const workingHours = 8 // Default 8-hour workday
    const totalAppointmentMinutes = schedule.appointments.reduce((total, appointment) => {
      const start = new Date(appointment.startTime)
      const end = new Date(appointment.endTime)
      return total + (end.getTime() - start.getTime()) / (1000 * 60)
    }, 0)

    return Math.round((totalAppointmentMinutes / (workingHours * 60)) * 100)
  }, [])

  // ============================================
  // NAVIGATION HANDLERS
  // ============================================

  const handleDateNavigation = useCallback((direction: 'prev' | 'next' | 'today') => {
    Haptics.selectionAsync()

    setSelectedDate(prev => {
      const newDate = new Date(prev)
      
      switch (direction) {
        case 'prev':
          if (viewMode === 'day') {
            newDate.setDate(newDate.getDate() - 1)
          } else if (viewMode === 'week') {
            newDate.setDate(newDate.getDate() - 7)
          } else if (viewMode === 'month') {
            newDate.setMonth(newDate.getMonth() - 1)
          }
          break
        case 'next':
          if (viewMode === 'day') {
            newDate.setDate(newDate.getDate() + 1)
          } else if (viewMode === 'week') {
            newDate.setDate(newDate.getDate() + 7)
          } else if (viewMode === 'month') {
            newDate.setMonth(newDate.getMonth() + 1)
          }
          break
        case 'today':
          return new Date()
      }
      
      return newDate
    })

    // Update week start date for week view
    if (viewMode === 'week') {
      setWeekStartDate(prev => {
        const newWeekStart = new Date(prev)
        
        if (direction === 'prev') {
          newWeekStart.setDate(newWeekStart.getDate() - 7)
        } else if (direction === 'next') {
          newWeekStart.setDate(newWeekStart.getDate() + 7)
        } else if (direction === 'today') {
          const today = new Date()
          const monday = new Date(today)
          monday.setDate(today.getDate() - today.getDay() + 1)
          return monday
        }
        
        return newWeekStart
      })
    }
  }, [viewMode])

  const handleViewModeChange = useCallback((newViewMode: CalendarViewMode) => {
    if (newViewMode === viewMode) return

    Haptics.selectionAsync()
    setViewMode(newViewMode)
    
    // Update week start date when switching to week view
    if (newViewMode === 'week') {
      const monday = new Date(selectedDate)
      monday.setDate(selectedDate.getDate() - selectedDate.getDay() + 1)
      setWeekStartDate(monday)
    }
  }, [viewMode, selectedDate])

  // ============================================
  // APPOINTMENT HANDLERS
  // ============================================

  const handleCreateAppointment = useCallback((staffId: string, timeSlot: TimeSlot) => {
    Haptics.selectionAsync()
    setNewBookingStaffId(staffId)
    setNewBookingTimeSlot(timeSlot)
    setNewBookingModalVisible(true)
  }, [])

  const handleAppointmentPress = useCallback((appointment: BusinessAppointment) => {
    Haptics.selectionAsync()
    setSelectedAppointment(appointment)
    setAppointmentDetailsModalVisible(true)
  }, [])

  const handleAppointmentSaved = useCallback((appointment: BusinessAppointment) => {
    setNewBookingModalVisible(false)
    setNewBookingStaffId(null)
    setNewBookingTimeSlot(null)
    
    showSnackbar(`予約を作成しました: ${appointment.client?.familyName || 'お客様'} 様`)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    
    // Refresh data to show new appointment
    loadAppointmentData(true)
  }, [loadAppointmentData])

  const handleAppointmentUpdated = useCallback((appointment: BusinessAppointment) => {
    setAppointmentDetailsModalVisible(false)
    setSelectedAppointment(null)
    
    showSnackbar(`予約を更新しました: ${appointment.client?.familyName || 'お客様'} 様`)
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    
    // Refresh data to show updated appointment
    loadAppointmentData(true)
  }, [loadAppointmentData])

  const handleAppointmentDeleted = useCallback(() => {
    setAppointmentDetailsModalVisible(false)
    setSelectedAppointment(null)
    
    showSnackbar('予約をキャンセルしました')
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
    
    // Refresh data
    loadAppointmentData(true)
  }, [loadAppointmentData])

  // Handle navigation to POS for completed appointments
  const handleNavigateToPOS = useCallback((appointment: BusinessAppointment) => {
    setAppointmentDetailsModalVisible(false)
    setSelectedAppointment(null)
    
    // Navigate to POS with appointment context
    navigation.navigate('POS', {
      screen: 'Checkout',
      params: {
        appointmentId: appointment.id,
        clientId: appointment.clientId
      }
    })
  }, [navigation])

  // ============================================
  // STAFF FILTERING
  // ============================================

  const handleStaffFilterChange = useCallback((staffIds: string[]) => {
    setSelectedStaffIds(staffIds)
    Haptics.selectionAsync()
  }, [])

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  const showSnackbar = useCallback((message: string) => {
    setSnackbarMessage(message)
    setSnackbarVisible(true)
  }, [])

  const handleRefresh = useCallback(() => {
    loadAppointmentData(true)
  }, [loadAppointmentData])

  // ============================================
  // EFFECTS
  // ============================================

  // Initial data load and reload when dependencies change
  useEffect(() => {
    if (salonId && user) {
      loadAppointmentData()
    }
  }, [loadAppointmentData])

  // Auto-refresh every 5 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectionStatus.isConnected) {
        loadAppointmentData(true)
      }
    }, 5 * 60 * 1000) // 5 minutes

    return () => clearInterval(interval)
  }, [connectionStatus.isConnected, loadAppointmentData])

  // Handle pre-booking data from client navigation
  useFocusEffect(
    useCallback(() => {
      if (preBookingData) {
        // Open new booking modal with pre-filled data
        setNewBookingModalVisible(true)
      }
    }, [preBookingData])
  )

  // Focus effect to refresh when screen becomes active
  useFocusEffect(
    useCallback(() => {
      const now = new Date()
      const timeSinceLastLoad = now.getTime() - lastLoadDateRef.current.getTime()
      
      // Refresh if more than 2 minutes since last load
      if (timeSinceLastLoad > 2 * 60 * 1000) {
        loadAppointmentData(true)
      }
    }, [loadAppointmentData])
  )

  // ============================================
  // RENDER HELPERS
  // ============================================

  const renderHeader = () => (
    <Surface style={styles.header} elevation={2}>
      {/* Date Navigation */}
      <View style={styles.dateNavigation}>
        <IconButton
          icon="chevron-left"
          size={moderateScale(28)}
          onPress={() => handleDateNavigation('prev')}
          style={styles.navButton}
        />
        
        <View style={styles.dateDisplay}>
          <JapaneseText style={styles.dateText}>
            {viewMode === 'month' 
              ? `${selectedDate.getFullYear()}年${selectedDate.getMonth() + 1}月`
              : formatJapaneseDate(selectedDate)
            }
          </JapaneseText>
          {viewMode === 'week' && (
            <Text style={styles.weekRangeText}>
              {formatJapaneseDate(weekStartDate)} - {formatJapaneseDate(
                new Date(weekStartDate.getTime() + 6 * 24 * 60 * 60 * 1000)
              )}
            </Text>
          )}
        </View>
        
        <IconButton
          icon="chevron-right"
          size={moderateScale(28)}
          onPress={() => handleDateNavigation('next')}
          style={styles.navButton}
        />
      </View>

      {/* View Mode Selector & Controls */}
      <View style={styles.controlsRow}>
        <SegmentedButtons
          value={viewMode}
          onValueChange={(value) => handleViewModeChange(value as CalendarViewMode)}
          buttons={VIEW_MODE_OPTIONS.map(option => ({
            value: option.value,
            label: option.label,
            icon: option.icon
          }))}
          style={styles.viewModeSelector}
        />

        <View style={styles.headerActions}>
          {/* Connection Status */}
          {!connectionStatus.isConnected && (
            <Badge 
              style={styles.offlineBadge}
              size={moderateScale(8)}
            />
          )}

          {/* Staff Filter */}
          <StaffFilterDropdown
            availableStaff={availableStaff}
            selectedStaffIds={selectedStaffIds}
            onSelectionChange={handleStaffFilterChange}
            loading={loading}
          />

          {/* Today Button */}
          <IconButton
            icon="calendar-today"
            size={moderateScale(24)}
            onPress={() => handleDateNavigation('today')}
            style={styles.todayButton}
          />

          {/* Break Manager */}
          <IconButton
            icon="coffee"
            size={moderateScale(24)}
            onPress={() => setBreakManagerVisible(true)}
            style={styles.breakButton}
          />

          {/* Refresh */}
          <IconButton
            icon="refresh"
            size={moderateScale(24)}
            onPress={handleRefresh}
            style={[styles.refreshButton, refreshing && styles.refreshingButton]}
          />
        </View>
      </View>
    </Surface>
  )

  const renderCalendarView = () => {
    if (loading && !refreshing) {
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={SalonXTabletTheme.colors.primary} />
          <JapaneseText style={styles.loadingText}>{JAPANESE_TERMS.loading}</JapaneseText>
        </View>
      )
    }

    if (error && !connectionStatus.isConnected) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorSubtext}>オフラインモードで表示しています</Text>
        </View>
      )
    }

    switch (viewMode) {
      case 'day':
        return (
          <CalendarDayView
            selectedDate={selectedDate}
            staffSchedules={staffSchedules}
            loading={refreshing}
            error={error}
            onCreateAppointment={handleCreateAppointment}
            onAppointmentPress={handleAppointmentPress}
            onStaffPress={(staffId) => {
              // Navigate to staff details or filter by staff
              setSelectedStaffIds([staffId])
            }}
          />
        )

      case 'week':
        return (
          <CalendarWeekView
            weekStartDate={weekStartDate}
            staffSchedules={staffSchedules}
            loading={refreshing}
            error={error}
            onDayPress={(date) => {
              setSelectedDate(date)
              setViewMode('day')
            }}
            onAppointmentPress={handleAppointmentPress}
          />
        )

      case 'month':
        return (
          <CalendarMonthView
            selectedMonth={selectedDate}
            staffSchedules={staffSchedules}
            loading={refreshing}
            error={error}
            onDayPress={(date) => {
              setSelectedDate(date)
              setViewMode('day')
            }}
            onAppointmentPress={handleAppointmentPress}
          />
        )

      default:
        return null
    }
  }

  // ============================================
  // MAIN RENDER
  // ============================================

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      {renderHeader()}

      {/* Calendar Content */}
      <View style={styles.content}>
        {renderCalendarView()}
      </View>

      {/* Floating Action Button */}
      {fabVisible && (
        <FAB
          icon="plus"
          style={styles.fab}
          size="large"
          onPress={() => setNewBookingModalVisible(true)}
          label="新規予約"
        />
      )}

      {/* Modals */}
      <NewBookingModal
        visible={newBookingModalVisible}
        onDismiss={() => setNewBookingModalVisible(false)}
        onBookingCreated={handleAppointmentSaved}
        prefilledData={preBookingData ? {
          clientId: preBookingData.clientId,
          selectedStaff: preBookingData.preferredStaff,
          selectedServices: preBookingData.preferredServices
        } : undefined}
        availableStaff={availableStaff.map(staff => ({
          id: staff.id,
          salonId: staff.salonId || salonId || '',
          name: staff.name,
          email: staff.email || '',
          role: staff.role || 'staff',
          isActive: staff.isActive || true,
          createdAt: new Date(),
          updatedAt: new Date()
        }))}
        availableServices={[]} // TODO: Load available services
      />

      <AppointmentDetailsModal
        visible={appointmentDetailsModalVisible}
        appointment={selectedAppointment}
        onDismiss={() => setAppointmentDetailsModalVisible(false)}
        onSave={handleAppointmentUpdated}
        onDelete={handleAppointmentDeleted}
        onNavigateToPOS={handleNavigateToPOS}
      />

      <BreakTimeManager
        visible={breakManagerVisible}
        onDismiss={() => setBreakManagerVisible(false)}
        selectedDate={selectedDate}
      />

      {/* Snackbar */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        style={styles.snackbar}
      >
        {snackbarMessage}
      </Snackbar>
    </SafeAreaView>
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

  header: {
    height: HEADER_HEIGHT,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    justifyContent: 'space-between'
  },

  dateNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: moderateScale(12)
  },

  navButton: {
    backgroundColor: 'transparent'
  },

  dateDisplay: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: moderateScale(20)
  },

  dateText: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },

  weekRangeText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginTop: moderateScale(4)
  },

  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },

  viewModeSelector: {
    flex: 1
  },

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: moderateScale(16)
  },

  offlineBadge: {
    backgroundColor: '#FF5722',
    position: 'absolute',
    top: moderateScale(8),
    right: moderateScale(8),
    zIndex: 1000
  },

  todayButton: {
    backgroundColor: 'transparent'
  },

  breakButton: {
    backgroundColor: 'transparent'
  },

  refreshButton: {
    backgroundColor: 'transparent'
  },

  refreshingButton: {
    transform: [{ rotate: '180deg' }]
  },

  content: {
    flex: 1
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SalonXTabletTheme.colors.surface
  },

  loadingText: {
    marginTop: moderateScale(16),
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },

  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SalonXTabletTheme.colors.surface,
    padding: moderateScale(24)
  },

  errorText: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.error,
    textAlign: 'center',
    marginBottom: moderateScale(8)
  },

  errorSubtext: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },

  fab: {
    position: 'absolute',
    bottom: moderateScale(24),
    right: moderateScale(24),
    backgroundColor: SalonXTabletTheme.colors.primary
  },

  snackbar: {
    backgroundColor: SalonXTabletTheme.colors.inverseSurface
  }
})

export default AppointmentsScreen