/**
 * SalonX Calendar Month View Component
 * ===================================
 * 
 * Traditional month grid layout for tablet with:
 * - Traditional month grid (7x5/6 calendar layout)
 * - Utilization percentage per day (e.g., 33%)
 * - Color-coded utilization levels (green/yellow/red)
 * - Current date highlighting
 * - Tap navigation to day view
 * - Japanese month/year header
 * - iPad-optimized 60fps scrolling performance
 * 
 * Japanese Cultural Compliance:
 * - Uses お客様 for all customer references
 * - Japanese date formatting (YYYY年MM月)
 * - Polite loading/error messages
 */

import React, { useCallback, useMemo, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  FlatList
} from 'react-native'
import { Surface, IconButton, ActivityIndicator, Badge } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTheme } from '../../theme/tabletTheme'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import type { 
  BusinessAppointment, 
  BusinessStaffSchedule
} from '@salonx/shared-types'

// ============================================
// TYPES & INTERFACES
// ============================================

interface CalendarMonthViewProps {
  /** Selected month date (any date in the month) */
  selectedMonth: Date
  
  /** Staff schedules for the month */
  staffSchedules: BusinessStaffSchedule[]
  
  /** Loading state */
  loading?: boolean
  
  /** Error state */
  error?: string
  
  /** Callback when date is tapped to navigate to day view */
  onDatePress: (date: Date) => void
  
  /** Callback to navigate to previous month */
  onPreviousMonth: () => void
  
  /** Callback to navigate to next month */
  onNextMonth: () => void
  
  /** Theme for styling */
  theme?: SalonXTheme
}

interface MonthDayData {
  date: Date
  dayNumber: number
  isCurrentMonth: boolean
  isToday: boolean
  isWeekend: boolean
  appointments: BusinessAppointment[]
  appointmentCount: number
  utilization: number // 0-100%
  utilizationLevel: 'low' | 'medium' | 'high'
  utilizationColor: string
}

interface WeekRowData {
  weekIndex: number
  days: MonthDayData[]
}

// ============================================
// CONSTANTS
// ============================================

const DAY_CELL_HEIGHT = moderateScale(100)
const HEADER_HEIGHT = moderateScale(60)
const DAY_HEADER_HEIGHT = moderateScale(40)

// Japanese day of week labels
const JAPANESE_DAYS = ['日', '月', '火', '水', '木', '金', '土'] as const

// Utilization color mapping
const UTILIZATION_COLORS = {
  low: '#4CAF50',    // Green (0-33%)
  medium: '#FF9800', // Orange (34-66%)
  high: '#F44336'    // Red (67-100%)
} as const

// Japanese month names
const JAPANESE_MONTHS = [
  '1月', '2月', '3月', '4月', '5月', '6月',
  '7月', '8月', '9月', '10月', '11月', '12月'
] as const

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Gets the first day of the month
 */
function getFirstDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

/**
 * Gets the last day of the month
 */
function getLastDayOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

/**
 * Gets the first date to show in calendar (may be from previous month)
 */
function getCalendarStartDate(monthDate: Date): Date {
  const firstDayOfMonth = getFirstDayOfMonth(monthDate)
  const dayOfWeek = firstDayOfMonth.getDay() // 0 = Sunday
  
  const startDate = new Date(firstDayOfMonth)
  startDate.setDate(startDate.getDate() - dayOfWeek)
  
  return startDate
}

/**
 * Generates all dates to show in the month calendar (42 days = 6 weeks)
 */
function generateMonthDates(monthDate: Date): Date[] {
  const dates: Date[] = []
  const startDate = getCalendarStartDate(monthDate)
  
  for (let i = 0; i < 42; i++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)
    dates.push(date)
  }
  
  return dates
}

/**
 * Gets utilization level based on percentage
 */
function getUtilizationLevel(percentage: number): 'low' | 'medium' | 'high' {
  if (percentage <= 33) return 'low'
  if (percentage <= 66) return 'medium'
  return 'high'
}

/**
 * Calculates appointments and utilization for a specific date
 */
function calculateDayUtilization(
  date: Date,
  staffSchedules: BusinessStaffSchedule[]
): { appointments: BusinessAppointment[]; utilization: number } {
  const dayAppointments: BusinessAppointment[] = []
  let totalStaff = 0
  let workingStaff = 0
  
  staffSchedules.forEach(schedule => {
    // Check if staff is working on this date
    const scheduleDate = new Date(schedule.date)
    if (scheduleDate.toDateString() === date.toDateString()) {
      totalStaff++
      
      if (schedule.isAvailable && !schedule.isDayOff) {
        workingStaff++
      }
      
      // Collect appointments for this day
      schedule.appointments?.forEach(appointment => {
        const appointmentDate = new Date(appointment.startTime)
        if (appointmentDate.toDateString() === date.toDateString()) {
          dayAppointments.push(appointment)
        }
      })
    }
  })
  
  // Calculate utilization based on appointments vs working staff capacity
  const maxAppointmentsPerStaff = 8 // Assume 8 appointments per staff per day max
  const maxCapacity = workingStaff * maxAppointmentsPerStaff
  const utilization = maxCapacity > 0 ? Math.min((dayAppointments.length / maxCapacity) * 100, 100) : 0
  
  return {
    appointments: dayAppointments,
    utilization: Math.round(utilization)
  }
}

