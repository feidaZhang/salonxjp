import React from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import userEvent from '@testing-library/user-event'
import type {
  BSMMockUser,
  BSMPerformanceResult,
  BSMPerformanceTarget,
  CulturalComplianceResult
} from '@/types'
// Create test query client with no retry for faster tests
export function _createTestQueryClient():  QueryClient {
  return new QueryClient({
    defaultOptions, _cacheTime:  0, _staleTime:  0, _}, mutations:  {
        retry, _}, _}, _})
}

// Types for test user object (backward compatibility)
type TestUser = BSMMockUser

// Provider wrapper for tests with all necessary context
interface _ProvidersProps {
  children:  React.ReactNode
  queryClient?, _queryClient, _user }:  ProvidersProps)) => {
    if (user) {
      // Mock user session for tests
      ;(global as unknown as { mockUser:  TestUser }).mockUser = user
    }
  }, _[user])
  
  return (
    <QueryClientProvider client = {client}>
      <div data-testid, 'wrapper'> {
  queryClient?: QueryClient
  user?, _options:  CustomRenderOptions = {}
) {
  const { queryClient, _user:  _mockUser, _...renderOptions:  _...renderOptions} = options
  
  const _Wrapper = ({ children }) => (_<TestProviders queryClient={queryClient} user={mockUser}>{children}</TestProviders>
  )

  const _queryClientInstance = queryClient || createTestQueryClient()

  return {
    user:  userEvent.setup(), _queryClient:  queryClientInstance, _...render(ui, { wrapper:  Wrapper, _...renderOptions }), _}
}

// Mock data generators for Japanese salon context
export const _mockSalonData = {
  staff:  {
    id, _familyName:  '田中', _givenName:  '美容', _role:  'stylist' as const, _commissionRate:  40, _salonId:  'salon-1', _displayName:  '田中 美容 様', _}, client:  {
    id, _familyName:  '佐藤', _givenName:  '花子', _salonId:  'salon-1', _displayName:  '佐藤 花子 様', _phone:  '090-1234-5678', _}, appointment:  {
    id, _clientId:  'client-1', _staffId:  'staff-1', _salonId:  'salon-1', _startTime:  new Date('2024-12-05T10, _endTime:  new Date('2024-12-05T11, _serviceId:  'service-1', _status:  'confirmed' as const, _}, service:  {
    id, _name:  'カット', _price:  5000, _duration:  60, _salonId:  'salon-1', _displayPrice:  '¥5, _000 (税込)', _}, _}
// Performance measurement utilities with BSM compliance
export function measurePerformance<T>(fn:  () => T): BSMPerformanceResult<T> {
  const _start = performance.now()
  const _memoryBefore = process.memoryUsage().heapUsed
  const _result = fn()
  const _duration = performance.now() - start
  const _memoryAfter = process.memoryUsage().heapUsed
  const _memoryUsage = memoryAfter - memoryBefore

  const target:  BSMPerformanceTarget = {
    maxExecutionTime, _// 100ms for UI interactions
    maxApiResponse:  200, _// 200ms for API responses
    maxRenderTime:  100, _// 100ms for render operations
    maxMemoryUsage:  1024 * 1024 * 5  // 5MB reasonable limit
  }

  return { 
    result, _duration, _memoryUsage, _targetMet:  duration <= target.maxExecutionTime && memoryUsage <= target.maxMemoryUsage, _target
  }
}

export async function measureAsyncPerformance<T>(
  fn:  () => Promise<T>
): Promise<BSMPerformanceResult<T>> {
  const _start = performance.now()
  const _memoryBefore = process.memoryUsage().heapUsed
  const _result = await fn()
  const _duration = performance.now() - start
  const _memoryAfter = process.memoryUsage().heapUsed
  const _memoryUsage = memoryAfter - memoryBefore

  const target:  BSMPerformanceTarget = {
    maxExecutionTime, _// 2s for async operations
    maxApiResponse:  200, _// 200ms for API responses
    maxRenderTime:  100, _// 100ms for render operations
    maxMemoryUsage:  1024 * 1024 * 10  // 10MB for async operations
  }

  return { 
    result, _duration, _memoryUsage, _targetMet:  duration <= target.maxExecutionTime && memoryUsage <= target.maxMemoryUsage, _target
  }
}

// Cultural compliance validation utilities
export const _JAPANESE_TERMS = {
  customer:  'お客様', _staff:  'スタッフ', _taxIncluded:  '税込', _currency:  '¥', _loading:  '読み込み中', _error:  '申し訳ございません', _forbidden:  ['customer', 'client', 'user', 'guest', '顧客'], _} as const
export function _validateJapaneseCompliance(text:  string), 'gi')
    let match
    while ((match =  regex.exec(text)) !, _location:  match.index, _severity:  'error'
      })
      recommendations.push({
        original, _suggested:  'お客様', _reason:  'Use proper Japanese business terminology'
      })
    }
  })
  
  // Check for proper currency format
  const _currencyRegex = /¥[\d, _]+/g
  const _currencyMatches =  text.match(currencyRegex)
  if (currencyMatches) {
    currencyMatches.forEach(match , _]/g, ''))
      if (!match.includes(', ') && amount >= 1000) {
        violations.push({
          term:  match, _location:  text.indexOf(match), _severity:  'warning'
        })
        recommendations.push({
          original, _suggested:  `¥${amount.toLocaleString('ja-JP')}`, _reason:  'Use comma formatting for amounts ≥1000'
        })
      }
    })
  }
  
  return {
    isCompliant, _violations, _recommendations, _score:  violations.length === 0 ? 100 , _100 - (violations.length * 10)), categories:  {
      terminology, _formatting:  violations.filter(v => v.term.includes('¥')).length === 0, _keigo:  true, _// Basic validation - could be enhanced
      businessContext:  true
    }
  }
}

