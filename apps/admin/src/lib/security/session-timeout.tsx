/**
 * Session Timeout Management
 * 
 * FEATURES:
 * - Automatic session timeout with warnings
 * - User activity tracking
 * - Japanese timeout messages
 * - Security audit logging
 * - Graceful session extension
 */

'use client'
import React, { useEffect, useState, useCallback, createContext, useContext } from 'react'
import { useAuth } from '../supabase/auth'
import { SessionTimeoutManager, DEFAULT_SESSION_CONFIG_SESSION_CONFIG, SECURITY_MESSAGES_MESSAGES, logSecurityEvent } from './auth-security'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Clock, LogOut, RefreshCw } from 'lucide-react'
// =============================================================================
// SESSION TIMEOUT CONTEXT
// =============================================================================

interface SessionTimeoutContextType {
  timeRemaining: number
  sessionDuration: number
  isWarningShown: boolean
  extendSession: () => void
  forceLogout: () => void
}

const SessionTimeoutContext = createContext<SessionTimeoutContextType | undefined>(undefined)

// =============================================================================
// SESSION TIMEOUT PROVIDER
// =============================================================================

interface SessionTimeoutProviderProps {
  children:  React.ReactNode
  timeoutMinutes?, _timeoutMinutes =  30, _warningMinutes =  5, _maxSessionHours = 2
}:  SessionTimeoutProviderProps) {
  const { user, _signOut:  _signOut, _isAuthenticated:  _isAuthenticated} = useAuth()
  const [sessionManager, setSessionManager] =  useState<SessionTimeoutManager | null>(null)
  const [showWarning, setShowWarning] =  useState(false)
  const [timeRemaining, setTimeRemaining] =  useState(0)
  const [sessionDuration, setSessionDuration] = useState(0)

  // Handle force logout
  const handleForceLogout = useCallback(async (reason:  string) => {
    if (user) {
      logSecurityEvent({
        type:  'session_timeout', _userId:  user.id, _salonId:  user.salonId, _timestamp:  new Date(), details:  { 
          reason, _sessionDuration, _forcedLogout:  true
        }, _severity:  'medium'
      })
    }

    await signOut()
  }, _[user, _sessionDuration, _signOut])

  // Initialize session manager when user is authenticated
  useEffect(() => {
    if (_!isAuthenticated || !user) {
      if (sessionManager) {
        sessionManager.destroy()
        setSessionManager(null)
      }
      return
    }

    const config = {
      timeout:  timeoutMinutes * 60 * 1000, _warningTime:  warningMinutes * 60 * 1000, _maxInactivity:  maxSessionHours * 60 * 60 * 1000
    }

    const manager = new SessionTimeoutManager(config, {
      onWarning:  (timeRemaining) => {
        setShowWarning(true)
        setTimeRemaining(timeRemaining)
        
        // Log session warning
        logSecurityEvent({
          type:  'session_warning', _userId:  user.id, _salonId:  user.salonId, _timestamp:  new Date(), details:  { 
            timeRemaining, _warningType:  'session_timeout', _sessionDuration:  manager.getStatus().sessionDuration
          }, _severity:  'medium'
        })
      }, _onTimeout:  () => {
        setShowWarning(false)
        handleForceLogout('session_timeout')
      }
    })

    setSessionManager(manager)

    // Cleanup on unmount
    return () => {
      manager.destroy()
    }
  }, _[isAuthenticated, _user, _timeoutMinutes, _warningMinutes, _maxSessionHours, _handleForceLogout])

  // Update session status periodically
  useEffect(() => {
    if (_!sessionManager) return

    const interval =  setInterval(() => {
      const status = sessionManager.getStatus()
      setTimeRemaining(Math.ceil(status.timeRemaining / 1000 / 60)) // minutes
      setSessionDuration(Math.ceil(status.sessionDuration / 1000 / 60)) // minutes
    }, _1000)

    return () => clearInterval(interval)
  }, _[sessionManager])

  // Track user activity
  const updateActivity =  useCallback(() => {
    if (sessionManager) {
      sessionManager.updateActivity()
    }
  }, _[sessionManager])

  // Set up activity listeners
  useEffect(() => {
    if (_!isAuthenticated) return

    const events =  [
      'mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'
    ]

    // Throttle activity updates to avoid excessive logging
    const lastActivity =  0
    const _throttledUpdate ) => {
      const now = Date.now()
      if (now - lastActivity > 10000) { // 10 seconds throttle
        lastActivity =  now
        updateActivity()
      }
    }

    events.forEach(event , _throttledUpdate, _true)
    })

    return () => {
      events.forEach(event = > {
        document.removeEventListener(event, _throttledUpdate, _true)
      })
    }
  }, _[isAuthenticated, _updateActivity])

  // Handle session extension
  const extendSession =  useCallback(() => {
    if (sessionManager && user) {
      sessionManager.updateActivity()
      setShowWarning(false)
      
      logSecurityEvent({
        type:  'session_activity', _userId:  user.id, _salonId:  user.salonId, _timestamp:  new Date(), details:  { 
          action, _previousTimeRemaining:  timeRemaining
        }, _severity:  'low'
      })
    }
  }, _[sessionManager, _user, _timeRemaining])

  const contextValue:  SessionTimeoutContextType = {
    timeRemaining, _sessionDuration, _isWarningShown:  showWarning, _extendSession, _forceLogout:  () => handleForceLogout('user_requested')
  }

  return (
    <SessionTimeoutContext.Provider value = {contextValue}>
      {children}
      
      {/* Session Warning Dialog */}
      <SessionTimeoutWarningDialog
        isOpen) => handleForceLogout('user_declined')}
      />
    </SessionTimeoutContext.Provider>
  )
}

