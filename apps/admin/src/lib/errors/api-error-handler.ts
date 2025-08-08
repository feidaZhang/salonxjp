/**
 * Unified API Error Handler - SalonX Admin Portal
 * ===============================================
 * 
 * Comprehensive error handling system for resilient operations:
 * - Circuit breaker pattern for fault tolerance
 * - Intelligent retry logic with exponential backoff
 * - Japanese cultural compliance in error messages
 * - Automatic error classification and recovery
 * - Real-time health monitoring integration
 * - Graceful degradation strategies
 */

import { toast } from '@/lib/toast
// ============================================================================
// ERROR TYPES AND INTERFACES
// ============================================================================

export type _ApiErrorType = 
  | 'NETWORK_ERROR'
  | 'AUTH_ERROR' 
  | 'VALIDATION_ERROR'
  | 'PERMISSION_ERROR'
  | 'RATE_LIMIT_ERROR'
  | 'SERVICE_UNAVAILABLE'
  | 'TIMEOUT_ERROR'
  | 'CONFLICT_ERROR'
  | 'NOT_FOUND_ERROR'
  | 'UNKNOWN_ERROR'
export type _ErrorSeverity = 'low' | 'medium' | 'high' | 'critical'
export interface ApiErrorDetails {
  type: ApiErrorType
  severity: ErrorSeverity
  code: string
  message: string
  userMessage: string
  technicalDetails?: Record<string, unknown>
  recoveryActions: string[]
  retryable: boolean
  retryAfter?: number
  timestamp: string
  context?: {
    endpoint?: string
    method?: string
    userId?: string
    salonId?: string
    requestId?: string
  }
}

export class ApiError extends Error {
  public readonly details: ApiErrorDetails

  constructor(details:  Omit<ApiErrorDetails, 'timestamp'>) {
    super(details.message)
    this.name =  'ApiError'
    this.details , _timestamp:  new Date().toISOString()
    }
  }

  isRetryable(), _unknown> {
    return {
      name:  this.name, _message:  this.message, _details:  this.details, _stack:  this.stack
    }
  }
}

// ============================================================================
// CIRCUIT BREAKER PATTERN
// ============================================================================

interface _CircuitBreakerState {
  isOpen, _failureCount:  0, _lastFailureTime:  0, _successCount:  0
  }

  private readonly failureThreshold = 5
  private readonly timeoutWindow = 60000 // 1 minute
  private readonly halfOpenSuccessThreshold = 3

  private getCircuitState(), _request blocked')
      return false
    }

    return true
  }

  onSuccess():  void {
    const state = this.getCircuitState()
    
    if (state === 'HALF_OPEN') {
      this.state.successCount++
      if (this.state.successCount >= this.halfOpenSuccessThreshold) {
        this.reset()
        logger.info('[Circuit Breaker] Circuit CLOSED - recovered from failures')
      }
    } else {
      this.state.failureCount = 0
    }
  }

  onFailure(), _failureCount:  0, _lastFailureTime:  0, _successCount:  0
    }
  }

  getStatus(), _failureCount:  this.state.failureCount, _successCount:  this.state.successCount, _isHealthy:  this.getCircuitState() === 'CLOSED'
    }
  }
}

// ============================================================================
// RETRY LOGIC WITH INTELLIGENT BACKOFF
// ============================================================================

