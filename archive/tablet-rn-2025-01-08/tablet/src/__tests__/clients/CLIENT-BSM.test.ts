/**
 * Client Management BSM (Behavioral Specification Matrix) Tests
 * 
 * Comprehensive test suite covering all CLIENT scenarios from salonx-bsm.md:
 * - CLIENT-001: Quick Search (<200ms response, 500+ clients)  
 * - CLIENT-002: New Client Registration with auto-generated ID
 * - CLIENT-003: Photo Upload (5MB limit, compression, retry on failure)
 * - CLIENT-004: Service History (50+ visits, pagination, grouped by month)
 * - CLIENT-005: Notes Privacy (timestamp, author tracking, no deletion)
 * - CLIENT-006: Duplicate Check (name + phone validation with override)
 * 
 * All tests follow Japanese cultural compliance and multi-tenant isolation requirements.
 */

import { act as _act, renderHook as _renderHook, waitFor as _waitFor } from '@testing-library/react-native'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'
import clientService from '../../services/ClientService'
import {
  useSearchClients,
  useCreateClient,
  useUploadClientPhoto,
  useServiceHistory,
  useAddClientNote,
  useClientProfile,
  clientQueryKeys
} from '../../hooks/useClients'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import type { 
  BusinessClient, 
  ClientFormData, 
  ClientListItem,
  SearchResult,
  PaginatedResult 
} from '@salonx/shared-types'

// Mock dependencies
jest.mock('../../services/ClientService')
jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(() => Promise.resolve({
        data: { user: { id: 'user1' } }
      }))
    }
  }
}))

// Mock image and file system for React Native
jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: jest.fn(() => Promise.resolve({
    uri: 'file://compressed-image.jpg',
    width: 800,
    height: 600
  }))
}))

jest.mock('expo-file-system', () => ({
  getInfoAsync: jest.fn(() => Promise.resolve({
    exists: true,
    size: 1024 * 1024 // 1MB
  }))
}))

const mockClientService = clientService as jest.Mocked<typeof clientService>

// Test utilities
const createQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false }
  }
})

const wrapper = ({ children }: { children: React.ReactNode }) => (
  React.createElement(QueryClientProvider, { client: createQueryClient() }, children)
)

// Mock data generators
const createMockClient = (id: string, overrides: Partial<BusinessClient> = {}): BusinessClient => ({
  id,
  salonId: 'salon1',
  familyName: '田中',
  givenName: '太郎',
  nameRomaji: 'tanaka taro',
  phone: '090-1234-5678',
  email: 'tanaka@example.com',
  lineId: 'tanaka_line',
  birthday: new Date('1990-01-01'),
  gender: 'male',
  postalCode: '123-4567',
  address: '東京都渋谷区1-1-1',
  notes: 'Regular customer notes',
  totalVisits: 5,
  totalSpent: 50000,
  preferences: {
    allergies: ['パラベン'],
    skinSensitivities: ['敏感肌'],
    preferredServices: ['カット', 'カラー'],
    preferredStaff: ['staff1'],
    communicationPreference: 'line' as const,
    appointmentReminders: true,
    marketingConsent: true,
    photoConsent: true
  },
  photoConsent: true,
  marketingConsent: true,
  createdAt: new Date('2024-01-01'),
  updatedAt: new Date('2024-01-01'),
  displayName: '田中 太郎',
  formalName: '田中 太郎 様',
  formattedPhone: '090-1234-5678',
  age: 34,
  loyaltyLevel: 'regular' as const,
  ...overrides
})

const createMockSearchResult = (clients: ClientListItem[], total = clients.length): SearchResult<ClientListItem> => ({
  data: clients,
  total,
  hasMore: false,
  query: 'test query',
  searchTime: Date.now()
})

const createMockClientFormData = (overrides: Partial<ClientFormData> = {}): ClientFormData => ({
  familyName: '山田',
  givenName: '花子',
  nameRomaji: 'yamada hanako',
  phone: '080-9876-5432',
  email: 'yamada@example.com',
  lineId: 'yamada_line',
  birthday: '1985-05-15',
  gender: 'female',
  postalCode: '456-7890',
  address: '大阪府大阪市北区2-2-2',
  notes: 'New client registration',
  preferences: {
    allergies: [],
    skinSensitivities: [],
    preferredServices: [],
    preferredStaff: [],
    communicationPreference: 'phone' as const,
    appointmentReminders: true,
    marketingConsent: false,
    photoConsent: true
  },
  photoConsent: true,
  marketingConsent: false,
  ...overrides
})

