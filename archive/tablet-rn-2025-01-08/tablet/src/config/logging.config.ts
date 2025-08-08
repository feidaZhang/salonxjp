/**
 * Logging Configuration - Production Deployment Settings
 * 
 * Centralized configuration for structured logging system
 * Optimized for iPad performance and Japanese salon operations
 */

import { LogLevel } from '../services/LoggingService'

/**
 * Environment-specific logging configuration
 */
export const LoggingConfig = {
  // Development configuration
  development: {
    minLevel: LogLevel.DEBUG,
    enableConsole: true,
    enableStorage: true,
    enableRemote: false,
    batchSize: 10,           // Smaller batches for immediate feedback
    flushInterval: 5000,     // 5 seconds for faster development debugging
    maxStorageEntries: 500,  // Smaller cache for development
    performanceThresholds: {
      slow: 500,             // Lower threshold for development optimization
      critical: 2000
    }
  },
  
  // Production configuration  
  production: {
    minLevel: LogLevel.INFO,
    enableConsole: false,
    enableStorage: true,
    enableRemote: true,
    batchSize: 50,           // Optimized batch size for performance
    flushInterval: 30000,    // 30 seconds for production efficiency
    maxStorageEntries: 1000, // Full cache for production debugging
    performanceThresholds: {
      slow: 1000,            // 1 second threshold for production
      critical: 3000         // 3 seconds critical threshold
    }
  },
  
  // Testing configuration
  test: {
    minLevel: LogLevel.ERROR,
    enableConsole: false,
    enableStorage: false,
    enableRemote: false,
    batchSize: 1,
    flushInterval: 1000,
    maxStorageEntries: 100,
    performanceThresholds: {
      slow: 100,
      critical: 500
    }
  }
} as const

/**
 * Japanese error message templates for consistent cultural compliance
 */
export const JapaneseErrorTemplates = {
  // Generic error patterns
  genericError: '申し訳ございません、エラーが発生しました',
  networkError: '申し訳ございません、ネットワークエラーが発生しました',
  databaseError: '申し訳ございません、データベースエラーが発生しました',
  validationError: '申し訳ございません、入力データに問題があります',
  authenticationError: '申し訳ございません、認証に失敗しました',
  authorizationError: '申し訳ございません、権限がありません',
  timeoutError: '申し訳ございません、タイムアウトしました',
  
  // Business operation patterns
  posOperationFailed: 'POS操作に失敗しました',
  transactionFailed: '取引処理に失敗しました',
  inventoryOperationFailed: '在庫操作に失敗しました',
  customerOperationFailed: 'お客様情報の操作に失敗しました',
  appointmentOperationFailed: '予約操作に失敗しました',
  cashDrawerOperationFailed: '現金管理操作に失敗しました',
  receiptOperationFailed: 'レシート操作に失敗しました',
  securityOperationFailed: 'セキュリティ操作に失敗しました',
  offlineOperationFailed: 'オフライン操作に失敗しました',
  
  // Success patterns  
  operationCompleted: '操作が正常に完了しました',
  systemInitialized: 'システムが正常に初期化されました',
  dataLoaded: 'データが正常に読み込まれました',
  synchronizationCompleted: '同期が正常に完了しました',
  
  // Warning patterns
  performanceWarning: 'パフォーマンス警告',
  memoryWarning: 'メモリ使用量警告',
  networkWarning: 'ネットワーク接続警告',
  securityWarning: 'セキュリティ警告',
  dataIntegrityWarning: 'データ整合性警告'
} as const

/**
 * Context-specific metadata templates for structured logging
 */
export const MetadataTemplates = {
  // POS operation metadata
  posOperation: (transactionId?: string, amount?: number, paymentMethod?: string) => ({
    transactionId,
    amount: amount ? `¥${amount.toLocaleString('ja-JP')}` : undefined,
    paymentMethod,
    operationTime: new Date().toISOString(),
    operationType: 'pos_operation'
  }),
  
  // Inventory operation metadata
  inventoryOperation: (productId?: string, quantity?: number, currentStock?: number) => ({
    productId,
    quantity,
    currentStock,
    operationTime: new Date().toISOString(),
    operationType: 'inventory_operation'
  }),
  
  // Customer operation metadata (culturally compliant)
  customerOperation: (customerId?: string, action?: string) => ({
    customerId,
    customerAction: action,
    operationTime: new Date().toISOString(),
    operationType: 'customer_operation',
    culturalNote: 'お客様情報の操作'
  }),
  
  // Authentication metadata
  authOperation: (userId?: string, authMethod?: string, success?: boolean) => ({
    userId,
    authMethod,
    success,
    operationTime: new Date().toISOString(),
    operationType: 'auth_operation'
  }),
  
  // Performance metadata
  performanceOperation: (operationName?: string, duration?: number, memoryUsage?: number) => ({
    operationName,
    duration: duration ? `${duration}ms` : undefined,
    memoryUsage: memoryUsage ? `${memoryUsage.toFixed(1)}MB` : undefined,
    operationTime: new Date().toISOString(),
    operationType: 'performance_operation'
  }),
  
  // Security metadata
  securityOperation: (action?: string, threatLevel?: string, userId?: string) => ({
    securityAction: action,
    threatLevel,
    userId,
    operationTime: new Date().toISOString(),
    operationType: 'security_operation'
  })
} as const

