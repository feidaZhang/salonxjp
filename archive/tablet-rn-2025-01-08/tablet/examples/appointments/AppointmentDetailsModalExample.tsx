/**
 * AppointmentDetailsModal Usage Example
 * 
 * Demonstrates how to integrate the AppointmentDetailsModal component
 * in appointment management screens.
 */

import React, { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { Button } from 'react-native-paper'
import AppointmentDetailsModal from '../../src/components/appointments/AppointmentDetailsModal'
import type {
  BusinessAppointment,
  BusinessClient,
  BusinessService,
  BusinessUser
} from '@salonx/shared-types'

// Mock data for example
const mockClient: BusinessClient = {
  id: 'client-1',
  salonId: 'salon-1',
  familyName: '田中',
  givenName: '太郎',
  phone: '090-1234-5678',
  email: 'tanaka@example.com',
  displayName: '田中 太郎',
  formalName: '田中 太郎 様',
  createdAt: new Date(),
  updatedAt: new Date()
}

const mockStaff: BusinessUser = {
  id: 'staff-1',
  salonId: 'salon-1',
  name: '佐藤 花子',
  email: 'sato@salon.com',
  role: 'stylist',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
}

const mockServices: BusinessService[] = [
  {
    id: 'service-1',
    salonId: 'salon-1',
    name: 'カット',
    price: 3000,
    durationMinutes: 60,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'service-2',
    salonId: 'salon-1',
    name: 'カラー',
    price: 5000,
    durationMinutes: 90,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
]

const mockAppointment: BusinessAppointment = {
  id: 'appointment-1',
  salonId: 'salon-1',
  clientId: 'client-1',
  staffId: 'staff-1',
  startTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
  endTime: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 hours from now
  status: 'confirmed',
  totalPrice: 8800, // 8000 + tax
  notes: 'レイヤーカットをお願いします',
  isWalkIn: false,
  createdAt: new Date(),
  updatedAt: new Date(),
  createdBy: 'staff-1',
  
  // Relations
  client: mockClient,
  staff: mockStaff,
  services: [
    {
      id: 'app-service-1',
      salonId: 'salon-1',
      appointmentId: 'appointment-1',
      serviceId: 'service-1',
      staffId: 'staff-1',
      price: 3000,
      durationMinutes: 60,
      displayOrder: 0,
      createdAt: new Date(),
      service: mockServices[0],
      staff: mockStaff,
      priceWithTax: 3300,
      formattedPrice: '¥3,300 (税込)',
      formattedDuration: '1時間'
    },
    {
      id: 'app-service-2',
      salonId: 'salon-1',
      appointmentId: 'appointment-1',
      serviceId: 'service-2',
      staffId: 'staff-1',
      price: 5000,
      durationMinutes: 90,
      displayOrder: 1,
      createdAt: new Date(),
      service: mockServices[1],
      staff: mockStaff,
      priceWithTax: 5500,
      formattedPrice: '¥5,500 (税込)',
      formattedDuration: '1時間30分'
    }
  ],
  
  // Computed properties
  duration: 150,
  formattedTimeRange: '14:00 - 16:30',
  formattedDate: '2024年12月15日',
  statusDisplay: '確定',
  canBeCancelled: true,
  canBeModified: true,
  hoursUntilAppointment: 2,
  isToday: true,
  isTomorrow: false,
  isPast: false,
  totalPriceWithTax: 8800,
  formattedTotalPrice: '¥8,800 (税込)'
}

export const AppointmentDetailsModalExample: React.FC = () => {
  const [modalVisible, _setModalVisible] = useState(false)
  const [appointment, _setAppointment] = useState<BusinessAppointment>(mockAppointment)

  const handleAppointmentUpdated = (updatedAppointment: BusinessAppointment) => {
    setAppointment(updatedAppointment)
    console.log('Appointment updated:', updatedAppointment)
  }

  const handleAppointmentCancelled = (appointmentId: string) => {
    console.log('Appointment cancelled:', appointmentId)
    setModalVisible(false)
  }

  const handleViewCart = (appointment: BusinessAppointment) => {
    console.log('View cart for appointment:', appointment.id)
    // Navigate to cart/invoice screen
  }

  const handleCheckout = (appointment: BusinessAppointment) => {
    console.log('Start checkout for appointment:', appointment.id)
    // Navigate to POS screen
  }

  return (
    <View style={styles.container}>
      <Button
        mode="contained"
        onPress={() => setModalVisible(true)}
        style={styles.button}
      >
        Show Appointment Details
      </Button>

      <AppointmentDetailsModal
        visible={modalVisible}
        onDismiss={() => setModalVisible(false)}
        appointment={appointment}
        onAppointmentUpdated={handleAppointmentUpdated}
        onAppointmentCancelled={handleAppointmentCancelled}
        onViewCart={handleViewCart}
        onCheckout={handleCheckout}
        availableStaff={[mockStaff]}
        availableServices={mockServices}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20
  },
  button: {
    marginVertical: 10
  }
})

export default AppointmentDetailsModalExample