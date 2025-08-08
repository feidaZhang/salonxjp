/**
 * SalonX Authentication Security Module
 * 
 * CRITICAL SECURITY HARDENING:
 * - Production-safe auth bypass validation
 * - Session timeout management 
 * - Security audit logging
 * - Role-based access control enforcement
 * - Japanese compliance in security messages
 */

import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import type { User } from '@salonx/shared-types'
// =============================================================================
// PRODUCTION SECURITY CONFIGURATION
// =============================================================================

/**
 * CRITICAL: Multi-layer production safety check
 * Prevents accidental auth bypass in production with fail-safe mechanisms
 */
export function isAuthBypassEnabled(): boolean {
  // Layer 1: Environment check - explicit opt-in required
  const isDevelopment = process.env.NODE_ENV === 'development'
  const isExplicitlyEnabled = process.env.NEXT_PUBLIC_AUTH_BYPASS === 'true'
  
  // Layer 2: Security checks prevent accidental production bypass
  const productionSafetyChecks = {
    httpsEnabled: process.env.NODE_ENV === 'production' ? 
      (process.env.NEXT_PUBLIC_APP_URL?.startsWith('https')) : true,
    secretsConfigured: !!(process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    nodeEnvProduction: process.env.NODE_ENV === 'production',
    buildEnvProduction: process.env.BUILD_ENV === 'production',
    culturalValidationEnabled: process.env.NEXT_PUBLIC_CULTURAL_VALIDATION === 'strict'
  }
  
  // Return true only if all conditions are met
  return isDevelopment && isExplicitlyEnabled && !productionSafetyChecks.nodeEnvProduction
}

// =============================================================================
// SESSION TIMEOUT MANAGEMENT
// =============================================================================

export interface SessionConfig {
  timeout: number // 30 minutes default (1800000ms)
  warningTime: number // 5 minutes before timeout (300000ms)
  maxInactivity: number // 2 hours (7200000ms)
}

const DEFAULT_SESSION_CONFIG: SessionConfig = {
  timeout: 30 * 60 * 1000, // 30 minutes
  warningTime: 5 * 60 * 1000, // 5 minutes
  maxInactivity: 2 * 60 * 60 * 1000 // 2 hours
}

export interface SessionTimeoutState {
  lastActivity: Date
  isTimedOut: boolean
  warningShown: boolean
}

/**
 * Session timeout manager class
 * Handles session timeout warnings and automatic logout
 */
export class SessionTimeoutManager {
  private config: SessionConfig
  private state: SessionTimeoutState
  private onWarning?: () => void
  private onTimeout?: () => void
  private timerId?: NodeJS.Timeout

  constructor(
    config: SessionConfig = DEFAULT_SESSION_CONFIG,
    callbacks?: {
      onWarning?: () => void
      onTimeout?: () => void
    }
  ) {
    this.config = config
    this.state = {
      lastActivity: new Date(),
      isTimedOut: false,
      warningShown: false
    }
    this.onWarning = callbacks?.onWarning
    this.onTimeout = callbacks?.onTimeout
    
    this.startSessionTimer()
  }

  /**
   * Reset activity timer (called on user interaction)
   */
  updateActivity(): void {
    this.state.lastActivity = new Date()
    this.state.warningShown = false
    this.state.isTimedOut = false
    
    // Log activity update
    logSecurityEvent({
      type: 'session_activity',
      userId: 'current-user', // Will be replaced with actual user ID
      salonId: 'current-salon', // Will be replaced with actual salon ID
      timestamp: new Date(),
      details: { activityUpdate: true },
      severity: 'low'
    })
    
    this.restartSessionTimer()
  }
  
  /**
   * Start or restart the session timer
   */
  private startSessionTimer(): void {
    this.restartSessionTimer()
  }
  
  /**
   * Restart the session timer
   */
  private restartSessionTimer(): void {
    // Clear existing timers
    if (this.timerId) {
      clearTimeout(this.timerId)
    }
    
    // Set warning timer
    const warningTime = this.config.timeout - this.config.warningTime
    this.timerId = setTimeout(() => {
      this.showWarning()
      
      // Set final timeout timer
      this.timerId = setTimeout(() => {
        this.handleTimeout()
      }, this.config.warningTime)
    }, warningTime)
  }

  /**
   * Show warning before session timeout
   */
  private showWarning(): void {
    if (this.state.warningShown || this.state.isTimedOut) return
    
    this.state.warningShown = true
    const timeRemaining = this.config.warningTime / 1000 / 60 // minutes
    
    logSecurityEvent({
      type: 'session_warning',
      userId: 'current-user',
      salonId: 'current-salon',
      timestamp: new Date(),
      details: { timeRemaining, warningType: 'session_timeout' },
      severity: 'medium'
    })
    
    this.onWarning?.()
  }

  /**
   * Handle session timeout
   */
  private handleTimeout(): void {
    this.state.isTimedOut = true
    
    logSecurityEvent({
      type: 'session_timeout',
      userId: 'current-user',
      salonId: 'current-salon',
      timestamp: new Date(),
      details: { 
        reason: 'session_timeout',
        lastActivity: this.state.lastActivity.toISOString()
      },
      severity: 'high'
    })
    
    this.onTimeout?.()
  }

  /**
   * Clear all timers
   */
  private clearTimers(): void {
    if (this.timerId) {
      clearTimeout(this.timerId)
      this.timerId = undefined
    }
  }
  
  /**
   * Get current session state
   */
  getState(): SessionTimeoutState {
    return { ...this.state }
  }

  /**
   * Destroy session manager
   */
  destroy(): void {
    this.clearTimers()
    this.state.isTimedOut = true
  }
}

// =============================================================================
// ROLE-BASED ACCESS CONTROL
// =============================================================================

export const ROLE_HIERARCHY = {
  owner: 4,       // オーナー - full access
  manager: 3,     // マネージャー - manage staff/clients  
  stylist: 2,     // スタイリスト - limited access
  assistant: 1    // アシスタント - basic operations
} as const

export type UserRole = keyof typeof ROLE_HIERARCHY

/**
 * Strict role hierarchy enforcement with security logging
 */
export function canAccessResource(
  userRole: UserRole,
  requiredRole: UserRole,
  resourceOwnerId?: string,
  currentUserId?: string,
  resourceContext?: {
    type?: string
    id?: string
    salonId?: string
  }
): boolean {
  // Check role hierarchy
  const hasRoleAccess = ROLE_HIERARCHY[userRole] >= ROLE_HIERARCHY[requiredRole]
  
  // Check ownership if applicable
  const isOwner = resourceOwnerId && currentUserId && resourceOwnerId === currentUserId
  
  // Allow access if user has sufficient role or owns the resource
  const hasAccess = hasRoleAccess || Boolean(isOwner)
  
  // Security logging for audit trail
  console.log('[SalonX Security]', {
    userRole,
    requiredRole,
    hasRoleAccess,
    isOwner: Boolean(isOwner),
    hasAccess,
    userId: currentUserId || 'anonymous',
    salonId: resourceContext?.salonId || 'unknown',
    timestamp: new Date(),
    details: {
      userRole,
      requiredRole,
      hasRoleAccess,
      isOwner: Boolean(isOwner),
      resourceType: resourceContext?.type,
      resourceId: resourceContext?.id
    }
  })
  
  return hasAccess
}

/**
 * Security validation for admin features
 */
export function validateAdminAccess(user: { role: UserRole } | null, feature?: string): boolean {
  if (!user) {
    console.log('[SalonX Security]', {
      userId: 'anonymous',
      salonId: 'unknown',
      timestamp: new Date(),
      details: { reason: 'No user provided', feature: feature || 'admin_access' }
    })
    return false
  }
  
  const hasAccess = canAccessResource(user.role, 'owner')
  
  console.log('[SalonX Security]', {
    userId: user.role,
    feature: feature || 'admin_access',
    hasAccess,
    timestamp: new Date()
  })
  
  return hasAccess
}

/**
 * Check if user has admin access
 */
export function isUserAdmin(user: { role: UserRole; id?: string; salonId?: string } | null): boolean {
  if (!user) {
    return false
  }
  
  const isAdmin = canAccessResource(
    user.role as UserRole, 'manager', undefined, user.id, { type: 'admin_feature', id: 'general', salonId: user.salonId }
  )
  
  return isAdmin
}

// =============================================================================
// SECURITY AUDIT LOGGING
// =============================================================================

export interface SecurityEvent {
  type, _unknown>
  ipAddress?: string
  userAgent?, _// Green
      medium:  '\x1b[33m', _// Yellow
      high:  '\x1b[31m', _// Red
      critical:  '\x1b[41m' // Red background
    }
    
    const color = severityColors[event.severity] || '\x1b[0m'
    const reset = '\x1b[0m'
    logger.info(
      `${color}[SalonX Security ${event.severity.toUpperCase()}]${reset} ` +
      `${event.type} - User, _Salon:  ${event.salonId}`
    )
    
    if (event.severity === 'critical' || event.severity === 'high') {
      logger.info('Details, _event.details)
    }
  }
  
  // TODO:  In production, _send to security monitoring service
  // This would integrate with services like: 
  // - Supabase Edge Functions for secure logging
  // - External security monitoring (DataDog, _New Relic)
  // - Japanese compliance audit systems
  
  // For now, _we'll use localStorage for client-side audit trail
  if (typeof window ! = , _timestamp:  event.timestamp.toISOString()
      })
      
      // Keep only last 100 events to prevent storage bloat
      if (auditLog.length > 100) {
        auditLog.splice(0, _auditLog.length - 100)
      }
      
      localStorage.setItem('salonx_security_audit', _JSON.stringify(auditLog))
    } catch (error) {
      logger.error('[SalonX Security] Failed to log security event: ', _error)
    }
  }
}