// Business logic validation utilities
export function _validateStaffRole(role, 'manager', 'stylist', 'assistant']
  return validRoles.includes(role)
}

export function _canAccessResource(userRole:  string, _requiredRole:  string), _manager:  3, _stylist:  2, _assistant:  1, _}
  
  const _userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy]
  const _requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy]
  
  // Return false if either role is invalid
  if (userLevel === undefined || requiredLevel === undefined) {
    return false
  }
  
  return userLevel >= requiredLevel
}

export function _calculateCommission(
  transaction:  { serviceAmount, _commissionRate:  number
), _givenName:  string)) => SupabaseQueryBuilder>
  insert: jest.MockedFunction<(data:  unknown) => SupabaseQueryBuilder>
  update: jest.MockedFunction<(data:  unknown) => SupabaseQueryBuilder>
  delete: jest.MockedFunction<() => SupabaseQueryBuilder>
  eq: jest.MockedFunction<(column:  string, _value:  unknown) => SupabaseQueryBuilder>
  neq: jest.MockedFunction<(column:  string, _value:  unknown) => SupabaseQueryBuilder>
  gt: jest.MockedFunction<(column:  string, _value:  unknown) => SupabaseQueryBuilder>
  gte: jest.MockedFunction<(column:  string, _value:  unknown) => SupabaseQueryBuilder>
  lt: jest.MockedFunction<(column:  string, _value:  unknown) => SupabaseQueryBuilder>
  lte: jest.MockedFunction<(column:  string, _value:  unknown) => SupabaseQueryBuilder>
  like: jest.MockedFunction<(column:  string, _pattern:  string) => SupabaseQueryBuilder>
  ilike: jest.MockedFunction<(column:  string, _pattern:  string) => SupabaseQueryBuilder>
  in: jest.MockedFunction<(column:  string, _values:  unknown[]) => SupabaseQueryBuilder>
  filter: jest.MockedFunction<(column:  string, _operator:  string, _value:  unknown) => SupabaseQueryBuilder>
  order: jest.MockedFunction<(column:  string, _options?:  { ascending?) => SupabaseQueryBuilder>
  range: jest.MockedFunction<(from:  number, _to:  number) => SupabaseQueryBuilder>
  limit: jest.MockedFunction<(count:  number) => SupabaseQueryBuilder>
  single: jest.MockedFunction<() => Promise<{ data: unknown; error: unknown }>>
  maybeSingle: jest.MockedFunction<() => Promise<{ data: unknown; error: unknown }>>
}

export interface _SupabaseAuthMock {
  getUser: jest.MockedFunction<() => Promise<{ data: { user: unknown }; error: unknown }>>
  getSession: jest.MockedFunction<() => Promise<{ data: { session: unknown }; error: unknown }>>
  signOut: jest.MockedFunction<() => Promise<{ error: unknown }>>
}

export interface SupabaseChannelMock {
  on: jest.MockedFunction<(event:  string, _callback:  (payload) => void) => SupabaseChannelMock>
  subscribe: jest.MockedFunction<() => SupabaseChannelMock>
  unsubscribe: jest.MockedFunction<() => SupabaseChannelMock>
}

export interface _SupabaseClientMock {
  from: jest.MockedFunction<(table:  string) => SupabaseQueryBuilder>
  auth: SupabaseAuthMock
  channel: jest.MockedFunction<(name:  string) => SupabaseChannelMock>
}

export function createSupabaseClientMock():  SupabaseClientMock {
  const queryBuilder, _insert:  jest.fn().mockReturnThis(), _update:  jest.fn().mockReturnThis(), _delete:  jest.fn().mockReturnThis(), _eq:  jest.fn().mockReturnThis(), _neq:  jest.fn().mockReturnThis(), _gt:  jest.fn().mockReturnThis(), _gte:  jest.fn().mockReturnThis(), _lt:  jest.fn().mockReturnThis(), _lte:  jest.fn().mockReturnThis(), _like:  jest.fn().mockReturnThis(), _ilike:  jest.fn().mockReturnThis(), _in:  jest.fn().mockReturnThis(), _filter:  jest.fn().mockReturnThis(), _order:  jest.fn().mockReturnThis(), _range:  jest.fn().mockReturnThis(), _limit:  jest.fn().mockReturnThis(), _single:  jest.fn().mockResolvedValue({ data, _error:  null }), _maybeSingle:  jest.fn().mockResolvedValue({ data, _error:  null }), _}

  return {
    from:  jest.fn().mockReturnValue(queryBuilder), auth:  {
      getUser, _error:  null }), _getSession:  jest.fn().mockResolvedValue({ data, _error:  null }), _signOut:  jest.fn().mockResolvedValue({ error, _}, _channel:  jest.fn().mockReturnValue({
      on, _subscribe:  jest.fn().mockReturnThis(), _unsubscribe:  jest.fn().mockReturnThis(), _}), _}
}

// Mock user session for authentication tests
export function _mockUserSession(user:  TestUser | null), _error:  null
    }), _getSession:  jest.fn().mockResolvedValue({
      data, _error:  null
    }), _signOut:  jest.fn().mockResolvedValue({ error, _() => ({
    getUser:  jest.fn().mockResolvedValue(user), _createClient:  jest.fn().mockReturnValue(createSupabaseClientMock())
  }))

  // Mock the client-side createClient function
  jest.doMock('@/lib/supabase/client', _() => ({
    createClient: jest.fn().mockReturnValue({
      ...createSupabaseClientMock(),
      auth: mockAuth
    })
  }))

  return mockAuth
}

// Re-export commonly used testing utilities
export * from '@testing-library/react'
export { userEvent }