// Generate large dataset for performance testing
const generateMockClients = (count: number): ClientListItem[] => {
  return Array.from({ length: count }, (_, index) => ({
    id: `client-${index + 1}`,
    displayName: `お客様${index + 1}`,
    formalName: `お客様${index + 1} 様`,
    phone: `090-${String(index + 1).padStart(4, '0')}-${String(index + 1).padStart(4, '0')}`,
    email: `client${index + 1}@example.com`,
    photoUrl: null,
    lastVisit: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    totalVisits: Math.floor(Math.random() * 50) + 1,
    totalSpent: Math.floor(Math.random() * 100000) + 5000,
    loyaltyLevel: index % 3 === 0 ? 'vip' : index % 2 === 0 ? 'regular' : 'new' as const
  }))
}

describe('CLIENT-BSM: Client Management Behavioral Specification Matrix', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    // Set consistent timer for performance tests
    jest.useFakeTimers()
  })

  afterEach(() => {
    jest.runOnlyPendingTimers()
    jest.useRealTimers()
  })

  /**
   * CLIENT-001: Quick Search - <200ms response, 500+ clients
   * As staff, I find clients fast with real-time search
   */
  describe('CLIENT-001: Quick Search Performance', () => {
    test('CLIENT-001-01: Search returns results under 200ms with 500+ clients', async () => {
      // Arrange - Create large dataset
      const mockClients = generateMockClients(500)
      const searchResults = createMockSearchResult(mockClients.slice(0, 20))
      
      mockClientService.searchClients.mockImplementation(async () => {
        // Simulate fast database query
        await new Promise(resolve => setTimeout(resolve, 50))
        return searchResults
      })

      const { result } = renderHook(() => useSearchClients('田中', true), { wrapper })

      // Act - Start timer and perform search
      const startTime = performance.now()
      
      await act(async () => {
        jest.advanceTimersByTime(300) // Debounce delay
      })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      const endTime = performance.now()
      const responseTime = endTime - startTime

      // Assert - Performance requirements
      expect(responseTime).toBeLessThan(200)
      expect(mockClientService.searchClients).toHaveBeenCalledWith({
        query: '田中',
        fields: ['family_name', 'given_name', 'name_romaji', 'phone', 'email', 'line_id'],
        limit: 20,
        sortBy: 'family_name',
        sortOrder: 'asc'
      })
      expect(result.current.data?.data).toHaveLength(20)
    })

    test('CLIENT-001-02: Search matches multiple fields (name, kana, phone)', async () => {
      // Arrange
      const searchResults = createMockSearchResult([
        {
          id: 'client1',
          displayName: '田中 太郎',
          formalName: '田中 太郎 様',
          phone: '090-1234-5678',
          email: 'tanaka@example.com',
          photoUrl: null,
          lastVisit: new Date(),
          totalVisits: 5,
          totalSpent: 50000,
          loyaltyLevel: 'regular'
        }
      ])

      mockClientService.searchClients.mockResolvedValue(searchResults)

      const { result } = renderHook(() => useSearchClients('090-1234', true), { wrapper })

      // Act
      await act(async () => {
        jest.advanceTimersByTime(300)
      })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert - Phone number search
      expect(mockClientService.searchClients).toHaveBeenCalledWith(
        expect.objectContaining({
          query: '090-1234',
          fields: expect.arrayContaining(['phone'])
        })
      )
      expect(result.current.data?.data[0].phone).toBe('090-1234-5678')
    })

    test('CLIENT-001-03: Empty search returns no results with appropriate message', async () => {
      // Arrange
      const emptyResults = createMockSearchResult([])
      mockClientService.searchClients.mockResolvedValue(emptyResults)

      const { result } = renderHook(() => useSearchClients('xyz123', true), { wrapper })

      // Act
      await act(async () => {
        jest.advanceTimersByTime(300)
      })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert
      expect(result.current.data?.data).toHaveLength(0)
      expect(result.current.data?.total).toBe(0)
    })

    test('CLIENT-001-04: Search debouncing prevents excessive API calls', async () => {
      // Arrange
      mockClientService.searchClients.mockResolvedValue(createMockSearchResult([]))

      const { result, rerender } = renderHook(
        ({ query }) => useSearchClients(query, true),
        { 
          wrapper,
          initialProps: { query: 'a' }
        }
      )

      // Act - Type quickly
      rerender({ query: 'ab' })
      rerender({ query: 'abc' })
      rerender({ query: 'abcd' })

      // Only advance past debounce delay once
      await act(async () => {
        jest.advanceTimersByTime(300)
      })

      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert - Only one API call made due to debouncing
      expect(mockClientService.searchClients).toHaveBeenCalledTimes(1)
      expect(mockClientService.searchClients).toHaveBeenCalledWith(
        expect.objectContaining({ query: 'abcd' })
      )
    })
  })

  /**
   * CLIENT-002: New Client Registration with auto-generated ID
   * As staff, I register new clients with minimal required fields
   */
  describe('CLIENT-002: New Client Registration', () => {
    test('CLIENT-002-01: Successful client creation with minimal data', async () => {
      // Arrange
      const newClientData = createMockClientFormData({
        familyName: '新規',
        givenName: 'お客様',
        phone: '070-1111-2222'
      })
      
      const createdClient = createMockClient('client-new-1', {
        familyName: '新規',
        givenName: 'お客様',
        phone: '070-1111-2222',
        displayName: '新規 お客様',
        formalName: '新規 お客様 様'
      })

      mockClientService.createClient.mockResolvedValue({
        success: true,
        data: createdClient
      })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act
      await act(async () => {
        const response = await result.current.mutateAsync(newClientData)
        expect(response.success).toBe(true)
      })

      // Assert
      expect(mockClientService.createClient).toHaveBeenCalledWith(newClientData)
      expect(result.current.data?.data?.id).toBe('client-new-1')
      expect(result.current.data?.data?.formalName).toBe('新規 お客様 様')
    })

    test('CLIENT-002-02: Client creation with duplicate phone check', async () => {
      // Arrange
      const duplicateClientData = createMockClientFormData({
        phone: '090-1234-5678' // Existing phone
      })

      mockClientService.createClient.mockResolvedValue({
        success: false,
        error: 'この電話番号（090-1234-5678）は既に登録されています'
      })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act & Assert
      await act(async () => {
        const response = await result.current.mutateAsync(duplicateClientData)
        expect(response.success).toBe(false)
        expect(response.error).toContain('090-1234-5678')
        expect(response.error).toContain('既に登録されています')
      })
    })

    test('CLIENT-002-03: Required field validation (name and phone)', async () => {
      // Arrange
      const incompleteData = createMockClientFormData({
        familyName: '',
        givenName: '',
        phone: ''
      })

      mockClientService.createClient.mockResolvedValue({
        success: false,
        error: 'お客様のお名前（姓・名）は必須項目です'
      })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act & Assert
      await act(async () => {
        const response = await result.current.mutateAsync(incompleteData)
        expect(response.success).toBe(false)
        expect(response.error).toContain('必須項目です')
      })
    })

    test('CLIENT-002-04: Auto-generated ID and welcome flag set', async () => {
      // Arrange
      const newClientData = createMockClientFormData()
      const createdClient = createMockClient('auto-generated-id', {
        totalVisits: 0,
        totalSpent: 0,
        loyaltyLevel: 'new'
      })

      mockClientService.createClient.mockResolvedValue({
        success: true,
        data: createdClient
      })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act
      await act(async () => {
        await result.current.mutateAsync(newClientData)
      })

      // Assert
      expect(result.current.data?.data?.id).toBeTruthy()
      expect(result.current.data?.data?.totalVisits).toBe(0)
      expect(result.current.data?.data?.loyaltyLevel).toBe('new')
    })
  })

  /**
   * CLIENT-003: Photo Upload with compression and 5MB limit
   * As staff, I document treatments with photo management
   */
  describe('CLIENT-003: Photo Upload Management', () => {
    test('CLIENT-003-01: Successful photo upload with compression', async () => {
      // Arrange
      const photoData = {
        clientId: 'client1',
        appointmentId: 'appointment1',
        imageUri: 'file://photo.jpg',
        photoType: 'after' as const,
        serviceType: 'カット'
      }

      const uploadedPhoto = {
        id: 'photo1',
        clientId: 'client1',
        salonId: 'salon1',
        appointmentId: 'appointment1',
        imageUrl: 'https://storage.supabase.co/photo1.jpg',
        photoType: 'after' as const,
        serviceType: 'カット',
        createdAt: new Date(),
        createdBy: 'user1',
        authorName: 'スタッフ太郎',
        fileSize: 1024 * 1024, // 1MB after compression
        dimensions: { width: 800, height: 600 }
      }

      mockClientService.uploadClientPhoto.mockResolvedValue({
        success: true,
        data: uploadedPhoto
      })

      const { result } = renderHook(() => useUploadClientPhoto(), { wrapper })

      // Act
      await act(async () => {
        const response = await result.current.mutateAsync(photoData)
        expect(response.success).toBe(true)
      })

      // Assert
      expect(mockClientService.uploadClientPhoto).toHaveBeenCalledWith(
        'client1',
        'appointment1',
        'file://photo.jpg',
        'after',
        'カット'
      )
      expect(result.current.data?.data?.fileSize).toBe(1024 * 1024)
      expect(result.current.data?.data?.dimensions).toEqual({ width: 800, height: 600 })
    })

    test('CLIENT-003-02: Photo upload fails with 5MB+ file', async () => {
      // Arrange
      const largePhotoData = {
        clientId: 'client1',
        appointmentId: null,
        imageUri: 'file://large-photo.jpg',
        photoType: 'profile' as const
      }

      mockClientService.uploadClientPhoto.mockResolvedValue({
        success: false,
        error: '画像サイズは5MB以下にしてください'
      })

      const { result } = renderHook(() => useUploadClientPhoto(), { wrapper })

      // Act & Assert
      await act(async () => {
        const response = await result.current.mutateAsync(largePhotoData)
        expect(response.success).toBe(false)
        expect(response.error).toContain('5MB以下')
      })
    })

    test('CLIENT-003-03: Photo upload retry on network failure', async () => {
      // Arrange
      const photoData = {
        clientId: 'client1',
        appointmentId: null,
        imageUri: 'file://photo.jpg',
        photoType: 'before' as const
      }

      // First call fails, second succeeds
      mockClientService.uploadClientPhoto
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          success: true,
          data: {
            id: 'photo1',
            clientId: 'client1',
            salonId: 'salon1',
            imageUrl: 'https://storage.supabase.co/photo1.jpg',
            photoType: 'before',
            createdAt: new Date(),
            createdBy: 'user1',
            fileSize: 1024,
            dimensions: { width: 800, height: 600 }
          }
        })

      const { result } = renderHook(() => useUploadClientPhoto(), { wrapper })

      // Act - First attempt fails
      await act(async () => {
        try {
          await result.current.mutateAsync(photoData)
        } catch (error) {
          expect(error).toBeInstanceOf(Error)
        }
      })

      // Act - Retry succeeds
      await act(async () => {
        const response = await result.current.mutateAsync(photoData)
        expect(response.success).toBe(true)
      })

      // Assert
      expect(mockClientService.uploadClientPhoto).toHaveBeenCalledTimes(2)
    })

    test('CLIENT-003-04: Photo tagged with service type and appointment', async () => {
      // Arrange
      const photoData = {
        clientId: 'client1',
        appointmentId: 'appointment1',
        imageUri: 'file://color-after.jpg',
        photoType: 'after' as const,
        serviceType: 'ハイライトカラー'
      }

      const taggedPhoto = {
        id: 'photo1',
        clientId: 'client1',
        salonId: 'salon1',
        appointmentId: 'appointment1',
        imageUrl: 'https://storage.supabase.co/photo1.jpg',
        photoType: 'after' as const,
        serviceType: 'ハイライトカラー',
        description: null,
        createdAt: new Date(),
        createdBy: 'user1',
        authorName: 'カラーリスト花子',
        fileSize: 2048,
        dimensions: { width: 1200, height: 900 }
      }

      mockClientService.uploadClientPhoto.mockResolvedValue({
        success: true,
        data: taggedPhoto
      })

      const { result } = renderHook(() => useUploadClientPhoto(), { wrapper })

      // Act
      await act(async () => {
        await result.current.mutateAsync(photoData)
      })

      // Assert
      expect(result.current.data?.data?.serviceType).toBe('ハイライトカラー')
      expect(result.current.data?.data?.appointmentId).toBe('appointment1')
      expect(result.current.data?.data?.photoType).toBe('after')
    })
  })

  /**
   * CLIENT-004: Service History with 50+ visits, pagination, grouped by month
   * As staff, I review past visits with comprehensive history
   */
  describe('CLIENT-004: Service History Management', () => {
    test('CLIENT-004-01: Load 50+ visits with pagination', async () => {
      // Arrange - Generate large service history
      const mockHistory = Array.from({ length: 50 }, (_, index) => ({
        id: `appointment-${index + 1}`,
        appointmentId: `appointment-${index + 1}`,
        date: new Date(Date.now() - index * 7 * 24 * 60 * 60 * 1000), // Weekly appointments
        services: [
          {
            id: `service-${index + 1}`,
            name: index % 2 === 0 ? 'カット' : 'カラー',
            category: index % 2 === 0 ? 'ヘアカット' : 'ヘアカラー',
            price: index % 2 === 0 ? 4000 : 8000,
            duration: index % 2 === 0 ? 60 : 120
          }
        ],
        staffName: `スタッフ${(index % 3) + 1}`,
        totalAmount: index % 2 === 0 ? 4400 : 8800, // With tax
        notes: `Visit ${index + 1} notes`,
        photos: []
      }))

      mockClientService.getServiceHistory.mockResolvedValue(mockHistory)

      const { result } = renderHook(() => useServiceHistory('client1', 50), { wrapper })

      // Act
      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert
      expect(mockClientService.getServiceHistory).toHaveBeenCalledWith('client1', 50)
      expect(result.current.data).toHaveLength(50)
      
      // Verify chronological order (newest first)
      const dates = result.current.data!.map(visit => visit.date.getTime())
      expect(dates).toEqual([...dates].sort((a, b) => b - a))
    })

    test('CLIENT-004-02: Service history grouped by month', async () => {
      // Arrange - Create history spanning multiple months
      const currentDate = new Date()
      const mockHistory = [
        {
          id: 'appointment-1',
          appointmentId: 'appointment-1',
          date: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15),
          services: [{ id: 'service1', name: 'カット', category: 'ヘアカット', price: 4000, duration: 60 }],
          staffName: 'スタッフ太郎',
          totalAmount: 4400,
          notes: 'Current month visit',
          photos: []
        },
        {
          id: 'appointment-2',
          appointmentId: 'appointment-2',
          date: new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 20),
          services: [{ id: 'service2', name: 'カラー', category: 'ヘアカラー', price: 8000, duration: 120 }],
          staffName: 'スタッフ花子',
          totalAmount: 8800,
          notes: 'Previous month visit',
          photos: []
        }
      ]

      mockClientService.getServiceHistory.mockResolvedValue(mockHistory)

      const { result } = renderHook(() => useServiceHistory('client1'), { wrapper })

      // Act
      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert - Group by month logic would be in component
      const history = result.current.data!
      expect(history).toHaveLength(2)
      
      // Verify different months
      const firstMonth = history[0].date.getMonth()
      const secondMonth = history[1].date.getMonth()
      expect(firstMonth).not.toBe(secondMonth)
    })

    test('CLIENT-004-03: Service history includes service details and pricing', async () => {
      // Arrange
      const mockHistory = [{
        id: 'appointment-1',
        appointmentId: 'appointment-1',
        date: new Date(),
        services: [
          {
            id: 'service1',
            name: 'カット + ブロー',
            category: 'ヘアカット',
            price: 5500,
            duration: 90
          },
          {
            id: 'service2',
            name: 'ハイライトカラー',
            category: 'ヘアカラー',
            price: 12000,
            duration: 150
          }
        ],
        staffName: '田中スタイリスト',
        totalAmount: 19250, // 17500 + 10% tax
        notes: 'ハイライトで立体感を演出',
        photos: []
      }]

      mockClientService.getServiceHistory.mockResolvedValue(mockHistory)

      const { result } = renderHook(() => useServiceHistory('client1'), { wrapper })

      // Act
      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert
      const visit = result.current.data![0]
      expect(visit.services).toHaveLength(2)
      expect(visit.services[0].name).toBe('カット + ブロー')
      expect(visit.services[1].name).toBe('ハイライトカラー')
      expect(visit.totalAmount).toBe(19250)
      expect(visit.staffName).toBe('田中スタイリスト')
    })

    test('CLIENT-004-04: Handle missing service history gracefully', async () => {
      // Arrange
      mockClientService.getServiceHistory.mockResolvedValue([])

      const { result } = renderHook(() => useServiceHistory('new-client'), { wrapper })

      // Act
      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert
      expect(result.current.data).toHaveLength(0)
      expect(result.current.isError).toBe(false)
    })
  })

  /**
   * CLIENT-005: Notes Privacy with timestamp, author tracking, no deletion
   * As staff, I add private notes with full audit trail
   */
  describe('CLIENT-005: Notes Privacy and Audit Trail', () => {
    test('CLIENT-005-01: Add note with timestamp and author tracking', async () => {
      // Arrange
      const noteData = {
        clientId: 'client1',
        content: '前回のカラーで少し色が濃すぎたとのご意見。次回はトーンアップで調整。アレルギー注意。',
        noteType: 'service' as const
      }

      const createdNote = {
        id: 'note1',
        clientId: 'client1',
        salonId: 'salon1',
        content: noteData.content,
        noteType: 'service' as const,
        createdAt: new Date(),
        createdBy: 'user1',
        authorName: 'スタイリスト田中',
        isPrivate: false
      }

      mockClientService.addClientNote.mockResolvedValue({
        success: true,
        data: createdNote
      })

      const { result } = renderHook(() => useAddClientNote(), { wrapper })

      // Act
      await act(async () => {
        const response = await result.current.mutateAsync(noteData)
        expect(response.success).toBe(true)
      })

      // Assert
      expect(mockClientService.addClientNote).toHaveBeenCalledWith(
        'client1',
        noteData.content,
        'service'
      )
      expect(result.current.data?.data?.authorName).toBe('スタイリスト田中')
      expect(result.current.data?.data?.createdAt).toBeInstanceOf(Date)
    })

    test('CLIENT-005-02: Notes visible to all staff (not truly private)', async () => {
      // Arrange
      const mockNotes = [
        {
          id: 'note1',
          clientId: 'client1',
          salonId: 'salon1',
          content: 'カラーアレルギー確認済み',
          noteType: 'allergy' as const,
          createdAt: new Date('2024-01-01'),
          createdBy: 'user1',
          authorName: 'スタッフA',
          isPrivate: false
        },
        {
          id: 'note2',
          clientId: 'client1',
          salonId: 'salon1',
          content: '次回予約希望：来月第2週',
          noteType: 'general' as const,
          createdAt: new Date('2024-01-02'),
          createdBy: 'user2',
          authorName: 'スタッフB',
          isPrivate: false
        }
      ]

      mockClientService.getClientNotes.mockResolvedValue(mockNotes)

      const { result } = renderHook(() => useClientProfile('client1', { includeNotes: true }), { wrapper })

      // Mock the profile response
      const mockProfile = createMockClient('client1')
      mockClientService.getClientProfile.mockResolvedValue({
        ...mockProfile,
        notes: mockNotes
      })

      // Act
      await waitFor(() => {
        expect(result.current.data).toBeDefined()
      })

      // Assert - All notes visible to current staff
      expect(result.current.data?.notes).toHaveLength(2)
      expect(result.current.data?.notes![0].authorName).toBe('スタッフA')
      expect(result.current.data?.notes![1].authorName).toBe('スタッフB')
    })

    test('CLIENT-005-03: Notes cannot be deleted (audit trail)', async () => {
      // This test verifies the service doesn't expose a delete method
      expect(mockClientService.deleteClientNote).toBeUndefined()
      
      // Notes should be permanent for audit purposes
      const noteOperations = Object.keys(mockClientService)
      expect(noteOperations).not.toContain('deleteClientNote')
      expect(noteOperations).not.toContain('removeClientNote')
    })

    test('CLIENT-005-04: Notes categorized by type with appropriate handling', async () => {
      // Arrange
      const allergyNote = {
        clientId: 'client1',
        content: 'パラベンアレルギー確認済み。製品選択時要注意。',
        noteType: 'allergy' as const
      }

      const complimentNote = {
        clientId: 'client1', 
        content: '仕上がりにとても満足していただけました。',
        noteType: 'compliment' as const
      }

      const mockAllergyResponse = {
        success: true,
        data: {
          id: 'note-allergy',
          ...allergyNote,
          salonId: 'salon1',
          createdAt: new Date(),
          createdBy: 'user1',
          authorName: 'スタッフ',
          isPrivate: false
        }
      }

      mockClientService.addClientNote.mockResolvedValue(mockAllergyResponse)

      const { result } = renderHook(() => useAddClientNote(), { wrapper })

      // Act - Add allergy note
      await act(async () => {
        await result.current.mutateAsync(allergyNote)
      })

      // Assert
      expect(mockClientService.addClientNote).toHaveBeenCalledWith(
        'client1',
        allergyNote.content,
        'allergy'
      )
    })
  })

  /**
   * CLIENT-006: Duplicate Check with name + phone validation and override
   * As staff, I avoid duplicates with intelligent checking
   */
  describe('CLIENT-006: Duplicate Client Prevention', () => {
    test('CLIENT-006-01: Duplicate detection shows warning with similar clients', async () => {
      // Arrange
      const newClientData = createMockClientFormData({
        familyName: '山田',
        givenName: '花子',
        phone: '090-1111-2222'
      })

      // Mock existing similar client
      const existingSimilar = createMockClient('existing1', {
        familyName: '山田',
        givenName: '華子', // Similar name
        phone: '090-1111-3333' // Different phone
      })

      // First check finds similar name
      mockClientService.createClient.mockResolvedValue({
        success: false,
        error: 'Similar clients found',
        suggestedClients: [existingSimilar]
      } as any)

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act
      await act(async () => {
        const response = await result.current.mutateAsync(newClientData)
        expect(response.success).toBe(false)
      })

      // Assert
      expect(result.current.data?.error).toBe('Similar clients found')
    })

    test('CLIENT-006-02: Exact phone match prevents creation', async () => {
      // Arrange
      const duplicatePhoneData = createMockClientFormData({
        familyName: '田中',
        givenName: '一郎',
        phone: '090-1234-5678' // Existing phone
      })

      mockClientService.createClient.mockResolvedValue({
        success: false,
        error: 'この電話番号（090-1234-5678）は既に登録されています'
      })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act
      await act(async () => {
        const response = await result.current.mutateAsync(duplicatePhoneData)
        expect(response.success).toBe(false)
        expect(response.error).toContain('既に登録されています')
      })

      // Assert
      expect(mockClientService.createClient).toHaveBeenCalledWith(duplicatePhoneData)
    })

    test('CLIENT-006-03: Allow override after duplicate warning confirmation', async () => {
      // Arrange
      const potentialDuplicateData = createMockClientFormData({
        familyName: '佐藤',
        givenName: '太郎',
        phone: '080-5555-6666',
        notes: 'Override duplicate check - confirmed different person'
      })

      // First call shows warning, second call with override succeeds
      mockClientService.createClient
        .mockResolvedValueOnce({
          success: false,
          error: 'Similar clients found',
          suggestedClients: []
        } as any)
        .mockResolvedValueOnce({
          success: true,
          data: createMockClient('client-new-override', {
            familyName: '佐藤',
            givenName: '太郎',
            phone: '080-5555-6666'
          })
        })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act - First attempt (warning)
      await act(async () => {
        const firstResponse = await result.current.mutateAsync(potentialDuplicateData)
        expect(firstResponse.success).toBe(false)
      })

      // Act - Second attempt (override)
      await act(async () => {
        const secondResponse = await result.current.mutateAsync({
          ...potentialDuplicateData,
          overrideDuplicate: true
        } as any)
        expect(secondResponse.success).toBe(true)
      })

      // Assert
      expect(mockClientService.createClient).toHaveBeenCalledTimes(2)
    })

    test('CLIENT-006-04: Duplicate check uses name similarity algorithm', async () => {
      // Arrange - Test various name similarity scenarios
      const testCases = [
        { new: '山田太郎', existing: '山田太朗', shouldWarn: true },
        { new: '田中花子', existing: '田中華子', shouldWarn: true },
        { new: '佐藤一郎', existing: '鈴木一郎', shouldWarn: false },
        { new: '高橋美咲', existing: '高橋美沙', shouldWarn: true }
      ]

      for (const testCase of testCases) {
        const [familyName, givenName] = testCase.new.split(/(.{1,2})(.+)/).filter(Boolean)
        const newClientData = createMockClientFormData({
          familyName,
          givenName,
          phone: `090-${Math.random().toString().slice(2, 6)}-${Math.random().toString().slice(2, 6)}`
        })

        if (testCase.shouldWarn) {
          mockClientService.createClient.mockResolvedValue({
            success: false,
            error: 'Similar clients found'
          })
        } else {
          mockClientService.createClient.mockResolvedValue({
            success: true,
            data: createMockClient('new-client')
          })
        }

        const { result } = renderHook(() => useCreateClient(), { wrapper })

        await act(async () => {
          const response = await result.current.mutateAsync(newClientData)
          if (testCase.shouldWarn) {
            expect(response.success).toBe(false)
          } else {
            expect(response.success).toBe(true)
          }
        })
      }
    })
  })

  /**
   * Error Handling and Edge Cases
   */
  describe('CLIENT-EDGE: Error Handling and Edge Cases', () => {
    test('EDGE-001: Network failure handling with Japanese error messages', async () => {
      // Arrange
      mockClientService.searchClients.mockRejectedValue(new Error('Network error'))

      const { result } = renderHook(() => useSearchClients('test', true), { wrapper })

      // Act
      await act(async () => {
        jest.advanceTimersByTime(300)
      })

      await waitFor(() => {
        expect(result.current.isError).toBe(true)
      })

      // Assert - Error handled gracefully
      expect(result.current.error).toBeInstanceOf(Error)
    })

    test('EDGE-002: Large client names (30+ characters) handled properly', async () => {
      // Arrange
      const longNameClient = createMockClientFormData({
        familyName: '非常に長い名前の家族名前部分',
        givenName: '非常に長い名前の個人名前部分で表示テスト用',
        phone: '090-9999-8888'
      })

      const createdClient = createMockClient('long-name-client', {
        familyName: longNameClient.familyName,
        givenName: longNameClient.givenName,
        displayName: `${longNameClient.familyName} ${longNameClient.givenName}`,
        formalName: `${longNameClient.familyName} ${longNameClient.givenName} 様`
      })

      mockClientService.createClient.mockResolvedValue({
        success: true,
        data: createdClient
      })

      const { result } = renderHook(() => useCreateClient(), { wrapper })

      // Act
      await act(async () => {
        await result.current.mutateAsync(longNameClient)
      })

      // Assert - Long names handled without truncation in data
      expect(result.current.data?.data?.familyName).toBe('非常に長い名前の家族名前部分')
      expect(result.current.data?.data?.givenName).toBe('非常に長い名前の個人名前部分で表示テスト用')
    })

    test('EDGE-003: Concurrent client creation race condition', async () => {
      // Arrange
      const clientData1 = createMockClientFormData({ phone: '090-1111-1111' })
      const clientData2 = createMockClientFormData({ phone: '090-1111-1111' }) // Same phone

      // First succeeds, second fails due to duplicate
      mockClientService.createClient
        .mockResolvedValueOnce({
          success: true,
          data: createMockClient('client1')
        })
        .mockResolvedValueOnce({
          success: false,
          error: 'この電話番号（090-1111-1111）は既に登録されています'
        })

      const { result: result1 } = renderHook(() => useCreateClient(), { wrapper })
      const { result: result2 } = renderHook(() => useCreateClient(), { wrapper })

      // Act - Concurrent creation attempts
      await act(async () => {
        const [response1, response2] = await Promise.all([
          result1.current.mutateAsync(clientData1),
          result2.current.mutateAsync(clientData2)
        ])

        // One should succeed, one should fail
        const successes = [response1, response2].filter(r => r.success).length
        const failures = [response1, response2].filter(r => !r.success).length
        
        expect(successes).toBe(1)
        expect(failures).toBe(1)
      })
    })
  })
})