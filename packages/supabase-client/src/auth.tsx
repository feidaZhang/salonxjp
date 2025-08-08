/**
 * Supabase Authentication Configuration - SalonX Admin Portal
 * Multi-Tenant Japanese Salon Management System
 * 
 * CRITICAL FEATURES:
 * - Development auth bypass for rapid iteration (30+ seconds saved per refresh)
 * - Japanese mock user data with cultural compliance
 * - Multi-tenant user context with salon_id isolation
 * - Type-safe authentication hooks and utilities
 * - Role-based access control (admin, manager, staff)
 */

'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { createClient } from './client'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import type { User, AuthState } from '@salonx/shared-types'
import type { AuthError, Session, User as SupabaseUser } from '@supabase/supabase-js'

/**
 * Create a proper AuthError object
 */
function createAuthError(message: string, name = 'AuthError', status = 500): AuthError {
  // Create an error that matches the AuthError interface
  const error = new Error(message) as Error & { 
    status?: number
    __isAuthError?: boolean
    code?: string
  }
  error.name = name
  error.status = status
  error.__isAuthError = true
  error.code = name // Set code to the error name
  return error as unknown as AuthError
}

/**
 * Authentication context for the application
 * Provides user state, authentication methods, and multi-tenant context
 */
interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string, userData: {
    familyName: string
    givenName: string
    salonId: string
    role: 'admin' | 'manager' | 'staff'
  }) => Promise<{ error: AuthError | null }>
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>
  refreshSession: () => Promise<void>
  hasRole: (role: string | string[]) => boolean
  canAccessAdminFeatures: boolean
  displayName: string
  formalGreeting: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * Japanese mock user data for development
 * Saves 30+ seconds per page refresh during development
 */
const MOCK_USER_DATA: User = {
  id: process.env.NEXT_PUBLIC_MOCK_USER_ID || 'user_dev_001',
  salonId: process.env.NEXT_PUBLIC_DEFAULT_SALON_ID || 'salon_dev_001',
  email: process.env.NEXT_PUBLIC_MOCK_USER_EMAIL || 'admin@salonx.dev',
  role: (process.env.NEXT_PUBLIC_MOCK_USER_ROLE as 'admin' | 'staff' | 'manager') || 'admin',
  familyName: '管理者',
  givenName: '太郎',
  displayName: '管理者 太郎',
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}

/**
 * Transform Supabase user to application user type
 * Includes multi-tenant context and Japanese cultural compliance
 * 
 * @param supabaseUser - Supabase user object
 * @param userProfile - User profile data from database
 * @returns Application user object
 */
function transformSupabaseUser(
  supabaseUser: SupabaseUser,
  userProfile?: {
    salon_id: string
    role: string
    name: string
    name_kana: string
    is_active: boolean
  }
): User {
  const salonId = supabaseUser.app_metadata?.salon_id || 
                  supabaseUser.user_metadata?.salon_id ||
                  userProfile?.salon_id

  if (!salonId) {
    throw new Error('CRITICAL: No salon_id found in user metadata - multi-tenant isolation failed')
  }

  // Parse Japanese name (assuming format: "Family Given")
  const nameParts = userProfile?.name?.split(' ') || ['', '']
  const familyName = nameParts[0] || ''
  const givenName = nameParts.slice(1).join(' ') || ''

  return {
    id: supabaseUser.id,
    salonId,
    email: supabaseUser.email!,
    role: (userProfile?.role as 'admin' | 'staff' | 'manager') || 'staff',
    familyName,
    givenName,
    displayName: userProfile?.name || `${familyName} ${givenName}`.trim(),
    isActive: userProfile?.is_active ?? true,
    createdAt: supabaseUser.created_at,
    updatedAt: supabaseUser.updated_at || supabaseUser.created_at
  }
}

/**
 * Authentication Provider Component
 * Manages authentication state and provides auth methods to the app
 */
