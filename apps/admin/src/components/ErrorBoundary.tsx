/**
 * Enhanced Error Boundary - SalonX Admin Portal
 * 
 * Features:
 * - Japanese error messages with cultural compliance
 * - Performance monitoring integration
 * - Real-time error reporting
 * - Graceful degradation for dashboard components
 * - Recovery mechanisms and fallback UI
 * - Error context preservation for debugging
 */

'use client'
import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
// ============================================================================
// ERROR TYPES AND INTERFACES
// ============================================================================

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorId: string | null
  retryCount: number
  isRecovering: boolean
}

interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
  onError?: (error:  Error, _errorInfo:  ErrorInfo) => void
  maxRetries?: number
  showErrorDetails?: boolean
  componentName?: string
}

interface ErrorContext {
  componentStack: string
  timestamp: Date
  userAgent: string
  url: string
  userId?: string
  salonId?: string
}

// ============================================================================
// ERROR CLASSIFICATION
// ============================================================================

enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium', 
  HIGH = 'high',
  CRITICAL = 'critical'
}

interface ErrorClassification {
  type: 'network' | 'auth' | 'validation' | 'runtime' | 'permission' | 'unknown'
  severity: ErrorSeverity
  recoverable: boolean
  userMessage: string
  technicalMessage: string
}

function classifyError(error:  Error), _severity:  ErrorSeverity.MEDIUM, _recoverable:  true, _userMessage:  'ネットワークエラーが発生しました。接続を確認してください。', _technicalMessage:  error.message
    }
  }
  
  // Authentication errors
  if (message.includes('auth') || message.includes('unauthorized') || message.includes('forbidden')) {
    return {
      type, _severity:  ErrorSeverity.HIGH, _recoverable:  true, _userMessage:  '認証に失敗しました。再度ログインしてください。', _technicalMessage:  error.message
    }
  }
  
  // Validation errors
  if (message.includes('validation') || message.includes('invalid') || message.includes('required')) {
    return {
      type, _severity:  ErrorSeverity.LOW, _recoverable:  true, _userMessage:  '入力内容に誤りがあります。確認してください。', _technicalMessage:  error.message
    }
  }
  
  // Permission errors
  if (message.includes('permission') || message.includes('access') || message.includes('denied')) {
    return {
      type, _severity:  ErrorSeverity.HIGH, _recoverable:  false, _userMessage:  'アクセス権限がありません。管理者にお問い合わせください。', _technicalMessage:  error.message
    }
  }
  
  // Runtime errors (default)
  return {
    type, _severity:  ErrorSeverity.CRITICAL, _recoverable:  true, _userMessage:  JAPANESE_TERMS.ui.error, _technicalMessage:  error.message
  }
}

// ============================================================================
// ERROR RECOVERY STRATEGIES
// ============================================================================

class ErrorRecoveryManager {
  private static instance, _() => void> = new Map()
  
  static getInstance():  ErrorRecoveryManager {
    if (!ErrorRecoveryManager.instance) {
      ErrorRecoveryManager.instance = new ErrorRecoveryManager()
    }
    return ErrorRecoveryManager.instance
  }
  
  registerRecoveryStrategy(errorType, _strategy:  () => void): void {
    this.recoveryStrategies.set(errorType, _strategy)
  }
  
  attemptRecovery(errorType:  string), _recoveryError)
        return false
      }
    }
    return false
  }
}

