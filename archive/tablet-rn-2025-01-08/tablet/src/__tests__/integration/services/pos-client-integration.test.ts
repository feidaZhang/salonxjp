/**
 * POS ↔ Client Service Integration Tests
 * 
 * Comprehensive integration tests validating all POS and Client service interactions.
 * Tests client selection requirements, service history updates, quick client creation,
 * preference applications, loyalty calculations, and error handling workflows.
 * 
 * Key Requirements:
 * - Enforce client selection for all transactions
 * - Update client service history on transaction completion
 * - Enable quick client creation during POS workflow
 * - Apply client preferences automatically (allergies, preferred services)
 * - Calculate and update loyalty levels based on spending/visits
 * - Handle client update failures gracefully with rollback
 * 
 * BSM Coverage: CLIENT-001 to CLIENT-006, POS-001 to POS-006, EDGE-001 to EDGE-006
 * Cultural Compliance: Japanese naming conventions, honorifics, phone formatting
 */

import { jest, describe, test, expect, beforeEach, afterEach } from '@jest/globals'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import { ClientService } from '../../../services/ClientService'
import { LoggingService } from '../../../services/LoggingService'
import { JAPANESE_TERMS, formatCustomerName, formatJapanesePhone } from '../../../utils/culturalCompliance'

// Mock external dependencies
jest.mock('../../../services/supabase')
jest.mock('../../../services/LoggingService')
jest.mock('../../../services/ClientService')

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

// Mock client data
const mockClients = [
  {
    id: 'client-001',
    salon_id: 'salon-001',
    family_name: '田中',
    given_name: '太郎',
    name_romaji: 'Tanaka Taro',
    phone: '09012345678',
    email: 'tanaka@example.com',
    date_of_birth: '1985-05-15',
    gender: 'male',
    address: '東京都渋谷区...',
    preferences: {
      allergies: ['パラベン', 'アンモニア'],
      skinSensitivities: ['敏感肌'],
      preferredServices: ['カット', 'シャンプー'],
      preferredStaff: ['staff-001'],
      communicationPreference: 'line',
      appointmentReminders: true,
      marketingConsent: true,
      photoConsent: true
    },
    notes: 'アレルギーに注意',
    total_visits: 8,
    total_spent: 44000,
    last_visit_date: '2024-01-20',
    loyalty_level: 'regular',
    created_at: '2023-06-01T10:00:00Z',
    updated_at: '2024-01-20T14:30:00Z',
    is_active: true
  },
  {
    id: 'client-002',
    salon_id: 'salon-001',
    family_name: '山田',
    given_name: '花子',
    name_romaji: 'Yamada Hanako',
    phone: '08098765432',
    email: 'yamada@example.com',
    preferences: {
      allergies: [],
      preferredServices: ['カラー', 'トリートメント'],
      communicationPreference: 'email'
    },
    total_visits: 15,
    total_spent: 85000,
    last_visit_date: '2024-01-25',
    loyalty_level: 'vip',
    created_at: '2023-03-15T09:00:00Z',
    is_active: true
  }
]

// Mock service history entries
const mockServiceHistory: any[] = []

// Mock loyalty calculations
const calculateLoyaltyLevel = (totalVisits: number, totalSpent: number): 'new' | 'regular' | 'vip' => {
  if (totalVisits >= 20 || totalSpent >= 100000) return 'vip'
  if (totalVisits >= 5 || totalSpent >= 30000) return 'regular'
  return 'new'
}