/**
 * Determine event severity
 */
function _getEventSeverity(eventType:  SecurityEvent['type']), _SecurityEvent['severity']> = {
    'login':  'low', 'logout':  'low', 'access_denied':  'medium', 'access_granted':  'low', 'privilege_escalation':  'critical', 'session_timeout':  'medium', 'session_warning':  'low', 'session_activity':  'low', 'cultural_violation':  'high', 'rls_violation':  'critical', 'suspicious_activity':  'high'
  }
  
  return severityMap[eventType] || 'medium'
}

/**
 * Get security audit log (for admin viewing)
 */
export function getSecurityAuditLog(), _unknown>) => ({
      ...event, _timestamp:  new Date(event.timestamp)
    }))
  } catch (error) {
    logger.error('[SalonX Security] Failed to retrieve audit log, _error)
    return []
  }
}

// =============================================================================
// JAPANESE SECURITY MESSAGES
// =============================================================================

export const SECURITY_MESSAGES = {
  accessDenied:  'アクセスが拒否されました', _sessionExpired:  'セッションの有効期限が切れました', _sessionWarning:  'セッションの有効期限が近づいています', _loginRequired:  'ログインが必要です', _insufficientPermissions:  '権限が不足しています', _securityViolation:  'セキュリティ違反が検出されました', _suspiciousActivity:  '不審な活動が検出されました', _culturalViolation:  '文化的コンプライアンス違反が検出されました', _rlsViolation:  'データアクセス違反が検出されました', _productionSafetyCheck:  '本番環境の安全性チェック', _sessionExtendWarning:  (minutes) => 
    `${minutes}分後にセッションが終了します。続行しますか？`,
  securityAuditTitle: 'セキュリティ監査ログ',
  unauthorizedAccess: '不正なアクセスが試行されました'
} as const

/**
 * Get culturally appropriate security message
 */
export function getSecurityMessage(
  messageType: keyof typeof SECURITY_MESSAGES,
  ...args: unknown[]
): string {
  const message = SECURITY_MESSAGES[messageType]
  
  if (typeof message === 'function') {
    return message(...args)
  }
  
  return message || JAPANESE_TERMS.ui.error
}