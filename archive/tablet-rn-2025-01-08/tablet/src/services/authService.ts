/**
 * Authentication Service for SalonX Tablet
 * Handles multi-tenant authentication with shared device support
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { supabase } from './supabase'
import { 
  AuthSession, 
  UserProfile, 
  StaffMember, 
  DeviceSession, 
  StaffSession,
  AuthEvent,
  AuthError,
  PinValidationResult,
  StaffRole,
  DEFAULT_AUTH_CONFIG
} from '../types/auth'
import * as Crypto from 'expo-crypto'

/**
 * Storage keys for persistence
 */
const STORAGE_KEYS = {
  DEVICE_SESSION: 'salonx_device_session',
  AUTH_CONFIG: 'salonx_auth_config',
  OFFLINE_AUTH: 'salonx_offline_auth',
  LAST_SALON_ID: 'salonx_last_salon_id',
  PIN_ATTEMPTS: 'salonx_pin_attempts'
} as const

/**
 * Multi-tenant authentication service
 */
export class AuthService {
  private deviceId: string = ''
  private currentSession: AuthSession | null = null
  private deviceSession: DeviceSession | null = null

  constructor() {
    this.initializeDeviceId()
  }

  /**
   * Initialize unique device identifier
   */
  private async initializeDeviceId(): Promise<void> {
    let deviceId = await AsyncStorage.getItem('device_id')
    if (!deviceId) {
      deviceId = await Crypto.randomUUID()
      await AsyncStorage.setItem('device_id', deviceId)
    }
    this.deviceId = deviceId
  }

  /**
   * Primary login with email and password
   */
  async login(email: string, password: string): Promise<{ 
    success: boolean; 
    session?: AuthSession; 
    profile?: UserProfile;
    error?: AuthError 
  }> {
    try {
      // Authenticate with Supabase
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
      })

      if (authError || !authData.user) {
        await this.logAuthEvent('login', '', false, authError?.message)
        return { 
          success: false, 
          error: this.mapSupabaseError(authError?.message || '') 
        }
      }

      // Get staff profile
      const { data: staffData, error: staffError } = await supabase
        .from('staff')
        .select(`
          id,
          salon_id,
          name,
          role,
          email,
          is_active,
          salons (
            id,
            name,
            address
          )
        `)
        .eq('email', email.trim().toLowerCase())
        .eq('is_active', true)
        .single()

      if (staffError || !staffData) {
        await this.logAuthEvent('login', authData.user.id, false, 'Staff profile not found')
        return { success: false, error: 'staff_inactive' }
      }

      if (!staffData.is_active) {
        await this.logAuthEvent('login', staffData.id, false, 'Staff account inactive')
        return { success: false, error: 'staff_inactive' }
      }

      if (!authData.user.email || !authData.user.created_at) {
        await this.logAuthEvent('login', authData.user.id, false, 'User missing required email or creation date')
        return { success: false, error: 'invalid_credentials' }
      }

      // Create user profile
      const profile: UserProfile = {
        id: authData.user.id,
        email: authData.user.email,
        salon_id: staffData.salon_id,
        staff_id: staffData.id,
        name: staffData.name,
        role: staffData.role as StaffRole,
        is_active: staffData.is_active,
        created_at: authData.user.created_at,
        updated_at: new Date().toISOString()
      }

      // Create authentication session
      const session: AuthSession = {
        user: authData.user,
        profile,
        salon_id: staffData.salon_id,
        session_token: authData.session?.access_token ?? '',
        expires_at: authData.session?.expires_at ? new Date(authData.session.expires_at * 1000).toISOString() : new Date(Date.now() + DEFAULT_AUTH_CONFIG.session.durationHours * 60 * 60 * 1000).toISOString(),
        created_at: new Date().toISOString()
      }

      // Initialize or update device session
      await this.initializeDeviceSession(profile)
      
