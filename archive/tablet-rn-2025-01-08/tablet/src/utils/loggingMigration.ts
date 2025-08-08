/**
 * Logging Migration Utilities
 * 
 * Helper functions to systematically replace console.log statements
 * with structured logging throughout the SalonX tablet application
 */

import { Logger, LogContext, LogLevel, logError, logPOSOperation, logCustomerInteraction, logTransaction } from '../services/LoggingService'

/**
 * Console replacement functions with context awareness
 * These functions maintain the same API as console methods but use structured logging
 */

/**
 * Replace console.error with structured error logging
 */
export const replaceConsoleError = (
  context: LogContext,
  message: string,
  error?: Error | unknown,
  metadata?: Record<string, unknown>
) => {
  // Handle different error types
  const errorObj = error instanceof Error ? error : 
    typeof error === 'string' ? new Error(error) :
    error ? new Error(JSON.stringify(error)) : undefined

  Logger.error(context, message, metadata, errorObj)
}

/**
 * Replace console.warn with structured warning logging
 */
export const replaceConsoleWarn = (
  context: LogContext,
  message: string,
  metadata?: Record<string, unknown>
) => {
  Logger.warn(context, message, metadata)
}

/**
 * Replace console.log with structured info logging
 */
export const replaceConsoleLog = (
  context: LogContext,
  message: string,
  metadata?: Record<string, unknown>
) => {
  Logger.info(context, message, metadata)
}

/**
 * Context-specific logging functions for common patterns
 */

/**
 * Authentication context logging
 */
export const authLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.AUTH, `認証エラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.AUTH, `認証情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.AUTH, `認証警告: ${message}`, metadata),
    
  success: (message: string, userId?: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.AUTH, `認証成功: ${message}`, { userId, ...metadata })
}

/**
 * POS context logging with performance awareness
 */
export const posLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.POS, `POS エラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.POS, `POS 情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.POS, `POS 警告: ${message}`, metadata),
    
  performance: (operation: string, startTime: number, metadata?: Record<string, unknown>) =>
    logPOSOperation(operation, startTime, metadata),
    
  transaction: (operation: string, transactionId: string, amount?: number, metadata?: Record<string, unknown>) =>
    logTransaction(operation, transactionId, amount, metadata)
}

/**
 * Inventory context logging
 */
export const inventoryLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.INVENTORY, `在庫管理エラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.INVENTORY, `在庫管理情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.INVENTORY, `在庫管理警告: ${message}`, metadata),
    
  stockAlert: (productId: string, currentStock: number, minStock: number) =>
    Logger.warn(LogContext.INVENTORY, '在庫アラート: 商品の在庫が不足しています', {
      productId,
      currentStock,
      minStock,
      stockLevel: `${currentStock}/${minStock}`
    })
}

/**
 * Client/Customer context logging (culturally compliant)
 */
export const clientLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.CLIENT, `お客様管理エラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.CLIENT, `お客様管理情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.CLIENT, `お客様管理警告: ${message}`, metadata),
    
  interaction: (action: string, customerId?: string, metadata?: Record<string, unknown>) =>
    logCustomerInteraction(action, customerId, metadata)
}

/**
 * Performance context logging
 */
export const performanceLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.PERFORMANCE, `パフォーマンスエラー: ${message}`, metadata, error),
  
  warn: (operation: string, duration: number, threshold: number, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.PERFORMANCE, 
      `パフォーマンス警告: ${operation} が ${duration}ms かかりました (閾値: ${threshold}ms)`, 
      { operation, duration, threshold, ...metadata }
    ),
  
  info: (operation: string, duration: number, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.PERFORMANCE, 
      `パフォーマンス記録: ${operation} が ${duration}ms で完了しました`, 
      { operation, duration, ...metadata }
    ),
    
  memory: (operation: string, memoryUsage: number, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.PERFORMANCE, 
      `メモリ使用量: ${operation} で ${memoryUsage.toFixed(1)}MB 使用中`, 
      { operation, memoryUsage, ...metadata }
    )
}

