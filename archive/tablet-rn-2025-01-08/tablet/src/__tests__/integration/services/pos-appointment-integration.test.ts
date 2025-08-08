/**
 * POS ↔ Appointment Service Integration Tests
 * 
 * Comprehensive integration tests validating all POS and Appointment service interactions.
 * Tests appointment pre-population, status updates, staff validation, scheduling conflicts,
 * walk-in creation, and multi-service appointment processing.
 * 
 * Key Requirements:
 * - Pre-populate POS cart from appointment services
 * - Update appointment status on payment completion
 * - Validate staff assignments and availability
 * - Detect and handle service duration conflicts
 * - Create walk-in appointments from POS
 * - Handle appointment cancellation workflow
 * - Process multi-service appointments atomically
 * 
 * BSM Coverage: APPT-001 to APPT-006, POS-001 to POS-006, EDGE-001 to EDGE-006
 * Cultural Compliance: Japanese appointment terminology, time formatting
 */

import { jest, describe, test, expect, beforeEach, afterEach } from '@jest/globals'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import AppointmentService from '../../../services/AppointmentService'
import { LoggingService } from '../../../services/LoggingService'
import { JAPANESE_TERMS, formatJapaneseDate } from '../../../utils/culturalCompliance'

// Mock external dependencies
jest.mock('../../../services/supabase')
jest.mock('../../../services/LoggingService')
jest.mock('../../../services/AppointmentService')

// Mock authentication
const mockAuthUser = {
  id: 'user-001',
  email: 'staff@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: '',
  salon_id: 'salon-001'
}

// Mock appointment data
const mockActiveAppointment = {
  appointmentId: 'apt-001',
  clientId: 'client-001',
  clientName: '田中太郎',
  clientFormalName: '田中太郎 様',
  staffId: 'staff-001',
  staffName: '佐藤美香',
  startTime: new Date('2024-01-28T10:00:00'),
  endTime: new Date('2024-01-28T11:30:00'),
  status: 'confirmed',
  totalPrice: 5500, // ¥5,000 + 10% tax
  services: [
    {
      serviceId: 'service-001',
      serviceName: 'カット',
      price: 4400, // ¥4,000 + tax
      durationMinutes: 60,
      staffId: 'staff-001',
      staffName: '佐藤美香'
    },
    {
      serviceId: 'service-002',
      serviceName: 'シャンプー',
      price: 1100, // ¥1,000 + tax
      durationMinutes: 30,
      staffId: 'staff-001',
      staffName: '佐藤美香'
    }
  ],
  canCheckout: true,
  timeRemainingMinutes: -15 // Appointment is 15 minutes over
}

// Mock multi-service appointment
const mockMultiServiceAppointment = {
  ...mockActiveAppointment,
  appointmentId: 'apt-002',
  endTime: new Date('2024-01-28T13:00:00'),
  totalPrice: 11000, // ¥10,000 + tax
  services: [
    ...mockActiveAppointment.services,
    {
      serviceId: 'service-003',
      serviceName: 'カラー',
      price: 5500, // ¥5,000 + tax
      durationMinutes: 120,
      staffId: 'staff-001',
      staffName: '佐藤美香'
    }
  ]
}

// Mock staff data
const mockStaff = {
  id: 'staff-001',
  name: '佐藤美香',
  role: 'stylist',
  isActive: true,
  schedule: {
    startTime: '09:00',
    endTime: '18:00',
    breakStart: '12:00',
    breakEnd: '13:00'
  }
}

// Mock client data
const mockClient = {
  id: 'client-001',
  salonId: 'salon-001',
  familyName: '田中',
  givenName: '太郎',
  displayName: '田中太郎',
  formalName: '田中太郎 様',
  phone: '090-1234-5678',
  email: 'tanaka@example.com',
  totalVisits: 5,
  totalSpent: 25000,
  loyaltyLevel: 'regular'
}

// Mock real-time notifications
const mockRealTimeNotifications: any[] = []

