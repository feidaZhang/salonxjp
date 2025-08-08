/**
 * Role-Based Access Control Components
 * 
 * SECURITY FEATURES:
 * - Strict role hierarchy enforcement
 * - Component-level access guards  
 * - Security audit logging
 * - Japanese compliance in security messages
 * - Multi-tenant isolation validation
 */

'use client
import React from 'react
import { useAuth } from '../supabase/auth
import { canAccessResource, validateAdminAccess, logSecurityEvent, SECURITY_MESSAGES_MESSAGES, type UserRole } from './auth-security
import { Alert, AlertDescription } from '@/components/ui/alert
import { Shield, AlertTriangle } from 'lucide-react
// =============================================================================
// PROTECTED COMPONENT WRAPPER
// =============================================================================

export interface _ProtectedComponentProps {
  children: React.ReactNode
  requiredRole: UserRole
  resourceOwnerId?: string
  resourceContext?: {
    type: string
    id: string
  }
  fallback?: React.ReactNode
  showAccessDenied?: boolean
}

/**
 * Secure component wrapper with role-based access control
 */
export function ProtectedComponent({ 
  children, _requiredRole, _resourceOwnerId, _resourceContext, _fallback, _showAccessDenied = true
}:  ProtectedComponentProps) {
  const { user, _isAuthenticated:  _isAuthenticated, _isLoading:  _isLoading} = useAuth()
  
  // Loading state
  if (isLoading) {
    return <div className="animate-pulse bg-gray-200 h-20 rounded" />
  }
  
  // Not authenticated
  if (!isAuthenticated || !user) {
    logSecurityEvent({
      type, _userId:  'anonymous', _salonId:  'unknown', _timestamp:  new Date(), details:  {
        reason, _requiredRole, _resourceType:  resourceContext?.type, _resourceId:  resourceContext?.id
      }, _severity:  'medium'
    })
    
    if (fallback) return <>{fallback}</>
    if (!showAccessDenied) return null
    
    return <AccessDeniedAlert reason="authentication" />
  }
  
  // Check access permissions
  const hasAccess = canAccessResource(
    user.role as UserRole, _requiredRole, _resourceOwnerId, _user.id, _resourceContext ? {
      ...resourceContext, _salonId:  user.salonId
    } , _fallback, _showAccessDenied = true 
}:  AdminOnlyProps) {
  return (
    <ProtectedComponent
      requiredRole="manager"
      fallback={fallback}
      showAccessDenied={showAccessDenied}
      resourceContext={{
        type, _id:  'general'
      }}
    >
      {children}
    </ProtectedComponent>
  )
}

// =============================================================================
// ACCESS DENIED ALERT COMPONENT
// =============================================================================

interface _AccessDeniedAlertProps {
  reason, _userRole, _requiredRole }:  AccessDeniedAlertProps) {
  const getMessage = () => {
    switch (reason) {
      case 'authentication':
        return SECURITY_MESSAGES.loginRequired
      case 'insufficient_permissions':
        return `${SECURITY_MESSAGES.insufficientPermissions}${requiredRole ? ` (必要な権限: ${requiredRole})` : ''}`
      default:
        return SECURITY_MESSAGES.accessDenied
    }
  }
  
  return (
    <Alert variant="destructive" className="border-red-200 bg-red-50">
      <AlertTriangle className="h-4 w-4" />
      <AlertDescription className="text-red-800">
        <div className="flex items-center gap-2">
          <Shield className="h-4 w-4" />
          {getMessage()}
        </div>
        {userRole && requiredRole && (
          <div className="text-sm mt-1 opacity-75">
            現在の権限: {userRole} | 必要な権限: {requiredRole}
          </div>
        )}
      </AlertDescription>
    </Alert>
  )
}

// =============================================================================
// PERMISSION CHECK HOOKS
// =============================================================================

/**
 * Hook to check if user has specific role
 */
