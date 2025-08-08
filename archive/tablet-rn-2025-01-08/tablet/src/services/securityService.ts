/**
 * Security Service for SalonX Tablet
 * Handles security validation, audit logging, and threat detection
 */

import AsyncStorage from '@react-native-async-storage/async-storage'
import { Platform, Dimensions } from 'react-native'
import { supabase } from './supabase'
import { AuthEvent, AuthError } from '../types/auth'
import * as Crypto from 'expo-crypto'
import * as Device from 'expo-device'

/**
 * Security configuration
 */
const SECURITY_CONFIG = {
  maxFailedAttempts: 5,
  lockoutDurationMinutes: 30,
  sessionTimeoutHours: 8,
  maxConcurrentSessions: 3,
  auditRetentionDays: 90,
  suspiciousActivityThreshold: 10,
  deviceTrustDurationDays: 30
} as const

/**
 * Device fingerprint for security tracking
 */
interface DeviceFingerprint {
  id: string
  platform: string
  model: string
  osVersion: string
  screenDimensions: string
  timezone: string
  created_at: string
}

/**
 * Security event types for enhanced monitoring
 */
type SecurityEventType = 
  | 'login_attempt'
  | 'login_success'
  | 'login_failure'
  | 'pin_attempt'
  | 'pin_success'
  | 'pin_failure'
  | 'session_timeout'
  | 'suspicious_activity'
  | 'device_change'
  | 'unauthorized_access'
  | 'data_breach_attempt'

/**
 * Enhanced security event
 */
interface SecurityEvent extends Omit<AuthEvent, 'event_type'> {
  event_type: SecurityEventType
  severity: 'low' | 'medium' | 'high' | 'critical'
  device_fingerprint: string
  location_data?: {
    ip_address: string
    user_agent: string
    timezone: string
  }
  additional_data?: Record<string, any>
}

/**
 * Security threat assessment
 */
interface ThreatAssessment {
  riskLevel: 'low' | 'medium' | 'high' | 'critical'
  reasons: string[]
  recommendations: string[]
  shouldBlock: boolean
  shouldAlert: boolean
}

/**
 * Comprehensive security service
 */
export class SecurityService {
  private deviceFingerprint: DeviceFingerprint | null = null
  private securityEvents: SecurityEvent[] = []
  private threatLevel: 'low' | 'medium' | 'high' | 'critical' = 'low'

  constructor() {
    this.initializeDeviceFingerprint()
    this.loadSecurityEvents()
  }

  /**
   * Initialize device fingerprint for security tracking
   */
  private async initializeDeviceFingerprint(): Promise<void> {
    try {
      // Check for existing fingerprint
      const stored = await AsyncStorage.getItem('device_fingerprint')
      if (stored) {
        this.deviceFingerprint = JSON.parse(stored)
        return
      }

      // Create new device fingerprint
      const { width, height } = Dimensions.get('screen')
      const deviceId = await this.generateSecureDeviceId()

      this.deviceFingerprint = {
        id: deviceId,
        platform: Platform.OS,
        model: Device.modelName || 'Unknown',
        osVersion: Device.osVersion || 'Unknown',
        screenDimensions: `${width}x${height}`,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        created_at: new Date().toISOString()
      }

      await AsyncStorage.setItem('device_fingerprint', JSON.stringify(this.deviceFingerprint))
      
      // Log device registration
      await this.logSecurityEvent('device_change', '', true, 'low', {
        action: 'device_registered',
        fingerprint: this.deviceFingerprint
      })

    } catch (error) {
      console.error('Failed to initialize device fingerprint:', error)
    }
  }

