/**
 * Staff Layout Component - SalonX Admin Portal
 * 
 * Features:
 * - Staff section layout wrapper with breadcrumb navigation
 * - Header with page title and quick actions
 * - Integration with main dashboard layout
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 * - Mobile-responsive design
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Plus, Users, ChevronRight, Home, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
interface StaffLayoutProps {
  children:  React.ReactNode
  pageTitle?: string
  showAddButton?: boolean
  actions?: React.ReactNode
}

export default function StaffLayout({
  children,
  pageTitle,
  showAddButton = true,
  actions 
}:  StaffLayoutProps) {
  const pathname = usePathname()

  // Generate breadcrumbs based on current path
  const generateBreadcrumbs = () => {
    const paths = pathname.split('/').filter(Boolean)
    const breadcrumbs: Array<{ label: string; href: string; icon?: React.ComponentType<any> }> = [
      { label: 'ダッシュボード', href: '/dashboard', icon: Home }
    ]

    if (paths.includes('staff')) {
      breadcrumbs.push({ label, href:  '/staff', icon:  Users })
      // If we're on a specific staff member page
      const staffId = paths[paths.indexOf('staff') + 1]
      if (staffId && staffId !== 'new') {
        breadcrumbs.push({ 
          label, href:  `/staff/${staffId}`
        })
      } else if (staffId === 'new') {
        breadcrumbs.push({ 
          label, href:  `/staff/new`
        })
      }
    }

    return breadcrumbs
  }

  const breadcrumbs = generateBreadcrumbs()
  const currentTitle = pageTitle || breadcrumbs[breadcrumbs.length - 1]?.label || 'スタッフ管理'
  return (
    <div className="space-y-6">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center space-x-2 text-sm text-slate-600 dark:text-slate-400">
        {breadcrumbs.map((crumb, index) => {
          const isLast = index === breadcrumbs.length - 1
          const Icon = crumb.icon
          
          return (
            <React.Fragment key={crumb.href}>
              {index > 0 && (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
              {isLast ? (
                <span className="flex items-center gap-1 text-slate-900 dark:text-slate-100 font-medium">
                  {Icon && <Icon className="h-4 w-4" />}
                  {crumb.label}
                </span>
              ) : (
                <Link 
                  href={crumb.href}
                  className="flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          )
        })}
      </nav>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {currentTitle}
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            {pathname === '/staff' ? 'スタッフの管理と状況確認' : 'スタッフ詳細情報'}
          </p>
        </div>
        
        {/* Actions */}
        <div className="flex items-center gap-3">
          {actions}
          {showAddButton && pathname === '/staff' && (
            <Link href="/staff/new">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                スタッフ追加
              </Button>
            </Link>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="space-y-6">
        {children}
      </div>
    </div>
  )
}