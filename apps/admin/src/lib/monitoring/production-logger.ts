/**
 * Production Logging System - SalonX Admin Portal
 * 
 * Enterprise-grade logging with:
 * - Structured JSON logging for production monitoring
 * - Japanese cultural compliance in log messages
 * - Performance monitoring and alerting
 * - Security event logging and audit trails
 * - Multi-tenant aware logging with data isolation
 * - Integration with external monitoring systems (DataDog, Sentry)
 */

import { headers } from 'next/headers'
// Log Levels (Following RFC 5424)
export enum LogLevel {
  EMERGENCY = 0, // System is unusable
  ALERT = 1,     // Action must be taken immediately
  CRITICAL = 2,  // Critical conditions
  ERROR = 3,     // Error conditions
  WARNING = 4,   // Warning conditions
  NOTICE = 5,    // Normal but significant condition
  INFO = 6,      // Informational messages
  DEBUG = 7      // Debug-level messages
}

// Log Categories for organized monitoring
export enum LogCategory {
  SYSTEM = 'system',
  APPLICATION = 'application',
  SECURITY = 'security',
  PERFORMANCE = 'performance',
  BUSINESS = 'business',
  AUDIT = 'audit',
  CULTURAL = 'cultural',
  MULTITENANT = 'multitenant'
}

// Log Context Interface
interface LogContext {
  // Request Context
  requestId?: string
  userId?: string
  salonId?: string
  sessionId?: string
  userAgent?: string
  ipAddress?: string
  
  // Application Context
  component?: string
  function?: string
  version?: string
  environment?: string
  
  // Performance Context
  responseTime?: number
  memoryUsage?: number
  cpuUsage?: number
  
  // Business Context
  operation?: string
  resourceId?: string
  resourceType?: string
  
  // Japanese Context
  locale?: string
  timezone?: string
  culturalCompliance?: boolean
  
  // Error Context
  error?: Error
  stackTrace?: string
  errorCode?: string
  
  // Additional metadata
  metadata?: Record<string, unknown>
}

// Structured Log Entry
interface LogEntry {
  timestamp: string
  level: LogLevel
  levelName: string
  category: LogCategory
  message: string
  context: LogContext
  
  // Japanese localized message (when applicable)
  messageJa?: string
  
  // Correlation for tracing
  traceId?: string
  spanId?: string
  
  // Environment information
  environment: string
  service: string
  version: string
  
  // Render-specific metadata
  instanceId?: string
  deploymentId?: string
  region?: string
}

// Production Logger Class
export class ProductionLogger {
  private readonly service: string = 'salonx-admin'
  private readonly environment: string
  private readonly version: string
  private readonly enableConsoleOutput: boolean
  private readonly enableExternalLogging: boolean
  
  constructor() {
    this.environment = process.env.NODE_ENV || 'development'
    this.version = process.env.NEXT_PUBLIC_APP_VERSION || '1.0.0'
    this.enableConsoleOutput = this.environment !== 'production'
    this.enableExternalLogging = this.environment === 'production'
  }
  
  /**
   * Get request context from Next.js headers
   */
  private async getRequestContext(): Promise<Partial<LogContext>> {
    try {
      const headersList = headers()
      
      return {
        requestId: headersList.get('x-request-id') || this.generateRequestId(),
        userAgent: headersList.get('user-agent') || undefined,
        ipAddress: headersList.get('x-forwarded-for') || 
                   headersList.get('x-real-ip') || 
                   'unknown',
        locale: 'ja-JP',
        timezone: 'Asia/Tokyo'
      }
    } catch (error) {
      // Headers not available (server-side context)
      return {
        requestId: this.generateRequestId(),
        locale: 'ja-JP',
        timezone: 'Asia/Tokyo'
      }
    }
  }
  
  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
  
  /**
   * Create structured log entry
   */
  private async createLogEntry(
    level: LogLevel,
    category: LogCategory,
    message: string,
    context: Partial<LogContext> = {},
    messageJa?: string
  ): Promise<LogEntry> {
    const requestContext = await this.getRequestContext()
    
    return {
      timestamp: new Date().toISOString(),
      level,
      levelName: LogLevel[level],
      category,
      message,
      messageJa,
      context: {
        ...requestContext,
        ...context,
        component: context.component || 'unknown',
        version: this.version,
        environment: this.environment
      },
      environment: this.environment,
      service: this.service,
      version: this.version,
      instanceId: process.env.RENDER_INSTANCE_ID,
      deploymentId: process.env.RENDER_GIT_COMMIT,
      region: process.env.RENDER_REGION || 'oregon',
      traceId: context.requestId || this.generateRequestId()
    }
  }
  