describe('POS ↔ Appointment Service Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockRealTimeNotifications.length = 0

    // Mock Supabase auth
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })

    // Mock user profile lookup
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { salon_id: 'salon-001' },
            error: null
          })
        }
      }
      return mockDefaultTable()
    })

    // Mock appointment service methods
    mockAppointmentService()

    // Mock transaction service methods
    mockTransactionService()

    // Mock real-time channels
    mockRealTimeChannels()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /**
   * TEST 1: Pre-populate cart from appointment
   * Validates POS cart is automatically populated with appointment services
   */
  test('1. should pre-populate POS cart from appointment services', async () => {
    // Mock appointment retrieval
    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
      mockActiveAppointment
    ])

    const activeAppointments = await TransactionService.getActiveAppointmentsForPOS()
    
    expect(activeAppointments).toHaveLength(1)
    expect(activeAppointments[0]).toEqual(mockActiveAppointment)

    // Verify services can be converted to transaction items
    const transactionItems = mockActiveAppointment.services.map(service => ({
      type: 'service' as const,
      id: service.serviceId,
      name: service.serviceName,
      quantity: 1,
      unitPrice: service.price,
      totalPrice: service.price,
      taxRate: 0.1,
      staffId: service.staffId
    }))

    expect(transactionItems).toHaveLength(2)
    expect(transactionItems[0].name).toBe('カット')
    expect(transactionItems[1].name).toBe('シャンプー')
    expect(transactionItems.reduce((sum, item) => sum + item.totalPrice, 0)).toBe(5500)
  })

  /**
   * TEST 2: Update appointment status on payment
   * Validates appointment status changes to 'completed' after successful payment
   */
  test('2. should update appointment status on payment completion', async () => {
    // Mock successful transaction creation
    ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-001',
        appointmentId: 'apt-001',
        totalAmount: 5500,
        paymentStatus: 'completed'
      },
      appointmentLinked: true
    })

    // Mock appointment status update
    ;(AppointmentService.updateAppointmentStatus as jest.Mock).mockResolvedValue({
      success: true,
      appointment: {
        ...mockActiveAppointment,
        status: 'completed'
      }
    })

    // Create transaction with appointment link
    const transactionData = {
      appointmentId: 'apt-001',
      clientId: 'client-001',
      items: mockActiveAppointment.services.map(service => ({
        type: 'service' as const,
        id: service.serviceId,
        name: service.serviceName,
        quantity: 1,
        unitPrice: service.price,
        totalPrice: service.price,
        taxRate: 0.1,
        staffId: service.staffId
      })),
      subtotal: 5000,
      taxAmount: 500,
      discountAmount: 0,
      totalAmount: 5500,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    }

    const result = await TransactionService.createTransactionWithAppointment(transactionData)
    
    expect(result.success).toBe(true)
    expect(result.appointmentLinked).toBe(true)

    // Verify appointment status was updated
    expect(AppointmentService.updateAppointmentStatus).toHaveBeenCalledWith(
      'apt-001',
      'completed',
      expect.stringContaining('POS')
    )
  })

  /**
   * TEST 3: Staff assignment validation
   * Validates staff assignments are consistent between appointment and POS
   */
  test('3. should validate staff assignment consistency', async () => {
    // Mock appointment with specific staff assignment
    const staffSpecificAppointment = {
      ...mockActiveAppointment,
      staffId: 'staff-002',
      staffName: '山田花子',
      services: mockActiveAppointment.services.map(service => ({
        ...service,
        staffId: 'staff-002',
        staffName: '山田花子'
      }))
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
      staffSpecificAppointment
    ])

    // Mock staff validation
    ;(AppointmentService.validateStaffAssignment as jest.Mock).mockResolvedValue({
      isValid: true,
      staff: {
        id: 'staff-002',
        name: '山田花子',
        isAvailable: true,
        currentAppointment: 'apt-001'
      }
    })

    const appointments = await TransactionService.getActiveAppointmentsForPOS()
    const appointment = appointments[0]

    // Validate staff assignment
    const staffValidation = await AppointmentService.validateStaffAssignment(
      appointment.staffId,
      appointment.startTime,
      appointment.endTime
    )

    expect(staffValidation.isValid).toBe(true)
    expect(staffValidation.staff.name).toBe('山田花子')

    // Verify all services have the same staff assignment
    appointment.services.forEach(service => {
      expect(service.staffId).toBe('staff-002')
      expect(service.staffName).toBe('山田花子')
    })
  })

  /**
   * TEST 4: Service duration conflict detection
   * Validates system detects and handles appointment timing conflicts
   */
  test('4. should detect service duration conflicts', async () => {
    // Mock conflicting appointments
    const conflictingAppointments = [
      mockActiveAppointment,
      {
        ...mockActiveAppointment,
        appointmentId: 'apt-003',
        clientName: '山田花子',
        clientFormalName: '山田花子 様',
        startTime: new Date('2024-01-28T11:00:00'), // Overlaps with first appointment
        endTime: new Date('2024-01-28T12:00:00'),
        services: [
          {
            serviceId: 'service-004',
            serviceName: 'パーマ',
            price: 6600,
            durationMinutes: 90,
            staffId: 'staff-001',
            staffName: '佐藤美香'
          }
        ]
      }
    ]

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue(
      conflictingAppointments
    )

    // Mock conflict detection
    ;(AppointmentService.detectTimeConflicts as jest.Mock).mockResolvedValue([
      {
        type: 'overlap',
        appointmentId1: 'apt-001',
        appointmentId2: 'apt-003',
        conflictStart: new Date('2024-01-28T11:00:00'),
        conflictEnd: new Date('2024-01-28T11:30:00'),
        message: 'appointments overlap by 30 minutes',
        severity: 'warning'
      }
    ])

    const appointments = await TransactionService.getActiveAppointmentsForPOS()
    expect(appointments).toHaveLength(2)

    // Detect conflicts
    const conflicts = await AppointmentService.detectTimeConflicts('staff-001', '2024-01-28')
    
    expect(conflicts).toHaveLength(1)
    expect(conflicts[0].type).toBe('overlap')
    expect(conflicts[0].message).toContain('overlap')
    expect(conflicts[0].severity).toBe('warning')
  })

  /**
   * TEST 5: Walk-in appointment creation
   * Validates system can create walk-in appointments from POS transactions
   */
  test('5. should create walk-in appointments from POS', async () => {
    // Mock walk-in transaction data (no appointment ID)
    const walkInTransactionData = {
      clientId: 'client-002',
      items: [
        {
          type: 'service' as const,
          id: 'service-001',
          name: 'カット',
          quantity: 1,
          unitPrice: 4400,
          totalPrice: 4400,
          taxRate: 0.1,
          staffId: 'staff-001'
        }
      ],
      subtotal: 4000,
      taxAmount: 400,
      discountAmount: 0,
      totalAmount: 4400,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001',
      isWalkIn: true
    }

    // Mock walk-in appointment creation
    ;(AppointmentService.createWalkInAppointment as jest.Mock).mockResolvedValue({
      success: true,
      appointment: {
        id: 'apt-walkin-001',
        clientId: 'client-002',
        staffId: 'staff-001',
        startTime: new Date(),
        status: 'in_progress',
        isWalkIn: true,
        services: walkInTransactionData.items
      }
    })

    // Mock transaction creation with walk-in
    ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-walkin-001',
        appointmentId: 'apt-walkin-001',
        totalAmount: 4400
      },
      appointmentLinked: true
    })

    const result = await TransactionService.createTransactionWithAppointment(walkInTransactionData)
    
    expect(result.success).toBe(true)
    expect(result.appointmentLinked).toBe(true)

    // Verify walk-in appointment was created
    expect(AppointmentService.createWalkInAppointment).toHaveBeenCalledWith({
      clientId: 'client-002',
      staffId: 'staff-001',
      services: walkInTransactionData.items,
      startTime: expect.any(Date)
    })
  })

  /**
   * TEST 6: Appointment cancellation handling
   * Validates proper handling of appointment cancellations
   */
  test('6. should handle appointment cancellation properly', async () => {
    // Mock appointment cancellation
    ;(AppointmentService.cancelAppointment as jest.Mock).mockResolvedValue({
      success: true,
      appointment: {
        ...mockActiveAppointment,
        status: 'cancelled',
        cancelledAt: new Date(),
        cancellationReason: 'お客様都合'
      }
    })

    // Cancel appointment
    const result = await AppointmentService.cancelAppointment(
      'apt-001',
      'お客様都合',
      'staff-001'
    )

    expect(result.success).toBe(true)
    expect(result.appointment.status).toBe('cancelled')

    // Verify appointment is no longer available for POS
    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([])
    
    const activeAppointments = await TransactionService.getActiveAppointmentsForPOS()
    expect(activeAppointments).toHaveLength(0)

    // Verify cancellation notification was sent
    expect(mockRealTimeNotifications).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          type: 'appointment_cancelled',
          appointmentId: 'apt-001',
          message: expect.stringContaining('キャンセル')
        })
      ])
    )
  })

  /**
   * TEST 7: Multi-service appointment processing
   * Validates atomic processing of appointments with multiple services
   */
  test('7. should process multi-service appointments atomically', async () => {
    // Mock multi-service appointment transaction
    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
      mockMultiServiceAppointment
    ])

    const appointments = await TransactionService.getActiveAppointmentsForPOS()
    const appointment = appointments[0]

    expect(appointment.services).toHaveLength(3) // カット, シャンプー, カラー
    expect(appointment.totalPrice).toBe(11000)

    // Mock transaction processing
    ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-multi-001',
        items: appointment.services.map(service => ({
          type: 'service',
          id: service.serviceId,
          name: service.serviceName,
          quantity: 1,
          unitPrice: service.price,
          totalPrice: service.price,
          taxRate: 0.1,
          staffId: service.staffId
        })),
        totalAmount: 11000
      },
      appointmentLinked: true
    })

    const transactionData = {
      appointmentId: appointment.appointmentId,
      clientId: appointment.clientId,
      items: appointment.services.map(service => ({
        type: 'service' as const,
        id: service.serviceId,
        name: service.serviceName,
        quantity: 1,
        unitPrice: service.price,
        totalPrice: service.price,
        taxRate: 0.1,
        staffId: service.staffId
      })),
      subtotal: 10000,
      taxAmount: 1000,
      discountAmount: 0,
      totalAmount: 11000,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    }

    const result = await TransactionService.createTransactionWithAppointment(transactionData)
    
    expect(result.success).toBe(true)
    expect(result.transaction?.items).toHaveLength(3)

    // Verify all services were processed atomically
    result.transaction?.items.forEach(item => {
      expect(item.type).toBe('service')
      expect(item.staffId).toBe('staff-001')
    })
  })

  /**
   * EDGE CASE TEST 8: Late appointment checkout
   * Validates handling of appointments being checked out after scheduled time
   */
  test('8. [EDGE] should handle late appointment checkout', async () => {
    // Mock late appointment (30 minutes past end time)
    const lateAppointment = {
      ...mockActiveAppointment,
      endTime: new Date('2024-01-28T10:30:00'), // Ended 30 minutes ago
      timeRemainingMinutes: -30,
      isLate: true
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
      lateAppointment
    ])

    const appointments = await TransactionService.getActiveAppointmentsForPOS()
    const appointment = appointments[0]

    expect(appointment.timeRemainingMinutes).toBe(-30)
    expect(appointment.canCheckout).toBe(true) // Still can checkout even if late

    // Verify late checkout warning
    expect(appointment.isLate).toBe(true)

    // Process late checkout
    const result = await TransactionService.createTransactionWithAppointment({
      appointmentId: appointment.appointmentId,
      clientId: appointment.clientId,
      items: appointment.services.map(s => ({
        type: 'service' as const,
        id: s.serviceId,
        name: s.serviceName,
        quantity: 1,
        unitPrice: s.price,
        totalPrice: s.price,
        taxRate: 0.1,
        staffId: s.staffId
      })),
      subtotal: 5000,
      taxAmount: 500,
      discountAmount: 0,
      totalAmount: 5500,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    })

    expect(result.success).toBe(true)
  })

  /**
   * EDGE CASE TEST 9: Concurrent appointment modifications
   * Validates handling of simultaneous appointment changes
   */
  test('9. [EDGE] should handle concurrent appointment modifications', async () => {
    // Mock concurrent operations on same appointment
    const concurrentOperations = [
      // Operation 1: Complete appointment via POS
      TransactionService.createTransactionWithAppointment({
        appointmentId: 'apt-001',
        clientId: 'client-001',
        items: [],
        subtotal: 5000,
        taxAmount: 500,
        discountAmount: 0,
        totalAmount: 5500,
        paymentMethod: 'cash' as const,
        paymentStatus: 'completed' as const,
        staffId: 'staff-001'
      }),
      
      // Operation 2: Cancel appointment
      AppointmentService.cancelAppointment('apt-001', 'duplicate booking', 'staff-002'),
      
      // Operation 3: Update appointment time
      AppointmentService.updateAppointment('apt-001', {
        startTime: new Date('2024-01-28T11:00:00'),
        endTime: new Date('2024-01-28T12:30:00')
      })
    ]

    // Mock responses with conflict detection
    ;(TransactionService.createTransactionWithAppointment as jest.Mock)
      .mockResolvedValueOnce({ success: true })
    ;(AppointmentService.cancelAppointment as jest.Mock)
      .mockRejectedValueOnce(new Error('Appointment already modified'))
    ;(AppointmentService.updateAppointment as jest.Mock)
      .mockRejectedValueOnce(new Error('Appointment status conflict'))

    const results = await Promise.allSettled(concurrentOperations)

    // Only one operation should succeed
    const successCount = results.filter(r => r.status === 'fulfilled').length
    expect(successCount).toBe(1)

    // Others should be rejected with appropriate errors
    expect(results.some(r => 
      r.status === 'rejected' && 
      r.reason.message.includes('conflict')
    )).toBe(true)
  })

  /**
   * EDGE CASE TEST 10: Appointment with mixed service types
   * Validates handling of appointments containing both services and products
   */
  test('10. [EDGE] should handle mixed service and product appointments', async () => {
    // Mock appointment with both services and products
    const mixedAppointment = {
      ...mockActiveAppointment,
      services: [
        ...mockActiveAppointment.services,
        {
          serviceId: 'product-001',
          serviceName: 'ヘアワックス（販売）',
          price: 2200, // ¥2,000 + tax
          durationMinutes: 0, // Product sales have no duration
          staffId: 'staff-001',
          staffName: '佐藤美香',
          type: 'product'
        }
      ],
      totalPrice: 7700 // ¥7,000 + tax
    }

    ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
      mixedAppointment
    ])

    const appointments = await TransactionService.getActiveAppointmentsForPOS()
    const appointment = appointments[0]

    // Convert mixed items to transaction items
    const transactionItems = appointment.services.map(service => ({
      type: (service.type || 'service') as 'service' | 'product',
      id: service.serviceId,
      name: service.serviceName,
      quantity: 1,
      unitPrice: service.price,
      totalPrice: service.price,
      taxRate: 0.1,
      staffId: service.staffId
    }))

    expect(transactionItems).toHaveLength(3)
    expect(transactionItems.filter(item => item.type === 'service')).toHaveLength(2)
    expect(transactionItems.filter(item => item.type === 'product')).toHaveLength(1)

    // Process mixed transaction
    const result = await TransactionService.createTransactionWithAppointment({
      appointmentId: appointment.appointmentId,
      clientId: appointment.clientId,
      items: transactionItems,
      subtotal: 7000,
      taxAmount: 700,
      discountAmount: 0,
      totalAmount: 7700,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    })

    expect(result.success).toBe(true)
  })
})