      this.currentSession = session
      await this.saveSessionToStorage(session)
      await this.logAuthEvent('login', staffData.id, true)

      return { success: true, session, profile }

    } catch (error) {
      console.error('Login error:', error)
      await this.logAuthEvent('login', '', false, error instanceof Error ? error.message : 'Unknown error')
      return { success: false, error: 'network_error' }
    }
  }

  /**
   * Initialize device session for shared iPad
   */
  private async initializeDeviceSession(profile: UserProfile): Promise<void> {
    const existingSession = await this.getDeviceSession()
    
    const staffSession: StaffSession = {
      staff_id: profile.staff_id,
      session_token: this.currentSession?.session_token || '',
      logged_in_at: new Date().toISOString(),
      last_activity: new Date().toISOString(),
      is_active: true,
      role: profile.role,
      pin_verified: false
    }

    if (existingSession && existingSession.salon_id === profile.salon_id) {
      // Add to existing device session
      const updatedSessions = existingSession.staff_sessions.filter(s => s.staff_id !== profile.staff_id)
      updatedSessions.push(staffSession)

      this.deviceSession = {
        ...existingSession,
        current_staff_id: profile.staff_id,
        staff_sessions: updatedSessions,
        last_activity: new Date().toISOString()
      }
    } else {
      // Create new device session
      this.deviceSession = {
        device_id: this.deviceId,
        salon_id: profile.salon_id,
        current_staff_id: profile.staff_id,
        staff_sessions: [staffSession],
        last_activity: new Date().toISOString(),
        auto_lock_timeout: DEFAULT_AUTH_CONFIG.session.autoLockMinutes
      }
    }

    await this.saveDeviceSession()
  }

  /**
   * Switch to different staff member using PIN
   */
  async switchToStaff(staffId: string, pin: string): Promise<{ 
    success: boolean; 
    staff?: StaffMember; 
    error?: AuthError 
  }> {
    try {
      // Validate PIN
      const pinResult = await this.validateStaffPin(staffId, pin)
      if (!pinResult.valid) {
        return { 
          success: false, 
          error: pinResult.error || 'pin_required'
        }
      }

      // Get staff information
      const { data: staffData, error: staffError } = await supabase
        .from('staff')
        .select('*')
        .eq('id', staffId)
        .eq('is_active', true)
        .single()

      if (staffError || !staffData) {
        return { success: false, error: 'staff_inactive' }
      }

      // Update device session
      if (this.deviceSession) {
        const existingSession = this.deviceSession.staff_sessions.find(s => s.staff_id === staffId)
        
        if (existingSession) {
          existingSession.is_active = true
          existingSession.last_activity = new Date().toISOString()
          existingSession.pin_verified = true
        } else {
          // Create new staff session
          const newSession: StaffSession = {
            staff_id: staffId,
            session_token: '', // Will be updated when they perform actions
            logged_in_at: new Date().toISOString(),
            last_activity: new Date().toISOString(),
            is_active: true,
            role: staffData.role as StaffRole,
            pin_verified: true
          }
          this.deviceSession.staff_sessions.push(newSession)
        }

        this.deviceSession.current_staff_id = staffId
        this.deviceSession.last_activity = new Date().toISOString()
        await this.saveDeviceSession()
      }

      const staffMember: StaffMember = {
        id: staffData.id,
        name: staffData.name,
        role: staffData.role as StaffRole,
        email: staffData.email,
        has_pin: true,
        avatar_url: staffData.avatar_url,
        last_login: new Date().toISOString(),
        is_online: true
      }

      await this.logAuthEvent('pin_verify', staffId, true)
      return { success: true, staff: staffMember }

    } catch (error) {
      console.error('Staff switch error:', error)
      await this.logAuthEvent('pin_verify', staffId, false, error instanceof Error ? error.message : 'Unknown error')
      return { success: false, error: 'network_error' }
    }
  }

  /**
   * Validate staff PIN
   */
  async validateStaffPin(staffId: string, pin: string): Promise<PinValidationResult> {
    try {
      // Get stored PIN hash
      const { data: pinData, error: pinError } = await supabase
        .from('staff_pins')
        .select('*')
        .eq('staff_id', staffId)
        .single()

      if (pinError || !pinData) {
        return { valid: false, staff: null, error: 'pin_required' }
      }

      // Check if PIN is locked
      if (pinData.locked_until && new Date(pinData.locked_until) > new Date()) {
        return { 
          valid: false, 
          staff: null, 
          error: 'pin_locked',
          remaining_attempts: 0
        }
      }

      // Hash provided PIN and compare
      const hashedPin = await this.hashPin(pin)
      const isValid = hashedPin === pinData.pin_hash

      if (isValid) {
        // Reset failed attempts on successful validation
        await supabase
          .from('staff_pins')
          .update({ 
            failed_attempts: 0, 
            locked_until: null 
          })
          .eq('staff_id', staffId)

        return { valid: true, staff: null }
      } else {
        // Increment failed attempts
        const newFailedAttempts = (pinData.failed_attempts || 0) + 1
        const maxAttempts = DEFAULT_AUTH_CONFIG.pin.maxFailedAttempts
        
        const updateData: { failed_attempts: number; locked_until?: string } = { failed_attempts: newFailedAttempts }
        
        if (newFailedAttempts >= maxAttempts) {
          const lockUntil = new Date(Date.now() + DEFAULT_AUTH_CONFIG.pin.lockoutDurationMinutes * 60 * 1000)
          updateData.locked_until = lockUntil.toISOString()
        }

        await supabase
          .from('staff_pins')
          .update(updateData)
          .eq('staff_id', staffId)

        const remainingAttempts = Math.max(0, maxAttempts - newFailedAttempts)
        
        return { 
          valid: false, 
          staff: null, 
          error: remainingAttempts === 0 ? 'pin_locked' : 'invalid_credentials',
          remaining_attempts: remainingAttempts
        }
      }
    } catch (error) {
      console.error('PIN validation error:', error)
      return { valid: false, staff: null, error: 'network_error' }
    }
  }

  /**
   * Setup PIN for staff member
   */
  async setupPin(staffId: string, pin: string): Promise<{ success: boolean; error?: AuthError }> {
    try {
      // Validate PIN format
      if (!this.isValidPin(pin)) {
        return { success: false, error: 'invalid_credentials' }
      }

      const hashedPin = await this.hashPin(pin)
      
      const { error } = await supabase
        .from('staff_pins')
        .upsert({
          staff_id: staffId,
          pin_hash: hashedPin,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          failed_attempts: 0,
          locked_until: null
        })

      if (error) {
        console.error('PIN setup error:', error)
        return { success: false, error: 'network_error' }
      }

      await this.logAuthEvent('pin_setup', staffId, true)
      return { success: true }

    } catch (error) {
      console.error('PIN setup error:', error)
      await this.logAuthEvent('pin_setup', staffId, false, error instanceof Error ? error.message : 'Unknown error')
      return { success: false, error: 'network_error' }
    }
  }

  /**
   * Get available staff for current salon
   */
  async getAvailableStaff(): Promise<StaffMember[]> {
    try {
      if (!this.currentSession) return []

      const { data: staffData, error } = await supabase
        .from('staff')
        .select(`
          id,
          name,
          role,
          email,
          avatar_url,
          last_login,
          staff_pins (
            staff_id
          )
        `)
        .eq('salon_id', this.currentSession.profile.salon_id)
        .eq('is_active', true)

      if (error || !staffData) {
        console.error('Error fetching staff:', error)
        return []
      }

      return staffData.map(staff => ({
        id: staff.id,
        name: staff.name,
        role: staff.role as StaffRole,
        email: staff.email,
        has_pin: !!staff.staff_pins?.length,
        avatar_url: staff.avatar_url,
        last_login: staff.last_login,
        is_online: this.deviceSession?.staff_sessions.some(s => s.staff_id === staff.id && s.is_active) || false
      }))

    } catch (error) {
      console.error('Error getting available staff:', error)
      return []
    }
  }

  /**
   * Logout current user
   */
  async logout(): Promise<void> {
    try {
      if (this.currentSession) {
        await this.logAuthEvent('logout', this.currentSession.profile.staff_id, true)
      }

      await supabase.auth.signOut()
      await this.clearSession()
      
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  /**
   * Refresh authentication session
   */
  async refreshSession(): Promise<{ success: boolean; session?: AuthSession }> {
    try {
      const { data, error } = await supabase.auth.refreshSession()
      
      if (error || !data.session) {
        await this.clearSession()
        return { success: false }
      }

      if (this.currentSession && data.session?.access_token && data.session?.expires_at) {
        this.currentSession.session_token = data.session.access_token
        this.currentSession.expires_at = new Date(data.session.expires_at * 1000).toISOString()
        await this.saveSessionToStorage(this.currentSession)
      }

      return { 
        success: true, 
        ...(this.currentSession && { session: this.currentSession })
      }

    } catch (error) {
      console.error('Session refresh error:', error)
      return { success: false }
    }
  }

  /**
   * Utility methods
   */
  async hashPin(pin: string): Promise<string> {
    return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, pin + this.deviceId)
  }

  isValidPin(pin: string): boolean {
    const config = DEFAULT_AUTH_CONFIG.pin
    return pin.length >= config.minLength && 
           pin.length <= config.maxLength && 
           /^\d+$/.test(pin) &&
           (config.allowRepeating || !(/(.)\1{2,}/.test(pin)))
  }

  mapSupabaseError(errorMessage: string): AuthError {
    if (errorMessage.includes('Invalid login credentials')) {
      return 'invalid_credentials'
    }
    if (errorMessage.includes('Email not confirmed')) {
      return 'invalid_credentials'
    }
    return 'network_error'
  }

  /**
   * Storage management
   */
  private async saveSessionToStorage(session: AuthSession): Promise<void> {
    await AsyncStorage.setItem('auth_session', JSON.stringify(session))
  }

  private async saveDeviceSession(): Promise<void> {
    if (this.deviceSession) {
      await AsyncStorage.setItem(STORAGE_KEYS.DEVICE_SESSION, JSON.stringify(this.deviceSession))
    }
  }

  private async getDeviceSession(): Promise<DeviceSession | null> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.DEVICE_SESSION)
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  }

  private async clearSession(): Promise<void> {
    this.currentSession = null
    await AsyncStorage.multiRemove(['auth_session', STORAGE_KEYS.DEVICE_SESSION])
  }

  /**
   * Audit logging
   */
  private async logAuthEvent(
    eventType: AuthEvent['event_type'], 
    staffId: string, 
    success: boolean, 
    errorMessage?: string
  ): Promise<void> {
    try {
      const event: Omit<AuthEvent, 'id'> = {
        salon_id: this.currentSession?.profile.salon_id || '',
        staff_id: staffId,
        event_type: eventType,
        device_id: this.deviceId,
        success,
        ...(errorMessage && { error_message: errorMessage }),
        created_at: new Date().toISOString()
      }

      await supabase.from('auth_events').insert(event)
    } catch (error) {
      console.error('Failed to log auth event:', error)
    }
  }

  /**
   * Getters
   */
  getCurrentSession(): AuthSession | null {
    return this.currentSession
  }

  getDeviceSessionSync(): DeviceSession | null {
    return this.deviceSession
  }

  isAuthenticated(): boolean {
    return !!this.currentSession && new Date(this.currentSession.expires_at) > new Date()
  }
}

/**
 * Singleton instance
 */
export const authService = new AuthService()
export default authService