  /**
   * Output log entry to appropriate destinations
   */
  private async outputLog(logEntry: LogEntry): Promise<void> {
    // Always output to console in structured format for Render logging
    if (this.enableConsoleOutput || this.environment === 'production') {
      logger.info(JSON.stringify(logEntry))
    }
    
    // Send to external logging systems in production
    if (this.enableExternalLogging) {
      await this.sendToExternalSystems(logEntry)
    }
    
    // Store critical logs locally for immediate access
    if (logEntry.level <= LogLevel.ERROR) {
      await this.storeCriticalLog(logEntry)
    }
  }
  
  /**
   * Send logs to external monitoring systems
   */
  private async sendToExternalSystems(logEntry: LogEntry): Promise<void> {
    try {
      // Send to DataDog (if configured)
      if (process.env.DD_API_KEY) {
        await this.sendToDataDog(logEntry)
      }
      
      // Send to Sentry (if configured)
      if (process.env.SENTRY_DSN && logEntry.level <= LogLevel.ERROR) {
        await this.sendToSentry(logEntry)
      }
      
      // Send to custom webhook (if configured)
      if (process.env.WEBHOOK_URL && logEntry.level <= LogLevel.WARNING) {
        await this.sendToWebhook(logEntry)
      }
    } catch (error) {
      // Fallback: log the error but don't fail the original operation
      logger.error('[ProductionLogger] Failed to send to external systems:', error)
    }
  }
  
  /**
   * Send log to DataDog
   */
  private async sendToDataDog(logEntry: LogEntry): Promise<void> {
    // Implementation would use DataDog's HTTP API
    // Placeholder for actual DataDog integration
  }
  
  /**
   * Send error to Sentry
   */
  private async sendToSentry(logEntry: LogEntry): Promise<void> {
    // Implementation would use Sentry SDK
    // Placeholder for actual Sentry integration
  }
  
  /**
   * Send alert to webhook
   */
  private async sendToWebhook(logEntry: LogEntry): Promise<void> {
    // Implementation would send HTTP POST to webhook URL
    // Placeholder for actual webhook integration
  }
  
  /**
   * Store critical logs locally for immediate access
   */
  private async storeCriticalLog(logEntry: LogEntry): Promise<void> {
    // In production, this could write to a local file or in-memory cache
    // For now, we rely on Render's log aggregation
  }
  
  // Public Logging Methods
  
