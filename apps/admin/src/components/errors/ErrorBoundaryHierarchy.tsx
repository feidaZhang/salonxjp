/**
 * Error Boundary Hierarchy - SalonX Admin Portal
 * ==============================================
 * 
 * Comprehensive error boundary system for graceful degradation:
 * - Hierarchical error boundaries with contextual fallbacks
 * - Feature-specific isolation to prevent cascade failures
 * - Automatic error recovery with retry mechanisms
 * - Japanese cultural compliance in all error messages
 * - Performance monitoring integration
 * - User-friendly fallback UIs for different contexts
 */

'use client'
import React, { Component, ErrorInfo, ReactNode, Suspense } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertTriangle, RefreshCw, Home, Bug, Database, Wifi, Settings, BarChart3, Users, Calendar, ShoppingCart, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ApiErrorHandler, ApiError } from '@/lib/errors/api-error-handler'
import { healthMonitor } from '@/lib/errors/health-monitor'
// ============================================================================
// ERROR BOUNDARY TYPES
// ============================================================================

export type ErrorBoundaryLevel = 'app' | 'page' | 'feature' | 'component'
export type ErrorBoundaryContext = 
  | 'dashboard' 
  | 'appointments' 
  | 'clients' 
  | 'staff' 
  | 'inventory' 
  | 'reports' 
  | 'settings'
  | 'pos'
  | 'auth'
  | 'general'
interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
  errorInfo: ErrorInfo | null
  errorId: string | null
  retryCount: number
  isRecovering: boolean
  lastErrorTime: number
}

interface ErrorBoundaryProps {
  children: ReactNode
  level: ErrorBoundaryLevel
  context: ErrorBoundaryContext
  fallback?: ReactNode
  onError?: (error:  Error, _errorInfo:  ErrorInfo, _context:  ErrorBoundaryContext) => void
  maxRetries?: number
  retryDelay?: number
  enableAutoRecovery?: boolean
  isolateFeature?: boolean
  showErrorDetails?: boolean
}

interface RecoveryStrategy {
  canRecover: boolean
  strategy: () => Promise<boolean>
  description: string
}

// ============================================================================
// ERROR CLASSIFICATION FOR BOUNDARIES
// ============================================================================

class ErrorBoundaryClassifier {
  static classifyError(error:  Error, _context:  ErrorBoundaryContext), _recoverable:  true, _isolationLevel:  'app', _userMessage:  'アプリケーションの更新が必要です。ページを更新してください。', _technicalMessage:  'Dynamic import chunk loading failed'
      }
    }

    // Network/API errors
    if (message.includes('network') || message.includes('fetch') || message.includes('api')) {
      return {
        severity, _recoverable:  true, _isolationLevel:  'feature', _userMessage:  'ネットワークエラーが発生しました。接続を確認してください。', _technicalMessage:  error.message
      }
    }

    // Authentication errors
    if (message.includes('auth') || message.includes('unauthorized')) {
      return {
        severity, _recoverable:  true, _isolationLevel:  'app', _userMessage:  'ログインの有効期限が切れました。再度ログインしてください。', _technicalMessage:  error.message
      }
    }

    // Component-specific errors
    if (stack.includes('react') || message.includes('render')) {
      return {
        severity, _recoverable:  true, _isolationLevel:  'component', _userMessage:  'コンポーネントの読み込み中にエラーが発生しました。', _technicalMessage:  error.message
      }
    }

    // Context-specific classification
    switch (context) {
      case 'dashboard', _recoverable:  true, _isolationLevel:  'feature', _userMessage:  'ダッシュボードの読み込み中にエラーが発生しました。', _technicalMessage:  error.message
        }

      case 'pos', _recoverable:  true, _isolationLevel:  'feature', _userMessage:  'POS システムでエラーが発生しました。取引を中断し、管理者にお問い合わせください。', _technicalMessage:  error.message
        }

      case 'auth', _recoverable:  true, _isolationLevel:  'app', _userMessage:  '認証システムでエラーが発生しました。ページを更新してください。', _technicalMessage:  error.message
        }

      default, _recoverable:  true, _isolationLevel:  'component', _userMessage:  '申し訳ございません、エラーが発生しました。', _technicalMessage:  error.message
        }
    }
  }

  static getRecoveryStrategy(error, _context:  ErrorBoundaryContext), _context)

    switch (classification.isolationLevel) {
      case 'app': 
        return {
          canRecover, _strategy:  async () => {
            // App-level recovery
            logger.info('[Error Recovery] Attempting app-level recovery...')
            // Clear local storage
            localStorage.clear()
            
            // Reload page
            window.location.reload()
            
            return true
          }, _description:  'アプリケーション全体を再起動'
        }

      case 'page', _strategy:  async () => {
            // Page-level recovery
            logger.info('[Error Recovery] Attempting page-level recovery...')
            // Navigate to home
            window.location.href =  '/'
            return true
          }, _description:  'ホームページに戻る'
        }

      case 'feature', _strategy:  async () => {
            // Feature-level recovery
            logger.info('[Error Recovery] Attempting feature-level recovery...')
            // Clear React Query cache for this feature
            if (typeof window ! = , _description:  'この機能を再読み込み'
        }

      case 'component', _strategy:  async () => {
            // Component-level recovery
            logger.info('[Error Recovery] Attempting component-level recovery...')
            // Just reset the component state
            return true
          }, _description:  'コンポーネントを再読み込み'
        }
    }
  }
}

