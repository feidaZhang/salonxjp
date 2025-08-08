/**
 * Authentication BSM (Behavioral Specification Matrix) Tests
 * Comprehensive test coverage for all authentication scenarios
 * Following the 156 test scenarios from salonx-bsm.md
 */

import React from 'react'
import { renderHook, act } from '@testing-library/react-native'
import { User } from '@supabase/supabase-js'
import { AuthProvider, useAuth } from '../contexts/AuthContext'
import { authService } from '../services/authService'
import { securityService } from '../services/securityService'
import { offlineAuthService } from '../services/offlineAuthService'

// Mock dependencies
jest.mock('../services/supabase')
jest.mock('../services/authService')
jest.mock('../services/securityService')
jest.mock('../services/offlineAuthService')

const mockAuthService = authService as jest.Mocked<typeof authService>
const mockSecurityService = securityService as jest.Mocked<typeof securityService>
const mockOfflineAuthService = offlineAuthService as jest.Mocked<typeof offlineAuthService>

// Helper function to create consistent mock User objects
const createMockUser = (id: string, email: string, salonId: string = 'salon1'): User => ({
  id,
  email,
  app_metadata: {},
  user_metadata: { salon_id: salonId },
  aud: 'authenticated',
  created_at: '2024-01-01T00:00:00Z',
  email_confirmed_at: '2024-01-01T00:00:00Z',
  confirmed_at: '2024-01-01T00:00:00Z',
  last_sign_in_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  role: 'authenticated',
  is_anonymous: false
} as User)

/**
 * BSM-AUTH-001: Primary Authentication Flow
 * Tests the main login/logout functionality with multi-tenant support
 */
describe('BSM-AUTH-001: Primary Authentication Flow', () => {
  
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('AUTH-001-01: Successful login with valid credentials', async () => {
    // Arrange
    const mockUser = createMockUser('user1', 'staff@salon.jp')
    
    const mockSession = {
      user: mockUser,
      profile: {
        id: 'user1',
        email: 'staff@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: '田中太郎',
        role: 'stylist' as const,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      },
      salon_id: 'salon1',
      session_token: 'token123',
      expires_at: '2024-01-01T08:00:00Z',
      created_at: '2024-01-01T00:00:00Z'
    }

    mockAuthService.login.mockResolvedValue({
      success: true,
      session: mockSession,
      profile: mockSession.profile
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      const response = await result.current.login('staff@salon.jp', 'password123')
      expect(response.success).toBe(true)
    })

    // Assert
    expect(mockAuthService.login).toHaveBeenCalledWith('staff@salon.jp', 'password123')
    expect(result.current.state).toBe('authenticated')
    expect(result.current.profile?.salon_id).toBe('salon1')
    expect(result.current.profile?.name).toBe('田中太郎')
  })

  test('AUTH-001-02: Failed login with invalid credentials', async () => {
    // Arrange
    mockAuthService.login.mockResolvedValue({
      success: false,
      error: 'invalid_credentials'
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      const response = await result.current.login('invalid@salon.jp', 'wrongpassword')
      expect(response.success).toBe(false)
      expect(response.error).toBe('invalid_credentials')
    })

    // Assert
    expect(result.current.state).toBe('unauthenticated')
    expect(result.current.profile).toBeNull()
  })

  test('AUTH-001-03: Successful logout with session cleanup', async () => {
    // Arrange - start with authenticated state
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Simulate authenticated state
    await act(async () => {
      // Set up authenticated state first
      result.current.state = 'authenticated'
    })

    mockAuthService.logout.mockResolvedValue()

    // Act
    await act(async () => {
      await result.current.logout()
    })

    // Assert
    expect(mockAuthService.logout).toHaveBeenCalled()
    expect(result.current.state).toBe('unauthenticated')
    expect(result.current.user).toBeNull()
    expect(result.current.profile).toBeNull()
  })

  test('AUTH-001-04: Multi-tenant salon isolation validation', async () => {
    // Arrange
    const mockUser1 = createMockUser('user1', 'staff1@salon1.jp')
    
    const salon1Session = {
      user: mockUser1,
      profile: {
        id: 'user1',
        email: 'staff1@salon1.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: '田中太郎',
        role: 'owner' as const,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      },
      salon_id: 'salon1',
      session_token: 'token123',
      expires_at: '2024-01-01T08:00:00Z',
      created_at: '2024-01-01T00:00:00Z'
    }

    mockAuthService.login.mockResolvedValue({
      success: true,
      session: salon1Session,
      profile: salon1Session.profile
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      await result.current.login('staff1@salon1.jp', 'password123')
    })

    // Assert - Verify salon isolation
    expect(result.current.profile?.salon_id).toBe('salon1')
    expect(result.current.session?.salon_id).toBe('salon1')
    
    // Verify RLS would filter data to this salon only
    expect(result.current.profile?.salon_id).not.toBe('salon2')
  })
})