/**
 * Security context logging
 */
export const securityLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.SECURITY, `セキュリティエラー: ${message}`, metadata, error),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.SECURITY, `セキュリティ警告: ${message}`, metadata),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.SECURITY, `セキュリティ情報: ${message}`, metadata),
    
  audit: (action: string, userId?: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.SECURITY, `セキュリティ監査: ${action}`, { userId, ...metadata }),
    
  threat: (threatType: string, severity: 'low' | 'medium' | 'high' | 'critical', metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.SECURITY, `セキュリティ脅威検出: ${threatType} (重要度: ${severity})`, { severity, ...metadata })
}

/**
 * Offline operations logging
 */
export const offlineLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.OFFLINE, `オフライン操作エラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.OFFLINE, `オフライン操作情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.OFFLINE, `オフライン操作警告: ${message}`, metadata),
    
  sync: (operation: string, queueLength: number, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.OFFLINE, `オフライン同期: ${operation} (キュー: ${queueLength}件)`, { operation, queueLength, ...metadata }),
    
  networkStatus: (isOnline: boolean, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.OFFLINE, 
      isOnline ? 'ネットワーク接続が復旧しました' : 'ネットワーク接続が切断されました', 
      { isOnline, ...metadata }
    )
}

/**
 * Cash drawer operations logging
 */
export const cashDrawerLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.CASH_DRAWER, `現金管理エラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.CASH_DRAWER, `現金管理情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.CASH_DRAWER, `現金管理警告: ${message}`, metadata),
    
  transaction: (operation: string, amount: number, sessionId?: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.CASH_DRAWER, 
      `現金取引: ${operation} ¥${amount.toLocaleString('ja-JP')}`, 
      { operation, amount, sessionId, ...metadata }
    ),
    
  session: (action: 'start' | 'end', sessionId: string, amount?: number, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.CASH_DRAWER, 
      action === 'start' 
        ? `現金セッション開始: ${sessionId} (開始金額: ¥${amount?.toLocaleString('ja-JP') || '0'})`
        : `現金セッション終了: ${sessionId} (終了金額: ¥${amount?.toLocaleString('ja-JP') || '0'})`, 
      { action, sessionId, amount, ...metadata }
    )
}

/**
 * Dashboard operations logging
 */
export const dashboardLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.DASHBOARD, `ダッシュボードエラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.DASHBOARD, `ダッシュボード情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.DASHBOARD, `ダッシュボード警告: ${message}`, metadata),
    
  performance: (operation: string, duration: number, threshold: number, metadata?: Record<string, unknown>) =>
    duration > threshold 
      ? Logger.warn(LogContext.DASHBOARD, 
          `ダッシュボード パフォーマンス警告: ${operation} が目標時間を超過しました (${duration}ms > ${threshold}ms)`,
          { operation, duration, threshold, ...metadata })
      : Logger.info(LogContext.DASHBOARD, 
          `ダッシュボード パフォーマンス: ${operation} が ${duration}ms で完了しました`,
          { operation, duration, ...metadata }),
    
  realtime: (event: string, channelStatus: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.DASHBOARD, 
      `リアルタイム イベント: ${event} (チャンネル状態: ${channelStatus})`, 
      { event, channelStatus, ...metadata }
    )
}

/**
 * System-wide logging utilities
 */
export const systemLog = {
  error: (message: string, error?: Error, metadata?: Record<string, unknown>) =>
    Logger.error(LogContext.SYSTEM, `システムエラー: ${message}`, metadata, error),
  
  info: (message: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.SYSTEM, `システム情報: ${message}`, metadata),
  
  warn: (message: string, metadata?: Record<string, unknown>) =>
    Logger.warn(LogContext.SYSTEM, `システム警告: ${message}`, metadata),
    
  startup: (component: string, duration?: number, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.SYSTEM, 
      `システム起動: ${component}${duration ? ` (${duration}ms)` : ''}`, 
      { component, duration, ...metadata }
    ),
    
  shutdown: (component: string, metadata?: Record<string, unknown>) =>
    Logger.info(LogContext.SYSTEM, `システム終了: ${component}`, { component, ...metadata })
}

