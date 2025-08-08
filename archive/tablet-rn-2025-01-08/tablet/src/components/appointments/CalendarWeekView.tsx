/**
 * SalonX Calendar Week View Component
 * =================================
 * 
 * Google Calendar-style 7-day week view for tablet with:
 * - Consolidated daily view (not staff columns)
 * - Appointments stacked/overlapped by day
 * - Color coding by service type
 * - Current time indicator line
 * - Japanese day headers (月, 火, 水, etc.)
 * - Tap navigation to day view
 * - 60fps performance optimized for iPad
 * 
 * Japanese Cultural Compliance:
 * - Uses お客様 for all customer references
 * - Shows 税込 pricing
 * - Polite loading/error messages
 */

import React, { useRef, useCallback, useMemo, useState, useEffect } from 'react'
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  FlatList,
  Animated
} from 'react-native'
import { Surface, Card, ActivityIndicator, IconButton } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTheme } from '../../theme/tabletTheme'
import { formatJapaneseDate, JAPANESE_TERMS } from '../../utils/culturalCompliance'
import type { 
  BusinessAppointment, 
  BusinessStaffSchedule,
  CalendarAppointmentItem
} from '@salonx/shared-types'

// ============================================
// TYPES & INTERFACES
// ============================================

interface CalendarWeekViewProps {
  /** Selected week start date (Monday) */
  weekStartDate: Date
  
  /** Staff schedules for the week */
  staffSchedules: BusinessStaffSchedule[]
  
  /** Loading state */
  loading?: boolean
  
  /** Error state */
  error?: string
  
  /** Callback when day is tapped to navigate to day view */
  onDayPress: (date: Date) => void
  
  /** Callback when appointment is tapped */
  onAppointmentPress: (appointment: BusinessAppointment) => void
  
  /** Callback to navigate to previous week */
  onPreviousWeek: () => void
  
  /** Callback to navigate to next week */
  onNextWeek: () => void
  
  /** Operating hours configuration */
  operatingHours?: {
    start: string // "09:00"
    end: string   // "18:00"
  }
  
  /** Theme for styling */
  theme?: SalonXTheme
}

interface WeekDayData {
  date: Date
  dayOfWeek: string // "月", "火", etc.
  dayNumber: number
  isToday: boolean
  appointments: CalendarAppointmentItem[]
  totalAppointments: number
  utilization: number // 0-100%
}

interface TimeSlotRow {
  time: string // "09:00"
  timeDisplay: string // "9時"
  isCurrentTime: boolean
}

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_OPERATING_HOURS = { start: '09:00', end: '18:00' }
const TIME_SLOT_HEIGHT = moderateScale(60)
const DAY_HEADER_HEIGHT = moderateScale(80)
const TIME_COLUMN_WIDTH = moderateScale(60)
const APPOINTMENT_MIN_HEIGHT = moderateScale(40)
const CURRENT_TIME_LINE_COLOR = '#FF5722'

// Japanese day of week labels
const JAPANESE_DAYS = ['月', '火', '水', '木', '金', '土', '日'] as const

// Service type colors matching CalendarDayView
const SERVICE_COLORS = {
  'カット': { bg: '#E3F2FD', border: '#1976D2', text: '#0D47A1' },
  'カラー': { bg: '#F3E5F5', border: '#7B1FA2', text: '#4A148C' },
  'パーマ': { bg: '#E8F5E8', border: '#388E3C', text: '#1B5E20' },
  'トリート': { bg: '#FFF3E0', border: '#F57C00', text: '#E65100' },
  'スパ': { bg: '#E0F2F1', border: '#00796B', text: '#004D40' },
  'その他': { bg: '#F5F5F5', border: '#616161', text: '#424242' }
} as const

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generates array of 7 days starting from Monday
 */
function generateWeekDays(weekStartDate: Date): Date[] {
  const days: Date[] = []
  const start = new Date(weekStartDate)
  
  for (let i = 0; i < 7; i++) {
    const day = new Date(start)
    day.setDate(start.getDate() + i)
    days.push(day)
  }
  
  return days
}

/**
 * Generates time slots for the operating hours
 */
function generateTimeSlots(start: string, end: string): TimeSlotRow[] {
  const slots: TimeSlotRow[] = []
  const startDate = new Date(`2000-01-01T${start}:00`)
  const endDate = new Date(`2000-01-01T${end}:00`)
  const now = new Date()
  const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
  
  const current = new Date(startDate)
  
  while (current <= endDate) {
    const timeStr = `${current.getHours().toString().padStart(2, '0')}:${current.getMinutes().toString().padStart(2, '0')}`
    const hour = current.getHours()
    
    slots.push({
      time: timeStr,
      timeDisplay: `${hour}時`,
      isCurrentTime: timeStr === currentTimeStr
    })
    
    current.setMinutes(current.getMinutes() + 60) // 1-hour intervals for week view
  }
  
  return slots
}

