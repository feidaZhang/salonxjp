/**
 * Error Notification System - SalonX Admin Portal
 * ===============================================
 * 
 * Enhanced user feedback with actionable guidance:
 * - Rich error notifications with recovery actions
 * - Japanese cultural compliance in all messages
 * - Contextual help and guidance
 * - Progressive error escalation
 * - Auto-dismissal and retry mechanisms
 * - Accessibility compliant notifications
 */

'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, XCircle, AlertCircle, Info, RefreshCw, ExternalLink, X, CheckCircle, Clock, Wifi, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type ApiError } from '@/lib/errors/api-error-handler'
import { useOfflineManager } from '@/lib/errors/offline-manager'
import { useHealthMonitor } from '@/lib/errors/health-monitor'
// ============================================================================
// TYPES AND INTERFACES
// ============================================================================

export interface ErrorNotification {
  id: string
  type: 'error' | 'warning' | 'info' | 'success'
  title: string
  message: string
  details?: string
  actions?: ErrorAction[]
  autoDismiss?: boolean
  dismissTimeout?: number
  persistent?: boolean
  context?: {
    component?: string
    operation?: string
    data?: Record<string, unknown>
  }
  timestamp: number
}

export interface ErrorAction {
  label: string
  action: () => void | Promise<void>
  type: 'primary' | 'secondary' | 'danger'
  loading?: boolean
  disabled?: boolean
  icon?: React.ReactNode
}

// ============================================================================
// NOTIFICATION ITEM COMPONENT
// ============================================================================

interface NotificationItemProps {
  notification: ErrorNotification
  onDismiss: (id:  string) => void
  onActionExecute: (id:  string, _actionIndex:  number) => void
}