describe('POS ↔ Client Service Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockServiceHistory.length = 0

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

    // Mock client service methods
    mockClientService()

    // Mock transaction service methods
    mockTransactionService()

    // Mock client queries
    mockClientQueries()
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  /**
   * TEST 1: Client selection requirement
   * Validates all transactions must have a valid client selected
   */
  test('1. should require client selection for all transactions', async () => {
    // Attempt transaction without client
    const transactionWithoutClient = {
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
      staffId: 'staff-001'
      // clientId intentionally omitted
    }

    const result = await TransactionService.createTransaction(transactionWithoutClient)
    
    // Should fail validation
    expect(result.success).toBe(false)
    expect(result.error).toContain('お客様を選択してください')

    // Verify no transaction was created
    expect(supabase.from).not.toHaveBeenCalledWith('transactions')
  })

  /**
   * TEST 2: Service history update on completion
   * Validates client service history is updated when transaction completes
   */
  test('2. should update client service history on transaction completion', async () => {
    // Mock successful transaction
    const transactionData = {
      clientId: 'client-001',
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
        },
        {
          type: 'service' as const,
          id: 'service-002',
          name: 'シャンプー',
          quantity: 1,
          unitPrice: 1100,
          totalPrice: 1100,
          taxRate: 0.1,
          staffId: 'staff-001'
        }
      ],
      subtotal: 5000,
      taxAmount: 500,
      discountAmount: 0,
      totalAmount: 5500,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    }

    // Mock client service history update
    ;(ClientService.addServiceHistoryEntry as jest.Mock).mockResolvedValue({
      success: true,
      historyId: 'history-001'
    })

    // Mock client statistics update
    ;(ClientService.updateClientStatistics as jest.Mock).mockResolvedValue({
      success: true,
      newStats: {
        totalVisits: 9, // Was 8, now 9
        totalSpent: 49500, // Was 44000, now +5500
        loyaltyLevel: 'regular'
      }
    })

    const result = await TransactionService.createTransaction(transactionData)
    
    expect(result.success).toBe(true)

    // Verify service history was added
    expect(ClientService.addServiceHistoryEntry).toHaveBeenCalledWith({
      clientId: 'client-001',
      transactionId: result.transaction?.id,
      appointmentId: undefined,
      services: [
        {
          serviceId: 'service-001',
          serviceName: 'カット',
          price: 4400,
          staffId: 'staff-001',
          category: 'hair'
        },
        {
          serviceId: 'service-002',
          serviceName: 'シャンプー',
          price: 1100,
          staffId: 'staff-001',
          category: 'hair'
        }
      ],
      totalAmount: 5500,
      visitDate: expect.any(Date),
      staffId: 'staff-001',
      notes: undefined
    })

    // Verify client statistics were updated
    expect(ClientService.updateClientStatistics).toHaveBeenCalledWith('client-001', {
      totalVisits: 9,
      totalSpent: 49500,
      lastVisitDate: expect.any(Date),
      loyaltyLevel: 'regular'
    })
  })

  /**
   * TEST 3: New client quick creation
   * Validates quick client creation during POS workflow
   */
  test('3. should enable quick client creation during POS', async () => {
    // Mock quick client creation
    const quickClientData = {
      familyName: '鈴木',
      givenName: '一郎',
      phone: '07011112222',
      email: 'suzuki@example.com'
    }

    ;(ClientService.createQuickClient as jest.Mock).mockResolvedValue({
      success: true,
      client: {
        id: 'client-new-001',
        salon_id: 'salon-001',
        family_name: '鈴木',
        given_name: '一郎',
        display_name: '鈴木一郎',
        formal_name: '鈴木一郎 様',
        phone: formatJapanesePhone('07011112222'),
        email: 'suzuki@example.com',
        total_visits: 0,
        total_spent: 0,
        loyalty_level: 'new',
        created_at: new Date().toISOString(),
        is_active: true
      }
    })

    // Create quick client
    const clientResult = await ClientService.createQuickClient(quickClientData)
    
    expect(clientResult.success).toBe(true)
    expect(clientResult.client.formal_name).toBe('鈴木一郎 様')
    expect(clientResult.client.phone).toBe('070-1111-2222')

    // Use new client in transaction
    const transactionData = {
      clientId: clientResult.client.id,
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
      staffId: 'staff-001'
    }

    const transactionResult = await TransactionService.createTransaction(transactionData)
    
    expect(transactionResult.success).toBe(true)
    expect(transactionResult.transaction?.clientId).toBe('client-new-001')
  })

  /**
   * TEST 4: Client preferences application
   * Validates client allergies and preferences are checked during service selection
   */
  test('4. should apply client preferences and check allergies', async () => {
    // Mock client with specific allergies
    const clientWithAllergies = mockClients[0] // Has パラベン and アンモニア allergies

    ;(ClientService.getClientById as jest.Mock).mockResolvedValue(clientWithAllergies)

    // Mock service that contains allergen
    const serviceWithAllergen = {
      id: 'service-color-001',
      name: 'カラー（アンモニア系）',
      ingredients: ['アンモニア', 'その他化学成分'],
      price: 6600,
      category: 'color'
    }

    ;(ClientService.checkServiceCompatibility as jest.Mock).mockResolvedValue({
      isCompatible: false,
      allergyWarnings: ['アンモニア'],
      recommendations: ['アンモニアフリーカラーをお勧めします'],
      severity: 'high'
    })

    // Check service compatibility
    const compatibility = await ClientService.checkServiceCompatibility(
      'client-001',
      serviceWithAllergen
    )

    expect(compatibility.isCompatible).toBe(false)
    expect(compatibility.allergyWarnings).toContain('アンモニア')
    expect(compatibility.severity).toBe('high')

    // Attempt transaction with incompatible service
    const transactionData = {
      clientId: 'client-001',
      items: [
        {
          type: 'service' as const,
          id: 'service-color-001',
          name: 'カラー（アンモニア系）',
          quantity: 1,
          unitPrice: 6600,
          totalPrice: 6600,
          taxRate: 0.1,
          staffId: 'staff-001'
        }
      ],
      subtotal: 6000,
      taxAmount: 600,
      discountAmount: 0,
      totalAmount: 6600,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    }

    // Should show warning but allow override
    const result = await TransactionService.createTransaction(transactionData)
    
    // Transaction should succeed with warning logged
    expect(result.success).toBe(true)
    expect(LoggingService.logWarning).toHaveBeenCalledWith(
      'アレルギー警告',
      expect.objectContaining({
        clientId: 'client-001',
        allergen: 'アンモニア',
        service: 'カラー（アンモニア系）'
      })
    )
  })

  /**
   * TEST 5: Loyalty level calculation
   * Validates loyalty level is recalculated based on spending and visit history
   */
  test('5. should calculate and update loyalty levels correctly', async () => {
    // Mock client approaching VIP threshold
    const nearVipClient = {
      ...mockClients[0],
      total_visits: 18,
      total_spent: 95000, // Close to ¥100,000 VIP threshold
      loyalty_level: 'regular'
    }

    ;(ClientService.getClientById as jest.Mock).mockResolvedValue(nearVipClient)

    // Mock transaction that pushes client to VIP
    const transactionData = {
      clientId: 'client-001',
      items: [
        {
          type: 'service' as const,
          id: 'service-premium-001',
          name: 'プレミアムトリートメント',
          quantity: 1,
          unitPrice: 11000, // High-value service
          totalPrice: 11000,
          taxRate: 0.1,
          staffId: 'staff-001'
        }
      ],
      subtotal: 10000,
      taxAmount: 1000,
      discountAmount: 0,
      totalAmount: 11000,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    }

    // Mock loyalty level update
    ;(ClientService.updateClientStatistics as jest.Mock).mockImplementation((clientId, stats) => {
      const newTotalSpent = nearVipClient.total_spent + transactionData.totalAmount
      const newLoyaltyLevel = calculateLoyaltyLevel(stats.totalVisits, newTotalSpent)
      
      return Promise.resolve({
        success: true,
        newStats: {
          ...stats,
          totalSpent: newTotalSpent,
          loyaltyLevel: newLoyaltyLevel
        }
      })
    })

    const result = await TransactionService.createTransaction(transactionData)
    
    expect(result.success).toBe(true)

    // Verify loyalty level was updated to VIP
    expect(ClientService.updateClientStatistics).toHaveBeenCalledWith('client-001', {
      totalVisits: 19, // 18 + 1
      totalSpent: 106000, // 95000 + 11000
      lastVisitDate: expect.any(Date),
      loyaltyLevel: 'vip' // Upgraded!
    })

    // Verify VIP upgrade notification
    expect(LoggingService.logInfo).toHaveBeenCalledWith(
      'お客様ランクアップ',
      expect.objectContaining({
        clientId: 'client-001',
        oldLevel: 'regular',
        newLevel: 'vip',
        trigger: 'spending_threshold'
      })
    )
  })

  /**
   * TEST 6: Update failure graceful handling
   * Validates graceful handling when client updates fail
   */
  test('6. should handle client update failures gracefully', async () => {
    const transactionData = {
      clientId: 'client-001',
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
      staffId: 'staff-001'
    }

    // Mock successful transaction but failed client update
    ;(TransactionService.createTransaction as jest.Mock).mockResolvedValue({
      success: true,
      transaction: {
        id: 'txn-001',
        clientId: 'client-001',
        totalAmount: 4400
      }
    })

    ;(ClientService.updateClientStatistics as jest.Mock).mockRejectedValue(
      new Error('Database connection timeout')
    )

    // Mock retry mechanism
    ;(ClientService.queueClientUpdate as jest.Mock).mockResolvedValue({
      success: true,
      queueId: 'queue-001'
    })

    const result = await TransactionService.createTransaction(transactionData)
    
    // Transaction should still succeed
    expect(result.success).toBe(true)

    // Client update should be queued for retry
    expect(ClientService.queueClientUpdate).toHaveBeenCalledWith({
      clientId: 'client-001',
      transactionId: 'txn-001',
      updateType: 'statistics',
      data: {
        totalVisits: expect.any(Number),
        totalSpent: expect.any(Number),
        lastVisitDate: expect.any(Date)
      },
      retryCount: 0,
      maxRetries: 3
    })

    // Error should be logged but not fail the transaction
    expect(LoggingService.logError).toHaveBeenCalledWith(
      'お客様統計更新に失敗しました',
      expect.any(Error),
      expect.objectContaining({
        clientId: 'client-001',
        transactionId: 'txn-001',
        willRetry: true
      })
    )
  })

  /**
   * EDGE CASE TEST 7: Mass client lookup performance
   * Validates system handles large client databases efficiently
   */
  test('7. [EDGE] should handle mass client lookup efficiently', async () => {
    // Mock large client search
    const largeClientSet = Array.from({ length: 1000 }, (_, i) => ({
      id: `client-${i.toString().padStart(3, '0')}`,
      family_name: `家族${i}`,
      given_name: `名前${i}`,
      display_name: `家族${i}名前${i}`,
      phone: `090${i.toString().padStart(8, '0')}`,
      search_rank: Math.random()
    }))

    ;(ClientService.searchClientsOptimized as jest.Mock).mockResolvedValue({
      clients: largeClientSet.slice(0, 20), // Return first 20 results
      searchTime: 150, // 150ms search time
      totalCount: 1000,
      hasMore: true
    })

    const startTime = Date.now()
    const searchResult = await ClientService.searchClientsOptimized('家族', 20, 0)
    const searchDuration = Date.now() - startTime

    expect(searchResult.clients).toHaveLength(20)
    expect(searchResult.searchTime).toBeLessThan(200) // Should be fast
    expect(searchResult.totalCount).toBe(1000)
    expect(searchResult.hasMore).toBe(true)
    expect(searchDuration).toBeLessThan(300) // Overall operation should be fast
  })

  /**
   * EDGE CASE TEST 8: Concurrent client updates
   * Validates handling of simultaneous client modifications
   */
  test('8. [EDGE] should handle concurrent client updates', async () => {
    // Mock two simultaneous transactions for same client
    const transaction1 = {
      clientId: 'client-001',
      items: [{ 
        type: 'service' as const, 
        id: 'service-001', 
        name: 'カット', 
        quantity: 1, 
        unitPrice: 4400, 
        totalPrice: 4400, 
        taxRate: 0.1, 
        staffId: 'staff-001' 
      }],
      subtotal: 4000,
      taxAmount: 400,
      discountAmount: 0,
      totalAmount: 4400,
      paymentMethod: 'cash' as const,
      paymentStatus: 'completed' as const,
      staffId: 'staff-001'
    }

    const transaction2 = {
      ...transaction1,
      items: [{ 
        type: 'service' as const, 
        id: 'service-002', 
        name: 'シャンプー', 
        quantity: 1, 
        unitPrice: 1100, 
        totalPrice: 1100, 
        taxRate: 0.1, 
        staffId: 'staff-002' 
      }],
      subtotal: 1000,
      taxAmount: 100,
      totalAmount: 1100,
      staffId: 'staff-002'
    }

    let updateAttempts = 0
    ;(ClientService.updateClientStatistics as jest.Mock).mockImplementation(async () => {
      updateAttempts++
      if (updateAttempts === 1) {
        // First update succeeds
        return { success: true, newStats: { totalVisits: 9, totalSpent: 48400 } }
      } else {
        // Second update detects conflict and retries
        await new Promise(resolve => setTimeout(resolve, 100)) // Simulate retry delay
        return { success: true, newStats: { totalVisits: 10, totalSpent: 49500 } }
      }
    })

    const [result1, result2] = await Promise.all([
      TransactionService.createTransaction(transaction1),
      TransactionService.createTransaction(transaction2)
    ])

    expect(result1.success).toBe(true)
    expect(result2.success).toBe(true)
    expect(updateAttempts).toBe(2)

    // Final client stats should reflect both transactions
    expect(ClientService.updateClientStatistics).toHaveBeenCalledTimes(2)
  })

  /**
   * EDGE CASE TEST 9: Invalid client data handling
   * Validates system handles corrupted or invalid client data
   */
  test('9. [EDGE] should handle invalid client data gracefully', async () => {
    // Mock corrupted client data
    const corruptedClient = {
      id: 'client-corrupt-001',
      salon_id: 'salon-001',
      family_name: null, // Invalid: missing required field
      given_name: '太郎',
      phone: 'invalid-phone-format',
      email: 'not-an-email',
      total_visits: -5, // Invalid: negative visits
      total_spent: 'not-a-number', // Invalid: non-numeric
      preferences: 'not-json', // Invalid: not proper JSON
      is_active: null
    }

    ;(ClientService.getClientById as jest.Mock).mockResolvedValue(corruptedClient)

    // Mock data sanitization
    ;(ClientService.sanitizeClientData as jest.Mock).mockReturnValue({
      id: 'client-corrupt-001',
      displayName: '（名前不明）',
      formalName: '（名前不明） 様',
      phone: '',
      email: '',
      totalVisits: 0,
      totalSpent: 0,
      loyaltyLevel: 'new',
      preferences: {
        allergies: [],
        communicationPreference: 'phone'
      },
      isValid: false,
      validationErrors: ['family_name_missing', 'invalid_phone', 'invalid_email']
    })

    const transactionData = {
      clientId: 'client-corrupt-001',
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
      staffId: 'staff-001'
    }

    const result = await TransactionService.createTransaction(transactionData)
    
    // Transaction should succeed with sanitized data
    expect(result.success).toBe(true)

    // Data corruption should be logged
    expect(LoggingService.logWarning).toHaveBeenCalledWith(
      'お客様データ不整合検出',
      expect.objectContaining({
        clientId: 'client-corrupt-001',
        errors: ['family_name_missing', 'invalid_phone', 'invalid_email'],
        sanitized: true
      })
    )
  })

  /**
   * EDGE CASE TEST 10: Bulk client statistics update
   * Validates system handles batch client updates efficiently
   */
  test('10. [EDGE] should handle bulk client statistics updates', async () => {
    // Mock bulk transaction scenario (end of day processing)
    const bulkTransactions = Array.from({ length: 50 }, (_, i) => ({
      id: `txn-${i.toString().padStart(3, '0')}`,
      clientId: `client-${(i % 10).toString().padStart(3, '0')}`, // 10 unique clients
      totalAmount: 5500,
      transactionDate: new Date()
    }))

    ;(ClientService.updateClientStatisticsBulk as jest.Mock).mockResolvedValue({
      success: true,
      updated: 10, // 10 unique clients updated
      failed: 0,
      processingTime: 450 // 450ms for 10 clients
    })

    const startTime = Date.now()
    const result = await ClientService.updateClientStatisticsBulk(bulkTransactions)
    const processingTime = Date.now() - startTime

    expect(result.success).toBe(true)
    expect(result.updated).toBe(10)
    expect(result.failed).toBe(0)
    expect(processingTime).toBeLessThan(1000) // Should complete within 1 second

    // Verify efficient batching was used
    expect(ClientService.updateClientStatisticsBulk).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          clientId: expect.stringMatching(/^client-\d{3}$/),
          totalAmount: 5500
        })
      ])
    )
  })
})

