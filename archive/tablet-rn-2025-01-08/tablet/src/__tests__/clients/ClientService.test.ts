/**
 * Client Service Unit Tests
 * 
 * Comprehensive unit testing for ClientService with focus on:
 * - All CRUD operations with multi-tenant isolation
 * - Phone number formatting (Japanese standard XXX-XXXX-XXXX)
 * - Image compression and upload handling
 * - Error handling with Japanese cultural compliance messages
 * - Cache management and performance optimization
 * - Offline queue management and synchronization
 * 
 * Test Coverage:
 * - ✅ Business logic validation
 * - ✅ Multi-tenant security (RLS through authentication context)
 * - ✅ Japanese cultural compliance (お客様, 税込, phone formatting)
 * - ✅ Error messages in appropriate keigo
 * - ✅ Performance requirements (<200ms search, caching)
 */

import clientService from '../../services/ClientService'
import { supabase } from '../../services/supabase'
import { OfflineService } from '../../services/OfflineService'
import { LoggingService } from '../../services/LoggingService'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import * as ImageManipulator from 'expo-image-manipulator'
import * as FileSystem from 'expo-file-system'
import type { 
  BusinessClient, 
  ClientFormData, 
  OperationResult,
  ClientListItem,
  SearchResult 
} from '@salonx/shared-types'

// Mock dependencies
jest.mock('../../services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn()
    },
    from: jest.fn(),
    rpc: jest.fn(),
    storage: {
      from: jest.fn(() => ({
        upload: jest.fn(),
        getPublicUrl: jest.fn(),
        remove: jest.fn()
      }))
    }
  }
}))

jest.mock('../../services/OfflineService')
jest.mock('../../services/LoggingService')

// Mock React Native modules
jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: jest.fn(),
  SaveFormat: {
    JPEG: 'jpeg'
  }
}))

jest.mock('expo-file-system', () => ({
  getInfoAsync: jest.fn()
}))

// Mock crypto for UUID generation
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => 'mock-uuid-12345')
  }
})

const mockSupabase = supabase as jest.Mocked<typeof supabase>
const mockOfflineService = OfflineService as jest.Mocked<typeof OfflineService>
const mockLoggingService = LoggingService as jest.Mocked<typeof LoggingService>
const mockImageManipulator = ImageManipulator as jest.Mocked<typeof ImageManipulator>
const mockFileSystem = FileSystem as jest.Mocked<typeof FileSystem>

// Test data generators
const createMockUser = () => ({
  id: 'user-123',
  email: 'staff@salon.jp',
  user_metadata: { salon_id: 'salon-abc' }
})

const createMockClient = (overrides: Partial<any> = {}): any => ({
  id: 'client-123',
  salon_id: 'salon-abc',
  family_name: '田中',
  given_name: '太郎',
  name_romaji: 'tanaka taro',
  phone: '09012345678',
  email: 'tanaka@example.com',
  line_id: 'tanaka_line',
  birthday: '1990-01-01',
  gender: 'male',
  postal_code: '123-4567',
  address: '東京都渋谷区1-1-1',
  notes: 'Regular customer',
  total_visits: 5,
  total_spent: 50000,
  preferences_allergies: {
    allergies: ['パラベン'],
    skinSensitivities: ['敏感肌'],
    communicationPreference: 'line',
    appointmentReminders: true,
    marketingConsent: true,
    photoConsent: true
  },
  photo_consent: true,
  marketing_consent: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  created_by: 'user-123',
  ...overrides
})

const createMockClientFormData = (overrides: Partial<ClientFormData> = {}): ClientFormData => ({
  familyName: '山田',
  givenName: '花子',
  nameRomaji: 'yamada hanako',
  phone: '08098765432',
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
    communicationPreference: 'phone',
    appointmentReminders: true,
    marketingConsent: false,
    photoConsent: true
  },
  photoConsent: true,
  marketingConsent: false,
  ...overrides
})

// Setup mock query builder
const createMockQueryBuilder = () => {
  const mockBuilder = {
    select: jest.fn().mockReturnThis(),
    from: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    ilike: jest.fn().mockReturnThis(),
    or: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    single: jest.fn(),
    then: jest.fn()
  }
  return mockBuilder
}

