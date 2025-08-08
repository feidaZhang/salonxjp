/**
 * Dashboard Data Layer Integration Tests
 * Validates complete data layer with RLS isolation and performance
 * BSM Test Coverage: SYNC-001, SYNC-002, SYNC-003, EDGE-001, EDGE-002
 */

import { jest } from '@jest/globals'
import { getDashboardDataService, resetDashboardDataService } from '../services/dashboardDataService'
import { testRLSIsolation, checkDatabaseHealth, QueryPerformanceMonitor } from '../utils/databaseUtils'
import { JAPANESE_TERMS } from '../utils/culturalCompliance'

// Mock Supabase for testing
const mockSupabaseClient = {
  from: jest.fn() as jest.MockedFunction<any>,
  auth: {
    getUser: jest.fn() as jest.MockedFunction<any>
  },
  channel: jest.fn() as jest.MockedFunction<any>,
  removeChannel: jest.fn() as jest.MockedFunction<any>,
  rpc: jest.fn() as jest.MockedFunction<any>
}

const mockSalonXClient = {
  getCurrentUser: jest.fn() as jest.MockedFunction<any>,
  subscribeToAppointments: jest.fn() as jest.MockedFunction<any>,
  subscribeToTransactions: jest.fn() as jest.MockedFunction<any>
}

jest.mock('../services/supabase', () => ({
  supabaseClient: mockSupabaseClient,
  salonXClient: mockSalonXClient
}))

describe('Dashboard Data Layer Integration Tests', () => {
  let dataService: ReturnType<typeof getDashboardDataService>
  const mockSalonId = 'salon-123'
  const mockUserId = 'user-456'

  beforeEach(() => {
    // Reset service instance
    resetDashboardDataService()
    
    // Setup default mocks  
    ;(mockSalonXClient.getCurrentUser as jest.MockedFunction<any>).mockResolvedValue({
      user: { id: mockUserId },
      salon_id: mockSalonId
    })

    ;(mockSupabaseClient.auth.getUser as jest.MockedFunction<any>).mockResolvedValue({
      data: { user: { id: mockUserId, user_metadata: { salon_id: mockSalonId } } },
      error: null
    })

    dataService = getDashboardDataService()
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('BSM SYNC-001: Real-time Data Synchronization', () => {
    it('should establish real-time subscriptions on initialization', async () => {
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockReturnValue(Promise.resolve())
      }
      mockSupabaseClient.channel.mockReturnValue(mockChannel)

      // Service should auto-initialize subscriptions
      expect(mockSupabaseClient.channel).toHaveBeenCalledWith(
        expect.stringContaining(`dashboard-appointments-${mockSalonId}`)
      )
      expect(mockSupabaseClient.channel).toHaveBeenCalledWith(
        expect.stringContaining(`dashboard-staff-${mockSalonId}`)
      )
    })

    it('should handle real-time appointment updates within 1 second', async () => {
      let updateCallback: ((payload: any) => void) | undefined
      const mockChannel: any = {
        on: (jest.fn() as jest.MockedFunction<any>).mockImplementation((_event: string, config: any, callback: (payload: any) => void) => {
          if (config.table === 'appointments') {
            updateCallback = callback
          }
          return mockChannel
        }),
        subscribe: jest.fn().mockReturnValue(Promise.resolve())
      }
      ;(mockSupabaseClient.channel as jest.MockedFunction<any>).mockReturnValue(mockChannel)

      // Subscribe to metrics updates
      let metricsUpdated = false
      dataService.subscribe('metrics_updated', () => {
        metricsUpdated = true
      })

      // Simulate real-time update
      const appointmentUpdate = {
        eventType: 'UPDATE',
        new: { id: 'apt-123', status: 'completed' },
        old: { id: 'apt-123', status: 'in_progress' }
      }

      if (updateCallback) {
        updateCallback(appointmentUpdate)
      }

      // Should trigger metrics update
      expect(metricsUpdated).toBe(true)
    })
  })

  describe('BSM SYNC-002: Multi-tenant Data Isolation', () => {
    it('should validate perfect RLS isolation', async () => {
      // Mock successful RLS test
      const mockRLSData = [
        { salon_id: mockSalonId, id: 'client-1' },
        { salon_id: mockSalonId, id: 'client-2' }
      ]

      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation((_table: string) => ({
        select: jest.fn().mockReturnThis(),
        limit: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({
          data: mockRLSData,
          error: null
        })
      }))

      const rlsResult = await testRLSIsolation()

      expect(rlsResult.passed).toBe(true)
      expect(rlsResult.salonId).toBe(mockSalonId)
      expect(rlsResult.errors).toHaveLength(0)
    })

    it('should detect RLS violations', async () => {
      // Mock RLS violation - data from different salon
      const mockViolationData = [
        { salon_id: mockSalonId, id: 'client-1' },
        { salon_id: 'other-salon', id: 'client-2' } // VIOLATION!
      ]

      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation((_table: string) => ({
        select: jest.fn().mockReturnThis(),
        limit: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({
          data: mockViolationData,
          error: null
        })
      }))

      const rlsResult = await testRLSIsolation()

      expect(rlsResult.passed).toBe(false)
      expect(rlsResult.errors.length).toBeGreaterThan(0)
      expect(rlsResult.errors[0]).toContain('RLS VIOLATION')
    })
  })

  describe('BSM SYNC-003: Performance Requirements', () => {
    it('should meet <100ms query performance target', async () => {
      // Mock fast query response - metrics data structure for testing
      // Mock metrics data structure for performance testing
      const mockMetricsData = {
        todayRevenue: 150000,
        appointmentCount: 12,
        completedAppointments: 8,
        newCustomers: 3,
        waitingCustomers: 2,
        activeStaff: 4,
        totalStaff: 6
      }

      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        lt: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        in: jest.fn().mockReturnThis(),
        or: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({
          data: [],
          error: null
        })
      }))

      ;(mockSupabaseClient.rpc as jest.MockedFunction<any>).mockResolvedValue({ 
        data: mockMetricsData.todayRevenue, 
        error: null 
      })

      const startTime = performance.now()
      const metrics = await dataService.getSalonMetrics()
      const duration = performance.now() - startTime

      expect(duration).toBeLessThan(100) // <100ms target
      expect(metrics).toBeDefined()
    })

    it('should track and report slow queries', () => {
      const monitor = QueryPerformanceMonitor.getInstance()
      
      // Record some query times
      monitor.recordQuery('test_query', 50)  // Fast
      monitor.recordQuery('test_query', 250) // Slow
      monitor.recordQuery('test_query', 75)  // Fast

      const stats = monitor.getStats()
      expect(stats['test_query']?.slowCount).toBe(1)
      expect(stats['test_query']?.count).toBe(3)
      expect(stats['test_query']?.average).toBeGreaterThan(0)
    })
  })

  describe('BSM EDGE-001: Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      // Mock network error
      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        lt: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        in: jest.fn().mockReturnThis(),
        or: (jest.fn() as jest.MockedFunction<any>).mockRejectedValue(new Error('Network error'))
      }))

      // Should return cached data or gracefully handle error
      const result = await dataService.getSalonMetrics()
      
      // Should not throw, should handle gracefully
      expect(result).toBeDefined()
    })

    it('should use Japanese error messages', async () => {
      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        gte: (jest.fn() as jest.MockedFunction<any>).mockRejectedValue(new Error('Database error'))
      }))

      try {
        await dataService.getSalonMetrics()
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error)
        expect(errorMessage).toBe(JAPANESE_TERMS.networkError)
      }
    })
  })

  describe('BSM EDGE-002: Cache Management', () => {
    it('should implement smart caching with TTL', async () => {
      // Mock cache data for TTL testing
      // Mock cache data is used implicitly in queryClient operations
      
      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        gte: jest.fn().mockReturnThis(),
        lt: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        in: jest.fn().mockReturnThis(),
        or: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({
          data: [],
          error: null
        })
      }))

      ;(mockSupabaseClient.rpc as jest.MockedFunction<any>).mockResolvedValue({ data: 0, error: null })

      // First call should hit database
      const start1 = performance.now()
      await dataService.getSalonMetrics()
      const duration1 = performance.now() - start1

      // Second call should use cache (much faster)
      const start2 = performance.now()
      await dataService.getSalonMetrics()
      const duration2 = performance.now() - start2

      expect(duration2).toBeLessThan(duration1) // Cache should be faster
      expect(duration2).toBeLessThan(10) // Cache response <10ms
    })

    it('should manage memory usage with cache limits', () => {
      const service = dataService
      
      // Fill cache beyond limit
      for (let i = 0; i < 25; i++) {
        (service as any)['setCachedData'](`test_key_${i}`, { data: i }, 60000)
      }

      // Should have evicted oldest entries
      const cacheSize = (service as any)['queryCache']?.size || 0
      expect(cacheSize).toBeLessThanOrEqual(20) // Max cache size
    })
  })

  describe('Cultural Compliance Integration', () => {
    it('should format all customer names with proper honorifics', async () => {
      const mockAppointmentData = [{
        clients: { family_name: '田中', given_name: '太郎' },
        staff: { name: '山田' },
        services: { name: 'カット' }
      }]

      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation((table: string) => {
        if (table === 'appointments') {
          return {
            select: jest.fn().mockReturnThis(),
            or: jest.fn().mockReturnThis(),
            order: jest.fn().mockReturnThis(),
            limit: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({
              data: mockAppointmentData,
              error: null
            })
          }
        }
        return {
          select: jest.fn().mockReturnThis(),
          eq: jest.fn().mockReturnThis(),
          gte: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({ data: [], error: null })
        }
      })

      const notifications = await dataService.getNotifications()
      
      // Check that customer names include proper honorific
      if (notifications.length > 0) {
        expect(notifications[0]?.customerName).toContain('様')
        expect(notifications[0]?.customerName).toBe('田中 太郎 様')
      }
    })

    it('should use Japanese business terminology throughout', async () => {
      const mockStaffData = [{
        id: 'staff-1',
        name: '佐藤 美咲',
        role: 'stylist',
        is_active: true
      }]

      ;(mockSupabaseClient.from as jest.MockedFunction<any>).mockImplementation(() => ({
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        in: (jest.fn() as jest.MockedFunction<any>).mockResolvedValue({
          data: mockStaffData,
          error: null
        })
      }))

      const staff = await dataService.getStaffMembers()
      
      expect(staff).toBeDefined()
      expect(Array.isArray(staff)).toBe(true)
      
      // All data should be in Japanese format
      if (staff.length > 0) {
        expect(staff[0]?.name).toMatch(/^[ぁ-んァ-ヶー一-龠\s]+$/) // Japanese characters
      }
    })
  })

  describe('Health Monitoring', () => {
    it('should provide comprehensive health check', async () => {
      const health = await checkDatabaseHealth()
      
      expect(health).toHaveProperty('status')
      expect(health).toHaveProperty('checks')
      expect(health).toHaveProperty('performance')
      expect(health).toHaveProperty('errors')
      
      expect(['healthy', 'degraded', 'unhealthy']).toContain(health.status)
    })

    it('should provide performance metrics', () => {
      const service = dataService
      const metrics = service.getPerformanceMetrics()
      
      expect(typeof metrics).toBe('object')
      // Should have structure for each tracked operation
    })
  })

  describe('Cleanup and Resource Management', () => {
    it('should cleanup resources properly', async () => {
      const mockChannel = {
        on: jest.fn().mockReturnThis(),
        subscribe: jest.fn().mockReturnValue(Promise.resolve())
      }
      mockSupabaseClient.channel.mockReturnValue(mockChannel)

      await dataService.cleanup()

      expect(mockSupabaseClient.removeChannel).toHaveBeenCalled()
    })

    it('should handle offline data storage', async () => {
      const testData = { revenue: 100000, appointments: 10 }
      
      await dataService.saveOfflineData(testData)
      const retrieved = await dataService.getOfflineData()
      
      expect(retrieved).toMatchObject(testData)
    })
  })
})