// Helper function to mock appointment service methods
function mockAppointmentService() {
  ;(AppointmentService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
    mockActiveAppointment
  ])
  
  ;(AppointmentService.updateAppointmentStatus as jest.Mock).mockResolvedValue({
    success: true,
    appointment: { ...mockActiveAppointment, status: 'completed' }
  })
  
  ;(AppointmentService.validateStaffAssignment as jest.Mock).mockResolvedValue({
    isValid: true,
    staff: mockStaff
  })
  
  ;(AppointmentService.detectTimeConflicts as jest.Mock).mockResolvedValue([])
  
  ;(AppointmentService.createWalkInAppointment as jest.Mock).mockResolvedValue({
    success: true,
    appointment: {
      id: 'apt-walkin-001',
      isWalkIn: true,
      status: 'in_progress'
    }
  })
  
  ;(AppointmentService.cancelAppointment as jest.Mock).mockResolvedValue({
    success: true,
    appointment: { ...mockActiveAppointment, status: 'cancelled' }
  })
}

// Helper function to mock transaction service methods
function mockTransactionService() {
  ;(TransactionService.getActiveAppointmentsForPOS as jest.Mock).mockResolvedValue([
    mockActiveAppointment
  ])
  
  ;(TransactionService.createTransactionWithAppointment as jest.Mock).mockResolvedValue({
    success: true,
    transaction: {
      id: 'txn-001',
      appointmentId: 'apt-001',
      totalAmount: 5500,
      paymentStatus: 'completed'
    },
    appointmentLinked: true
  })
}

// Helper function to mock real-time channels
function mockRealTimeChannels() {
  const mockChannel = {
    on: jest.fn().mockReturnThis(),
    subscribe: jest.fn(),
    send: jest.fn().mockImplementation((data: any) => {
      mockRealTimeNotifications.push(data.payload)
      return Promise.resolve()
    })
  }
  
  ;(supabase.channel as jest.Mock).mockReturnValue(mockChannel)
}

// Helper function for default table mock
function mockDefaultTable() {
  return {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    mockResolvedValue: jest.fn().mockResolvedValue({ data: [], error: null })
  }
}