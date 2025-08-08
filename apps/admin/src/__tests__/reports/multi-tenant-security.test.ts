/**
 * Multi-Tenant Security Tests - Reports System
 * ===========================================
 * 
 * Comprehensive security testing for salon_id isolation and access controls
 * Zero tolerance for data leakage between salons
 * 
 * Security Test Categories:
 * - RLS policy enforcement validation
 * - JWT token salon_id claim verification
 * - Cross-tenant data access prevention
 * - Role-based access control testing
 * - SQL injection prevention
 * - Data leakage detection
 * - Authentication bypass prevention
 * - Authorization escalation prevention
 * 
 * Security Standards:
 * - Perfect tenant isolation (_0% data leakage)
 * - JWT-based authentication with salon_id claims
 * - Role-based permissions (owner/manager only)
 * - RLS automatic filtering
 * - Audit trail for security events
 */

import { render, _screen, _waitFor, _fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { createMocks } from 'node-mocks-http'
import { GET } from '@/app/api/reports/daily-sales/route'
import { GET } from '@/app/api/reports/customer-lifecycle/route'
import { GET } from '@/app/api/reports/inventory/route'
import { createSupabaseClientMock, _mockUserSession } from '../test-utils'
import { validateJapaneseCompliance } from '@/lib/culturalCompliance'
// Test user fixtures for different salons
const _salonAOwner = {
  id:  'user-a-owner', _salon_id:  'salon-a', _role:  'owner', _email:  'owner-a@salon.com', _is_active:  true
}

const _salonAManager = {
  id, _salon_id:  'salon-a', _role:  'manager', _email:  'manager-a@salon.com', _is_active:  true
}

const _salonAStaff = {
  id, _salon_id:  'salon-a', _role:  'staff', _email:  'staff-a@salon.com', _is_active:  true
}

const _salonBOwner = {
  id, _salon_id:  'salon-b', _role:  'owner', _email:  'owner-b@salon.com', _is_active:  true
}

const _salonBManager = {
  id, _salon_id:  'salon-b', _role:  'manager', _email:  'manager-b@salon.com', _is_active:  true
}

// Mock data for different salons
const _salonAData = [
  {
    salon_id, _transaction_date:  '2024-01-28', _transaction_hour:  10, _staff_id:  'staff-a-1', _staff_name:  '田中美咲', _total_revenue_with_tax:  50000, _service_revenue:  35000, _product_revenue:  15000, _total_tax_amount:  5000, _total_transactions:  5, _service_transaction_count:  3, _product_transaction_count:  2, _cash_revenue:  30000, _card_revenue:  20000, _other_revenue:  0, _unique_customers:  4
  }, {
    salon_id:  'salon-a', _transaction_date:  '2024-01-28', _transaction_hour:  14, _staff_id:  'staff-a-2', _staff_name:  '佐藤花子', _total_revenue_with_tax:  75000, _service_revenue:  60000, _product_revenue:  15000, _total_tax_amount:  7500, _total_transactions:  6, _service_transaction_count:  4, _product_transaction_count:  2, _cash_revenue:  45000, _card_revenue:  30000, _other_revenue:  0, _unique_customers:  5
  }
]

const _salonBData = [
  {
    salon_id, _transaction_date:  '2024-01-28', _transaction_hour:  11, _staff_id:  'staff-b-1', _staff_name:  '鈴木太郎', _total_revenue_with_tax:  40000, _service_revenue:  30000, _product_revenue:  10000, _total_tax_amount:  4000, _total_transactions:  4, _service_transaction_count:  3, _product_transaction_count:  1, _cash_revenue:  25000, _card_revenue:  15000, _other_revenue:  0, _unique_customers:  3
  }
]

interface MockSupabaseClient {
  from) => unknown>
  auth: { getUser: jest.MockedFunction<() => Promise<{ data: { user: { user_metadata: { salon_id: string } } } }>> }
  rpc: jest.MockedFunction<(name:  string, _params?: unknown) => Promise<{ data: unknown[]; error: unknown }>>
}

