/**
 * StaffFilterDropdown Example Usage
 * 
 * Demonstrates how to integrate the StaffFilterDropdown component
 * with the CalendarDayView for staff filtering functionality.
 * 
 * Features:
 * - Integration with calendar view
 * - Staff availability and capacity tracking
 * - Japanese cultural compliance
 * - Tablet-optimized layout
 */

import React, { useState, useCallback, useMemo } from 'react'
import { View, StyleSheet } from 'react-native'
import { Surface, Text } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { StaffFilterDropdown, type StaffFilterItem } from '../../src/components/appointments/StaffFilterDropdown'
import { CalendarDayView } from '../../src/components/appointments/CalendarDayView'
import type { BusinessStaffSchedule, TimeSlot, BusinessAppointment } from '@salonx/shared-types'

// ============================================
// MOCK DATA FOR EXAMPLE
// ============================================

const MOCK_STAFF_LIST: StaffFilterItem[] = [
  {
    staffId: '1',
    staffName: '田中 美容',
    role: 'スタイリスト',
    isAvailable: true,
    capacity: { available: 3, total: 8 }
  },
  {
    staffId: '2',
    staffName: '鈴木 良子',
    role: 'アシスタント',
    isAvailable: true,
    capacity: { available: 5, total: 6 }
  },
  {
    staffId: '3',
    staffName: '佐藤 健一',
    role: 'スタイリスト',
    isAvailable: true,
    capacity: { available: 2, total: 7 }
  },
  {
    staffId: '4',
    staffName: '中村 あかり',
    role: 'マネージャー',
    isAvailable: false,
    capacity: { available: 0, total: 5 }
  },
  {
    staffId: '5',
    staffName: '山田 翔太',
    role: 'アシスタント',
    isAvailable: true,
    capacity: { available: 4, total: 4 }
  }
]

const MOCK_SCHEDULES: BusinessStaffSchedule[] = [
  {
    id: '1',
    salonId: 'salon1',
    staffId: '1',
    date: '2025-08-05',
    startTime: '09:00',
    endTime: '18:00',
    breakStart: '12:00',
    breakEnd: '13:00',
    isAvailable: true,
    isDayOff: false,
    appointments: [
      {
        id: 'apt1',
        salonId: 'salon1',
        clientId: 'client1',
        staffId: '1',
        startTime: new Date('2025-08-05T10:00:00'),
        endTime: new Date('2025-08-05T11:30:00'),
        status: 'confirmed',
        isWalkIn: false,
        duration: 90,
        formattedTimeRange: '10:00 - 11:30',
        canBeCancelled: true,
        canBeModified: true,
        statusDisplay: '確定',
        createdAt: new Date(),
        updatedAt: new Date(),
        client: {
          id: 'client1',
          salonId: 'salon1',
          name: '田中 太郎',
          isWalkIn: false,
          displayName: '田中 太郎',
          formalName: '田中 太郎 様',
          totalVisits: 5,
          totalSpent: 50000,
          averageVisitValue: 10000,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        services: [
          {
            id: 'service1',
            salonId: 'salon1',
            name: 'カット',
            price: 3000,
            durationMinutes: 90,
            isActive: true,
            displayOrder: 1,
            formattedPrice: '¥3,300 (税込)',
            formattedDuration: '1時間30分',
            priceWithTax: 3300,
            isPopular: true,
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ]
      }
    ],
    staff: {
      id: '1',
      salonId: 'salon1',
      email: 'tanaka@salon.com',
      name: '田中 美容',
      role: 'staff',
      isActive: true,
      displayName: '田中 美容',
      canManageUsers: false,
      canViewReports: false,
      canProcessPayments: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    notes: null,
    createdBy: null
  },
  // Add other staff schedules as needed...
]

// ============================================
// EXAMPLE COMPONENT
// ============================================

export const StaffFilterDropdownExample: React.FC = () => {
  const [selectedStaffIds, _setSelectedStaffIds] = useState<string[]>([])
  const [loading, _setLoading] = useState(false)

  // Filter schedules based on selected staff
  const filteredSchedules = useMemo(() => {
    if (selectedStaffIds.length === 0) {
      // Show all staff when none selected (default state)
      return MOCK_SCHEDULES
    }
    
    return MOCK_SCHEDULES.filter(schedule => 
      selectedStaffIds.includes(schedule.staffId)
    )
  }, [selectedStaffIds])

  // Handle staff selection change
  const handleStaffSelectionChange = useCallback((newSelectedStaffIds: string[]) => {
    console.log('Staff filter changed:', newSelectedStaffIds)
    setSelectedStaffIds(newSelectedStaffIds)
  }, [])

  // Handle appointment creation
  const handleCreateAppointment = useCallback((staffId: string, timeSlot: TimeSlot) => {
    console.log('Create appointment:', { staffId, timeSlot })
    // Implementation would open NewBookingModal or similar
  }, [])

  // Handle appointment press
  const handleAppointmentPress = useCallback((appointment: BusinessAppointment) => {
    console.log('Appointment pressed:', appointment.id)
    // Implementation would open appointment details modal
  }, [])

  // Handle staff press
  const handleStaffPress = useCallback((staffId: string) => {
    console.log('Staff pressed:', staffId)
    // Implementation might show staff details or schedule
  }, [])

  return (
    <View style={styles.container}>
      {/* Header with Filter */}
      <Surface style={styles.header} elevation={2}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            予約カレンダー
          </Text>
          
          <View style={styles.filterContainer}>
            <StaffFilterDropdown
              staffList={MOCK_STAFF_LIST}
              selectedStaffIds={selectedStaffIds}
              onSelectionChange={handleStaffSelectionChange}
              loading={loading}
              showCapacity={true}
              testID="calendar-staff-filter"
              buttonStyle={styles.filterButton}
            />
          </View>
        </View>
        
        {/* Selection Summary */}
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryText}>
            {selectedStaffIds.length === 0 
              ? `全スタッフ表示 (${MOCK_STAFF_LIST.length}名)`
              : `${selectedStaffIds.length}名のスタッフを表示`
            }
          </Text>
          {selectedStaffIds.length > 0 && selectedStaffIds.length < MOCK_STAFF_LIST.length && (
            <Text style={styles.filteredNote}>
              {MOCK_STAFF_LIST.filter(staff => selectedStaffIds.includes(staff.staffId))
                .map(staff => staff.staffName).join('、')}
            </Text>
          )}
        </View>
      </Surface>

      {/* Calendar View */}
      <CalendarDayView
        selectedDate={new Date('2025-08-05')}
        staffSchedules={filteredSchedules}
        loading={loading}
        onCreateAppointment={handleCreateAppointment}
        onAppointmentPress={handleAppointmentPress}
        onStaffPress={handleStaffPress}
        operatingHours={{ start: '09:00', end: '18:00' }}
        intervalMinutes={10}
      />
    </View>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5'
  },
  
  header: {
    backgroundColor: '#FFFFFF',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20)
  },
  
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: moderateScale(12)
  },
  
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#333'
  },
  
  filterContainer: {
    minWidth: moderateScale(200)
  },
  
  filterButton: {
    minWidth: moderateScale(180)
  },
  
  summaryContainer: {
    paddingTop: moderateScale(8),
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0'
  },
  
  summaryText: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#2E7D32',
    marginBottom: moderateScale(4)
  },
  
  filteredNote: {
    fontSize: moderateScale(12),
    color: '#666',
    fontStyle: 'italic'
  }
})

export default StaffFilterDropdownExample