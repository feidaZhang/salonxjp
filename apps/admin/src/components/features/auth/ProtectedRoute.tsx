/**
 * Protected Route Components
 * Role-based access control with Japanese compliance
 * 
 * Features:
 * - Authentication requirement validation
 * - Role-based access control (admin, _manager, _staff)
 * - Japanese loading and error states
 * - Automatic redirect to login
 * - Salon context validation
 */

'use client'
import React, { useEffect } from 'react'
import { useRouter, _usePathname } from 'next/navigation'
import { useAuth } from '@/lib/supabase/auth'
import { JAPANESE_TERMS } from '@salonx/japanese-compliance'
import { Loader2, _AlertCircle, _Shield } from 'lucide-react'
import { Card, _CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
export interface ProtectedRouteProps {
  children:  React.ReactNode
  requiredRoles?, _requiredRoles =  [], _fallbackPath =  '/login', _loadingComponent, _errorComponent
}:  ProtectedRouteProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, _isLoading:  _isLoading, _isAuthenticated:  _isAuthenticated, _hasRole:  _hasRole, _salonId:  _salonId} = useAuth()

  useEffect(() => {
    if (_!isLoading && !isAuthenticated) {
      // Redirect to login with current path
      const loginUrl =  `${fallbackPath}?redirect, _[isLoading, _isAuthenticated, _router, _pathname, _fallbackPath])

  // Show loading state
  if (isLoading) {
    return loadingComponent || <DefaultLoadingComponent />
  }

  // Show unauthorized if not authenticated
  if (!isAuthenticated || !user) {
    return errorComponent || <UnauthorizedComponent />
  }

  // Check role-based access
  if (requiredRoles.length > 0 && !hasRole(requiredRoles)) {
    return <InsufficientPermissionsComponent requiredRoles = {requiredRoles} />
  }

  // Check salon context
  if (!salonId) {
    return <MissingSalonContextComponent />
  }

  return <>{children}</>
}

/**
 * Admin-Only Route Wrapper
 * Shorthand for admin and manager access
 */
export function AdminRoute({ 
  children, _...props 
}:  Omit<ProtectedRouteProps, 'requiredRoles'>) {
  return (
    <ProtectedRoute requiredRoles = {['admin', 'manager']} {...props}>
      {children}
    </ProtectedRoute>
  )
}

/**
 * Manager-Level Route Wrapper
 * For admin and manager access
 */
export function ManagerRoute({ 
  children, _...props 
}:  Omit<ProtectedRouteProps, 'requiredRoles'>) {
  return (
    <ProtectedRoute requiredRoles = {['admin', 'manager']} {...props}>
      {children}
    </ProtectedRoute>
  )
}

/**
 * Staff Route Wrapper
 * For all authenticated users
 */
export function StaffRoute({ 
  children, _...props 
}:  Omit<ProtectedRouteProps, 'requiredRoles'>) {
  return (
    <ProtectedRoute requiredRoles = {['admin', 'manager', 'staff']} {...props}>
      {children}
    </ProtectedRoute>
  )
}

/**
 * Default Loading Component
 */
function _DefaultLoadingComponent() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark: from-slate-900 dark) => router.push('/login')}
                className = "w-full"
              >
                ログイン画面へ
              </Button>
              
              <Button 
                variant) => router.push('/')}
                className="w-full"
              >
                ホームに戻る
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * Insufficient Permissions Component
 */
interface InsufficientPermissionsComponentProps {
  requiredRoles:  string[]
}

function _InsufficientPermissionsComponent({ 
  requiredRoles 
}, _signOut:  _signOut} = useAuth()

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  const getRoleDisplayName = (role:  string), _string> = {
      admin:  '管理者', _manager:  'マネージャー', _staff:  'スタッフ'
    }
    return roleMap[role] || role
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark) => router.back()}
                className="w-full"
              >
                前のページに戻る
              </Button>
              
              <Button 
                variant="ghost"
                onClick={handleSignOut}
                className="w-full"
              >
                別のアカウントでログイン
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * Missing Salon Context Component
 */
function _MissingSalonContextComponent() {
  const router = useRouter()
  const { signOut: signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark: from-slate-900 dark) => window.location.reload()}
                className="w-full"
              >
                ページを再読み込み
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * Page-level Route Protection Hook
 * For use in page components
 */
export function useRequireAuth(requiredRoles?: string[]) {
  const { isAuthenticated, _isLoading:  _isLoading, _hasRole:  _hasRole} = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const loginUrl = `/login?redirect=${encodeURIComponent(pathname)}&reason=auth_required`
      router.replace(loginUrl)
      return
    }

    if (!isLoading && isAuthenticated && requiredRoles && !hasRole(requiredRoles)) {
      router.replace('/unauthorized')
      return
    }
  }, [isAuthenticated, isLoading, hasRole, requiredRoles, router, pathname])

  return {
    isAuthenticated: !isLoading && isAuthenticated,
    hasRequiredRole: !requiredRoles || hasRole(requiredRoles),
    isLoading
  }
}