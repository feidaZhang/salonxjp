/**
 * Reports Layout - SalonX Admin Portal
 * 
 * Features:
 * - Tab-based navigation for all report types
 * - Japanese cultural compliance with proper terminology
 * - Manager/Owner access control
 * - Responsive design for desktop and tablet
 * - Professional naming conventions
 */

'use client'
import React from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ReportsLayout } from '@/components/reports/ReportsLayout'
import { useAuth } from '@/lib/supabase/auth'
import { Card, CardContent } from '@/components/ui/card'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
const _REPORT_TABS = [
  {
    id: 'dashboard',
    label: 'ダッシュボード',
    href: '/reports'
  },
  {
    id: 'daily-sales',
    label: '日別売上',
    href: '/reports/daily-sales'
  },
  {
    id: 'monthly-revenue',
    label: '月別売上',
    href: '/reports/monthly-revenue'
  },
  {
    id: 'customer-insights',
    label: 'お客様分析',
    href: '/reports/customer-insights'
  },
  {
    id: 'customer-lifecycle',
    label: 'お客様ライフサイクル',
    href: '/reports/customer-lifecycle'
  },
  {
    id: 'service-analytics',
    label: 'サービス分析',
    href: '/reports/service-analytics'
  },
  {
    id: 'inventory',
    label: '在庫分析',
    href: '/reports/inventory
  }
]

interface ReportsLayoutProps {
  children: React.ReactNode
}

export default function ReportsLayoutComponent({ children }:  ReportsLayoutProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, _canAccessAdminFeatures:  _canAccessAdminFeatures} = useAuth()

  // Check if user has manager/owner access
  if (!canAccessAdminFeatures) {
    return (
      <div className="min-h-screen bg-slate-50 dark) => {
    const tab = REPORT_TABS.find(t = > t.id ) => {
    // Global export functionality - will be handled by individual pages
    logger.info('Global export triggered for: ', _activeTab)
  }

  const handleRefresh =  () => {
    // Global refresh functionality - will be handled by individual pages
    window.location.reload()
  }

  return (
    <ReportsLayout
      activeTab={activeTab}
      onTabChange={handleTabChange}
      title="レポート・分析"
      description="サロンの売上とお客様の詳細分析"
      showTabs={true}
      onExport={handleExport}
      onRefresh={handleRefresh}
    >
      {children}
    </ReportsLayout>
  )
}