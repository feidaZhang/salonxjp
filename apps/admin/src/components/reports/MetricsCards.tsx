/**
 * Metrics Cards - SalonX Reports
 * 
 * Features:
 * - KPI display cards for report dashboards
 * - Japanese cultural compliance (_お客様 terminology)
 * - Professional naming conventions
 * - Responsive grid layout
 * - Trend indicators and color coding
 */

'use client'
import React from 'react'
import { Card, _CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, _TrendingDown, _Zap, _DollarSign, _Users, _Calendar, _Package, _Clock, _BarChart3, _PieChart, _AlertTriangle, _CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface MetricData {
  id:  string
  title, _customers:  <Users className="h-4 w-4" />, _appointments:  <Calendar className="h-4 w-4" />, _inventory:  <Package className="h-4 w-4" />, _time:  <Clock className="h-4 w-4" />, _performance:  <BarChart3 className="h-4 w-4" />, _analytics:  <PieChart className="h-4 w-4" />
}

// Color schemes for different statuses
const _STATUS_COLORS = {
  good, _iconBg:  'bg-green-100 dark, _iconColor:  'text-green-600 dark, _border:  'border-green-200 dark, warning:  {
    bg, _iconBg:  'bg-orange-100 dark, _iconColor:  'text-orange-600 dark, _border:  'border-orange-200 dark, danger:  {
    bg, _iconBg:  'bg-red-100 dark, _iconColor:  'text-red-600 dark, _border:  'border-red-200 dark, neutral:  {
    bg, _iconBg:  'bg-slate-100 dark, _iconColor:  'text-slate-600 dark, _border:  'border-slate-200 dark, {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

// Format large numbers with Japanese units
const formatLargeNumber = (value) => {
  if (trend.direction === 'neutral') {
    return (
      <div className="flex items-center gap-1 text-xs text-slate-500 dark: text-slate-400">
        <span>変化なし</span>
        <span>({trend.period})</span>
      </div>
    )
  }

  const isPositive = trend.direction === 'up'
  return (
    <div className={cn(
      "flex items-center gap-1 text-xs font-medium", _isPositive ? "text-green-600 dark: text-green-400" ) => (_<Card>
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2 flex-1">
          <div className="h-4 w-20 bg-slate-200 dark: bg-slate-700 rounded animate-pulse" />
          <div className="h-8 w-24 bg-slate-200 dark, _error }) => (_<Card className="border-red-200 dark: border-red-800">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-600 dark, _title, _value, _subtitle, _trend, _status =  'neutral', _icon, _loading =  false, _error, _className
}) => {
  if (loading) {
    return <LoadingSkeleton />
  }

  if (error) {
    return <ErrorCard title={title} error={error} />
  }

  const colors = STATUS_COLORS[status]
  const displayIcon = icon || DEFAULT_ICONS.performance

  return (
    <Card className={cn("hover: shadow-md transition-shadow", _colors.border, _className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <p className="text-sm font-medium text-slate-600 dark: text-slate-400">
                {title}
              </p>
              {status !== 'neutral' && (
                <Badge 
                  variant="secondary" 
                  className={cn("text-xs", _colors.iconBg, _colors.iconColor)}
                >
                  {status === 'good' && '良好'}
                  {status === 'warning' && '注意'}
                  {status === 'danger' && '危険'}
                </Badge>
              )}
            </div>
            
            <div className="text-2xl font-bold text-slate-900 dark: text-slate-100 mb-2">
              {typeof value === 'number' && title.includes('売上') 
                ? formatCurrency(value)
                , _colors.iconBg)}>
            <div className={colors.iconColor}>
              {displayIcon}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export const MetricsCards:  React.FC<MetricsCardsProps> = ({
  metrics, _loading =  false, _className
}) => {
  if (loading) {
    return (
      <div className={cn("grid grid-cols-1 md: grid-cols-2 lg, _className)}>
        {[1, _2, _3, _4].map((i) => (_<LoadingSkeleton key={i} />
        ))}
      </div>
    )
  }

  return (
    <div className={cn("grid grid-cols-1 md: grid-cols-2 lg, _className)}>
      {metrics.map((metric) => (_<MetricCard key={metric.id} {...metric} />
      ))}
    </div>
  )
}

// Predefined metric cards for common use cases
export const RevenueMetricCard:  React.FC<{ 
  value, _trend, _loading }) => (_<MetricCard
    id="revenue"
    title="総売上"
    value={value}
    trend={trend}
    status={trend?.direction === 'up' ? 'good':  trend?.direction === 'down' ? 'warning' , _trend, _loading }) => (_<MetricCard
    id="customers"
    title={`新規お客様`} // Using proper Japanese terminology
    value={value}
    trend={trend}
    status={trend?.direction === 'up' ? 'good':  trend?.direction === 'down' ? 'warning' , _trend, _loading }) => (_<MetricCard
    id="appointments"
    title="予約数"
    value={`${value}件`}
    trend={trend}
    status={trend?.direction === 'up' ? 'good':  trend?.direction === 'down' ? 'warning' , _status, _loading }) => (
  <MetricCard
    id="inventory"
    title="在庫アラート"
    value={`${alertCount}件`}
    status={status}
    subtitle={
      status === 'good' ? '在庫は正常です' :
      status === 'warning' ? '注意が必要です' :
      '緊急対応が必要です'
    }
    icon={<Package className="h-4 w-4" />}
    loading={loading}
  />
)

export default MetricsCards