/**
 * Gets service color from service name
 */
function getServiceColor(serviceName: string): { bg: string; border: string; text: string } {
  for (const [key, color] of Object.entries(SERVICE_COLORS)) {
    if (serviceName.includes(key)) {
      return color
    }
  }
  return SERVICE_COLORS['その他']
}

/**
 * Converts appointments to calendar items for a specific day
 */
function processAppointmentsForDay(
  date: Date,
  staffSchedules: BusinessStaffSchedule[]
): CalendarAppointmentItem[] {
  const dayAppointments: CalendarAppointmentItem[] = []
  
  staffSchedules.forEach(schedule => {
    schedule.appointments?.forEach(appointment => {
      const appointmentDate = new Date(appointment.startTime)
      
      // Check if appointment is on this day
      if (appointmentDate.toDateString() === date.toDateString()) {
        const serviceName = appointment.services?.[0]?.service?.name || 'サービス'
        const color = getServiceColor(serviceName)
        
        dayAppointments.push({
          id: appointment.id,
          title: `${appointment.client?.familyName} ${appointment.client?.givenName} 様`,
          start: new Date(appointment.startTime),
          end: new Date(appointment.endTime),
          resourceId: appointment.staffId,
          backgroundColor: color.bg,
          borderColor: color.border,
          textColor: color.text,
          status: appointment.status,
          clientName: appointment.client?.familyName && appointment.client?.givenName 
            ? `${appointment.client.familyName} ${appointment.client.givenName} 様`
            : 'お客様',
          serviceName,
          isWalkIn: appointment.isWalkIn,
          canEdit: appointment.canBeModified,
          canCancel: appointment.canBeCancelled
        })
      }
    })
  })
  
  // Sort by start time
  return dayAppointments.sort((a, b) => a.start.getTime() - b.start.getTime())
}

/**
 * Processes week data with appointments and utilization
 */
function processWeekData(
  weekDays: Date[],
  staffSchedules: BusinessStaffSchedule[]
): WeekDayData[] {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  
  return weekDays.map((date, index) => {
    const appointments = processAppointmentsForDay(date, staffSchedules)
    const totalStaff = staffSchedules.length
    const workingStaff = staffSchedules.filter(s => s.isAvailable && !s.isDayOff).length
    const utilization = workingStaff > 0 ? Math.min((appointments.length / workingStaff) * 100, 100) : 0
    
    const dayDate = new Date(date)
    dayDate.setHours(0, 0, 0, 0)
    
    return {
      date,
      dayOfWeek: JAPANESE_DAYS[index],
      dayNumber: date.getDate(),
      isToday: dayDate.getTime() === today.getTime(),
      appointments,
      totalAppointments: appointments.length,
      utilization: Math.round(utilization)
    }
  })
}

// ============================================
// MAIN COMPONENT
// ============================================

