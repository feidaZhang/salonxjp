/**
 * SalonX Calendar Day View Component
 * 
 * Horizontal timeline grid displaying daily appointments with:
 * - 10-minute interval time slots (09:00 - 18:00)
 * - Capacity indicators per time slot
 * - Staff rows with color-coded appointment blocks
 * - Gray blocks for breaks and non-working hours
 * - Japanese cultural compliance (お客様, 税込)
 * - iPad-optimized 60fps scrolling performance
 * - Touch handlers for appointment creation/editing
 * 
 * Based on epic2-irms-calendar.png design specification
 */

import React, { useRef, useCallback, useMemo, useState, useEffect } from 'react'
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  Dimensions,
  StyleSheet,
  VirtualizedList,
  ListRenderItem
} from 'react-native'
import { Surface, Card, Badge, ActivityIndicator } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTheme } from '../../theme/tabletTheme'
import { formatJapaneseDate, JAPANESE_TERMS } from '../../utils/culturalCompliance'

// Services
import { BreakService } from '../../services/BreakService'

import type { 
  BusinessAppointment, 
  BusinessStaffSchedule, 
  TimeSlot,
  CalendarAppointmentItem,
  StaffScheduleSlot 
} from '@salonx/shared-types'

// Break types (imported from BreakService)
import type { StaffBreakData } from '../../services/BreakService'

// ============================================
// TYPES & INTERFACES
// ============================================

interface CalendarDayViewProps {
  /** Selected date for the calendar view */
  selectedDate: Date
  
  /** Staff schedules with appointments for the day */
  staffSchedules: BusinessStaffSchedule[]
  
  /** Loading state */
  loading?: boolean
  
  /** Error state */
  error?: string
  
  /** Callback when empty slot is tapped to create appointment */
  onCreateAppointment: (staffId: string, timeSlot: TimeSlot) => void
  
  /** Callback when appointment is tapped to view/edit */
  onAppointmentPress: (appointment: BusinessAppointment) => void
  
  /** Callback when break is tapped to view/edit */
  onBreakPress?: (breakData: StaffBreakData) => void
  
  /** Callback when staff member is selected */
  onStaffPress?: (staffId: string) => void
  
  /** Operating hours configuration */
  operatingHours?: {
    start: string // "09:00"
    end: string   // "18:00"
  }
  
  /** Time slot interval in minutes */
  intervalMinutes?: number
  
  /** Theme for styling */
  theme?: SalonXTheme
}

interface TimeGridData {
  timeSlots: string[] // ["09:00", "09:10", ...]
  staffRows: StaffRowData[]
  capacityData: CapacitySlotData[]
}

interface StaffRowData {
  staffId: string
  staffName: string
  role: string
  schedule: BusinessStaffSchedule
  appointmentBlocks: AppointmentBlock[]
  breakBlocks: BreakBlock[]
  staffBreaks: StaffBreakBlock[] // Actual break appointments
}

interface AppointmentBlock {
  id: string
  appointment: BusinessAppointment
  startSlotIndex: number
  slotSpan: number
  color: string
  textColor: string
  clientName: string
  serviceName: string
}

interface BreakBlock {
  startSlotIndex: number
  slotSpan: number
  type: 'break' | 'unavailable'
}

interface StaffBreakBlock {
  id: string
  breakData: StaffBreakData
  startSlotIndex: number
  slotSpan: number
  breakTypeDisplay: string
  canEdit: boolean
}

interface CapacitySlotData {
  timeSlot: string
  available: number
  total: number
  utilization: number // 0-100%
}

// ============================================
// CONSTANTS
// ============================================

const DEFAULT_OPERATING_HOURS = { start: '09:00', end: '18:00' }
const DEFAULT_INTERVAL_MINUTES = 10
const SLOT_WIDTH = moderateScale(60)
const STAFF_ROW_HEIGHT = moderateScale(80)
const HEADER_HEIGHT = moderateScale(50)
const CAPACITY_ROW_HEIGHT = moderateScale(40)
const STAFF_NAME_WIDTH = moderateScale(160)