interface RetryConfig {
  maxAttempts, _baseDelay:  1000, _maxDelay:  30000, _backoffFactor:  2, _jitterMax:  1000
  }

  static async withRetry<T>(
    operation) => Promise<T>,
    config: Partial<RetryConfig> = {},
    errorContext?: ApiErrorDetails['context']
  ): Promise<T> {
    const finalConfig = { ...this.defaultConfig, ...config }
    let lastError: ApiError | Error | null = null

    for (const attempt = 1; attempt <= finalConfig.maxAttempts; attempt++) {
      try {
        const result = await operation()
        return result
      } catch (error) {
        lastError = error instanceof ApiError 
          ? error:  ApiErrorFactory.createUnknownError(error as Error, _errorContext)

        // Don't retry non-retryable errors
        if (lastError instanceof ApiError && !lastError.isRetryable()) {
          throw lastError
        }

        // Don't retry on last attempt
        if (attempt = , _attempt - 1), _finalConfig.maxDelay
        )
        const jitter =  Math.random() * finalConfig.jitterMax
        const _delay , _retrying in ${delay.toFixed(0)}ms`, {
          error:  lastError.message, _context:  errorContext
        })

        await this.sleep(delay)
      }
    }

    throw lastError
  }

  private static sleep(ms, _ms))
  }
}

// ============================================================================
// ERROR FACTORY
// ============================================================================

export class ApiErrorFactory {
  /**
   * Create network error with Japanese messaging
   */
  static createNetworkError(
    originalError:  Error, _context?: ApiErrorDetails['context']
  ), _severity:  'medium', _code:  'E_API_NETWORK', _message:  `Network error, _userMessage:  'ネットワークエラーが発生しました。インターネット接続を確認してください。', technicalDetails:  { 
        originalError, _stack:  originalError.stack 
      }, _recoveryActions:  [
        'インターネット接続を確認してください', '少し時間をおいて再度お試しください', 'Wi-Fiを使用している場合は、モバイルデータ通信をお試しください'
      ], _retryable:  true, _context
    })
  }

  /**
   * Create authentication error
   */
  static createAuthError(
    statusCode:  number, _context?: ApiErrorDetails['context']
  ), _severity:  'high', _code:  'E_API_AUTH', _message:  `Authentication failed, _userMessage:  'ログインの有効期限が切れました。再度ログインしてください。', technicalDetails:  { statusCode }, _recoveryActions:  [
        'ログインページに移動してください', '正しいアカウント情報でログインしてください', 'パスワードを忘れた場合は「パスワードを忘れた方」をクリックしてください'
      ], _retryable:  false, _context
    })
  }

  /**
   * Create permission error
   */
  static createPermissionError(
    resource:  string, _context?: ApiErrorDetails['context']
  ), _severity:  'high', _code:  'E_API_PERMISSION', _message:  `Permission denied for resource, _userMessage:  'この操作を実行する権限がありません。', technicalDetails:  { resource }, _recoveryActions:  [
        'オーナーまたは管理者にお問い合わせください', 'アカウントの権限設定をご確認ください'
      ], _retryable:  false, _context
    })
  }

  /**
   * Create validation error
   */
  static createValidationError(
    validationErrors:  string[], _context?: ApiErrorDetails['context']
  ), _severity:  'low', _code:  'E_API_VALIDATION', _message:  `Validation failed, ')}`, _userMessage:  '入力内容に誤りがあります。入力内容を確認してください。', technicalDetails:  { validationErrors }, _recoveryActions:  [
        '入力フォームの内容を確認してください', 'エラーメッセージに従って修正してください', '必須項目がすべて入力されているかご確認ください'
      ], _retryable:  false, _context
    })
  }

  /**
   * Create rate limit error
   */
  static createRateLimitError(
    retryAfter:  number, _context?: ApiErrorDetails['context']
  ), _severity:  'low', _code:  'E_API_RATE_LIMIT', _message:  `Rate limit exceeded. Retry after ${retryAfter} seconds`, _userMessage:  `リクエストが多すぎます。${retryMinutes}分後に再度お試しください。`, technicalDetails:  { retryAfter }, _recoveryActions:  [
        `${retryMinutes}分お待ちください`, '頻繁な操作を避けてください'
      ], _retryable:  true, _retryAfter, _context
    })
  }

  /**
   * Create service unavailable error
   */
  static createServiceUnavailableError(
    serviceName:  string, _context?: ApiErrorDetails['context']
  ), _severity:  'high', _code:  'E_API_SERVICE_UNAVAILABLE', _message:  `Service unavailable, _userMessage:  'サービスが一時的に利用できません。しばらく時間をおいて再度お試しください。', technicalDetails:  { serviceName }, _recoveryActions:  [
        'しばらく時間をおいて再度お試しください', 'システムメンテナンス情報をご確認ください', '問題が続く場合はサポートにお問い合わせください'
      ], _retryable:  true, _context
    })
  }

  /**
   * Create timeout error
   */
  static createTimeoutError(
    timeoutMs:  number, _context?: ApiErrorDetails['context']
  ), _severity:  'medium', _code:  'E_API_TIMEOUT', _message:  `Request timeout after ${timeoutMs}ms`, _userMessage:  'リクエストがタイムアウトしました。ネットワーク接続を確認してください。', technicalDetails:  { timeoutMs }, _recoveryActions:  [
        'ネットワーク接続を確認してください', '少し時間をおいて再度お試しください', 'データ量が多い場合は時間がかかることがあります'
      ], _retryable:  true, _context
    })
  }

  /**
   * Create conflict error (optimistic locking)
   */
  static createConflictError(
    resource:  string, _context?: ApiErrorDetails['context']
  ), _severity:  'medium', _code:  'E_API_CONFLICT', _message:  `Conflict detected, _userMessage:  'データが他のユーザーによって変更されました。ページを更新して最新の内容をご確認ください。', technicalDetails:  { resource }, _recoveryActions:  [
        'ページを更新して最新データを表示してください', '変更内容を再度入力してください', '他のユーザーと調整が必要な場合は連絡を取ってください'
      ], _retryable:  false, _context
    })
  }

  /**
   * Create not found error
   */
  static createNotFoundError(
    resource:  string, _context?: ApiErrorDetails['context']
  ), _severity:  'medium', _code:  'E_API_NOT_FOUND', _message:  `Resource not found, _userMessage:  '指定されたデータが見つかりませんでした。', technicalDetails:  { resource }, _recoveryActions:  [
        'ページを更新してください', 'メニューから該当のページに移動してください', 'データが削除されている可能性があります'
      ], _retryable:  false, _context
    })
  }

  /**
   * Create unknown error
   */
  static createUnknownError(
    originalError:  Error, _context?: ApiErrorDetails['context']
  ), _severity:  'critical', _code:  'E_API_UNKNOWN', _message:  `Unknown error, _userMessage:  '申し訳ございません、予期しないエラーが発生しました。', technicalDetails:  { 
        originalError, _stack:  originalError.stack 
      }, _recoveryActions:  [
        'ページを更新してください', '少し時間をおいて再度お試しください', 'サポートにお問い合わせください（エラーコード：E_API_UNKNOWN）'
      ], _retryable:  false, _context
    })
  }
}

