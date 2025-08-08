/**
 * SalonX Calendar Week View Example
 * ================================
 * 
 * Demonstrates CalendarWeekView usage with mock data
 * Shows proper integration patterns and navigation handling
 */

import React, { useState, useMemo } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { CalendarWeekView } from '../../src/components/appointments/CalendarWeekView'
import type { BusinessAppointment, BusinessStaffSchedule } from '@salonx/shared-types'

// Mock data for demonstration
const MOCK_STAFF_SCHEDULES: BusinessStaffSchedule[] = [
  {
    id: 'schedule-1',
    salonId: 'salon-1',
    staffId: 'staff-1',
    date: new Date(),
    startTime: '09:00',
    endTime: '18:00',
    breakStart: '12:00',
    breakEnd: '13:00',
    isAvailable: true,
    notes: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    staff: {
      id: 'staff-1',
      salonId: 'salon-1',
      familyName: '田中',
      givenName: '太郎',
      role: 'スタイリスト',
      email: 'tanaka@example.com',
      phone: '090-1234-5678',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    appointments: [
      {
        id: 'apt-1',
        salonId: 'salon-1',
        clientId: 'client-1',
        staffId: 'staff-1',
        startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
        endTime: new Date(Date.now() + 3 * 60 * 60 * 1000), // 3 hours from now
        status: 'confirmed',
        totalPrice: 3300,
        notes: '',
        isWalkIn: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        duration: 60,
        formattedTimeRange: '10:00 - 11:00',
        formattedDate: '2024年12月15日',
        statusDisplay: '確定',
        canBeCancelled: true,
        canBeModified: true,
        hoursUntilAppointment: 2,
        isToday: true,
        isTomorrow: false,
        isPast: false,
        totalPriceWithTax: 3300,
        formattedTotalPrice: '¥3,300 (税込)',
        client: {
          id: 'client-1',
          salonId: 'salon-1',
          familyName: '佐藤',
          givenName: '花子',
          phone: '080-9876-5432',
          email: 'sato@example.com',
          notes: '',
          createdAt: new Date(),
          updatedAt: new Date(),
          lastVisit: new Date(),
          totalVisits: 5,
          totalSpent: 15000,
          averageSpent: 3000,
          displayName: '佐藤 花子',
          formalName: '佐藤 花子 様'
        },
        services: [
          {
            id: 'apt-service-1',
            salonId: 'salon-1',
            appointmentId: 'apt-1',
            serviceId: 'service-1',
            staffId: 'staff-1',
            price: 3000,
            durationMinutes: 60,
            displayOrder: 1,
            createdAt: new Date(),
            service: {
              id: 'service-1',
              salonId: 'salon-1',
              name: 'カット',
              description: 'カット・シャンプー・ブロー',
              price: 3000,
              durationMinutes: 60,
              categoryId: 'cat-1',
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date(),
              formattedPrice: '¥3,300 (税込)',
              formattedDuration: '1時間'
            },
            priceWithTax: 3300,
            formattedPrice: '¥3,300 (税込)',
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
    utilization: 20
  },
  {
    id: 'schedule-2',
    salonId: 'salon-1',
    staffId: 'staff-2',
    date: new Date(),
    startTime: '10:00',
    endTime: '19:00',
    breakStart: '14:00',
    breakEnd: '15:00',
    isAvailable: true,
    notes: '',
    createdAt: new Date(),
    updatedAt: new Date(),
    staff: {
      id: 'staff-2',
      salonId: 'salon-1',
      familyName: '山田',
      givenName: '美咲',
      role: 'スタイリスト',
      email: 'yamada@example.com',
      phone: '090-2345-6789',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    appointments: [
      {
        id: 'apt-2',
        salonId: 'salon-1',
        clientId: 'client-2',
        staffId: 'staff-2',
        startTime: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
        endTime: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 hours from now
        status: 'confirmed',
        totalPrice: 8800,
        notes: '',
        isWalkIn: false,
        createdAt: new Date(),
        updatedAt: new Date(),
        duration: 120,
        formattedTimeRange: '12:00 - 14:00',
        formattedDate: '2024年12月15日',
        statusDisplay: '確定',
        canBeCancelled: true,
        canBeModified: true,
        hoursUntilAppointment: 4,
        isToday: true,
        isTomorrow: false,
        isPast: false,
        totalPriceWithTax: 8800,
        formattedTotalPrice: '¥8,800 (税込)',
        client: {
          id: 'client-2',
          salonId: 'salon-1',
          familyName: '鈴木',
          givenName: '明美',
          phone: '080-1111-2222',
          email: 'suzuki@example.com',
          notes: '',
          createdAt: new Date(),
          updatedAt: new Date(),
          lastVisit: new Date(),
          totalVisits: 12,
          totalSpent: 45000,
          averageSpent: 3750,
          displayName: '鈴木 明美',
          formalName: '鈴木 明美 様'
        },
        services: [
          {
            id: 'apt-service-2',
            salonId: 'salon-1',
            appointmentId: 'apt-2',
            serviceId: 'service-2',
            staffId: 'staff-2',
            price: 8000,
            durationMinutes: 120,
            displayOrder: 1,
            createdAt: new Date(),
            service: {
              id: 'service-2',
              salonId: 'salon-1',
              name: 'カラー',
              description: 'フルカラー・カット・シャンプー・ブロー',
              price: 8000,
              durationMinutes: 120,
              categoryId: 'cat-2',
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date(),
              formattedPrice: '¥8,800 (税込)',
              formattedDuration: '2時間'
            },
            priceWithTax: 8800,
            formattedPrice: '¥8,800 (税込)',
            formattedDuration: '2時間'
          }
        ]
      }
    ],
    isDayOff: false,
    workingHours: 8,
    breakDuration: 60,
    availableSlots: [],
    bookedSlots: [],
    utilization: 35
  }
]

export const CalendarWeekViewExample: React.FC = () => {
  const [currentWeekStart, _setCurrentWeekStart] = useState(() => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const monday = new Date(today)
    monday.setDate(today.getDate() - dayOfWeek + 1) // Get Monday
    monday.setHours(0, 0, 0, 0)
    return monday
  })
  
  const [loading, _setLoading] = useState(false)
  
  // Generate schedules for the current week
  const weeklySchedules = useMemo(() => {
    return MOCK_STAFF_SCHEDULES.map(schedule => ({
      ...schedule,
      date: currentWeekStart,
      appointments: schedule.appointments?.map(apt => ({
        ...apt,
        startTime: new Date(currentWeekStart.getTime() + 10 * 60 * 60 * 1000), // 10 AM today
        endTime: new Date(currentWeekStart.getTime() + 11 * 60 * 60 * 1000) // 11 AM today
      }))
    }))
  }, [currentWeekStart])
  
  const handleDayPress = (date: Date) => {
    Alert.alert(
      '日次ビューへ移動',
      `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日の詳細ビューを開きますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        { text: '開く', onPress: () => console.log('Navigate to day view:', date) }
      ]
    )
  }
  
  const handleAppointmentPress = (appointment: BusinessAppointment) => {
    Alert.alert(
      '予約詳細',
      `お客様: ${appointment.client?.familyName} ${appointment.client?.givenName} 様\n` +
      `サービス: ${appointment.services?.[0]?.service?.name}\n` +
      `時間: ${appointment.formattedTimeRange}\n` +
      `料金: ${appointment.formattedTotalPrice}`,
      [
        { text: '閉じる', style: 'cancel' },
        { text: '編集', onPress: () => console.log('Edit appointment:', appointment.id) }
      ]
    )
  }
  
  const handlePreviousWeek = () => {
    setLoading(true)
    setTimeout(() => {
      const newWeekStart = new Date(currentWeekStart)
      newWeekStart.setDate(currentWeekStart.getDate() - 7)
      setCurrentWeekStart(newWeekStart)
      setLoading(false)
    }, 500)
  }
  
  const handleNextWeek = () => {
    setLoading(true)
    setTimeout(() => {
      const newWeekStart = new Date(currentWeekStart)
      newWeekStart.setDate(currentWeekStart.getDate() + 7)
      setCurrentWeekStart(newWeekStart)
      setLoading(false)
    }, 500)
  }
  
  return (
    <View style={styles.container}>
      <CalendarWeekView
        weekStartDate={currentWeekStart}
        staffSchedules={weeklySchedules}
        loading={loading}
        onDayPress={handleDayPress}
        onAppointmentPress={handleAppointmentPress}
        onPreviousWeek={handlePreviousWeek}
        onNextWeek={handleNextWeek}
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

export default CalendarWeekViewExample