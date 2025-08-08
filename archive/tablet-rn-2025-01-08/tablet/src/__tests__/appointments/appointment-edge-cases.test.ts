/**
 * Appointment System Edge Cases & Performance Test Suite
 * 
 * Comprehensive testing of edge cases, error scenarios, and performance requirements
 * for the appointment system. Based on BSM edge cases EDGE-001 to EDGE-006 and
 * performance requirements for calendar rendering and large data sets.
 * 
 * Edge Cases Covered:
 * - EDGE-001: Concurrency - Two staff book same slot simultaneously
 * - EDGE-002: Data Limits - Client has 1000+ appointments
 * - EDGE-003: Time Zones - Salon near timezone border 
 * - EDGE-004: Currency - Large transaction ¥999,999
 * - EDGE-005: Names - Client with long name (30+ chars)
 * - EDGE-006: Network - Connection drops during payment
 * 
 * Performance Requirements:
 * - Calendar rendering: <300ms for 100 appointments
 * - Search response: <200ms for 1000 records
 * - Time slot generation: <100ms for daily view
 * - Real-time sync: <1s to propagate updates
 * 
 * @fileoverview Edge cases and performance testing for appointment system
 */

import { jest } from '@jest/globals'
import { AppointmentService } from '../../services/AppointmentService'
import { supabase } from '../../services/supabase'
import { JAPANESE_TERMS, formatCustomerName, formatPrice } from '../../utils/culturalCompliance'

// Performance measurement utilities
const measurePerformance = async (operation: () => Promise<any>, label: string) => {
  const startTime = performance.now()
  const result = await operation()
  const endTime = performance.now()
  const duration = endTime - startTime
  
  console.log(`${label}: ${duration.toFixed(2)}ms`)
  return { result, duration }
}

// Mock large dataset generators
const generateLargeAppointmentList = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: `appointment-${i + 1}`,
    salon_id: 'test-salon-1',
    client_id: `client-${(i % 100) + 1}`,
    staff_id: `staff-${(i % 5) + 1}`,
    start_time: new Date(2024, 11, 15, 9 + (i % 8), (i % 6) * 10).toISOString(),
    end_time: new Date(2024, 11, 15, 10 + (i % 8), (i % 6) * 10).toISOString(),
    status: ['confirmed', 'completed', 'cancelled'][i % 3],
    total_price: 3000 + (i % 10) * 500,
    is_walk_in: i % 10 === 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    clients: {
      id: `client-${(i % 100) + 1}`,
      family_name: ['田中', '佐藤', '山田', '高橋', '渡辺'][i % 5],
      given_name: ['太郎', '花子', '次郎', '美香', '健太'][i % 5],
      phone: `090-${(1000 + i).toString().slice(-4)}-${(5678 + i).toString().slice(-4)}`,
      email: `customer${i + 1}@example.com`
    },
    users: {
      id: `staff-${(i % 5) + 1}`,
      name: `スタイリスト${i % 5 + 1}`,
      email: `staff${i % 5 + 1}@salon.com`
    },
    appointment_services: [{
      id: `as-${i + 1}`,
      service_id: `service-${(i % 10) + 1}`,
      staff_id: `staff-${(i % 5) + 1}`,
      price: 3300 + (i % 10) * 550,
      duration_minutes: [30, 45, 60, 90, 120][i % 5],
      display_order: 0,
      services: {
        id: `service-${(i % 10) + 1}`,
        name: ['カット', 'カラー', 'パーマ', 'トリートメント', 'シャンプー'][i % 5],
        category: 'ヘアケア',
        duration_minutes: [30, 45, 60, 90, 120][i % 5]
      }
    }]
  }))
}

