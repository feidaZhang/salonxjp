/**
 * Authentication Context for SalonX Tablet
 * Multi-tenant authentication with shared device support
 */

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react'
import { AppState, AppStateStatus } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { User } from '@supabase/supabase-js'
import { supabase } from '../services/supabase'
import { authService } from '../services/authService'
import { 
  AuthState, 
  UserProfile, 
  AuthSession, 
  DeviceSession,
  StaffMember, 
  AuthContextValue, 
  AuthError,
  PinValidationResult,
  StaffRole,
  DEFAULT_AUTH_CONFIG
} from '../types/auth'

interface AuthProviderProps {
  children: ReactNode
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * Authentication Provider with multi-tenant support
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Core authentication state
  const [state, _setState] = useState<AuthState>('loading')
  const [user, _setUser] = useState<User | null>(null)
  const [profile, _setProfile] = useState<UserProfile | null>(null)
  const [session, _setSession] = useState<AuthSession | null>(null)
  
  // Shared device state
  const [deviceSession, _setDeviceSession] = useState<DeviceSession | null>(null)
  const [availableStaff, _setAvailableStaff] = useState<StaffMember[]>([])
  const [currentStaff, _setCurrentStaff] = useState<StaffMember | null>(null)

  // Session management
  const [sessionRenewalTimer, _setSessionRenewalTimer] = useState<NodeJS.Timeout | null>(null)
  const [autoLockTimer, _setAutoLockTimer] = useState<NodeJS.Timeout | null>(null)

  /**
   * Initialize authentication state on app start
   */
  useEffect(() => {
    initializeAuth()
    setupAuthStateListener()
    setupAppStateListener()
    
    return () => {
      clearTimers()
    }
  }, [])

  /**
   * Initialize authentication from stored session
   */
  const initializeAuth = async () => {
    try {
      setState('loading')
      
      // Check for existing Supabase session
      const { data: { session: supabaseSession }, error } = await supabase.auth.getSession()
      
      if (error) {
        console.error('Session initialization error:', error)
        setState('unauthenticated')
        return
      }

      if (supabaseSession?.user) {
        // Load stored authentication session
        const storedSession = await AsyncStorage.getItem('auth_session')
        
        if (storedSession) {
          const authSession: AuthSession = JSON.parse(storedSession)
          
          // Validate session hasn't expired
          if (new Date(authSession.expires_at) > new Date()) {
            await restoreAuthSession(authSession)
            return
          }
        }
        
        // Session expired, attempt to refresh
        const refreshResult = await authService.refreshSession()
        if (refreshResult.success && refreshResult.session) {
          await restoreAuthSession(refreshResult.session)
          return
        }
      }
      
      // No valid session found
      setState('unauthenticated')
      
    } catch (error) {
      console.error('Auth initialization error:', error)
      setState('unauthenticated')
    }
  }

  /**
   * Restore authentication session
   */
  const restoreAuthSession = async (authSession: AuthSession) => {
    try {
      setUser(authSession.user)
      setProfile(authSession.profile)
      setSession(authSession)
      
      // Load device session for shared iPad
      const deviceSessionData = authService.getDeviceSessionSync()
      setDeviceSession(deviceSessionData)
      
      // Load available staff
      const staff = await authService.getAvailableStaff()
      setAvailableStaff(staff)
      
      // Set current staff
      if (deviceSessionData) {
        const current = staff.find(s => s.id === deviceSessionData.current_staff_id)
        setCurrentStaff(current || null)
      }
      
      // Setup session renewal
      setupSessionRenewal(authSession)
      
      setState('authenticated')
      
    } catch (error) {
      console.error('Session restoration error:', error)
      setState('unauthenticated')
    }
  }

