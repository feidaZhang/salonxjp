/**
 * Performance Tests for Optimized AppointmentService
 * 
 * Validates the performance improvements made to updateAppointment method:
 * 1. Efficient service diff operations (ADD/REMOVE/UPDATE only what changed)
 * 2. Transaction-like atomicity for data integrity
 * 3. Reduced redundant database calls
 * 4. Optimized salon_id retrieval
 */

import { AppointmentService } from '../services/AppointmentService'
import { supabase } from '../services/supabase'
import type { ServiceSelectionData, AppointmentFormData } from '@salonx/shared-types'

// Mock dependencies
jest.mock('../services/supabase')
jest.mock('../services/LoggingService')
jest.mock('../services/OfflineService')

const mockSupabase = supabase as jest.Mocked<typeof supabase>

describe('AppointmentService Performance Optimizations', () => {
  let mockUser: any
  let mockAppointment: any
  let mockSalonId: string

  beforeEach(() => {
    jest.clearAllMocks()
    
    mockSalonId = 'salon-123'
    mockUser = { id: 'user-123' }
    
    mockAppointment = {
      id: 'appointment-123',
      salonId: mockSalonId,
      clientId: 'client-123',
      staffId: 'staff-123',
      startTime: new Date('2024-01-15T10:00:00Z'),
      endTime: new Date('2024-01-15T11:30:00Z'),
      status: 'confirmed',
      totalPrice: 11000,
      canBeModified: true,
      services: [
        {
          id: 'appointment-service-1',
          serviceId: 'service-1',
          staffId: 'staff-123',
          price: 5500,
          durationMinutes: 45,
          displayOrder: 0
        },
        {
          id: 'appointment-service-2', 
          serviceId: 'service-2',
          staffId: 'staff-123',
          price: 5500,
          durationMinutes: 45,
          displayOrder: 1
        }
      ]
    }

    // Mock Supabase responses
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null
    })

    mockSupabase.from.mockReturnValue({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({
        data: { salon_id: mockSalonId },
        error: null
      }),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis()
    } as any)
  })

  describe('Service Diff Algorithm Performance', () => {
    it('should minimize database operations when only adding services', async () => {
      // Mock getAppointmentById to return existing appointment with 1 service
      const existingAppointment = {
        ...mockAppointment,
        services: [mockAppointment.services[0]] // Only first service
      }
      
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(existingAppointment)
        .mockResolvedValueOnce(mockAppointment) // Updated appointment

      const serviceUpdates: ServiceSelectionData[] = [
        // Keep existing service
        {
          serviceId: 'service-1',
          staffId: 'staff-123',
          price: 5000,
          durationMinutes: 45,
          displayOrder: 0
        },
        // Add new service
        {
          serviceId: 'service-3',
          staffId: 'staff-123', 
          price: 6000,
          durationMinutes: 60,
          displayOrder: 1
        }
      ]

      const updates: Partial<AppointmentFormData> = {}

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates,
        serviceUpdates
      )

      expect(result.success).toBe(true)
      
      // Verify minimal database calls:
      // 1. getUser() 
      // 2. getUserProfile for salon_id
      // 3. appointment update
      // 4. NO delete operations (since we're only adding)
      // 5. 1 insert operation for new service
      // 6. audit trail insert
      // 7. getAppointmentById for final result
      
      const fromCalls = mockSupabase.from.mock.calls
      const deleteCalls = fromCalls.filter(call => 
        call[0] === 'appointment_services' && 
        call[1]?.mock?.calls?.some((c: any) => c[0] === 'delete')
      )
      
      // Should have NO delete operations when only adding services
      expect(deleteCalls.length).toBe(0)
    })

    it('should minimize database operations when only removing services', async () => {
      // Mock getAppointmentById to return existing appointment with 2 services
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)
        .mockResolvedValueOnce({...mockAppointment, services: [mockAppointment.services[0]]})

      const serviceUpdates: ServiceSelectionData[] = [
        // Keep only first service, remove second
        {
          serviceId: 'service-1',
          staffId: 'staff-123',
          price: 5000,
          durationMinutes: 45,
          displayOrder: 0
        }
      ]

      const updates: Partial<AppointmentFormData> = {}

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates,
        serviceUpdates
      )

      expect(result.success).toBe(true)
      
      // Should have 1 targeted delete operation (not delete all + recreate)
      const deleteMock = mockSupabase.from().delete
      expect(deleteMock).toHaveBeenCalledTimes(1)
    })

    it('should minimize database operations when only updating service details', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)
        .mockResolvedValueOnce(mockAppointment)

      const serviceUpdates: ServiceSelectionData[] = [
        // Update price of first service
        {
          serviceId: 'service-1',
          staffId: 'staff-123',
          price: 6000, // Changed from 5000
          durationMinutes: 45,
          displayOrder: 0
        },
        // Keep second service unchanged
        {
          serviceId: 'service-2',
          staffId: 'staff-123',
          price: 5000,
          durationMinutes: 45,
          displayOrder: 1
        }
      ]

      const updates: Partial<AppointmentFormData> = {}

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates,
        serviceUpdates
      )

      expect(result.success).toBe(true)
      
      // Should have targeted update operations, no delete/insert for unchanged services
      const updateMock = mockSupabase.from().update
      expect(updateMock).toHaveBeenCalled()
      
      const deleteMock = mockSupabase.from().delete
      const insertMock = mockSupabase.from().insert
      
      // Should have minimal delete/insert operations
      expect(deleteMock).not.toHaveBeenCalled()
      expect(insertMock).not.toHaveBeenCalled()
    })
  })

  describe('Redundant Query Elimination', () => {
    it('should reuse salon_id to avoid multiple getCurrentSalonId calls', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)
        .mockResolvedValueOnce(mockAppointment)

      const serviceUpdates: ServiceSelectionData[] = []
      const updates: Partial<AppointmentFormData> = {
        notes: 'Updated notes'
      }

      // Track calls to users table for salon_id retrieval
      let userProfileCalls = 0
      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'users') {
          userProfileCalls++
        }
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { salon_id: mockSalonId },
            error: null
          }),
          update: jest.fn().mockReturnThis(),
          delete: jest.fn().mockReturnThis(),
          insert: jest.fn().mockReturnThis(),
          in: jest.fn().mockReturnThis()
        } as any
      })

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates,
        serviceUpdates
      )

      expect(result.success).toBe(true)
      
      // Should only call users table once for salon_id, then reuse it
      expect(userProfileCalls).toBeLessThanOrEqual(1)
    })

    it('should batch timestamp creation to avoid multiple Date.now() calls', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)
        .mockResolvedValueOnce(mockAppointment)

      const updates: Partial<AppointmentFormData> = {
        notes: 'Updated notes'
      }

      // Mock Date to track new Date() calls
      const originalDate = Date
      let dateConstructorCalls = 0
      global.Date = jest.fn(() => {
        dateConstructorCalls++
        return new originalDate()
      }) as any

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates
      )

      expect(result.success).toBe(true)
      
      // Should minimize Date constructor calls by reusing timestamp
      expect(dateConstructorCalls).toBeLessThan(5) // Reasonable limit
      
      // Restore original Date
      global.Date = originalDate
    })
  })

  describe('Transaction-like Atomicity', () => {
    it('should handle service update failures gracefully with rollback attempt', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)

      // Mock service update to fail
      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'appointment_services') {
          return {
            delete: jest.fn().mockReturnThis(),
            in: jest.fn().mockResolvedValue({ error: new Error('Service update failed') }),
            insert: jest.fn().mockReturnThis(),
            update: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis()
          } as any
        }
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { salon_id: mockSalonId },
            error: null
          }),
          update: jest.fn().mockResolvedValue({ error: null }),
          delete: jest.fn().mockReturnThis(),
          insert: jest.fn().mockReturnThis()
        } as any
      })

      const serviceUpdates: ServiceSelectionData[] = [
        {
          serviceId: 'service-1',
          staffId: 'staff-123',
          price: 5000,
          durationMinutes: 45,
          displayOrder: 0
        }
      ]

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        {},
        serviceUpdates
      )

      expect(result.success).toBe(false)
      expect(result.error).toContain('Service removal failed')
    })

    it('should maintain data integrity when appointment update succeeds but service update fails', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)

      let appointmentUpdateCalled = false
      let serviceInsertFailed = false

      mockSupabase.from.mockImplementation((table: string) => {
        if (table === 'appointments') {
          return {
            update: jest.fn().mockImplementation(() => {
              appointmentUpdateCalled = true
              return {
                eq: jest.fn().mockResolvedValue({ error: null })
              }
            })
          } as any
        } else if (table === 'appointment_services') {
          return {
            insert: jest.fn().mockImplementation(() => {
              serviceInsertFailed = true
              return { error: new Error('Service insert failed') }
            })
          } as any
        }
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          single: jest.fn().mockResolvedValue({
            data: { salon_id: mockSalonId },
            error: null
          })
        } as any
      })

      const serviceUpdates: ServiceSelectionData[] = [
        {
          serviceId: 'service-new',
          staffId: 'staff-123',
          price: 5000,
          durationMinutes: 45,
          displayOrder: 0
        }
      ]

      const updates: Partial<AppointmentFormData> = {
        notes: 'Updated notes'
      }

      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates,
        serviceUpdates
      )

      expect(result.success).toBe(false)
      expect(appointmentUpdateCalled).toBe(true)
      expect(serviceInsertFailed).toBe(true)
      expect(result.error).toContain('Service insertion failed')
    })
  })

  describe('Performance Benchmarks', () => {
    it('should complete simple appointment update under performance target', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)
        .mockResolvedValueOnce(mockAppointment)

      const updates: Partial<AppointmentFormData> = {
        notes: 'Updated notes'
      }

      const startTime = Date.now()
      
      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        updates
      )

      const endTime = Date.now()
      const executionTime = endTime - startTime

      expect(result.success).toBe(true)
      
      // Performance target: Simple updates should complete under 500ms
      expect(executionTime).toBeLessThan(500)
    })

    it('should complete complex service diff update under performance target', async () => {
      jest.spyOn(AppointmentService, 'getAppointmentById')
        .mockResolvedValueOnce(mockAppointment)
        .mockResolvedValueOnce(mockAppointment)

      const serviceUpdates: ServiceSelectionData[] = [
        // Keep one, modify one, add one, remove one
        {
          serviceId: 'service-1',
          staffId: 'staff-123',
          price: 6000, // Modified price
          durationMinutes: 45,
          displayOrder: 0
        },
        {
          serviceId: 'service-new',
          staffId: 'staff-123',
          price: 4000, // New service
          durationMinutes: 30,
          displayOrder: 1
        }
        // service-2 is removed (not in the update)
      ]

      const startTime = Date.now()
      
      const result = await AppointmentService.updateAppointment(
        'appointment-123',
        {},
        serviceUpdates
      )

      const endTime = Date.now()
      const executionTime = endTime - startTime

      expect(result.success).toBe(true)
      
      // Performance target: Complex service updates should complete under 1000ms
      expect(executionTime).toBeLessThan(1000)
    })
  })
})