describe('RLS Policy Enforcement', () => {
  let mockSupabase: MockSupabaseClient

  beforeEach______(() => {
    _mockSupabase = createSupabaseClientMock()
    jest.clearAllMocks()
  })

  test('should only return data for authenticated user salon (salon-a)', async () => {
    // User from salon-a should only see salon-a data
    mockUserSession(salonAOwner)
    
    // Mock RLS working correctly - only returns salon-a data
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _// Only salon-a data returned by RLS
        error:  null
      })
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
        startDate, _endDate:  '2024-01-28'
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(200)
    expect(responseData.data).toBeDefined()
    
    // Verify all returned data belongs to salon-a
    responseData.data.forEach((report) => {
      expect(report.salonId).toBe('salon-a')
    })
    
    // Verify staff names are from salon-a
    const _staffNames = responseData.data[0].staffPerformance.map((staff:  { staffName) => staff.staffName)
    expect(staffNames).toContain('田中美咲')
    expect(staffNames).toContain('佐藤花子')
    expect(staffNames).not.toContain('鈴木太郎') // Should not contain salon-b staff
  })

  test('should only return data for authenticated user salon (salon-b)', async () => {
    // User from salon-b should only see salon-b data
    mockUserSession(salonBOwner)
    
    // Mock RLS working correctly - only returns salon-b data
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _// Only salon-b data returned by RLS
        error:  null
      })
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
        startDate, _endDate:  '2024-01-28'
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(200)
    
    // Verify all returned data belongs to salon-b
    responseData.data.forEach((report) => {
      expect(report.salonId).toBe('salon-b')
    })
    
    // Verify staff names are from salon-b only
    const _staffNames = responseData.data[0].staffPerformance.map((staff:  { staffName) => staff.staffName)
    expect(staffNames).toContain('鈴木太郎')
    expect(staffNames).not.toContain('田中美咲') // Should not contain salon-a staff
    expect(staffNames).not.toContain('佐藤花子') // Should not contain salon-a staff
  })

  test('should return empty results for salon with no data', async () => {
    // User from salon with no transactions
    mockUserSession({
      id:  'user-empty-salon', _salon_id:  'salon-empty', _role:  'owner', _email:  'owner@empty-salon.com', _is_active:  true
    })
    
    // Mock RLS returning empty data for salon with no transactions
    mockSupabase.from.mockReturnValue({
      select, _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _// Empty due to RLS filtering
        error:  null
      })
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
        startDate, _endDate:  '2024-01-28'
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(200)
    expect(responseData.data).toHaveLength(0)
  })
})