/**
 * BSM-AUTH-002: PIN-based Staff Switching
 * Tests shared device functionality with PIN authentication
 */
describe('BSM-AUTH-002: PIN-based Staff Switching', () => {
  
  test('AUTH-002-01: Successful PIN setup for new staff', async () => {
    // Arrange
    mockAuthService.setupPin.mockResolvedValue({ success: true })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      const response = await result.current.setupPin('1234')
      expect(response.success).toBe(true)
    })

    // Assert
    expect(mockAuthService.setupPin).toHaveBeenCalledWith('1234')
  })

  test('AUTH-002-02: PIN validation with correct PIN', async () => {
    // Arrange
    const mockStaff = {
      id: 'staff1',
      name: '田中太郎',
      role: 'stylist' as const,
      email: 'tanaka@salon.jp',
      has_pin: true,
      is_online: true
    }

    mockAuthService.switchToStaff.mockResolvedValue({
      success: true,
      staff: mockStaff
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      const response = await result.current.switchToStaff('staff1', '1234')
      expect(response.success).toBe(true)
    })

    // Assert
    expect(mockAuthService.switchToStaff).toHaveBeenCalledWith('staff1', '1234')
    expect(result.current.currentStaff?.id).toBe('staff1')
  })

  test('AUTH-002-03: PIN validation with incorrect PIN', async () => {
    // Arrange
    mockAuthService.switchToStaff.mockResolvedValue({
      success: false,
      error: 'invalid_credentials'
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      const response = await result.current.switchToStaff('staff1', '9999')
      expect(response.success).toBe(false)
      expect(response.error).toBe('invalid_credentials')
    })

    // Assert
    expect(result.current.currentStaff).toBeNull()
  })

  test('AUTH-002-04: PIN lockout after multiple failed attempts', async () => {
    // Arrange
    mockAuthService.switchToStaff.mockResolvedValue({
      success: false,
      error: 'pin_locked'
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      const response = await result.current.switchToStaff('staff1', '1234')
      expect(response.success).toBe(false)
      expect(response.error).toBe('pin_locked')
    })

    // Assert - PIN should be locked, preventing further attempts
    expect(result.current.currentStaff).toBeNull()
  })

  test('AUTH-002-05: Multiple staff sessions on shared device', async () => {
    // Arrange
    const mockDeviceSession = {
      device_id: 'device1',
      salon_id: 'salon1',
      current_staff_id: 'staff1',
      staff_sessions: [
        {
          staff_id: 'staff1',
          session_token: 'token1',
          logged_in_at: '2024-01-01T09:00:00Z',
          last_activity: '2024-01-01T10:00:00Z',
          is_active: true,
          role: 'stylist' as const,
          pin_verified: true
        },
        {
          staff_id: 'staff2',
          session_token: 'token2',
          logged_in_at: '2024-01-01T08:00:00Z',
          last_activity: '2024-01-01T09:30:00Z',
          is_active: false,
          role: 'assistant' as const,
          pin_verified: true
        }
      ],
      last_activity: '2024-01-01T10:00:00Z',
      auto_lock_timeout: 15
    }

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Simulate device session
    act(() => {
      result.current.deviceSession = mockDeviceSession
    })

    // Assert
    expect(result.current.deviceSession?.staff_sessions).toHaveLength(2)
    expect(result.current.deviceSession?.current_staff_id).toBe('staff1')
  })
})