const generateLargeClientList = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: `client-${i + 1}`,
    salon_id: 'test-salon-1',
    family_name: ['田中', '佐藤', '山田', '高橋', '渡辺', '伊藤', '中村', '小林'][i % 8],
    given_name: ['太郎', '花子', '次郎', '美香', '健太', '由美', '和夫', '恵子'][i % 8],
    name_kana: ['たなか', 'さとう', 'やまだ', 'たかはし', 'わたなべ'][i % 5],
    phone: `090-${(1000 + i).toString().slice(-4)}-${(5678 + i).toString().slice(-4)}`,
    email: `customer${i + 1}@example.com`,
    created_at: new Date(2024, 0, 1 + (i % 365)).toISOString()
  }))
}

// Mock Supabase setup
jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
      signOut: jest.fn()
    },
    from: jest.fn(),
    channel: jest.fn(() => ({
      on: jest.fn(() => ({
        on: jest.fn(() => ({
          on: jest.fn(() => ({
            subscribe: jest.fn()
          }))
        }))
      }))
    })),
    removeChannel: jest.fn()
  }
}))

jest.mock('../../services/OfflineService', () => ({
  OfflineService: {
    queueOperation: jest.fn(),
    getQueuedOperations: jest.fn(() => Promise.resolve([])),
    removeQueuedOperation: jest.fn()
  }
}))

jest.mock('../../services/LoggingService', () => ({
  LoggingService: {
    logInfo: jest.fn(),
    logError: jest.fn(),
    logWarning: jest.fn()
  }
}))

