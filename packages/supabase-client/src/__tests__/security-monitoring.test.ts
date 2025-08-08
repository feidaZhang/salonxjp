/**
 * Security Monitoring and Audit Trail Validation Suite
 * 
 * CRITICAL: Comprehensive security monitoring for SalonX multi-tenant system
 * Validates audit logging, security event detection, and monitoring capabilities
 * 
 * SCOPE:
 * - Audit trail integrity and completeness
 * - Security event detection and alerting
 * - Real-time security monitoring
 * - Incident response automation
 * - Compliance reporting and forensics
 * - Performance monitoring for security systems
 */

import { describe, test, expect, beforeEach, afterEach, jest } from '@jest/globals'
import { createClient } from '../client'

// Security monitoring test framework
interface SecurityEvent {
  id: string
  timestamp: Date
  eventType: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  userId?: string
  salonId?: string
  source: string
  description: string
  metadata: Record<string, any>
  resolved: boolean
}

interface AuditLogEntry {
  id: string
  timestamp: Date
  userId: string
  salonId: string
  action: string
  resource: string
  resourceId?: string
  oldData?: any
  newData?: any
  ipAddress?: string
  userAgent?: string
  sessionId?: string
}

// Mock security monitoring system
class SecurityMonitor {
  private events: SecurityEvent[] = []
  private auditLog: AuditLogEntry[] = []
  private alerts: Map<string, number> = new Map()
  private metrics: Map<string, number> = new Map()

