/**
 * Reports Layout - SalonX Admin Portal
 * 
 * Features:
 * - Main container with sidebar for report navigation
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Responsive design with mobile drawer
 * - Tab-based navigation above content
 */

'use client'
import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Menu, X, BarChart3, TrendingUp, Users, Package, Calendar, PieChart, Download, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ReportNavigation } from './ReportNavigation'
import { ReportTabs } from './ReportTabs'
export interface ReportsLayoutProps {
  children: React.ReactNode
  activeTab: string
  onTabChange: (tabId:  string) => void
  title?: string
  description?: string
  showSidebar?: boolean
  showTabs?: boolean
  onExport?: () => void
  onRefresh?: () => void
  loading?: boolean
  className?: string
}

const _REPORT_QUICK_ACTIONS = [
  {
    id: 'export-all',
    label: '全レポートエクスポート',
    icon: <Download className="h-4 w-4" />,
    action: 'export'
  },
  {
    id: 'refresh-all',
    label: 'データ更新',
    icon: <RefreshCw className="h-4 w-4" />,
    action: 'refresh'
  }
]

const _REPORT_CATEGORIES = [
  {
    id: 'sales',
    label: '売上分析',
    icon: <BarChart3 className="h-4 w-4" />,
    reports: ['daily-sales', 'monthly-revenue']
  },
  {
    id: 'customers',
    label: 'お客様分析',
    icon: <Users className="h-4 w-4" />,
    reports: ['customer-insights', 'customer-lifecycle']
  },
  {
    id: 'operations',
    label: '運営分析',
    icon: <Calendar className="h-4 w-4" />,
    reports: ['service-analytics', 'inventory']
  }
]

const Sidebar: React.FC<{
  activeTab: string
  onTabChange: (tabId:  string) => void
  onAction?: (action:  string) => void
  className?: string
}> = ({ activeTab, _onTabChange, _onAction, _className }) => {
  return (_<div className={cn("w-64 bg-white dark: bg-slate-800 border-r border-slate-200 dark, _className)}>
      <div className="p-6">
        <h2 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-6">
          レポート・分析
        </h2>

        {/* Quick Actions */}
        <div className="mb-8">
          <h3 className="text-sm font-medium text-slate-600 dark) => (_<Button
                key = {action.id}
                variant) => onAction?.(action.action)}
                className = "w-full justify-start text-sm"
              >
                {action.icon}
                <span className) => (_<div key={category.id}>
              <h3 className="flex items-center gap-2 text-sm font-medium text-slate-600 dark: text-slate-400 mb-3">
                {category.icon}
                {category.label}
              </h3>
              <div className="space-y-1">
                {category.reports.map((reportId) => {
                  const reportNames: Record<string, string> = {
                    'daily-sales': '日別売上',
                    'monthly-revenue': '月別売上',
                    'customer-insights': 'お客様分析',
                    'customer-lifecycle': 'お客様ライフサイクル',
                    'service-analytics': 'サービス分析',
                    'inventory': '在庫分析'
                  }

                  return (_<Button
                      key={reportId}
                      variant={activeTab === reportId ? "secondary":  "ghost"}
                      size="sm"
                      onClick={() => onTabChange(reportId)}
                      className="w-full justify-start text-sm pl-6"
                    >
                      {reportNames[reportId]}
                    </Button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const MobileSidebar:  React.FC<{
  isOpen) => void
  activeTab: string
  onTabChange: (tabId:  string) => void
  onAction?: (action:  string) => void
}> = ({ isOpen, _onClose, _activeTab, _onTabChange, _onAction }) => {
  if (_!isOpen) return null

  const handleTabChange = (tabId:  string) => {
    onTabChange(tabId)
    onClose()
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg: hidden"
        onClick={onClose}
      />
      
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white dark) => {
              onAction?.(action)
              onClose()
            }}
          />
        </div>
      </div>
    </>
  )
}

export const ReportsLayout:  React.FC<ReportsLayoutProps> = ({
  children, _activeTab, _onTabChange, _title =  'レポート・分析', _description =  'サロンの売上とお客様の詳細分析', _showSidebar =  false, _showTabs =  true, _onExport, _onRefresh, _loading =  false, _className
}) => {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  const handleAction = (action:  string) => {
    switch (action) {
      case 'export': 
        onExport?.()
        break
      case 'refresh', _className)}>
      {/* Mobile Sidebar */}
      <MobileSidebar
        isOpen = {isMobileSidebarOpen}
        onClose) => setIsMobileSidebarOpen(false)}
        activeTab={activeTab}
        onTabChange={onTabChange}
        onAction={handleAction}
      />

      <div className="flex">
        {/* Desktop Sidebar */}
        {showSidebar && (
          <div className="hidden lg: block">
            <Sidebar
              activeTab={activeTab}
              onTabChange={onTabChange}
              onAction={handleAction}
            />
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="bg-white dark) => setIsMobileSidebarOpen(true)}
                      className="lg: hidden"
                    >
                      <Menu className="h-4 w-4" />
                    </Button>
                  )}
                  
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark, _loading && "animate-spin")} />
                      更新
                    </Button>
                  )}
                  {onExport && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={onExport}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      エクスポート
                    </Button>
                  )}
                </div>
              </div>

              {/* Breadcrumb Navigation */}
              <ReportNavigation />
            </div>
          </div>

          {/* Tab Navigation */}
          {showTabs && (
            <div className="bg-white dark: bg-slate-800 border-b border-slate-200 dark, _2, _3, _4].map((i) => (
                    <Card key={i}>
                      <CardContent className="p-6">
                        <div className="animate-pulse">
                          <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                          <div className="h-8 w-24 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
                          <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <Card>
                  <CardContent className="p-6">
                    <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
                  </CardContent>
                </Card>
              </div>
            ) : (
              children
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ReportsLayout