/**
 * Migration mapping for common console.log patterns
 */
export const consoleMigrationMap = {
  // Error patterns
  'console.error(': {
    replacement: 'replaceConsoleError',
    context: 'LogContext.SYSTEM', // Default, should be customized
    example: `replaceConsoleError(LogContext.AUTH, 'Login failed:', error)`
  },
  
  // Warning patterns
  'console.warn(': {
    replacement: 'replaceConsoleWarn',
    context: 'LogContext.SYSTEM',
    example: `replaceConsoleWarn(LogContext.PERFORMANCE, 'Operation exceeded threshold')`
  },
  
  // Info patterns
  'console.log(': {
    replacement: 'replaceConsoleLog',
    context: 'LogContext.SYSTEM',
    example: `replaceConsoleLog(LogContext.INFO, 'Operation completed')`
  }
}

/**
 * Context detection patterns for automatic migration
 */
export const contextDetectionPatterns = [
  { pattern: /auth|login|logout|session/i, context: LogContext.AUTH },
  { pattern: /pos|payment|transaction|checkout/i, context: LogContext.POS },
  { pattern: /inventory|stock|product/i, context: LogContext.INVENTORY },
  { pattern: /client|customer|お客様/i, context: LogContext.CLIENT },
  { pattern: /appointment|予約|booking/i, context: LogContext.APPOINTMENT },
  { pattern: /cash|drawer|現金/i, context: LogContext.CASH_DRAWER },
  { pattern: /security|セキュリティ|threat/i, context: LogContext.SECURITY },
  { pattern: /performance|memory|speed/i, context: LogContext.PERFORMANCE },
  { pattern: /offline|sync|queue/i, context: LogContext.OFFLINE },
  { pattern: /dashboard|ダッシュボード/i, context: LogContext.DASHBOARD },
  { pattern: /receipt|レシート|email/i, context: LogContext.RECEIPT },
  { pattern: /system|startup|shutdown/i, context: LogContext.SYSTEM }
]

/**
 * Automatic context detection based on message content
 */
export const detectLogContext = (message: string, filename?: string): LogContext => {
  const searchText = `${message} ${filename || ''}`.toLowerCase()
  
  for (const { pattern, context } of contextDetectionPatterns) {
    if (pattern.test(searchText)) {
      return context
    }
  }
  
  return LogContext.SYSTEM // Default fallback
}

/**
 * Performance-optimized batch migration helper
 */
export const migrateBatchLogs = async (
  logs: Array<{
    level: 'error' | 'warn' | 'log'
    message: string
    args?: unknown[]
    context?: LogContext
  }>
): Promise<void> => {
  for (const log of logs) {
    const context = log.context || detectLogContext(log.message)
    
    switch (log.level) {
      case 'error':
        await replaceConsoleError(context, log.message, log.args?.[0], 
          log.args?.length > 1 ? { additionalArgs: log.args.slice(1) } : undefined)
        break
      case 'warn':
        await replaceConsoleWarn(context, log.message, 
          log.args?.length ? { additionalArgs: log.args } : undefined)
        break
      case 'log':
        await replaceConsoleLog(context, log.message, 
          log.args?.length ? { additionalArgs: log.args } : undefined)
        break
    }
  }
}

/**
 * Initialize logging for the entire application
 */
export const initializeApplicationLogging = async (salonId?: string, userId?: string): Promise<void> => {
  await Logger.initialize(salonId, userId)
  
  systemLog.startup('StructuredLoggingService', Date.now(), {
    salonId,
    userId,
    version: '1.0.0',
    environment: __DEV__ ? 'development' : 'production'
  })
}