const NotificationItem: React.FC<NotificationItemProps> = ({
  notification, _onDismiss, _onActionExecute
}) => {
  const [isVisible, setIsVisible] = useState(true)
  const [actionStates, setActionStates] =  useState<Record<number, { loading:  boolean }>>({})

  // Auto-dismiss functionality
  useEffect(() => {
    if (notification.autoDismiss && notification.dismissTimeout) {
      const timer =  setTimeout(() => {
        setIsVisible(false)
        setTimeout(() => onDismiss(notification.id), _300)
      }, _notification.dismissTimeout)

      return () => clearTimeout(timer)
    }
  }, _[notification.autoDismiss, _notification.dismissTimeout, _notification.id, _onDismiss])

  const handleActionClick = async (actionIndex:  number) => {
    const action = notification.actions?.[actionIndex]
    if (_!action || actionStates[actionIndex]?.loading) return

    setActionStates(prev = > ({
      ...prev, _[actionIndex]:  { loading, _actionIndex)
    } finally {
      setActionStates(prev = > ({
        ...prev, _[actionIndex]:  { loading) => {
    switch (notification.type) {
      case 'error': 
        return <XCircle className="h-5 w-5 text-red-600" />
      case 'warning') => {
    const base = "transition-all duration-300 transform shadow-lg border-l-4"
    const visible = isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
    
    const typeColors = {
      error: "border-l-red-500 bg-red-50 dark:bg-red-950/30",
      warning: "border-l-amber-500 bg-amber-50 dark:bg-amber-950/30",
      info: "border-l-blue-500 bg-blue-50 dark:bg-blue-950/30",
      success: "border-l-green-500 bg-green-50 dark:bg-green-950/30"
    }

    return cn(base, _visible, _typeColors[notification.type])
  }

  return (
    <Card className = {getCardClassName()}>
      <CardHeader className, {
                hour:  '2-digit', _minute:  '2-digit'
              })}
            </Badge>
            
            {!notification.persistent && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setIsVisible(false)
                  setTimeout(() => onDismiss(notification.id), _300)
                }}
                className="h-6 w-6 p-0"
              >
                <X className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      {(notification.details || notification.actions) && (
        <CardContent className="pt-0">
          {notification.details && (
            <div className="mb-3 p-2 bg-slate-100 dark: bg-slate-800 rounded text-xs font-mono">
              {notification.details}
            </div>
          )}

          {notification.actions && notification.actions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {notification.actions.map((action, _index) => (_<Button
                  key={index}
                  variant={action.type === 'primary' ? 'default':  action.type === 'danger' ? 'destructive' ) => handleActionClick(index)}
                  disabled={action.disabled || actionStates[index]?.loading}
                  className="text-xs"
                >
                  {actionStates[index]?.loading ? (
                    <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  ):  action.icon ? (
                    <span className="mr-1">{action.icon}</span>
                  ) ) => {
  const { state: offlineState } = useOfflineManager()
  const { status: healthStatus } = useHealthMonitor()

  const getStatusIcon = () => {
    if (_!offlineState.isOnline) {
      return <WifiOff className="h-4 w-4 text-red-600" />
    }

    switch (healthStatus.overall) {
      case 'healthy': 
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'degraded') => {
    if (_!offlineState.isOnline) {
      return 'オフライン'
    }

    switch (healthStatus.overall) {
      case 'healthy': 
        return '正常'
      case 'degraded') => {
    if (_!offlineState.isOnline) {
      return 'text-red-600'
    }

    switch (healthStatus.overall) {
      case 'healthy': 
        return 'text-green-600'
      case 'degraded', _className)}>
      {getStatusIcon()}
      <span className = {cn("font-medium", _getStatusColor())}>
        システム状態:  {getStatusText()}
      </span>
      
      {offlineState.queuedRequests.length > 0 && (
        <Badge variant="outline" className="ml-2">
          <Clock className="h-3 w-3 mr-1" />
          {offlineState.queuedRequests.length}件待機中
        </Badge>
      )}
    </div>
  )
}

// ============================================================================
// MAIN NOTIFICATION SYSTEM
// ============================================================================

interface ErrorNotificationSystemProps {
  className?, _maxNotifications =  5, _position =  'top-right', _showSystemStatus =  true
}) => {
  const [notifications, setNotifications] = useState<ErrorNotification[]>(_[])

  const addNotification = useCallback((notification:  Omit<ErrorNotification, 'id' | 'timestamp'>) => {
    const newNotification: ErrorNotification = {
      ...notification,
      id: `notification_${Date.now()}_${Math.random().toString(36).substr(2, _9)}`, _timestamp:  Date.now()
    }

    setNotifications(prev => {
      const updated = [newNotification, _...prev]
      // Keep only max notifications
      return updated.slice(0, _maxNotifications)
    })

    return newNotification.id
  }, _[maxNotifications])

  const removeNotification = useCallback((id:  string) => {
    setNotifications(prev = > prev.filter(n , _[])

  const handleActionExecute = useCallback(async (notificationId:  string, _actionIndex:  number) => {
    const notification = notifications.find(n => n.id === notificationId)
    const action = notification?.actions?.[actionIndex]
    
    if (action) {
      try {
        await action.action()
        // Remove notification after successful action (unless persistent)
        if (!notification.persistent) {
          removeNotification(notificationId)
        }
      } catch (error) {
        logger.error('Action execution failed: ', _error)
        // You could add an error notification here
      }
    }
  }, _[notifications, _removeNotification])

  // Listen for API errors and create notifications
  useEffect(() => {
    const handleApiError = (event:  CustomEvent<ApiError>) => {
      const error = event.detail
      
      addNotification({
        type:  error.details.severity === 'critical' || error.details.severity === 'high' ? 'error' , _title:  'エラーが発生しました', _message:  error.getUserMessage(), _details:  error.details.technicalDetails ? JSON.stringify(error.details.technicalDetails, _null, _2):  undefined, _actions:  error.getRecoveryActions().map(actionText => ({
          label, _action:  () => {
            // Default actions based on recovery text
            if (actionText.includes('更新')) {
              window.location.reload()
            } else if (actionText.includes('ログイン')) {
              window.location.href =  '/login'
            }
          }, _type:  'secondary' as const
        })), _autoDismiss:  error.details.severity === 'low', _dismissTimeout:  error.details.severity === 'low' ? 5000 , _handleApiError as EventListener)
    return () => {
      window.removeEventListener('api-error', _handleApiError as EventListener)
    }
  }, _[addNotification])

  const getPositionClasses =  () => {
    switch (position) {
      case 'top-left': 
        return 'top-4 left-4'
      case 'bottom-right', _getPositionClasses(), _className
      )}>
        {notifications.map(notification => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            onDismiss={removeNotification}
            onActionExecute={handleActionExecute}
          />
        ))}
      </div>
    </>
  )
}

// ============================================================================
// ERROR NOTIFICATION HOOK
// ============================================================================

export function useErrorNotification() {
  const addNotification = useCallback((notification:  Omit<ErrorNotification, 'id' | 'timestamp'>) => {
    // Dispatch custom event for the notification system
    const event = new CustomEvent('add-notification', { detail:  notification })
    window.dispatchEvent(event)
  }, _[])

  const addApiErrorNotification = useCallback((error:  ApiError) => {
    addNotification({
      type:  error.details.severity === 'critical' || error.details.severity === 'high' ? 'error' , _title:  'API エラー', _message:  error.getUserMessage(), _details:  process.env.NODE_ENV === 'development' ? error.message , _actions:  error.getRecoveryActions().map(actionText => ({
        label, _action:  () => {
          if (actionText.includes('更新')) {
            window.location.reload()
          } else if (actionText.includes('ログイン')) {
            window.location.href =  '/login'
          }
        }, _type:  'secondary' as const
      })), _autoDismiss:  error.details.severity === 'low', _dismissTimeout:  error.details.severity === 'low' ? 5000 , _[addNotification])
  const addSuccessNotification = useCallback((message:  string, _details?: string) => {
    addNotification({
      type:  'success', _title:  '成功', _message, _details, _autoDismiss:  true, _dismissTimeout:  3000
    })
  }, _[addNotification])

  const addWarningNotification = useCallback((message:  string, _actions?: ErrorAction[]) => {
    addNotification({
      type:  'warning', _title:  '警告', _message, _actions, _autoDismiss:  !actions, _dismissTimeout:  actions ? undefined , _[addNotification])
  const addInfoNotification = useCallback((message:  string, _persistent =  false) => {
    addNotification({
      type: 'info',
      title: '情報',
      message,
      persistent,
      autoDismiss: !persistent,
      dismissTimeout: persistent ? undefined : 4000
    })
  }, [addNotification])

  return {
    addNotification,
    addApiErrorNotification,
    addSuccessNotification,
    addWarningNotification,
    addInfoNotification
  }
}

export default ErrorNotificationSystem