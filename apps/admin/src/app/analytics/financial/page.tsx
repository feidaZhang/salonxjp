/**
 * Financial Analytics Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Cost tracking and profit margin analysis
 * - ROI calculation and financial performance metrics
 * - Japanese financial terminology compliance
 * - Professional business intelligence with actionable insights
 * - Responsive design for tablet and desktop
 */

'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent , CardDescription , CardHeader , CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent , TabsList , TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent , SelectItem , SelectTrigger , SelectValue } from '@/components/ui/select'
import { BarChart, Bar , LineChart , Line , PieChart , Pie , Cell , XAxis , YAxis , CartesianGrid , Tooltip , ResponsiveContainer , Legend , AreaChart , Area , ComposedChart , RadialBarChart , RadialBar } from 'recharts'
import { DollarSign, TrendingUp , TrendingDown , Target , Calculator , PieChart , BarChart3, Activity , RefreshCw , Download , AlertCircle , CheckCircle , Award , ArrowUpRight , ArrowDownRight } from 'lucide-react'
import { cn } from '@/lib/utils'
interface FinancialAnalyticsData {
  profitMarginAnalysis: {
    overview: {
      totalRevenue: number
      totalCost: number
      grossProfit: number
      grossProfitMargin: number
      netProfit: number
      netProfitMargin: number
    }
    byCategory: Array<{
      category: string
      revenue: number
      cost: number
      profit: number
      margin: number
      trend: number
    }>
    trends: Array<{
      month: string
      revenue: number
      cost: number
      grossMargin: number
      netMargin: number
    }>
  }
  costBreakdown: {
    fixedCosts: Array<{
      category: string
      amount: number
      percentage: number
    }>
    variableCosts: Array<{
      category: string
      amount: number
      percentage: number
      unitCost: number
    }>
    totalFixed: number
    totalVariable: number
  }
  roiAnalysis: Array<{
    investmentCategory: string
    initialInvestment: number
    monthlyReturn: number
    totalReturn: number
    roi: number
    paybackPeriod: number
    status: 'excellent' | 'good' | 'average' | 'poor'
  }>
  financialHealth: {
    cashFlow: Array<{
      month: string
      inflow: number
      outflow: number
      netFlow: number
      cumulative: number
    }>
    ratios: {
      currentRatio: number
      quickRatio: number
      debtToEquity: number
      returnOnAssets: number
      operatingMargin: number
    }
    healthScore: number
    alerts: Array<{
      type: 'positive' | 'warning' | 'critical'
      metric: string
      message: string
      impact: string
    }>
  }
}

const CHART_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316']
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0
  }).format(value)
}

const formatPercentage = (value: number) => {
  return `${value.toFixed(1)}%`
}

interface CustomTooltipProps {
  active?: boolean
  payload?: any[]
  label?: string
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark:text-slate-100">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex justify-between gap-4 text-sm">
            <span style={{ color: entry.color }}>{entry.name}:</span>
            <span className="font-medium">{entry.value}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

interface MetricCardProps {
  title: string
  value: string
  icon: React.ReactNode
  color: string
  trend?: { value: number; direction: 'up' | 'down' | 'neutral' }
  description?: string
  status?: 'excellent' | 'good' | 'average' | 'poor'
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, color, trend, description, status }) => (
  <Card className={cn(
    status === 'excellent' && "border-green-200 dark:border-green-800",
    status === 'good' && "border-blue-200 dark:border-blue-800",
    status === 'average' && "border-yellow-200 dark:border-yellow-800",
    status === 'poor' && "border-red-200 dark:border-red-800"
  )}>
    <CardContent className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-3 rounded-xl", color)}>
          {icon}
        </div>
        <div className="flex items-center gap-2">
          {status && (
            <Badge 
              variant={status === 'excellent' ? 'default' : 
                     status === 'good' ? 'secondary' : 
                     status === 'average' ? 'outline' : 'destructive'}
            >
              {status === 'excellent' && '優秀'}
              {status === 'good' && '良好'}
              {status === 'average' && '普通'}
              {status === 'poor' && '要改善'}
            </Badge>
          )}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 text-sm font-medium",
              trend.direction === 'up' && "text-green-600",
              trend.direction === 'down' && "text-red-600",
              trend.direction === 'neutral' && "text-slate-600"
            )}>
              {trend.direction === 'up' && <TrendingUp className="h-3 w-3" />}
              {trend.direction === 'down' && <TrendingDown className="h-3 w-3" />}
              {trend.direction !== 'neutral' && `${trend.value >= 0 ? '+' : ''}${trend.value}%`}
            </div>
          )}
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{value}</div>
      <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mt-1">{title}</div>
      {description && (
        <div className="text-xs text-slate-600 dark:text-slate-400 mt-2">{description}</div>
      )}
    </CardContent>
  </Card>
)