/**
 * Processes month dates into calendar data
 */
function processMonthData(
  monthDate: Date,
  staffSchedules: BusinessStaffSchedule[]
): MonthDayData[] {
  const dates = generateMonthDates(monthDate)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const currentMonth = monthDate.getMonth()
  
  return dates.map(date => {
    const { appointments, utilization } = calculateDayUtilization(date, staffSchedules)
    const utilizationLevel = getUtilizationLevel(utilization)
    
    const dayDate = new Date(date)
    dayDate.setHours(0, 0, 0, 0)
    
    return {
      date,
      dayNumber: date.getDate(),
      isCurrentMonth: date.getMonth() === currentMonth,
      isToday: dayDate.getTime() === today.getTime(),
      isWeekend: date.getDay() === 0 || date.getDay() === 6,
      appointments,
      appointmentCount: appointments.length,
      utilization,
      utilizationLevel,
      utilizationColor: UTILIZATION_COLORS[utilizationLevel]
    }
  })
}

/**
 * Groups month data into week rows
 */
function groupIntoWeeks(monthData: MonthDayData[]): WeekRowData[] {
  const weeks: WeekRowData[] = []
  
  for (let i = 0; i < monthData.length; i += 7) {
    weeks.push({
      weekIndex: i / 7,
      days: monthData.slice(i, i + 7)
    })
  }
  
  return weeks
}

// ============================================
// MAIN COMPONENT
// ============================================