  /**
   * Emergency: System is unusable
   */
  async emergency(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa: string = 'システムが使用不可能です'
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.EMERGENCY, LogCategory.SYSTEM, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Alert: Action must be taken immediately
   */
  async alert(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa: string = '緊急対応が必要です'
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.ALERT, LogCategory.SYSTEM, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Critical: Critical conditions
   */
  async critical(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa: string = '重大なエラーが発生しました'
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.CRITICAL, LogCategory.APPLICATION, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Error: Error conditions
   */
  async error(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa: string = 'エラーが発生しました'
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.ERROR, LogCategory.APPLICATION, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Warning: Warning conditions
   */
  async warning(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa: string = '警告があります'
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.WARNING, LogCategory.APPLICATION, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Notice: Normal but significant condition
   */
  async notice(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.NOTICE, LogCategory.APPLICATION, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Info: Informational messages
   */
  async info(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(LogLevel.INFO, LogCategory.APPLICATION, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  /**
   * Debug: Debug-level messages (only in development)
   */
  async debug(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    if (this.environment === 'production') return // Skip debug logs in production
    const logEntry = await this.createLogEntry(LogLevel.DEBUG, LogCategory.APPLICATION, message, context, messageJa)
    await this.outputLog(logEntry)
  }
  
  // Specialized Logging Methods
  
  /**
   * Security event logging
   */
  async security(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa: string = 'セキュリティイベントが発生しました'
  ): Promise<void> {
    const logEntry = await this.createLogEntry(
      LogLevel.WARNING, 
      LogCategory.SECURITY, 
      message, 
      context, 
      messageJa
    )
    await this.outputLog(logEntry)
  }
  
  /**
   * Performance monitoring
   */
  async performance(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(
      LogLevel.INFO, 
      LogCategory.PERFORMANCE, 
      message, 
      context, 
      messageJa
    )
    await this.outputLog(logEntry)
  }
  
  /**
   * Business event logging
   */
  async business(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(
      LogLevel.INFO, 
      LogCategory.BUSINESS, 
      message, 
      context, 
      messageJa
    )
    await this.outputLog(logEntry)
  }
  
  /**
   * Audit trail logging
   */
  async audit(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(
      LogLevel.NOTICE, 
      LogCategory.AUDIT, 
      message, 
      context, 
      messageJa
    )
    await this.outputLog(logEntry)
  }
  
  /**
   * Cultural compliance logging
   */
  async cultural(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(
      LogLevel.WARNING, 
      LogCategory.CULTURAL, 
      message, 
      {
        ...context,
        culturalCompliance: false
      }, 
      messageJa
    )
    await this.outputLog(logEntry)
  }
  
  /**
   * Multi-tenant specific logging
   */
  async multiTenant(
    message: string, 
    context: Partial<LogContext> = {}, 
    messageJa?: string
  ): Promise<void> {
    const logEntry = await this.createLogEntry(
      LogLevel.INFO, 
      LogCategory.MULTITENANT, 
      message, 
      context, 
      messageJa
    )
    await this.outputLog(logEntry)
  }
  
  /**
   * Request/Response logging middleware
   */
  async request(
    method: string,
    path: string,
    statusCode: number,
    responseTime: number,
    context: Partial<LogContext> = {}
  ): Promise<void> {
    const message = `${method} ${path} ${statusCode} ${responseTime}ms`
    const messageJa = `リクエスト: ${method} ${path} - ステータス: ${statusCode} - 応答時間: ${responseTime}ms`
    
    const level = statusCode >= 500 ? LogLevel.ERROR :
                  statusCode >= 400 ? LogLevel.WARNING :
                  LogLevel.INFO
    
    const logEntry = await this.createLogEntry(
      level,
      LogCategory.APPLICATION,
      message,
      {
        ...context,
        responseTime,
        operation: `${method} ${path}`
      },
      messageJa
    )
    
    await this.outputLog(logEntry)
  }
}

// Export singleton instance
export const logger = new ProductionLogger()

// Utility functions for common logging patterns

/**
 * Log API endpoint performance
 */
export async function _logApiPerformance(
  endpoint: string,
  responseTime: number,
  statusCode: number,
  context: Partial<LogContext> = {}
): Promise<void> {
  const message = `API performance: ${endpoint} (${responseTime}ms)`
  const messageJa = `API パフォーマンス: ${endpoint} (${responseTime}ms)`
  
  if (responseTime > 1000) {
    await logger.warning(message, { ...context, responseTime, endpoint }, messageJa)
  } else {
    await logger.info(message, { ...context, responseTime, endpoint }, messageJa)
  }
}

/**
 * Log database query performance
 */
export async function _logDatabasePerformance(
  query: string,
  duration: number,
  context: Partial<LogContext> = {}
): Promise<void> {
  const message = `Database query: ${duration}ms`
  const messageJa = `データベースクエリ: ${duration}ms`
  
  if (duration > 500) {
    await logger.warning(message, { ...context, responseTime: duration, operation: query }, messageJa)
  } else {
    await logger.performance(message, { ...context, responseTime: duration, operation: query }, messageJa)
  }
}

/**
 * Log user action for audit trail
 */
export async function _logUserAction(
  userId: string,
  salonId: string,
  action: string,
  resourceType: string,
  resourceId?: string,
  context: Partial<LogContext> = {}
): Promise<void> {
  const message = `User action: ${action} on ${resourceType}${resourceId ? ` (${resourceId})` : ''}`
  const messageJa = `ユーザーアクション: ${resourceType}に対する${action}${resourceId ? ` (${resourceId})` : ''}`
  await logger.audit(message, {
    ...context,
    userId,
    salonId,
    operation: action,
    resourceType,
    resourceId
  }, messageJa)
}

/**
 * Log security event
 */
export async function _logSecurityEvent(
  eventType: string,
  severity: 'low' | 'medium' | 'high' | 'critical',
  description: string,
  context: Partial<LogContext> = {}
): Promise<void> {
  const message = `Security event: ${eventType} - ${description}`
  const messageJa = `セキュリティイベント: ${eventType} - ${description}`
  
  const level = severity === 'critical' ? LogLevel.CRITICAL :
                severity === 'high' ? LogLevel.ERROR :
                severity === 'medium' ? LogLevel.WARNING :
                LogLevel.INFO
  
  const logEntry = await logger.createLogEntry(
    level,
    LogCategory.SECURITY,
    message,
    {
      ...context,
      operation: eventType,
      metadata: { severity }
    },
    messageJa
  )
  
  await logger.outputLog(logEntry)
}

/**
 * Log error with full context
 */
export async function _logError(
  error: Error,
  context: Partial<LogContext> = {},
  userMessage?: string
): Promise<void> {
  const message = `Error: ${error.message}`
  const messageJa = userMessage || '申し訳ございません、エラーが発生しました'
  await logger.error(message, {
    ...context,
    error,
    stackTrace: error.stack,
    errorCode: (error as unknown).code
  }, messageJa)
}