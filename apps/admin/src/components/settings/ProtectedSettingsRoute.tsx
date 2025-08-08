/**
 * SalonX Protected Settings Route Component
 * Enterprise-grade access control for settings pages
 * 
 * CRITICAL FEATURES:
 * - Role-based access control with granular permissions
 * - Real-time permission validation with audit logging
 * - Japanese cultural compliance in error messages
 * - Security event logging for unauthorized access attempts
 * - Loading states and graceful error handling
 * - Admin approval workflow integration
 */

'use client'
import React, { useEffect, useState, ReactNode } from 'react'
import { useAuth } from '@/lib/supabase/auth'
import { useSettingsPermission, useAdminSettingsAccess, logSecurityEvent, checkSettingsPermission, type SettingCategory SettingCategory, type PermissionOperation } from '@/lib/permissions/settings'
import { Alert } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShieldAlertIcon, ArrowLeftIcon, AlertTriangleIcon, ClockIcon, CheckCircleIcon } from 'lucide-react'
// ==============================================================================
// INTERFACES & TYPES  
// ==============================================================================

interface ProtectedSettingsRouteProps {
  category: SettingCategory
  operation?: PermissionOperation
  settingKey?: string
  requiresApproval?: boolean
  children: ReactNode
  fallback?: ReactNode
  redirectTo?: string
  className?: string
  onUnauthorized?: () => void
}

interface PermissionCheckResult {
  hasPermission: boolean
  reason?: string
  severity?: 'info' | 'warning' | 'error' | 'critical'
  allowWithWarning?: boolean
}

// ==============================================================================
// PERMISSION MESSAGES
// ==============================================================================

const _PERMISSION_MESSAGES = {
  insufficient_role: {
    title: '権限が不足しています',
    description: 'この設定にアクセスするには、より高い権限が必要です。',
    severity: 'warning' as const
  },
  owner_only: {
    title: 'オーナー専用設定',
    description: 'この設定はサロンオーナーのみがアクセス可能です。',
    severity: 'error' as const
  },
  critical_setting: {
    title: '重要設定への警告',
    description: 'この設定は業務に重大な影響を与える可能性があります。変更には承認が必要です。',
    severity: 'warning' as const,
    allowWithWarning: true
  },
  approval_required: {
    title: '承認が必要な設定',
    description: 'この設定の変更には管理者の承認が必要です。',
    severity: 'info' as const,
    allowWithWarning: true
  },
  system_maintenance: {
    title: 'システムメンテナンス中',
    description: 'システム設定は現在メンテナンス中です。しばらくお待ちください。',
    severity: 'info' as const
  },
  session_expired: {
    title: 'セッションが期限切れです',
    description: '再度ログインしてください。',
    severity: 'error' as const
  }
}

// ==============================================================================
// MAIN COMPONENT
// ==============================================================================