export const CalendarMonthView: React.FC<CalendarMonthViewProps> = ({
  selectedMonth,
  staffSchedules,
  loading = false,
  error,
  onDatePress,
  onPreviousMonth,
  onNextMonth,
  theme
}) => {
  // Generate month data
  const monthData = useMemo(() => 
    processMonthData(selectedMonth, staffSchedules), 
    [selectedMonth, staffSchedules]
  )
  const weekRows = useMemo(() => groupIntoWeeks(monthData), [monthData])
  
  // Get formatted month/year
  const monthYear = useMemo(() => {
    const year = selectedMonth.getFullYear()
    const month = JAPANESE_MONTHS[selectedMonth.getMonth()]
    return `${year}年${month}`
  }, [selectedMonth])
  
  // Handle date press
  const handleDatePress = useCallback((dayData: MonthDayData) => {
    onDatePress(dayData.date)
  }, [onDatePress])
  
  // Render month header with navigation
  const renderMonthHeader = () => (
    <View style={styles.headerContainer}>
      <IconButton
        icon="chevron-left"
        mode="contained"
        onPress={onPreviousMonth}
        style={styles.navButton}
      />
      
      <Text style={styles.monthTitle}>{monthYear}</Text>
      
      <IconButton
        icon="chevron-right"
        mode="contained"
        onPress={onNextMonth}
        style={styles.navButton}
      />
    </View>
  )
  
  // Render day of week headers
  const renderDayHeaders = () => (
    <View style={styles.dayHeadersContainer}>
      {JAPANESE_DAYS.map((day, index) => (
        <View key={day} style={[
          styles.dayHeaderCell,
          (index === 0 || index === 6) && styles.weekendHeader
        ]}>
          <Text style={[
            styles.dayHeaderText,
            (index === 0 || index === 6) && styles.weekendHeaderText
          ]}>
            {day}
          </Text>
        </View>
      ))}
    </View>
  )
  
  // Render individual day cell
  const renderDayCell = (dayData: MonthDayData) => (
    <TouchableOpacity
      key={dayData.date.toISOString()}
      style={[
        styles.dayCell,
        !dayData.isCurrentMonth && styles.otherMonthCell,
        dayData.isToday && styles.todayCell,
        dayData.isWeekend && styles.weekendCell
      ]}
      onPress={() => handleDatePress(dayData)}
      activeOpacity={0.7}
    >
      <View style={styles.dayCellContent}>
        {/* Day number */}
        <Text style={[
          styles.dayNumber,
          !dayData.isCurrentMonth && styles.otherMonthText,
          dayData.isToday && styles.todayText,
          dayData.isWeekend && styles.weekendText
        ]}>
          {dayData.dayNumber}
        </Text>
        
        {/* Appointment count and utilization */}
        {dayData.isCurrentMonth && dayData.appointmentCount > 0 && (
          <View style={styles.utilizationContainer}>
            <Badge
              style={[
                styles.utilizationBadge,
                { backgroundColor: dayData.utilizationColor }
              ]}
            >
              {dayData.utilization}%
            </Badge>
            <Text style={styles.appointmentCountText}>
              {dayData.appointmentCount}件
            </Text>
          </View>
        )}
        
        {/* Appointment indicators (dots) */}
        {dayData.isCurrentMonth && dayData.appointmentCount > 0 && (
          <View style={styles.appointmentDots}>
            {Array.from({ length: Math.min(dayData.appointmentCount, 4) }).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.appointmentDot,
                  { backgroundColor: dayData.utilizationColor }
                ]}
              />
            ))}
            {dayData.appointmentCount > 4 && (
              <Text style={styles.moreIndicator}>+</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  )
  
  // Render week row
  const renderWeekRow = ({ item: weekRow }: { item: WeekRowData }) => (
    <View style={styles.weekRow}>
      {weekRow.days.map(dayData => renderDayCell(dayData))}
    </View>
  )
  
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
      {/* Month header with navigation */}
      {renderMonthHeader()}
      
      {/* Day of week headers */}
      {renderDayHeaders()}
      
      {/* Calendar grid */}
      <FlatList
        data={weekRows}
        renderItem={renderWeekRow}
        keyExtractor={(item) => `week-${item.weekIndex}`}
        showsVerticalScrollIndicator={false}
        scrollEnabled={false}
        style={styles.calendarGrid}
        contentContainerStyle={styles.calendarGridContent}
      />
      
      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>稼働率</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: UTILIZATION_COLORS.low }]} />
            <Text style={styles.legendText}>低 (0-33%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: UTILIZATION_COLORS.medium }]} />
            <Text style={styles.legendText}>中 (34-66%)</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: UTILIZATION_COLORS.high }]} />
            <Text style={styles.legendText}>高 (67-100%)</Text>
          </View>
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
    height: HEADER_HEIGHT,
    paddingHorizontal: moderateScale(16),
    backgroundColor: '#2E7D32',
    elevation: 2
  },
  
  navButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)'
  },
  
  monthTitle: {
    fontSize: moderateScale(20),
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
    borderBottomColor: '#E0E0E0'
  },
  
  dayHeaderCell: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  weekendHeader: {
    backgroundColor: '#FFEEEE'
  },
  
  dayHeaderText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#424242'
  },
  
  weekendHeaderText: {
    color: '#D32F2F'
  },
  
  calendarGrid: {
    flex: 1
  },
  
  calendarGridContent: {
    flexGrow: 1
  },
  
  weekRow: {
    flexDirection: 'row',
    height: DAY_CELL_HEIGHT
  },
  
  dayCell: {
    flex: 1,
    height: DAY_CELL_HEIGHT,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderRightColor: '#F0F0F0',
    borderBottomColor: '#F0F0F0',
    backgroundColor: '#FFFFFF'
  },
  
  otherMonthCell: {
    backgroundColor: '#F8F8F8'
  },
  
  todayCell: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
    borderWidth: 2
  },
  
  weekendCell: {
    backgroundColor: '#FFFCFC'
  },
  
  dayCellContent: {
    flex: 1,
    padding: moderateScale(6),
    justifyContent: 'space-between'
  },
  
  dayNumber: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    textAlign: 'right'
  },
  
  otherMonthText: {
    color: '#CCC'
  },
  
  todayText: {
    color: '#2E7D32',
    fontWeight: '700'
  },
  
  weekendText: {
    color: '#D32F2F'
  },
  
  utilizationContainer: {
    alignItems: 'center',
    marginTop: moderateScale(4)
  },
  
  utilizationBadge: {
    fontSize: moderateScale(10),
    minWidth: moderateScale(32),
    height: moderateScale(18),
    lineHeight: moderateScale(18),
    marginBottom: moderateScale(2)
  },
  
  appointmentCountText: {
    fontSize: moderateScale(9),
    color: '#666',
    textAlign: 'center'
  },
  
  appointmentDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: moderateScale(2),
    flexWrap: 'wrap'
  },
  
  appointmentDot: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    marginHorizontal: moderateScale(1),
    marginVertical: moderateScale(1)
  },
  
  moreIndicator: {
    fontSize: moderateScale(8),
    color: '#666',
    marginLeft: moderateScale(2)
  },
  
  legend: {
    backgroundColor: '#FFFFFF',
    padding: moderateScale(16),
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0'
  },
  
  legendTitle: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#333',
    marginBottom: moderateScale(8)
  },
  
  legendItems: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center'
  },
  
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(6)
  },
  
  legendColor: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8)
  },
  
  legendText: {
    fontSize: moderateScale(12),
    color: '#666'
  }
})

export default CalendarMonthView