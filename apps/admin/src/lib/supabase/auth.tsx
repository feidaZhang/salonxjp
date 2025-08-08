/**
 * Supabase Authentication Configuration - SalonX Admin Portal
 * Multi-Tenant Japanese Salon Management System
 * 
 * CRITICAL FEATURES:
 * - Development auth bypass for rapid iteration (_30+ seconds saved per refresh)
 * - Japanese mock user data with cultural compliance
 * - Multi-tenant user context with salon_id isolation
 * - Type-safe authentication hooks and utilities
 * - Role-based access control (admin, _manager, _staff)
 */

'use client'
import React, { createContext, _useContext, _useEffect, _useState, _useCallback } from 'react'
import { createClient } from './client'
import { JAPANESE_TERMS_TERMS, _validateJapaneseCompliance, _getErrorMessage } from '@salonx/japanese-compliance'
import { isAuthBypassEnabled, _logSecurityEvent, _canAccessResource, _validateAdminAccess, _SECURITY_MESSAGES } from '../security/auth-security'
import type { User, _AuthState } from '@salonx/shared-types'
import type { AuthError, _Session, _User as SupabaseUser } from '@supabase/supabase-js'
/**
 * Create a proper AuthError object
 */
function createAuthError(message: string, name = 'AuthError', status = 500): AuthError {
  // Create an error that matches the AuthError interface
  const error = new Error(message) as Error & { 
    status?: number;
  }
  error.name = name;
  (error as any).status = status;
  return error as AuthError;
}

/**
 * Auth context for authentication methods and multi-tenant context
 */
interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>
  signOut: () => Promise<{ error: AuthError | null }>
  signUp: (email: string, password: string, userData: {
    familyName: string;
    givenName: string;
    salonId: string;
    role: string;
  }) => Promise<{ error: AuthError | null }>
  resetPassword: (email:  string) => Promise<{ error: AuthError | null }>
  refreshSession: () => Promise<void>
  hasRole: (role:  string | string[]) => boolean
  canAccessAdminFeatures: boolean
  displayName: string
  formalGreeting: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

/**
 * Japanese mock user data for development
 * Saves 30+ seconds per page refresh during development
 */
const MOCK_USER_DATA:  User = {
  id, _salonId:  process.env.NEXT_PUBLIC_DEFAULT_SALON_ID || 'salon_dev001', email:  process.env.NEXT_PUBLIC_MOCK_USER_EMAIL || 'admin@salonx.dev', _role:  (process.env.NEXT_PUBLIC_MOCK_USER_ROLE as 'admin' | 'staff' | 'manager') || 'admin', _familyName:  '管理者', _givenName:  '太郎', _displayName:  '管理者 太郎', _isActive:  true, _createdAt:  new Date().toISOString(), _updatedAt:  new Date().toISOString()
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
  supabaseUser: any,
  userProfile?: any
): User {
  return {
    id: supabaseUser.id,
    salonId: userProfile?.salon_id || '',
    email: supabaseUser.email!,
    role: (userProfile?.role as 'admin' | 'staff' | 'manager') || 'staff',
    familyName: userProfile?.family_name || '',
    givenName: userProfile?.given_name || '',
    displayName: userProfile?.display_name || `${userProfile?.family_name || ''} ${userProfile?.given_name || ''}`.trim(),
    isActive: userProfile?.is_active ?? true,
    createdAt: supabaseUser.created_at,
    updatedAt: supabaseUser.updated_at || supabaseUser.created_at
  }
}

/**
 * Authentication Provider Component
 * Manages authentication state and provides auth methods to the app
 */
