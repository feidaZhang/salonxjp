/**
 * SettingsLayout Component - SalonX Admin Portal
 * 
 * Layout wrapper for settings pages with navigation and structure
 * 
 * Features:
 * - Breadcrumb navigation with Japanese labels
 * - Page title and description
 * - Consistent spacing and responsive design
 * - Professional layout with proper typography
 * - Cultural compliance with Japanese terminology
 * - Admin access protection
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { ChevronRight, Home, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
interface BreadcrumbItem {
  name: string
  href: string
  current?: boolean
}

export interface SettingsLayoutProps {
  /**
   * Page title displayed at the top
   */
  title: string
  
  /**
   * Page description/subtitle
   */
  description?: string
  
  /**
   * Breadcrumb navigation items
   */
  breadcrumb?: BreadcrumbItem[]
  
  /**
   * Page content
   */
  children: React.ReactNode
  
  /**
   * Additional CSS classes for the container
   */
  className?: string
  
  /**
   * Show back button
   */
  showBackButton?: boolean
  
  /**
   * Custom back button href
   */
  backHref?: string
}

/**
 * Default breadcrumb for settings pages
 */
const defaultBreadcrumb: BreadcrumbItem[] = [
  { name: 'ダッシュボード', href: '/dashboard' },
  { name: '設定', href: '/settings', current: true }
]

export const SettingsLayout: React.FC<SettingsLayoutProps> = ({
  title, _description, _breadcrumb =  defaultBreadcrumb, _children, _className, _showBackButton =  false, _backHref =  '/dashboard'
}) => {
  return (_<div className={cn("min-h-screen bg-slate-50 dark: bg-slate-900", _className)}>
      {/* Page Header */}
      <div className="bg-white dark: bg-slate-800 border-b border-slate-200 dark, _index) => (_<li key={item.href} className="inline-flex items-center">
                    {index > 0 && (
                      <ChevronRight className="w-4 h-4 text-slate-400 dark: text-slate-500 mx-1" />
                    )}
                    
                    {item.current ? (
                      <span className="text-sm font-medium text-slate-500 dark, _"text-slate-700 dark: text-slate-300", _"hover: text-blue-600 dark, _"text-slate-700 dark: text-slate-300", _"bg-white dark: bg-slate-700", _"border border-slate-300 dark: border-slate-600", _"hover: bg-slate-50 dark, _"focus: outline-none focus, _"transition-all duration-200"
                    )}
                  >
                    戻る
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Page Content */}
      <div className="max-w-7xl mx-auto px-4 sm: px-6 lg, _...props }) => {
  const statusColors = {
    connected: 'text-green-600 dark:text-green-400',
    disconnected: 'text-slate-600 dark:text-slate-400',
    error: 'text-red-600 dark:text-red-400'
  }

  const statusLabels = {
    connected: '接続済み',
    disconnected: '未接続',
    error: '接続エラー'
  }

  return (_<SettingsLayout
      {...props}
      description={
        connectionStatus 
          ? `${props.description} - ステータス:  ${statusLabels[connectionStatus]}`
          , _...props }) => {
  return (
    <SettingsLayout
      {...props}
      description={
        lastBackup 
          ? `${props.description} - 最終バックアップ: ${lastBackup}`
          : props.description
      }
    />
  )
}

export default SettingsLayout