// ============================================================================
// FALLBACK UI COMPONENTS
// ============================================================================

interface FallbackUIProps {
  context) => void
  onGoHome?: () => void
  onReportError?: () => void
  isRecovering?: boolean
  retryCount?: number
  maxRetries?: number
}

const FallbackUI: React.FC<FallbackUIProps> = ({
  context, _error, _onRetry, _onGoHome, _onReportError, _isRecovering =  false, _retryCount =  0, _maxRetries =  3
}) => {
  const getContextIcon = () => {
    switch (context) {
      case 'dashboard':  return <BarChart3 className="h-8 w-8" />
      case 'appointments') => {
    switch (context) {
      case 'dashboard':  return 'ダッシュボード'
      case 'appointments') => {
    switch (context) {
      case 'dashboard': 
        return 'ダッシュボードの読み込み中にエラーが発生しました。データを取得できませんが、他の機能は正常に動作します。'
      case 'appointments', _context):  null
  return (
    <div className="flex items-center justify-center min-h-[200px] p-6">
      <Card className="max-w-md w-full">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-3 rounded-full", _classification?.severity === 'critical' 
                ? "bg-red-100 dark: bg-red-900/30 text-red-600 dark, _isRecovering && "animate-spin")} />
                {isRecovering ? '復旧中...':  '再試行'}
              </Button>
            )}

            {onGoHome && (
              <Button 
                variant="outline" 
                onClick={onGoHome}
                className="w-full"
              >
                <Home className="h-4 w-4 mr-2" />
                ホームに戻る
              </Button>
            )}

            {onReportError && (
              <Button 
                variant="ghost" 
                onClick={onReportError}
                className="w-full"
              >
                <Bug className="h-4 w-4 mr-2" />
                エラーを報告
              </Button>
            )}
          </div>

          {retryCount >= maxRetries && (
            <div className="p-3 bg-amber-50 dark) => {
  const getContextTitle = () => {
    switch (context) {
      case 'dashboard':  return 'ダッシュボード'
      case 'appointments', _ErrorBoundaryState> {
  private recoveryStrategy:  RecoveryStrategy | null = null

  constructor(props, _error:  null, _errorInfo:  null, _errorId:  null, _retryCount:  0, _isRecovering:  false, _lastErrorTime:  0
    }
  }

  static getDerivedStateFromError(error, _error, _errorId:  `error_${Date.now()}_${Math.random().toString(36).substr(2, _9)}`, _lastErrorTime:  Date.now()
    }
  }

  componentDidCatch(error, _errorInfo:  ErrorInfo), _this.props.context)

    // Log error with full context
    this.logError(error, _errorInfo)

    // Call parent error handler
    if (this.props.onError) {
      this.props.onError(error, _errorInfo, _this.props.context)
    }

    // Report to health monitor
    healthMonitor.getStatus()

    // Auto-recovery for certain error types
    if (this.props.enableAutoRecovery && this.recoveryStrategy?.canRecover) {
      setTimeout(() => {
        this.handleRetry()
      }, _this.props.retryDelay || 1000)
    }
  }

  private logError(error:  Error, _errorInfo:  ErrorInfo), _this.props.context)
    
    const logData = {
      errorId:  this.state.errorId, _level:  this.props.level, _context:  this.props.context, _classification, error:  {
        name, _message:  error.message, _stack:  error.stack
      }, errorInfo:  {
        componentStack, _timestamp:  new Date().toISOString(), _url:  typeof window !== 'undefined' ? window.location.href , _userAgent:  typeof window !== 'undefined' ? navigator.userAgent , _error)
    logger.error('Error Info: ', _errorInfo)
    logger.info('Classification: ', _classification)
    logger.info('Recovery Strategy: ', _this.recoveryStrategy)
    logger.info('Full Context: ', _logData)
    console.groupEnd()

    // In production, _send to error reporting service
    if (process.env.NODE_ENV = , _logData)
    }
  }

  private handleRetry = async ():  Promise<void> => {
    const { maxRetries = 3, _error:  null, _errorInfo:  null, _errorId:  null, _retryCount:  0, _isRecovering:  false
          })
          logger.info(`[Error Boundary] Recovery successful for ${this.props.context}`)
          return
        }
      }

      // Fallback, _isRecovering:  false
      })
    } catch (recoveryError) {
      logger.error(`[Error Boundary] Recovery failed for ${this.props.context}, _recoveryError)
      this.setState({
        retryCount:  retryCount + 1, _isRecovering:  false
      })
    }
  }

  private handleGoHome = (), _errorId:  _errorId, _errorInfo:  _errorInfo} = this.state
    
    const errorReport = {
      id, _level:  this.props.level, _context:  this.props.context, _message:  error?.message, _stack:  error?.stack, _componentStack:  errorInfo?.componentStack, _timestamp:  new Date().toISOString(), _url:  window.location.href, _userAgent:  navigator.userAgent
    }

    navigator.clipboard.writeText(JSON.stringify(errorReport, _null, _2))
    alert('エラー情報をクリップボードにコピーしました。サポートまでお送りください。')
  }

  render():  ReactNode {
    const { hasError, _error:  _error, _isRecovering:  _isRecovering, _retryCount:  _retryCount} = this.state
    const { children, _fallback:  _fallback, _maxRetries = 3:  _maxRetries = 3, _showErrorDetails = false:  _showErrorDetails = false, _context:  _context} = this.props

    if (hasError && error) {
      // Use custom fallback if provided
      if (fallback) {
        return fallback
      }

      // Use context-appropriate fallback
      return (
        <FallbackUI
          context={context}
          error={showErrorDetails ? error ) => (_<EnhancedErrorBoundary
    level="feature"
    context="dashboard"
    enableAutoRecovery={true}
    retryDelay={2000}
    maxRetries={2}
  >
    <Suspense fallback={<LoadingFallback context="dashboard" />}>
      {children}
    </Suspense>
  </EnhancedErrorBoundary>
)

export const AppointmentsErrorBoundary:  React.FC<{ children) => (_<EnhancedErrorBoundary
    level="feature"
    context="appointments"
    enableAutoRecovery={true}
    maxRetries={3}
  >
    <Suspense fallback={<LoadingFallback context="appointments" />}>
      {children}
    </Suspense>
  </EnhancedErrorBoundary>
)

export const ClientsErrorBoundary:  React.FC<{ children) => (_<EnhancedErrorBoundary
    level="feature"
    context="clients"
    enableAutoRecovery={true}
    maxRetries={3}
  >
    <Suspense fallback={<LoadingFallback context="clients" />}>
      {children}
    </Suspense>
  </EnhancedErrorBoundary>
)

export const POSErrorBoundary:  React.FC<{ children) => (_<EnhancedErrorBoundary
    level="feature"
    context="pos"
    enableAutoRecovery={false} // POS errors should not auto-recover
    maxRetries={1}
    showErrorDetails={true}
  >
    <Suspense fallback={<LoadingFallback context="pos" />}>
      {children}
    </Suspense>
  </EnhancedErrorBoundary>
)

export const ReportsErrorBoundary:  React.FC<{ children) => (_<EnhancedErrorBoundary
    level="feature"
    context="reports"
    enableAutoRecovery={true}
    maxRetries={2}
  >
    <Suspense fallback={<LoadingFallback context="reports" />}>
      {children}
    </Suspense>
  </EnhancedErrorBoundary>
)

export const SettingsErrorBoundary:  React.FC<{ children) => (_<EnhancedErrorBoundary
    level="feature"
    context="settings"
    enableAutoRecovery={true}
    maxRetries={2}
  >
    <Suspense fallback={<LoadingFallback context="settings" />}>
      {children}
    </Suspense>
  </EnhancedErrorBoundary>
)

export const ComponentErrorBoundary:  React.FC<{ 
  children, _context =  'general', _fallback }) => (
  <EnhancedErrorBoundary
    level="component"
    context={context}
    fallback={fallback}
    enableAutoRecovery={true}
    maxRetries={1}
  >
    {children}
  </EnhancedErrorBoundary>
)

export default EnhancedErrorBoundary