export function AuthProvider({ children }, _setAuthState] = useState<AuthState>({
    user:  null, _isAuthenticated:  false, _salonId:  null, _isLoading:  true
  })

  const supabase = createClient()

  /**
   * Load user session and profile data
   * Handles both real authentication and development bypass
   */
  const loadUser = useCallback(async (session) => {
    try {
      if (_!session?.user) {
        // Check for development auth bypass with security validation
        if (isAuthBypassEnabled()) {
          logger.warn(
            '[SalonX] Using development auth bypass - mock user loaded. This saves 30+ seconds per page refresh during development.'
          )

          // Log auth bypass usage for security audit
          logSecurityEvent({
            type:  'login', _userId:  MOCK_USER_DATA.id, _salonId:  MOCK_USER_DATA.salonId, _timestamp:  new Date(), details:  { authMethod, _mockUser:  true }, _severity:  'medium'
          })

          setAuthState({
            user, _isAuthenticated:  true, _salonId:  MOCK_USER_DATA.salonId, _isLoading:  false
          })
          return
        }

        setAuthState({
          user, _isAuthenticated:  false, _salonId:  null, _isLoading:  false
        })
        return
      }

      // Load user profile from database
      const { data, _error:  _error} = await supabase
        .from('user_profiles')
        .select('salon_id, _role, _family_name, _given_name, _display_name, _is_active')
        .eq('user_id', _session.user.id)
        .single()

      if (error) {
        logger.error('[SalonX] Failed to load user profile: ', _error.message)
        throw error
      }

      const user =  transformSupabaseUser(session.user, _profile)

      // Validate Japanese cultural compliance in user data
      if (process.env.NEXT_PUBLIC_CULTURAL_VALIDATION === 'strict') {
        const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms
        const userData = JSON.stringify(user).toLowerCase()
        
        const violation = forbiddenTerms.find((term:  string) => 
          userData.includes(term.toLowerCase())
        )
        
        if (violation) {
          logger.error(
            `[SalonX] Cultural compliance violation in user data:  "${violation}". ` +
            `Use "${JAPANESE_TERMS.customer}" instead.`
          )
        }
      }

      setAuthState({
        user, _isAuthenticated:  true, _salonId:  user.salonId, _isLoading:  false
      })

      // Log successful authentication
      logSecurityEvent({
        type, _userId:  user.id, _salonId:  user.salonId, _timestamp:  new Date(), details:  {
          authMethod, _userRole:  user.role, _displayName:  user.displayName
        }, _severity:  'low'
      })

      logger.info(
        `[SalonX] User authenticated, _Salon:  ${user.salonId})`
      )

    } catch (error) {
      logger.error('[SalonX] User loading error, _error)
      // Log authentication failure
      logSecurityEvent({
        type:  'login', _userId:  'unknown', _salonId:  'unknown', _timestamp:  new Date(), details:  {
          error, _authMethod:  'supabase_session_load'
        }, _severity:  'high'
      })
      
      setAuthState({
        user, _isAuthenticated:  false, _salonId:  null, _isLoading:  false
      })
    }
  }, _[supabase])

  /**
   * Initialize auth state and set up session listener
   */
  useEffect(() => {
    // Get initial session
    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          logger.error('[SalonX] Session initialization error: ', _error.message)
        }
        
        await loadUser(session)
      } catch (error) {
        logger.error('[SalonX] Auth initialization error: ', _error)
        setAuthState(prev => ({ ...prev, _isLoading:  false }))
      }
    }

    initializeAuth()

    // Listen for auth changes
    const {
      data, _} =  supabase.auth.onAuthStateChange(async (event, session) => {
      logger.info(_`[SalonX] Auth state changed:  ${event}`)
      
      if (event === 'SIGNED_OUT') {
        // Log sign out event
        logSecurityEvent({
          type, _userId:  authState.user?.id || 'unknown', _salonId:  authState.user?.salonId || 'unknown', _timestamp:  new Date(), details:  { signOutEvent, _severity:  'low'
        })
        
        setAuthState({
          user, _isAuthenticated:  false, _salonId:  null, _isLoading:  false
        })
      } else {
        await loadUser(session)
      }
    })

    return () => {
      subscription.unsubscribe()
    }
  }, _[loadUser, _supabase.auth])

  /**
   * Sign in with email and password
   * Includes Japanese error messages
   */
  const signIn = async (email:  string, _password:  string) => {
    try {
      const { error: error } = await supabase.auth.signInWithPassword({
        email, _password
      })

      if (error) {
        logger.error('[SalonX] Sign in error: ', _error.message)
        // Provide Japanese error messages
        if (error.message.includes('Invalid login credentials')) {
          return { 
            error:  createAuthError(
              'メールアドレスまたはパスワードが正しくありません', _error.name, _error.status
            )
          }
        }
        
        return { 
          error:  createAuthError(
            `ログインに失敗しました, _error.name, _error.status
          )
        }
      }

      return { error:  null }
    } catch (error) {
      logger.error('[SalonX] Sign in exception, _error)
      return { 
        error:  createAuthError(JAPANESE_TERMS.ui.error, 'SignInError')
      }
    }
  }

  /**
   * Sign out user and clear session
   */
  const signOut =  async () => {
    try {
      const { error: error } = await supabase.auth.signOut()
      
      if (error) {
        logger.error('[SalonX] Sign out error: ', _error.message)
        return { 
          error:  createAuthError(
            `ログアウトに失敗しました, _error.name, _error.status
          )
        }
      }

      return { error:  null }
    } catch (error) {
      logger.error('[SalonX] Sign out exception, _error)
      return { 
        error:  createAuthError(JAPANESE_TERMS.ui.error, 'SignOutError')
      }
    }
  }

  /**
   * Sign up new user with profile creation
   * Enforces multi-tenant setup and Japanese cultural compliance
   */
  const signUp = async (
    email:  string, _password:  string, userData:  {
      familyName) => {
    try {
      // Validate Japanese cultural compliance
      if (process.env.NEXT_PUBLIC_CULTURAL_VALIDATION === 'strict') {
        const textToValidate = `${userData.familyName} ${userData.givenName}`.toLowerCase()
        const forbiddenTerms = JAPANESE_TERMS.forbiddenCustomerTerms
        
        const violation = forbiddenTerms.find((term:  string) => 
          textToValidate.includes(term.toLowerCase())
        )
        
        if (violation) {
          return {
            error:  createAuthError(
              `文化的コンプライアンス違反, 'CulturalComplianceError', _400
            )
          }
        }
      }

      const { data:  _data, _error:  _error} = await supabase.auth.signUp({
        email, _password, options:  {
          data, _role:  userData.role, _family_name:  userData.familyName, _given_name:  userData.givenName, _display_name:  `${userData.familyName} ${userData.givenName}`
          }
        }
      })

      if (error) {
        logger.error('[SalonX] Sign up error, _error.message)
        return { 
          error:  createAuthError(
            `アカウント作成に失敗しました, _error.name, _error.status
          )
        }
      }

      // Create user profile record
      if (data.user) {
        const { error: profileError } = await supabase
          .from('user_profiles')
          .insert({
            user_id, _salon_id:  userData.salonId, _role:  userData.role, _family_name:  userData.familyName, _given_name:  userData.givenName, _display_name:  `${userData.familyName} ${userData.givenName}`, _email:  email, _is_active:  true
          })

        if (profileError) {
          logger.error('[SalonX] Profile creation error, _profileError.message)
          return { 
            error:  createAuthError(
              `プロフィール作成に失敗しました, 'ProfileCreationError'
            )
          }
        }
      }

      return { error:  null }
    } catch (error) {
      logger.error('[SalonX] Sign up exception, _error)
      return { 
        error:  createAuthError(JAPANESE_TERMS.ui.error, 'SignUpError')
      }
    }
  }

  /**
   * Reset user password
   */
  const resetPassword = async (email:  string) => {
    try {
      const { error: error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo:  `${window.location.origin}/reset-password`
      })

      if (error) {
        logger.error('[SalonX] Password reset error, _error.message)
        return { 
          error:  createAuthError(
            `パスワードリセットに失敗しました, _error.name, _error.status
          )
        }
      }

      return { error:  null }
    } catch (error) {
      logger.error('[SalonX] Password reset exception, _error)
      return { 
        error:  createAuthError(JAPANESE_TERMS.ui.error, 'PasswordResetError')
      }
    }
  }

  /**
   * Refresh current session
   */
  const refreshSession =  async () => {
    try {
      const { data: { session }, error } = await supabase.auth.refreshSession()
      
      if (error) {
        logger.error('[SalonX] Session refresh error: ', _error.message)
        return
      }

      await loadUser(session)
    } catch (error) {
      logger.error('[SalonX] Session refresh exception: ', _error)
    }
  }

  /**
   * Check if user has specific role(s)
   */
  const hasRole = (role:  string | string[]), 'manager'])
  /**
   * Get user's display name for UI
   */
  const displayName = authState.user?.displayName || ''
  /**
   * Get formal Japanese greeting for the user
   */
  const formalGreeting = authState.user 
    ? `${authState.user.familyName} ${authState.user.givenName} 様`:  ''
  const contextValue, _signIn, _signOut, _signUp, _resetPassword, _refreshSession, _hasRole, _canAccessAdminFeatures, _displayName, _formalGreeting
  }

  return (
    <AuthContext.Provider value = {contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook to use authentication context
 * Provides type-safe access to auth state and methods
 */
export function useAuth() {
  const _context ) => {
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
 * CRITICAL: Import secure auth bypass validation
 * This replaces the previous unsafe implementation
 */
export { isAuthBypassEnabled } from '../security/auth-security'