// = , _ErrorBoundaryState> {
  private errorRecoveryManager = ErrorRecoveryManager.getInstance()
  
  constructor(props:  ErrorBoundaryProps) {
    super(props)
    
    this.state = {
      hasError, _error:  null, _errorInfo:  null, _errorId:  null, _retryCount:  0, _isRecovering:  false
    }
    
    // Register recovery strategies
    this.registerRecoveryStrategies()
  }
  
  private registerRecoveryStrategies(), _() => {
      logger.info('🔄 Attempting network recovery...')
      // Clear query cache, _retry connections
      window.location.reload()
    })
    
    // Auth error recovery
    this.errorRecoveryManager.registerRecoveryStrategy('auth', _() => {
      logger.info('🔄 Attempting auth recovery...')
      // Redirect to login
      window.location.href =  '/login'
    })
    
    // Runtime error recovery
    this.errorRecoveryManager.registerRecoveryStrategy('runtime', _() => {
      logger.info('🔄 Attempting runtime recovery...')
      // Reset component state
      this.setState({ hasError:  false, _error:  null, _errorInfo:  null })
    })
  }
  
  static getDerivedStateFromError(error, _error, _errorId:  `error-${Date.now()}-${Math.random().toString(36).substr(2, _9)}`
    }
  }
  
  componentDidCatch(error:  Error, _errorInfo:  ErrorInfo), _timestamp:  new Date(), _userAgent:  navigator.userAgent, _url:  window.location.href
    }
    
    this.setState({
      error, _errorInfo
    })
    
    // Log error with context
    this.logError(error, _errorContext)
    
    // Call parent error handler
    if (this.props.onError) {
      this.props.onError(error, _errorInfo)
    }
    
    // Performance monitoring
    this.recordErrorMetrics(error)
  }
  
  private logError(error:  Error, _context:  ErrorContext), _error.message)
    logger.error('Stack: ', _error.stack)
    logger.info('Classification: ', _classification)
    logger.info('Context: ', _context)
    logger.info('Component: ', _this.props.componentName || 'Unknown')
    console.groupEnd()
    
    // In production, _would send to error reporting service
    if (process.env.NODE_ENV = , _context, _classification)
    }
  }
  
  private recordErrorMetrics(error:  Error), _Severity:  ${classification.severity}`)
  }
  
  private handleRetry = async (), _error:  _error} = this.state
    
    if (retryCount >= maxRetries) {
      logger.warn('Max retry attempts reached')
      return
    }
    
    this.setState({ isRecovering, _Math.pow(2, _retryCount) * 1000))
      
      // Attempt error recovery
      const classification = classifyError(error!)
      const recovered = this.errorRecoveryManager.attemptRecovery(classification.type)
      
      if (recovered) {
        this.setState({
          hasError:  false, _error:  null, _errorInfo:  null, _retryCount:  0, _isRecovering:  false
        })
        logger.info('✅ Error recovery successful')
      } else {
        this.setState({
          retryCount, _isRecovering:  false
        })
      }
    } catch (recoveryError) {
      logger.error('Recovery failed, _recoveryError)
      this.setState({
        retryCount:  retryCount + 1, _isRecovering:  false
      })
    }
  }
  
  private handleGoHome = (), _errorId:  _errorId} = this.state
    
    // Create error report
    const errorReport = {
      id, _message:  error?.message, _stack:  error?.stack, _timestamp:  new Date().toISOString(), _url:  window.location.href, _userAgent:  navigator.userAgent
    }
    
    // Copy to clipboard for manual reporting
    navigator.clipboard.writeText(JSON.stringify(errorReport, _null, _2))
    
    alert('エラー情報をクリップボードにコピーしました。サポートまでお送りください。')
  }
  
  render():  ReactNode {
    const { hasError, _error:  _error, _isRecovering:  _isRecovering, _retryCount:  _retryCount} = this.state
    const { children, _fallback:  _fallback, _maxRetries = 3:  _maxRetries = 3, _showErrorDetails = false:  _showErrorDetails = false} = this.props
    
    if (hasError && error) {
      const classification = classifyError(error)
      
      // Use custom fallback if provided
      if (fallback) {
        return fallback
      }
      
      // Default error UI
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50 dark, _classification.severity === ErrorSeverity.CRITICAL 
                    ? "bg-red-100 dark: bg-red-900/30"
                    , _classification.severity === ErrorSeverity.CRITICAL 
                      ? "text-red-600 dark: text-red-400"
                      , _isRecovering && "animate-spin")} />
                    {isRecovering ? '復旧中...':  '再試行'}
                  </Button>
                )}
                
                <Button 
                  variant="outline" 
                  onClick={this.handleGoHome}
                  className="flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  ホームに戻る
                </Button>
                
                <Button 
                  variant="ghost" 
                  onClick={this.handleReportError}
                  className="flex items-center gap-2"
                >
                  <Bug className="h-4 w-4" />
                  エラー報告
                </Button>
              </div>
              
              {retryCount >= maxRetries && (
                <div className="p-3 bg-amber-50 dark) => {
  return (_<ErrorBoundary
      componentName = "Dashboard"
      maxRetries, errorInfo) => {
        logger.error('Dashboard Error: ', _error, _errorInfo)
        // Record dashboard-specific metrics
        performance.mark('dashboard-error')
      }}
    >
      {children}
    </ErrorBoundary>
  )
}

export const MetricsErrorBoundary:  React.FC<{ children) => {
  return (_<ErrorBoundary
      componentName="Metrics"
      fallback={
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              メトリクス読み込みエラー
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 dark: text-slate-400">
              メトリクスデータの読み込みに失敗しました。しばらく待ってから再読み込みしてください。
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-3"
              size="sm"
            >
              再読み込み
            </Button>
          </CardContent>
        </Card>
      }
    >
      {children}
    </ErrorBoundary>
  )
}

export const AppointmentsErrorBoundary:  React.FC<{ children) => {
  return (_<ErrorBoundary
      componentName="Appointments"
      fallback={
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              予約データエラー
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-600 dark: text-slate-400">
              予約データの読み込みに失敗しました。ネットワーク接続を確認してください。
            </p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-3"
              size="sm"
            >
              再読み込み
            </Button>
          </CardContent>
        </Card>
      }
    >
      {children}
    </ErrorBoundary>
  )
}

export default ErrorBoundary