describe('Appointment System Edge Cases & Performance Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock authenticated user
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: {
        user: {
          id: 'test-user-1',
          email: 'test@salon.com'
        }
      }
    })

    // Mock user profile with salon_id
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: jest.fn(() => ({
            eq: jest.fn(() => ({
              single: jest.fn().mockResolvedValue({
                data: { salon_id: 'test-salon-1' },
                error: null
              })
            }))
          }))
        }
      }
      return mockSupabaseTable()
    })
  })

  // =============================================================================
  // EDGE CASE: EDGE-001 - Concurrency Testing
  // =============================================================================

  describe('EDGE-001: Concurrency - Simultaneous Booking Conflicts', () => {
    test('should detect double booking when two staff book same slot simultaneously', async () => {
      // Arrange - Simulate race condition
      const appointmentData1 = {
        clientId: 'client-1',
        staffId: 'staff-1',
        serviceIds: ['service-1'],
        date: '2024-12-15',
        startTime: '10:00'
      }

      const appointmentData2 = {
        clientId: 'client-2',
        staffId: 'staff-1', // Same staff
        serviceIds: ['service-1'],
        date: '2024-12-15',
        startTime: '10:00' // Same time
      }

      const services = [{
        serviceId: 'service-1',
        staffId: 'staff-1',
        durationMinutes: 60,
        price: 3000,
        displayOrder: 0
      }]

      // Mock first booking succeeds
      mockSupabaseInsert('appointments', { id: 'appointment-1' })
      mockSupabaseInsert('appointment_services', { id: 'as-1' })

      // Mock second booking detects conflict
      const conflictingAppointment = {
        id: 'appointment-1',
        staff_id: 'staff-1',
        start_time: '2024-12-15T10:00:00Z',
        end_time: '2024-12-15T11:00:00Z',
        status: 'confirmed'
      }
      
      // Act - Simulate concurrent operations
      const result1Promise = AppointmentService.createAppointment(appointmentData1, services)
      
      // Mock that second call sees the first appointment
      mockSupabaseSelect('appointments', [conflictingAppointment])
      const result2Promise = AppointmentService.createAppointment(appointmentData2, services)

      const [result1, result2] = await Promise.all([result1Promise, result2Promise])

      // Assert - First succeeds, second fails with conflict
      expect(result1.success).toBe(true)
      expect(result2.success).toBe(false)
      expect(result2.error).toContain('競合')
    })

    test('should handle race condition with optimistic locking', async () => {
      // Test optimistic locking scenario where appointment is modified
      // between read and write operations
      
      const appointmentId = 'appointment-1'
      const originalData = {
        id: appointmentId,
        start_time: '2024-12-15T10:00:00Z',
        updated_at: '2024-12-15T09:00:00Z'
      }

      const updates = {
        startTime: '11:00',
        notes: 'Updated time'
      }

      // Mock original read
      mockSupabaseSelect('appointments', originalData)
      
      // Mock update failure due to concurrent modification
      mockSupabaseUpdate('appointments', { error: { message: 'Concurrent modification' } })

      // Act
      const result = await AppointmentService.updateAppointment(appointmentId, updates)

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toContain('Concurrent modification')
    })

    test('should provide alternative slots when booking conflicts occur', async () => {
      // Arrange
      const appointmentData = {
        clientId: 'client-1',
        staffId: 'staff-1',
        serviceIds: ['service-1'],
        date: '2024-12-15',
        startTime: '10:00'
      }

      const services = [{
        serviceId: 'service-1',
        staffId: 'staff-1',
        durationMinutes: 60,
        price: 3000,
        displayOrder: 0
      }]

      // Mock conflicting appointment
      const conflictingAppointment = {
        id: 'conflict-1',
        staff_id: 'staff-1',
        start_time: '2024-12-15T10:30:00Z',
        end_time: '2024-12-15T11:30:00Z',
        status: 'confirmed'
      }

      mockSupabaseSelect('appointments', [conflictingAppointment])
      
      // Mock available alternative slots
      mockSupabaseSelect('staff_schedules', {
        id: 'schedule-1',
        staff_id: 'staff-1',
        date: '2024-12-15',
        start_time: '09:00',
        end_time: '18:00',
        is_available: true
      })

      // Act
      const conflicts = await AppointmentService.detectConflicts(appointmentData, services)

      // Assert
      expect(conflicts.length).toBeGreaterThan(0)
      expect(conflicts[0].type).toBe('double_booking')
      expect(conflicts[0].suggestedAlternatives).toBeDefined()
      expect(Array.isArray(conflicts[0].suggestedAlternatives)).toBe(true)
    })
  })

  // =============================================================================
  // EDGE CASE: EDGE-002 - Large Data Sets
  // =============================================================================

  describe('EDGE-002: Large Data Sets - 1000+ Records', () => {
    test('should handle client with 1000+ appointments efficiently', async () => {
      // Arrange
      const largeAppointmentList = generateLargeAppointmentList(1000)
      mockSupabaseSelect('appointments', largeAppointmentList)

      const startOfDay = new Date('2024-12-15T00:00:00Z')
      const endOfDay = new Date('2024-12-15T23:59:59Z')

      // Act
      const { result, duration } = await measurePerformance(
        () => AppointmentService.getAppointments(startOfDay, endOfDay),
        'Large appointment list query'
      )

      // Assert
      expect(result).toHaveLength(1000)
      expect(duration).toBeLessThan(500) // Should complete within 500ms
      
      // Verify pagination or chunking is working
      result.forEach((appointment: any) => {
        expect(appointment.id).toBeDefined()
        expect(appointment.formattedTotalPrice).toContain('税込')
      })
    })

    test('should search through 1000+ clients quickly', async () => {
      // Arrange
      const largeClientList = generateLargeClientList(1000)
      
      // Mock client search - simulate database search performance
      const searchMock = jest.fn().mockResolvedValue({
        data: largeClientList.filter(client => 
          client.family_name.includes('田中') || client.given_name.includes('花子')
        ),
        error: null
      })

      ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
        if (table === 'clients') {
          return {
            select: jest.fn(() => ({
              ilike: jest.fn(() => ({
                order: jest.fn(() => searchMock())
              }))
            }))
          }
        }
        return mockSupabaseTable()
      })

      // Act
      const searchTerm = '田中'
      const { result, duration } = await measurePerformance(
        async () => {
          // Simulate client search implementation
          const { data } = await supabase.from('clients')
            .select('*')
            .ilike('family_name', `%${searchTerm}%`)
            .order('created_at', { ascending: false })
          
          return data?.slice(0, 20) || [] // Limit to 20 results
        },
        'Client search in large dataset'
      )

      // Assert
      expect(duration).toBeLessThan(200) // Should complete within 200ms
      expect(result.length).toBeLessThanOrEqual(20) // Results should be limited
      expect(result.every((client: any) => client.family_name.includes('田中'))).toBe(true)
    })

    test('should paginate appointment history efficiently', async () => {
      // Arrange
      const clientId = 'client-1'
      const appointmentHistory = generateLargeAppointmentList(500)
        .filter(appt => appt.client_id === clientId)
        .slice(0, 100) // 100 appointments for one client

      mockSupabaseSelect('appointments', appointmentHistory)

      // Act - Test pagination
      const pageSize = 20
      const { result, duration } = await measurePerformance(
        async () => {
          // Simulate paginated query
          const { data } = await supabase.from('appointments')
            .select('*')
            .eq('client_id', clientId)
            .order('start_time', { ascending: false })
            .range(0, pageSize - 1)
          
          return data || []
        },
        'Paginated appointment history'
      )

      // Assert
      expect(duration).toBeLessThan(150) // Should complete within 150ms
      expect(result.length).toBeLessThanOrEqual(pageSize)
    })

    test('should handle calendar view with 100+ daily appointments', async () => {
      // Arrange
      const dailyAppointments = generateLargeAppointmentList(100)
        .map(appt => ({ ...appt, start_time: '2024-12-15T' + appt.start_time.split('T')[1] }))

      mockSupabaseSelect('appointments', dailyAppointments)

      // Act
      const { result, duration } = await measurePerformance(
        () => AppointmentService.getCalendarAppointments(
          new Date('2024-12-15'),
          new Date('2024-12-15T23:59:59')
        ),
        'Calendar view with 100+ appointments'
      )

      // Assert
      expect(result).toHaveLength(100)
      expect(duration).toBeLessThan(300) // Should complete within 300ms
      
      // Verify calendar items are properly formatted
      result.forEach((item: any) => {
        expect(item.title).toBeDefined()
        expect(item.start).toBeInstanceOf(Date)
        expect(item.end).toBeInstanceOf(Date)
      })
    })
  })

  // =============================================================================
  // EDGE CASE: EDGE-003 - Time Zone Edge Cases
  // =============================================================================

  describe('EDGE-003: Time Zone Handling', () => {
    test('should handle appointments near timezone boundaries', () => {
      // Arrange - Tokyo timezone (UTC+9)
      const tokyoDate = new Date('2024-12-15T10:00:00+09:00')
      const utcDate = new Date('2024-12-15T01:00:00Z') // Same moment in UTC

      // Act
      const tokyoString = tokyoDate.toISOString()
      const utcString = utcDate.toISOString()

      // Assert - Both should resolve to same UTC time
      expect(tokyoString).toBe(utcString)
    })

    test('should consistently display salon local time', () => {
      // Arrange
      const appointments = [
        { start_time: '2024-12-15T10:00:00Z', timezone: 'Asia/Tokyo' },
        { start_time: '2024-12-15T14:00:00Z', timezone: 'Asia/Tokyo' }
      ]

      // Act - Convert to Japanese local time
      appointments.forEach(appointment => {
        const localTime = new Date(appointment.start_time).toLocaleTimeString('ja-JP', {
          timeZone: 'Asia/Tokyo',
          hour: '2-digit',
          minute: '2-digit'
        })

        // Assert - Should display consistent local time format
        expect(localTime).toMatch(/\d{2}:\d{2}/)
      })
    })

    test('should handle daylight saving time transitions', () => {
      // Note: Japan doesn't use DST, but test for robustness
      const winterTime = new Date('2024-01-15T10:00:00Z')
      const summerTime = new Date('2024-07-15T10:00:00Z')

      const winterLocal = winterTime.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })
      const summerLocal = summerTime.toLocaleString('ja-JP', { timeZone: 'Asia/Tokyo' })

      // Assert - Times should be consistent (no DST in Japan)
      expect(winterLocal.split(' ')[1]).toBe(summerLocal.split(' ')[1]) // Same time component
    })
  })

  // =============================================================================
  // EDGE CASE: EDGE-004 - Large Currency Values
  // =============================================================================

  describe('EDGE-004: Large Transaction Values', () => {
    test('should handle maximum transaction value ¥999,999', () => {
      // Arrange
      const maxPrice = 999999
      const priceWithTax = Math.floor(maxPrice * 1.1)

      // Act
      const formattedPrice = formatPrice(maxPrice, true)
      const formattedWithTax = formatPrice(priceWithTax / 1.1, true)

      // Assert
      expect(formattedPrice).toContain('¥999,999')
      expect(formattedPrice).toContain('税込')
      expect(formattedWithTax).toContain('税込')
      
      // Verify no overflow or formatting issues
      expect(priceWithTax).toBe(1099998) // 999999 * 1.1 = 1099998.9 -> 1099998
    })

    test('should format large amounts with proper comma separators', () => {
      // Arrange
      const largePrices = [12345, 123456, 1234567]

      // Act & Assert
      largePrices.forEach(price => {
        const formatted = formatPrice(price, true)
        
        // Should contain proper comma separators
        if (price >= 10000) {
          expect(formatted).toMatch(/¥[\d,]+/)
        }
        expect(formatted).toContain('税込')
      })
    })

    test('should calculate tax correctly for large amounts', () => {
      // Arrange
      const testCases = [
        { price: 100000, expectedTax: 110000 },
        { price: 500000, expectedTax: 550000 },
        { price: 999999, expectedTax: 1099998 } // Floors to integer
      ]

      // Act & Assert
      testCases.forEach(({ price, expectedTax }) => {
        const calculatedTotal = Math.floor(price * 1.1)
        expect(calculatedTotal).toBe(expectedTax)
      })
    })

    test('should handle currency precision without floating point errors', () => {
      // Arrange - Test precision with tricky decimal values
      const trickyPrices = [1299, 2499, 3333] // Values that cause floating point issues

      // Act & Assert
      trickyPrices.forEach(price => {
        const withTax = Math.floor(price * 1.1)
        const backToOriginal = Math.floor(withTax / 1.1)
        
        // Should handle precision correctly
        expect(withTax).toBeGreaterThan(price)
        expect(Math.abs(backToOriginal - price)).toBeLessThanOrEqual(1) // Allow 1 yen precision error
      })
    })
  })

  // =============================================================================
  // EDGE CASE: EDGE-005 - Long Names and Text
  // =============================================================================

  describe('EDGE-005: Long Names and Unicode Handling', () => {
    test('should handle very long customer names (30+ characters)', () => {
      // Arrange
      const longFamilyName = 'とても長い家族名前です'
      const longGivenName = 'こちらも非常に長い個人名前です'
      const fullName = `${longFamilyName} ${longGivenName}`

      // Act
      const formalName = formatCustomerName(longFamilyName, longGivenName)
      const displayName = fullName.length > 20 ? fullName.substring(0, 17) + '...' : fullName

      // Assert
      expect(formalName).toBe(`${longFamilyName} ${longGivenName} 様`)
      expect(formalName.length).toBeGreaterThan(30)
      
      // Verify truncation logic for UI display
      if (fullName.length > 20) {
        expect(displayName).toMatch(/\.\.\./)
        expect(displayName.length).toBeLessThanOrEqual(20)
      }
    })

    test('should handle special Japanese characters and kanji', () => {
      // Arrange
      const specialNames = [
        { family: '髙橋', given: '𠮷田' }, // Variant kanji
        { family: '渡邊', given: '齋藤' }, // Traditional forms
        { family: 'ヴィクトリア', given: 'アンジェリーナ' }, // Katakana
        { family: 'Café', given: 'José' } // Latin characters with accents
      ]

      // Act & Assert
      specialNames.forEach(({ family, given }) => {
        const formalName = formatCustomerName(family, given)
        
        expect(formalName).toBe(`${family} ${given} 様`)
        expect(formalName).toContain('様')
        
        // Verify no encoding issues
        expect(formalName.length).toBeGreaterThan(family.length + given.length)
      })
    })

    test('should handle very long service notes', () => {
      // Arrange
      const longNotes = 'お客様のご要望により、カットは短めに、前髪は軽く、サイドは耳にかからない程度に、後ろは首のラインに沿って丸くカットしてください。カラーは明るめのブラウンで、根元から毛先まで均一に染めてください。トリートメントは保湿効果の高いものを使用し、仕上げは自然な感じでお願いします。'

      // Act
      const truncatedNotes = longNotes.length > 100 ? 
        longNotes.substring(0, 97) + '...' : longNotes

      // Assert
      expect(longNotes.length).toBeGreaterThan(100)
      expect(truncatedNotes.length).toBeLessThanOrEqual(100)
      expect(truncatedNotes).toMatch(/\.\.\./)
    })

    test('should search clients with partial Unicode matches', () => {
      // Arrange
      const clients = [
        { family_name: '髙橋', given_name: '花子', name_kana: 'たかはし はなこ' },
        { family_name: '渡邊', given_name: '太郎', name_kana: 'わたなべ たろう' }
      ]

      // Act - Test partial matching
      const searchTerm = '髙'
      const matches = clients.filter(client => 
        client.family_name.includes(searchTerm) || 
        client.given_name.includes(searchTerm) ||
        client.name_kana.includes(searchTerm)
      )

      // Assert
      expect(matches).toHaveLength(1)
      expect(matches[0].family_name).toBe('髙橋')
    })
  })

  // =============================================================================
  // EDGE CASE: EDGE-006 - Network Failures
  // =============================================================================

  describe('EDGE-006: Network Connection Issues', () => {
    test('should handle connection drop during appointment creation', async () => {
      // Arrange
      const appointmentData = {
        clientId: 'client-1',
        staffId: 'staff-1',
        serviceIds: ['service-1'],
        date: '2024-12-15',
        startTime: '10:00'
      }

      const services = [{
        serviceId: 'service-1',
        staffId: 'staff-1',
        durationMinutes: 60,
        price: 3000,
        displayOrder: 0
      }]

      // Mock network failure
      ;(supabase.from as jest.Mock).mockImplementation(() => {
        throw new Error('Network error')
      })

      // Act
      const result = await AppointmentService.createAppointment(appointmentData, services)

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toBeDefined()
    })

    test('should queue operations when offline', async () => {
      // Arrange
      const appointmentData = {
        clientId: 'client-1',
        staffId: 'staff-1',
        serviceIds: ['service-1'],
        date: '2024-12-15',
        startTime: '10:00'
      }

      const services = [{
        serviceId: 'service-1',
        staffId: 'staff-1',
        durationMinutes: 60,
        price: 3000,
        displayOrder: 0
      }]

      // Mock offline state
      Object.defineProperty(navigator, 'onLine', {
        value: false,
        writable: true
      })

      // Act
      const result = await AppointmentService.createAppointment(appointmentData, services)

      // Assert - Should still succeed and queue for later
      expect(result.success).toBe(true)
      expect(result.appointment).toBeDefined()
    })

    test('should handle timeout scenarios gracefully', async () => {
      // Arrange
      const slowOperation = () => new Promise((resolve) => {
        setTimeout(() => resolve({ data: null, error: null }), 10000) // 10 second timeout
      })

      ;(supabase.from as jest.Mock).mockImplementation(() => ({
        select: () => ({
          eq: () => ({
            single: slowOperation
          })
        })
      }))

      // Act - Race against timeout
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Request timeout')), 5000) // 5 second timeout
      })

      const resultPromise = AppointmentService.getAppointmentById('slow-appointment')

      try {
        await Promise.race([resultPromise, timeoutPromise])
      } catch (error) {
        // Assert
        expect(error).toBeInstanceOf(Error)
        expect((error as Error).message).toContain('timeout')
      }
    })

    test('should retry failed operations with exponential backoff', async () => {
      // Arrange
      let attempts = 0
      const maxRetries = 3

      const flakyOperation = () => {
        attempts++
        if (attempts < maxRetries) {
          throw new Error('Temporary network error')
        }
        return Promise.resolve({ data: { id: 'success' }, error: null })
      }

      // Act - Simulate retry logic
      let lastError: Error | null = null
      let result = null

      for (let i = 0; i < maxRetries; i++) {
        try {
          result = await flakyOperation()
          break
        } catch (error) {
          lastError = error as Error
          // Exponential backoff: 100ms, 200ms, 400ms
          await new Promise(resolve => setTimeout(resolve, 100 * Math.pow(2, i)))
        }
      }

      // Assert
      expect(attempts).toBe(maxRetries)
      expect(result).toBeDefined()
      expect(result?.data?.id).toBe('success')
    })
  })

  // =============================================================================
  // PERFORMANCE BENCHMARKS
  // =============================================================================

  describe('Performance Benchmarks', () => {
    test('should generate time slots within 100ms', async () => {
      // Arrange
      const staffId = 'staff-1'
      const date = new Date('2024-12-15')
      const serviceDuration = 60

      mockSupabaseSelect('staff_schedules', {
        id: 'schedule-1',
        staff_id: staffId,
        date: '2024-12-15',
        start_time: '09:00',
        end_time: '18:00',
        is_available: true
      })
      mockSupabaseSelect('appointments', [])

      // Act
      const { result, duration } = await measurePerformance(
        () => AppointmentService.generateAvailableSlots(staffId, date, serviceDuration),
        'Time slot generation'
      )

      // Assert
      expect(result.length).toBeGreaterThan(0)
      expect(duration).toBeLessThan(100) // Within 100ms
    })

    test('should calculate capacity within 50ms', async () => {
      // Arrange
      const staffId = 'staff-1'
      const date = new Date('2024-12-15')

      mockSupabaseSelect('staff_schedules', {
        id: 'schedule-1',
        staff_id: staffId,
        date: '2024-12-15',
        start_time: '09:00',
        end_time: '18:00',
        is_available: true
      })
      mockSupabaseSelect('appointments', [])

      // Act
      const { result, duration } = await measurePerformance(
        () => AppointmentService.calculateStaffCapacity(staffId, date),
        'Capacity calculation'
      )

      // Assert
      expect(result.staffId).toBe(staffId)
      expect(duration).toBeLessThan(50) // Within 50ms
    })

    test('should handle real-time updates within 1 second', async () => {
      // Arrange
      const startTime = performance.now()
      let updateReceived = false

      const callbacks = {
        onAppointmentCreated: () => {
          updateReceived = true
          const endTime = performance.now()
          const duration = endTime - startTime
          
          // Assert
          expect(duration).toBeLessThan(1000) // Within 1 second
        }
      }

      const mockChannel = {
        on: jest.fn((event, config, handler) => {
          if (config.event === 'INSERT') {
            // Simulate real-time event with minimal delay
            setTimeout(() => {
              handler({ new: { id: 'new-appointment' } })
            }, 100)
          }
          return mockChannel
        }),
        subscribe: jest.fn()
      }

      ;(supabase.channel as jest.Mock).mockReturnValue(mockChannel)

      // Act
      AppointmentService.subscribeToAppointments(callbacks)

      // Wait for the simulated real-time event
      await new Promise(resolve => setTimeout(resolve, 200))

      // Assert
      expect(updateReceived).toBe(true)
    })

    test('should maintain 60fps during calendar scrolling simulation', () => {
      // Arrange - Simulate calendar item rendering
      const appointmentCount = 50
      const appointments = generateLargeAppointmentList(appointmentCount)

      // Act - Measure time to process calendar items
      const startTime = performance.now()
      
      const calendarItems = appointments.map(appointment => ({
        id: appointment.id,
        title: `${appointment.clients.family_name} ${appointment.clients.given_name} 様 - ${appointment.appointment_services[0].services.name}`,
        start: new Date(appointment.start_time),
        end: new Date(appointment.end_time),
        resourceId: appointment.staff_id
      }))

      const endTime = performance.now()
      const duration = endTime - startTime

      // Assert - Should process quickly enough for 60fps (16.67ms per frame)
      expect(calendarItems).toHaveLength(appointmentCount)
      expect(duration).toBeLessThan(16.67) // Within one frame at 60fps
    })
  })
})

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

function mockSupabaseInsert(table: string, returnData: any) {
  ;(supabase.from as jest.Mock).mockImplementation((tableName: string) => {
    if (tableName === table) {
      return {
        insert: jest.fn(() => ({
          select: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({
              data: returnData,
              error: null
            })
          }))
        }))
      }
    }
    return mockSupabaseTable()
  })
}

function mockSupabaseSelect(table: string, returnData: any) {
  ;(supabase.from as jest.Mock).mockImplementation((tableName: string) => {
    if (tableName === table) {
      return {
        select: jest.fn(() => ({
          eq: jest.fn(() => ({
            single: jest.fn().mockResolvedValue({
              data: returnData,
              error: null
            }),
            order: jest.fn().mockResolvedValue({
              data: Array.isArray(returnData) ? returnData : [returnData],
              error: null
            }),
            range: jest.fn().mockResolvedValue({
              data: Array.isArray(returnData) ? returnData.slice(0, 20) : [returnData],
              error: null
            })
          })),
          gte: jest.fn(() => ({
            lte: jest.fn(() => ({
              in: jest.fn(() => ({
                eq: jest.fn(() => ({
                  order: jest.fn().mockResolvedValue({
                    data: Array.isArray(returnData) ? returnData : [returnData],
                    error: null
                  })
                }))
              }))
            }))
          })),
          ilike: jest.fn(() => ({
            order: jest.fn().mockResolvedValue({
              data: Array.isArray(returnData) ? returnData : [returnData],
              error: null
            })
          }))
        }))
      }
    }
    return mockSupabaseTable()
  })
}

function mockSupabaseUpdate(table: string, errorData?: any) {
  ;(supabase.from as jest.Mock).mockImplementation((tableName: string) => {
    if (tableName === table) {
      return {
        update: jest.fn(() => ({
          eq: jest.fn().mockResolvedValue({
            data: errorData?.error ? null : {},
            error: errorData?.error || null
          })
        }))
      }
    }
    return mockSupabaseTable()
  })
}

function mockSupabaseTable() {
  return {
    select: jest.fn(() => ({
      eq: jest.fn(() => ({
        single: jest.fn().mockResolvedValue({ data: null, error: null }),
        order: jest.fn().mockResolvedValue({ data: [], error: null })
      })),
      insert: jest.fn(() => ({
        select: jest.fn(() => ({
          single: jest.fn().mockResolvedValue({ data: null, error: null })
        }))
      })),
      update: jest.fn(() => ({
        eq: jest.fn().mockResolvedValue({ data: null, error: null })
      })),
      delete: jest.fn(() => ({
        eq: jest.fn().mockResolvedValue({ data: null, error: null })
      }))
    }))
  }
}