/**
 * Financial Analytics Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Cost tracking and profit margin analysis
 * - ROI calculation and financial performance metrics
 * - Japanese financial terminology compliance
 * - Professional business intelligence with actionable insights
 * - Responsive design for tablet and desktop
 */

'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent , CardDescription , CardHeader , CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent , TabsList , TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent , SelectItem , SelectTrigger , SelectValue } from '@/components/ui/select'
import { BarChart, Bar , LineChart , Line , PieChart , Pie , Cell , XAxis , YAxis , CartesianGrid , Tooltip , ResponsiveContainer , Legend , AreaChart , Area , ComposedChart , RadialBarChart , RadialBar } from 'recharts'
import { DollarSign, TrendingUp , TrendingDown , Target , Calculator , PieChart , BarChart3, Activity , RefreshCw , Download , AlertCircle , CheckCircle , Award , ArrowUpRight , ArrowDownRight } from 'lucide-react'
import { cn } from '@/lib/utils'
interface FinancialAnalyticsData {
  profitMarginAnalysis: {
    overview: {
      totalRevenue: number
      totalCost: number
      grossProfit: number
      grossProfitMargin: number
      netProfit: number
      netProfitMargin: number
    }
    byCategory: Array<{
      category: string
      revenue: number
      cost: number
      profit: number
      margin: number
      trend: number
    }>
    trends: Array<{
      month: string
      revenue: number
      cost: number
      grossMargin: number
      netMargin: number
    }>
  }
  costBreakdown: {
    fixedCosts: Array<{
      category: string
      amount: number
      percentage: number
    }>
    variableCosts: Array<{
      category: string
      amount: number
      percentage: number
      unitCost: number
    }>
    totalFixed: number
    totalVariable: number
  }
  roiAnalysis: Array<{
    investmentCategory: string
    initialInvestment: number
    monthlyReturn: number
    totalReturn: number
    roi: number
    paybackPeriod: number
    status: 'excellent' | 'good' | 'average' | 'poor'
  }>
  financialHealth: {
    cashFlow: Array<{
      month: string
      inflow: number
      outflow: number
      netFlow: number
      cumulative: number
    }>
    ratios: {
      currentRatio: number
      quickRatio: number
      debtToEquity: number
      returnOnAssets: number
      operatingMargin: number
    }
    healthScore: number
    alerts: Array<{
      type: 'positive' | 'warning' | 'critical'
      metric: string
      message: string
      impact: string
    }>
  }
}

const CHART_COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4', '#84cc16', '#f97316']
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0
  }).format(value)
}

const formatPercentage = (value: number) => {
  return `${(value * 100).toFixed(1)}%`
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 p-4 border rounded-lg shadow-lg">
        <p className="font-medium text-slate-900 dark:text-slate-100">
          {payload[0].payload.name}
        </p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex justify-between gap-4 text-sm">
            <span style={{ color: entry.color }}>{entry.name}:</span>
            <span className="font-medium">{formatCurrency(entry.value)}</span>
          </div>
        ))}
      </div>
    )
  }
  return null
}

