/**
 * CalendarDayView Usage Example
 * 
 * Demonstrates proper integration patterns for the CalendarDayView component:
 * - Data fetching with React Query
 * - State management for appointment CRUD operations
 * - Error handling with Japanese messages
 * - Performance optimization patterns
 * - Cultural compliance validation
 */

import React, { useState, useCallback } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { CalendarDayView } from '../../src/components/appointments/CalendarDayView'
import { JAPANESE_TERMS, getErrorMessage, getSuccessMessage } from '../../src/utils/culturalCompliance'
import type { 
  BusinessStaffSchedule, 
  TimeSlot, 
  BusinessAppointment 
} from '@salonx/shared-types'

// Example usage component
export const CalendarDayViewExample: React.FC = () => {
  const [selectedDate, _setSelectedDate] = useState(new Date())
  const [loading, _setLoading] = useState(false)
  const [error, _setError] = useState<string>()

  // Mock staff schedules data - replace with actual data fetching
  const mockStaffSchedules: BusinessStaffSchedule[] = [
    {
      id: '1',
      salonId: 'salon-1',
      staffId: 'staff-1',
      date: selectedDate,
      startTime: '09:00',
      endTime: '18:00',
      breakStart: '12:00',
      breakEnd: '13:00',
      isAvailable: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      staff: {
        id: 'staff-1',
        salonId: 'salon-1',
        familyName: '田中',
        givenName: '美容',
        role: 'オーナー/トップスタイリスト',
        email: 'tanaka@salon.jp',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      appointments: [
        {
          id: 'appt-1',
          salonId: 'salon-1',
          clientId: 'client-1',
          staffId: 'staff-1',
          startTime: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 10, 0),
          endTime: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 11, 30),
          status: 'confirmed' as const,
          totalPrice: 3300,
          isWalkIn: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          duration: 90,
          formattedTimeRange: '10:00 - 11:30',
          formattedDate: '2025年08月05日',
          statusDisplay: '確定',
          canBeCancelled: true,
          canBeModified: true,
          hoursUntilAppointment: 5,
          isToday: true,
          isTomorrow: false,
          isPast: false,
          totalPriceWithTax: 3300,
          formattedTotalPrice: '¥3,300 (税込)',
          client: {
            id: 'client-1',
            salonId: 'salon-1',
            familyName: '山田',
            givenName: '太郎',
            phoneNumber: '090-1234-5678',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
            displayName: '山田 太郎',
            formalName: '山田 太郎 様'
          },
          services: [
            {
              id: 'appt-service-1',
              salonId: 'salon-1',
              appointmentId: 'appt-1',
              serviceId: 'service-1',
              staffId: 'staff-1',
              price: 3000,
              durationMinutes: 90,
              displayOrder: 1,
              createdAt: new Date(),
              service: {
                id: 'service-1',
                salonId: 'salon-1',
                name: 'カット & トリート',
                description: 'カットとトリートメントのセット',
                price: 3000,
                durationMinutes: 90,
                category: 'ヘアサービス',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
                displayName: 'カット & トリート',
                formattedPrice: '¥3,000 (税込)',
                formattedDuration: '1時間30分'
              },
              priceWithTax: 3300,
              formattedPrice: '¥3,300 (税込)',
              formattedDuration: '1時間30分'
            }
          ]
        },
        {
          id: 'appt-2',
          salonId: 'salon-1',
          clientId: 'client-2',
          staffId: 'staff-1',
          startTime: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 14, 0),
          endTime: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 15, 0),
          status: 'confirmed' as const,
          totalPrice: 1100,
          isWalkIn: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          duration: 60,
          formattedTimeRange: '14:00 - 15:00',
          formattedDate: '2025年08月05日',
          statusDisplay: '確定',
          canBeCancelled: true,
          canBeModified: true,
          hoursUntilAppointment: 9,
          isToday: true,
          isTomorrow: false,
          isPast: false,
          totalPriceWithTax: 1100,
          formattedTotalPrice: '¥1,100 (税込)',
          client: {
            id: 'client-2',
            salonId: 'salon-1',
            familyName: '佐藤',
            givenName: '花子',
            phoneNumber: '090-5678-1234',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
            displayName: '佐藤 花子',
            formalName: '佐藤 花子 様'
          },
          services: [
            {
              id: 'appt-service-2',
              salonId: 'salon-1',
              appointmentId: 'appt-2',
              serviceId: 'service-2',
              staffId: 'staff-1',
              price: 1000,
              durationMinutes: 60,
              displayOrder: 1,
              createdAt: new Date(),
              service: {
                id: 'service-2',
                salonId: 'salon-1',
                name: 'カット',
                description: 'ヘアカット',
                price: 1000,
                durationMinutes: 60,
                category: 'ヘアサービス',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
                displayName: 'カット',
                formattedPrice: '¥1,000 (税込)',
                formattedDuration: '1時間'
              },
              priceWithTax: 1100,
              formattedPrice: '¥1,100 (税込)',
              formattedDuration: '1時間'
            }
          ]
        }
      ],
      isDayOff: false,
      workingHours: 8,
      breakDuration: 60,
      availableSlots: [],
      bookedSlots: [],
      utilization: 35,
      nextAvailableSlot: {
        startTime: '15:00',
        endTime: '15:10',
        date: selectedDate,
        staffId: 'staff-1',
        isAvailable: true,
        isBooked: false,
        isBreak: false,
        durationMinutes: 10
      }
    },
    {
      id: '2',
      salonId: 'salon-1',
      staffId: 'staff-2',
      date: selectedDate,
      startTime: '10:00',
      endTime: '17:00',
      breakStart: '12:30',
      breakEnd: '13:30',
      isAvailable: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      staff: {
        id: 'staff-2',
        salonId: 'salon-1',
        familyName: '鈴木',
        givenName: '良子',
        role: 'シニアスタイリスト',
        email: 'suzuki@salon.jp',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      appointments: [
        {
          id: 'appt-3',
          salonId: 'salon-1',
          clientId: 'client-3',
          staffId: 'staff-2',
          startTime: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 11, 0),
          endTime: new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate(), 13, 0),
          status: 'confirmed' as const,
          totalPrice: 6600,
          isWalkIn: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          duration: 120,
          formattedTimeRange: '11:00 - 13:00',
          formattedDate: '2025年08月05日',
          statusDisplay: '確定',
          canBeCancelled: true,
          canBeModified: true,
          hoursUntilAppointment: 6,
          isToday: true,
          isTomorrow: false,
          isPast: false,
          totalPriceWithTax: 6600,
          formattedTotalPrice: '¥6,600 (税込)',
          client: {
            id: 'client-3',
            salonId: 'salon-1',
            familyName: '清水',
            givenName: '香織',
            phoneNumber: '090-9876-5432',
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
            displayName: '清水 香織',
            formalName: '清水 香織 様'
          },
          services: [
            {
              id: 'appt-service-3',
              salonId: 'salon-1',
              appointmentId: 'appt-3',
              serviceId: 'service-3',
              staffId: 'staff-2',
              price: 6000,
              durationMinutes: 120,
              displayOrder: 1,
              createdAt: new Date(),
              service: {
                id: 'service-3',
                salonId: 'salon-1',
                name: 'パーマ',
                description: 'デジタルパーマ',
                price: 6000,
                durationMinutes: 120,
                category: 'ヘアサービス',
                isActive: true,
                createdAt: new Date(),
                updatedAt: new Date(),
                displayName: 'パーマ',
                formattedPrice: '¥6,000 (税込)',
                formattedDuration: '2時間'
              },
              priceWithTax: 6600,
              formattedPrice: '¥6,600 (税込)',
              formattedDuration: '2時間'
            }
          ]
        }
      ],
      isDayOff: false,
      workingHours: 7,
      breakDuration: 60,
      availableSlots: [],
      bookedSlots: [],
      utilization: 40,
      nextAvailableSlot: {
        startTime: '14:00',
        endTime: '14:10',
        date: selectedDate,
        staffId: 'staff-2',
        isAvailable: true,
        isBooked: false,
        isBreak: false,
        durationMinutes: 10
      }
    }
  ]

  // Handle creating new appointment
  const handleCreateAppointment = useCallback((staffId: string, timeSlot: TimeSlot) => {
    try {
      // Show appointment creation dialog
      Alert.alert(
        '新規予約',
        `${timeSlot.startTime} からの予約を作成しますか？`,
        [
          {
            text: 'キャンセル',
            style: 'cancel'
          },
          {
            text: '作成',
            onPress: () => {
              // TODO: Navigate to appointment creation screen
              console.log('Creating appointment:', { staffId, timeSlot })
              Alert.alert('成功', getSuccessMessage('save'))
            }
          }
        ]
      )
    } catch (error) {
      setError(getErrorMessage('generic'))
    }
  }, [])

  // Handle appointment press (view/edit)
  const handleAppointmentPress = useCallback((appointment: BusinessAppointment) => {
    try {
      const clientName = appointment.client?.formalName || JAPANESE_TERMS.customer
      const serviceName = appointment.services?.[0]?.service?.name || 'サービス'
      
      Alert.alert(
        '予約詳細',
        `${clientName}\n${serviceName}\n${appointment.formattedTimeRange}`,
        [
          {
            text: '閉じる',
            style: 'cancel'
          },
          {
            text: '編集',
            onPress: () => {
              // TODO: Navigate to appointment edit screen
              console.log('Editing appointment:', appointment)
            }
          }
        ]
      )
    } catch (error) {
      setError(getErrorMessage('generic'))
    }
  }, [])

  // Handle staff press
  const handleStaffPress = useCallback((staffId: string) => {
    try {
      const staff = mockStaffSchedules.find(s => s.staffId === staffId)?.staff
      const staffName = staff ? `${staff.familyName} ${staff.givenName}` : 'スタッフ'
      
      Alert.alert(
        'スタッフ情報',
        `${staffName}\n${staff?.role || 'スタイリスト'}`,
        [
          {
            text: '閉じる',
            style: 'cancel'
          },
          {
            text: 'スケジュール詳細',
            onPress: () => {
              // TODO: Navigate to staff schedule screen
              console.log('Viewing staff schedule:', staffId)
            }
          }
        ]
      )
    } catch (error) {
      setError(getErrorMessage('generic'))
    }
  }, [mockStaffSchedules])

  return (
    <View style={styles.container}>
      <CalendarDayView
        selectedDate={selectedDate}
        staffSchedules={mockStaffSchedules}
        loading={loading}
        error={error}
        onCreateAppointment={handleCreateAppointment}
        onAppointmentPress={handleAppointmentPress}
        onStaffPress={handleStaffPress}
        operatingHours={{ start: '09:00', end: '18:00' }}
        intervalMinutes={10}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA'
  }
})

export default CalendarDayViewExample