/**
 * Client Management Test Utilities and Mock Data
 * 
 * Comprehensive test utilities for client management testing:
 * - Mock data generators with Japanese cultural compliance
 * - Test setup and teardown utilities
 * - Performance testing helpers
 * - Cultural compliance validation utilities
 * - Realistic Japanese customer data generation
 * - Edge case data generators
 * - Multi-tenant test data isolation
 * 
 * Utilities Provided:
 * - ✅ Mock client data factories with proper Japanese formatting
 * - ✅ Large dataset generators for performance testing
 * - ✅ Edge case data (long names, special characters, boundary values)
 * - ✅ Cultural compliance validation helpers
 * - ✅ Multi-tenant isolation test data
 * - ✅ Performance benchmarking utilities
 */

import React from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { NavigationContainer } from '@react-navigation/native'
import { formatCustomerName, formatJapanesePhone, formatJapaneseDate } from '../../utils/culturalCompliance'
import type { 
  BusinessClient, 
  ClientFormData, 
  ClientListItem,
  SearchResult,
  PaginatedResult,
  OperationResult
} from '@salonx/shared-types'

// =============================================================================
// MOCK DATA GENERATORS
// =============================================================================

/**
 * Japanese name database for realistic test data
 */
export const JAPANESE_NAMES = {
  familyNames: [
    '田中', '山田', '佐藤', '高橋', '伊藤', '渡辺', '中村', '小林', '加藤', '吉田',
    '山本', '佐々木', '山下', '松本', '井上', '木村', '林', '清水', '山崎', '森',
    '池田', '橋本', '斎藤', '石川', '前田', '岡田', '長谷川', '藤田', '後藤', '遠藤',
    '青木', '坂本', '村上', '太田', '金子', '藤井', '西田', '三浦', '藤原', '岡本',
    '松田', '中島', '中野', '原田', '小川', '竹内', '石井', '菅原', '近藤', '宮崎'
  ],
  givenNames: {
    male: [
      '太郎', '次郎', '三郎', '健', '誠', '明', '博', '学', '一', '清',
      '勇', '実', '正', '和', '茂', '豊', '武', '進', '治', '浩',
      '克', '隆', '修', '忠', '昭', '光', '雄', '守', '聡', '秀',
      '大輔', '健一', '雅之', '直樹', '慎一', '哲也', '智之', '康夫', '敏夫', '義男'
    ],
    female: [
      '花子', '恵子', '由美子', '真理子', '美智子', '洋子', '裕子', '典子', '幸子', '和子',
      '香', '愛', '美', '舞', '彩', '恵', '咲', '歩', '結', '絵',
      '美咲', '由香', '麻衣', '美穂', '智子', '明美', '久美子', '聡子', '千春', '早苗',
      '美奈子', '理恵', '千代', '雅美', '直美', '恵美', '純子', '京子', '敦子', '宏子'
    ]
  }
}

/**
 * Generate realistic Japanese phone numbers
 */
export const generateJapanesePhoneNumber = (): string => {
  const carriers = ['090', '080', '070']
  const carrier = carriers[Math.floor(Math.random() * carriers.length)]
  const middle = Math.floor(1000 + Math.random() * 9000).toString()
  const last = Math.floor(1000 + Math.random() * 9000).toString()
  return `${carrier}-${middle}-${last}`
}

/**
 * Generate realistic Japanese addresses
 */
export const generateJapaneseAddress = (): { postalCode: string; address: string } => {
  const prefectures = [
    '東京都', '大阪府', '京都府', '愛知県', '神奈川県', '埼玉県', '千葉県', '福岡県',
    '兵庫県', '北海道', '静岡県', '茨城県', '広島県', '宮城県', '長野県'
  ]
  
  const cities = [
    '渋谷区', '新宿区', '港区', '中央区', '千代田区', '品川区', '目黒区', '世田谷区',
    '中区', '西区', '南区', '北区', '東区', '天王寺区', '浪速区'
  ]

  const prefecture = prefectures[Math.floor(Math.random() * prefectures.length)]
  const city = cities[Math.floor(Math.random() * cities.length)]
  const district = Math.floor(1 + Math.random() * 9)
  const block = Math.floor(1 + Math.random() * 20)
  const building = Math.floor(1 + Math.random() * 10)

  const postalCode = `${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`
  const address = `${prefecture}${city}${district}-${block}-${building}`

  return { postalCode, address }
}

/**
 * Generate realistic email addresses
 */