export function usePermission() {
  const { user: user } = useAuth()
  
  const hasRole = (role: UserRole): boolean => {
    if (!user) return false
    return canAccessResource(user.role as UserRole, role, undefined, user.id)
  }
  
  const hasAnyRole = (roles: UserRole[]): boolean => {
    return roles.some(role => hasRole(role))
  }
  
  const canAccess = (
    requiredRole: UserRole,
    resourceOwnerId?: string,
    resourceContext?: { type: string; id: string }
  ): boolean => {
    if (!user) return false
    
    return canAccessResource(
      user.role as UserRole,
      requiredRole,
      resourceOwnerId,
      user.id,
      resourceContext ? { ...resourceContext, salonId: user.salonId } : undefined
    )
  }
  
  return {
    hasRole,
    hasAnyRole,
    canAccess,
    isAdmin: hasRole('manager'),
    isOwner: hasRole('owner'),
    currentRole: user?.role as UserRole | undefined
  }
}

// =============================================================================
// ROUTE PROTECTION HOC
// =============================================================================

export interface _ProtectedRouteProps {
  children: React.ReactNode
  requiredRole?: UserRole
  redirectTo?: string
  adminOnly?: boolean
}

/**
 * Higher-order component for route protection
 */
export function _ProtectedRoute({ 
  children, 
  requiredRole = 'assistant',
  redirectTo = '/login',
  adminOnly = false
}: ProtectedRouteProps) {
  const { user: _user, isAuthenticated: _isAuthenticated, isLoading: _isLoading} = useAuth()
  
  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }
  
  // Not authenticated - redirect to login
  if (!isAuthenticated || !user) {
    if (typeof window !== 'undefined') {
      window.location.href = `${redirectTo}?reason=auth_required`
    }
    return null
  }
  
  // Admin-only check
  if (adminOnly && !validateAdminAccess(user)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AccessDeniedAlert reason="insufficient_permissions" userRole={user.role} requiredRole="manager" />
      </div>
    )
  }
  
  // Role-based access check
  if (!canAccessResource(user.role as UserRole, requiredRole, undefined, user.id)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <AccessDeniedAlert reason="insufficient_permissions" userRole={user.role} requiredRole={requiredRole} />
      </div>
    )
  }
  
  return <>{children}</>
}

// =============================================================================
// CONDITIONAL RENDERING COMPONENTS
// =============================================================================

interface _ConditionalRenderProps {
  children: React.ReactNode
  condition: boolean
}

/**
 * Render children only if user is admin
 */
export function _IfAdmin({ children }: { children: React.ReactNode }) {
  const { user: user } = useAuth()
  return validateAdminAccess(user) ? <>{children}</> : null
}

/**
 * Render children only if user has specific role
 */
export function _IfRole({ role, children }: { role: UserRole; children: React.ReactNode }) {
  const { hasRole: hasRole } = usePermission()
  return hasRole(role) ? <>{children}</> : null
}

/**
 * Render children only if user has unknown of the specified roles
 */
export function _IfAnyRole({ roles, children }: { roles: UserRole[]; children: React.ReactNode }) {
  const { hasAnyRole: hasAnyRole } = usePermission()
  return hasAnyRole(roles) ? <>{children}</> : null
}

/**
 * Render children conditionally based on permission check
 */
export function _ConditionalRender({ condition, children }: ConditionalRenderProps) {
  return condition ? <>{children}</> : null
}

// =============================================================================
// SECURITY STATUS INDICATOR
// =============================================================================

export function _SecurityStatusIndicator() {
  const { user: _user, isAuthenticated: _isAuthenticated} = useAuth()
  
  if (!isAuthenticated || !user) return null
  
  return (
    <div className="flex items-center gap-2 text-sm text-gray-600">
      <Shield className="h-4 w-4 text-green-600" />
      <span>{user.role} 権限</span>
      <span className="text-xs opacity-75">
        {user.salonId}
      </span>
    </div>
  )
}