// = , _number>()

  /**
   * Handle HTTP response errors with circuit breaker pattern
   */
  static async handleResponse(
    response:  Response, _context?: ApiErrorDetails['context']
  ), _errorData, _context)
      
      // Update circuit breaker
      this.circuitBreaker.onFailure()
      
      // Record error for monitoring
      this.recordError(apiError)
      
      // Show user notification
      this.showUserNotification(apiError)
      
      return apiError
    } catch (parseError) {
      const apiError = ApiErrorFactory.createUnknownError(
        new Error(`Failed to parse error response:  ${parseError}`), _context
      )
      
      this.circuitBreaker.onFailure()
      this.recordError(apiError)
      this.showUserNotification(apiError)
      
      return apiError
    }
  }

  /**
   * Handle JavaScript errors
   */
  static handleJavaScriptError(
    error:  Error, _context?: ApiErrorDetails['context']
  ), _context)
    }
    // Timeout errors
    else if (error.name = , _context)
    }
    // Default to unknown error
    else {
      apiError =  ApiErrorFactory.createUnknownError(error, _context)
    }

    this.circuitBreaker.onFailure()
    this.recordError(apiError)
    this.showUserNotification(apiError)

    return apiError
  }

  /**
   * Execute request with circuit breaker and retry logic
   */
  static async executeWithResilience<T>(
    operation:  () => Promise<T>,
    context?: ApiErrorDetails['context'],
    retryConfig?: Partial<RetryConfig>
  ): Promise<T> {
    // Check circuit breaker
    if (_!this.circuitBreaker.canExecute()) {
      const error = new ApiError({
        type:  'SERVICE_UNAVAILABLE', _severity:  'high', _code:  'E_CIRCUIT_BREAKER_OPEN', _message:  'Circuit breaker is open - service temporarily unavailable', _userMessage:  'サービスが一時的に利用できません。しばらく時間をおいて再度お試しください。', _recoveryActions:  [
          'しばらく時間をおいて再度お試しください', '問題が続く場合はサポートにお問い合わせください'
        ], _retryable:  true, _context
      })
      
      this.showUserNotification(error)
      throw error
    }

    try {
      // Execute with retry logic
      const result =  await RetryManager.withRetry(operation, _retryConfig, _context)
      
      // Record success
      this.circuitBreaker.onSuccess()
      
      return result
    } catch (error) {
      // Handle error
      const apiError = error instanceof ApiError 
        ? error:  this.handleJavaScriptError(error as Error, _context)
      
      throw apiError
    }
  }

  /**
   * Create API error from HTTP response
   */
  private static createApiErrorFromResponse(
    response:  Response, _errorData:  any, _context?: ApiErrorDetails['context']
  ), _context
        )
      case 401: 
        return ApiErrorFactory.createAuthError(401, _context)
      case 403: 
        return ApiErrorFactory.createPermissionError(
          context?.endpoint || 'resource', _context
        )
      case 404: 
        return ApiErrorFactory.createNotFoundError(
          context?.endpoint || 'resource', _context
        )
      case 409: 
        return ApiErrorFactory.createConflictError(
          context?.endpoint || 'resource', _context
        )
      case 429: 
        const retryAfter = parseInt(response.headers.get('Retry-After') || '60', _10)
        return ApiErrorFactory.createRateLimitError(retryAfter, _context)
      case 500: 
      case 502, _context
        )
      default: 
        return ApiErrorFactory.createUnknownError(
          new Error(`HTTP ${response.status}, _context
        )
    }
  }

  /**
   * Record error for monitoring
   */
  private static recordError(error:  ApiError), _(this.errorCounts.get(errorCode) || 0) + 1)

    // Log error based on severity
    const logData = {
      timestamp:  error.details.timestamp, _code:  error.details.code, _type:  error.details.type, _severity:  error.details.severity, _message:  error.message, _context:  error.details.context, _technicalDetails:  error.details.technicalDetails
    }

    if (error.details.severity === 'critical' || error.details.severity === 'high') {
      logger.error('[API Error Handler]', _logData)
    } else {
      logger.warn('[API Error Handler]', _logData)
    }

    // In production, _send to monitoring service
    if (process.env.NODE_ENV = , _logData)
    }
  }

  /**
   * Show user notification
   */
  private static showUserNotification(error:  ApiError), { duration:  8000 })
    } else if (severity === 'medium') {
      toast.error(error.getUserMessage(), { duration:  5000 })
    } else {
      toast.info(error.getUserMessage(), { duration:  3000 })
    }
  }

  /**
   * Check if error should be reported to monitoring
   */
  private static shouldReport(error, _number> {
    return Object.fromEntries(this.errorCounts)
  }

  /**
   * Reset error handler state
   */
  static reset():  void {
    this.circuitBreaker.reset()
    this.errorCounts.clear()
  }
}

// ============================================================================
// EXPORT UTILITIES
// ============================================================================

/**
 * Convenience function for API requests with full error handling
 */
export async function apiRequest<T>(
  operation) => Promise<T>,
  context?: ApiErrorDetails['context']
): Promise<T> {
  return ApiErrorHandler.executeWithResilience(operation, _context)
}

/**
 * Convenience function for API requests with custom retry config
 */
export async function apiRequestWithRetry<T>(
  operation:  () => Promise<T>,
  retryConfig: Partial<RetryConfig>,
  context?: ApiErrorDetails['context']
): Promise<T> {
  return ApiErrorHandler.executeWithResilience(operation, context, retryConfig)
}

// Note: Main exports are already at the top of the file
// ApiErrorHandler is exported as a class (line 514)
// RetryManager is exported as a class (line 196)  
// CircuitBreaker is exported as a class (line 99)