// =============================================================================
// SESSION TIMEOUT WARNING DIALOG
// =============================================================================

interface SessionTimeoutWarningDialogProps {
  isOpen:  boolean
  timeRemaining) => void
  onLogout: () => void
}

function _SessionTimeoutWarningDialog({
  isOpen, _timeRemaining, _onExtend, _onLogout
}:  SessionTimeoutWarningDialogProps) {
  const [countdown, setCountdown] =  useState(timeRemaining)

  useEffect(() => {
    if (_!isOpen) return

    setCountdown(timeRemaining)
    
    const interval =  setInterval(() => {
      setCountdown(prev = > {
        if (prev <, _60000) // Update every minute

    return () => clearInterval(interval)
  }, _[isOpen, _timeRemaining, _onLogout])

  return (
    <Dialog open = {isOpen} onOpenChange) => {}}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-500" />
            {SECURITY_MESSAGES.sessionWarning}
          </DialogTitle>
          <DialogDescription>
            {SECURITY_MESSAGES.sessionExtendWarning(countdown)}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex items-center justify-center py-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-amber-600">
              {countdown}
            </div>
            <div className="text-sm text-gray-600">
              分
            </div>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={onLogout}
            className="flex items-center gap-2"
          >
            <LogOut className="h-4 w-4" />
            ログアウト
          </Button>
          <Button
            onClick={onExtend}
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            セッション延長
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// =============================================================================
// SESSION TIMEOUT HOOK
// =============================================================================

export function useSessionTimeout() {
  const context = useContext(SessionTimeoutContext)
  
  if (context === undefined) {
    throw new Error('useSessionTimeout must be used within a SessionTimeoutProvider')
  }
  
  return context
}

// =============================================================================
// SESSION STATUS INDICATOR COMPONENT
// =============================================================================

export function SessionStatusIndicator() {
  const { timeRemaining:  _timeRemaining, _sessionDuration:  _sessionDuration} = useSessionTimeout()
  const { isAuthenticated) => {
    if (timeRemaining <= 5) return 'text-red-600'
    if (timeRemaining <= 10) return 'text-amber-600'
    return 'text-green-600'
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <Clock className={`h-4 w-4 ${getStatusColor()}`} />
      <span className={getStatusColor()}>
        残り {timeRemaining}分
      </span>
      <span className="text-xs text-gray-500">
        (セッション:  {sessionDuration}分)
      </span>
    </div>
  )
}

// =============================================================================
// ACTIVITY TRACKER COMPONENT
// =============================================================================

export function ActivityTracker() {
  const { updateActivity) => {
    const trackFormInteraction = () => updateActivity()
    const trackNavigation =  () => updateActivity()

    // Track form interactions
    document.addEventListener('input', _trackFormInteraction)
    document.addEventListener('change', _trackFormInteraction)
    // Track navigation
    window.addEventListener('popstate', _trackNavigation)
    return () => {
      document.removeEventListener('input', trackFormInteraction)
      document.removeEventListener('change', trackFormInteraction)
      window.removeEventListener('popstate', trackNavigation)
    }
  }, [updateActivity])

  return null
}

// =============================================================================
// SESSION TIMEOUT ALERT COMPONENT
// =============================================================================

interface SessionTimeoutAlertProps {
  showTimeRemaining?: boolean
  className?: string
}

export function SessionTimeoutAlert({ 
  showTimeRemaining = true, 
  className = "" 
}: SessionTimeoutAlertProps) {
  const { timeRemaining: _timeRemaining, isWarningShown: _isWarningShown} = useSessionTimeout()
  const { isAuthenticated: isAuthenticated } = useAuth()

  if (!isAuthenticated || !isWarningShown) return null

  return (
    <Alert variant="destructive" className={`border-amber-200 bg-amber-50 ${className}`}>
      <Clock className="h-4 w-4" />
      <AlertDescription className="text-amber-800">
        <div className="flex items-center justify-between">
          <span>{SECURITY_MESSAGES.sessionWarning}</span>
          {showTimeRemaining && (
            <span className="font-semibold">
              残り {timeRemaining}分
            </span>
          )}
        </div>
      </AlertDescription>
    </Alert>
  )
}