/**
 * Performance monitoring thresholds for iPad optimization
 */
export const PerformanceThresholds = {
  // Screen transition performance
  screenNavigation: {
    target: 300,    // 300ms target for smooth navigation
    warning: 500,   // 500ms warning threshold
    critical: 1000  // 1s critical threshold
  },
  
  // Database operation performance
  databaseQuery: {
    target: 50,     // 50ms target for simple queries
    warning: 100,   // 100ms warning threshold
    critical: 500   // 500ms critical threshold
  },
  
  // POS operation performance
  posOperation: {
    target: 200,    // 200ms target for POS operations
    warning: 500,   // 500ms warning threshold
    critical: 2000  // 2s critical threshold
  },
  
  // Memory usage thresholds (MB)
  memory: {
    normal: 100,    // 100MB normal usage
    warning: 200,   // 200MB warning threshold
    critical: 300   // 300MB critical threshold (iPad constraint)
  },
  
  // Network operation performance
  networkRequest: {
    target: 500,    // 500ms target for network requests
    warning: 2000,  // 2s warning threshold
    critical: 5000  // 5s critical threshold
  }
} as const

/**
 * Remote logging configuration for production monitoring
 */
export const RemoteLoggingConfig = {
  // Sentry configuration (future integration)
  sentry: {
    enabled: false, // Enable when Sentry is set up
    dsn: process.env['SENTRY_DSN'] || '',
    environment: __DEV__ ? 'development' : 'production',
    sampleRate: __DEV__ ? 1.0 : 0.1, // 100% dev, 10% production
    beforeSend: (event: any) => {
      // Filter sensitive data before sending to Sentry
      if (event.extra?.metadata?.customerId) {
        delete event.extra.metadata.customerId
      }
      return event
    }
  },
  
  // LogRocket configuration (future integration)
  logrocket: {
    enabled: false, // Enable when LogRocket is set up
    appId: process.env['LOGROCKET_APP_ID'] || '',
    shouldCaptureRequest: (request: any) => {
      // Filter sensitive requests
      return !request.url.includes('/auth/')
    }
  },
  
  // Custom logging endpoint
  customEndpoint: {
    enabled: false, // Enable when custom endpoint is ready
    url: process.env['LOGGING_ENDPOINT'] || '',
    apiKey: process.env['LOGGING_API_KEY'] || '',
    batchSize: 100,
    retryAttempts: 3,
    retryDelay: 1000
  }
} as const

/**
 * Get current environment configuration
 */
export const getCurrentLoggingConfig = () => {
  const environment = __DEV__ ? 'development' : 
    process.env.NODE_ENV === 'test' ? 'test' : 'production'
  
  return LoggingConfig[environment]
}

/**
 * iPad-specific performance optimizations
 */
export const iPadOptimizations = {
  // Memory management
  memoryManagement: {
    enableGarbageCollection: true,
    gcInterval: 60000, // 1 minute
    memoryPressureThreshold: 250 // MB
  },
  
  // Battery optimization
  batteryOptimization: {
    reduceLoggingOnLowBattery: true,
    lowBatteryThreshold: 20, // 20%
    reducedBatchSize: 10
  },
  
  // CPU optimization
  cpuOptimization: {
    useWebWorkerForSerialization: false, // Not available in React Native
    deferNonCriticalLogging: true,
    maxConcurrentOperations: 3
  }
} as const

/**
 * Cultural compliance validation configuration
 */
export const CulturalComplianceConfig = {
  // Forbidden terms that should never appear in logs
  forbiddenTerms: [
    'customer', 'customers', 'client', 'clients',
    'user', 'users', '顧客', 'こきゃく',
    'クライアント', 'ユーザー'
  ],
  
  // Required terms for customer references
  requiredCustomerTerms: ['お客様', 'お客様方'],
  
  // Currency formatting requirements
  currencyFormat: {
    symbol: '¥',
    locale: 'ja-JP',
    includeSymbol: true
  },
  
  // Date formatting requirements
  dateFormat: {
    locale: 'ja-JP',
    format: 'YYYY年MM月DD日'
  }
} as const