  /**
   * Generate secure device identifier
   */
  private async generateSecureDeviceId(): Promise<string> {
    const { width, height } = Dimensions.get('screen')
    const deviceData = [
      Platform.OS,
      Device.modelName || 'Unknown',
      Device.osVersion || 'Unknown',
      `${width}x${height}`,
      Date.now().toString()
    ].join('|')

    return await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, deviceData)
  }

  /**
   * Load security events from storage for offline analysis
   */
  private async loadSecurityEvents(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem('security_events')
      if (stored) {
        this.securityEvents = JSON.parse(stored)
      }
    } catch (error) {
      console.error('Failed to load security events:', error)
      this.securityEvents = []
    }
  }

  /**
   * Save security events to storage
   */
  private async saveSecurityEvents(): Promise<void> {
    try {
      // Keep only recent events to prevent storage bloat
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - SECURITY_CONFIG.auditRetentionDays)
      
      const recentEvents = this.securityEvents.filter(
        event => new Date(event.created_at) > cutoffDate
      )

      await AsyncStorage.setItem('security_events', JSON.stringify(recentEvents))
      this.securityEvents = recentEvents
    } catch (error) {
      console.error('Failed to save security events:', error)
    }
  }

  /**
   * Log comprehensive security event
   */
  async logSecurityEvent(
    eventType: SecurityEventType,
    staffId: string,
    success: boolean,
    severity: SecurityEvent['severity'],
    additionalData?: Record<string, any>
  ): Promise<void> {
    try {
      const securityEvent: Omit<SecurityEvent, 'id'> = {
        salon_id: '', // Will be populated from current session
        staff_id: staffId,
        event_type: eventType,
        severity,
        device_id: this.deviceFingerprint?.id || 'unknown',
        device_fingerprint: JSON.stringify(this.deviceFingerprint),
        success,
        created_at: new Date().toISOString(),
        additional_data: additionalData
      }

      // Store locally
      this.securityEvents.push(securityEvent as SecurityEvent)
      await this.saveSecurityEvents()

      // Store in database
      await supabase.from('security_events').insert(securityEvent)

      // Analyze for threats
      await this.analyzeThreatLevel()

    } catch (error) {
      console.error('Failed to log security event:', error)
    }
  }

  /**
   * Validate authentication attempt
   */
  async validateAuthAttempt(
    email: string,
    deviceInfo?: Record<string, any>
  ): Promise<ThreatAssessment> {
    const assessment: ThreatAssessment = {
      riskLevel: 'low',
      reasons: [],
      recommendations: [],
      shouldBlock: false,
      shouldAlert: false
    }

    try {
      // Check recent failed attempts
      const recentFailures = this.getRecentEvents('login_failure', 60) // Last hour
      if (recentFailures.length >= SECURITY_CONFIG.maxFailedAttempts) {
        assessment.riskLevel = 'high'
        assessment.reasons.push('Too many recent failed login attempts')
        assessment.shouldBlock = true
        assessment.recommendations.push('Wait before attempting login again')
      }

      // Check for suspicious patterns
      const recentEvents = this.getRecentEvents('login_attempt', 1440) // Last 24 hours
      if (recentEvents.length > SECURITY_CONFIG.suspiciousActivityThreshold) {
        assessment.riskLevel = 'medium'
        assessment.reasons.push('Unusual number of login attempts')
        assessment.shouldAlert = true
      }

      // Check device fingerprint changes
      if (deviceInfo && this.deviceFingerprint) {
        const currentFingerprint = JSON.stringify(deviceInfo)
        const storedFingerprint = JSON.stringify(this.deviceFingerprint)
        
        if (currentFingerprint !== storedFingerprint) {
          assessment.riskLevel = 'medium'
          assessment.reasons.push('Device fingerprint has changed')
          assessment.recommendations.push('Verify device identity')
        }
      }

      // Check for rapid-fire attempts (potential bot)
      const lastMinuteAttempts = this.getRecentEvents('login_attempt', 1)
      if (lastMinuteAttempts.length > 3) {
        assessment.riskLevel = 'high'
        assessment.reasons.push('Rapid successive login attempts detected')
        assessment.shouldBlock = true
      }

      return assessment

    } catch (error) {
      console.error('Auth validation error:', error)
      // Fail secure - block on error
      assessment.riskLevel = 'critical'
      assessment.shouldBlock = true
      assessment.reasons.push('Security validation failed')
      return assessment
    }
  }

  /**
   * Validate PIN attempt for security
   */
  async validatePinAttempt(
    staffId: string,
    pin: string
  ): Promise<ThreatAssessment> {
    const assessment: ThreatAssessment = {
      riskLevel: 'low',
      reasons: [],
      recommendations: [],
      shouldBlock: false,
      shouldAlert: false
    }

    try {
      // Check recent PIN failures for this staff
      const recentFailures = this.securityEvents.filter(event => 
        event.event_type === 'pin_failure' &&
        event.staff_id === staffId &&
        this.isRecentEvent(event, 60) // Last hour
      )

      if (recentFailures.length >= 3) {
        assessment.riskLevel = 'high'
        assessment.reasons.push('Multiple recent PIN failures')
        assessment.shouldBlock = true
        assessment.recommendations.push('PIN temporarily locked for security')
      }

      // Check for weak PIN patterns
      if (this.isWeakPin(pin)) {
        assessment.riskLevel = 'medium'
        assessment.reasons.push('PIN appears to use weak pattern')
        assessment.recommendations.push('Consider using a stronger PIN')
      }

      // Check for brute force patterns
      const allRecentPinAttempts = this.getRecentEvents('pin_attempt', 10)
      if (allRecentPinAttempts.length > 20) {
        assessment.riskLevel = 'critical'
        assessment.reasons.push('Potential brute force attack detected')
        assessment.shouldBlock = true
        assessment.shouldAlert = true
      }

      return assessment

    } catch (error) {
      console.error('PIN validation error:', error)
      assessment.riskLevel = 'critical'
      assessment.shouldBlock = true
      return assessment
    }
  }

  /**
   * Monitor session for suspicious activity
   */
  async monitorSession(staffId: string, activity: string): Promise<void> {
    try {
      // Log activity for pattern analysis
      await this.logSecurityEvent('login_success', staffId, true, 'low', {
        activity,
        timestamp: new Date().toISOString()
      })

      // Check for unusual patterns
      const recentActivity = this.securityEvents.filter(event =>
        event.staff_id === staffId &&
        this.isRecentEvent(event, 60) // Last hour
      )

      // Alert on suspicious volume
      if (recentActivity.length > 50) {
        await this.logSecurityEvent('suspicious_activity', staffId, false, 'high', {
          reason: 'Unusual activity volume',
          activity_count: recentActivity.length
        })
      }

    } catch (error) {
      console.error('Session monitoring error:', error)
    }
  }

  /**
   * Get security audit report
   */
  async getSecurityAuditReport(staffId?: string): Promise<{
    summary: {
      totalEvents: number
      failedLogins: number
      suspiciousActivity: number
      threatLevel: string
    }
    recentEvents: SecurityEvent[]
    recommendations: string[]
  }> {
    try {
      const filteredEvents = staffId 
        ? this.securityEvents.filter(e => e.staff_id === staffId)
        : this.securityEvents

      const failedLogins = filteredEvents.filter(e => 
        e.event_type === 'login_failure'
      ).length

      const suspiciousActivity = filteredEvents.filter(e => 
        e.severity === 'high' || e.severity === 'critical'
      ).length

      const recentEvents = filteredEvents
        .filter(e => this.isRecentEvent(e, 1440)) // Last 24 hours
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 50)

      const recommendations = this.generateSecurityRecommendations(filteredEvents)

      return {
        summary: {
          totalEvents: filteredEvents.length,
          failedLogins,
          suspiciousActivity,
          threatLevel: this.threatLevel
        },
        recentEvents,
        recommendations
      }

    } catch (error) {
      console.error('Security audit report error:', error)
      throw error
    }
  }

  /**
   * Clear security data (for device reset)
   */
  async clearSecurityData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        'device_fingerprint',
        'security_events'
      ])
      
      this.deviceFingerprint = null
      this.securityEvents = []
      this.threatLevel = 'low'

    } catch (error) {
      console.error('Failed to clear security data:', error)
    }
  }

  /**
   * Private helper methods
   */
  private getRecentEvents(eventType: SecurityEventType, minutesBack: number): SecurityEvent[] {
    return this.securityEvents.filter(event =>
      event.event_type === eventType &&
      this.isRecentEvent(event, minutesBack)
    )
  }

  private isRecentEvent(event: SecurityEvent, minutesBack: number): boolean {
    const eventTime = new Date(event.created_at).getTime()
    const cutoff = Date.now() - (minutesBack * 60 * 1000)
    return eventTime > cutoff
  }

  private isWeakPin(pin: string): boolean {
    // Check for common weak patterns
    const weakPatterns = [
      /1234/, /4321/, /0000/, /1111/, /2222/, /3333/, 
      /4444/, /5555/, /6666/, /7777/, /8888/, /9999/,
      /0123/, /3210/, /1357/, /2468/
    ]

    return weakPatterns.some(pattern => pattern.test(pin))
  }

  private async analyzeThreatLevel(): Promise<void> {
    try {
      const recentHighSeverity = this.securityEvents.filter(event =>
        (event.severity === 'high' || event.severity === 'critical') &&
        this.isRecentEvent(event, 1440) // Last 24 hours
      )

      if (recentHighSeverity.length >= 5) {
        this.threatLevel = 'critical'
      } else if (recentHighSeverity.length >= 3) {
        this.threatLevel = 'high'
      } else if (recentHighSeverity.length >= 1) {
        this.threatLevel = 'medium'
      } else {
        this.threatLevel = 'low'
      }

    } catch (error) {
      console.error('Threat analysis error:', error)
    }
  }

  private generateSecurityRecommendations(events: SecurityEvent[]): string[] {
    const recommendations: string[] = []

    const failedLogins = events.filter(e => e.event_type === 'login_failure').length
    if (failedLogins > 5) {
      recommendations.push('多数のログイン失敗が検出されました。パスワードの強化を検討してください')
    }

    const pinFailures = events.filter(e => e.event_type === 'pin_failure').length
    if (pinFailures > 3) {
      recommendations.push('PIN入力失敗が多発しています。PINの変更を検討してください')
    }

    const highSeverityEvents = events.filter(e => 
      e.severity === 'high' || e.severity === 'critical'
    ).length
    if (highSeverityEvents > 0) {
      recommendations.push('セキュリティリスクが検出されました。管理者に報告してください')
    }

    if (recommendations.length === 0) {
      recommendations.push('セキュリティ状態は正常です')
    }

    return recommendations
  }

  /**
   * Getters
   */
  getDeviceFingerprint(): DeviceFingerprint | null {
    return this.deviceFingerprint
  }

  getThreatLevel(): string {
    return this.threatLevel
  }

  getRecentSecurityEvents(hours: number = 24): SecurityEvent[] {
    return this.securityEvents.filter(event =>
      this.isRecentEvent(event, hours * 60)
    )
  }
}

/**
 * Singleton instance
 */
export const securityService = new SecurityService()
export default securityService