const FinancialMetricCard = ({ value, icon, color, trend, description, status }: any) => (
  <Card className={cn(
    status === 'excellent' && "border-green-200 dark:border-green-800",
    status === 'good' && "border-blue-200 dark:border-blue-800",
    status === 'average' && "border-yellow-200 dark:border-yellow-800",
    status === 'poor' && "border-red-200 dark:border-red-800"
  )}>
    <CardContent className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-3 rounded-xl", color)}>
          {icon}
        </div>
        <div className="flex items-center gap-2">
          {status && (
            <Badge 
              variant={status === 'excellent' ? 'default' :  
                     status === 'good' ? 'secondary' :
                     status === 'average' ? 'outline' : 'destructive'}
            >
              {status}
            </Badge>
          )}
          {trend && (
            <div className={cn(
              "flex items-center gap-1 text-sm font-medium",
              trend.direction === 'up' && "text-green-600",
              trend.direction === 'down' && "text-red-600",
              trend.direction === 'neutral' && "text-slate-600"
            )}>
              {trend.direction === 'up' && <TrendingUp className="h-3 w-3" />}
              {trend.direction === 'down' && <TrendingDown className="h-3 w-3" />}
              {trend.direction !== 'neutral' && `${trend.value >= 0 ? '+' : ''}${trend.value}%`}
            </div>
          )}
        </div>
      </div>
      <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
        {formatCurrency(value)}
      </div>
      {description && (
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {description}
        </p>
      )}
    </CardContent>
  </Card>
)