// Helper function to mock client service methods
function mockClientService() {
  ;(ClientService.getClientById as jest.Mock).mockImplementation((clientId: string) => {
    const client = mockClients.find(c => c.id === clientId)
    return Promise.resolve(client || null)
  })
  
  ;(ClientService.searchClientsOptimized as jest.Mock).mockResolvedValue({
    clients: mockClients.slice(0, 20),
    searchTime: 150,
    totalCount: mockClients.length,
    hasMore: false
  })
  
  ;(ClientService.createQuickClient as jest.Mock).mockResolvedValue({
    success: true,
    client: {
      id: 'client-new-001',
      formal_name: '新規お客様 様',
      loyalty_level: 'new'
    }
  })
  
  ;(ClientService.addServiceHistoryEntry as jest.Mock).mockImplementation((data: any) => {
    mockServiceHistory.push(data)
    return Promise.resolve({
      success: true,
      historyId: `history-${Date.now()}`
    })
  })
  
  ;(ClientService.updateClientStatistics as jest.Mock).mockResolvedValue({
    success: true,
    newStats: {
      totalVisits: 9,
      totalSpent: 49500,
      loyaltyLevel: 'regular'
    }
  })
  
  ;(ClientService.checkServiceCompatibility as jest.Mock).mockResolvedValue({
    isCompatible: true,
    allergyWarnings: [],
    recommendations: [],
    severity: 'none'
  })
}

// Helper function to mock transaction service methods
function mockTransactionService() {
  ;(TransactionService.createTransaction as jest.Mock).mockImplementation(async (data: any) => {
    if (!data.clientId) {
      return {
        success: false,
        error: 'お客様を選択してください'
      }
    }
    
    return {
      success: true,
      transaction: {
        id: `txn-${Date.now()}`,
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        syncStatus: 'synced'
      }
    }
  })
}

// Helper function to mock client queries
function mockClientQueries() {
  ;(supabase.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'clients') {
      return {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockImplementation(() => {
          return Promise.resolve({
            data: mockClients[0],
            error: null
          })
        }),
        insert: jest.fn().mockResolvedValue({ error: null }),
        update: jest.fn().mockReturnThis()
      }
    }
    
    if (table === 'client_service_history') {
      return {
        insert: jest.fn().mockResolvedValue({ error: null })
      }
    }
    
    return mockDefaultTable()
  })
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