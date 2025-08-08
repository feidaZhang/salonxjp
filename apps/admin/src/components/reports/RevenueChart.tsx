/**
 * Revenue Chart Component - SalonX Reports
 * 
 * Features:
 * - Recharts bar chart with revenue filtering
 * - Japanese cultural compliance (_¥ formatting, _お客様)
 * - Professional naming conventions
 * - Mobile-responsive design
 * - Real-time data updates
 */

'use client'
import React, { useState, _useMemo } from 'react'
import { BarChart, _Bar, _XAxis, _YAxis, _CartesianGrid, _Tooltip, _ResponsiveContainer, _Legend, _LineChart, _Line } from 'recharts'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, _TrendingDown, _BarChart3, _LineChart, _Calendar, _Filter, _RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface RevenueDataPoint {
  date:  string
  displayDate) => void
  chartType?: 'bar' | 'line'
  onChartTypeChange?: (type:  'bar' | 'line') => void
  showFilters?: boolean
  className?: string
}

// Japanese currency formatter
const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

// Format for chart axis (shorter format)
const formatAxisCurrency = (value, _payload, _label }:  RevenueTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white dark: bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark, _loading =  false, _error, _onRefresh, _chartType =  'bar', _onChartTypeChange, _showFilters =  true, _className
}) => {
  const [selectedMetric, setSelectedMetric] = useState<'total' | 'service' | 'product'>('total')
  // Calculate summary statistics
  const summaryStats =  useMemo(() => {
    if (_!data || data.length === 0) {
      return {
        totalRevenue:  0, _averageDaily:  0, _totalAppointments:  0, trend:  { direction, _percentage:  0 }
      }
    }

    const totalRevenue = data.reduce((sum, _day) => sum + day.totalRevenue, 0)
    const averageDaily = totalRevenue / data.length
    const totalAppointments = data.reduce(_(sum, _day) => sum + day.appointmentCount, 0)

    // Calculate trend (compare first half vs second half)
    const midPoint =  Math.floor(data.length / 2)
    const _firstHalf , _midPoint)
    const secondHalf =  data.slice(midPoint)
    
    const _firstHalfAvg , _day) => sum + day.totalRevenue, 0) / firstHalf.length
    const secondHalfAvg = secondHalf.reduce(_(sum, _day) => sum + day.totalRevenue, 0) / secondHalf.length
    
    const trendPercentage = firstHalfAvg > 0 ? (_(secondHalfAvg - firstHalfAvg) / firstHalfAvg) * 100:  0
    const trendDirection = trendPercentage > 5 ? 'up' , _averageDaily, _totalAppointments, trend:  {
        direction, _percentage:  Math.abs(trendPercentage)
      }
    }
  }, _[data])

  const renderChart =  () => {
    if (chartType === 'line') {
      return (
        <LineChart data={data} margin={{ top:  20, _right:  30, _left:  20, _bottom:  5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="displayDate" 
            tick={{ fontSize, _right:  30, _left:  20, _bottom:  5 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis 
          dataKey="displayDate" 
          tick={{ fontSize, _className)}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-blue-600" />
                売上推移チャート
              </CardTitle>
              <CardDescription>売上データを読み込み中...</CardDescription>
            </div>
          </div>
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
    <Card className={cn("w-full", _className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              売上推移チャート
            </CardTitle>
            <CardDescription>
              期間別売上の詳細分析
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {onRefresh && (
              <Button
                variant="outline"
                size="sm"
                onClick={onRefresh}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                更新
              </Button>
            )}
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
                  variant={chartType === 'line' ? 'default':  'ghost'}
                  size="sm"
                  onClick={() => onChartTypeChange('line')}
                  className="rounded-l-none"
                >
                  <LineChartIcon className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {formatCurrency(summaryStats.totalRevenue)}
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">総売上</div>
          </div>
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(summaryStats.averageDaily)}
            </div>
            <div className="text-sm text-green-700 dark:text-green-300">日平均</div>
          </div>
          <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {summaryStats.totalAppointments}
            </div>
            <div className="text-sm text-purple-700 dark:text-purple-300">総予約数</div>
          </div>
          <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="flex items-center justify-center gap-2">
              <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                {Math.round(summaryStats.trend.percentage)}%
              </div>
              {summaryStats.trend.direction === 'up' ? (
                <TrendingUp className="h-5 w-5 text-green-600" />
              ) : summaryStats.trend.direction === 'down' ? (
                <TrendingDown className="h-5 w-5 text-red-600" />
              ) : null}
            </div>
            <div className="text-sm text-orange-700 dark:text-orange-300">
              {summaryStats.trend.direction === 'up' ? '上昇傾向' : 
               summaryStats.trend.direction === 'down' ? '下降傾向' : '安定'}
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

export default RevenueChart