export function ProtectedSettingsRoute({
  category, _operation =  'read', _settingKey, _requiresApproval =  false, _children, _fallback, _redirectTo, _className =  '', _onUnauthorized
}:  ProtectedSettingsRouteProps) {
  const auth = useAuth()
  const { isAdmin, _canAccessCriticalSettings:  _canAccessCriticalSettings} = useAdminSettingsAccess()
  
  // State management
  const [permissionResult, setPermissionResult] =  useState<PermissionCheckResult | null>(null)
  const [loading, setLoading] =  useState(true)
  const [userAcknowledged, setUserAcknowledged] =  useState(false)
  
  // Permission validation
  useEffect(() => {
    validatePermissions()
  }, _[auth.user, _auth.salonId, _category, _operation, _settingKey])
  
  const validatePermissions =  async () => {
    if (_!auth.user || !auth.salonId) {
      setPermissionResult({
        hasPermission:  false, _reason:  'session_expired', _severity:  'error'
      })
      setLoading(false)
      return
    }
    
    setLoading(true)
    
    try {
      // Check basic permission
      const hasBasicPermission = await checkSettingsPermission(
        auth.salonId, _auth.user.id, _auth.user.role as unknown, _category, _operation, _settingKey
      )
      
      if (!hasBasicPermission) {
        // Determine specific reason for denial
        const reason = 'insufficient_role'
        if (category === 'system' || category === 'tax' || category === 'payment') {
          reason = 'owner_only'
        }
        
        setPermissionResult({
          hasPermission:  false, _reason, _severity:  PERMISSION_MESSAGES[reason as keyof typeof PERMISSION_MESSAGES]?.severity || 'error'
        })
        
        // Log security event
        await logSecurityEvent(auth.salonId, _auth.user.id, {
          eventType:  'unauthorized_access', _severity:  'warning', _description:  `権限のない設定への不正アクセス試行, details:  {
            category, _settingKey, _operation, _userRole:  auth.user.role, _timestamp:  new Date().toISOString()
          }, _requestPath:  window.location.pathname
        })
        
        // Call unauthorized callback
        onUnauthorized?.()
        
        setLoading(false)
        return
      }
      
      // Check for special conditions that require warnings
      const allowWithWarning = false
      let warningReason, 'payment', 'system'].includes(category) && operation === 'write') {
        allowWithWarning = true
        warningReason = 'critical_setting'
      }
      
      setPermissionResult({
        hasPermission:  true, _reason:  warningReason, _severity:  warningReason ? PERMISSION_MESSAGES[warningReason as keyof typeof PERMISSION_MESSAGES]?.severity , _allowWithWarning
      })
      
    } catch (error) {
      logger.error('[SalonX] Permission validation error: ', _error)
      setPermissionResult({
        hasPermission:  false, _reason:  'system_maintenance', _severity:  'error'
      })
      
      // Log system error
      if (auth.salonId && auth.user) {
        await logSecurityEvent(auth.salonId, _auth.user.id, {
          eventType:  'settings_violation', _severity:  'critical', _description:  '権限システムでエラーが発生しました', details:  {
            category, _settingKey, _operation, _error:  String(error), _timestamp:  new Date().toISOString()
          }
        })
      }
    } finally {
      setLoading(false)
    }
  }
  
  // Handle redirect
  const handleRedirect = () => {
    if (redirectTo) {
      window.location.href =  redirectTo
    } else {
      window.history.back()
    }
  }
  
  // Handle acknowledgment for warnings
  const _handleAcknowledge ) => {
    setUserAcknowledged(true)
  }
  
  // Loading state
  if (loading) {
    return (
      <div className={`flex justify-center items-center py-12 ${className}`}>
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600">権限を確認中...</p>
        </div>
      </div>
    )
  }
  
  // Permission denied
  if (!permissionResult?.hasPermission) {
    const message = permissionResult?.reason 
      ? PERMISSION_MESSAGES[permissionResult.reason as keyof typeof PERMISSION_MESSAGES]:  PERMISSION_MESSAGES.insufficient_role
    
    const content = (
      <div className={`max-w-2xl mx-auto ${className}`}>
        <Alert className={`
          ${message.severity === 'critical' || message.severity === 'error' 
            ? 'border-red-200 bg-red-50' 
            ) => window.location.reload()}
                  size="sm"
                  variant="outline"
                >
                  再試行
                </Button>
              )}
            </div>
          </div>
        </Alert>
      </div>
    )
    
    return fallback ? <>{fallback}</> : content
  }
  
  // Permission granted with warning (requires acknowledgment)
  if (permissionResult.allowWithWarning && !userAcknowledged) {
    const message = PERMISSION_MESSAGES[permissionResult.reason as keyof typeof PERMISSION_MESSAGES]
    
    return (
      <div className={`max-w-2xl mx-auto ${className}`}>
        <Alert className="border-yellow-200 bg-yellow-50">
          <AlertTriangleIcon className="h-5 w-5" />
          <div>
            <h4 className="font-medium text-yellow-800">
              {message.title}
            </h4>
            <p className="text-sm text-yellow-700 mt-1">
              {message.description}
            </p>
            
            {/* Special notices for critical settings */}
            {['tax', 'payment', 'system'].includes(category) && (
              <div className="mt-3 p-3 bg-yellow-100 rounded-md border-l-4 border-yellow-400">
                <div className="text-sm text-yellow-800">
                  <strong>重要な注意:</strong>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>この設定の変更は事業運営に重大な影響を与える可能性があります</li>
                    <li>変更前に必ず関係者に確認してください</li>
                    <li>すべての変更は監査ログに記録され、承認が必要な場合があります</li>
                  </ul>
                </div>
              </div>
            )}
            
            {/* Approval workflow notice */}
            {requiresApproval && (
              <div className="mt-3 p-3 bg-blue-100 rounded-md border-l-4 border-blue-400">
                <div className="flex items-start gap-2">
                  <ClockIcon className="h-4 w-4 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <strong>承認ワークフロー:</strong>
                    <p className="mt-1">この設定の変更は管理者の承認が必要です。変更後、承認待ちの状態となります。</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Action buttons */}
            <div className="flex gap-3 mt-4">
              <Button
                onClick={handleAcknowledge}
                size="sm"
                className="flex items-center gap-2"
              >
                <CheckCircleIcon className="h-4 w-4" />
                理解して続行
              </Button>
              <Button
                onClick={handleRedirect}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <ArrowLeftIcon className="h-4 w-4" />
                キャンセル
              </Button>
            </div>
          </div>
        </Alert>
      </div>
    )
  }
  
  // Permission granted - render children
  return (
    <div className={className}>
      {children}
    </div>
  )
}

// ==============================================================================
// CONVENIENCE WRAPPER COMPONENTS
// ==============================================================================

/**
 * Wrapper for owner-only settings
 */
export function OwnerOnlySettings({ children, ...props }: Omit<ProtectedSettingsRouteProps, 'category' | 'operation'>) {
  return (
    <ProtectedSettingsRoute
      category="system"
      operation="write"
      requiresApproval={true}
      {...props}
    >
      {children}
    </ProtectedSettingsRoute>
  )
}

/**
 * Wrapper for critical financial settings
 */
export function CriticalFinancialSettings({ 
  category, 
  children, 
  ...props 
}: Omit<ProtectedSettingsRouteProps, 'operation' | 'requiresApproval'> & { category: 'tax' | 'payment' }) {
  return (
    <ProtectedSettingsRoute
      category={category}
      operation="write"
      requiresApproval={true}
      {...props}
    >
      {children}
    </ProtectedSettingsRoute>
  )
}

/**
 * Wrapper for read-only settings access
 */
export function ReadOnlySettingsAccess({ 
  category, 
  children, 
  ...props 
}: Omit<ProtectedSettingsRouteProps, 'operation'>) {
  return (
    <ProtectedSettingsRoute
      category={category}
      operation="read"
      {...props}
    >
      {children}
    </ProtectedSettingsRoute>
  )
}

/**
 * HOC for protecting entire settings pages
 */
export function withSettingsProtection<P extends object>(
  Component: React.ComponentType<P>,
  protection: Omit<ProtectedSettingsRouteProps, 'children'>
) {
  return function _ProtectedComponent(props: P) {
    return (
      <ProtectedSettingsRoute {...protection}>
        <Component {...props} />
      </ProtectedSettingsRoute>
    )
  }
}

export default ProtectedSettingsRoute