export function AuthProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    salonId: null,
    isLoading: true
  })

  const supabase = createClient()

  /**
   * Load user session and profile data
   * Handles both real authentication and development bypass
   */
  const loadUser = useCallback(async (session: Session | null) => {
    try {
      if (!session?.user) {
        // Check for development auth bypass
        if (
          process.env.NODE_ENV === 'development' &&
          process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true'
        ) {
          console.warn(
            '[SalonX] Using development auth bypass - mock user loaded. ' +
            'This saves 30+ seconds per page refresh during development.'
          )

          setAuthState({
            user: MOCK_USER_DATA,
            isAuthenticated: true,
            salonId: MOCK_USER_DATA.salonId,
            isLoading: false
          })
          return
        }

        setAuthState({
          user: null,
          isAuthenticated: false,
          salonId: null,
          isLoading: false
        })
        return
      }

      // Load user profile from database using the users table
      const { data: profile, error } = await supabase
        .from('users')
        .select('salon_id, role, name, name_kana, is_active')
        .eq('id', session.user.id)
        .single()

      if (error) {
        console.error('[SalonX] Failed to load user profile:', error.message)
        throw error
      }

      const user = transformSupabaseUser(session.user, profile)

      // Validate Japanese cultural compliance in user data
      if (process.env.NEXT_PUBLIC_CULTURAL_VALIDATION === 'strict') {
        const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms
        const userData = JSON.stringify(user).toLowerCase()
        
        const violation = forbiddenTerms.find((term: string) => 
          userData.includes(term.toLowerCase())
        )
        
        if (violation) {
          console.error(
            `[SalonX] Cultural compliance violation in user data: "${violation}". ` +
            `Use "${JAPANESE_TERMS.customer}" instead.`
          )
        }
      }

      setAuthState({
        user,
        isAuthenticated: true,
        salonId: user.salonId,
        isLoading: false
      })

      console.info(
        `[SalonX] User authenticated: ${user.displayName} ` +
        `(Role: ${user.role}, Salon: ${user.salonId})`
      )

    } catch (error) {
      console.error('[SalonX] User loading error:', error)
      
      setAuthState({
        user: null,
        isAuthenticated: false,
        salonId: null,
        isLoading: false
      })
    }
  }, [supabase])

  /**
   * Initialize auth state and set up session listener
   */
  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('[SalonX] Session initialization error:', error.message)
        }
        
        await loadUser(session)
      } catch (error) {
        console.error('[SalonX] Auth initialization error:', error)
        setAuthState(prev => ({ ...prev, isLoading: false }))
      }
    }

    initializeAuth()

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.info(`[SalonX] Auth state changed: ${event}`)
      
      if (event === 'SIGNED_OUT') {
        setAuthState({
          user: null,
          isAuthenticated: false,
          salonId: null,
          isLoading: false
        })
      } else {
        await loadUser(session)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [loadUser, supabase.auth])

  /**
   * Sign in with email and password
   * Includes Japanese error messages
   */
  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      })

      if (error) {
        console.error('[SalonX] Sign in error:', error.message)
        
        // Provide Japanese error messages
        if (error.message.includes('Invalid login credentials')) {
          return { 
            error: createAuthError(
              'メールアドレスまたはパスワードが正しくありません',
              error.name,
              error.status
            )
          }
        }
        
        return { 
          error: createAuthError(
            `ログインに失敗しました: ${error.message}`,
            error.name,
            error.status
          )
        }
      }

      return { error: null }
    } catch (error) {
      console.error('[SalonX] Sign in exception:', error)
      return { 
        error: createAuthError(JAPANESE_TERMS.ui.error, 'SignInError')
      }
    }
  }

  /**
   * Sign out user and clear session
   */
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        console.error('[SalonX] Sign out error:', error.message)
        return { 
          error: createAuthError(
            `ログアウトに失敗しました: ${error.message}`,
            error.name,
            error.status
          )
        }
      }

      return { error: null }
    } catch (error) {
      console.error('[SalonX] Sign out exception:', error)
      return { 
        error: createAuthError(JAPANESE_TERMS.ui.error, 'SignOutError')
      }
    }
  }

  /**
   * Sign up new user with profile creation
   * Enforces multi-tenant setup and Japanese cultural compliance
   */
  const signUp = async (
    email: string, 
    password: string, 
    userData: {
      familyName: string
      givenName: string
      salonId: string
      role: 'admin' | 'manager' | 'staff'
    }
  ) => {
    try {
      // Validate Japanese cultural compliance
      if (process.env.NEXT_PUBLIC_CULTURAL_VALIDATION === 'strict') {
        const textToValidate = `${userData.familyName} ${userData.givenName}`.toLowerCase()
        const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms
        
        const violation = forbiddenTerms.find((term: string) => 
          textToValidate.includes(term.toLowerCase())
        )
        
        if (violation) {
          return {
            error: createAuthError(
              `文化的コンプライアンス違反: "${violation}"は使用できません`,
              'CulturalComplianceError',
              400
            )
          }
        }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            salon_id: userData.salonId,
            role: userData.role,
            family_name: userData.familyName,
            given_name: userData.givenName,
            display_name: `${userData.familyName} ${userData.givenName}`
          }
        }
      })

      if (error) {
        console.error('[SalonX] Sign up error:', error.message)
        return { 
          error: createAuthError(
            `アカウント作成に失敗しました: ${error.message}`,
            error.name,
            error.status
          )
        }
      }

      // Create user profile record in users table
      if (data.user) {
        const { error: profileError } = await supabase
          .from('users')
          .insert({
            id: data.user.id,
            salon_id: userData.salonId,
            email: email,
            name: `${userData.familyName} ${userData.givenName}`,
            name_kana: '', // Can be added later
            role: userData.role,
            is_active: true
          })

        if (profileError) {
          console.error('[SalonX] Profile creation error:', profileError.message)
          return { 
            error: createAuthError(
              `プロフィール作成に失敗しました: ${profileError.message}`,
              'ProfileCreationError'
            )
          }
        }
      }

      return { error: null }
    } catch (error) {
      console.error('[SalonX] Sign up exception:', error)
      return { 
        error: createAuthError(JAPANESE_TERMS.ui.error, 'SignUpError')
      }
    }
  }

  /**
   * Reset user password
   */
  const resetPassword = async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      })

      if (error) {
        console.error('[SalonX] Password reset error:', error.message)
        return { 
          error: createAuthError(
            `パスワードリセットに失敗しました: ${error.message}`,
            error.name,
            error.status
          )
        }
      }

      return { error: null }
    } catch (error) {
      console.error('[SalonX] Password reset exception:', error)
      return { 
        error: createAuthError(JAPANESE_TERMS.ui.error, 'PasswordResetError')
      }
    }
  }

  /**
   * Refresh current session
   */
  const refreshSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession()
      
      if (error) {
        console.error('[SalonX] Session refresh error:', error.message)
        return
      }

      await loadUser(session)
    } catch (error) {
      console.error('[SalonX] Session refresh exception:', error)
    }
  }

  /**
   * Check if user has specific role(s)
   */
  const hasRole = (role: string | string[]): boolean => {
    if (!authState.user) return false
    
    const roles = Array.isArray(role) ? role : [role]
    return roles.includes(authState.user.role)
  }

  /**
   * Check if user can access admin features
   */
  const canAccessAdminFeatures = hasRole(['admin', 'manager'])

  /**
   * Get user's display name for UI
   */
  const displayName = authState.user?.displayName || ''

  /**
   * Get formal Japanese greeting for the user
   */
  const formalGreeting = authState.user 
    ? `${authState.user.familyName} ${authState.user.givenName} 様`
    : ''

  const contextValue: AuthContextType = {
    ...authState,
    signIn,
    signOut,
    signUp,
    resetPassword,
    refreshSession,
    hasRole,
    canAccessAdminFeatures,
    displayName,
    formalGreeting
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook to use authentication context
 * Provides type-safe access to auth state and methods
 */
export function useAuth() {
  const context = useContext(AuthContext)
  
  if (context === undefined) {
    throw new Error(
      '[SalonX] useAuth must be used within an AuthProvider. ' +
      'Wrap your app with <AuthProvider>.'
    )
  }
  
  return context
}

/**
 * Hook for protected routes that require authentication
 * Automatically redirects to login if not authenticated
 */
export function useRequireAuth() {
  const auth = useAuth()
  
  useEffect(() => {
    if (!auth.isLoading && !auth.isAuthenticated) {
      // Redirect to login page
      window.location.href = '/login?reason=auth_required'
    }
  }, [auth.isAuthenticated, auth.isLoading])
  
  return auth
}

/**
 * Hook for admin-only features
 * Returns null if user doesn't have admin access
 */
export function useAdminAuth() {
  const auth = useAuth()
  
  if (!auth.canAccessAdminFeatures) {
    return null
  }
  
  return auth
}

/**
 * Development helper to check auth bypass status
 */
export function useAuthBypassStatus() {
  return {
    isEnabled: process.env.NODE_ENV === 'development' && 
               process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true',
    mockUser: MOCK_USER_DATA,
    warningMessage: 'Development auth bypass is enabled. This saves 30+ seconds per page refresh.'
  }
}

/**
 * Utility function to format user name with Japanese honorific
 * 
 * @param user - User object
 * @param honorific - Whether to include 様 honorific
 * @returns Formatted name
 */
export function formatUserName(user: User | null, honorific = false): string {
  if (!user) return ''
  
  const name = user.displayName || `${user.familyName} ${user.givenName}`.trim()
  
  return honorific ? `${name} 様` : name
}

/**
 * Utility function to check if current environment allows auth bypass
 */
export function isAuthBypassEnabled(): boolean {
  return process.env.NODE_ENV === 'development' && 
         process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true'
}