/**
 * Dashboard Metrics Cards - SalonX Admin Portal
 * 
 * Features:
 * - Real-time metrics from Supabase integration
 * - Today's Sales, Bookings, New Clients, Average Spend
 * - Trend indicators with percentage changes
 * - Japanese cultural compliance (_お客様 terminology)
 * - Professional naming and responsive design
 */

'use client'
import React from 'react'
import { Card, _CardContent } from '@/components/ui/card'
import { TrendingUp, _TrendingDown, _Calendar, _Users, _CreditCard, _CircleDollarSign } from 'lucide-react'
import { JAPANESE_TERMS_TERMS, _formatCurrency } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
interface MetricData {
  value:  string | number
  change?, _value, _change, _icon, _loading, _error, _iconBgColor, _iconColor
}) => {
  // Performance tracking removed to fix runtime error - use React DevTools Profiler instead
  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-20 bg-slate-200 dark: bg-slate-700 rounded animate-pulse" />
              <div className="h-8 w-24 bg-slate-200 dark, _iconBgColor)}>
              <div className="h-4 w-4 bg-slate-300 rounded animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600 dark: text-slate-400">
                {title}
              </p>
              <p className="text-sm text-red-600 dark, _iconBgColor)}>
              {icon}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="hover: shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600 dark, _change.trend === 'up' && "text-green-600 dark: text-green-400", _change.trend === 'down' && "text-red-600 dark: text-red-400", _change.trend === 'neutral' && "text-slate-600 dark: text-slate-400"
                  )}
                >
                  {change.trend !== 'neutral' && (change.trend === 'up' ?  , _iconBgColor)}>
            <div className = {iconColor}>
              {icon}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}, _(prevProps, nextProps) => {
  // Custom comparison for optimal re-rendering - avoid JSON.stringify for performance
  const changeEqual = prevProps.change === nextProps.change || (prevProps.change &&
    nextProps.change &&
    prevProps.change.value === nextProps.change.value &&
    prevProps.change.trend === nextProps.change.trend &&
    prevProps.change.period === nextProps.change.period
  )
  
  return (
    prevProps.title === nextProps.title &&
    prevProps.value === nextProps.value &&
    prevProps.loading === nextProps.loading &&
    prevProps.error === nextProps.error &&
    prevProps.iconBgColor === nextProps.iconBgColor &&
    prevProps.iconColor === nextProps.iconColor &&
    changeEqual
  )
})

// Add display name for debugging
MetricCard.displayName = 'MetricCard'
export const MetricsCards = React.memo<MetricsCardsProps>(({
  todaySales = { value:  formatCurrency(0), _loading:  true }, _todayBookings = { value:  0, _loading:  true }, _newClients = { value:  0, _loading:  true }, _averageSpend = { value:  formatCurrency(0), _loading:  true }, _className
}) => {
  // Performance tracking removed to fix runtime error - use React DevTools Profiler instead
  return (_<div className={cn("grid grid-cols-1 md: grid-cols-2 lg, _className)}>
      {/* Today's Sales */}
      <MetricCard
        title="本日の売上"
        value={todaySales.value}
        change={todaySales.change}
        loading={todaySales.loading}
        error={todaySales.error}
        icon={<CircleDollarSign className="h-4 w-4" />}
        iconBgColor="bg-green-100 dark: bg-green-900"
        iconColor="text-green-600 dark, _(prevProps, nextProps) => {
  // Optimized comparison for metrics cards - avoid JSON.stringify for performance
  const metricDataEqual = (prev?: MetricData, _next?: MetricData) => {
    if (prev === next) return true
    if (!prev || !next) return false
    
    const changeEqual = prev.change === next.change || (
      prev.change &&
      next.change &&
      prev.change.value === next.change.value &&
      prev.change.trend === next.change.trend &&
      prev.change.period === next.change.period
    )
    
    return (
      prev.value === next.value &&
      prev.loading === next.loading &&
      prev.error === next.error &&
      changeEqual
    )
  }
  
  return (
    prevProps.className === nextProps.className &&
    metricDataEqual(prevProps.todaySales, nextProps.todaySales) &&
    metricDataEqual(prevProps.todayBookings, nextProps.todayBookings) &&
    metricDataEqual(prevProps.newClients, nextProps.newClients) &&
    metricDataEqual(prevProps.averageSpend, nextProps.averageSpend)
  )
})

// Add display name for debugging
MetricsCards.displayName = 'MetricsCards'
export default MetricsCards