export default function FinancialAnalytics() {
  const [data, setData] = useState<FinancialAnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState<'last_30_days' | 'last_90_days' | 'last_year'>('last_90_days')
  // Mock data - in production this would come from API
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockData: FinancialAnalyticsData = {
          profitMarginAnalysis: {
            current: {
              revenue: 4567000,
              totalCost: 2845000,
              grossProfit: 1722000,
              grossProfitMargin: 37.7,
              netProfit: 1234000,
              netProfitMargin: 27.0
            },
            byCategory: [
              {
                category: 'カット',
                revenue: 1825000,
                cost: 912500,
                profit: 912500,
                margin: 50.0,
                trend: 5.2
              }, {
                category:  'カラーリング', revenue:  1456000, cost:  874000, profit:  582000, margin:  40.0, trend:  -2.1
              }, {
                category:  'パーマ', revenue:  892000, cost:  623000, profit:  269000, margin:  30.2, trend:  8.7
              }, {
                category:  '商品販売', revenue:  394000, cost:  236400, profit:  157600, margin:  40.0, trend:  12.3
              }
            ], trends:  [
              { month, revenue:  4123000, cost:  2680000, grossMargin:  35.0, netMargin:  24.8 }, { month:  '10月', revenue:  4289000, cost:  2732000, grossMargin:  36.3, netMargin:  25.9 }, { month:  '11月', revenue:  4456000, cost:  2789000, grossMargin:  37.4, netMargin:  26.7 }, { month:  '12月', revenue:  4623000, cost:  2834000, grossMargin:  38.7, netMargin:  27.8 }, { month:  '1月', revenue:  4567000, cost:  2845000, grossMargin:  37.7, netMargin:  27.0 }
            ]
          },
          costBreakdown: {
            fixedCosts: [
              { category: '家賃', amount: 450000, percentage: 28.5 },
              { category: '人件費', amount: 650000, percentage: 41.2 },
              { category: '光熱費', amount: 85000, percentage: 5.4 },
              { category: '保険料', amount: 95000, percentage: 6.0 },
              { category: 'その他固定費', amount: 298000, percentage: 18.9 }
            ],
            variableCosts: [
              { category: '仕入れ', amount: 340000, percentage: 42.3, unitCost: 28.5 },
              { category: '材料費', amount: 185000, percentage: 23.0, unitCost: 15.5 },
              { category: '委託費', amount: 125000, percentage: 15.5, unitCost: 10.5 },
              { category: '広告宣伝費', amount: 95000, percentage: 11.8, unitCost: 8.0 },
              { category: 'その他変動費', amount: 59000, percentage: 7.4, unitCost: 4.9 }
            ],
            totalFixed: 1578000,
            totalVariable: 804000
          }, roiAnalysis:  [
            {
              investmentCategory: 'マーケティング',
              initialInvestment: 850000,
              monthlyReturn: 125000,
              totalReturn: 375000,
              roi: 44.1,
              paybackPeriod: 6.8,
              status: 'good'
            }, {
              investmentCategory: 'スタッフ教育',
              initialInvestment: 280000,
              monthlyReturn: 65000,
              totalReturn: 195000,
              roi: 69.6,
              paybackPeriod: 4.3,
              status: 'excellent'
            }, {
              investmentCategory:  'マーケティング施策', initialInvestment:  420000, monthlyReturn:  78000, totalReturn:  234000, roi:  55.7, paybackPeriod:  5.4, status:  'good
            }, {
              investmentCategory:  '店舗改装', initialInvestment:  1200000, monthlyReturn:  95000, totalReturn:  285000, roi:  23.8, paybackPeriod:  12.6, status:  'average
            }
          ], financialHealth:  {
            cashFlow, inflow:  4123000, outflow:  3800000, netFlow:  323000, cumulative:  323000 }, { month:  '10月', inflow:  4289000, outflow:  3945000, netFlow:  344000, cumulative:  667000 }, { month:  '11月', inflow:  4456000, outflow:  4089000, netFlow:  367000, cumulative:  1034000 }, { month:  '12月', inflow:  4623000, outflow:  4123000, netFlow:  500000, cumulative:  1534000 }, { month:  '1月', inflow:  4567000, outflow:  4234000, netFlow:  333000, cumulative:  1867000 }
            ], ratios:  {
              currentRatio, quickRatio:  1.8, debtToEquity:  0.35, returnOnAssets:  18.7, operatingMargin:  27.0
            }, healthScore:  87, alerts:  [
              {
                type: '金曜午後の予約数',
                metric:  '営業利益率', message:  '営業利益率が27%と業界平均を上回っています', impact:  '優秀な収益性を維持
              }, {
                type:  'positive': '金曜午後の予約数',
                metric:  'キャッシュフロー', message:  '安定したプラスキャッシュフローを維持', impact:  '健全な財務状態
              }, {
                type:  'warning': '金曜午後の予約数',
                metric:  '変動費率', message:  '変動費率がやや高めです', impact:  '原価管理の見直しが必要
              }
            ]
          }
        }
        
        setData(mockData)
      } catch (err) {
        logger.error('Failed to load financial analytics, err)
        setError('財務分析データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [timeRange])

  const summaryMetrics =  useMemo(() => {
    if (!data) return null
    
    const { overview: overview} = data.profitMarginAnalysis
    const healthStatus = data.financialHealth.healthScore >= 80 ? 'excellent' , netProfitMargin:  overview.netProfitMargin, averageROI:  data.roiAnalysis.reduce((sum, item) => sum + item.roi, 0) / data.roiAnalysis.length,
      healthScore: data.financialHealth.healthScore,
      healthStatus
    }
  }, [data])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark: text-slate-100">
              財務分析
            </h1>
            <p className="text-slate-600 dark, i) => (<Card key={i} className="animate-pulse">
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
            <DollarSign className="h-8 w-8 text-green-600" />
            財務分析
          </h1>
          <p className="text-slate-600 dark) => setTimeRange(value as unknown)}>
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

      {/* Financial Health Alerts */}
      {data.financialHealth.alerts.length > 0 && (
        <div className="grid grid-cols-1 lg: grid-cols-3 gap-4">
          {data.financialHealth.alerts.map((alert, index) => (<Card key={index} className={cn(
              alert.type === 'positive' && "border-green-200 dark: border-green-800 bg-green-50 dark, alert.type === 'warning' && "border-yellow-200 dark: border-yellow-800 bg-yellow-50 dark, alert.type === 'critical' && "border-red-200 dark: border-red-800 bg-red-50 dark, alert.type === 'positive' && "bg-green-100 dark: bg-green-900/30 text-green-600", alert.type === 'warning' && "bg-yellow-100 dark: bg-yellow-900/30 text-yellow-600", alert.type === 'critical' && "bg-red-100 dark: bg-red-900/30 text-red-600"
                  )}>
                    {alert.type === 'positive' && <CheckCircle className="h-4 w-4" />}
                    {alert.type === 'warning' && <AlertCircle className="h-4 w-4" />}
                    {alert.type === 'critical' && <AlertCircle className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 dark, direction:  'up' }}
          description="分析期間中の総売上高"
        />
        <MetricCard
          title="純利益率"
          value={formatPercentage(summaryMetrics.netProfitMargin)}
          icon={<Target className="h-6 w-6 text-white" />}
          color="bg-blue-500 text-white"
          trend={{ value, direction:  'up' }}
          description="税引後純利益率"
          status="good"
        />
        <MetricCard
          title="平均ROI"
          value={formatPercentage(summaryMetrics.averageROI)}
          icon={<TrendingUp className="h-6 w-6 text-white" />}
          color="bg-purple-500 text-white"
          description="投資収益率平均"
          status="good"
        />
        <MetricCard
          title="財務健全性"
          value={`${summaryMetrics.healthScore}点`}
          icon={<Activity className="h-6 w-6 text-white" />}
          color="bg-orange-500 text-white"
          trend={{ value, direction:  'up' }}
          description="総合財務スコア"
          status={summaryMetrics.healthStatus as unknown}
        />
      </div>

      {/* Analytics Tabs */}
      <Tabs defaultValue="profit" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="profit">利益分析</TabsTrigger>
          <TabsTrigger value="costs">コスト分析</TabsTrigger>
          <TabsTrigger value="roi">ROI分析</TabsTrigger>
          <TabsTrigger value="health">財務健全性</TabsTrigger>
        </TabsList>

        {/* Profit Analysis */}
        <TabsContent value="profit" className="space-y-6">
          <div className="grid grid-cols-1 lg, right:  30, left:  20, bottom:  60 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" 
                        tick={{ fontSize, index_<tr key={index} className="border-b hover: bg-slate-50 dark, category.trend >= 0 ? "text-green-600":  "text-red-600"
                          )}>
                            {category.trend >= 0 ? <ArrowUpRight className="h-3 w-3" /> , percentage }) => `${category} (${percentage}%)`}
                      >
                        {data.costBreakdown.fixedCosts.map((entry, index) => (<Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value:  number) => [formatCurrency(value), '金額']} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>変動費構成</CardTitle>
                <CardDescription>売上連動型コストの分析</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.costBreakdown.variableCosts} margin={{ top:  20, right:  30, left:  20, bottom:  60 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="category" 
                        tick={{ fontSize, right:  30, left:  20, bottom:  60 }}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="investmentCategory" 
                        tick={{ fontSize) => [`${value}%`, 'ROI']} />
                    </RadialBarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-medium">投資カテゴリー</th>
                      <th className="text-right p-3 font-medium">初期投資</th>
                      <th className="text-right p-3 font-medium">月間リターン</th>
                      <th className="text-right p-3 font-medium">累計リターン</th>
                      <th className="text-right p-3 font-medium">ROI</th>
                      <th className="text-right p-3 font-medium">回収期間</th>
                      <th className="text-center p-3 font-medium">評価</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.roiAnalysis.map((investment, index) => (
                      <tr key={index} className="border-b hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="p-3 font-medium text-slate-900 dark:text-slate-100">
                          {investment.investmentCategory}
                        </td>
                        <td className="p-3 text-right">{formatCurrency(investment.initialInvestment)}</td>
                        <td className="p-3 text-right">{formatCurrency(investment.monthlyReturn)}</td>
                        <td className="p-3 text-right font-medium text-blue-600">
                          {formatCurrency(investment.totalReturn)}
                        </td>
                        <td className="p-3 text-right">
                          <Badge variant={investment.roi >= 50 ? 'default' : investment.roi >= 30 ? 'secondary' : 'outline'}>
                            {formatPercentage(investment.roi)}
                          </Badge>
                        </td>
                        <td className="p-3 text-right">{investment.paybackPeriod.toFixed(1)}ヶ月</td>
                        <td className="p-3 text-center">
                          <Badge 
                            variant={investment.status === 'excellent' ? 'default' : 
                                   investment.status === 'good' ? 'secondary' : 
                                   investment.status === 'average' ? 'outline' : 'destructive'}
                          >
                            {investment.status === 'excellent' && '優秀'}
                            {investment.status === 'good' && '良好'}
                            {investment.status === 'average' && '普通'}
                            {investment.status === 'poor' && '要改善'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Financial Health */}
        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5 text-green-600" />
                  キャッシュフロー分析
                </CardTitle>
                <CardDescription>月別キャッシュフローの推移</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data.financialHealth.cashFlow}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar yAxisId="left" dataKey="inflow" name="収入" fill="#10b981" />
                      <Bar yAxisId="left" dataKey="outflow" name="支出" fill="#ef4444" />
                      <Line yAxisId="right" type="monotone" dataKey="cumulative" name="累計キャッシュ" stroke="#3b82f6" strokeWidth={3} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>財務比率</CardTitle>
                <CardDescription>主要財務指標の健全性評価</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">流動比率</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">短期支払能力</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        {data.financialHealth.ratios.currentRatio.toFixed(1)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">理想値: 2.0以上</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">当座比率</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">即座支払能力</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {data.financialHealth.ratios.quickRatio.toFixed(1)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">理想値: 1.0以上</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">負債比率</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">財務安全性</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">
                        {data.financialHealth.ratios.debtToEquity.toFixed(2)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">理想値: 0.5以下</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium text-slate-900 dark:text-slate-100">総資産利益率</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400">資産効率性</div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-orange-600">
                        {formatPercentage(data.financialHealth.ratios.returnOnAssets)}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">理想値: 15%以上</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-yellow-600" />
                総合財務健全性スコア
              </CardTitle>
              <CardDescription>
                各種財務指標を総合した健全性評価 (100点満点)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-6">
                <div className={cn(
                  "text-6xl font-bold mb-4",
                  data.financialHealth.healthScore >= 80 && "text-green-600",
                  data.financialHealth.healthScore >= 60 && data.financialHealth.healthScore < 80 && "text-blue-600",
                  data.financialHealth.healthScore >= 40 && data.financialHealth.healthScore < 60 && "text-yellow-600",
                  data.financialHealth.healthScore < 40 && "text-red-600"
                )}>
                  {data.financialHealth.healthScore}
                </div>
                <div className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-2">
                  財務健全性スコア
                </div>
                <Badge 
                  variant={data.financialHealth.healthScore >= 80 ? 'default' : 
                          data.financialHealth.healthScore >= 60 ? 'secondary' : 
                          data.financialHealth.healthScore >= 40 ? 'outline' : 'destructive'}
                  className="text-sm"
                >
                  {data.financialHealth.healthScore >= 80 && '優秀な財務状態'}
                  {data.financialHealth.healthScore >= 60 && data.financialHealth.healthScore < 80 && '良好な財務状態'}
                  {data.financialHealth.healthScore >= 40 && data.financialHealth.healthScore < 60 && '改善の余地あり'}
                  {data.financialHealth.healthScore < 40 && '要注意・改善必要'}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600 mb-2">85+</div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-300">優秀</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">業界トップクラス</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600 mb-2">70-84</div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-300">良好</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">平均以上</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600 mb-2">50-69</div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-300">普通</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">改善推奨</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-600 mb-2">49以下</div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-300">要改善</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400">緊急対策必要</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}