  /**
   * Setup Supabase auth state listener
   */
  const setupAuthStateListener = () => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, supabaseSession) => {
      if (event === 'SIGNED_OUT' || !supabaseSession) {
        handleLogout()
      } else if (event === 'TOKEN_REFRESHED' && supabaseSession) {
        // Update session with new token
        if (session) {
          const updatedSession: AuthSession = {
            ...session,
            session_token: supabaseSession.access_token,
            expires_at: new Date(supabaseSession.expires_at! * 1000).toISOString()
          }
          setSession(updatedSession)
          await AsyncStorage.setItem('auth_session', JSON.stringify(updatedSession))
        }
      }
    })

    return () => subscription.unsubscribe()
  }

  /**
   * Setup app state listener for auto-lock
   */
  const setupAppStateListener = () => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background' || nextAppState === 'inactive') {
        // Start auto-lock timer when app goes to background
        setupAutoLock()
      } else if (nextAppState === 'active') {
        // Cancel auto-lock when app becomes active
        if (autoLockTimer) {
          clearTimeout(autoLockTimer)
          setAutoLockTimer(null)
        }
      }
    }

    const subscription = AppState.addEventListener('change', handleAppStateChange)
    return () => subscription?.remove()
  }

  /**
   * Setup session renewal timer
   */
  const setupSessionRenewal = (authSession: AuthSession) => {
    const expiresAt = new Date(authSession.expires_at).getTime()
    const renewalTime = expiresAt - (DEFAULT_AUTH_CONFIG.session.renewalThresholdMinutes * 60 * 1000)
    const now = Date.now()
    
    if (renewalTime > now) {
      const timer = setTimeout(async () => {
        await refreshSession()
      }, renewalTime - now)
      
      setSessionRenewalTimer(timer)
    }
  }

  /**
   * Setup auto-lock timer
   */
  const setupAutoLock = () => {
    if (autoLockTimer) {
      clearTimeout(autoLockTimer)
    }
    
    const timer = setTimeout(() => {
      lockDevice()
    }, DEFAULT_AUTH_CONFIG.session.autoLockMinutes * 60 * 1000)
    
    setAutoLockTimer(timer)
  }

  /**
   * Clear all timers
   */
  const clearTimers = () => {
    if (sessionRenewalTimer) {
      clearTimeout(sessionRenewalTimer)
      setSessionRenewalTimer(null)
    }
    if (autoLockTimer) {
      clearTimeout(autoLockTimer)
      setAutoLockTimer(null)
    }
  }

  /**
   * Authentication actions
   */
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; error?: AuthError }> => {
    try {
      setState('loading')
      
      const result = await authService.login(email, password)
      
      if (result.success && result.session && result.profile) {
        await restoreAuthSession(result.session)
        return { success: true }
      } else {
        setState('unauthenticated')
        return { success: false, error: result.error }
      }
    } catch (error) {
      console.error('Login error:', error)
      setState('unauthenticated')
      return { success: false, error: 'network_error' }
    }
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authService.logout()
      handleLogout()
    } catch (error) {
      console.error('Logout error:', error)
      handleLogout()
    }
  }, [])

  const handleLogout = () => {
    clearTimers()
    setUser(null)
    setProfile(null)
    setSession(null)
    setDeviceSession(null)
    setAvailableStaff([])
    setCurrentStaff(null)
    setState('unauthenticated')
  }

  /**
   * Staff switching for shared device
   */
  const switchToStaff = useCallback(async (staffId: string, pin: string): Promise<{ success: boolean; error?: AuthError }> => {
    try {
      setState('switching_staff')
      
      const result = await authService.switchToStaff(staffId, pin)
      
      if (result.success && result.staff) {
        setCurrentStaff(result.staff)
        
        // Update device session state
        const updatedDeviceSession = authService.getDeviceSessionSync()
        setDeviceSession(updatedDeviceSession)
        
        setState('authenticated')
        return { success: true }
      } else {
        setState('authenticated') // Return to previous state
        return { success: false, error: result.error }
      }
    } catch (error) {
      console.error('Staff switch error:', error)
      setState('authenticated')
      return { success: false, error: 'network_error' }
    }
  }, [])

  const addStaffToDevice = useCallback(async (_email: string, _password: string): Promise<{ success: boolean; error?: AuthError }> => {
    // This would add another staff member to the shared device
    // Implementation would be similar to login but maintain existing session
    try {
      // Implementation for adding staff to shared device
      // This is a placeholder - full implementation would require additional logic
      throw new Error('Not implemented')
    } catch (error) {
      return { success: false, error: 'network_error' }
    }
  }, [])

  const removeStaffFromDevice = useCallback(async (staffId: string): Promise<void> => {
    try {
      // Remove staff from device session
      if (deviceSession) {
        const updatedSessions = deviceSession.staff_sessions.filter(s => s.staff_id !== staffId)
        const updatedDeviceSession = {
          ...deviceSession,
          staff_sessions: updatedSessions
        }
        setDeviceSession(updatedDeviceSession)
        
        // Update available staff
        const updatedStaff = availableStaff.filter(s => s.id !== staffId)
        setAvailableStaff(updatedStaff)
        
        // If removing current staff, switch to first available
        if (currentStaff?.id === staffId && updatedStaff.length > 0) {
          setCurrentStaff(updatedStaff[0])
        }
      }
    } catch (error) {
      console.error('Error removing staff from device:', error)
    }
  }, [deviceSession, availableStaff, currentStaff])

  /**
   * PIN management
   */
  const setupPin = useCallback(async (pin: string): Promise<{ success: boolean; error?: AuthError }> => {
    if (!profile) return { success: false, error: 'invalid_credentials' }
    
    return await authService.setupPin(profile.staff_id, pin)
  }, [profile])

  const changePin = useCallback(async (currentPin: string, newPin: string): Promise<{ success: boolean; error?: AuthError }> => {
    if (!profile) return { success: false, error: 'invalid_credentials' }
    
    // First validate current PIN
    const validation = await authService.validateStaffPin(profile.staff_id, currentPin)
    if (!validation.valid) {
      return { success: false, error: validation.error }
    }
    
    // Setup new PIN
    return await authService.setupPin(profile.staff_id, newPin)
  }, [profile])

  const validatePin = useCallback(async (pin: string): Promise<PinValidationResult> => {
    if (!currentStaff) {
      return { valid: false, staff: null, error: 'invalid_credentials' }
    }
    
    return await authService.validateStaffPin(currentStaff.id, pin)
  }, [currentStaff])

  /**
   * Session management
   */
  const refreshSession = useCallback(async (): Promise<void> => {
    try {
      const result = await authService.refreshSession()
      if (result.success && result.session) {
        setSession(result.session)
        setupSessionRenewal(result.session)
      } else {
        // Session refresh failed, logout user
        handleLogout()
      }
    } catch (error) {
      console.error('Session refresh error:', error)
      handleLogout()
    }
  }, [])

  const lockDevice = useCallback(() => {
    setState('switching_staff')
  }, [])

  const unlockDevice = useCallback(async (pin: string): Promise<{ success: boolean; error?: AuthError }> => {
    if (!currentStaff) {
      return { success: false, error: 'invalid_credentials' }
    }
    
    const result = await validatePin(pin)
    if (result.valid) {
      setState('authenticated')
      return { success: true }
    } else {
      return { success: false, error: result.error }
    }
  }, [currentStaff, validatePin])

  /**
   * Utility functions
   */
  const hasRole = useCallback((requiredRole: StaffRole): boolean => {
    if (!profile) return false
    
    const roleHierarchy: Record<StaffRole, number> = {
      assistant: 1,
      stylist: 2,
      manager: 3,
      owner: 4
    }
    
    return roleHierarchy[profile.role] >= roleHierarchy[requiredRole]
  }, [profile])

  const isOwnerOrManager = useCallback((): boolean => {
    return hasRole('manager')
  }, [hasRole])

  const getSessionTimeRemaining = useCallback((): number => {
    if (!session) return 0
    
    const expiresAt = new Date(session.expires_at).getTime()
    const now = Date.now()
    const remaining = Math.max(0, expiresAt - now)
    
    return Math.floor(remaining / (1000 * 60)) // Return minutes
  }, [session])

  /**
   * Context value
   */
  const contextValue: AuthContextValue = {
    // Current state
    state,
    user,
    profile,
    session,
    
    // Device state
    deviceSession,
    availableStaff,
    currentStaff,
    
    // Authentication actions
    login,
    logout,
    
    // Staff switching
    switchToStaff,
    addStaffToDevice,
    removeStaffFromDevice,
    
    // PIN management
    setupPin,
    changePin,
    validatePin,
    
    // Session management
    refreshSession,
    lockDevice,
    unlockDevice,
    
    // Utilities
    hasRole,
    isOwnerOrManager,
    getSessionTimeRemaining
  }

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook to use authentication context
 */
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

/**
 * Hook to check if user is authenticated
 */
export const useIsAuthenticated = (): boolean => {
  const { state } = useAuth()
  return state === 'authenticated'
}

/**
 * Hook to check if user has required role
 */
export const useHasRole = (requiredRole: StaffRole): boolean => {
  const { hasRole } = useAuth()
  return hasRole(requiredRole)
}

/**
 * Hook to get current staff information
 */
export const useCurrentStaff = (): StaffMember | null => {
  const { currentStaff } = useAuth()
  return currentStaff
}

export default AuthContext