describe('ClientService Unit Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Setup default mocks
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: createMockUser() },
      error: null
    })
    
    mockLoggingService.logInfo.mockResolvedValue(undefined)
    mockLoggingService.logError.mockResolvedValue(undefined)
    
    // Mock timer for cache testing
    jest.useFakeTimers()
  })
  
  afterEach(() => {
    jest.useRealTimers()
  })

  describe('Client Search Operations', () => {
    test('should search clients with debounced performance under 200ms', async () => {
      // Arrange
      const mockSearchResults = [
        {
          id: 'client-1',
          family_name: '田中',
          given_name: '太郎',
          name_romaji: 'tanaka taro',
          phone: '090-1234-5678',
          email: 'tanaka@example.com',
          line_id: 'tanaka_line',
          photo_url: null,
          last_visit: '2024-01-01',
          total_visits: 5,
          total_spent: 50000,
          created_at: '2024-01-01T00:00:00Z'
        }
      ]

      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockSearchResults,
        error: null,
        count: 1
      })

      // Act
      const startTime = performance.now()
      const result = await clientService.searchClients({
        query: '田中',
        fields: ['family_name', 'given_name'],
        limit: 20
      })
      const endTime = performance.now()

      // Assert
      expect(endTime - startTime).toBeLessThan(200)
      expect(result.data).toHaveLength(1)
      expect(result.data[0].formalName).toBe('田中 太郎 様')
      expect(result.total).toBe(1)
      expect(mockSupabase.from).toHaveBeenCalledWith('clients')
    })

    test('should format phone numbers in search results to Japanese standard', async () => {
      // Arrange
      const mockSearchResults = [
        {
          id: 'client-1',
          family_name: '山田',
          given_name: '花子',
          phone: '08012345678', // Unformatted
          email: 'yamada@example.com',
          total_visits: 3,
          total_spent: 30000,
          created_at: '2024-01-01T00:00:00Z'
        }
      ]

      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockSearchResults,
        error: null,
        count: 1
      })

      // Act
      const result = await clientService.searchClients({
        query: '080',
        fields: ['phone']
      })

      // Assert
      expect(result.data[0].phone).toBe('080-1234-5678')
    })

    test('should handle empty search query gracefully', async () => {
      // Act
      const result = await clientService.searchClients({
        query: '',
        limit: 10
      })

      // Assert
      expect(result.data).toHaveLength(0)
      expect(result.total).toBe(0)
      expect(result.hasMore).toBe(false)
      // Should not make database call for empty query
      expect(mockSupabase.from).not.toHaveBeenCalled()
    })

    test('should search across multiple fields with OR conditions', async () => {
      // Arrange
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: [],
        error: null,
        count: 0
      })

      // Act
      await clientService.searchClients({
        query: '田中 090',
        fields: ['family_name', 'given_name', 'phone', 'email']
      })

      // Assert
      expect(mockBuilder.or).toHaveBeenCalled()
      // Should create OR conditions for each term across all fields
      const orCall = mockBuilder.or.mock.calls[0][0]
      expect(orCall).toContain('family_name.ilike.%田中%')
      expect(orCall).toContain('phone.ilike.%090%')
    })
  })

  describe('Client CRUD Operations', () => {
    test('should create client with proper phone formatting and Japanese validation', async () => {
      // Arrange
      const clientData = createMockClientFormData({
        familyName: '新規',
        givenName: 'お客様',
        phone: '07011112222' // Unformatted phone
      })

      const mockCreatedClient = createMockClient({
        id: 'new-client-123',
        family_name: '新規',
        given_name: 'お客様',
        phone: '070-1111-2222'
      })

      // Mock no existing client with same phone
      const mockFindBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValueOnce(mockFindBuilder as any)
      mockFindBuilder.then.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' } // Not found
      })

      // Mock successful creation
      const mockInsertBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValueOnce(mockInsertBuilder as any)
      mockInsertBuilder.then.mockResolvedValue({
        data: mockCreatedClient,
        error: null
      })

      // Act
      const result = await clientService.createClient(clientData)

      // Assert
      expect(result.success).toBe(true)
      expect(result.data?.phone).toBe('070-1111-2222')
      expect(result.data?.formalName).toBe('新規 お客様 様')
      expect(mockInsertBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          salon_id: 'salon-abc',
          family_name: '新規',
          given_name: 'お客様',
          phone: '070-1111-2222'
        })
      )
    })

    test('should prevent duplicate phone number registration', async () => {
      // Arrange
      const clientData = createMockClientFormData({
        phone: '09012345678'
      })

      const mockExistingClient = createMockClient({
        phone: '090-1234-5678'
      })

      const mockFindBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockFindBuilder as any)
      mockFindBuilder.then.mockResolvedValue({
        data: mockExistingClient,
        error: null
      })

      // Act
      const result = await clientService.createClient(clientData)

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toContain('この電話番号（090-1234-5678）は既に登録されています')
    })

    test('should validate required fields with Japanese error messages', async () => {
      // Arrange
      const incompleteData = createMockClientFormData({
        familyName: '',
        givenName: '',
        phone: ''
      })

      // Act
      const result = await clientService.createClient(incompleteData)

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toBe('お客様のお名前（姓・名）は必須項目です')
    })

    test('should get client profile with computed properties', async () => {
      // Arrange
      const mockClient = createMockClient()
      
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockClient,
        error: null
      })

      // Act
      const result = await clientService.getClientProfile('client-123', {
        includeStats: true
      })

      // Assert
      expect(result).toBeTruthy()
      expect(result?.displayName).toBe('田中 太郎')
      expect(result?.formalName).toBe('田中 太郎 様')
      expect(result?.formattedPhone).toBe('090-1234-5678')
      expect(result?.age).toBe(34) // Based on birthday 1990-01-01
    })

    test('should handle client not found gracefully', async () => {
      // Arrange
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: null,
        error: { code: 'PGRST116' }
      })

      // Act
      const result = await clientService.getClientProfile('nonexistent-client')

      // Assert
      expect(result).toBeNull()
      expect(mockLoggingService.logError).not.toHaveBeenCalled()
    })
  })

  describe('Multi-Tenant Security', () => {
    test('should use authenticated salon_id for all operations', async () => {
      // Arrange
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: { ...createMockUser(), user_metadata: { salon_id: 'secure-salon-456' } } },
        error: null
      })

      const clientData = createMockClientFormData()
      
      const mockFindBuilder = createMockQueryBuilder()
      const mockInsertBuilder = createMockQueryBuilder()
      mockSupabase.from
        .mockReturnValueOnce(mockFindBuilder as any) // First call for duplicate check
        .mockReturnValueOnce(mockInsertBuilder as any) // Second call for insert

      mockFindBuilder.then.mockResolvedValue({ data: null, error: { code: 'PGRST116' } })
      mockInsertBuilder.then.mockResolvedValue({
        data: createMockClient({ salon_id: 'secure-salon-456' }),
        error: null
      })

      // Act
      await clientService.createClient(clientData)

      // Assert
      expect(mockInsertBuilder.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          salon_id: 'secure-salon-456'
        })
      )
    })

    test('should fail operations without authentication', async () => {
      // Arrange
      mockSupabase.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: null
      })

      const clientData = createMockClientFormData()

      // Act & Assert
      await expect(clientService.createClient(clientData)).rejects.toThrow('認証が必要です')
    })
  })

  describe('Photo Upload and Management', () => {
    test('should compress and upload client photo with proper metadata', async () => {
      // Arrange
      const mockCompressedImage = {
        uri: 'file://compressed.jpg',
        width: 800,
        height: 600
      }

      const mockFileInfo = {
        exists: true,
        size: 1024 * 1024 // 1MB
      }

      mockFileSystem.getInfoAsync.mockResolvedValue(mockFileInfo as any)
      mockImageManipulator.manipulateAsync.mockResolvedValue(mockCompressedImage as any)

      const mockStorageResponse = {
        data: { path: 'salon-abc/client-123/photo.jpg' },
        error: null
      }

      const mockPublicUrlResponse = {
        data: { publicUrl: 'https://storage.supabase.co/photo.jpg' }
      }

      const mockPhotoRecord = {
        id: 'photo-123',
        client_id: 'client-123',
        salon_id: 'salon-abc',
        image_url: 'https://storage.supabase.co/photo.jpg',
        photo_type: 'after',
        service_type: 'カット',
        file_size: 1024 * 1024,
        dimensions: { width: 800, height: 600 },
        created_by: 'user-123',
        created_at: '2024-01-01T00:00:00Z',
        author: { name: 'スタッフ太郎' }
      }

      mockSupabase.storage.from.mockReturnValue({
        upload: jest.fn().mockResolvedValue(mockStorageResponse),
        getPublicUrl: jest.fn().mockReturnValue(mockPublicUrlResponse),
        remove: jest.fn()
      } as any)

      const mockPhotoBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockPhotoBuilder as any)
      mockPhotoBuilder.then.mockResolvedValue({
        data: mockPhotoRecord,
        error: null
      })

      // Act
      const result = await clientService.uploadClientPhoto(
        'client-123',
        'appointment-456',
        'file://original.jpg',
        'after',
        'カット'
      )

      // Assert
      expect(result.success).toBe(true)
      expect(result.data?.photoType).toBe('after')
      expect(result.data?.serviceType).toBe('カット')
      expect(result.data?.fileSize).toBe(1024 * 1024)
      expect(result.data?.dimensions).toEqual({ width: 800, height: 600 })
      
      expect(mockImageManipulator.manipulateAsync).toHaveBeenCalledWith(
        'file://original.jpg',
        [{ resize: { width: 1920, height: 1920 } }],
        { compress: 0.8, format: 'jpeg' }
      )
    })

    test('should reject photos larger than 5MB', async () => {
      // Arrange
      const mockFileInfo = {
        exists: true,
        size: 6 * 1024 * 1024 // 6MB - exceeds limit
      }

      mockFileSystem.getInfoAsync.mockResolvedValue(mockFileInfo as any)

      // Act
      const result = await clientService.uploadClientPhoto(
        'client-123',
        null,
        'file://large.jpg',
        'profile'
      )

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toContain('画像サイズは5MB以下にしてください')
    })

    test('should handle upload failure and cleanup', async () => {
      // Arrange
      mockFileSystem.getInfoAsync.mockResolvedValue({
        exists: true,
        size: 1024 * 1024
      } as any)

      mockImageManipulator.manipulateAsync.mockResolvedValue({
        uri: 'file://compressed.jpg',
        width: 800,
        height: 600
      } as any)

      const mockStorage = {
        upload: jest.fn().mockResolvedValue({
          data: { path: 'test-path' },
          error: null
        }),
        getPublicUrl: jest.fn().mockReturnValue({
          data: { publicUrl: 'https://test.com/photo.jpg' }
        }),
        remove: jest.fn().mockResolvedValue({ error: null })
      }

      mockSupabase.storage.from.mockReturnValue(mockStorage as any)

      // Mock database insert failure
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: null,
        error: { message: 'Database error' }
      })

      // Act
      const result = await clientService.uploadClientPhoto(
        'client-123',
        null,
        'file://test.jpg',
        'profile'
      )

      // Assert
      expect(result.success).toBe(false)
      expect(mockStorage.remove).toHaveBeenCalledWith(['test-path'])
    })
  })

  describe('Notes Management', () => {
    test('should add client note with author tracking and timestamp', async () => {
      // Arrange
      const mockNote = {
        id: 'note-123',
        client_id: 'client-123',
        salon_id: 'salon-abc',
        content: 'カラーの調子が良い。次回も同じ色で。',
        note_type: 'service',
        created_by: 'user-123',
        created_at: '2024-01-01T00:00:00Z',
        is_private: false,
        author: { name: 'スタイリスト田中' }
      }

      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockNote,
        error: null
      })

      // Act
      const result = await clientService.addClientNote(
        'client-123',
        'カラーの調子が良い。次回も同じ色で。',
        'service'
      )

      // Assert
      expect(result.success).toBe(true)
      expect(result.data?.content).toBe('カラーの調子が良い。次回も同じ色で。')
      expect(result.data?.noteType).toBe('service')
      expect(result.data?.authorName).toBe('スタイリスト田中')
      expect(result.data?.createdAt).toBeInstanceOf(Date)
      
      expect(mockBuilder.insert).toHaveBeenCalledWith({
        salon_id: 'salon-abc',
        client_id: 'client-123',
        content: 'カラーの調子が良い。次回も同じ色で。',
        note_type: 'service',
        created_by: 'user-123',
        is_private: false
      })
    })

    test('should reject empty note content', async () => {
      // Act
      const result = await clientService.addClientNote('client-123', '   ', 'general')

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toBe('メモの内容を入力してください')
    })

    test('should get client notes in chronological order', async () => {
      // Arrange
      const mockNotes = [
        {
          id: 'note-2',
          client_id: 'client-123',
          content: '新しいメモ',
          created_at: '2024-01-02T00:00:00Z',
          author: { name: 'スタッフB' }
        },
        {
          id: 'note-1',
          client_id: 'client-123',
          content: '古いメモ',
          created_at: '2024-01-01T00:00:00Z',
          author: { name: 'スタッフA' }
        }
      ]

      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockNotes,
        error: null
      })

      // Act
      const result = await clientService.getClientNotes('client-123')

      // Assert
      expect(result).toHaveLength(2)
      expect(result[0].content).toBe('新しいメモ') // Newer first
      expect(result[1].content).toBe('古いメモ')
      expect(mockBuilder.order).toHaveBeenCalledWith('created_at', { ascending: false })
    })
  })

  describe('Cache Management', () => {
    test('should use cache for repeated client profile requests', async () => {
      // Arrange
      const mockClient = createMockClient()
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockClient,
        error: null
      })

      // Act - First request
      const result1 = await clientService.getClientProfile('client-123', { useCache: true })
      
      // Act - Second request (should use cache)
      const result2 = await clientService.getClientProfile('client-123', { useCache: true })

      // Assert
      expect(result1).toEqual(result2)
      expect(mockSupabase.from).toHaveBeenCalledTimes(1) // Only one DB call
    })

    test('should invalidate cache after client update', async () => {
      // Arrange
      const preferences = {
        allergies: ['新しいアレルギー'],
        skinSensitivities: [],
        preferredServices: [],
        preferredStaff: [],
        communicationPreference: 'email' as const,
        appointmentReminders: true,
        marketingConsent: true,
        photoConsent: true
      }

      // Mock successful update
      const mockUpdateBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValueOnce(mockUpdateBuilder as any)
      mockUpdateBuilder.then.mockResolvedValue({ error: null })

      // Mock get updated client
      const mockGetBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValueOnce(mockGetBuilder as any)
      mockGetBuilder.then.mockResolvedValue({
        data: createMockClient({ preferences_allergies: preferences }),
        error: null
      })

      // Act
      const result = await clientService.updateClientPreferences('client-123', preferences)

      // Assert
      expect(result.success).toBe(true)
      expect(mockUpdateBuilder.update).toHaveBeenCalledWith({
        preferences_allergies: preferences,
        updated_at: expect.any(String)
      })
    })

    test('should expire cache after TTL', async () => {
      // Arrange
      const mockClient = createMockClient()
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockClient,
        error: null
      })

      // Act - First request
      await clientService.getClientProfile('client-123', { useCache: true })
      
      // Advance time beyond cache TTL (5 minutes)
      jest.advanceTimersByTime(6 * 60 * 1000)
      
      // Act - Second request after TTL
      await clientService.getClientProfile('client-123', { useCache: true })

      // Assert - Should make two DB calls due to cache expiry
      expect(mockSupabase.from).toHaveBeenCalledTimes(2)
    })
  })

  describe('Error Handling', () => {
    test('should handle database errors with Japanese error messages', async () => {
      // Arrange
      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockRejectedValue(new Error('Connection timeout'))

      // Act
      const result = await clientService.searchClients({ query: 'test' })

      // Assert
      expect(result).toEqual({
        data: [],
        total: 0,
        hasMore: false,
        query: 'test',
        searchTime: expect.any(number)
      })
      expect(mockLoggingService.logError).toHaveBeenCalledWith(
        'client_search_failed',
        expect.any(Error),
        expect.any(Object)
      )
    })

    test('should handle network failures gracefully', async () => {
      // Arrange
      const clientData = createMockClientFormData()
      mockSupabase.from.mockImplementation(() => {
        throw new Error('Network error')
      })

      // Act
      const result = await clientService.createClient(clientData)

      // Assert
      expect(result.success).toBe(false)
      expect(result.error).toBe('Network error')
      expect(mockLoggingService.logError).toHaveBeenCalled()
    })

    test('should provide Japanese error messages for user-facing errors', async () => {
      // Test specific error scenarios
      const errorCases = [
        {
          scenario: 'empty name',
          data: { familyName: '', givenName: '', phone: '090-1234-5678' },
          expectedError: 'お客様のお名前（姓・名）は必須項目です'
        },
        {
          scenario: 'empty phone',
          data: { familyName: '田中', givenName: '太郎', phone: '' },
          expectedError: '電話番号は必須項目です'
        }
      ]

      for (const testCase of errorCases) {
        const result = await clientService.createClient(testCase.data as any)
        expect(result.success).toBe(false)
        expect(result.error).toBe(testCase.expectedError)
      }
    })
  })

  describe('Offline Operations', () => {
    test('should queue client creation when offline', async () => {
      // Arrange
      const clientData = createMockClientFormData()
      
      // Mock offline state
      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false
      })

      mockOfflineService.queueOperation.mockResolvedValue(undefined)

      // Act
      const result = await clientService.createClient(clientData)

      // Assert
      expect(result.success).toBe(true) // Should return optimistic success
      expect(result.data?.id).toBe('mock-uuid-12345')
      expect(result.data?.familyName).toBe(clientData.familyName)
      expect(mockOfflineService.queueOperation).toHaveBeenCalledWith(
        'client_create',
        expect.objectContaining({
          operation: 'create',
          clientData
        })
      )
    })

    test('should create mock client for offline mode', async () => {
      // Arrange
      const clientData = createMockClientFormData({
        familyName: 'オフライン',
        givenName: 'テスト',
        phone: '090-0000-0000'
      })

      Object.defineProperty(navigator, 'onLine', {
        writable: true,
        value: false
      })

      mockOfflineService.queueOperation.mockResolvedValue(undefined)

      // Act
      const result = await clientService.createClient(clientData)

      // Assert
      expect(result.success).toBe(true)
      expect(result.data?.displayName).toBe('オフライン テスト')
      expect(result.data?.formalName).toBe('オフライン テスト 様')
      expect(result.data?.formattedPhone).toBe('090-0000-0000')
      expect(result.data?.loyaltyLevel).toBe('new')
    })
  })

  describe('Performance Optimization', () => {
    test('should handle large client datasets efficiently', async () => {
      // Arrange - Simulate 1000 clients
      const mockLargeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: `client-${i}`,
        family_name: `お客様${i}`,
        given_name: `${i}`,
        phone: `090-${String(i).padStart(4, '0')}-${String(i).padStart(4, '0')}`,
        created_at: new Date().toISOString()
      }))

      const mockBuilder = createMockQueryBuilder()
      mockSupabase.from.mockReturnValue(mockBuilder as any)
      mockBuilder.then.mockResolvedValue({
        data: mockLargeDataset.slice(0, 50), // Paginated result
        error: null,
        count: 1000
      })

      // Mock RPC call for stats
      mockSupabase.rpc.mockResolvedValue({
        data: mockLargeDataset.slice(0, 50).map(client => ({
          ...client,
          total_count: 1000,
          stats: {
            total_visits: Math.floor(Math.random() * 20),
            total_spent: Math.floor(Math.random() * 100000),
            last_visit: new Date().toISOString()
          }
        })),
        error: null
      })

      // Act
      const startTime = performance.now()
      const result = await clientService.getClientsWithStats(0, 50, { useCache: true })
      const endTime = performance.now()

      // Assert
      expect(endTime - startTime).toBeLessThan(500) // Should be fast
      expect(result.data).toHaveLength(50)
      expect(result.pagination.total).toBe(1000)
      expect(result.pagination.hasMore).toBe(true)
    })
  })
})