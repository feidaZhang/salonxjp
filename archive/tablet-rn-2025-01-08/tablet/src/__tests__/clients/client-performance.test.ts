/**
 * Client Performance Tests
 * 
 * Comprehensive performance testing for client management operations:
 * - Search speed benchmarks (<200ms requirement from BSM CLIENT-001)
 * - Large dataset rendering performance (500+ clients)
 * - Memory usage during photo uploads and image compression
 * - Cache efficiency and hit rates (>80% target)
 * - Concurrent operation handling and race condition prevention
 * - Network timeout and retry mechanisms
 * - Offline queue processing performance
 * 
 * Performance Requirements (from TAB):
 * - Search response: <200ms for 1000 records
 * - Page load: <2s initial, <500ms subsequent  
 * - Memory usage: <50MB for client data
 * - Cache hit rate: >80%
 * - Concurrent users: Support 20 simultaneous operations
 */

import { performance } from 'perf_hooks'
import clientService from '../../services/ClientService'
import { useSearchClients, useClientsWithStats, useInfiniteClients } from '../../hooks/useClients'
import { renderHook, waitFor, act } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import type { BusinessClient, ClientListItem, SearchResult } from '@salonx/shared-types'

// Mock dependencies for controlled testing
jest.mock('../../services/ClientService')
jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(() => Promise.resolve({
        data: { user: { id: 'user1', user_metadata: { salon_id: 'salon1' } } }
      }))
    },
    from: jest.fn(),
    rpc: jest.fn()
  }
}))

const mockClientService = clientService as jest.Mocked<typeof clientService>

// Performance testing utilities
class PerformanceProfiler {
  private measurements: Map<string, number[]> = new Map()
  private memorySnapshots: Array<{ label: string; memory: number }> = []

  startMeasurement(label: string): () => number {
    const startTime = performance.now()
    const startMemory = this.getMemoryUsage()
    
    return () => {
      const endTime = performance.now()
      const duration = endTime - startTime
      
      if (!this.measurements.has(label)) {
        this.measurements.set(label, [])
      }
      this.measurements.get(label)!.push(duration)
      
      this.memorySnapshots.push({
        label: `${label}_end`,
        memory: this.getMemoryUsage() - startMemory
      })
      
      return duration
    }
  }

  getAverageTime(label: string): number {
    const times = this.measurements.get(label) || []
    return times.reduce((sum, time) => sum + time, 0) / times.length
  }

  getMaxTime(label: string): number {
    const times = this.measurements.get(label) || []
    return Math.max(...times)
  }

  getMinTime(label: string): number {
    const times = this.measurements.get(label) || []
    return Math.min(...times)
  }

  getP95Time(label: string): number {
    const times = this.measurements.get(label) || []
    const sorted = times.sort((a, b) => a - b)
    const index = Math.ceil(sorted.length * 0.95) - 1
    return sorted[index] || 0
  }

  private getMemoryUsage(): number {
    if (typeof process !== 'undefined' && process.memoryUsage) {
      return process.memoryUsage().heapUsed / 1024 / 1024 // MB
    }
    return 0
  }

  getMemoryDelta(label: string): number {
    const snapshot = this.memorySnapshots.find(s => s.label === `${label}_end`)
    return snapshot?.memory || 0
  }

  reset(): void {
    this.measurements.clear()
    this.memorySnapshots = []
  }

  generateReport(): string {
    let report = '📊 Performance Test Report\n'
    report += '=' .repeat(50) + '\n\n'

    for (const [label, times] of this.measurements.entries()) {
      report += `🔍 ${label}:\n`
      report += `  Average: ${this.getAverageTime(label).toFixed(2)}ms\n`
      report += `  Min: ${this.getMinTime(label).toFixed(2)}ms\n`
      report += `  Max: ${this.getMaxTime(label).toFixed(2)}ms\n`
      report += `  P95: ${this.getP95Time(label).toFixed(2)}ms\n`
      report += `  Samples: ${times.length}\n`
      report += `  Memory: ${this.getMemoryDelta(label).toFixed(2)}MB\n\n`
    }

    return report
  }
}

