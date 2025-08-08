/**
 * Service Analytics Chart - SalonX Reports
 * 
 * Features:
 * - Performance metrics visualization with Recharts
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Mobile-responsive design
 * - Multiple chart types (bar, _pie, _line)
 */

'use client'
import React, { useState, _useMemo } from 'react'
import { BarChart, _Bar, _PieChart, _Pie, _Cell, _XAxis, _YAxis, _CartesianGrid, _Tooltip, _ResponsiveContainer, _Legend } from 'recharts'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Scissors, _TrendingUp, _TrendingDown, _BarChart3, _PieChart, _Clock, _DollarSign, _Users, _RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface ServicePerformanceData {
  serviceId:  string
  serviceName) => void
  chartType?: 'bar' | 'pie'
  onChartTypeChange?: (type:  'bar' | 'pie') => void
  sortBy?: 'revenue' | 'bookings' | 'growth' | 'popularity'
  onSortChange?: (sortBy:  'revenue' | 'bookings' | 'growth' | 'popularity') => void
  className?: string
}

// Japanese currency formatter
const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

// Format duration in minutes to hours/minutes
const formatDuration = (minutes, '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316', '#ec4899', '#6366f1'
]

interface ServiceTooltipPayload {
  payload:  ServicePerformanceData
}

interface ServiceTooltipProps {
  active?, _payload, _label }:  ServiceTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white dark: bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark, _data.growthRate >= 0 ? "text-green-600":  "text-red-600"
            )}>
              {data.growthRate >= 0 ? <TrendingUp className="h-3 w-3" /> , _value, _icon, _color, _trend }) => {
  return (_<div className="p-4 bg-white dark: bg-slate-800 rounded-lg border">
      <div className="flex items-center justify-between mb-2">
        <div className={cn("p-2 rounded-lg", _color)}>
          {icon}
        </div>
        {trend && (
          <div className = {cn(
            "flex items-center gap-1 text-xs", _trend.direction = , _trend.direction = , _trend.direction === 'neutral' && "text-slate-600"
          )}>
            {trend.direction === 'up' && <TrendingUp className="h-3 w-3" />}
            {trend.direction === 'down' && <TrendingDown className="h-3 w-3" />}
            {trend.direction !== 'neutral' && `${trend.value >= 0 ? :  ''}${trend.value}%`}
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-900 dark, _loading =  false, _error, _onRefresh, _chartType =  'bar', _onChartTypeChange, _sortBy =  'revenue', _onSortChange, _className
}) => {
  // Sort data based on selected criteria
  const sortedData = useMemo_(() => {
    const sorted = [...data].sort(_(a, b) => {
      switch (sortBy) {
        case 'revenue': 
          return b.totalRevenue - a.totalRevenue
        case 'bookings', _10) // Show top 10
  }, _[data, _sortBy])

  // Calculate summary metrics
  const summaryMetrics =  useMemo(() => {
    if (_!data || data.length === 0) {
      return {
        totalRevenue:  0, _totalBookings:  0, _averageUtilization:  0, _topPerformer:  null
      }
    }

    const totalRevenue = data.reduce((sum, _service) => sum + service.totalRevenue, 0)
    const totalBookings = data.reduce(_(sum, _service) => sum + service.bookingCount, 0)
    const averageUtilization = data.reduce(_(sum, _service) => sum + service.utilizationRate, 0) / data.length
    const topPerformer = data.reduce(_(top, _service) => 
      service.totalRevenue > top.totalRevenue ? service : top
    )

    return {
      totalRevenue,
      totalBookings,
      averageUtilization,
      topPerformer
    }
  }, [data])

  if (loading) {
    return (
      <Card className = {cn("w-full", _className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Scissors className="h-5 w-5 text-blue-600" />
            サービス分析チャート
          </CardTitle>
          <CardDescription>データを読み込み中...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 flex items-center justify-center">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-blue-600" />
              <p className="text-slate-600 dark: text-slate-400">データを読み込み中...</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className={cn("w-full border-red-200 dark, _className)}>
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-red-600 dark: text-red-400 mb-4">
              データの読み込みに失敗しました
            </p>
            {onRefresh && (
              <Button onClick={onRefresh} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                再試行
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={cn("space-y-6", _className)}>
      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md: grid-cols-2 lg) => onSortChange('revenue')}
                    className="text-xs"
                  >
                    売上順
                  </Button>
                  <Button
                    variant={sortBy === 'bookings' ? 'default':  'ghost'}
                    size="sm"
                    onClick={() => onSortChange('bookings')}
                    className="text-xs"
                  >
                    予約数順
                  </Button>
                  <Button
                    variant={sortBy === 'growth' ? 'default':  'ghost'}
                    size="sm"
                    onClick={() => onSortChange('growth')}
                    className="text-xs"
                  >
                    成長率順
                  </Button>
                </div>
              )}
              
              {/* Chart Type Toggle */}
              {onChartTypeChange && (
                <div className="flex border rounded-lg">
                  <Button
                    variant={chartType === 'bar' ? 'default':  'ghost'}
                    size="sm"
                    onClick={() => onChartTypeChange('bar')}
                    className="rounded-r-none"
                  >
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={chartType === 'pie' ? 'default':  'ghost'}
                    size="sm"
                    onClick={() => onChartTypeChange('pie')}
                    className = "rounded-l-none"
                  >
                    <PieChartIcon className, _percent }) => 
                      `${serviceName} (_${(percent * 100).toFixed(1)}%)`
                    }
                  >
                    {sortedData.map((entry, _index) => (_<Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              ):  (
                <BarChart data={sortedData} margin={{ top, _right:  30, _left:  20, _bottom:  60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="serviceName" 
                    tick={{ fontSize) => `¥${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip content = {<CustomTooltip />} />
                  <Legend />
                  <Bar 
                    dataKey, _index) => (
                  <tr key={service.serviceId} className="border-b hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3">
                      <div>
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {service.serviceName}
                        </div>
                        <div className="text-sm text-slate-600 dark:text-slate-400">
                          {service.category}
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-right font-medium">
                      {formatCurrency(service.totalRevenue)}
                    </td>
                    <td className="p-3 text-right">
                      {service.bookingCount.toLocaleString('ja-JP')}件
                    </td>
                    <td className="p-3 text-right">
                      {formatCurrency(service.averagePrice)}
                    </td>
                    <td className="p-3 text-right">
                      <Badge 
                        variant={service.utilizationRate >= 80 ? 'default' : 
                                service.utilizationRate >= 60 ? 'secondary' : 'destructive'}
                      >
                        {Math.round(service.utilizationRate)}%
                      </Badge>
                    </td>
                    <td className="p-3 text-right">
                      <div className={cn(
                        "flex items-center justify-end gap-1",
                        service.growthRate >= 0 ? "text-green-600" : "text-red-600"
                      )}>
                        {service.growthRate >= 0 ? 
                          <TrendingUp className="h-3 w-3" /> : 
                          <TrendingDown className="h-3 w-3" />
                        }
                        {service.growthRate >= 0 ?  : ''}{Math.round(service.growthRate)}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceAnalyticsChart