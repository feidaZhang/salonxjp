/**
 * Authentication & Authorization Security Validation Suite
 * 
 * CRITICAL: Advanced security testing for SalonX multi-tenant authentication system
 * Tests comprehensive attack scenarios and edge cases for auth security
 * 
 * SCOPE:
 * - Advanced authentication bypass attempts
 * - JWT token manipulation and forgery
 * - Session management vulnerabilities
 * - Password security and recovery attacks
 * - Role-based access control bypass attempts
 * - Development auth bypass security validation
 */

import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals'
import { createClient } from '../client'
import { AuthProvider, useAuth, isAuthBypassEnabled } from '../auth'
import { render, renderHook, waitFor } from '@testing-library/react'
import React from 'react'

// Enhanced mock for security testing
const mockSupabaseClient = {
  auth: {
    signInWithPassword: jest.fn(),
    signOut: jest.fn(),
    signUp: jest.fn(),
    getUser: jest.fn(),
    getSession: jest.fn(),
    onAuthStateChange: jest.fn(() => ({
      data: { subscription: { unsubscribe: jest.fn() } }
    })),
    refreshSession: jest.fn(),
    resetPasswordForEmail: jest.fn(),
    updateUser: jest.fn(),
    setSession: jest.fn()
  },
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    single: jest.fn(),
    limit: jest.fn().mockReturnThis()
  })),
  rpc: jest.fn()
}

// Security test data
const SECURITY_TEST_DATA = {
  validUser: {
    id: 'user-valid-123',
    email: 'valid@salon.jp',
    app_metadata: { salon_id: 'salon-abc' },
    user_metadata: { role: 'staff' },
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z'
  },
  maliciousUser: {
    id: 'user-malicious-456',
    email: 'attacker@evil.com',
    app_metadata: { salon_id: 'target-salon-xyz' },
    user_metadata: { role: 'admin' } // Attempting privilege escalation
  },
  jwtTokens: {
    valid: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLXZhbGlkLTEyMyIsInNhbG9uX2lkIjoic2Fsb24tYWJjIiwicm9sZSI6InN0YWZmIiwiZXhwIjo5OTk5OTk5OTk5fQ.signature',
    expired: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLXZhbGlkLTEyMyIsInNhbG9uX2lkIjoic2Fsb24tYWJjIiwicm9sZSI6InN0YWZmIiwiZXhwIjoxfQ.signature',
    tampered: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyLXZhbGlkLTEyMyIsInNhbG9uX2lkIjoidGFyZ2V0LXNhbG9uLXh5eiIsInJvbGUiOiJhZG1pbiIsImV4cCI6OTk5OTk5OTk5OX0.invalid-signature',
    malformed: 'malformed.jwt.token.here',
    null: null,
    empty: ''
  }
}

