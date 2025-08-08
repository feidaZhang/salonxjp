/**
 * Service Analytics Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Service popularity and usage tracking
 * - Revenue contribution analysis
 * - Peak time identification
 * - Seasonal trend analysis
 * - Japanese cultural compliance
 * - Professional business intelligence
 */

'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area } from 'recharts'
import { Scissors, TrendingUp, TrendingDown, Clock, Users, DollarSign, Calendar, Target, Star, Activity, RefreshCw, Download, Filter, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
interface ServiceAnalyticsData {
  popularityTrends: Array<{
    serviceId: string
    serviceName: string
    category: string
    bookingCount: number
    revenueTotal: number
    utilizationRate: number
    growthRate: number
    peakHours: Array<{ hour: number; bookings: number }>
    seasonalTrend: Array<{ month: string; bookings: number; revenue: number }>
    customerSatisfaction: number
  }>
  revenueAnalysis: {
    topPerformers: Array<{
      serviceId: string
      serviceName: string
      revenue: number
      profitMargin: number
      averagePrice: number
      bookingCount: number
    }>
    categoryBreakdown: Array<{
      category: string
      revenue: number
      percentage: number
      serviceCount: number
    }>
  }
  timeAnalysis: {
    peakHours: Array<{ hour: string; bookingCount: number; revenue: number }>
    weeklyPattern: Array<{ day: string; bookings: number; revenue: number }>
    monthlyTrend: Array<{ month: string; bookings: number; revenue: number; growth: number }>
  }
  insights: Array<{
    type: 'opportunity' | 'warning' | 'success'
    title: string
    description: string
    impact: number
  }>
}

const _CHART_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316']
const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

interface ServiceAnalyticsTooltipPayload {
  payload, _unknown>
  value:  number
  name, _payload, _label }:  ServiceAnalyticsTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark: bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark, _index:  number) => (_<div key={index} className="flex justify-between gap-4 text-sm">
            <span style={{ color:  entry.color }}>{entry.dataKey}, _value, _icon, _color, _trend, _description }) => (_<Card>
    <CardContent className = "p-6">
      <div className, _color)}>
          {icon}
        </div>
        {trend && (
          <div className = {cn(
            "flex items-center gap-1 text-sm", _trend.direction = , _trend.direction = , _trend.direction === 'neutral' && "text-slate-600"
          )}>
            {trend.direction === 'up' && <TrendingUp className="h-3 w-3" />}
            {trend.direction === 'down' && <TrendingDown className="h-3 w-3" />}
            {trend.direction !== 'neutral' && `${trend.value >= 0 ? :  ''}${trend.value}%`}
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-slate-900 dark, _setData] =  useState<ServiceAnalyticsData | null>(null)
  const [loading, setLoading] =  useState(true)
  const [error, setError] =  useState<string | null>(null)
  const [timeRange, setTimeRange] =  useState<'last_30_days' | 'last_90_days' | 'last_year'>('last_90_days')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  // Mock data - in production this would come from API
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        await new Promise(resolve = > setTimeout(resolve, _1000))
        
        const mockData:  ServiceAnalyticsData = {
          popularityTrends, _serviceName:  'カット', _category:  'ヘアスタイリング', _bookingCount:  245, _revenueTotal:  1225000, _utilizationRate:  87.3, _growthRate:  12.5, _peakHours:  [
                { hour, _bookings:  15 }, { hour:  14, _bookings:  22 }, { hour:  16, _bookings:  18 }
              ], _seasonalTrend:  [
                { month, _bookings:  78, _revenue:  390000 }, { month:  '2月', _bookings:  82, _revenue:  410000 }, { month:  '3月', _bookings:  85, _revenue:  425000 }
              ], _customerSatisfaction:  94.2
            }, {
              serviceId:  '2', _serviceName:  'カラーリング', _category:  'ヘアカラー', _bookingCount:  156, _revenueTotal:  1404000, _utilizationRate:  76.8, _growthRate:  8.3, _peakHours:  [
                { hour, _bookings:  12 }, { hour:  15, _bookings:  18 }, { hour:  17, _bookings:  14 }
              ], _seasonalTrend:  [
                { month, _bookings:  48, _revenue:  432000 }, { month:  '2月', _bookings:  52, _revenue:  468000 }, { month:  '3月', _bookings:  56, _revenue:  504000 }
              ], _customerSatisfaction:  91.7
            }
          ], revenueAnalysis:  {
            topPerformers, _serviceName:  'カット', _revenue:  1225000, _profitMargin:  78.5, _averagePrice:  5000, _bookingCount:  245
              }, {
                serviceId:  '2', _serviceName:  'カラーリング', _revenue:  1404000, _profitMargin:  65.2, _averagePrice:  9000, _bookingCount:  156
              }
            ], _categoryBreakdown:  [
              { category, _revenue:  1225000, _percentage:  42.1, _serviceCount:  8 }, { category:  'ヘアカラー', _revenue:  1404000, _percentage:  48.3, _serviceCount:  6 }, { category:  'ヘアケア', _revenue:  279000, _percentage:  9.6, _serviceCount:  4 }
            ]
          }, timeAnalysis:  {
            peakHours, _bookingCount:  8, _revenue:  72000 }, { hour:  '10, _bookingCount:  15, _revenue:  135000 }, { hour:  '11, _bookingCount:  22, _revenue:  198000 }, { hour:  '14, _bookingCount:  28, _revenue:  252000 }, { hour:  '15, _bookingCount:  24, _revenue:  216000 }, { hour:  '16, _bookingCount:  20, _revenue:  180000 }, { hour:  '17, _bookingCount:  18, _revenue:  162000 }
            ], _weeklyPattern:  [
              { day, _bookings:  45, _revenue:  405000 }, { day:  '火曜日', _bookings:  52, _revenue:  468000 }, { day:  '水曜日', _bookings:  48, _revenue:  432000 }, { day:  '木曜日', _bookings:  58, _revenue:  522000 }, { day:  '金曜日', _bookings:  65, _revenue:  585000 }, { day:  '土曜日', _bookings:  78, _revenue:  702000 }, { day:  '日曜日', _bookings:  55, _revenue:  495000 }
            ], _monthlyTrend:  [
              { month, _bookings:  298, _revenue:  2682000, _growth:  5.2 }, { month:  '12月', _bookings:  312, _revenue:  2808000, _growth:  4.7 }, { month:  '1月', _bookings:  285, _revenue:  2565000, _growth:  -8.6 }, { month:  '2月', _bookings:  301, _revenue:  2709000, _growth:  5.6 }, { month:  '3月', _bookings:  324, _revenue:  2916000, _growth:  7.6 }
            ]
          }, _insights:  [
            {
              type, _title:  '平日午前の予約枠活用', _description:  '平日10-12時の予約率が65%と改善余地があります。特別料金設定で稼働率向上が期待できます。', _impact:  15.2
            }, {
              type:  'success', _title:  'カラーリングサービス好調', _description:  'カラーリングサービスのお客様満足度が91.7%と高く、リピート率も向上しています。', _impact:  24.7
            }, {
              type:  'warning', _title:  'ヘアケアサービス低調', _description:  'ヘアケアサービスの予約数が前月比12%減少。プロモーション施策が必要です。', _impact:  -8.3
            }
          ]
        }
        
        setData(mockData)
      } catch (err) {
        logger.error('Failed to load service analytics, _err)
        setError('サービス分析データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, _[timeRange, _categoryFilter])

  const summaryMetrics =  useMemo(() => {
    if (_!data) return null
    
    const totalBookings =  data.popularityTrends.reduce((sum, _service) => sum + service.bookingCount, 0)
    const totalRevenue = data.popularityTrends.reduce(_(sum, _service) => sum + service.revenueTotal, 0)
    const averageUtilization = data.popularityTrends.reduce(_(sum, _service) => sum + service.utilizationRate, 0) / data.popularityTrends.length
    const topService = data.popularityTrends.reduce(_(top, _service) => 
      service.revenueTotal > top.revenueTotal ? service : top
    )
    
    return {
      totalBookings,
      totalRevenue,
      averageUtilization,
      topService: topService.serviceName
    }
  }, [data])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark: text-slate-100">
              サービス分析
            </h1>
            <p className="text-slate-600 dark, _i) => (_<Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-slate-200 dark: bg-slate-700 rounded-xl mb-4"></div>
                <div className="w-20 h-8 bg-slate-200 dark) => window.location.reload()} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              再試行
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!data || !summaryMetrics) return null

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark: text-slate-100 flex items-center gap-3">
            <Scissors className="h-8 w-8 text-blue-600" />
            サービス分析
          </h1>
          <p className="text-slate-600 dark) => setTimeRange(value)}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last_30_days">過去30日</SelectItem>
              <SelectItem value="last_90_days">過去90日</SelectItem>
              <SelectItem value="last_year">過去1年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            エクスポート
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            更新
          </Button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 md: grid-cols-4 gap-6">
        <MetricCard
          title="総予約数"
          value={`${summaryMetrics.totalBookings.toLocaleString('ja-JP')}件`}
          icon={<Calendar className="h-6 w-6 text-white" />}
          color="bg-blue-500 text-white"
          trend={{ value, _direction:  'up' }}
          description="分析期間中の全サービス予約"
        />
        <MetricCard
          title="総売上"
          value={formatCurrency(summaryMetrics.totalRevenue)}
          icon={<DollarSign className="h-6 w-6 text-white" />}
          color="bg-green-500 text-white"
          trend={{ value, _direction:  'up' }}
          description="サービス売上合計"
        />
        <MetricCard
          title="平均稼働率"
          value={`${summaryMetrics.averageUtilization.toFixed(1)}%`}
          icon={<Activity className="h-6 w-6 text-white" />}
          color="bg-purple-500 text-white"
          trend={{ value, _direction:  'up' }}
          description="全サービスの平均稼働率"
        />
        <MetricCard
          title="トップサービス"
          value={summaryMetrics.topService}
          icon={<Star className="h-6 w-6 text-white" />}
          color="bg-orange-500 text-white"
          description="最高売上のサービス"
        />
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="popularity" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="popularity">人気度分析</TabsTrigger>
          <TabsTrigger value="revenue">収益分析</TabsTrigger>
          <TabsTrigger value="timing">時間帯分析</TabsTrigger>
          <TabsTrigger value="insights">改善提案</TabsTrigger>
        </TabsList>

        {/* Popularity Analysis */}
        <TabsContent value="popularity" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                サービス人気度ランキング
              </CardTitle>
              <CardDescription>
                予約数と稼働率による人気度分析
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.popularityTrends} margin={{ top, _right:  30, _left:  20, _bottom:  60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="serviceName" 
                      tick={{ fontSize, _index) => (_<div key={service.serviceId} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor:  CHART_COLORS[index] }}></div>
                        <span className="font-medium">{service.serviceName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-slate-200 dark, _percentage }) => `${category} (_${percentage}%)`}
                      >
                        {data.revenueAnalysis.categoryBreakdown.map((entry, _index) => (_<Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value:  number) => [formatCurrency(value), '売上']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>トップパフォーマー</CardTitle>
                <CardDescription>売上上位サービス</CardDescription>
              </CardHeader>
              <CardContent>
                <div className = "space-y-4">
                  {data.revenueAnalysis.topPerformers.map((service, _index) => (_<div key={service.serviceId} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-slate-900 dark: text-slate-100">
                          {service.serviceName}
                        </h4>
                        <Badge variant="secondary">#{index + 1}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-600 dark, _index) => (
                  <div key={index} className={cn(
                    "border-l-4 pl-4 py-3",
                    insight.type === 'opportunity' && "border-blue-500 bg-blue-50 dark:bg-blue-900/20",
                    insight.type === 'success' && "border-green-500 bg-green-50 dark:bg-green-900/20",
                    insight.type === 'warning' && "border-red-500 bg-red-50 dark:bg-red-900/20"
                  )}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 dark:text-slate-100 mb-2">
                          {insight.title}
                        </h4>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                          {insight.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={insight.type === 'opportunity' ? 'default' : 
                                   insight.type === 'success' ? 'secondary' : 'destructive'}
                          >
                            {insight.type === 'opportunity' && '機会'}
                            {insight.type === 'success' && '成功'}
                            {insight.type === 'warning' && '注意'}
                          </Badge>
                          <span className="text-sm text-slate-600 dark:text-slate-400">
                            予想効果: {insight.impact >= 0 ?  : ''}{insight.impact}%
                          </span>
                        </div>
                      </div>
                      <div className={cn(
                        "p-2 rounded-lg",
                        insight.type === 'opportunity' && "bg-blue-100 dark:bg-blue-900/30 text-blue-600",
                        insight.type === 'success' && "bg-green-100 dark:bg-green-900/30 text-green-600",
                        insight.type === 'warning' && "bg-red-100 dark:bg-red-900/30 text-red-600"
                      )}>
                        {insight.type === 'opportunity' && <Target className="h-5 w-5" />}
                        {insight.type === 'success' && <TrendingUp className="h-5 w-5" />}
                        {insight.type === 'warning' && <AlertCircle className="h-5 w-5" />}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}