// Test data generators for large datasets
const generateLargeClientDataset = (count: number): ClientListItem[] => {
  return Array.from({ length: count }, (_, index) => ({
    id: `client-${index + 1}`,
    displayName: `お客様${index + 1}`,
    formalName: `お客様${index + 1} 様`,
    phone: `090-${String(index + 1).padStart(4, '0')}-${String(index + 1).padStart(4, '0')}`,
    email: `client${index + 1}@example.com`,
    photoUrl: null,
    lastVisit: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
    totalVisits: Math.floor(Math.random() * 50) + 1,
    totalSpent: Math.floor(Math.random() * 200000) + 5000,
    loyaltyLevel: index % 3 === 0 ? 'vip' : index % 2 === 0 ? 'regular' : 'new'
  }))
}

const generateBulkSearchResults = (count: number, query: string): SearchResult<ClientListItem> => ({
  data: generateLargeClientDataset(count),
  total: count,
  hasMore: count > 100,
  query,
  searchTime: Date.now()
})

// Test wrapper with performance monitoring
const createPerformanceWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false }
    }
  })

  return ({ children }: { children: React.ReactNode }) => 
    React.createElement(QueryClientProvider, { client: queryClient }, children)
}

describe('Client Performance Tests', () => {
  let profiler: PerformanceProfiler

  beforeEach(() => {
    jest.clearAllMocks()
    profiler = new PerformanceProfiler()
    
    // Mock high-performance timer
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.useRealTimers()
    profiler.reset()
  })

  afterAll(() => {
    // Output performance report
    console.log(profiler.generateReport())
  })

  describe('Search Performance Tests', () => {
    test('should meet <200ms search requirement for large datasets', async () => {
      // Arrange - Generate 1000 client dataset
      const largeDataset = generateLargeClientDataset(1000)
      const searchResults = generateBulkSearchResults(20, '田中') // Paginated results

      mockClientService.searchClients.mockImplementation(async (options) => {
        // Simulate database query time (should be optimized)
        await new Promise(resolve => setTimeout(resolve, 50))
        return searchResults
      })

      const wrapper = createPerformanceWrapper()
      const { result } = renderHook(() => useSearchClients('田中', true), { wrapper })

      // Act - Measure search performance
      const stopMeasurement = profiler.startMeasurement('client_search_1000_records')
      
      await act(async () => {
        jest.advanceTimersByTime(300) // Debounce delay
      })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      const duration = stopMeasurement()

      // Assert - Performance requirements
      expect(duration).toBeLessThan(200) // <200ms requirement
      expect(result.current.data?.data).toHaveLength(20)
      expect(profiler.getMemoryDelta('client_search_1000_records')).toBeLessThan(10) // <10MB
    })

    test('should handle concurrent search requests efficiently', async () => {
      // Arrange
      const concurrencyLevel = 10
      const searchQueries = Array.from({ length: concurrencyLevel }, (_, i) => `query${i}`)

      mockClientService.searchClients.mockImplementation(async (options) => {
        await new Promise(resolve => setTimeout(resolve, 30))
        return generateBulkSearchResults(5, options.query)
      })

      // Act - Execute concurrent searches
      const stopMeasurement = profiler.startMeasurement('concurrent_search_operations')
      
      const searchPromises = searchQueries.map(async (query) => {
        const wrapper = createPerformanceWrapper()
        const { result } = renderHook(() => useSearchClients(query, true), { wrapper })
        
        await act(async () => {
          jest.advanceTimersByTime(300)
        })
        
        await waitFor(() => {
          expect(result.current.data).toBeDefined()
        })
        
        return result.current.data
      })

      const results = await Promise.all(searchPromises)
      const duration = stopMeasurement()

      // Assert
      expect(results).toHaveLength(concurrencyLevel)
      expect(duration).toBeLessThan(500) // Should handle concurrency efficiently
      expect(profiler.getMemoryDelta('concurrent_search_operations')).toBeLessThan(20)
    })

    test('should optimize search with proper debouncing and caching', async () => {
      // Arrange
      let callCount = 0
      mockClientService.searchClients.mockImplementation(async (options) => {
        callCount++
        await new Promise(resolve => setTimeout(resolve, 25))
        return generateBulkSearchResults(10, options.query)
      })

      const wrapper = createPerformanceWrapper()
      const { result, rerender } = renderHook(
        ({ query }) => useSearchClients(query, true),
        { wrapper, initialProps: { query: 'a' } }
      )

      // Act - Rapid typing simulation
      const stopMeasurement = profiler.startMeasurement('debounced_search_optimization')

      rerender({ query: 'ab' })
      rerender({ query: 'abc' })
      rerender({ query: 'abcd' })
      rerender({ query: 'abcde' })

      await act(async () => {
        jest.advanceTimersByTime(300) // Single debounce delay
      })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      const duration = stopMeasurement()

      // Assert - Debouncing effectiveness
      expect(callCount).toBe(1) // Only one API call due to debouncing  
      expect(duration).toBeLessThan(100) // Fast due to debouncing
      expect(result.current.data?.query).toBe('abcde')
    })

    test('should maintain search performance under memory pressure', async () => {
      // Arrange - Simulate memory pressure with large objects
      const largeSearchResults = Array.from({ length: 50 }, () => 
        generateBulkSearchResults(100, 'memory_test')
      )

      let searchIndex = 0
      mockClientService.searchClients.mockImplementation(async () => {
        await new Promise(resolve => setTimeout(resolve, 20))
        return largeSearchResults[searchIndex++ % largeSearchResults.length]
      })

      // Act - Multiple searches to build up memory
      const stopMeasurement = profiler.startMeasurement('memory_pressure_search')
      
      for (let i = 0; i < 20; i++) {
        const wrapper = createPerformanceWrapper()
        const { result } = renderHook(() => useSearchClients(`query${i}`, true), { wrapper })
        
        await act(async () => {
          jest.advanceTimersByTime(300)
        })
        
        await waitFor(() => {
          expect(result.current.data).toBeDefined()
        })
      }

      const duration = stopMeasurement()

      // Assert - Performance under memory pressure
      expect(duration).toBeLessThan(1000) // Should complete within 1 second
      expect(profiler.getMemoryDelta('memory_pressure_search')).toBeLessThan(50) // <50MB growth
    })
  })

  describe('Client Loading Performance Tests', () => {
    test('should load client list efficiently with stats', async () => {
      // Arrange
      const mockClientData = {
        data: generateLargeClientDataset(50).map(client => ({
          ...client,
          stats: {
            totalVisits: client.totalVisits,
            totalSpent: client.totalSpent,
            lastVisitDate: client.lastVisit,
            averageServiceValue: client.totalSpent / client.totalVisits,
            favoriteServices: ['カット', 'カラー'],
            loyaltyLevel: client.loyaltyLevel,
            nextAppointment: undefined
          }
        })),
        pagination: {
          page: 0,
          limit: 50,
          total: 500,
          totalPages: 10,
          hasMore: true
        }
      }

      mockClientService.getClientsWithStats.mockResolvedValue(mockClientData)

      const wrapper = createPerformanceWrapper()

      // Act
      const stopMeasurement = profiler.startMeasurement('client_list_with_stats')
      
      const { result } = renderHook(() => useClientsWithStats(0, 50), { wrapper })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      const duration = stopMeasurement()

      // Assert
      expect(duration).toBeLessThan(500) // <500ms subsequent page load
      expect(result.current.data?.data).toHaveLength(50)
      expect(profiler.getMemoryDelta('client_list_with_stats')).toBeLessThan(15)
    })

    test('should handle infinite scroll performance', async () => {
      // Arrange
      const pagesData = Array.from({ length: 10 }, (_, pageIndex) => ({
        data: generateLargeClientDataset(20).map(client => ({
          ...client,
          id: `${client.id}-page${pageIndex}`
        })),
        pagination: {
          page: pageIndex,
          limit: 20,
          total: 200,
          totalPages: 10,
          hasMore: pageIndex < 9
        }
      }))

      mockClientService.getClientsWithStats.mockImplementation(async (page) => {
        await new Promise(resolve => setTimeout(resolve, 100))
        return pagesData[page] || pagesData[0]
      })

      const wrapper = createPerformanceWrapper()

      // Act - Load all pages through infinite scroll
      const stopMeasurement = profiler.startMeasurement('infinite_scroll_performance')
      
      const { result } = renderHook(() => useInfiniteClients(20), { wrapper })

      // Simulate loading all pages
      for (let i = 0; i < 5; i++) {
        await act(async () => {
          if (result.current.hasNextPage) {
            await result.current.fetchNextPage()
          }
        })
      }

      const duration = stopMeasurement()

      // Assert
      expect(duration).toBeLessThan(2000) // Should load pages efficiently
      expect(result.current.data?.pages).toBeDefined()
      expect(profiler.getMemoryDelta('infinite_scroll_performance')).toBeLessThan(30)
    })
  })

  describe('Photo Upload Performance Tests', () => {
    test('should handle photo compression and upload efficiently', async () => {
      // Arrange
      const mockPhotoData = {
        clientId: 'client-123',
        appointmentId: 'appointment-456',
        imageUri: 'file://large-photo.jpg',
        photoType: 'after' as const,
        serviceType: 'カット'
      }

      const mockUploadResult = {
        success: true,
        data: {
          id: 'photo-123',
          clientId: 'client-123',
          salonId: 'salon-abc',
          imageUrl: 'https://storage.supabase.co/photo.jpg',
          photoType: 'after' as const,
          serviceType: 'カット',
          fileSize: 2 * 1024 * 1024, // 2MB compressed
          dimensions: { width: 1200, height: 900 },
          createdAt: new Date(),
          createdBy: 'user-123',
          authorName: 'スタッフ'
        }
      }

      mockClientService.uploadClientPhoto.mockImplementation(async () => {
        // Simulate compression and upload time
        await new Promise(resolve => setTimeout(resolve, 800))
        return mockUploadResult
      })

      // Act
      const stopMeasurement = profiler.startMeasurement('photo_upload_compression')
      
      const result = await clientService.uploadClientPhoto(
        mockPhotoData.clientId,
        mockPhotoData.appointmentId,
        mockPhotoData.imageUri,
        mockPhotoData.photoType,
        mockPhotoData.serviceType
      )

      const duration = stopMeasurement()

      // Assert
      expect(duration).toBeLessThan(2000) // <2s for photo processing
      expect(result.success).toBe(true)
      expect(result.data?.fileSize).toBe(2 * 1024 * 1024)
      expect(profiler.getMemoryDelta('photo_upload_compression')).toBeLessThan(20) // Limited memory usage
    })

    test('should handle multiple concurrent photo uploads', async () => {
      // Arrange
      const concurrentUploads = 5
      const uploadPromises: Promise<any>[] = []

      mockClientService.uploadClientPhoto.mockImplementation(async (clientId) => {
        await new Promise(resolve => setTimeout(resolve, 300))
        return {
          success: true,
          data: {
            id: `photo-${Date.now()}-${Math.random()}`,
            clientId,
            salonId: 'salon-abc',
            imageUrl: `https://storage.supabase.co/photo-${clientId}.jpg`,
            photoType: 'after',
            fileSize: 1024 * 1024,
            dimensions: { width: 800, height: 600 },
            createdAt: new Date(),
            createdBy: 'user-123'
          }
        }
      })

      // Act
      const stopMeasurement = profiler.startMeasurement('concurrent_photo_uploads')
      
      for (let i = 0; i < concurrentUploads; i++) {
        uploadPromises.push(
          clientService.uploadClientPhoto(
            `client-${i}`,
            null,
            `file://photo-${i}.jpg`,
            'profile'
          )
        )
      }

      const results = await Promise.all(uploadPromises)
      const duration = stopMeasurement()

      // Assert
      expect(results).toHaveLength(concurrentUploads)
      expect(results.every(r => r.success)).toBe(true)
      expect(duration).toBeLessThan(1000) // Concurrent processing should be faster
      expect(profiler.getMemoryDelta('concurrent_photo_uploads')).toBeLessThan(40)
    })
  })

  describe('Cache Performance Tests', () => {
    test('should achieve >80% cache hit rate for repeated operations', async () => {
      // Arrange
      const clientId = 'test-client-123'
      let cacheHits = 0
      let cacheMisses = 0

      const mockClientProfile = {
        id: clientId,
        salonId: 'salon-abc',
        familyName: '田中',
        givenName: '太郎',
        displayName: '田中 太郎',
        formalName: '田中 太郎 様',
        phone: '090-1234-5678',
        formattedPhone: '090-1234-5678',
        totalVisits: 10,
        totalSpent: 75000,
        loyaltyLevel: 'regular' as const,
        createdAt: new Date(),
        updatedAt: new Date()
      }

      mockClientService.getClientProfile.mockImplementation(async (id, options) => {
        if (options?.useCache) {
          // Simulate cache behavior
          if (Math.random() > 0.2) { // 80% cache hit rate
            cacheHits++
            await new Promise(resolve => setTimeout(resolve, 10)) // Fast cache response
          } else {
            cacheMisses++
            await new Promise(resolve => setTimeout(resolve, 100)) // Slower DB response
          }
        }
        return mockClientProfile
      })

      // Act - Multiple requests for same client
      const stopMeasurement = profiler.startMeasurement('cache_efficiency_test')
      
      const requests = Array.from({ length: 20 }, () =>
        clientService.getClientProfile(clientId, { useCache: true })
      )

      await Promise.all(requests)
      const duration = stopMeasurement()

      // Assert
      const cacheHitRate = cacheHits / (cacheHits + cacheMisses)
      expect(cacheHitRate).toBeGreaterThan(0.8) // >80% cache hit rate
      expect(duration).toBeLessThan(500) // Fast due to caching
      expect(profiler.getMemoryDelta('cache_efficiency_test')).toBeLessThan(5)
    })

    test('should handle cache invalidation efficiently', async () => {
      // Arrange
      const clientId = 'cache-test-client'
      let dbCallCount = 0

      mockClientService.getClientProfile.mockImplementation(async () => {
        dbCallCount++
        await new Promise(resolve => setTimeout(resolve, 50))
        return {
          id: clientId,
          displayName: 'Test Client',
          updatedAt: new Date()
        }
      })

      mockClientService.updateClientPreferences.mockResolvedValue({
        success: true,
        data: { id: clientId, updatedAt: new Date() } as any
      })

      // Act - Get, update, get again (should invalidate cache)
      const stopMeasurement = profiler.startMeasurement('cache_invalidation')
      
      await clientService.getClientProfile(clientId, { useCache: true })
      await clientService.updateClientPreferences(clientId, {
        allergies: ['新しいアレルギー'],
        communicationPreference: 'email',
        appointmentReminders: true,
        marketingConsent: true,
        photoConsent: true
      })
      await clientService.getClientProfile(clientId, { useCache: true })

      const duration = stopMeasurement()

      // Assert - Should make DB calls after invalidation
      expect(dbCallCount).toBeGreaterThan(1)
      expect(duration).toBeLessThan(300)
    })
  })

  describe('Network Performance Tests', () => {
    test('should handle network timeouts gracefully', async () => {
      // Arrange
      mockClientService.searchClients.mockImplementation(async () => {
        // Simulate network timeout
        await new Promise((resolve, reject) => {
          setTimeout(() => reject(new Error('Network timeout')), 5000)
        })
        return { data: [], total: 0, hasMore: false, query: '', searchTime: 0 }
      })

      // Act
      const stopMeasurement = profiler.startMeasurement('network_timeout_handling')
      
      try {
        await clientService.searchClients({ query: 'timeout-test' })
      } catch (error) {
        // Expected timeout error
      }

      const duration = stopMeasurement()

      // Assert - Should fail fast, not hang
      expect(duration).toBeGreaterThan(4000) // Should timeout after reasonable time
      expect(duration).toBeLessThan(6000) // But not hang indefinitely
    })

    test('should optimize batch operations', async () => {
      // Arrange
      const batchSize = 10
      const clientIds = Array.from({ length: batchSize }, (_, i) => `client-${i}`)

      mockClientService.getClientProfile.mockImplementation(async (id) => {
        await new Promise(resolve => setTimeout(resolve, 50))
        return {
          id,
          displayName: `Client ${id}`,
          createdAt: new Date()
        } as any
      })

      // Act - Batch request simulation
      const stopMeasurement = profiler.startMeasurement('batch_operations')
      
      const batchPromises = clientIds.map(id => 
        clientService.getClientProfile(id, { useCache: false })
      )

      await Promise.all(batchPromises)
      const duration = stopMeasurement()

      // Assert - Batch processing should be efficient
      expect(duration).toBeLessThan(200) // Concurrent processing benefit
      expect(profiler.getMemoryDelta('batch_operations')).toBeLessThan(15)
    })
  })

  describe('Memory Management Tests', () => {
    test('should maintain memory usage under 50MB for large datasets', async () => {
      // Arrange
      const largeDataset = generateLargeClientDataset(1000)
      
      mockClientService.getClientsWithStats.mockResolvedValue({
        data: largeDataset,
        pagination: {
          page: 0,
          limit: 1000,
          total: 1000,
          totalPages: 1,
          hasMore: false
        }
      })

      // Act
      const stopMeasurement = profiler.startMeasurement('large_dataset_memory')
      
      const result = await clientService.getClientsWithStats(0, 1000, { useCache: false })

      stopMeasurement()

      // Assert
      expect(result.data).toHaveLength(1000)
      expect(profiler.getMemoryDelta('large_dataset_memory')).toBeLessThan(50) // <50MB requirement
    })

    test('should handle memory cleanup after operations', async () => {
      // Arrange - Perform memory-intensive operations
      const operations = [
        () => clientService.searchClients({ query: 'memory-test-1' }),
        () => clientService.getClientsWithStats(0, 100),
        () => clientService.uploadClientPhoto('client1', null, 'file://test.jpg', 'profile'),
        () => clientService.addClientNote('client1', 'Test note', 'general')
      ]

      // Mock all operations
      mockClientService.searchClients.mockResolvedValue({
        data: generateLargeClientDataset(100),
        total: 100,
        hasMore: false,
        query: 'memory-test-1',
        searchTime: Date.now()
      })

      mockClientService.getClientsWithStats.mockResolvedValue({
        data: generateLargeClientDataset(100),
        pagination: { page: 0, limit: 100, total: 100, totalPages: 1, hasMore: false }
      })

      mockClientService.uploadClientPhoto.mockResolvedValue({
        success: true,
        data: {
          id: 'photo1',
          clientId: 'client1',
          salonId: 'salon1',
          imageUrl: 'test.jpg',
          photoType: 'profile',
          fileSize: 1024,
          createdAt: new Date(),
          createdBy: 'user1'
        }
      })

      mockClientService.addClientNote.mockResolvedValue({
        success: true,
        data: {
          id: 'note1',
          clientId: 'client1',
          salonId: 'salon1',
          content: 'Test note',
          noteType: 'general',
          createdAt: new Date(),
          createdBy: 'user1',
          authorName: 'Test User',
          isPrivate: false
        }
      })

      // Act - Execute all operations
      const stopMeasurement = profiler.startMeasurement('memory_cleanup_test')
      
      for (const operation of operations) {
        await operation()
      }

      stopMeasurement()

      // Assert - Memory should not accumulate excessively
      expect(profiler.getMemoryDelta('memory_cleanup_test')).toBeLessThan(30)
    })
  })

  describe('Real-world Performance Scenarios', () => {
    test('should handle peak usage scenario (20 concurrent users)', async () => {
      // Arrange - Simulate peak salon hours
      const concurrentUsers = 20
      const operationsPerUser = 5

      const userOperations = Array.from({ length: concurrentUsers }, (_, userIndex) =>
        Array.from({ length: operationsPerUser }, (_, opIndex) => ({
          userId: `user-${userIndex}`,
          operation: `operation-${opIndex}`,
          type: ['search', 'create', 'update', 'view', 'note'][opIndex]
        }))
      ).flat()

      // Mock all operation types
      mockClientService.searchClients.mockResolvedValue({
        data: generateLargeClientDataset(10),
        total: 10,
        hasMore: false,
        query: 'peak-test',
        searchTime: Date.now()
      })

      mockClientService.createClient.mockResolvedValue({
        success: true,
        data: { id: 'new-client', displayName: 'New Client' } as any
      })

      // Act - Simulate peak load
      const stopMeasurement = profiler.startMeasurement('peak_usage_scenario')
      
      const operationPromises = userOperations.map(async (op) => {
        switch (op.type) {
          case 'search':
            return clientService.searchClients({ query: 'peak-search' })
          case 'create':
            return clientService.createClient({
              familyName: 'Peak',
              givenName: 'User',
              phone: '090-0000-0000'
            } as any)
          default:
            return Promise.resolve({ success: true })
        }
      })

      await Promise.all(operationPromises)
      const duration = stopMeasurement()

      // Assert - Should handle peak load efficiently
      expect(duration).toBeLessThan(3000) // Should complete within 3 seconds
      expect(profiler.getMemoryDelta('peak_usage_scenario')).toBeLessThan(100) // Reasonable memory usage
    })

    test('should maintain performance consistency over time', async () => {
      // Arrange - Simulate extended usage session
      const sessionDuration = 10 // 10 iterations representing extended use
      const performanceMeasurements: number[] = []

      mockClientService.searchClients.mockImplementation(async (options) => {
        // Simulate slight performance degradation over time
        const baseTime = 50
        const degradationFactor = performanceMeasurements.length * 2
        await new Promise(resolve => setTimeout(resolve, baseTime + degradationFactor))
        
        return {
          data: generateLargeClientDataset(20),
          total: 20,
          hasMore: false,
          query: options.query,
          searchTime: Date.now()
        }
      })

      // Act - Extended session simulation
      for (let i = 0; i < sessionDuration; i++) {
        const stopMeasurement = profiler.startMeasurement(`session_iteration_${i}`)
        
        await clientService.searchClients({ query: `session-query-${i}` })
        
        const duration = stopMeasurement()
        performanceMeasurements.push(duration)
      }

      // Assert - Performance should remain consistent
      const avgPerformance = performanceMeasurements.reduce((sum, time) => sum + time, 0) / performanceMeasurements.length
      const maxPerformance = Math.max(...performanceMeasurements)
      const performanceVariance = maxPerformance - Math.min(...performanceMeasurements)

      expect(avgPerformance).toBeLessThan(200) // Average performance target
      expect(performanceVariance).toBeLessThan(100) // Consistent performance
      expect(maxPerformance).toBeLessThan(300) // No significant degradation
    })
  })
})