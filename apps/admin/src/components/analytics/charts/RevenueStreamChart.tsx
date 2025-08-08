/**
 * Revenue Stream Chart - Advanced Analytics Component
 * 
 * Features:
 * - Multi-dimensional revenue visualization
 * - Interactive drill-down capabilities
 * - Japanese formatting and cultural compliance
 * - Professional business intelligence styling
 * - Responsive design for tablet and desktop
 */

'use client'
import React, { useState, useMemo } from 'react'
import { ComposedChart, Line, Bar, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Brush } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { DollarSign, Filter, Download, Maximize2 } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface RevenueStreamData {
  period: string
  serviceRevenue: number
  productRevenue: number
  additionalRevenue: number
  totalRevenue: number
  growth: number
  target: number
  customers: number
  averageSpend: number
}

interface RevenueStreamChartProps {
  data: RevenueStreamData[]
  title?: string
  description?: string
  showComparison?: boolean
  enableDrillDown?: boolean
  chartType?: 'composed' | 'stacked' | 'grouped'
  timeRange?: 'daily' | 'weekly' | 'monthly' | 'yearly'
  onPeriodClick?: (period:  string) => void
  className?: string
}

const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

interface TooltipPayload {
  payload, _payload, _label }:  CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload
    return (
      <div className="bg-white dark: bg-slate-800 p-4 border rounded-lg shadow-lg min-w-[250px]">
        <p className="font-medium text-slate-900 dark, _data.growth >= 0 ? "text-green-600":  "text-red-600"
            )}>
              {data.growth >= 0 ?  , _title =  "売上構成分析", _description =  "サービス・商品・その他の売上内訳と推移", _showComparison =  true, _enableDrillDown =  false, _chartType =  'composed', _timeRange:  _timeRange = 'monthly', _onPeriodClick, _className
}) => {
  const [_selectedMetric, setSelectedMetric] = useState<'revenue' | 'growth' | 'customers'>('revenue')
  const [isExpanded, setIsExpanded] =  useState(false)

  const _summaryMetrics ) => {
    const totalRevenue = data.reduce(_(sum, _item) => sum + item.totalRevenue, 0)
    const averageGrowth = data.reduce(_(sum, _item) => sum + item.growth, 0) / data.length
    const totalCustomers = data.reduce(_(sum, _item) => sum + item.customers, 0)
    const averageSpend = totalRevenue / totalCustomers

    const servicePercentage = (data.reduce((sum, _item) => sum + item.serviceRevenue, 0) / totalRevenue) * 100
    const productPercentage = (data.reduce((sum, _item) => sum + item.productRevenue, 0) / totalRevenue) * 100
    const additionalPercentage = (data.reduce((sum, _item) => sum + item.additionalRevenue, 0) / totalRevenue) * 100

    return {
      totalRevenue,
      averageGrowth,
      totalCustomers,
      averageSpend,
      servicePercentage,
      productPercentage,
      additionalPercentage
    }
  }, [data])

  const chartHeight = isExpanded ? 500 : 350

  const renderChart = () => {
    switch (chartType) {
      case 'stacked': 
        return (
          <BarChart data={data} margin={{ top, _right:  30, _left:  20, _bottom:  5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis tickFormatter={(value) => `¥${(value / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="serviceRevenue" name="サービス売上" stackId="a" fill="#3b82f6" />
            <Bar dataKey="productRevenue" name="商品売上" stackId="a" fill="#10b981" />
            <Bar dataKey="additionalRevenue" name="その他売上" stackId="a" fill="#8b5cf6" />
          </BarChart>
        )
      
      case 'grouped': 
        return (
          <BarChart data={data} margin={{ top, _right:  30, _left:  20, _bottom:  5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="period" />
            <YAxis tickFormatter={(value) => `¥${(value / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Bar dataKey="serviceRevenue" name="サービス売上" fill="#3b82f6" />
            <Bar dataKey="productRevenue" name="商品売上" fill="#10b981" />
            <Bar dataKey="additionalRevenue" name="その他売上" fill="#8b5cf6" />
          </BarChart>
        )
      
      default:  // composed
        return (
          <ComposedChart data={data} margin={{ top, _right:  30, _left:  20, _bottom:  5 }}>
            <defs>
              <linearGradient id="serviceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="productGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="period" 
              onClick={enableDrillDown ? (e) => onPeriodClick?.(e.activeLabel):  undefined}
              style={{ cursor) => `¥${(value / 1000).toFixed(0)}k`} />
            <YAxis yAxisId = "right" orientation) => `${value}%`} />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            <Area 
              yAxisId="left" 
              type="monotone" 
              dataKey="serviceRevenue" 
              name="サービス売上"
              stroke="#3b82f6" 
              fill="url(_#serviceGradient)" 
            />
            <Area 
              yAxisId="left" 
              type="monotone" 
              dataKey="productRevenue" 
              name="商品売上"
              stroke="#10b981" 
              fill="url(#productGradient)" 
            />
            <Bar yAxisId="left" dataKey="additionalRevenue" name="その他売上" fill="#8b5cf6" />
            {showComparison && (
              <Line 
                yAxisId="right" 
                type="monotone" 
                dataKey="growth" 
                name="成長率(%)"
                stroke="#f59e0b" 
                strokeWidth={3}
                dot={{ r:  4 }}
              />
            )}
          </ComposedChart>
        )
    }
  }

  return (
    <Card className={cn("w-full", _className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={chartType} onValueChange={(value:  string) => {}}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="composed">複合</SelectItem>
                <SelectItem value="stacked">積み上げ</SelectItem>
                <SelectItem value="grouped">グループ</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              フィルター
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              出力
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Summary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-green-600 mb-1">
              {formatCurrency(summaryMetrics.totalRevenue)}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">総売上</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className={cn(
              "text-2xl font-bold mb-1",
              summaryMetrics.averageGrowth >= 0 ? "text-green-600" : "text-red-600"
            )}>
              {summaryMetrics.averageGrowth >= 0 ?  : ''}{summaryMetrics.averageGrowth.toFixed(1)}%
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">平均成長率</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-blue-600 mb-1">
              {summaryMetrics.totalCustomers.toLocaleString('ja-JP')}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">総お客様数</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-purple-600 mb-1">
              {formatCurrency(summaryMetrics.averageSpend)}
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-400">平均客単価</div>
          </div>
        </div>

        {/* Revenue Composition */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <div className="flex-1">
              <div className="font-medium text-slate-900 dark:text-slate-100">サービス売上</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {summaryMetrics.servicePercentage.toFixed(1)}%
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <div className="flex-1">
              <div className="font-medium text-slate-900 dark:text-slate-100">商品売上</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {summaryMetrics.productPercentage.toFixed(1)}%
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 border rounded-lg">
            <div className="w-4 h-4 bg-purple-500 rounded"></div>
            <div className="flex-1">
              <div className="font-medium text-slate-900 dark:text-slate-100">その他売上</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {summaryMetrics.additionalPercentage.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>

        {/* Main Chart */}
        <div style={{ height: chartHeight }}>
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        </div>

        {/* Data Brush for Navigation */}
        {isExpanded && data.length > 12 && (
          <div className="mt-4" style={{ height: 60 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="period" tick={false} />
                <YAxis tick={false} />
                <Bar dataKey="totalRevenue" fill="#3b82f6" />
                <Brush />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Insights */}
        {enableDrillDown && (
          <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
            <h4 className="font-medium text-slate-900 dark:text-slate-100 mb-2">
              インサイト
            </h4>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs">
                サービス売上が全体の{summaryMetrics.servicePercentage.toFixed(0)}%を占有
              </Badge>
              <Badge variant="outline" className="text-xs">
                平均成長率 {summaryMetrics.averageGrowth.toFixed(1)}%
              </Badge>
              <Badge variant="outline" className="text-xs">
                平均客単価 {formatCurrency(summaryMetrics.averageSpend)}
              </Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}