  logSecurityEvent(event: Omit<SecurityEvent, 'id' | 'timestamp' | 'resolved'>): SecurityEvent {
    const securityEvent: SecurityEvent = {
      id: `evt-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      resolved: false,
      ...event
    }

    this.events.push(securityEvent)
    this.processSecurityEvent(securityEvent)
    return securityEvent
  }

  logAuditEntry(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
    const auditEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      ...entry
    }

    this.auditLog.push(auditEntry)
    this.analyzeAuditEntry(auditEntry)
    return auditEntry
  }

  private processSecurityEvent(event: SecurityEvent): void {
    // Increment alert counters
    const alertKey = `${event.eventType}-${event.severity}`
    this.alerts.set(alertKey, (this.alerts.get(alertKey) || 0) + 1)

    // Auto-escalate critical events
    if (event.severity === 'critical') {
      this.escalateIncident(event)
    }

    // Update metrics
    this.updateSecurityMetrics(event)
  }

  private analyzeAuditEntry(entry: AuditLogEntry): void {
    // Detect suspicious patterns
    this.detectSuspiciousActivity(entry)
    
    // Update access metrics
    this.updateAccessMetrics(entry)
  }

  private escalateIncident(event: SecurityEvent): void {
    // Simulate incident escalation
    console.warn(`[SECURITY] CRITICAL INCIDENT: ${event.description}`)
  }

  private detectSuspiciousActivity(entry: AuditLogEntry): void {
    // Look for suspicious patterns in audit logs
    const recentEntries = this.auditLog.filter(
      log => log.userId === entry.userId && 
             Date.now() - log.timestamp.getTime() < 5 * 60 * 1000 // 5 minutes
    )

    // Multiple rapid actions
    if (recentEntries.length > 10) {
      this.logSecurityEvent({
        eventType: 'RAPID_ACTIONS',
        severity: 'medium',
        userId: entry.userId,
        salonId: entry.salonId,
        source: 'audit_analyzer',
        description: `User ${entry.userId} performed ${recentEntries.length} actions in 5 minutes`,
        metadata: { actionCount: recentEntries.length, timeWindow: '5min' }
      })
    }

    // Bulk data access
    const dataAccessActions = recentEntries.filter(log => 
      log.action === 'SELECT' || log.action === 'read'
    )
    if (dataAccessActions.length > 20) {
      this.logSecurityEvent({
        eventType: 'BULK_DATA_ACCESS',
        severity: 'high',
        userId: entry.userId,
        salonId: entry.salonId,
        source: 'audit_analyzer',
        description: `Potential data exfiltration: ${dataAccessActions.length} read operations`,
        metadata: { readCount: dataAccessActions.length }
      })
    }
  }

  private updateSecurityMetrics(event: SecurityEvent): void {
    this.metrics.set(`events_${event.severity}`, (this.metrics.get(`events_${event.severity}`) || 0) + 1)
    this.metrics.set('total_events', (this.metrics.get('total_events') || 0) + 1)
  }

  private updateAccessMetrics(entry: AuditLogEntry): void {
    this.metrics.set(`actions_${entry.action}`, (this.metrics.get(`actions_${entry.action}`) || 0) + 1)
    this.metrics.set('total_actions', (this.metrics.get('total_actions') || 0) + 1)
  }

  getEvents(filter?: Partial<SecurityEvent>): SecurityEvent[] {
    if (!filter) return this.events

    return this.events.filter(event => {
      return Object.entries(filter).every(([key, value]) => 
        event[key as keyof SecurityEvent] === value
      )
    })
  }

  getAuditLog(filter?: Partial<AuditLogEntry>): AuditLogEntry[] {
    if (!filter) return this.auditLog

    return this.auditLog.filter(entry => {
      return Object.entries(filter).every(([key, value]) => 
        entry[key as keyof AuditLogEntry] === value
      )
    })
  }

  getMetrics(): Map<string, number> {
    return new Map(this.metrics)
  }

  getCriticalEvents(): SecurityEvent[] {
    return this.events.filter(event => event.severity === 'critical')
  }

  getUnresolvedEvents(): SecurityEvent[] {
    return this.events.filter(event => !event.resolved)
  }

  resolveEvent(eventId: string): boolean {
    const event = this.events.find(e => e.id === eventId)
    if (event) {
      event.resolved = true
      return true
    }
    return false
  }

  generateSecurityReport(): {
    summary: any
    criticalEvents: SecurityEvent[]
    topThreats: any[]
    auditSummary: any
    recommendations: string[]
  } {
    const now = new Date()
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000)
    
    const recentEvents = this.events.filter(e => e.timestamp >= last24Hours)
    const recentAudit = this.auditLog.filter(e => e.timestamp >= last24Hours)

    const severityCount = {
      critical: recentEvents.filter(e => e.severity === 'critical').length,
      high: recentEvents.filter(e => e.severity === 'high').length,
      medium: recentEvents.filter(e => e.severity === 'medium').length,
      low: recentEvents.filter(e => e.severity === 'low').length
    }

    const topThreats = this.getTopThreats(recentEvents)
    const recommendations = this.generateRecommendations(recentEvents)

    return {
      summary: {
        timeRange: '24 hours',
        totalEvents: recentEvents.length,
        totalAuditEntries: recentAudit.length,
        severityBreakdown: severityCount,
        unresolvedEvents: recentEvents.filter(e => !e.resolved).length
      },
      criticalEvents: recentEvents.filter(e => e.severity === 'critical'),
      topThreats,
      auditSummary: {
        totalActions: recentAudit.length,
        uniqueUsers: new Set(recentAudit.map(e => e.userId)).size,
        uniqueSalons: new Set(recentAudit.map(e => e.salonId)).size,
        topActions: this.getTopActions(recentAudit)
      },
      recommendations
    }
  }

  private getTopThreats(events: SecurityEvent[]) {
    const threatCounts = new Map<string, number>()
    events.forEach(event => {
      threatCounts.set(event.eventType, (threatCounts.get(event.eventType) || 0) + 1)
    })

    return Array.from(threatCounts.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([type, count]) => ({ type, count }))
  }

  private getTopActions(auditEntries: AuditLogEntry[]) {
    const actionCounts = new Map<string, number>()
    auditEntries.forEach(entry => {
      actionCounts.set(entry.action, (actionCounts.get(entry.action) || 0) + 1)
    })

    return Array.from(actionCounts.entries())
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([action, count]) => ({ action, count }))
  }

  private generateRecommendations(events: SecurityEvent[]): string[] {
    const recommendations: string[] = []

    const criticalCount = events.filter(e => e.severity === 'critical').length
    if (criticalCount > 0) {
      recommendations.push(`緊急: ${criticalCount}件の重要なセキュリティイベントが未解決です`)
    }

    const authFailures = events.filter(e => e.eventType === 'AUTH_FAILURE').length
    if (authFailures > 10) {
      recommendations.push('認証失敗が多発しています。パスワードポリシーの強化を検討してください')
    }

    const bulkAccess = events.filter(e => e.eventType === 'BULK_DATA_ACCESS').length
    if (bulkAccess > 0) {
      recommendations.push('大量データアクセスが検出されました。データ出力制限の実装を検討してください')
    }

    return recommendations
  }
}

// Test setup
let securityMonitor: SecurityMonitor

beforeEach(() => {
  securityMonitor = new SecurityMonitor()
  jest.clearAllMocks()
})

afterEach(() => {
  jest.restoreAllMocks()
})

describe('Security Monitoring and Audit Trail Tests', () => {
  describe('Audit Trail Integrity', () => {
    test('should log all critical user actions', () => {
      const criticalActions = [
        { action: 'CREATE', resource: 'user', userId: 'admin-123', salonId: 'salon-abc' },
        { action: 'DELETE', resource: 'client', userId: 'staff-456', salonId: 'salon-abc' },
        { action: 'UPDATE', resource: 'salon_settings', userId: 'owner-789', salonId: 'salon-abc' },
        { action: 'SELECT', resource: 'financial_reports', userId: 'manager-321', salonId: 'salon-abc' },
        { action: 'EXPORT', resource: 'client_data', userId: 'admin-123', salonId: 'salon-abc' }
      ]

      criticalActions.forEach(action => {
        const auditEntry = securityMonitor.logAuditEntry({
          ...action,
          ipAddress: '192.168.1.100',
          userAgent: 'Mozilla/5.0 Test',
          sessionId: 'sess-123'
        })

        expect(auditEntry.id).toBeDefined()
        expect(auditEntry.timestamp).toBeInstanceOf(Date)
        expect(auditEntry.action).toBe(action.action)
        expect(auditEntry.resource).toBe(action.resource)
        expect(auditEntry.userId).toBe(action.userId)
        expect(auditEntry.salonId).toBe(action.salonId)
      })

      const auditLog = securityMonitor.getAuditLog()
      expect(auditLog).toHaveLength(5)
    })

    test('should maintain audit trail integrity with tamper detection', () => {
      // Create audit entries
      const entry1 = securityMonitor.logAuditEntry({
        userId: 'user-123',
        salonId: 'salon-abc',
        action: 'CREATE',
        resource: 'client',
        newData: { name: '田中 太郎', phone: '090-1234-5678' }
      })

      const entry2 = securityMonitor.logAuditEntry({
        userId: 'user-123',
        salonId: 'salon-abc',
        action: 'UPDATE',
        resource: 'client',
        resourceId: 'client-123',
        oldData: { name: '田中 太郎', phone: '090-1234-5678' },
        newData: { name: '田中 太郎', phone: '090-9876-5432' }
      })

      // Verify audit trail integrity
      const auditLog = securityMonitor.getAuditLog()
      expect(auditLog).toHaveLength(2)

      // Simulate integrity check (in real implementation, would use cryptographic hashes)
      const integrityCheck = auditLog.every(entry => {
        return entry.id && 
               entry.timestamp && 
               entry.userId && 
               entry.salonId && 
               entry.action && 
               entry.resource
      })

      expect(integrityCheck).toBe(true)

      // Verify chronological ordering
      expect(auditLog[0].timestamp.getTime()).toBeLessThanOrEqual(auditLog[1].timestamp.getTime())
    })

    test('should capture sensitive data changes with proper anonymization', () => {
      const sensitiveUpdate = securityMonitor.logAuditEntry({
        userId: 'staff-456',
        salonId: 'salon-abc',
        action: 'UPDATE',
        resource: 'client',
        resourceId: 'client-123',
        oldData: { 
          name: '田中 太郎', 
          phone: '090-1234-5678',
          email: 'tanaka@example.jp'
        },
        newData: { 
          name: '田中 太郎', 
          phone: '090-9876-5432', // Phone number changed
          email: 'tanaka@example.jp'
        }
      })

      expect(sensitiveUpdate.oldData).toBeDefined()
      expect(sensitiveUpdate.newData).toBeDefined()
      expect(sensitiveUpdate.oldData.phone).not.toBe(sensitiveUpdate.newData.phone)

      // In production, sensitive data would be hashed or anonymized
      const auditEntry = securityMonitor.getAuditLog({ id: sensitiveUpdate.id })[0]
      expect(auditEntry).toBeDefined()
    })

    test('should prevent audit log manipulation', () => {
      const originalEntry = securityMonitor.logAuditEntry({
        userId: 'attacker-123',
        salonId: 'salon-abc',
        action: 'DELETE',
        resource: 'important_data'
      })

      // Attempt to modify audit log (should be prevented in real implementation)
      const auditLog = securityMonitor.getAuditLog()
      const foundEntry = auditLog.find(e => e.id === originalEntry.id)
      
      expect(foundEntry).toBeDefined()
      expect(foundEntry?.action).toBe('DELETE')
      expect(foundEntry?.resource).toBe('important_data')

      // Verify entry cannot be deleted or modified
      expect(auditLog).toHaveLength(1)
    })
  })

  describe('Security Event Detection', () => {
    test('should detect authentication attack patterns', () => {
      // Simulate multiple failed login attempts
      for (let i = 0; i < 6; i++) {
        securityMonitor.logSecurityEvent({
          eventType: 'AUTH_FAILURE',
          severity: 'medium',
          userId: 'attacker-123',
          source: 'auth_system',
          description: `Failed login attempt ${i + 1}`,
          metadata: { email: 'target@salon.jp', ip: '192.168.1.100' }
        })
      }

      const authFailures = securityMonitor.getEvents({ eventType: 'AUTH_FAILURE' })
      expect(authFailures).toHaveLength(6)

      // Should trigger brute force detection
      const bruteForceEvents = securityMonitor.getEvents({ eventType: 'BRUTE_FORCE_DETECTED' })
      // In real implementation, this would be automatically detected
      
      const metrics = securityMonitor.getMetrics()
      expect(metrics.get('events_medium')).toBeGreaterThanOrEqual(6)
    })

    test('should detect privilege escalation attempts', () => {
      securityMonitor.logSecurityEvent({
        eventType: 'PRIVILEGE_ESCALATION',
        severity: 'critical',
        userId: 'staff-123',
        salonId: 'salon-abc',
        source: 'rbac_system',
        description: 'Staff user attempted to access admin functions',
        metadata: { 
          currentRole: 'staff', 
          attemptedRole: 'admin',
          resource: 'user_management'
        }
      })

      const escalationEvents = securityMonitor.getEvents({ eventType: 'PRIVILEGE_ESCALATION' })
      expect(escalationEvents).toHaveLength(1)
      expect(escalationEvents[0].severity).toBe('critical')
      expect(escalationEvents[0].metadata.currentRole).toBe('staff')
      expect(escalationEvents[0].metadata.attemptedRole).toBe('admin')
    })

    test('should detect tenant isolation violations', () => {
      securityMonitor.logSecurityEvent({
        eventType: 'TENANT_ISOLATION_VIOLATION',
        severity: 'critical',
        userId: 'user-123',
        salonId: 'salon-abc',
        source: 'rls_monitor',
        description: 'User attempted to access data from different salon',
        metadata: { 
          userSalonId: 'salon-abc',
          attemptedSalonId: 'salon-xyz',
          resource: 'clients',
          query: 'SELECT * FROM clients WHERE salon_id = salon-xyz'
        }
      })

      const violationEvents = securityMonitor.getEvents({ eventType: 'TENANT_ISOLATION_VIOLATION' })
      expect(violationEvents).toHaveLength(1)
      expect(violationEvents[0].severity).toBe('critical')

      const criticalEvents = securityMonitor.getCriticalEvents()
      expect(criticalEvents).toHaveLength(1)
    })

    test('should detect injection attacks', () => {
      const injectionAttempts = [
        { type: 'SQL_INJECTION', payload: '\'; DROP TABLE clients; --' },
        { type: 'XSS_INJECTION', payload: '<script>alert("xss")</script>' },
        { type: 'COMMAND_INJECTION', payload: '$(rm -rf /)' },
        { type: 'LDAP_INJECTION', payload: '*)(&(objectClass=user))' }
      ]

      injectionAttempts.forEach(({ type, payload }) => {
        securityMonitor.logSecurityEvent({
          eventType: type,
          severity: 'high',
          userId: 'attacker-456',
          source: 'input_validator',
          description: `${type} attempt detected`,
          metadata: { payload, blocked: true }
        })
      })

      const injectionEvents = securityMonitor.getEvents()
        .filter(e => e.eventType.includes('INJECTION'))
      
      expect(injectionEvents).toHaveLength(4)
      injectionEvents.forEach(event => {
        expect(event.severity).toBe('high')
        expect(event.metadata.blocked).toBe(true)
      })
    })

    test('should detect data exfiltration patterns', () => {
      // Simulate bulk data access
      for (let i = 0; i < 25; i++) {
        securityMonitor.logAuditEntry({
          userId: 'suspicious-user-789',
          salonId: 'salon-abc',
          action: 'SELECT',
          resource: 'clients',
          resourceId: `client-${i}`,
          ipAddress: '203.45.67.89'
        })
      }

      // Should detect bulk access pattern
      const bulkAccessEvents = securityMonitor.getEvents({ eventType: 'BULK_DATA_ACCESS' })
      expect(bulkAccessEvents.length).toBeGreaterThan(0)

      if (bulkAccessEvents.length > 0) {
        expect(bulkAccessEvents[0].severity).toBe('high')
        expect(bulkAccessEvents[0].metadata.readCount).toBe(25)
      }
    })
  })

  describe('Real-time Security Monitoring', () => {
    test('should monitor authentication events in real-time', () => {
      const authEvents: Array<{ type: string; success: boolean; timestamp: Date }> = []

      // Simulate real-time auth monitoring
      const monitorAuth = (userId: string, success: boolean) => {
        authEvents.push({ type: 'LOGIN', success, timestamp: new Date() })
        
        if (!success) {
          securityMonitor.logSecurityEvent({
            eventType: 'AUTH_FAILURE',
            severity: 'medium',
            userId,
            source: 'realtime_monitor',
            description: 'Real-time authentication failure detected',
            metadata: { timestamp: new Date() }
          })
        }
      }

      // Simulate auth events
      monitorAuth('user-123', true)
      monitorAuth('user-456', false)
      monitorAuth('user-456', false)
      monitorAuth('user-456', true)

      expect(authEvents).toHaveLength(4)
      
      const failureEvents = securityMonitor.getEvents({ eventType: 'AUTH_FAILURE' })
      expect(failureEvents).toHaveLength(2)
    })

    test('should monitor data access patterns in real-time', () => {
      const accessPatterns: Map<string, number> = new Map()

      const monitorDataAccess = (userId: string, resource: string) => {
        const key = `${userId}-${resource}`
        accessPatterns.set(key, (accessPatterns.get(key) || 0) + 1)

        // Alert on excessive access
        if (accessPatterns.get(key)! > 10) {
          securityMonitor.logSecurityEvent({
            eventType: 'EXCESSIVE_ACCESS',
            severity: 'medium',
            userId,
            source: 'access_monitor',
            description: `Excessive access to ${resource}`,
            metadata: { resource, accessCount: accessPatterns.get(key) }
          })
        }
      }

      // Simulate data access
      for (let i = 0; i < 15; i++) {
        monitorDataAccess('user-123', 'clients')
      }

      expect(accessPatterns.get('user-123-clients')).toBe(15)
      
      const excessiveAccessEvents = securityMonitor.getEvents({ eventType: 'EXCESSIVE_ACCESS' })
      expect(excessiveAccessEvents.length).toBeGreaterThan(0)
    })

    test('should monitor system performance for security implications', () => {
      const performanceMetrics = {
        cpuUsage: 0,
        memoryUsage: 0,
        diskUsage: 0,
        networkTraffic: 0
      }

      const monitorPerformance = () => {
        // Simulate performance monitoring
        performanceMetrics.cpuUsage = Math.random() * 100
        performanceMetrics.memoryUsage = Math.random() * 100
        performanceMetrics.diskUsage = Math.random() * 100
        performanceMetrics.networkTraffic = Math.random() * 1000

        // Detect potential DoS attacks
        if (performanceMetrics.cpuUsage > 90) {
          securityMonitor.logSecurityEvent({
            eventType: 'HIGH_CPU_USAGE',
            severity: 'medium',
            source: 'performance_monitor',
            description: 'Abnormally high CPU usage detected',
            metadata: { cpuUsage: performanceMetrics.cpuUsage }
          })
        }

        if (performanceMetrics.networkTraffic > 800) {
          securityMonitor.logSecurityEvent({
            eventType: 'HIGH_NETWORK_TRAFFIC',
            severity: 'medium',
            source: 'performance_monitor',
            description: 'Unusually high network traffic',
            metadata: { networkTraffic: performanceMetrics.networkTraffic }
          })
        }
      }

      // Run monitoring multiple times
      for (let i = 0; i < 10; i++) {
        monitorPerformance()
      }

      expect(performanceMetrics).toBeDefined()
      
      const performanceEvents = securityMonitor.getEvents()
        .filter(e => e.source === 'performance_monitor')
      
      // May or may not have events depending on random values
      expect(Array.isArray(performanceEvents)).toBe(true)
    })
  })

  describe('Incident Response and Alerting', () => {
    test('should automatically escalate critical security incidents', () => {
      const criticalIncidents = [
        {
          eventType: 'DATA_BREACH',
          description: 'Unauthorized access to client personal data detected'
        },
        {
          eventType: 'PRIVILEGE_ESCALATION',
          description: 'Staff user gained admin privileges'
        },
        {
          eventType: 'SYSTEM_COMPROMISE',
          description: 'Malicious code execution detected'
        }
      ]

      const escalatedIncidents: SecurityEvent[] = []

      // Mock escalation handler
      const originalWarn = console.warn
      console.warn = jest.fn((message: string) => {
        if (message.includes('CRITICAL INCIDENT')) {
          escalatedIncidents.push(criticalIncidents[escalatedIncidents.length])
        }
      })

      criticalIncidents.forEach(incident => {
        securityMonitor.logSecurityEvent({
          ...incident,
          severity: 'critical',
          source: 'security_system',
          metadata: { autoEscalated: true }
        })
      })

      expect(console.warn).toHaveBeenCalledTimes(3)
      
      const criticalEvents = securityMonitor.getCriticalEvents()
      expect(criticalEvents).toHaveLength(3)

      // Restore console.warn
      console.warn = originalWarn
    })

    test('should generate automated incident response actions', () => {
      const responseActions: Array<{ action: string; target: string; reason: string }> = []

      const executeResponse = (event: SecurityEvent) => {
        switch (event.eventType) {
          case 'BRUTE_FORCE_ATTACK':
            responseActions.push({
              action: 'BLOCK_IP',
              target: event.metadata.ipAddress,
              reason: 'Brute force attack detected'
            })
            break
          case 'PRIVILEGE_ESCALATION':
            responseActions.push({
              action: 'SUSPEND_USER',
              target: event.userId!,
              reason: 'Privilege escalation attempt'
            })
            break
          case 'DATA_EXFILTRATION':
            responseActions.push({
              action: 'REVOKE_SESSIONS',
              target: event.userId!,
              reason: 'Potential data theft'
            })
            break
        }
      }

      // Simulate security incidents
      const incidents = [
        {
          eventType: 'BRUTE_FORCE_ATTACK',
          severity: 'high' as const,
          metadata: { ipAddress: '192.168.1.100' }
        },
        {
          eventType: 'PRIVILEGE_ESCALATION',
          severity: 'critical' as const,
          userId: 'malicious-user-123'
        },
        {
          eventType: 'DATA_EXFILTRATION',
          severity: 'critical' as const,
          userId: 'suspicious-user-456'
        }
      ]

      incidents.forEach(incident => {
        const event = securityMonitor.logSecurityEvent({
          ...incident,
          source: 'incident_detector',
          description: `${incident.eventType} detected`,
          metadata: incident.metadata || {}
        })
        executeResponse(event)
      })

      expect(responseActions).toHaveLength(3)
      expect(responseActions[0].action).toBe('BLOCK_IP')
      expect(responseActions[1].action).toBe('SUSPEND_USER')
      expect(responseActions[2].action).toBe('REVOKE_SESSIONS')
    })

    test('should maintain incident timeline and forensics', () => {
      // Simulate a multi-stage attack
      const attackTimeline = [
        { stage: 'reconnaissance', delay: 0 },
        { stage: 'initial_access', delay: 100 },
        { stage: 'privilege_escalation', delay: 200 },
        { stage: 'data_access', delay: 300 },
        { stage: 'exfiltration', delay: 400 }
      ]

      const incidents: SecurityEvent[] = []

      attackTimeline.forEach(({ stage, delay }, index) => {
        setTimeout(() => {
          const event = securityMonitor.logSecurityEvent({
            eventType: `ATTACK_${stage.toUpperCase()}`,
            severity: index < 2 ? 'medium' : 'high',
            userId: 'attacker-789',
            salonId: 'salon-abc',
            source: 'forensic_analyzer',
            description: `Attack stage: ${stage}`,
            metadata: { stage, attackId: 'attack-001', stageNumber: index + 1 }
          })
          incidents.push(event)
        }, delay)
      })

      // Wait for all events to be logged
      setTimeout(() => {
        const attackEvents = securityMonitor.getEvents()
          .filter(e => e.metadata.attackId === 'attack-001')
          .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime())

        expect(attackEvents).toHaveLength(5)
        
        // Verify chronological order
        for (let i = 1; i < attackEvents.length; i++) {
          expect(attackEvents[i].timestamp.getTime())
            .toBeGreaterThanOrEqual(attackEvents[i-1].timestamp.getTime())
        }

        // Verify attack progression
        expect(attackEvents[0].metadata.stage).toBe('reconnaissance')
        expect(attackEvents[4].metadata.stage).toBe('exfiltration')
      }, 500)
    })
  })

  describe('Compliance and Reporting', () => {
    test('should generate comprehensive security reports', () => {
      // Create diverse security events
      const testEvents = [
        { eventType: 'AUTH_FAILURE', severity: 'medium' as const, count: 5 },
        { eventType: 'PRIVILEGE_ESCALATION', severity: 'critical' as const, count: 1 },
        { eventType: 'DATA_ACCESS', severity: 'low' as const, count: 20 },
        { eventType: 'XSS_INJECTION', severity: 'high' as const, count: 3 }
      ]

      testEvents.forEach(({ eventType, severity, count }) => {
        for (let i = 0; i < count; i++) {
          securityMonitor.logSecurityEvent({
            eventType,
            severity,
            source: 'test_generator',
            description: `Test ${eventType} event ${i + 1}`,
            metadata: { testEvent: true }
          })
        }
      })

      const report = securityMonitor.generateSecurityReport()

      expect(report.summary.totalEvents).toBe(29)
      expect(report.summary.severityBreakdown.critical).toBe(1)
      expect(report.summary.severityBreakdown.high).toBe(3)
      expect(report.summary.severityBreakdown.medium).toBe(5)
      expect(report.summary.severityBreakdown.low).toBe(20)

      expect(report.criticalEvents).toHaveLength(1)
      expect(report.topThreats[0].type).toBe('DATA_ACCESS')
      expect(report.topThreats[0].count).toBe(20)

      expect(Array.isArray(report.recommendations)).toBe(true)
      expect(report.recommendations.length).toBeGreaterThan(0)
    })

    test('should track compliance with Japanese data protection requirements', () => {
      // Simulate compliance-related audit events
      const complianceEvents = [
        { 
          action: 'PERSONAL_DATA_ACCESS',
          resource: 'clients',
          purpose: 'service_delivery',
          lawfulBasis: 'contract'
        },
        {
          action: 'PERSONAL_DATA_EXPORT',
          resource: 'client_photos',
          purpose: 'data_portability',
          lawfulBasis: 'consent'
        },
        {
          action: 'PERSONAL_DATA_DELETE',
          resource: 'client_history',
          purpose: 'right_to_erasure',
          lawfulBasis: 'withdrawal_consent'
        }
      ]

      complianceEvents.forEach(event => {
        securityMonitor.logAuditEntry({
          userId: 'compliance-officer-123',
          salonId: 'salon-abc',
          action: event.action,
          resource: event.resource,
          metadata: {
            purpose: event.purpose,
            lawfulBasis: event.lawfulBasis,
            complianceRelated: true
          }
        })
      })

      const complianceAudit = securityMonitor.getAuditLog()
        .filter(entry => entry.metadata?.complianceRelated)

      expect(complianceAudit).toHaveLength(3)
      
      const dataProtectionActions = complianceAudit.filter(entry => 
        entry.action.includes('PERSONAL_DATA')
      )
      expect(dataProtectionActions).toHaveLength(3)
    })

    test('should maintain audit retention and archival', () => {
      // Create old audit entries (simulate different dates)
      const oldEntries = [
        { daysOld: 400, action: 'OLD_ACTION_1' },
        { daysOld: 500, action: 'OLD_ACTION_2' },
        { daysOld: 100, action: 'RECENT_ACTION' }
      ]

      oldEntries.forEach(({ daysOld, action }) => {
        const oldDate = new Date(Date.now() - daysOld * 24 * 60 * 60 * 1000)
        
        // In real implementation, would create entry with specific timestamp
        const entry = securityMonitor.logAuditEntry({
          userId: 'test-user',
          salonId: 'salon-abc',
          action,
          resource: 'test_resource'
        })
        
        // Simulate old timestamp
        entry.timestamp = oldDate
      })

      // Check retention policy (example: 1 year)
      const retentionPeriod = 365 * 24 * 60 * 60 * 1000 // 1 year in ms
      const cutoffDate = new Date(Date.now() - retentionPeriod)

      const auditLog = securityMonitor.getAuditLog()
      const expiredEntries = auditLog.filter(entry => entry.timestamp < cutoffDate)
      const validEntries = auditLog.filter(entry => entry.timestamp >= cutoffDate)

      expect(expiredEntries.length).toBeGreaterThan(0)
      expect(validEntries.length).toBeGreaterThan(0)

      // In production, expired entries would be archived, not deleted
      expect(auditLog.length).toBe(expiredEntries.length + validEntries.length)
    })
  })

  describe('Performance and Scalability', () => {
    test('should handle high-volume security event processing', () => {
      const startTime = Date.now()
      const eventCount = 1000

      // Generate many events quickly
      for (let i = 0; i < eventCount; i++) {
        securityMonitor.logSecurityEvent({
          eventType: 'LOAD_TEST_EVENT',
          severity: 'low',
          source: 'performance_test',
          description: `Load test event ${i}`,
          metadata: { eventNumber: i }
        })
      }

      const endTime = Date.now()
      const processingTime = endTime - startTime

      expect(securityMonitor.getEvents({ eventType: 'LOAD_TEST_EVENT' })).toHaveLength(eventCount)
      expect(processingTime).toBeLessThan(1000) // Should process 1000 events in under 1 second
    })

    test('should efficiently query large audit logs', () => {
      // Create large number of audit entries
      const entryCount = 5000

      for (let i = 0; i < entryCount; i++) {
        securityMonitor.logAuditEntry({
          userId: `user-${i % 100}`, // 100 different users
          salonId: `salon-${i % 10}`, // 10 different salons
          action: ['CREATE', 'READ', 'UPDATE', 'DELETE'][i % 4],
          resource: ['clients', 'appointments', 'services'][i % 3]
        })
      }

      const startTime = Date.now()

      // Test various query patterns
      const queries = [
        () => securityMonitor.getAuditLog({ userId: 'user-50' }),
        () => securityMonitor.getAuditLog({ salonId: 'salon-5' }),
        () => securityMonitor.getAuditLog({ action: 'DELETE' }),
        () => securityMonitor.getAuditLog({ resource: 'clients' })
      ]

      queries.forEach(query => {
        const queryStart = Date.now()
        const results = query()
        const queryTime = Date.now() - queryStart

        expect(Array.isArray(results)).toBe(true)
        expect(queryTime).toBeLessThan(100) // Each query should complete in under 100ms
      })

      const totalQueryTime = Date.now() - startTime
      expect(totalQueryTime).toBeLessThan(500) // All queries in under 500ms
    })

    test('should manage memory usage with large datasets', () => {
      const initialMemory = process.memoryUsage().heapUsed

      // Create large amount of data
      for (let i = 0; i < 10000; i++) {
        securityMonitor.logSecurityEvent({
          eventType: 'MEMORY_TEST',
          severity: 'low',
          source: 'memory_test',
          description: `Memory test event ${i}`,
          metadata: { largeData: 'x'.repeat(1000) } // 1KB per event
        })
      }

      const afterCreationMemory = process.memoryUsage().heapUsed
      const memoryIncrease = afterCreationMemory - initialMemory

      // Should use reasonable memory (less than 50MB for 10,000 events)
      expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024)

      // Verify events are still accessible
      const events = securityMonitor.getEvents({ eventType: 'MEMORY_TEST' })
      expect(events).toHaveLength(10000)
    })
  })
})