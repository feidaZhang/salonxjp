/**
 * Inventory Analytics Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive inventory movement tracking
 * - Supplier performance analysis
 * - Cost optimization insights
 * - Stock turnover analytics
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
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area, ComposedChart } from 'recharts'
import { Package, TrendingUp, TrendingDown, AlertTriangle, DollarSign, Truck, BarChart3, Target, Activity, RefreshCw, Download, AlertCircle, Clock, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
interface InventoryAnalyticsData {
  movementAnalysis: {
    categories: Array<{
      category: string
      inbound: number
      outbound: number
      adjustment: number
      damaged: number
      netMovement: number
    }>
    trends: Array<{
      date: string
      inbound: number
      outbound: number
      adjustment: number
      damaged: number
    }>
  }
  supplierAnalysis: Array<{
    supplierId: string
    supplierName: string
    totalOrders: number
    totalValue: number
    averageLeadTime: number
    qualityScore: number
    deliveryReliability: number
    costTrend: number
    topProducts: Array<{
      productName: string
      quantity: number
      value: number
    }>
  }>
  costAnalysis: {
    breakdown: Array<{
      category: string
      cost: number
      profitMargin: number
      turnoverRate: number
      roi: number
    }>
    trends: Array<{
      month: string
      totalCost: number
      revenue: number
      profitMargin: number
      savings: number
    }>
  }
  optimizationInsights: Array<{
    type: 'cost_saving' | 'stock_optimization' | 'supplier_optimization' | 'process_improvement'
    title: string
    description: string
    potentialSaving: number
    effort: 'low' | 'medium' | 'high'
    timeline: string
  }>
  alerts: Array<{
    type: 'low_stock' | 'overstock' | 'quality_issue' | 'supplier_delay'
    productName: string
    severity: 'high' | 'medium' | 'low'
    message: string
    actionRequired: string
  }>
}

const _CHART_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316']
const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

interface TooltipProps {
  active?, _payload, _label }:  TooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark: bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark, _index:  number) => (_<div key={index} className="flex justify-between gap-4 text-sm">
            <span style={{ color:  entry.color }}>{entry.name}, _value, _icon, _color, _trend, _description }) => (_<Card>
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
      <div className="text-2xl font-bold text-slate-900 dark, _setData] =  useState<InventoryAnalyticsData | null>(null)
  const [loading, setLoading] =  useState(true)
  const [error, setError] =  useState<string | null>(null)
  const [timeRange, setTimeRange] =  useState<'last_30_days' | 'last_90_days' | 'last_year'>('last_90_days')
  // Mock data - in production this would come from API
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        await new Promise(resolve = > setTimeout(resolve, _1000))
        
        const mockData:  InventoryAnalyticsData = {
          movementAnalysis, _inbound:  125, _outbound:  89, _adjustment:  -5, _damaged:  3, _netMovement:  28
              }, {
                category:  'スタイリング剤', _inbound:  89, _outbound:  72, _adjustment:  2, _damaged:  1, _netMovement:  18
              }, {
                category:  'カラー剤', _inbound:  156, _outbound:  134, _adjustment:  -8, _damaged:  6, _netMovement:  8
              }, {
                category:  'パーマ剤', _inbound:  67, _outbound:  45, _adjustment:  1, _damaged:  2, _netMovement:  21
              }
            ], _trends:  [
              { date, _inbound:  45, _outbound:  32, _adjustment:  -2, _damaged:  1 }, { date:  '11/8', _inbound:  52, _outbound:  38, _adjustment:  0, _damaged:  2 }, { date:  '11/15', _inbound:  48, _outbound:  41, _adjustment:  -1, _damaged:  0 }, { date:  '11/22', _inbound:  56, _outbound:  47, _adjustment:  1, _damaged:  1 }, { date:  '11/29', _inbound:  61, _outbound:  52, _adjustment:  -3, _damaged:  2 }
            ]
          }, _supplierAnalysis:  [
            {
              supplierId, _supplierName:  '美容用品サプライ株式会社', _totalOrders:  24, _totalValue:  1456000, _averageLeadTime:  5.2, _qualityScore:  94.5, _deliveryReliability:  96.8, _costTrend:  -3.2, _topProducts:  [
                { productName, _quantity:  48, _value:  192000 }, { productName:  'カラートリートメント', _quantity:  36, _value:  144000 }
              ]
            }, {
              supplierId:  '2', _supplierName:  'ヘアケア商事', _totalOrders:  18, _totalValue:  892000, _averageLeadTime:  7.1, _qualityScore:  89.2, _deliveryReliability:  92.3, _costTrend:  1.8, _topProducts:  [
                { productName, _quantity:  72, _value:  216000 }, { productName:  'ヘアスプレー', _quantity:  48, _value:  96000 }
              ]
            }
          ], costAnalysis:  {
            breakdown, _cost:  456000, _profitMargin:  67.8, _turnoverRate:  8.4, _roi:  156.2
              }, {
                category:  'スタイリング剤', _cost:  298000, _profitMargin:  72.1, _turnoverRate:  12.3, _roi:  187.5
              }, {
                category:  'カラー剤', _cost:  578000, _profitMargin:  58.9, _turnoverRate:  6.7, _roi:  134.8
              }
            ], _trends:  [
              { month, _totalCost:  1245000, _revenue:  2156000, _profitMargin:  42.3, _savings:  0 }, { month:  '10月', _totalCost:  1189000, _revenue:  2234000, _profitMargin:  46.8, _savings:  56000 }, { month:  '11月', _totalCost:  1134000, _revenue:  2298000, _profitMargin:  50.6, _savings:  111000 }, { month:  '12月', _totalCost:  1087000, _revenue:  2367000, _profitMargin:  54.1, _savings:  158000 }, { month:  '1月', _totalCost:  1156000, _revenue:  2298000, _profitMargin:  49.7, _savings:  89000 }
            ]
          }, _optimizationInsights:  [
            {
              type, _title:  '仕入先価格交渉による削減機会', _description:  '主要仕入先との価格見直しにより、月間8-12%のコスト削減が可能です。', _potentialSaving:  125000, _effort:  'medium', _timeline:  '2-3ヶ月'
            }, {
              type:  'stock_optimization', _title:  '在庫回転率の改善', _description:  'スタイリング剤の発注サイクルを最適化し、在庫保管コストを削減できます。', _potentialSaving:  45000, _effort:  'low', _timeline:  '1ヶ月'
            }, {
              type:  'supplier_optimization', _title:  'サプライヤー統合による効率化', _description:  '小規模仕入先を統合し、配送コストとリードタイムを改善できます。', _potentialSaving:  78000, _effort:  'high', _timeline:  '4-6ヶ月'
            }
          ], _alerts:  [
            {
              type, _productName:  'プレミアムシャンプー', _severity:  'high', _message:  '在庫が安全在庫を下回りました', _actionRequired:  '緊急発注が必要です'
            }, {
              type:  'supplier_delay', _productName:  'カラートリートメント', _severity:  'medium', _message:  '納期が2日遅延予定です', _actionRequired:  '代替品の検討またはお客様への連絡'
            }, {
              type:  'overstock', _productName:  'ヘアワックス', _severity:  'low', _message:  '在庫過多状態です', _actionRequired:  'プロモーション施策の検討'
            }
          ]
        }
        
        setData(mockData)
      } catch (err) {
        logger.error('Failed to load inventory analytics, _err)
        setError('在庫分析データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, _[timeRange])

  const summaryMetrics =  useMemo(() => {
    if (_!data) return null
    
    const totalMovement =  data.movementAnalysis.categories.reduce((sum, _cat) => sum + Math.abs(cat.netMovement), _0)
    const totalSuppliers =  data.supplierAnalysis.length
    const _averageMargin , _cat) => sum + cat.profitMargin, 0) / data.costAnalysis.breakdown.length
    const highPriorityAlerts = data.alerts.filter(alert => alert.severity === _totalSuppliers, _averageMargin, _highPriorityAlerts
    }
  }, _[data])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark: text-slate-100">
              在庫分析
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
            <Package className="h-8 w-8 text-purple-600" />
            在庫分析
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

      {/* Alerts Section */}
      {data.alerts.length > 0 && (
        <Card className="border-orange-200 dark: border-orange-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700 dark, _index) => (_<div key = {index} className, _alert.severity === 'high' && "border-red-300 bg-red-50 dark: bg-red-900/20", _alert.severity === 'medium' && "border-yellow-300 bg-yellow-50 dark: bg-yellow-900/20", _alert.severity === 'low' && "border-blue-300 bg-blue-50 dark: bg-blue-900/20"
                )}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="font-medium text-slate-900 dark, _direction:  'up' }}
          description="分析期間中の在庫動向"
        />
        <MetricCard
          title="仕入先数"
          value={`${summaryMetrics.totalSuppliers}社`}
          icon={<Truck className="h-6 w-6 text-white" />}
          color="bg-blue-500 text-white"
          description="取引中の仕入先"
        />
        <MetricCard
          title="平均利益率"
          value={`${summaryMetrics.averageMargin.toFixed(1)}%`}
          icon={<DollarSign className="h-6 w-6 text-white" />}
          color="bg-green-500 text-white"
          trend={{ value, _direction:  'up' }}
          description="全カテゴリー平均"
        />
        <MetricCard
          title="要対応アラート"
          value={`${summaryMetrics.highPriorityAlerts}件`}
          icon={<AlertTriangle className="h-6 w-6 text-white" />}
          color="bg-red-500 text-white"
          description="緊急対応が必要な案件"
        />
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="movement" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="movement">在庫動向</TabsTrigger>
          <TabsTrigger value="suppliers">仕入先分析</TabsTrigger>
          <TabsTrigger value="costs">コスト分析</TabsTrigger>
          <TabsTrigger value="optimization">最適化提案</TabsTrigger>
        </TabsList>

        {/* Movement Analysis */}
        <TabsContent value="movement" className="space-y-6">
          <div className="grid grid-cols-1 lg, _right:  30, _left:  20, _bottom:  60 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="category" 
                        tick={{ fontSize, _index) => (_<tr key={index} className="border-b hover: bg-slate-50 dark, _category.netMovement > 0 ? "text-green-600":  
                            category.netMovement < 0 ? "text-red-600" , _index) => (_<div key={supplier.supplierId} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-slate-900 dark: text-slate-100">
                          {supplier.supplierName}
                        </h4>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            品質 {supplier.qualityScore}点
                          </Badge>
                          <Badge variant={supplier.deliveryReliability >= 95 ? 'default' , _supplier.costTrend < 0 ? "text-green-600":  "text-red-600"
                          )}>
                            {supplier.costTrend > 0 ?  , _idx) => (_<div key={idx} className="flex justify-between text-sm">
                              <span className="text-slate-600 dark: text-slate-400">
                                {product.productName}
                              </span>
                              <span className="font-medium">
                                {product.quantity}個 ({formatCurrency(product.value)})
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>仕入先比較チャート</CardTitle>
                <CardDescription>品質スコアと配送信頼性</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.supplierAnalysis}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="supplierName" 
                        tick={{ fontSize) => [formatCurrency(value), '節約額']}
                    />
                    <Area 
                      type = "monotone" 
                      dataKey, _index) => (_<div key={index} className={cn(
                    "border-l-4 pl-6 py-4 bg-slate-50 dark: bg-slate-800/50 rounded-r-lg", _insight.type = , _insight.type = , _insight.type = , _insight.type === 'process_improvement' && "border-orange-500"
                  )}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 dark: text-slate-100 mb-2">
                          {insight.title}
                        </h4>
                        <p className="text-sm text-slate-600 dark, _insight.effort = , _insight.effort = , _insight.effort === 'high' && "text-red-500"
                            )} />
                            <span className="text-slate-600 dark: text-slate-400">
                              {insight.effort === 'low' && '低難易度'}
                              {insight.effort === 'medium' && '中難易度'}
                              {insight.effort === 'high' && '高難易度'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="ml-6 text-right">
                        <div className="text-2xl font-bold text-green-600 dark, _index) => (_<div key={index} className="text-sm py-2 border-b last: border-b-0">
                          <div className="font-medium">{insight.title}</div>
                          <div className="text-green-600 dark, _index) => (_<div key={index} className="text-sm py-2 border-b last: border-b-0">
                          <div className="font-medium">{insight.title}</div>
                          <div className="text-yellow-600 dark, _index) => (
                        <div key={index} className="text-sm py-2 border-b last:border-b-0">
                          <div className="font-medium">{insight.title}</div>
                          <div className="text-red-600 dark:text-red-400">
                            {formatCurrency(insight.potentialSaving)}
                          </div>
                        </div>
                      ))}
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}