export const CalendarWeekView: React.FC<CalendarWeekViewProps> = ({
  weekStartDate,
  staffSchedules,
  loading = false,
  error,
  onDayPress,
  onAppointmentPress,
  onPreviousWeek,
  onNextWeek,
  operatingHours = DEFAULT_OPERATING_HOURS,
  theme
}) => {
  const scrollViewRef = useRef<ScrollView>(null)
  const currentTimeLineRef = useRef(new Animated.Value(0)).current
  const [currentTime, _setCurrentTime] = useState(new Date())
  
  // Generate week data
  const weekDays = useMemo(() => generateWeekDays(weekStartDate), [weekStartDate])
  const timeSlots = useMemo(() => generateTimeSlots(operatingHours.start, operatingHours.end), [operatingHours])
  const weekData = useMemo(() => processWeekData(weekDays, staffSchedules), [weekDays, staffSchedules])
  
  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(interval)
  }, [])
  
  // Animate current time line
  useEffect(() => {
    const animateCurrentTimeLine = () => {
      Animated.timing(currentTimeLineRef, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true
      }).start(() => {
        Animated.timing(currentTimeLineRef, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true
        }).start(animateCurrentTimeLine)
      })
    }
    
    animateCurrentTimeLine()
  }, [currentTimeLineRef])
  
  // Calculate current time position
  const getCurrentTimePosition = useCallback(() => {
    const now = new Date()
    const currentHour = now.getHours()
    const currentMinute = now.getMinutes()
    const startHour = parseInt(operatingHours.start.split(':')[0])
    
    if (currentHour < startHour) return -1
    
    const hoursFromStart = currentHour - startHour
    const minutesFraction = currentMinute / 60
    
    return (hoursFromStart + minutesFraction) * TIME_SLOT_HEIGHT
  }, [operatingHours.start])
  
  // Handle day press
  const handleDayPress = useCallback((dayData: WeekDayData) => {
    onDayPress(dayData.date)
  }, [onDayPress])
  
  // Handle appointment press
  const handleAppointmentPress = useCallback((appointmentItem: CalendarAppointmentItem) => {
    // Find the original appointment from staff schedules
    const appointment = staffSchedules
      .flatMap(s => s.appointments || [])
      .find(a => a.id === appointmentItem.id)
    
    if (appointment) {
      onAppointmentPress(appointment)
    }
  }, [staffSchedules, onAppointmentPress])
  
  // Render week header with navigation
  const renderWeekHeader = () => (
    <View style={styles.headerContainer}>
      <IconButton
        icon="chevron-left"
        mode="contained"
        onPress={onPreviousWeek}
        style={styles.navButton}
      />
      
      <Text style={styles.weekTitle}>
        {formatJapaneseDate(weekStartDate)} - {formatJapaneseDate(weekDays[6])}
      </Text>
      
      <IconButton
        icon="chevron-right"
        mode="contained"
        onPress={onNextWeek}
        style={styles.navButton}
      />
    </View>
  )
  
  // Render day headers
  const renderDayHeaders = () => (
    <View style={styles.dayHeadersContainer}>
      <View style={[styles.timeColumnHeader, { width: TIME_COLUMN_WIDTH }]} />
      {weekData.map((dayData) => (
        <TouchableOpacity
          key={dayData.date.toISOString()}
          style={[
            styles.dayHeader,
            dayData.isToday && styles.todayHeader
          ]}
          onPress={() => handleDayPress(dayData)}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.dayOfWeek,
            dayData.isToday && styles.todayText
          ]}>
            {dayData.dayOfWeek}
          </Text>
          <Text style={[
            styles.dayNumber,
            dayData.isToday && styles.todayText
          ]}>
            {dayData.dayNumber}
          </Text>
          <Text style={styles.appointmentCount}>
            {dayData.totalAppointments}件
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  )
  
  // Render appointment in day column
  const renderAppointmentInDay = (appointment: CalendarAppointmentItem, dayWidth: number) => {
    const startHour = parseInt(operatingHours.start.split(':')[0])
    const appointmentStartHour = appointment.start.getHours()
    const appointmentStartMinute = appointment.start.getMinutes()
    const duration = (appointment.end.getTime() - appointment.start.getTime()) / (1000 * 60)
    
    const topPosition = ((appointmentStartHour - startHour) + (appointmentStartMinute / 60)) * TIME_SLOT_HEIGHT
    const height = Math.max((duration / 60) * TIME_SLOT_HEIGHT, APPOINTMENT_MIN_HEIGHT)
    
    return (
      <TouchableOpacity
        key={appointment.id}
        style={[
          styles.weekAppointment,
          {
            top: topPosition,
            height,
            width: dayWidth - moderateScale(8),
            backgroundColor: appointment.backgroundColor,
            borderColor: appointment.borderColor
          }
        ]}
        onPress={() => handleAppointmentPress(appointment)}
        activeOpacity={0.8}
      >
        <Text 
          style={[styles.appointmentClient, { color: appointment.textColor }]} 
          numberOfLines={1}
        >
          {appointment.clientName}
        </Text>
        <Text 
          style={[styles.appointmentService, { color: appointment.textColor }]} 
          numberOfLines={1}
        >
          {appointment.serviceName}
        </Text>
        <Text style={styles.appointmentTime}>
          {appointment.start.getHours().toString().padStart(2, '0')}:
          {appointment.start.getMinutes().toString().padStart(2, '0')}
        </Text>
      </TouchableOpacity>
    )
  }
  
  // Render time slot row
  const renderTimeSlot = ({ item: timeSlot }: { item: TimeSlotRow }) => {
    const screenWidth = Dimensions.get('window').width
    const dayWidth = (screenWidth - TIME_COLUMN_WIDTH) / 7
    const currentTimePosition = getCurrentTimePosition()
    const slotIndex = timeSlots.indexOf(timeSlot)
    const slotPosition = slotIndex * TIME_SLOT_HEIGHT
    
    return (
      <View style={styles.timeSlotRow}>
        {/* Time column */}
        <View style={[styles.timeColumn, { width: TIME_COLUMN_WIDTH }]}>
          <Text style={[
            styles.timeText,
            timeSlot.isCurrentTime && styles.currentTimeText
          ]}>
            {timeSlot.timeDisplay}
          </Text>
        </View>
        
        {/* Day columns */}
        {weekData.map((dayData) => (
          <TouchableOpacity
            key={dayData.date.toISOString()}
            style={[
              styles.dayColumn,
              { width: dayWidth },
              dayData.isToday && styles.todayColumn
            ]}
            onPress={() => handleDayPress(dayData)}
            activeOpacity={0.9}
          >
            {/* Render appointments for this time slot */}
            {dayData.appointments
              .filter(apt => {
                const aptHour = apt.start.getHours()
                const slotHour = parseInt(timeSlot.time.split(':')[0])
                return aptHour === slotHour
              })
              .map(appointment => renderAppointmentInDay(appointment, dayWidth))
            }
          </TouchableOpacity>
        ))}
        
        {/* Current time line */}
        {Math.abs(slotPosition - currentTimePosition) < TIME_SLOT_HEIGHT / 2 && (
          <Animated.View
            style={[
              styles.currentTimeLine,
              {
                opacity: currentTimeLineRef,
                left: TIME_COLUMN_WIDTH,
                width: screenWidth - TIME_COLUMN_WIDTH,
                top: currentTimePosition
              }
            ]}
          />
        )}
      </View>
    )
  }
  
  // Show loading state
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>{JAPANESE_TERMS.loading}</Text>
      </View>
    )
  }
  
  // Show error state
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    )
  }
  
  return (
    <Surface style={styles.container} elevation={1}>
      {/* Week header with navigation */}
      {renderWeekHeader()}
      
      {/* Day headers */}
      {renderDayHeaders()}
      
      {/* Time grid */}
      <FlatList
        ref={scrollViewRef}
        data={timeSlots}
        renderItem={renderTimeSlot}
        keyExtractor={(item) => item.time}
        showsVerticalScrollIndicator={true}
        removeClippedSubviews={true}
        maxToRenderPerBatch={5}
        windowSize={10}
        initialNumToRender={8}
        getItemLayout={(data, index) => ({
          length: TIME_SLOT_HEIGHT,
          offset: TIME_SLOT_HEIGHT * index,
          index
        })}
        style={styles.timeGrid}
        contentContainerStyle={styles.timeGridContent}
      />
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
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA'
  },
  
  loadingText: {
    marginTop: moderateScale(16),
    fontSize: moderateScale(16),
    color: '#666'
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    padding: moderateScale(24)
  },
  
  errorText: {
    fontSize: moderateScale(16),
    color: '#D32F2F',
    textAlign: 'center'
  },
  
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(12),
    backgroundColor: '#2E7D32',
    elevation: 2
  },
  
  navButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)'
  },
  
  weekTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    flex: 1
  },
  
  dayHeadersContainer: {
    flexDirection: 'row',
    height: DAY_HEADER_HEIGHT,
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    elevation: 1
  },
  
  timeColumnHeader: {
    height: DAY_HEADER_HEIGHT,
    backgroundColor: '#EEEEEE',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  dayHeader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(8),
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  todayHeader: {
    backgroundColor: '#E8F5E9'
  },
  
  dayOfWeek: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#424242',
    marginBottom: moderateScale(4)
  },
  
  dayNumber: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: '#333',
    marginBottom: moderateScale(2)
  },
  
  appointmentCount: {
    fontSize: moderateScale(11),
    color: '#666'
  },
  
  todayText: {
    color: '#2E7D32'
  },
  
  timeGrid: {
    flex: 1
  },
  
  timeGridContent: {
    paddingBottom: moderateScale(20)
  },
  
  timeSlotRow: {
    flexDirection: 'row',
    height: TIME_SLOT_HEIGHT,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0'
  },
  
  timeColumn: {
    height: TIME_SLOT_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  timeText: {
    fontSize: moderateScale(12),
    fontWeight: '500',
    color: '#666'
  },
  
  currentTimeText: {
    color: CURRENT_TIME_LINE_COLOR,
    fontWeight: '700'
  },
  
  dayColumn: {
    flex: 1,
    height: TIME_SLOT_HEIGHT,
    borderRightWidth: 1,
    borderRightColor: '#F0F0F0',
    position: 'relative'
  },
  
  todayColumn: {
    backgroundColor: '#FCFFF5'
  },
  
  weekAppointment: {
    position: 'absolute',
    left: moderateScale(4),
    borderRadius: moderateScale(4),
    borderWidth: 1,
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(4),
    justifyContent: 'center',
    zIndex: 1
  },
  
  appointmentClient: {
    fontSize: moderateScale(10),
    fontWeight: '600',
    lineHeight: moderateScale(12)
  },
  
  appointmentService: {
    fontSize: moderateScale(9),
    lineHeight: moderateScale(10),
    marginTop: moderateScale(1)
  },
  
  appointmentTime: {
    fontSize: moderateScale(8),
    color: '#666',
    marginTop: moderateScale(1)
  },
  
  currentTimeLine: {
    position: 'absolute',
    height: 2,
    backgroundColor: CURRENT_TIME_LINE_COLOR,
    zIndex: 10,
    shadowColor: CURRENT_TIME_LINE_COLOR,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.5,
    shadowRadius: 2,
    elevation: 3
  }
})

export default CalendarWeekView