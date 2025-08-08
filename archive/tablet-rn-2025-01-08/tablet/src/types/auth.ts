/**
 * Authentication Type Definitions for SalonX Tablet
 * Multi-tenant authentication with shared device support
 */

import { User } from '@supabase/supabase-js'

/**
 * Staff role hierarchy for role-based access control
 */
export type StaffRole = 'owner' | 'manager' | 'stylist' | 'assistant'

/**
 * Authentication session state
 */
export type AuthState = 'loading' | 'authenticated' | 'unauthenticated' | 'switching_staff'

/**
 * Multi-tenant staff profile with salon context
 * Note: "user" refers to authentication user record, not customer
 */
export interface UserProfile {
  id: string
  email: string
  salon_id: string
  staff_id: string
  name: string
  role: StaffRole
  is_active: boolean
  avatar_url?: string
  created_at: string
  updated_at: string
}

/**
 * Staff member for quick switching
 */
export interface StaffMember {
  id: string
  name: string
  role: StaffRole
  email: string
  has_pin: boolean
  avatar_url?: string
  last_login?: string
  is_online: boolean
}

/**
 * Authentication session with salon context
 */
export interface AuthSession {
  user: User
  profile: UserProfile
  salon_id: string
  session_token: string
  expires_at: string
  created_at: string
}

/**
 * PIN authentication for staff switching
 */
export interface PinAuth {
  staff_id: string
  pin_hash: string
  created_at: string
  updated_at: string
  failed_attempts: number
  locked_until?: string
}

/**
 * Device session management for shared iPad
 */
export interface DeviceSession {
  device_id: string
  salon_id: string
  current_staff_id: string
  staff_sessions: StaffSession[]
  last_activity: string
  auto_lock_timeout: number // minutes
}

/**
 * Individual staff session on shared device
 */
export interface StaffSession {
  staff_id: string
  session_token: string
  logged_in_at: string
  last_activity: string
  is_active: boolean
  role: StaffRole
  pin_verified: boolean
}

/**
 * Authentication event for audit logging
 */
export interface AuthEvent {
  id: string
  salon_id: string
  staff_id: string
  event_type: 'login' | 'logout' | 'pin_setup' | 'pin_verify' | 'session_expired' | 'forced_logout'
  device_id: string
  ip_address?: string
  user_agent?: string
  success: boolean
  error_message?: string
  created_at: string
}

/**
 * Authentication error types
 */
export type AuthError = 
  | 'invalid_credentials'
  | 'salon_not_found'
  | 'staff_inactive'
  | 'pin_locked'
  | 'session_expired'
  | 'network_error'
  | 'pin_required'
  | 'device_unauthorized'

/**
 * PIN validation result
 */
export interface PinValidationResult {
  valid: boolean
  staff: StaffMember | null
  error?: AuthError
  remaining_attempts?: number
}

/**
 * Authentication context value
 */
export interface AuthContextValue {
  // Current state
  state: AuthState
  user: User | null
  profile: UserProfile | null
  session: AuthSession | null
  
  // Device state for shared iPad
  deviceSession: DeviceSession | null
  availableStaff: StaffMember[]
  currentStaff: StaffMember | null
  
  // Authentication actions
  login: (email: string, password: string) => Promise<{ success: boolean; error?: AuthError }>
  logout: () => Promise<void>
  
  // Staff switching for shared device
  switchToStaff: (staffId: string, pin: string) => Promise<{ success: boolean; error?: AuthError }>
  addStaffToDevice: (email: string, password: string) => Promise<{ success: boolean; error?: AuthError }>
  removeStaffFromDevice: (staffId: string) => Promise<void>
  
  // PIN management
  setupPin: (pin: string) => Promise<{ success: boolean; error?: AuthError }>
  changePin: (currentPin: string, newPin: string) => Promise<{ success: boolean; error?: AuthError }>
  validatePin: (pin: string) => Promise<PinValidationResult>
  
  // Session management
  refreshSession: () => Promise<void>
  lockDevice: () => void
  unlockDevice: (pin: string) => Promise<{ success: boolean; error?: AuthError }>
  
  // Utilities
  hasRole: (requiredRole: StaffRole) => boolean
  isOwnerOrManager: () => boolean
  getSessionTimeRemaining: () => number // minutes
}

/**
 * PIN setup configuration
 */
export interface PinConfig {
  minLength: number
  maxLength: number
  allowRepeating: boolean
  maxFailedAttempts: number
  lockoutDurationMinutes: number
}

/**
 * Session configuration
 */
export interface SessionConfig {
  durationHours: number
  renewalThresholdMinutes: number
  autoLockMinutes: number
  maxConcurrentSessions: number
}

/**
 * Authentication configuration
 */
export interface AuthConfig {
  pin: PinConfig
  session: SessionConfig
  enableBiometric: boolean
  enableOfflineAuth: boolean
  auditLogging: boolean
}

/**
 * Default authentication configuration
 */
export const DEFAULT_AUTH_CONFIG: AuthConfig = {
  pin: {
    minLength: 4,
    maxLength: 6,
    allowRepeating: false,
    maxFailedAttempts: 3,
    lockoutDurationMinutes: 15
  },
  session: {
    durationHours: 8,
    renewalThresholdMinutes: 30,
    autoLockMinutes: 15,
    maxConcurrentSessions: 5
  },
  enableBiometric: true,
  enableOfflineAuth: true,
  auditLogging: true
}

/**
 * Role hierarchy for permission checking
 */
export const ROLE_HIERARCHY: Record<StaffRole, number> = {
  owner: 4,
  manager: 3,
  stylist: 2,
  assistant: 1
}

/**
 * Utility function to check if a role has sufficient permissions
 */
export function hasRolePermission(userRole: StaffRole, requiredRole: StaffRole): boolean {
  return ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
}

/**
 * Validate Japanese cultural compliance in text
 */
export function validateJapaneseCompliance(text: string): { valid: boolean; issues: string[] } {
  const issues: string[] = []
  
  // Check for forbidden terms
  const forbiddenTerms = ['customer', 'user', 'client']
  forbiddenTerms.forEach(term => {
    if (text.toLowerCase().includes(term)) {
      issues.push(`Forbidden term "${term}" found. Use "お客様" instead.`)
    }
  })
  
  // Check for proper staff terminology
  if (text.includes('staff') && !text.includes('スタッフ')) {
    issues.push('Use "スタッフ" instead of "staff"')
  }
  
  return {
    valid: issues.length === 0,
    issues
  }
}

/**
 * Japanese translations for authentication terms
 */
export const AUTH_JAPANESE_TERMS = {
  login: 'ログイン',
  logout: 'ログアウト',
  staff: 'スタッフ',
  pin: 'PIN番号',
  session: 'セッション',
  switchStaff: 'スタッフ切替',
  deviceLocked: 'デバイスロック',
  sessionExpired: 'セッション期限切れ',
  pinRequired: 'PIN番号が必要です',
  
  roles: {
    owner: 'オーナー',
    manager: 'マネージャー',
    stylist: 'スタイリスト',
    assistant: 'アシスタント'
  },
  
  errors: {
    invalid_credentials: 'ログイン情報が正しくありません',
    salon_not_found: 'サロンが見つかりません',
    staff_inactive: 'このスタッフアカウントは無効になっています',
    pin_locked: 'PIN番号がロックされています。しばらくお待ちください',
    session_expired: 'セッションの有効期限が切れました',
    network_error: '申し訳ございません、ネットワークエラーが発生しました',
    pin_required: 'PIN番号の入力が必要です',
    device_unauthorized: 'このデバイスは認証されていません'
  }
} as const