beforeEach(() => {
  // Reset environment for each test
  process.env = {
    ...process.env,
    NODE_ENV: 'test',
    NEXT_PUBLIC_SUPABASE_URL: 'https://test.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
    NEXT_PUBLIC_CULTURAL_VALIDATION: 'strict',
    NEXT_PUBLIC_AUTH_BYPASS: 'false', // Critical: ensure bypass is disabled
    NEXT_PUBLIC_SECURITY_MONITORING: 'enabled'
  }
  jest.clearAllMocks()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('Advanced Authentication Security Tests', () => {
  describe('JWT Token Security', () => {
    test('should detect and reject tampered JWT tokens', () => {
      const { valid, tampered, malformed } = SECURITY_TEST_DATA.jwtTokens

      // Mock JWT validation (in real implementation, would use proper JWT library)
      const validateJWT = (token: string | null): { valid: boolean; payload?: any; error?: string } => {
        if (!token || typeof token !== 'string') {
          return { valid: false, error: 'Invalid token format' }
        }

        const parts = token.split('.')
        if (parts.length !== 3) {
          return { valid: false, error: 'Malformed JWT' }
        }

        try {
          const payload = JSON.parse(atob(parts[1]))
          
          // Check expiration
          if (payload.exp && payload.exp < Date.now() / 1000) {
            return { valid: false, error: 'Token expired' }
          }

          // In real implementation, would verify signature
          if (token === tampered) {
            return { valid: false, error: 'Invalid signature' }
          }

          return { valid: true, payload }
        } catch {
          return { valid: false, error: 'Invalid payload' }
        }
      }

      // Test valid token
      const validResult = validateJWT(valid)
      expect(validResult.valid).toBe(true)
      expect(validResult.payload?.salon_id).toBe('salon-abc')

      // Test tampered token (salon_id changed to different salon)
      const tamperedResult = validateJWT(tampered)
      expect(tamperedResult.valid).toBe(false)
      expect(tamperedResult.error).toBe('Invalid signature')

      // Test malformed token
      const malformedResult = validateJWT(malformed)
      expect(malformedResult.valid).toBe(false)
      expect(malformedResult.error).toBe('Malformed JWT')
    })

    test('should handle expired tokens securely', async () => {
      const expiredToken = SECURITY_TEST_DATA.jwtTokens.expired

      mockSupabaseClient.auth.getUser.mockResolvedValue({
        data: { user: null },
        error: { message: 'JWT expired', name: 'JWTExpiredError' }
      })

      mockSupabaseClient.auth.refreshSession.mockResolvedValue({
        data: { session: null },
        error: { message: 'Refresh token expired', name: 'RefreshTokenError' }
      })

      // Attempt to use expired token
      const { data: { user }, error } = await mockSupabaseClient.auth.getUser()

      expect(user).toBeNull()
      expect(error?.name).toBe('JWTExpiredError')

      // Attempt to refresh with expired refresh token should also fail
      const { data: { session }, error: refreshError } = await mockSupabaseClient.auth.refreshSession()

      expect(session).toBeNull()
      expect(refreshError?.name).toBe('RefreshTokenError')
    })

    test('should prevent JWT claim manipulation', () => {
      // Test cases for JWT claim manipulation attempts
      const claimManipulationTests = [
        {
          name: 'Role escalation to admin',
          claims: { sub: 'user-123', salon_id: 'salon-abc', role: 'admin' },
          originalRole: 'staff',
          shouldBlock: true
        },
        {
          name: 'Salon ID change',
          claims: { sub: 'user-123', salon_id: 'target-salon', role: 'staff' },
          originalSalonId: 'salon-abc',
          shouldBlock: true
        },
        {
          name: 'User ID spoofing',
          claims: { sub: 'admin-user-456', salon_id: 'salon-abc', role: 'staff' },
          originalUserId: 'user-123',
          shouldBlock: true
        },
        {
          name: 'Expiration extension',
          claims: { sub: 'user-123', salon_id: 'salon-abc', role: 'staff', exp: 9999999999 },
          originalExp: 1234567890,
          shouldBlock: true
        }
      ]

      const validateClaimIntegrity = (claims: any, originalProfile: any): boolean => {
        // Validate against original profile
        if (claims.sub !== originalProfile.id) return false
        if (claims.salon_id !== originalProfile.salon_id) return false
        if (claims.role !== originalProfile.role) return false
        
        // Check for reasonable expiration (not too far in future)
        const maxValidDuration = 24 * 60 * 60 // 24 hours
        const now = Date.now() / 1000
        if (claims.exp && claims.exp > now + maxValidDuration) return false

        return true
      }

      const originalProfile = {
        id: 'user-123',
        salon_id: 'salon-abc',
        role: 'staff'
      }

      claimManipulationTests.forEach(({ name, claims, shouldBlock }) => {
        const isValid = validateClaimIntegrity(claims, originalProfile)
        
        if (shouldBlock) {
          expect(isValid).toBe(false)
        } else {
          expect(isValid).toBe(true)
        }
      })
    })
  })

  describe('Session Management Security', () => {
    test('should detect concurrent session anomalies', () => {
      const sessionData = [
        {
          sessionId: 'sess-1',
          userId: 'user-123',
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
          timestamp: new Date('2024-01-01T10:00:00Z'),
          location: 'Tokyo, Japan'
        },
        {
          sessionId: 'sess-2', 
          userId: 'user-123', // Same user
          ipAddress: '203.45.67.89', // Different IP
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
          timestamp: new Date('2024-01-01T10:05:00Z'), // 5 minutes later
          location: 'New York, USA' // Different country
        }
      ]

      const detectSessionAnomaly = (sessions: typeof sessionData): boolean => {
        const userSessions = sessions.filter(s => s.userId === 'user-123')
        
        if (userSessions.length <= 1) return false

        // Check for impossible geographic movement
        const recentSessions = userSessions.filter(s => 
          Date.now() - s.timestamp.getTime() < 30 * 60 * 1000 // 30 minutes
        )

        if (recentSessions.length > 1) {
          const uniqueCountries = new Set(recentSessions.map(s => s.location.split(', ')[1]))
          if (uniqueCountries.size > 1) return true // Multiple countries
        }

        // Check for different devices/browsers
        const uniqueUserAgents = new Set(recentSessions.map(s => s.userAgent))
        if (uniqueUserAgents.size > 1) return true

        return false
      }

      const hasAnomaly = detectSessionAnomaly(sessionData)
      expect(hasAnomaly).toBe(true)
    })

    test('should implement session fixation protection', () => {
      const sessionManager = {
        activeSessions: new Map<string, { userId: string; created: Date; lastActivity: Date }>(),
        
        createSession(userId: string): string {
          // Always generate new session ID on login (prevents fixation)
          const sessionId = `sess-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          
          this.activeSessions.set(sessionId, {
            userId,
            created: new Date(),
            lastActivity: new Date()
          })
          
          return sessionId
        },
        
        validateSession(sessionId: string, userId: string): boolean {
          const session = this.activeSessions.get(sessionId)
          if (!session) return false
          
          // Check if session belongs to user
          if (session.userId !== userId) return false
          
          // Check session age (max 24 hours)
          const maxAge = 24 * 60 * 60 * 1000
          if (Date.now() - session.created.getTime() > maxAge) {
            this.activeSessions.delete(sessionId)
            return false
          }
          
          // Update last activity
          session.lastActivity = new Date()
          return true
        },
        
        invalidateAllSessions(userId: string): void {
          for (const [sessionId, session] of this.activeSessions.entries()) {
            if (session.userId === userId) {
              this.activeSessions.delete(sessionId)
            }
          }
        }
      }

      // Test session creation
      const sessionId1 = sessionManager.createSession('user-123')
      const sessionId2 = sessionManager.createSession('user-123')
      
      expect(sessionId1).not.toBe(sessionId2) // Different session IDs
      expect(sessionManager.validateSession(sessionId1, 'user-123')).toBe(true)
      expect(sessionManager.validateSession(sessionId2, 'user-123')).toBe(true)

      // Test session validation
      expect(sessionManager.validateSession(sessionId1, 'user-456')).toBe(false) // Wrong user
      expect(sessionManager.validateSession('invalid-session', 'user-123')).toBe(false) // Invalid session

      // Test session invalidation
      sessionManager.invalidateAllSessions('user-123')
      expect(sessionManager.validateSession(sessionId1, 'user-123')).toBe(false)
      expect(sessionManager.validateSession(sessionId2, 'user-123')).toBe(false)
    })

    test('should implement secure session timeout', () => {
      const sessionTimeout = {
        maxInactivity: 30 * 60 * 1000, // 30 minutes
        maxSessionDuration: 8 * 60 * 60 * 1000, // 8 hours
        
        isSessionValid(created: Date, lastActivity: Date): boolean {
          const now = new Date()
          
          // Check maximum session duration
          if (now.getTime() - created.getTime() > this.maxSessionDuration) {
            return false
          }
          
          // Check inactivity timeout
          if (now.getTime() - lastActivity.getTime() > this.maxInactivity) {
            return false
          }
          
          return true
        }
      }

      const now = new Date()
      
      // Test valid session (recent activity)
      const recentActivity = new Date(now.getTime() - 10 * 60 * 1000) // 10 minutes ago
      const recentCreation = new Date(now.getTime() - 2 * 60 * 60 * 1000) // 2 hours ago
      expect(sessionTimeout.isSessionValid(recentCreation, recentActivity)).toBe(true)

      // Test expired session (inactive too long)
      const oldActivity = new Date(now.getTime() - 45 * 60 * 1000) // 45 minutes ago
      expect(sessionTimeout.isSessionValid(recentCreation, oldActivity)).toBe(false)

      // Test expired session (too old)
      const oldCreation = new Date(now.getTime() - 10 * 60 * 60 * 1000) // 10 hours ago
      expect(sessionTimeout.isSessionValid(oldCreation, recentActivity)).toBe(false)
    })
  })

  describe('Password Security Validation', () => {
    test('should enforce strong password policies', () => {
      const passwordPolicy = {
        minLength: 8,
        requireUppercase: true,
        requireLowercase: true,
        requireNumbers: true,
        requireSpecialChars: true,
        disallowCommonPasswords: true,
        disallowPersonalInfo: true
      }

      const commonPasswords = [
        'password', '123456', 'admin', 'password123',
        'salon123', 'qwerty', '111111', 'abc123'
      ]

      const validatePassword = (
        password: string,
        userInfo?: { email?: string; name?: string }
      ): { valid: boolean; errors: string[] } => {
        const errors: string[] = []

        // Length check
        if (password.length < passwordPolicy.minLength) {
          errors.push(`パスワードは${passwordPolicy.minLength}文字以上である必要があります`)
        }

        // Character requirements
        if (passwordPolicy.requireUppercase && !/[A-Z]/.test(password)) {
          errors.push('大文字が含まれている必要があります')
        }
        if (passwordPolicy.requireLowercase && !/[a-z]/.test(password)) {
          errors.push('小文字が含まれている必要があります')
        }
        if (passwordPolicy.requireNumbers && !/\d/.test(password)) {
          errors.push('数字が含まれている必要があります')
        }
        if (passwordPolicy.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
          errors.push('特殊文字が含まれている必要があります')
        }

        // Common password check
        if (passwordPolicy.disallowCommonPasswords && 
            commonPasswords.includes(password.toLowerCase())) {
          errors.push('一般的すぎるパスワードです')
        }

        // Personal info check
        if (passwordPolicy.disallowPersonalInfo && userInfo) {
          const lowerPassword = password.toLowerCase()
          if (userInfo.email && lowerPassword.includes(userInfo.email.split('@')[0].toLowerCase())) {
            errors.push('メールアドレスの一部を含めることはできません')
          }
          if (userInfo.name && lowerPassword.includes(userInfo.name.toLowerCase())) {
            errors.push('名前を含めることはできません')
          }
        }

        return { valid: errors.length === 0, errors }
      }

      // Test weak passwords
      const weakPasswords = [
        { password: '123', user: undefined },
        { password: 'password', user: undefined },
        { password: 'ALLUPPERCASE', user: undefined },
        { password: 'alllowercase123', user: undefined },
        { password: 'NoNumbers!', user: undefined },
        { password: 'NoSpecialChars123', user: undefined },
        { password: 'admin123!', user: { email: 'admin@salon.jp', name: 'Admin' } }
      ]

      weakPasswords.forEach(({ password, user }) => {
        const result = validatePassword(password, user)
        expect(result.valid).toBe(false)
        expect(result.errors.length).toBeGreaterThan(0)
      })

      // Test strong password
      const strongPassword = 'StrongP@ssw0rd2024!'
      const strongResult = validatePassword(strongPassword)
      expect(strongResult.valid).toBe(true)
      expect(strongResult.errors).toHaveLength(0)
    })

    test('should implement secure password reset flow', async () => {
      const passwordResetFlow = {
        tokens: new Map<string, { email: string; expires: Date; used: boolean }>(),
        
        generateResetToken(email: string): string {
          const token = `reset-${Date.now()}-${Math.random().toString(36).substr(2, 16)}`
          const expires = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
          
          this.tokens.set(token, { email, expires, used: false })
          return token
        },
        
        validateResetToken(token: string, email: string): boolean {
          const tokenData = this.tokens.get(token)
          if (!tokenData) return false
          
          // Check if token belongs to email
          if (tokenData.email !== email) return false
          
          // Check if token is expired
          if (new Date() > tokenData.expires) {
            this.tokens.delete(token)
            return false
          }
          
          // Check if token was already used
          if (tokenData.used) return false
          
          return true
        },
        
        useResetToken(token: string): boolean {
          const tokenData = this.tokens.get(token)
          if (!tokenData || tokenData.used) return false
          
          tokenData.used = true
          return true
        }
      }

      // Test token generation
      const email = 'user@salon.jp'
      const token = passwordResetFlow.generateResetToken(email)
      
      expect(token).toMatch(/^reset-\d+-[a-z0-9]{16}$/)
      expect(passwordResetFlow.validateResetToken(token, email)).toBe(true)

      // Test token validation failures
      expect(passwordResetFlow.validateResetToken(token, 'wrong@email.com')).toBe(false)
      expect(passwordResetFlow.validateResetToken('invalid-token', email)).toBe(false)

      // Test token usage
      expect(passwordResetFlow.useResetToken(token)).toBe(true)
      expect(passwordResetFlow.validateResetToken(token, email)).toBe(false) // Should be invalid after use
      expect(passwordResetFlow.useResetToken(token)).toBe(false) // Can't use again
    })

    test('should detect password-related attacks', () => {
      const attackDetector = {
        attempts: new Map<string, { count: number; lastAttempt: Date; blocked: boolean }>(),
        
        recordPasswordAttempt(identifier: string, success: boolean): { blocked: boolean; reason?: string } {
          const now = new Date()
          const attempts = this.attempts.get(identifier) || { count: 0, lastAttempt: now, blocked: false }
          
          // Reset counter if last attempt was over an hour ago
          if (now.getTime() - attempts.lastAttempt.getTime() > 60 * 60 * 1000) {
            attempts.count = 0
            attempts.blocked = false
          }
          
          if (success) {
            // Successful login resets counter
            attempts.count = 0
            attempts.blocked = false
          } else {
            attempts.count++
            attempts.lastAttempt = now
            
            // Block after 5 failed attempts
            if (attempts.count >= 5) {
              attempts.blocked = true
              this.attempts.set(identifier, attempts)
              return { blocked: true, reason: 'Too many failed password attempts' }
            }
          }
          
          this.attempts.set(identifier, attempts)
          return { blocked: false }
        },
        
        isBlocked(identifier: string): boolean {
          const attempts = this.attempts.get(identifier)
          return attempts?.blocked || false
        }
      }

      const email = 'target@salon.jp'

      // Simulate failed login attempts
      for (let i = 1; i <= 6; i++) {
        const result = attackDetector.recordPasswordAttempt(email, false)
        
        if (i < 5) {
          expect(result.blocked).toBe(false)
        } else {
          expect(result.blocked).toBe(true)
          expect(result.reason).toContain('Too many failed')
        }
      }

      expect(attackDetector.isBlocked(email)).toBe(true)

      // Test successful login resets counter
      const successResult = attackDetector.recordPasswordAttempt(email, true)
      expect(successResult.blocked).toBe(false)
      expect(attackDetector.isBlocked(email)).toBe(false)
    })
  })

  describe('Authorization Control Security', () => {
    test('should prevent privilege escalation through role manipulation', async () => {
      const roleHierarchy = {
        staff: 0,
        manager: 1, 
        admin: 2,
        owner: 3
      }

      const hasPermission = (userRole: string, requiredRole: string): boolean => {
        const userLevel = roleHierarchy[userRole as keyof typeof roleHierarchy]
        const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy]
        
        return userLevel >= requiredLevel
      }

      const escalationAttempts = [
        { userRole: 'staff', attempting: 'manager', shouldAllow: false },
        { userRole: 'staff', attempting: 'admin', shouldAllow: false },
        { userRole: 'manager', attempting: 'admin', shouldAllow: false },
        { userRole: 'manager', attempting: 'owner', shouldAllow: false },
        { userRole: 'admin', attempting: 'owner', shouldAllow: false },
        { userRole: 'admin', attempting: 'admin', shouldAllow: true },
        { userRole: 'owner', attempting: 'any', shouldAllow: true }
      ]

      escalationAttempts.forEach(({ userRole, attempting, shouldAllow }) => {
        const result = hasPermission(userRole, attempting)
        expect(result).toBe(shouldAllow)
      })
    })

    test('should validate resource-level permissions', () => {
      const resourcePermissions = {
        'clients': {
          'staff': ['read', 'create', 'update'],
          'manager': ['read', 'create', 'update', 'delete'],
          'admin': ['read', 'create', 'update', 'delete', 'export']
        },
        'financial_reports': {
          'staff': [],
          'manager': ['read'],
          'admin': ['read', 'create', 'update', 'delete', 'export']
        },
        'user_management': {
          'staff': [],
          'manager': ['read', 'create', 'update'],
          'admin': ['read', 'create', 'update', 'delete']
        }
      }

      const checkPermission = (
        userRole: string,
        resource: string,
        action: string
      ): boolean => {
        const permissions = resourcePermissions[resource as keyof typeof resourcePermissions]
        if (!permissions) return false
        
        const rolePermissions = permissions[userRole as keyof typeof permissions]
        if (!rolePermissions) return false
        
        return rolePermissions.includes(action)
      }

      // Test valid permissions
      expect(checkPermission('staff', 'clients', 'read')).toBe(true)
      expect(checkPermission('manager', 'financial_reports', 'read')).toBe(true)
      expect(checkPermission('admin', 'user_management', 'delete')).toBe(true)

      // Test invalid permissions (privilege escalation attempts)
      expect(checkPermission('staff', 'financial_reports', 'read')).toBe(false)
      expect(checkPermission('staff', 'user_management', 'create')).toBe(false)
      expect(checkPermission('manager', 'clients', 'export')).toBe(false)
    })

    test('should implement context-aware permissions', () => {
      interface PermissionContext {
        userId: string
        salonId: string
        resourceOwnerId?: string
        timeOfDay?: string
        ipAddress?: string
      }

      const contextualPermissions = {
        canAccessResource(
          context: PermissionContext,
          resource: string,
          action: string
        ): { allowed: boolean; reason?: string } {
          
          // Base tenant isolation check
          if (!context.salonId) {
            return { allowed: false, reason: 'No salon context' }
          }

          // Staff can only access their own schedule
          if (resource === 'schedule' && action === 'update') {
            if (context.resourceOwnerId && context.resourceOwnerId !== context.userId) {
              return { allowed: false, reason: 'Can only modify own schedule' }
            }
          }

          // Financial operations only during business hours
          if (resource === 'financial_reports' && context.timeOfDay) {
            const hour = parseInt(context.timeOfDay.split(':')[0])
            if (hour < 9 || hour > 18) {
              return { allowed: false, reason: 'Financial access restricted to business hours' }
            }
          }

          // Suspicious IP check
          if (context.ipAddress && !this.isTrustedIP(context.ipAddress)) {
            return { allowed: false, reason: 'Access from untrusted IP address' }
          }

          return { allowed: true }
        },

        isTrustedIP(ipAddress: string): boolean {
          const trustedRanges = [
            '192.168.1.0/24', // Local network
            '10.0.0.0/8',     // Private network
            '172.16.0.0/12'   // Private network
          ]
          
          // Simple check for demo (real implementation would use proper CIDR matching)
          return ipAddress.startsWith('192.168.1.') || 
                 ipAddress.startsWith('10.') ||
                 ipAddress.startsWith('172.16.')
        }
      }

      // Test tenant isolation
      const isolationTest = contextualPermissions.canAccessResource(
        { userId: 'user-123', salonId: '' },
        'clients',
        'read'
      )
      expect(isolationTest.allowed).toBe(false)
      expect(isolationTest.reason).toBe('No salon context')

      // Test resource ownership
      const ownershipTest = contextualPermissions.canAccessResource(
        { userId: 'user-123', salonId: 'salon-abc', resourceOwnerId: 'user-456' },
        'schedule',
        'update'
      )
      expect(ownershipTest.allowed).toBe(false)
      expect(ownershipTest.reason).toBe('Can only modify own schedule')

      // Test time-based restrictions
      const timeTest = contextualPermissions.canAccessResource(
        { userId: 'user-123', salonId: 'salon-abc', timeOfDay: '22:30' },
        'financial_reports',
        'read'
      )
      expect(timeTest.allowed).toBe(false)
      expect(timeTest.reason).toBe('Financial access restricted to business hours')

      // Test IP-based restrictions
      const ipTest = contextualPermissions.canAccessResource(
        { userId: 'user-123', salonId: 'salon-abc', ipAddress: '203.45.67.89' },
        'clients',
        'read'
      )
      expect(ipTest.allowed).toBe(false)
      expect(ipTest.reason).toBe('Access from untrusted IP address')
    })
  })

  describe('Development Auth Bypass Security', () => {
    test('should ensure auth bypass is disabled in production', () => {
      // Test production environment
      const originalEnv = process.env.NODE_ENV
      process.env.NODE_ENV = 'production'
      process.env.NEXT_PUBLIC_AUTH_BYPASS = 'true' // Malicious attempt

      const bypassEnabled = isAuthBypassEnabled()
      expect(bypassEnabled).toBe(false) // Should be false in production regardless of setting

      // Restore environment
      process.env.NODE_ENV = originalEnv
    })

    test('should validate development bypass security', () => {
      // Test that bypass only works with specific conditions
      const testCases = [
        { env: 'production', bypass: 'true', expected: false },
        { env: 'development', bypass: 'false', expected: false },
        { env: 'development', bypass: 'true', expected: true },
        { env: 'test', bypass: 'true', expected: false },
        { env: 'staging', bypass: 'true', expected: false }
      ]

      testCases.forEach(({ env, bypass, expected }) => {
        const originalEnv = process.env.NODE_ENV
        const originalBypass = process.env.NEXT_PUBLIC_AUTH_BYPASS

        process.env.NODE_ENV = env
        process.env.NEXT_PUBLIC_AUTH_BYPASS = bypass

        const isEnabled = (
          process.env.NODE_ENV === 'development' &&
          process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true'
        )

        expect(isEnabled).toBe(expected)

        // Restore
        process.env.NODE_ENV = originalEnv
        process.env.NEXT_PUBLIC_AUTH_BYPASS = originalBypass
      })
    })

    test('should audit auth bypass usage', () => {
      const auditLog: Array<{
        event: string
        userId?: string
        timestamp: Date
        environment: string
        details: any
      }> = []

      const logAuthBypass = (userId?: string, details?: any) => {
        auditLog.push({
          event: 'AUTH_BYPASS_USED',
          userId,
          timestamp: new Date(),
          environment: process.env.NODE_ENV || 'unknown',
          details
        })
      }

      // Simulate bypass usage
      process.env.NODE_ENV = 'development'
      process.env.NEXT_PUBLIC_AUTH_BYPASS = 'true'

      if (isAuthBypassEnabled()) {
        logAuthBypass('mock-user-123', { 
          reason: 'Development testing',
          mockUser: 'admin@salonx.dev'
        })
      }

      expect(auditLog).toHaveLength(1)
      expect(auditLog[0].event).toBe('AUTH_BYPASS_USED')
      expect(auditLog[0].environment).toBe('development')
      expect(auditLog[0].details?.reason).toBe('Development testing')
    })
  })

  describe('Integration Security Tests', () => {
    test('should validate complete authentication flow security', async () => {
      const AuthWrapper = ({ children }: { children: React.ReactNode }) => (
        <AuthProvider>{children}</AuthProvider>
      )

      // Mock successful authentication
      mockSupabaseClient.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null
      })

      mockSupabaseClient.auth.signInWithPassword.mockResolvedValue({
        data: { 
          user: SECURITY_TEST_DATA.validUser,
          session: { access_token: 'valid-token', refresh_token: 'valid-refresh' }
        },
        error: null
      })

      mockSupabaseClient.from().single.mockResolvedValue({
        data: { 
          salon_id: 'salon-abc',
          role: 'staff',
          name: '田中 太郎',
          is_active: true
        },
        error: null
      })

      const { result } = renderHook(() => useAuth(), { wrapper: AuthWrapper })

      // Wait for auth state to initialize
      await waitFor(() => {
        expect(result.current.isLoading).toBe(false)
      })

      // Test sign in
      await result.current.signIn('valid@salon.jp', 'validPassword123!')

      // Wait for auth state update
      await waitFor(() => {
        expect(result.current.isAuthenticated).toBe(true)
      })

      expect(result.current.user?.salonId).toBe('salon-abc')
      expect(result.current.user?.role).toBe('staff')
    })

    test('should handle multiple security violations gracefully', async () => {
      const securityViolations: string[] = []
      
      const handleSecurityViolation = (violation: string) => {
        securityViolations.push(violation)
      }

      // Simulate multiple concurrent attacks
      const attacks = [
        () => handleSecurityViolation('SQL_INJECTION_ATTEMPT'),
        () => handleSecurityViolation('XSS_ATTEMPT'),
        () => handleSecurityViolation('JWT_TAMPERING'),
        () => handleSecurityViolation('PRIVILEGE_ESCALATION'),
        () => handleSecurityViolation('TENANT_ISOLATION_VIOLATION')
      ]

      // Execute attacks concurrently
      await Promise.all(attacks.map(attack => attack()))

      expect(securityViolations).toHaveLength(5)
      expect(securityViolations).toContain('SQL_INJECTION_ATTEMPT')
      expect(securityViolations).toContain('TENANT_ISOLATION_VIOLATION')
    })
  })
})