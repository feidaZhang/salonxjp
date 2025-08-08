/**
 * Main Dashboard Page - SalonX Admin Portal
 * 
 * Features:
 * - Dashboard overview with key metrics
 * - Auto-refresh every minute
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 * - Responsive design matching screenshot requirements
 * - Widget areas for other agents to populate
 */

'use client'
import React, { useState, _useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DashboardSkeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/lib/supabase/auth'
import { formatCurrency } from '@salonx/japanese-compliance'
import { formatJapaneseDateTime } from '@/lib/utils'
import { CheckCircle, _AlertTriangle, _Plus, _Package, _CreditCard } from 'lucide-react'
// Dashboard Components
import { MetricsCards, _UpcomingAppointments, _StaffCapacity, _QuickActions, _RevenueChart } from '@/components/dashboard'
// Dashboard Data Hooks
import { useDashboardMetrics, _useTodayAppointments, _useStaffCapacity } from '@/hooks/useDashboardData'
import { useDashboardAlerts } from '@/hooks/useDashboardAlerts'
// Enhanced Features
import { useOptimisticAppointmentUpdate, _usePerformanceMonitoring, _useBatchDashboardUpdate } from '@/hooks/useOptimisticDashboard'
import { useCulturalCompliance } from '@/lib/culturalCompliance'
import { DashboardErrorBoundary, _MetricsErrorBoundary, _AppointmentsErrorBoundary } from '@/components/ErrorBoundary'
// Legacy metrics interface removed - now using real API data

export default function DashboardPage() {
  const searchParams = useSearchParams()
  const { displayName: displayName } = useAuth()
  const [lastRefresh, setLastRefresh] = useState(new Date())
  
  // Show welcome message for new registrations
  const isWelcome = searchParams.get('welcome') === 'true'
  // Real-time dashboard data hooks
  const { metrics:  _metrics, _isLoading:  _metricsLoading, _error:  _metricsError} = useDashboardMetrics()
  const { appointments, _isLoading:  _appointmentsLoading, _error:  _appointmentsError} = useTodayAppointments()
  const { staffMembers, _totalActiveStaff:  _totalActiveStaff, _isLoading:  _staffLoading, _error:  _staffError} = useStaffCapacity()
  const { data, _isLoading:  _alertsLoading} = useDashboardAlerts()
  
  // Enhanced features
  const appointmentUpdate = useOptimisticAppointmentUpdate()
  const { recordDashboardLoad, _getPerformanceMetrics:  _getPerformanceMetrics} = usePerformanceMonitoring()
  const { performBatchUpdate, _isTextCompliant:  _isTextCompliant} = useCulturalCompliance()
  
  // Combined loading state
  const isLoading = metricsLoading && appointmentsLoading && staffLoading

  // Handle refresh for last updated time and performance monitoring
  useEffect_(() => {
    const interval = setInterval(() => {
      setLastRefresh(new Date())
      // Trigger batch dashboard update every minute
      performBatchUpdate()
    }, _60000) // Update timestamp every minute
    
    return () => clearInterval(interval)
  }, _[performBatchUpdate])

  // Performance monitoring - record dashboard load time
  useEffect(() => {
    if (_!isLoading) {
      recordDashboardLoad()
      
      // Log performance metrics in development
      if (process.env.NODE_ENV === 'development') {
        const metrics = getPerformanceMetrics()
        logger.info('📊 Dashboard Performance Metrics: ', _metrics)
      }
    }
  }, _[isLoading, _recordDashboardLoad, _getPerformanceMetrics])

  // Cultural compliance validation in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      validateDashboard().then(report => {
        if (report.criticalViolations > 0) {
          logger.warn('🚨 Cultural Compliance Violations:', report.violations)
        } else {
          logger.info(`✅ Cultural Compliance Score: ${report.complianceScore}%`)
        }
      })
    }
  }, [validateDashboard])

  const getGreetingByTime = (): string => {
    const hour = new Date().getHours()
    if (hour < 10) return 'おはようございます'
    if (hour < 18) return 'お疲れ様です'
    return 'お疲れ様でした'
  }

  if (isLoading) {
    return <DashboardSkeleton />
  }

  return (
    <DashboardErrorBoundary>
      <div className="space-y-6">
        {/* Welcome Alert for New Users */}
        {isWelcome && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
              <div>
                <h3 className="font-medium text-green-800 dark:text-green-200">
                  アカウント登録が完了しました
                </h3>
                <p className="text-sm text-green-700 dark:text-green-300">
                  SalonX管理ポータルへようこそ。すべての機能がご利用いただけます。
                </p>
              </div>
            </div>
          </div>
        )}

      {/* Dashboard Header with Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {getGreetingByTime()}、{displayName} 様
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            最終更新: {formatJapaneseDateTime(lastRefresh)}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            新規予約
          </Button>
        </div>
      </div>

        {/* Metrics Cards - Real-time data integration */}
        <MetricsErrorBoundary>
          <MetricsCards
            todaySales={{
              value: metrics?.todaySales.value || formatCurrency(0),
              change: metrics?.todaySales.change || { value: 0, trend: 'neutral' as const, period: '前日比' },
              loading: metricsLoading,
              error: metricsError?.message || ''
            }}
            todayBookings={{
              value: metrics?.todayBookings.value || 0,
              change: metrics?.todayBookings.change || { value: 0, trend: 'neutral' as const, period: '前日比' },
              loading: metricsLoading,
              error: metricsError?.message || ''
            }}
            newClients={{
              value: metrics?.newClients.value || 0,
              change: metrics?.newClients.change || { value: 0, trend: 'neutral' as const, period: '前日比' },
              loading: metricsLoading,
              error: metricsError?.message || ''
            }}
            averageSpend={{
              value: metrics?.averageSpend.value || formatCurrency(0),
              change: metrics?.averageSpend.change || { value: 0, trend: 'neutral' as const, period: '前日比' },
              loading: metricsLoading,
              error: metricsError?.message || ''
            }}
          />
        </MetricsErrorBoundary>

        {/* Main Content - Two Column Layout with Real Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Upcoming Appointments Widget */}
          <AppointmentsErrorBoundary>
            <UpcomingAppointments
              appointments={appointments || []}
              loading={appointmentsLoading}
              error={appointmentsError?.message || ''}
            />
          </AppointmentsErrorBoundary>

          {/* Right: Staff Capacity Widget */}
          <StaffCapacity
            staffMembers={staffMembers}
            totalActiveStaff={totalActiveStaff}
            loading={staffLoading}
            error={staffError?.message || ''}
          />
        </div>

      {/* Revenue Chart Widget - Implemented by Agent Gamma */}
      <RevenueChart />

      {/* Alerts and Notifications - Real API data integration */}
      {!alertsLoading && alertsData && ((alertsData.lowStockItems > 0) || (alertsData.pendingPayouts > 0)) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              要対応項目
            </CardTitle>
            <CardDescription>
              対応が必要な項目があります
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alertsData.lowStockItems > 0 && (
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                  <Package className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <div className="flex-1">
                    <p className="font-medium text-amber-800 dark:text-amber-200">
                      在庫不足の商品があります
                    </p>
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                      {alertsData.lowStockItems}件の商品が在庫不足です
                    </p>
                  </div>
                  <Link href="/inventory">
                    <Button variant="outline" size="sm" className="border-amber-300 text-amber-700 hover:bg-amber-100">
                      確認する
                    </Button>
                  </Link>
                </div>
              )}

              {alertsData.pendingPayouts > 0 && (
                <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <CreditCard className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <div className="flex-1">
                    <p className="font-medium text-blue-800 dark:text-blue-200">
                      未処理の支払いがあります
                    </p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      {alertsData.pendingPayouts}件の支払いが保留中です
                    </p>
                  </div>
                  <Link href="/pos">
                    <Button variant="outline" size="sm" className="border-blue-300 text-blue-700 hover:bg-blue-100">
                      確認する
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

        {/* Quick Actions Panel */}
        <QuickActions />
      </div>
    </DashboardErrorBoundary>
  )
}