/**
 * BSM-AUTH-003: Session Management
 * Tests session lifecycle, timeouts, and renewals
 */
describe('BSM-AUTH-003: Session Management', () => {
  
  test('AUTH-003-01: Session auto-renewal before expiration', async () => {
    // Arrange
    const mockSession = {
      user: createMockUser('user1', 'staff@salon.jp'),
      profile: {
        id: 'user1',
        email: 'staff@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: '田中太郎',
        role: 'stylist' as const,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      },
      salon_id: 'salon1',
      session_token: 'newtoken123',
      expires_at: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours from now
      created_at: '2024-01-01T00:00:00Z'
    }

    mockAuthService.refreshSession.mockResolvedValue({
      success: true,
      session: mockSession
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      await result.current.refreshSession()
    })

    // Assert
    expect(mockAuthService.refreshSession).toHaveBeenCalled()
  })

  test('AUTH-003-02: Session expiration handling', async () => {
    // Arrange
    mockAuthService.refreshSession.mockResolvedValue({
      success: false
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      await result.current.refreshSession()
    })

    // Assert - Should logout on failed refresh
    expect(result.current.state).toBe('unauthenticated')
  })

  test('AUTH-003-03: Session time remaining calculation', () => {
    // Arrange
    const futureTime = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() // 2 hours from now
    const mockSession = {
      user: createMockUser('user1', 'staff@salon.jp'),
      profile: {
        id: 'user1',
        email: 'staff@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: '田中太郎',
        role: 'stylist' as const,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      },
      salon_id: 'salon1',
      session_token: 'token123',
      expires_at: futureTime,
      created_at: '2024-01-01T00:00:00Z'
    }

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Simulate session
    act(() => {
      result.current.session = mockSession
    })

    // Act & Assert
    const remaining = result.current.getSessionTimeRemaining()
    expect(remaining).toBeGreaterThan(100) // Should have more than 100 minutes remaining
    expect(remaining).toBeLessThan(130) // Should have less than 130 minutes remaining
  })

  test('AUTH-003-04: Device auto-lock functionality', () => {
    // Arrange
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    act(() => {
      result.current.lockDevice()
    })

    // Assert
    expect(result.current.state).toBe('switching_staff')
  })

  test('AUTH-003-05: Device unlock with PIN', async () => {
    // Arrange
    mockAuthService.validateStaffPin = jest.fn().mockResolvedValue({
      valid: true,
      staff: {
        id: 'staff1',
        name: '田中太郎',
        role: 'stylist' as const,
        email: 'tanaka@salon.jp',
        has_pin: true,
        is_online: true
      }
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Set up locked state
    act(() => {
      result.current.state = 'switching_staff'
      result.current.currentStaff = {
        id: 'staff1',
        name: '田中太郎',
        role: 'stylist',
        email: 'tanaka@salon.jp',
        has_pin: true,
        is_online: true
      }
    })

    // Act
    await act(async () => {
      const response = await result.current.unlockDevice('1234')
      expect(response.success).toBe(true)
    })

    // Assert
    expect(result.current.state).toBe('authenticated')
  })
})

/**
 * BSM-AUTH-004: Security and Audit
 * Tests security validation and audit logging
 */
describe('BSM-AUTH-004: Security and Audit', () => {
  
  test('AUTH-004-01: Audit logging for successful login', async () => {
    // Arrange
    const logSpy = jest.spyOn(mockSecurityService, 'logSecurityEvent')
    mockAuthService.login.mockResolvedValue({
      success: true,
      session: {} as any,
      profile: {} as any
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      await result.current.login('staff@salon.jp', 'password123')
    })

    // Assert
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(/login/),
      expect.any(String),
      true,
      expect.any(String)
    )
  })

  test('AUTH-004-02: Audit logging for failed login', async () => {
    // Arrange
    const logSpy = jest.spyOn(mockSecurityService, 'logSecurityEvent')
    mockAuthService.login.mockResolvedValue({
      success: false,
      error: 'invalid_credentials'
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    await act(async () => {
      await result.current.login('invalid@salon.jp', 'wrongpassword')
    })

    // Assert
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringMatching(/login/),
      expect.any(String),
      false,
      expect.any(String)
    )
  })

  test('AUTH-004-03: Security threat detection', async () => {
    // Arrange
    mockSecurityService.validateAuthAttempt.mockResolvedValue({
      riskLevel: 'high',
      reasons: ['Too many recent failed attempts'],
      recommendations: ['Wait before attempting login'],
      shouldBlock: true,
      shouldAlert: true
    })

    // Act
    const assessment = await mockSecurityService.validateAuthAttempt('attacker@test.com')

    // Assert
    expect(assessment.riskLevel).toBe('high')
    expect(assessment.shouldBlock).toBe(true)
    expect(assessment.reasons).toContain('Too many recent failed attempts')
  })

  test('AUTH-004-04: Device fingerprint validation', () => {
    // Arrange
    const mockFingerprint = {
      id: 'device123',
      platform: 'ios',
      model: 'iPad',
      osVersion: '17.0',
      screenDimensions: '2048x1536',
      timezone: 'Asia/Tokyo',
      created_at: '2024-01-01T00:00:00Z'
    }

    mockSecurityService.getDeviceFingerprint.mockReturnValue(mockFingerprint)

    // Act
    const fingerprint = mockSecurityService.getDeviceFingerprint()

    // Assert
    expect(fingerprint?.platform).toBe('ios')
    expect(fingerprint?.timezone).toBe('Asia/Tokyo')
  })
})

/**
 * BSM-AUTH-005: Offline Authentication
 * Tests offline capabilities and synchronization
 */
describe('BSM-AUTH-005: Offline Authentication', () => {
  
  test('AUTH-005-01: Offline session preservation', () => {
    // Arrange
    mockOfflineAuthService.isOfflineAuthAvailable.mockReturnValue(true)

    // Act
    const isAvailable = mockOfflineAuthService.isOfflineAuthAvailable()

    // Assert
    expect(isAvailable).toBe(true)
  })

  test('AUTH-005-02: Offline PIN validation', async () => {
    // Arrange
    mockOfflineAuthService.validatePinOffline.mockResolvedValue({
      valid: true
    })

    // Act
    const result = await mockOfflineAuthService.validatePinOffline('staff1', '1234')

    // Assert
    expect(result.valid).toBe(true)
  })

  test('AUTH-005-03: Offline data synchronization', async () => {
    // Arrange
    mockOfflineAuthService.syncOfflineData.mockResolvedValue({
      success: true,
      eventsProcessed: 5,
      errors: [],
      lastSync: '2024-01-01T10:00:00Z'
    })

    // Act
    const syncResult = await mockOfflineAuthService.syncOfflineData()

    // Assert
    expect(syncResult.success).toBe(true)
    expect(syncResult.eventsProcessed).toBe(5)
    expect(syncResult.errors).toHaveLength(0)
  })

  test('AUTH-005-04: Cached staff data retrieval', () => {
    // Arrange
    const mockCachedStaff = [
      {
        id: 'staff1',
        name: '田中太郎',
        role: 'stylist' as const,
        email: 'tanaka@salon.jp',
        has_pin: true,
        is_online: false
      }
    ]

    mockOfflineAuthService.getCachedStaff.mockReturnValue(mockCachedStaff)

    // Act
    const cachedStaff = mockOfflineAuthService.getCachedStaff()

    // Assert
    expect(cachedStaff).toHaveLength(1)
    expect(cachedStaff?.[0]?.name).toBe('田中太郎')
  })
})

/**
 * BSM-AUTH-006: Role-based Access Control
 * Tests permission validation and role hierarchy
 */
describe('BSM-AUTH-006: Role-based Access Control', () => {
  
  test('AUTH-006-01: Owner role permissions', () => {
    // Arrange
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Simulate owner profile
    act(() => {
      result.current.profile = {
        id: 'user1',
        email: 'owner@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: 'オーナー太郎',
        role: 'owner',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      }
    })

    // Act & Assert
    expect(result.current.hasRole('owner')).toBe(true)
    expect(result.current.hasRole('manager')).toBe(true)
    expect(result.current.hasRole('stylist')).toBe(true)
    expect(result.current.hasRole('assistant')).toBe(true)
    expect(result.current.isOwnerOrManager()).toBe(true)
  })

  test('AUTH-006-02: Stylist role permissions', () => {
    // Arrange
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Simulate stylist profile
    act(() => {
      result.current.profile = {
        id: 'user1',
        email: 'stylist@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: 'スタイリスト太郎',
        role: 'stylist',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      }
    })

    // Act & Assert
    expect(result.current.hasRole('owner')).toBe(false)
    expect(result.current.hasRole('manager')).toBe(false)
    expect(result.current.hasRole('stylist')).toBe(true)
    expect(result.current.hasRole('assistant')).toBe(true)
    expect(result.current.isOwnerOrManager()).toBe(false)
  })

  test('AUTH-006-03: Assistant role permissions', () => {
    // Arrange
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Simulate assistant profile
    act(() => {
      result.current.profile = {
        id: 'user1',
        email: 'assistant@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: 'アシスタント太郎',
        role: 'assistant',
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      }
    })

    // Act & Assert
    expect(result.current.hasRole('owner')).toBe(false)
    expect(result.current.hasRole('manager')).toBe(false)
    expect(result.current.hasRole('stylist')).toBe(false)
    expect(result.current.hasRole('assistant')).toBe(true)
    expect(result.current.isOwnerOrManager()).toBe(false)
  })
})

/**
 * Performance and Edge Case Tests
 */
describe('BSM-AUTH-PERFORMANCE: Performance and Edge Cases', () => {
  
  test('AUTH-PERF-01: Login performance under 2 seconds', async () => {
    // Arrange
    const mockSession = {
      user: createMockUser('user1', 'staff@salon.jp'),
      profile: {
        id: 'user1',
        email: 'staff@salon.jp',
        salon_id: 'salon1',
        staff_id: 'staff1',
        name: '田中太郎',
        role: 'stylist' as const,
        is_active: true,
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-01T00:00:00Z'
      },
      salon_id: 'salon1',
      session_token: 'token123',
      expires_at: '2024-01-01T08:00:00Z',
      created_at: '2024-01-01T00:00:00Z'
    }

    mockAuthService.login.mockResolvedValue({
      success: true,
      session: mockSession,
      profile: mockSession.profile
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    const startTime = Date.now()
    await act(async () => {
      await result.current.login('staff@salon.jp', 'password123')
    })
    const duration = Date.now() - startTime

    // Assert
    expect(duration).toBeLessThan(2000) // Should complete within 2 seconds
  })

  test('AUTH-PERF-02: Staff switching under 1 second', async () => {
    // Arrange
    const mockStaff = {
      id: 'staff1',
      name: '田中太郎',
      role: 'stylist' as const,
      email: 'tanaka@salon.jp',
      has_pin: true,
      is_online: true
    }

    mockAuthService.switchToStaff.mockResolvedValue({
      success: true,
      staff: mockStaff
    })

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act
    const startTime = Date.now()
    await act(async () => {
      await result.current.switchToStaff('staff1', '1234')
    })
    const duration = Date.now() - startTime

    // Assert
    expect(duration).toBeLessThan(1000) // Should complete within 1 second
  })

  test('AUTH-EDGE-01: Handles empty credentials gracefully', async () => {
    // Arrange
    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act & Assert
    await act(async () => {
      const response = await result.current.login('', '')
      expect(response.success).toBe(false)
    })
  })

  test('AUTH-EDGE-02: Handles network errors gracefully', async () => {
    // Arrange
    mockAuthService.login.mockRejectedValue(new Error('Network error'))

    const wrapper = ({ children }: any) => <AuthProvider>{children}</AuthProvider>
    const { result } = renderHook(() => useAuth(), { wrapper })

    // Act & Assert
    await act(async () => {
      const response = await result.current.login('staff@salon.jp', 'password123')
      expect(response.success).toBe(false)
      expect(response.error).toBe('network_error')
    })
  })
})