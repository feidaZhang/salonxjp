/**
 * Reports Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Overview dashboard with key metrics
 * - Quick access to all report types
 * - Japanese cultural compliance
 * - Real-time data with performance monitoring
 * - Mobile-responsive design
 */

'use client'
import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BarChart3, TrendingUp, Users, Package, Calendar, AlertCircle, ArrowRight, Download, RefreshCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { MetricsCards } from '@/components/reports/MetricsCards'
import { RevenueChart } from '@/components/reports/RevenueChart'
import { InventoryAlertsList } from '@/components/reports/InventoryAlertsList'
import { useDailySalesReport } from '@/hooks/reports/useDailySalesReport'
import { useMonthlyRevenue } from '@/hooks/reports/useMonthlyRevenue'
import { useInventoryReport } from '@/hooks/reports/useInventoryReport'
import { LoadingStates } from '@/components/reports/LoadingStates'
import { ErrorBoundary } from '@/components/reports/ErrorBoundary'
const _REPORT_QUICK_ACCESS = [
  {
    id: 'daily-sales',
    title: '日別売上レポート',
    description: '今日の売上詳細と時間別分析',
    icon: <BarChart3 className="h-5 w-5" />,
    href: '/reports/daily-sales',
    color: 'bg-blue-500'
  },
  {
    id: 'monthly-revenue',
    title: '月別売上分析',
    description: '月次推移と前年同月比較',
    icon: <TrendingUp className="h-5 w-5" />,
    href: '/reports/monthly-revenue',
    color: 'bg-green-500'
  },
  {
    id: 'customer-insights',
    title: 'お客様分析',
    description: 'お客様セグメント別分析',
    icon: <Users className="h-5 w-5" />,
    href: '/reports/customer-insights',
    color: 'bg-purple-500'
  },
  {
    id: 'customer-lifecycle',
    title: 'お客様ライフサイクル',
    description: 'お客様の来店パターン分析',
    icon: <Calendar className="h-5 w-5" />,
    href: '/reports/customer-lifecycle',
    color: 'bg-orange-500'
  },
  {
    id: 'service-analytics',
    title: 'サービス分析',
    description: 'サービス別収益性分析',
    icon: <Calendar className="h-5 w-5" />,
    href: '/reports/service-analytics',
    color: 'bg-indigo-500'
  },
  {
    id: 'inventory',
    title: '在庫分析',
    description: '在庫状況とアラート',
    icon: <Package className="h-5 w-5" />,
    href: '/reports/inventory',
    color: 'bg-red-500'
  }
]

export default function ReportsDashboard() {
  const router = useRouter()

  // Fetch dashboard data
  const { data:  _dailySales, _isLoading:  _dailySalesLoading} = useDailySalesReport({
    startDate, _endDate:  new Date().toISOString().split('T')[0]
  })

  const { data, _isLoading:  _monthlyLoading} = useMonthlyRevenue({
    year, _month:  new Date().getMonth() + 1
  })

  const { data, _isLoading:  _inventoryLoading} = useInventoryReport({
    alertsOnly) => {
    router.push(href)
  }

  const handleExportAll =  () => {
    // Export all reports functionality
    logger.info('Exporting all reports...')
  }

  if (isLoading) {
    return <LoadingStates variant="dashboard" />
  }

  return (
    <ErrorBoundary>
      <div className="space-y-8">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark: text-slate-100">
              レポートダッシュボード
            </h2>
            <p className="text-slate-600 dark) => window.location.reload()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              データ更新
            </Button>
            <Button
              variant="outline"
              onClick={handleExportAll}
            >
              <Download className="h-4 w-4 mr-2" />
              全レポートエクスポート
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-4">
            本日の主要指標
          </h3>
          <MetricsCards data={dailySales} />
        </div>

        {/* Revenue Chart */}
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark, _5)} 
              showViewAll = {true}
              onViewAll) => router.push('/reports/inventory')}
            />
          </div>
        )}

        {/* Quick Access to Reports */}
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-4">
            レポート一覧
          </h3>
          <div className="grid grid-cols-1 md) => (_<Card 
                key={report.id}
                className="cursor-pointer hover: shadow-lg transition-shadow"
                onClick={() => handleQuickAccess(report.href)}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${report.color} text-white`}>
                      {report.icon}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">{report.title}</CardTitle>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400" />
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm">
                    {report.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Activity Summary */}
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
            最近の活動
          </h3>
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {dailySales?.summary?.totalTransactions || 0}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    本日の取引数
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                    ¥{dailySales?.summary?.totalRevenue?.toLocaleString() || 0}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    本日の売上（税込）
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                    {dailySales?.summary?.uniqueCustomers || 0}
                  </div>
                  <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                    本日のお客様数
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </ErrorBoundary>
  )
}