export const generateJapaneseEmail = (familyName: string, givenName: string): string => {
  const domains = ['gmail.com', 'yahoo.co.jp', 'hotmail.com', 'outlook.jp', 'docomo.ne.jp', 'softbank.ne.jp']
  const domain = domains[Math.floor(Math.random() * domains.length)]
  
  // Romanized version
  const romanizedFamily = familyName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const romanizedGiven = givenName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  
  const patterns = [
    `${romanizedFamily}.${romanizedGiven}`,
    `${romanizedFamily}${romanizedGiven}`,
    `${romanizedGiven}.${romanizedFamily}`,
    `${romanizedFamily}_${romanizedGiven}`,
    `${romanizedFamily}${Math.floor(Math.random() * 100)}`
  ]
  
  const pattern = patterns[Math.floor(Math.random() * patterns.length)]
  return `${pattern}@${domain}`
}

// =============================================================================
// CLIENT DATA FACTORIES
// =============================================================================

/**
 * Create culturally compliant mock client
 */
export const createMockClient = (overrides: Partial<BusinessClient> = {}): BusinessClient => {
  const isMale = Math.random() > 0.5
  const familyName = JAPANESE_NAMES.familyNames[Math.floor(Math.random() * JAPANESE_NAMES.familyNames.length)]
  const givenNamePool = isMale ? JAPANESE_NAMES.givenNames.male : JAPANESE_NAMES.givenNames.female
  const givenName = givenNamePool[Math.floor(Math.random() * givenNamePool.length)]
  
  const phone = generateJapanesePhoneNumber()
  const email = generateJapaneseEmail(familyName, givenName)
  const { postalCode, address } = generateJapaneseAddress()
  
  const visitCount = Math.floor(Math.random() * 50) + 1
  const avgSpending = Math.floor(3000 + Math.random() * 12000)
  const totalSpent = visitCount * avgSpending + Math.floor(Math.random() * 10000)
  
  const loyaltyLevel: 'new' | 'regular' | 'vip' = 
    visitCount >= 20 || totalSpent >= 100000 ? 'vip' :
    visitCount >= 5 || totalSpent >= 30000 ? 'regular' : 'new'

  const birthYear = 1960 + Math.floor(Math.random() * 50)
  const birthday = new Date(birthYear, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1)
  const age = new Date().getFullYear() - birthday.getFullYear()

  return {
    id: `client-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    salonId: 'salon-default',
    familyName,
    givenName,
    nameRomaji: `${familyName.toLowerCase()} ${givenName.toLowerCase()}`,
    phone,
    email,
    lineId: Math.random() > 0.3 ? `${familyName.toLowerCase()}_${givenName.toLowerCase()}` : undefined,
    birthday,
    gender: isMale ? 'male' : 'female',
    postalCode,
    address,
    notes: Math.random() > 0.5 ? `常連のお客様。${isMale ? '彼' : '彼女'}の好みをよく覚えておくこと。` : undefined,
    totalVisits: visitCount,
    totalSpent,
    preferences: {
      allergies: Math.random() > 0.7 ? ['パラベン', 'サルファート'].slice(0, Math.floor(Math.random() * 2) + 1) : [],
      skinSensitivities: Math.random() > 0.8 ? ['敏感肌'] : [],
      preferredServices: ['カット', 'カラー', 'パーマ', 'トリートメント'].slice(0, Math.floor(Math.random() * 3) + 1),
      preferredStaff: [`staff-${Math.floor(Math.random() * 5) + 1}`],
      communicationPreference: ['phone', 'email', 'line'][Math.floor(Math.random() * 3)] as any,
      appointmentReminders: Math.random() > 0.2,
      marketingConsent: Math.random() > 0.4,
      photoConsent: Math.random() > 0.3
    },
    photoConsent: Math.random() > 0.3,
    marketingConsent: Math.random() > 0.4,
    createdAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    
    // Computed properties
    displayName: `${familyName} ${givenName}`,
    formalName: formatCustomerName(familyName, givenName),
    formattedPhone: formatJapanesePhone(phone),
    age,
    loyaltyLevel,
    
    ...overrides
  }
}

/**
 * Create mock client form data
 */
export const createMockClientFormData = (overrides: Partial<ClientFormData> = {}): ClientFormData => {
  const isMale = Math.random() > 0.5
  const familyName = JAPANESE_NAMES.familyNames[Math.floor(Math.random() * JAPANESE_NAMES.familyNames.length)]
  const givenNamePool = isMale ? JAPANESE_NAMES.givenNames.male : JAPANESE_NAMES.givenNames.female
  const givenName = givenNamePool[Math.floor(Math.random() * givenNamePool.length)]
  
  const phone = generateJapanesePhoneNumber().replace(/-/g, '') // Unformatted for form input
  const email = generateJapaneseEmail(familyName, givenName)
  const { postalCode, address } = generateJapaneseAddress()

  return {
    familyName,
    givenName,
    nameRomaji: `${familyName.toLowerCase()} ${givenName.toLowerCase()}`,
    phone,
    email,
    lineId: Math.random() > 0.5 ? `${familyName.toLowerCase()}_line` : undefined,
    birthday: `${1960 + Math.floor(Math.random() * 50)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
    gender: isMale ? 'male' : 'female',
    postalCode,
    address,
    notes: Math.random() > 0.7 ? 'New client registration' : undefined,
    preferences: {
      allergies: [],
      skinSensitivities: [],
      preferredServices: [],
      preferredStaff: [],
      communicationPreference: ['phone', 'email', 'line'][Math.floor(Math.random() * 3)] as any,
      appointmentReminders: true,
      marketingConsent: Math.random() > 0.5,
      photoConsent: Math.random() > 0.4
    },
    photoConsent: Math.random() > 0.4,
    marketingConsent: Math.random() > 0.5,
    
    ...overrides
  }
}

/**
 * Generate large dataset for performance testing
 */
export const generateLargeClientDataset = (count: number, salonId?: string): BusinessClient[] => {
  return Array.from({ length: count }, (_, index) => 
    createMockClient({ 
      id: `perf-client-${index + 1}`,
      salonId: salonId || 'salon-perf-test'
    })
  )
}

/**
 * Generate client list items for search results
 */
export const generateClientListItems = (count: number): ClientListItem[] => {
  return Array.from({ length: count }, (_, index) => {
    const client = createMockClient({ id: `list-client-${index + 1}` })
    return {
      id: client.id,
      displayName: client.displayName,
      formalName: client.formalName,
      phone: client.formattedPhone!,
      email: client.email,
      photoUrl: Math.random() > 0.7 ? `https://example.com/photo-${index}.jpg` : null,
      lastVisit: Math.random() > 0.2 ? new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000) : undefined,
      totalVisits: client.totalVisits,
      totalSpent: client.totalSpent,
      loyaltyLevel: client.loyaltyLevel
    }
  })
}

