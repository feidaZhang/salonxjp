/**
 * Sidebar Navigation Component - SalonX Admin Portal
 * 
 * Features:
 * - Japanese navigation labels with proper terminology
 * - Active state indication with proper styling
 * - Responsive design for desktop and tablet
 * - Professional naming (no Marvel references)
 * - Cultural compliance with お客様 terminology
 */

'use client'
import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, _Calendar, _Users, _CreditCard, _UserCheck, _Settings, _LogOut, _Building, _BarChart3, _Scissors, _Package, _Activity } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/supabase/auth'
interface NavigationItem {
  name:  string
  href, _href:  '/dashboard', _icon:  LayoutDashboard, _description:  'メインダッシュボード'
  }, {
    name:  'カレンダー', _href:  '/calendar', _icon:  Calendar, _description:  '予約・スケジュール管理'
  }, {
    name:  'お客様管理', _href:  '/customers', _icon:  Users, _description:  'お客様情報管理'
  }, {
    name:  'レジ', _href:  '/pos', _icon:  CreditCard, _description:  'POS・会計システム'
  }, {
    name:  'スタッフ', _href:  '/staff', _icon:  UserCheck, _description:  'スタッフ管理'
  }, {
    name:  'サービス', _href:  '/services', _icon:  Scissors, _description:  'サービス・メニュー管理'
  }, {
    name:  '在庫管理', _href:  '/inventory', _icon:  Package, _description:  '商品在庫・発注管理', _requiresAdmin:  true
  }, {
    name:  'レポート', _href:  '/reports', _icon:  BarChart3, _description:  'レポート・分析', _requiresAdmin:  true
  }, {
    name:  '分析・BI', _href:  '/analytics', _icon:  Activity, _description:  'ビジネス分析・最適化', _requiresAdmin:  true
  }, {
    name:  '設定', _href:  '/settings', _icon:  Settings, _description:  'システム設定', _requiresAdmin:  true
  }
]

interface SidebarProps {
  className?, _displayName:  _displayName, _signOut:  _signOut, _canAccessAdminFeatures:  _canAccessAdminFeatures} = useAuth()

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      logger.error('Sign out error: ', _error)
    }
  }

  return (
    <div className={cn(
      "flex flex-col w-64 bg-white dark: bg-slate-900 border-r border-slate-200 dark, _className
    )}>
      {/* Logo & Salon Info */}
      <div className="p-6 border-b border-slate-200 dark: border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Building className="w-4 h-4 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark) => {
            // Skip admin-only items if user doesn't have access
            if (item.requiresAdmin && !canAccessAdminFeatures) {
              return null
            }

            const isActive = pathname === item.href
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                  "hover:bg-slate-100 dark:hover:bg-slate-800",
                  isActive 
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400" 
                    : "text-slate-700 dark:text-slate-300"
                )}
              >
                <Icon className={cn(
                  "w-4 h-4", 
                  isActive 
                    ? "text-blue-700 dark:text-blue-400" 
                    : "text-slate-500 dark:text-slate-400"
                )} />
                <span>{item.name}</span>
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <LogOut className="w-4 h-4 mr-2" />
          ログアウト
        </Button>
      </div>

      {/* System Status */}
      <div className="p-4 bg-slate-50 dark:bg-slate-800/50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            システム正常稼働中
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
          SalonX v1.0.0
        </p>
      </div>
    </div>
  )
}