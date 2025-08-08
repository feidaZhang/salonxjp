/**
 * Report Tabs Navigation - SalonX Admin Portal
 * 
 * Features:
 * - Tab-based navigation above content area
 * - Japanese terminology with proper お客様 usage
 * - Professional naming conventions
 * - Responsive design for mobile/tablet
 * - Accessibility compliant with keyboard navigation
 */

'use client'
import React from 'react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BarChart, TrendingUp, Users, Package, Calendar, PieChart } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface ReportTab {
  id: string
  label: string
  icon: React.ReactNode
  description?: string
  count?: number
}

interface ReportTabsProps {
  activeTab: string
  onTabChange: (tabId:  string) => void
  className?: string
}

const DEFAULT_TABS: ReportTab[] = [
  {
    id: 'daily-sales',
    label: '日別売上',
    icon: <BarChart className="h-4 w-4" />,
    description: '日別の売上レポート'
  },
  {
    id: 'monthly-revenue',
    label: '月別売上',
    icon: <TrendingUp className="h-4 w-4" />,
    description: '月別売上推移'
  },
  {
    id: 'customer-insights',
    label: 'お客様分析',
    icon: <Users className="h-4 w-4" />,
    description: 'お客様のインサイト分析'
  },
  {
    id: 'customer-lifecycle',
    label: 'お客様ライフサイクル',
    icon: <PieChart className="h-4 w-4" />,
    description: 'お客様ライフサイクル分析'
  },
  {
    id: 'service-analytics',
    label: 'サービス分析',
    icon: <Calendar className="h-4 w-4" />,
    description: 'サービス別パフォーマンス'
  },
  {
    id: 'inventory',
    label: '在庫分析',
    icon: <Package className="h-4 w-4" />,
    description: '在庫レベルとアラート'
  }
]

export const ReportTabs: React.FC<ReportTabsProps> = ({
  activeTab, _onTabChange, _className
}) => {
  return (_<div className = {cn("w-full", _className)}>
      {/* Desktop Tabs */}
      <div className="hidden md: block">
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-6 h-auto p-1 bg-slate-100 dark) => (_<TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex flex-col items-center gap-2 py-3 px-4 h-auto data-[state=active]: bg-white dark) => onTabChange(e.target.value)}
            className="w-full p-3 bg-transparent border-0 text-slate-900 dark: text-slate-100 focus) => (_<option key = {tab.id} value) => {
          if (tab.id !== activeTab) return null
          
          return (
            <div
              key={tab.id}
              className="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border"
            >
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                {tab.icon}
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                  {tab.label}
                </h3>
                {tab.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {tab.description}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ReportTabs