// =============================================================================
// EDGE CASE DATA GENERATORS
// =============================================================================

/**
 * Generate edge case client data for boundary testing
 */
export const createEdgeCaseClients = () => {
  return {
    // Very long names
    longName: createMockClient({
      familyName: '非常に長い苗字の例として使用するためのテストデータ',
      givenName: '非常に長い名前の例として使用するためのテストデータの個人名',
      formalName: '非常に長い苗字の例として使用するためのテストデータ 非常に長い名前の例として使用するためのテストデータの個人名 様'
    }),
    
    // Special characters in names
    specialCharacters: createMockClient({
      familyName: '小鳥遊', // Complex kanji
      givenName: '美々',
      notes: '特殊文字：①②③・※★☆♪♫'
    }),
    
    // Minimal data
    minimal: createMockClient({
      email: undefined,
      lineId: undefined,
      birthday: undefined,
      notes: undefined,
      preferences: {
        allergies: [],
        skinSensitivities: [],
        preferredServices: [],
        preferredStaff: [],
        communicationPreference: 'phone',
        appointmentReminders: false,
        marketingConsent: false,
        photoConsent: false
      }
    }),
    
    // Maximum visits and spending
    heavyUser: createMockClient({
      totalVisits: 500,
      totalSpent: 2000000, // 2 million yen
      loyaltyLevel: 'vip'
    }),
    
    // Very old customer (for age calculation edge cases)
    elderly: createMockClient({
      birthday: new Date('1930-01-01'),
      age: new Date().getFullYear() - 1930
    }),
    
    // Recently registered
    newCustomer: createMockClient({
      totalVisits: 0,
      totalSpent: 0,
      loyaltyLevel: 'new',
      createdAt: new Date(),
      updatedAt: new Date()
    })
  }
}

// =============================================================================
// MULTI-TENANT TEST DATA
// =============================================================================

/**
 * Generate multi-tenant test data
 */
export const createMultiTenantTestData = () => {
  const salons = ['salon-a', 'salon-b', 'salon-c']
  
  return salons.reduce((acc, salonId) => {
    acc[salonId] = generateLargeClientDataset(20, salonId)
    return acc
  }, {} as Record<string, BusinessClient[]>)
}

// =============================================================================
// MOCK RESPONSE GENERATORS
// =============================================================================

/**
 * Create mock search result
 */
export const createMockSearchResult = (
  clients: ClientListItem[], 
  query: string,
  total?: number
): SearchResult<ClientListItem> => ({
  data: clients,
  total: total || clients.length,
  hasMore: clients.length < (total || clients.length),
  query,
  searchTime: Date.now()
})

/**
 * Create mock paginated result
 */
export const createMockPaginatedResult = <T>(
  data: T[],
  page: number,
  limit: number,
  total?: number
): PaginatedResult<T> => {
  const actualTotal = total || data.length
  return {
    data,
    pagination: {
      page,
      limit,
      total: actualTotal,
      totalPages: Math.ceil(actualTotal / limit),
      hasMore: (page + 1) * limit < actualTotal
    }
  }
}

