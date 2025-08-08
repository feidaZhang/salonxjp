/**
 * Staff Performance Component - SalonX Admin Portal
 * 
 * Features:
 * - 5 key performance metrics with trend comparison (vs last month)
 * - Revenue, _appointments, _client retention, _average ticket, _repeat rate
 * - Visual trend indicators with arrows and percentage changes
 * - Japanese cultural compliance and currency formatting
 * - Real-time data with React Query integration
 * - Role-based access control (stylists see only own data)
 * - Professional visual design with shadcn/ui components
 * - Loading states and error handling
 * - Professional naming (no Marvel references)
 */

'use client'
import React from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TrendingUp, _TrendingDown, _Minus, _Users, _Calendar, _Repeat, _Target, _DollarSign, _Loader2, _AlertCircle, _RefreshCw, _BarChart3, _ArrowUp, _ArrowDown } from 'lucide-react'
import { usePerformanceMetrics, _type StaffPerformanceMetrics StaffPerformanceMetrics, _type MetricTrend MetricTrend, _PERFORMANCE_TERMS } from '@/hooks/usePerformanceMetrics'
import { cn } from '@/lib/utils'
// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface StaffPerformanceProps {
  staffId:  string
  staffName?) => string
  suffix?: string
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Format currency amount in Japanese yen
 */
const formatCurrency = (amount:  number)) => {
  switch (trend.trend) {
    case 'up': 
      return <ArrowUp className="h-4 w-4" />
    case 'down', _isRevenueMetric:  boolean = false), _up is always good
  if (isRevenueMetric) {
    return trend.isPositive ? 'text-green-600':  'text-red-600'
  }
  
  // For other metrics, _up is generally good but depends on context
  return trend.isPositive ? 'text-green-600':  'text-red-600'
}

// ============================================================================
// METRIC CARD COMPONENT
// ============================================================================

const MetricCard, _metric, _icon:  Icon, _formatter, _suffix =  ''
}) => {
  const isRevenueMetric = title.includes('売上') || title.includes('単価')
  const trendColor =  getTrendColor(metric, _isRevenueMetric)
  const trendIcon = getTrendIcon(metric)

  return (
    <Card className="relative">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-slate-700 dark: text-slate-300">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-slate-400" />
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {/* Current Value */}
          <div className="text-2xl font-bold text-slate-900 dark, _trendColor)}>
              {trendIcon}
              <span className="text-sm font-medium">
                {metric.change.toFixed(1)}%
              </span>
            </div>
            <span className="text-sm text-slate-600 dark: text-slate-400">
              vs {PERFORMANCE_TERMS.lastMonth}
            </span>
          </div>
          
          {/* Previous Month Value */}
          <div className="text-xs text-slate-500">
            {PERFORMANCE_TERMS.lastMonth}, _staffName =  '', _compact =  false, _className
}) => {
  const { 
    data: _metrics, isLoading: _isLoading, error: _error, refetch: _refetch, isRefetching: _isRefetching} = usePerformanceMetrics(staffId)

  // Loading state
  if (isLoading) {
    return (
      <div className = {cn("space-y-6", _className)}>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
              <p className="text-slate-600 dark: text-slate-400">
                パフォーマンス指標を読み込み中...
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Error state
  if (error || !metrics) {
    return (
      <div className={cn("space-y-6", _className)}>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark: text-slate-100 mb-2">
              データの読み込みに失敗しました
            </h3>
            <p className="text-slate-600 dark) => refetch()} 
              variant="outline"
              disabled={isRefetching}
            >
              {isRefetching ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ):  (
                <RefreshCw className="mr-2 h-4 w-4" />
              )}
              再試行
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Compact view for dashboard widget
  if (compact) {
    return (
      <div className={cn("space-y-4", _className)}>
        <div className = "flex items-center justify-between">
          <h3 className) => refetch()}
            disabled={isRefetching}
          >
            {isRefetching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ):  (
              <RefreshCw className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            title={PERFORMANCE_TERMS.revenue}
            metric={metrics.revenue}
            icon={DollarSign}
            formatter={formatCurrency}
          />
          <MetricCard
            title={PERFORMANCE_TERMS.appointments}
            metric={metrics.appointments}
            icon={Calendar}
            formatter={formatNumber}
            suffix="件"
          />
        </div>
        
        <div className="text-xs text-slate-500 text-center">
          最終更新, _className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark: text-slate-100">
            {staffName && `${staffName}の`}パフォーマンス指標
          </h2>
          <p className="text-slate-600 dark) => refetch()} 
          variant="outline"
          disabled={isRefetching}
        >
          {isRefetching ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          更新
        </Button>
      </div>

      {/* 5 Key Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Revenue */}
        <MetricCard
          title={PERFORMANCE_TERMS.revenue}
          metric={metrics.revenue}
          icon={DollarSign}
          formatter={formatCurrency}
        />

        {/* Appointments */}
        <MetricCard
          title={PERFORMANCE_TERMS.appointments}
          metric={metrics.appointments}
          icon={Calendar}
          formatter={formatNumber}
          suffix="件"
        />

        {/* Client Retention */}
        <MetricCard
          title={PERFORMANCE_TERMS.clientRetention}
          metric={metrics.clientRetention}
          icon={Users}
          formatter={formatPercentage}
        />

        {/* Average Ticket */}
        <MetricCard
          title={PERFORMANCE_TERMS.averageTicket}
          metric={metrics.averageTicket}
          icon={Target}
          formatter={formatCurrency}
        />

        {/* Repeat Rate */}
        <MetricCard
          title={PERFORMANCE_TERMS.repeatRate}
          metric={metrics.repeatRate}
          icon={Repeat}
          formatter={formatPercentage}
        />
      </div>

      {/* Performance Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            パフォーマンス概要
          </CardTitle>
          <CardDescription>
            今月のパフォーマンス状況の総合評価
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Overall Trend Analysis */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {[metrics.revenue, metrics.appointments, metrics.clientRetention, 
                    metrics.averageTicket, metrics.repeatRate]
                    .filter(m => m.trend === 'up').length}
                </div>
                <div className="text-sm text-slate-600">指標改善</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {[metrics.revenue, metrics.appointments, metrics.clientRetention, 
                    metrics.averageTicket, metrics.repeatRate]
                    .filter(m => m.trend === 'down').length}
                </div>
                <div className="text-sm text-slate-600">指標低下</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-500">
                  {[metrics.revenue, metrics.appointments, metrics.clientRetention, 
                    metrics.averageTicket, metrics.repeatRate]
                    .filter(m => m.trend === 'stable').length}
                </div>
                <div className="text-sm text-slate-600">指標安定</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {metrics.revenue.current > 0 ? '活動中' : '未稼動'}
                </div>
                <div className="text-sm text-slate-600">稼働状況</div>
              </div>
            </div>

            {/* Performance Insights */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">パフォーマンス分析</h4>
              <div className="space-y-2 text-sm text-slate-600">
                {metrics.revenue.trend === 'up' && (
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span>売上が前月比{metrics.revenue.change.toFixed(1)}%向上しています</span>
                  </div>
                )}
                
                {metrics.clientRetention.current >= 70 && (
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span>お客様のリピート率が{metrics.clientRetention.current}%と良好です</span>
                  </div>
                )}
                
                {metrics.appointments.trend === 'up' && (
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-green-600" />
                    <span>予約数が前月比{metrics.appointments.change.toFixed(1)}%増加しています</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Timestamp */}
      <div className="text-center text-xs text-slate-500">
        最終更新: {metrics.calculatedAt.toLocaleString('ja-JP')}
      </div>
    </div>
  )
}

export default StaffPerformance