// Service type colors matching the design
const SERVICE_COLORS = {
  'カット': { bg: '#E3F2FD', border: '#1976D2', text: '#0D47A1' },     // Blue - Cut
  'カラー': { bg: '#F3E5F5', border: '#7B1FA2', text: '#4A148C' },     // Purple - Color  
  'パーマ': { bg: '#E8F5E8', border: '#388E3C', text: '#1B5E20' },     // Green - Perm
  'トリート': { bg: '#FFF3E0', border: '#F57C00', text: '#E65100' },    // Orange - Treatment
  'スパ': { bg: '#E0F2F1', border: '#00796B', text: '#004D40' },       // Teal - Spa 
  'その他': { bg: '#F5F5F5', border: '#616161', text: '#424242' }      // Gray - Other
} as const

// ============================================
// UTILITY FUNCTIONS  
// ============================================

/**
 * Generates time slots array for the operating hours
 */
function generateTimeSlots(start: string, end: string, intervalMinutes: number): string[] {
  const slots: string[] = []
  const startDate = new Date(`2000-01-01T${start}:00`)
  const endDate = new Date(`2000-01-01T${end}:00`)
  
  const current = new Date(startDate)
  
  while (current <= endDate) {
    const hours = current.getHours().toString().padStart(2, '0')
    const minutes = current.getMinutes().toString().padStart(2, '0')
    slots.push(`${hours}:${minutes}`)
    
    current.setMinutes(current.getMinutes() + intervalMinutes)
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
 * Converts time string to slot index
 */
function timeToSlotIndex(timeStr: string, timeSlots: string[]): number {
  return timeSlots.findIndex(slot => slot === timeStr)
}

/**
 * Calculates slot span for appointment duration
 */
function calculateSlotSpan(durationMinutes: number, intervalMinutes: number): number {
  return Math.ceil(durationMinutes / intervalMinutes)
}

/**
 * Processes staff schedule into calendar display data
 */
function processStaffScheduleData(
  staffSchedules: BusinessStaffSchedule[],
  breakData: StaffBreakData[],
  timeSlots: string[],
  intervalMinutes: number
): StaffRowData[] {
  return staffSchedules.map(schedule => {
    const appointmentBlocks: AppointmentBlock[] = []
    const breakBlocks: BreakBlock[] = []
    const staffBreaks: StaffBreakBlock[] = []
    
    // Process appointments
    schedule.appointments?.forEach(appointment => {
      const startTime = new Date(appointment.startTime)
      const endTime = new Date(appointment.endTime)
      const startTimeStr = `${startTime.getHours().toString().padStart(2, '0')}:${startTime.getMinutes().toString().padStart(2, '0')}`
      const duration = (endTime.getTime() - startTime.getTime()) / (1000 * 60)
      
      const startSlotIndex = timeToSlotIndex(startTimeStr, timeSlots)
      const slotSpan = calculateSlotSpan(duration, intervalMinutes)
      
      if (startSlotIndex >= 0) {
        const serviceName = appointment.services?.[0]?.service?.name || 'サービス'
        const color = getServiceColor(serviceName)
        
        appointmentBlocks.push({
          id: appointment.id,
          appointment,
          startSlotIndex,
          slotSpan,
          color: color.bg,
          textColor: color.text,
          clientName: appointment.client?.familyName && appointment.client?.givenName 
            ? `${appointment.client.familyName} ${appointment.client.givenName} 様`
            : 'お客様',
          serviceName
        })
      }
    })
    
    // Process staff breaks (actual break appointments)
    const staffBreakData = breakData.filter(breakItem => breakItem.staffId === schedule.staffId)
    staffBreakData.forEach(breakItem => {
      const startSlotIndex = timeToSlotIndex(breakItem.startTime, timeSlots)
      const slotSpan = calculateSlotSpan(breakItem.duration, intervalMinutes)
      
      if (startSlotIndex >= 0) {
        staffBreaks.push({
          id: breakItem.id!,
          breakData: breakItem,
          startSlotIndex,
          slotSpan,
          breakTypeDisplay: breakItem.breakTypeDisplay,
          canEdit: breakItem.canBeEdited
        })
      }
    })
    
    // Process breaks
    if (schedule.breakStart && schedule.breakEnd && schedule.isAvailable) {
      const breakStartIndex = timeToSlotIndex(schedule.breakStart, timeSlots)
      const breakEndIndex = timeToSlotIndex(schedule.breakEnd, timeSlots)
      
      if (breakStartIndex >= 0 && breakEndIndex >= 0) {
        breakBlocks.push({
          startSlotIndex: breakStartIndex,
          slotSpan: breakEndIndex - breakStartIndex,
          type: 'break'
        })
      }
    }
    
    // Process unavailable periods (before start, after end)
    if (!schedule.isAvailable || schedule.isDayOff) {
      breakBlocks.push({
        startSlotIndex: 0,
        slotSpan: timeSlots.length,
        type: 'unavailable'
      })
    } else {
      if (schedule.startTime) {
        const workStartIndex = timeToSlotIndex(schedule.startTime, timeSlots)
        if (workStartIndex > 0) {
          breakBlocks.push({
            startSlotIndex: 0,
            slotSpan: workStartIndex,
            type: 'unavailable'
          })
        }
      }
      
      if (schedule.endTime) {
        const workEndIndex = timeToSlotIndex(schedule.endTime, timeSlots)
        if (workEndIndex >= 0 && workEndIndex < timeSlots.length) {
          breakBlocks.push({
            startSlotIndex: workEndIndex,
            slotSpan: timeSlots.length - workEndIndex,
            type: 'unavailable'
          })
        }
      }
    }
    
    return {
      staffId: schedule.staffId,
      staffName: schedule.staff?.familyName && schedule.staff?.givenName
        ? `${schedule.staff.familyName} ${schedule.staff.givenName}`
        : 'スタッフ',
      role: schedule.staff?.role || 'スタイリスト',
      schedule,
      appointmentBlocks,
      breakBlocks,
      staffBreaks
    }
  })
}

/**
 * Calculates capacity data for each time slot
 */
function calculateCapacityData(
  staffRows: StaffRowData[],
  timeSlots: string[]
): CapacitySlotData[] {
  return timeSlots.map(timeSlot => {
    let available = 0
    let total = 0
    
    staffRows.forEach(staffRow => {
      const slotIndex = timeSlots.indexOf(timeSlot)
      
      // Check if staff is working at this time
      const isWorking = !staffRow.breakBlocks.some(block => 
        slotIndex >= block.startSlotIndex && 
        slotIndex < block.startSlotIndex + block.slotSpan &&
        block.type === 'unavailable'
      )
      
      if (isWorking) {
        total++
        
        // Check if staff has appointment at this time
        const hasAppointment = staffRow.appointmentBlocks.some(block =>
          slotIndex >= block.startSlotIndex && 
          slotIndex < block.startSlotIndex + block.slotSpan
        )
        
        // Check if staff is on break (schedule break)
        const isOnBreak = staffRow.breakBlocks.some(block =>
          slotIndex >= block.startSlotIndex && 
          slotIndex < block.startSlotIndex + block.slotSpan &&
          block.type === 'break'
        )
        
        // Check if staff has scheduled break appointment
        const hasStaffBreak = staffRow.staffBreaks.some(breakBlock =>
          slotIndex >= breakBlock.startSlotIndex && 
          slotIndex < breakBlock.startSlotIndex + breakBlock.slotSpan
        )
        
        if (!hasAppointment && !isOnBreak && !hasStaffBreak) {
          available++
        }
      }
    })
    
    return {
      timeSlot,
      available,
      total,
      utilization: total > 0 ? ((total - available) / total) * 100 : 0
    }
  })
}

// ============================================
// MAIN COMPONENT
// ============================================

export const CalendarDayView: React.FC<CalendarDayViewProps> = ({
  selectedDate,
  staffSchedules,
  loading = false,
  error,
  onCreateAppointment,
  onAppointmentPress,
  onBreakPress,
  onStaffPress,
  operatingHours = DEFAULT_OPERATING_HOURS,
  intervalMinutes = DEFAULT_INTERVAL_MINUTES,
  theme
}) => {
  const scrollViewRef = useRef<ScrollView>(null)
  const [contentWidth, _setContentWidth] = useState(0)
  const [isScrolling, _setIsScrolling] = useState(false)
  const [breakData, _setBreakData] = useState<StaffBreakData[]>([])
  const [loadingBreaks, _setLoadingBreaks] = useState(false)
  
  // Load break data when date changes
  useEffect(() => {
    const loadBreakData = async () => {
      setLoadingBreaks(true)
      try {
        const breaks = await BreakService.getBreaksForDate(selectedDate)
        setBreakData(breaks)
      } catch (error) {
        console.error('Failed to load break data:', error)
        setBreakData([])
      } finally {
        setLoadingBreaks(false)
      }
    }
    
    loadBreakData()
  }, [selectedDate])

  // Generate time grid data
  const timeGridData: TimeGridData = useMemo(() => {
    const timeSlots = generateTimeSlots(operatingHours.start, operatingHours.end, intervalMinutes)
    const staffRows = processStaffScheduleData(staffSchedules, breakData, timeSlots, intervalMinutes)
    const capacityData = calculateCapacityData(staffRows, timeSlots)
    
    return { timeSlots, staffRows, capacityData }
  }, [staffSchedules, breakData, operatingHours, intervalMinutes])
  
  // Calculate total content width
  useEffect(() => {
    const totalWidth = STAFF_NAME_WIDTH + (timeGridData.timeSlots.length * SLOT_WIDTH)
    setContentWidth(totalWidth)
  }, [timeGridData.timeSlots.length])
  
  // Scroll to current time on mount
  useEffect(() => {
    const now = new Date()
    const currentTimeStr = `${now.getHours().toString().padStart(2, '0')}:${Math.floor(now.getMinutes() / intervalMinutes) * intervalMinutes}`
    const currentSlotIndex = timeGridData.timeSlots.findIndex(slot => slot >= currentTimeStr)
    
    if (currentSlotIndex >= 0 && scrollViewRef.current) {
      const scrollX = Math.max(0, (currentSlotIndex * SLOT_WIDTH) - (Dimensions.get('window').width / 2))
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ x: scrollX, animated: true })
      }, 100)
    }
  }, [timeGridData.timeSlots, intervalMinutes])
  
  // Handle slot press
  const handleSlotPress = useCallback((staffId: string, slotIndex: number) => {
    const timeSlot = timeGridData.timeSlots[slotIndex]
    const staffRow = timeGridData.staffRows.find(row => row.staffId === staffId)
    
    if (!staffRow || !timeSlot) return
    
    // Check if slot is available
    const hasAppointment = staffRow.appointmentBlocks.some(block =>
      slotIndex >= block.startSlotIndex && slotIndex < block.startSlotIndex + block.slotSpan
    )
    
    const isUnavailable = staffRow.breakBlocks.some(block =>
      slotIndex >= block.startSlotIndex && slotIndex < block.startSlotIndex + block.slotSpan
    )
    
    if (hasAppointment) {
      // Find and open existing appointment
      const appointmentBlock = staffRow.appointmentBlocks.find(block =>
        slotIndex >= block.startSlotIndex && slotIndex < block.startSlotIndex + block.slotSpan
      )
      if (appointmentBlock) {
        onAppointmentPress(appointmentBlock.appointment)
      }
    } else if (!isUnavailable) {
      // Create new appointment
      const [hours, minutes] = timeSlot.split(':').map(Number)
      const slotDate = new Date(selectedDate)
      slotDate.setHours(hours, minutes, 0, 0)
      
      const timeSlotData: TimeSlot = {
        startTime: timeSlot,
        endTime: timeGridData.timeSlots[slotIndex + 1] || timeSlot,
        date: slotDate,
        staffId,
        isAvailable: true,
        isBooked: false,
        isBreak: false,
        durationMinutes: intervalMinutes
      }
      
      onCreateAppointment(staffId, timeSlotData)
    }
  }, [timeGridData, selectedDate, intervalMinutes, onCreateAppointment, onAppointmentPress])
  
  // Render time header
  const renderTimeHeader = () => (
    <View style={styles.timeHeader}>
      <View style={[styles.staffNameHeader, { width: STAFF_NAME_WIDTH }]}>
        <Text style={styles.headerText}>時間</Text>
      </View>
      <ScrollView 
        horizontal 
        ref={scrollViewRef}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScrollBeginDrag={() => setIsScrolling(true)}
        onScrollEndDrag={() => setIsScrolling(false)}
      >
        <View style={styles.timeSlots}>
          {timeGridData.timeSlots.map((timeSlot, index) => (
            <View key={timeSlot} style={[styles.timeSlot, { width: SLOT_WIDTH }]}>
              {index % 6 === 0 && ( // Show hour markers every 60 minutes (6 slots)
                <Text style={styles.timeText}>{timeSlot}</Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
  
  // Render capacity indicator row
  const renderCapacityRow = () => (
    <View style={styles.capacityRow}>
      <View style={[styles.staffNameCell, { width: STAFF_NAME_WIDTH }]}>
        <Text style={styles.capacityLabel}>空き容量</Text>
      </View>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentOffset={{ x: scrollViewRef.current?.contentOffset?.x || 0, y: 0 }}
      >
        <View style={styles.capacitySlots}>
          {timeGridData.capacityData.map((capacity, index) => (
            <View key={capacity.timeSlot} style={[styles.capacitySlot, { width: SLOT_WIDTH }]}>
              <Badge 
                style={[
                  styles.capacityBadge, 
                  { backgroundColor: capacity.available > 0 ? '#4CAF50' : '#FF5722' }
                ]}
              >
                {capacity.available}
              </Badge>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
  
  // Render individual staff row
  const renderStaffRow = useCallback(({ item: staffRow }: { item: StaffRowData }) => (
    <View style={styles.staffRow}>
      <TouchableOpacity 
        style={[styles.staffNameCell, { width: STAFF_NAME_WIDTH }]}
        onPress={() => onStaffPress?.(staffRow.staffId)}
      >
        <Text style={styles.staffName} numberOfLines={1}>{staffRow.staffName}</Text>
        <Text style={styles.staffRole} numberOfLines={1}>{staffRow.role}</Text>
      </TouchableOpacity>
      
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        contentOffset={{ x: scrollViewRef.current?.contentOffset?.x || 0, y: 0 }}
      >
        <View style={styles.scheduleSlots}>
          {timeGridData.timeSlots.map((_, slotIndex) => {
            // Find appointment block for this slot
            const appointmentBlock = staffRow.appointmentBlocks.find(block =>
              slotIndex >= block.startSlotIndex && slotIndex < block.startSlotIndex + block.slotSpan
            )
            
            // Find break block for this slot (schedule break)
            const breakBlock = staffRow.breakBlocks.find(block =>
              slotIndex >= block.startSlotIndex && slotIndex < block.startSlotIndex + block.slotSpan
            )
            
            // Find staff break block for this slot (actual break appointment)
            const staffBreakBlock = staffRow.staffBreaks.find(block =>
              slotIndex >= block.startSlotIndex && slotIndex < block.startSlotIndex + block.slotSpan
            )
            
            const isSlotStart = appointmentBlock && slotIndex === appointmentBlock.startSlotIndex
            const isStaffBreakStart = staffBreakBlock && slotIndex === staffBreakBlock.startSlotIndex
            
            if (appointmentBlock && isSlotStart) {
              // Render appointment block
              return (
                <TouchableOpacity
                  key={`appointment-${slotIndex}`}
                  style={[
                    styles.appointmentBlock,
                    {
                      width: SLOT_WIDTH * appointmentBlock.slotSpan,
                      backgroundColor: appointmentBlock.color,
                      borderColor: getServiceColor(appointmentBlock.serviceName).border
                    }
                  ]}
                  onPress={() => handleSlotPress(staffRow.staffId, slotIndex)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.appointmentClient, { color: appointmentBlock.textColor }]} numberOfLines={1}>
                    {appointmentBlock.clientName}
                  </Text>
                  <Text style={[styles.appointmentService, { color: appointmentBlock.textColor }]} numberOfLines={1}>
                    {appointmentBlock.serviceName}
                  </Text>
                </TouchableOpacity>
              )
            } else if (appointmentBlock && !isSlotStart) {
              // Skip rendering for continuation slots
              return null
            } else if (staffBreakBlock && isStaffBreakStart) {
              // Render staff break block (gray with break type)
              return (
                <TouchableOpacity
                  key={`staff-break-${slotIndex}`}
                  style={[
                    styles.staffBreakBlock,
                    {
                      width: SLOT_WIDTH * staffBreakBlock.slotSpan,
                      backgroundColor: '#E0E0E0' // Gray background for breaks
                    }
                  ]}
                  onPress={() => onBreakPress?.(staffBreakBlock.breakData)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.breakTypeText} numberOfLines={1}>
                    {staffBreakBlock.breakTypeDisplay}
                  </Text>
                  <Text style={styles.breakTimeText} numberOfLines={1}>
                    {staffBreakBlock.breakData.formattedTimeRange}
                  </Text>
                </TouchableOpacity>
              )
            } else if (staffBreakBlock && !isStaffBreakStart) {
              // Skip rendering for continuation slots of staff breaks
              return null
            } else if (breakBlock) {
              // Render break/unavailable block
              const isBreakStart = slotIndex === breakBlock.startSlotIndex
              if (isBreakStart) {
                return (
                  <View
                    key={`break-${slotIndex}`}
                    style={[
                      styles.breakBlock,
                      {
                        width: SLOT_WIDTH * breakBlock.slotSpan,
                        backgroundColor: breakBlock.type === 'break' ? '#E0E0E0' : '#F5F5F5'
                      }
                    ]}
                  >
                    <Text style={styles.breakText}>
                      {breakBlock.type === 'break' ? '休憩' : '---'}
                    </Text>
                  </View>
                )
              }
              return null
            } else {
              // Render empty slot
              return (
                <TouchableOpacity
                  key={`slot-${slotIndex}`}
                  style={styles.emptySlot}
                  onPress={() => handleSlotPress(staffRow.staffId, slotIndex)}
                  activeOpacity={0.6}
                />
              )
            }
          })}
        </View>
      </ScrollView>
    </View>
  ), [timeGridData.timeSlots, handleSlotPress, onStaffPress])
  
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
      {/* Date header */}
      <View style={styles.dateHeader}>
        <Text style={styles.dateText}>{formatJapaneseDate(selectedDate)}</Text>
      </View>
      
      {/* Time header */}
      {renderTimeHeader()}
      
      {/* Capacity row */}
      {renderCapacityRow()}
      
      {/* Staff rows */}
      <VirtualizedList
        data={timeGridData.staffRows}
        initialNumToRender={5}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews={true}
        keyExtractor={(item) => item.staffId}
        renderItem={renderStaffRow}
        getItemCount={(data) => data.length}
        getItem={(data, index) => data[index]}
        style={styles.staffList}
        scrollEnabled={true}
        showsVerticalScrollIndicator={true}
        contentContainerStyle={styles.staffListContent}
      />
      
      {/* Legend */}
      <View style={styles.legend}>
        <Text style={styles.legendTitle}>予約状況 & サービス凡例</Text>
        <View style={styles.legendItems}>
          <View style={styles.legendRow}>
            <Text style={styles.legendLabel}>予約タイプ:</Text>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#E3F2FD' }]} />
              <Text style={styles.legendText}>直接予約</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#FFEBEE' }]} />
              <Text style={styles.legendText}>ホットペッパービューティー</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#E8F5E8' }]} />
              <Text style={styles.legendText}>オンライン予約</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#E0E0E0', borderColor: '#BDBDBD' }]} />
              <Text style={styles.legendText}>休憩時間</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#F5F5F5' }]} />
              <Text style={styles.legendText}>勤務時間外</Text>
            </View>
          </View>
          <View style={styles.legendRow}>
            <Text style={styles.legendLabel}>サービス:</Text>
            {Object.entries(SERVICE_COLORS).map(([service, color]) => (
              <View key={service} style={styles.legendItem}>
                <View style={[styles.legendColor, { backgroundColor: color.bg, borderColor: color.border }]} />
                <Text style={styles.legendText}>{service}</Text>
              </View>
            ))}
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
  
  dateHeader: {
    height: moderateScale(60),
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  dateText: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#FFFFFF'
  },
  
  timeHeader: {
    height: HEADER_HEIGHT,
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  
  staffNameHeader: {
    height: HEADER_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EEEEEE',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  headerText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#424242'
  },
  
  timeSlots: {
    flexDirection: 'row',
    height: HEADER_HEIGHT
  },
  
  timeSlot: {
    height: HEADER_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  timeText: {
    fontSize: moderateScale(12),
    fontWeight: '500',
    color: '#666'
  },
  
  capacityRow: {
    height: CAPACITY_ROW_HEIGHT,
    flexDirection: 'row',
    backgroundColor: '#FAFAFA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  
  capacityLabel: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#2E7D32'
  },
  
  capacitySlots: {
    flexDirection: 'row',
    height: CAPACITY_ROW_HEIGHT
  },
  
  capacitySlot: {
    height: CAPACITY_ROW_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  capacityBadge: {
    minWidth: moderateScale(20),
    height: moderateScale(20),
    borderRadius: moderateScale(10)
  },
  
  staffList: {
    flex: 1
  },
  
  staffListContent: {
    flexGrow: 1
  },
  
  staffRow: {
    height: STAFF_ROW_HEIGHT,
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0'
  },
  
  staffNameCell: {
    height: STAFF_ROW_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: moderateScale(12),
    backgroundColor: '#F8F8F8',
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0'
  },
  
  staffName: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#333'
  },
  
  staffRole: {
    fontSize: moderateScale(11),
    color: '#666',
    marginTop: moderateScale(2)
  },
  
  scheduleSlots: {
    flexDirection: 'row',
    height: STAFF_ROW_HEIGHT
  },
  
  emptySlot: {
    width: SLOT_WIDTH,
    height: STAFF_ROW_HEIGHT,
    borderRightWidth: 1,
    borderRightColor: '#E0E0E0',
    backgroundColor: 'transparent'
  },
  
  appointmentBlock: {
    height: STAFF_ROW_HEIGHT - moderateScale(8),
    marginVertical: moderateScale(4),
    marginHorizontal: moderateScale(1),
    borderRadius: moderateScale(4),
    borderWidth: 1,
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(4),
    justifyContent: 'center'
  },
  
  appointmentClient: {
    fontSize: moderateScale(11),
    fontWeight: '600'
  },
  
  appointmentService: {
    fontSize: moderateScale(9),
    marginTop: moderateScale(2)
  },
  
  breakBlock: {
    height: STAFF_ROW_HEIGHT - moderateScale(8),
    marginVertical: moderateScale(4),
    marginHorizontal: moderateScale(1),
    borderRadius: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  breakText: {
    fontSize: moderateScale(10),
    color: '#666',
    fontWeight: '500'
  },
  
  staffBreakBlock: {
    height: STAFF_ROW_HEIGHT - moderateScale(8),
    marginVertical: moderateScale(4),
    marginHorizontal: moderateScale(1),
    borderRadius: moderateScale(4),
    borderWidth: 1,
    borderColor: '#BDBDBD',
    paddingHorizontal: moderateScale(6),
    paddingVertical: moderateScale(4),
    justifyContent: 'center',
    alignItems: 'center'
  },
  
  breakTypeText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
    color: '#424242'
  },
  
  breakTimeText: {
    fontSize: moderateScale(9),
    color: '#666',
    marginTop: moderateScale(2)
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
    marginBottom: moderateScale(12)
  },
  
  legendItems: {
    gap: moderateScale(8)
  },
  
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: moderateScale(12)
  },
  
  legendLabel: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#666',
    minWidth: moderateScale(80)
  },
  
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(4)
  },
  
  legendColor: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(2),
    borderWidth: 1,
    borderColor: '#DDD'
  },
  
  legendText: {
    fontSize: moderateScale(11),
    color: '#666'
  }
})

export default CalendarDayView