/**
 * Create mock operation result
 */
export const createMockOperationResult = <T>(
  success: boolean,
  data?: T,
  error?: string
): OperationResult<T> => ({
  success,
  data,
  error
})

// =============================================================================
// TEST SETUP UTILITIES
// =============================================================================

/**
 * Create test query client with optimized settings
 */
export const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      gcTime: 0, // No garbage collection delay
      staleTime: 0 // Always consider data stale
    },
    mutations: {
      retry: false
    }
  }
})

/**
 * Test wrapper component with all providers
 */
export const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => 
  React.createElement(QueryClientProvider, { client: createTestQueryClient() },
    React.createElement(NavigationContainer, {}, children)
  )

/**
 * Performance test wrapper
 */
export const PerformanceTestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => 
  React.createElement(QueryClientProvider, { client: createTestQueryClient() }, children)

// =============================================================================
// CULTURAL COMPLIANCE TEST HELPERS
// =============================================================================

/**
 * Validate client data for cultural compliance
 */
export const validateClientCulturalCompliance = (client: BusinessClient): string[] => {
  const violations: string[] = []

  // Check for お客様 usage in any text fields
  const textFields = [client.notes]
  textFields.forEach(field => {
    if (field && (field.includes('顧客') || field.includes('customer') || field.includes('user'))) {
      violations.push('Forbidden customer terminology found')
    }
  })

  // Check name formatting
  const expectedFormalName = formatCustomerName(client.familyName, client.givenName)
  if (client.formalName !== expectedFormalName) {
    violations.push(`Incorrect name formatting: expected "${expectedFormalName}", got "${client.formalName}"`)
  }

  // Check phone formatting
  const expectedPhone = formatJapanesePhone(client.phone)
  if (client.formattedPhone !== expectedPhone) {
    violations.push(`Incorrect phone formatting: expected "${expectedPhone}", got "${client.formattedPhone}"`)
  }

  return violations
}

// =============================================================================
// PERFORMANCE TESTING UTILITIES
// =============================================================================

/**
 * Performance measurement utility
 */
export class PerformanceMeasurement {
  private startTime: number = 0
  private measurements: Record<string, number[]> = {}

  start(label: string): void {
    this.startTime = performance.now()
  }

  end(label: string): number {
    const duration = performance.now() - this.startTime
    
    if (!this.measurements[label]) {
      this.measurements[label] = []
    }
    this.measurements[label].push(duration)
    
    return duration
  }

  getAverage(label: string): number {
    const measurements = this.measurements[label] || []
    return measurements.reduce((sum, time) => sum + time, 0) / measurements.length
  }

  getMax(label: string): number {
    const measurements = this.measurements[label] || []
    return Math.max(...measurements)
  }

  getMin(label: string): number {
    const measurements = this.measurements[label] || []
    return Math.min(...measurements)
  }

  reset(): void {
    this.measurements = {}
  }
}

/**
 * Memory usage tracker (simplified for test environment)
 */
export class MemoryTracker {
  private snapshots: Array<{ label: string; timestamp: number; size: number }> = []

  snapshot(label: string): void {
    this.snapshots.push({
      label,
      timestamp: Date.now(),
      size: this.getCurrentMemoryUsage()
    })
  }

  getDelta(startLabel: string, endLabel: string): number {
    const start = this.snapshots.find(s => s.label === startLabel)
    const end = this.snapshots.find(s => s.label === endLabel)
    
    if (!start || !end) return 0
    
    return end.size - start.size
  }

  private getCurrentMemoryUsage(): number {
    // Simplified memory usage approximation for testing
    if (typeof process !== 'undefined' && process.memoryUsage) {
      return process.memoryUsage().heapUsed / 1024 / 1024 // MB
    }
    return 0
  }

  reset(): void {
    this.snapshots = []
  }
}

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  // Data factories
  createMockClient,
  createMockClientFormData,
  generateLargeClientDataset,
  generateClientListItems,
  
  // Edge cases
  createEdgeCaseClients,
  
  // Multi-tenant
  createMultiTenantTestData,
  
  // Mock responses
  createMockSearchResult,
  createMockPaginatedResult,
  createMockOperationResult,
  
  // Test utilities
  TestWrapper,
  PerformanceTestWrapper,
  createTestQueryClient,
  
  // Cultural compliance
  validateClientCulturalCompliance,
  
  // Performance
  PerformanceMeasurement,
  MemoryTracker,
  
  // Name generators
  JAPANESE_NAMES,
  generateJapanesePhoneNumber,
  generateJapaneseAddress,
  generateJapaneseEmail
}

// Type exports for external use
export type {
  BusinessClient,
  ClientFormData,
  ClientListItem,
  SearchResult,
  PaginatedResult,
  OperationResult
}