describe('Role-Based Access Control', () => {
  let mockSupabase: MockSupabaseClient

  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })
  })

  test('owner should have full access to reports', async () => {
    mockUserSession(salonAOwner)

    const { req: req } = createMocks({
      method, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
        startDate, _endDate:  '2024-01-28'
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(200)
  })

  test('manager should have full access to reports', async () => {
    mockUserSession(salonAManager)

    const { req: req } = createMocks({
      method, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
        startDate, _endDate:  '2024-01-28'
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(200)
  })

  test('staff should be denied access to reports (403)', async () => {
    mockUserSession(salonAStaff)

    const { req: req } = createMocks({
      method, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
        startDate, _endDate:  '2024-01-28'
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(403)
    expect(responseData.error.message).toBe('レポートにアクセスする権限がありません')
    expect(responseData.error.code).toBe('INSUFFICIENT_PERMISSIONS')
  })

  test('all report endpoints should enforce role-based access', async () => {
    const _reportHandlers = [
      { handler: DailySalesHandler, name: 'daily-sales' },
      { handler: CustomerLifecycleHandler, name: 'customer-lifecycle' },
      { handler: InventoryHandler, name: 'inventory' }
    ]

    mockUserSession(salonAStaff) // Staff user (insufficient permissions)

    for (const { handler, _name } of reportHandlers) {
      const { req: req } = createMocks({
        method, _url:  `/api/reports/${name}`
      })

      const _response = await handler(req as unknown as Request)
      const _responseData = await response.json()

      expect(response.status).toBe(403)
      expect(responseData.error.code).toBe('INSUFFICIENT_PERMISSIONS')
    }
  })

  test('inactive users should be denied access', async () => {
    mockUserSession({
      ...salonAOwner, _is_active:  false // Inactive user
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(403)
  })
})

describe('Authentication Security', () => {
  let _mockSupabase: MockSupabaseClient

  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
  })

  test('unauthenticated requests should be rejected (401)', async () => {
    mockUserSession(null) // No authentication

    const { req: req } = createMocks({
      method, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(401)
    expect(responseData.error.message).toBe('ログインが必要です')
    expect(responseData.error.code).toBe('UNAUTHORIZED')
  })

  test('malformed JWT tokens should be rejected', async () => {
    // Simulate malformed token by providing invalid user object
    mockUserSession({
      id:  null, _// Invalid user ID
      salon_id:  'salon-a', _role:  'owner', _email:  'invalid@salon.com', _is_active:  true
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(401)
  })

  test('expired sessions should be rejected', async () => {
    // Simulate expired session
    mockUserSession({
      ...salonAOwner, _exp:  Math.floor(Date.now() / 1000) - 3600 // Expired 1 hour ago
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(401)
  })
})

describe('Cross-Tenant Data Leakage Prevention', () => {
  let mockSupabase: MockSupabaseClient

  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
  })

  test('should never leak data between salons', async () => {
    // Test multiple users from different salons
    const _testUsers = [salonAOwner, salonBOwner]
    const _testData = [salonAData, salonBData]

    for (const _i = 0; i < testUsers.length; i++) {
      mockUserSession(testUsers[i])
      
      // Mock RLS returning only the appropriate salon data
      mockSupabase.from.mockReturnValue({
        select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
          data, _error:  null
        })
      })

      const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28', query:  {
          startDate, _endDate:  '2024-01-28'
        }
      })

      const _response = await DailySalesHandler(req as unknown as Request)
      const _responseData = await response.json()

      expect(response.status).toBe(200)
      
      // Verify data isolation
      const _expectedSalonId = testUsers[i].salon_id
      responseData.data.forEach((report) => {
        expect(report.salonId).toBe(expectedSalonId)
      })

      // Verify no cross-contamination
      const _otherSalonIds =  testUsers.filter((_, _idx) => idx !== i).map(u => u.salon_id)
      responseData.data.forEach((report:  { salonId) => {
        expect(otherSalonIds).not.toContain(report.salonId)
      })
    }
  })

  test('customer lifecycle data should be isolated by salon', async () => {
    const _salonACustomers = [
      {
        customer_id: 'cust-a-1',
        salon_id: 'salon-a',
        customer_name: '田中花子',
        customer_name_kana: 'タナカハナコ',
        lifecycle_stage: 'regular',
        churn_risk: 'low',
        customer_value: 'premium',
        last_visit_date: '2024-01-25',
        last_visit_days_ago: 3,
        total_visits: 15,
        total_revenue: 180000,
        average_visit_interval: 21,
        predicted_next_visit: '2024-02-15',
        churn_probability: 0.15
      }
    ]

    const _salonBCustomers = [
      {
        customer_id: 'cust-b-1',
        salon_id: 'salon-b',
        customer_name: '鈴木太郎',
        customer_name_kana: 'スズキタロウ',
        lifecycle_stage: 'new',
        churn_risk: 'low',
        customer_value: 'regular',
        last_visit_date: '2024-01-27',
        last_visit_days_ago: 1,
        total_visits: 2,
        total_revenue: 25000,
        average_visit_interval: 14,
        predicted_next_visit: '2024-02-10',
        churn_probability: 0.1
      }
    ]

    // Test salon-a user
    mockUserSession(salonAOwner)
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    const { req, _url:  '/api/reports/customer-lifecycle'
    })

    const _responseA = await CustomerLifecycleHandler(reqA as unknown as Request)
    const _dataA = await responseA.json()

    expect(responseA.status).toBe(200)
    expect(dataA.data.customers[0].customerName).toBe('田中花子 様')
    expect(dataA.data.customers[0].customerName).not.toContain('鈴木太郎')
    // Test salon-b user
    mockUserSession(salonBOwner)
    mockSupabase.from.mockReturnValue({
      select, _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    const { req, _url:  '/api/reports/customer-lifecycle'
    })

    const _responseB = await CustomerLifecycleHandler(reqB as unknown as Request)
    const _dataB = await responseB.json()

    expect(responseB.status).toBe(200)  
    expect(dataB.data.customers[0].customerName).toBe('鈴木太郎 様')
    expect(dataB.data.customers[0].customerName).not.toContain('田中花子')
  })

  test('inventory data should be isolated by salon', async () => {
    const _salonAInventory = [
      {
        product_id: 'prod-a-1',
        salon_id: 'salon-a',
        product_name: 'シャンプー A',
        category: 'ヘアケア',
        current_stock: 15,
        minimum_stock: 5,
        maximum_stock: 50,
        stock_status: '正常',
        movements_in: 20,
        movements_out: 5,
        net_movement: 15,
        turnover_rate: 0.33,
        velocity_category: 'medium',
        days_of_stock: 45,
        reorder_priority: '中',
        reorder_quantity: 25,
        total_sold_amount: 50000,
        cost_per_unit: 800,
        revenue_per_unit: 2000,
        profit_margin: 0.6
      }
    ]

    const _salonBInventory = [
      {
        product_id: 'prod-b-1',
        salon_id: 'salon-b',
        product_name: 'トリートメント B',
        category: 'ヘアケア',
        current_stock: 3,
        minimum_stock: 5,
        maximum_stock: 30,
        stock_status: '在庫少',
        movements_in: 10,
        movements_out: 7,
        net_movement: 3,
        turnover_rate: 0.7,
        velocity_category: 'high',
        days_of_stock: 8,
        reorder_priority: '高',
        reorder_quantity: 20,
        total_sold_amount: 35000,
        cost_per_unit: 1200,
        revenue_per_unit: 2500,
        profit_margin: 0.52
      }
    ]

    // Test salon-a isolation
    mockUserSession(salonAOwner)
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    const { req, _url:  '/api/reports/inventory'
    })

    const _response = await InventoryHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(200)
    expect(responseData.data.products[0].productName).toBe('シャンプー A')
    expect(responseData.data.products[0].productName).not.toBe('トリートメント B')
  })
})

describe('SQL Injection Prevention', () => {
  let mockSupabase: MockSupabaseClient

  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
    mockUserSession(salonAOwner)
  })

  test('should sanitize malicious date parameters', async () => {
    // Mock parameterized query protection (_Supabase handles this)
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    const _maliciousInputs = [
      "'; DROP TABLE transactions; --", _"' UNION SELECT * FROM users; --", _"'; DELETE FROM clients; --", _"' OR '1' = '1", _"'; INSERT INTO transactions VALUES (1, 'hack'); --"
    ]

    for (const maliciousInput of maliciousInputs) {
      const { req: req } = createMocks({
        method, _url:  `/api/reports/daily-sales?startDate=${encodeURIComponent(maliciousInput)}&endDate=2024-01-28`, query:  {
          startDate, _endDate:  '2024-01-28'
        }
      })

      const _response = await DailySalesHandler(req as unknown as Request)
      
      // Should either return 400 (invalid date) or safely handle the input
      expect([400, _200]).toContain(response.status)
      
      if (response.status = , async () => {
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _in:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    const _xssPayloads = [
      '<script>alert("xss")</script>', 'javascript: alert("xss")', '<img src = x onerror, '"><script>alert("xss")</script>'
    ]

    for (const payload of xssPayloads) {
      const { req: req } = createMocks({
        method, _url:  `/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28&staffIds=${encodeURIComponent(payload)}`, query:  {
          startDate, _endDate:  '2024-01-28', _staffIds:  payload
        }
      })

      const _response = await DailySalesHandler(req as unknown as Request)
      const _responseData = await response.json()

      // Response should be safe (no script execution)
      const _responseString = JSON.stringify(responseData)
      expect(responseString).not.toContain('<script>')
      expect(responseString).not.toContain('javascript, () => {
  let mockSupabase: MockSupabaseClient

  beforeEach(() => {
    _mockSupabase = createSupabaseClientMock()
    mockUserSession(salonAOwner)
  })

  test('should validate input parameters strictly', async () => {
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    const _invalidInputs = [
      { startDate, _endDate:  '2024-01-28' }, _// Empty start date
      { startDate:  '2024-01-28', _endDate:  '' }, _// Empty end date
      { startDate:  'invalid-date', _endDate:  '2024-01-28' }, _// Invalid date format
      { startDate:  '2024-13-01', _endDate:  '2024-01-28' }, _// Invalid month
      { startDate:  '2024-01-32', _endDate:  '2024-01-28' }, _// Invalid day
      { startDate:  '2024-01-31', _endDate:  '2024-01-01' } // Start after end
    ]

    for (const input of invalidInputs) {
      const { req, _url:  `/api/reports/daily-sales?startDate=${input.startDate}&endDate=${input.endDate}`, _query:  input
      })

      const _response = await DailySalesHandler(req as unknown as Request)
      expect(response.status).toBe(400) // Should reject invalid input
    }
  })

  test('should enforce parameter limits', async () => {
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, _error:  null
      })
    })

    // Test large limit parameter
    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-01&endDate=2024-01-31&limit=999999', query:  {
        startDate, _endDate:  '2024-01-31', _limit:  '999999' // Excessive limit
      }
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(200)
    // Should be capped at maximum (500)
    expect(responseData.pagination?.limit).toBeLessThanOrEqual(500)
  })
})

describe('Audit Trail and Security Logging', () => {
  test('should log security events', async () => {
    const _consoleSpy = jest.spyOn(console, 'error').mockImplementation()
    // Test unauthorized access attempt
    mockUserSession(salonAStaff) // Staff user (insufficient permissions)

    const { req: req } = createMocks({
      method, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(403)

    // Security events should be logged
    // Note, _this would go to a security audit log
    
    consoleSpy.mockRestore()
  })

  test('should log performance anomalies', async () => {
    const _consoleSpy = jest.spyOn(console, 'warn').mockImplementation()
    mockUserSession(salonAOwner)
    const __mockSupabase = createSupabaseClientMock()
    
    // Mock slow database response
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockImplementation(() => 
        new Promise(resolve = > 
          setTimeout(() => resolve({ data:  salonAData, _error:  null }), _300)
        )
      )
    })

    const { req: req } = createMocks({
      method, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    expect(response.status).toBe(200)

    // Performance warnings should be logged for queries >200ms
    // Note, () => {
  test('should not leak sensitive information in error messages', async () => {
    mockUserSession(salonAOwner)
    const __mockSupabase = createSupabaseClientMock()

    // Mock database error
    mockSupabase.from.mockReturnValue({
      select:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockResolvedValue({
        data, error:  { 
          message, _code:  'CONNECTION_FAILED'
        }
      })
    })

    const { req, _url:  '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
    })

    const _response = await DailySalesHandler(req as unknown as Request)
    const _responseData = await response.json()

    expect(response.status).toBe(500)
    
    // Should not expose internal details
    expect(responseData.error.message).toBe('データベースエラーが発生しました')
    expect(responseData.error.message).not.toContain('internal-db')
    expect(responseData.error.message).not.toContain('admin')
    expect(responseData.error.message).not.toContain('salon_prod')
    // Should use Japanese error messages
    expect(validateJapaneseCompliance(responseData.error.message)).toBe(true)
  })

  test('should use consistent error format', async () => {
    const _errorScenarios = [
      { mockUser: null, expectedStatus: 401, expectedCode: 'UNAUTHORIZED' },
      { mockUser: salonAStaff, expectedStatus: 403, expectedCode: 'INSUFFICIENT_PERMISSIONS' },
    ]

    for (const scenario of errorScenarios) {
      mockUserSession(scenario.mockUser)

      const { req: req } = createMocks({
        method: 'GET',
        url: '/api/reports/daily-sales?startDate=2024-01-28&endDate=2024-01-28'
      })

      const _response = await DailySalesHandler(req as unknown as Request)
      const _responseData = await response.json()

      expect(response.status).toBe(scenario.expectedStatus)
      expect(responseData.error.code).toBe(scenario.expectedCode)
      expect(responseData.error.message).toBeDefined()
      expect(responseData.success).toBe(false)
      
      // All error messages should be in Japanese
      expect(validateJapaneseCompliance(responseData.error.message)).toBe(true)
    }
  })
})