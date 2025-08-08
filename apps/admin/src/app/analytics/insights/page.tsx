/**
 * Business Intelligence Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Advanced pattern recognition and business insights
 * - Predictive analytics and forecasting
 * - Optimization recommendations with AI-driven suggestions
 * - Customer behavior analysis and segmentation
 * - Japanese cultural compliance with professional terminology
 * - Cross-system data correlation and trend analysis
 */

'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { Card, CardContent , CardDescription , CardHeader , CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent , TabsList , TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent , SelectItem , SelectTrigger , SelectValue } from '@/components/ui/select'
import { Bar, Line , Scatter , XAxis , YAxis , CartesianGrid , Tooltip , ResponsiveContainer , Legend , AreaChart , Area , ComposedChart , FunnelChart , Funnel , Cell } from 'recharts'
import { Activity, Brain , TrendingUp , TrendingDown , Target , Lightbulb , Users , Calendar , Clock , Zap , Eye , Star , AlertTriangle , CheckCircle , RefreshCw , Download , AlertCircle , BarChart3, PieChart , LineChart , ArrowRight , Award , Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'
interface BusinessIntelligenceData {
  patternRecognition: {
    customerBehavior: Array<{
      pattern: string
      frequency: number
      impact: number
      trend: 'increasing' | 'decreasing' | 'stable
      description: string
      recommendedAction: string
    }>
    operationalPatterns: Array<{
      pattern: string
      category: 'scheduling' | 'inventory' | 'staff' | 'sales
      confidence: number
      description: string
      opportunity: string
    }>
    seasonalTrends: Array<{
      period: string
      metric: string
      variance: number
      predictability: number
      optimization: string
    }>
  }
  predictiveAnalytics: {
    revenueForecast: Array<{
      month: string
      predicted: number
      confidence: number
      factors: string[]
    }>
    customerLifetime: {
      segmentation: Array<{
        segment: string
        size: number
        avgLifetimeValue: number
        retentionRate: number
        growthPotential: number
      }>
      churnPrediction: Array<{
        riskLevel: 'low' | 'medium' | 'high
        customerCount: number
        predictedChurn: number
        preventionStrategy: string
      }>
    }
    demandForecasting: Array<{
      service: string
      predictedDemand: number
      seasonality: number
      capacity: number
      recommendation: string
    }>
  }
  optimizationRecommendations: Array<{
    category: 'revenue' | 'efficiency' | 'customer_experience' | 'cost_reduction
    title: string
    description: string
    impact: {
      revenue: number
      efficiency: number
      satisfaction: number
    }
    implementation: {
      effort: 'low' | 'medium' | 'high
      timeline: string
      cost: number
      roi: number
    }
    priority: 'critical' | 'high' | 'medium' | 'low
    dataPoints: string[]
  }>
  businessHealth: {
    kpiTrends: Array<{
      kpi: string
      current: number
      target: number
      trend: number
      status: 'excellent' | 'good' | 'warning' | 'critical
    }>
    correlationMatrix: Array<{
      metric1: string
      metric2: string
      correlation: number
      insight: string
    }>
    anomalies: Array<{
      metric: string
      anomalyType: 'spike' | 'drop' | 'pattern_break
      severity: 'high' | 'medium' | 'low
      description: string
      possibleCauses: string[]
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
  status?: 'excellent' | 'good' | 'average' | 'poor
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
interface InsightCardProps {
  title: string
  description: string
  impact?: number
  confidence?: number
  type: 'opportunity' | 'warning' | 'insight' | 'prediction
  action?: string
  priority?: 'critical' | 'high' | 'medium' | 'low
}

const InsightCard: React.FC<InsightCardProps> = ({ title, description, impact, confidence, type, action, priority }) => (
  <Card className={cn(
    "border-l-4",
    type === 'opportunity' && "border-l-green-500 bg-green-50 dark:bg-green-900/20",
    type === 'warning' && "border-l-red-500 bg-red-50 dark:bg-red-900/20",
    type === 'insight' && "border-l-blue-500 bg-blue-50 dark:bg-blue-900/20",
    type === 'prediction' && "border-l-purple-500 bg-purple-50 dark:bg-purple-900/20"
  )}>
    <CardContent className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-slate-900 dark:text-slate-100">{title}</h4>
            {priority && (
              <Badge variant={
                priority === 'critical' ? 'destructive' :
                priority === 'high' ? 'default' :
                priority === 'medium' ? 'secondary' : 'outline
              }>
                {priority === 'critical' && '緊急'}
                {priority === 'high' && '高'}
                {priority === 'medium' && '中'}
                {priority === 'low' && '低'}
              </Badge>
            )}
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">{description}</p>
          {action && (
            <p className="text-sm font-medium text-blue-600 mt-2">{action}</p>
          )}
        </div>
        <div className={cn(
          "p-2 rounded-lg",
          type === 'opportunity' && "bg-green-100 dark:bg-green-900/30 text-green-600",
          type === 'warning' && "bg-red-100 dark:bg-red-900/30 text-red-600",
          type === 'insight' && "bg-blue-100 dark:bg-blue-900/30 text-blue-600",
          type === 'prediction' && "bg-purple-100 dark:bg-purple-900/30 text-purple-600"
        )}>
          {type === 'opportunity' && <Lightbulb className="h-5 w-5" />}
          {type === 'warning' && <AlertTriangle className="h-5 w-5" />}
          {type === 'insight' && <Eye className="h-5 w-5" />}
          {type === 'prediction' && <Brain className="h-5 w-5" />}
        </div>
      </div>
      {(impact !== undefined || confidence !== undefined) && (
        <div className="flex gap-4 mt-4 pt-4 border-t">
          {impact !== undefined && (
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">影響度</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{impact}%</div>
            </div>
          )}
          {confidence !== undefined && (
            <div>
              <div className="text-xs text-slate-600 dark:text-slate-400">信頼度</div>
              <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{confidence}%</div>
            </div>
          )}
        </div>
      )}
    </CardContent>
  </Card>
)

export default function BusinessIntelligence() {
  const [data, setData] =  useState<BusinessIntelligenceData | null>(null)
  const [loading, setLoading] =  useState(true)
  const [error, setError] =  useState<string | null>(null)
  const [timeRange, setTimeRange] =  useState<'last_30_days' | 'last_90_days' | 'last_year'>('last_90_days')
  // Mock data - in production this would come from AI/ML services
  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      try {
        await new Promise(resolve => setTimeout(resolve, 1200)) // Simulate AI processing time
        
        const mockData: BusinessIntelligenceData = {
          patternRecognition: {
            customerBehavior: [
              {
                pattern: '午後の予約集中パターン',
                frequency: 78,
                impact: 23.5,
                trend: 'increasing',
                description: '平日14-16時に予約が集中し、他時間帯の稼働率が低下',
                recommendedAction: '午前中割引キャンペーンの実施
              },
              {
                pattern: '新規お客様のリピート行動',
                frequency: 65,
                impact: 31.2,
                trend: 'stable',
                description: '初回来店から2週間以内の再来店率が高いお客様の特徴を特定',
                recommendedAction: '2週間後フォローアップキャンペーン
              },
              {
                pattern: '季節別サービス選択傾向',
                frequency: 89,
                impact: 28.7,
                trend: 'increasing',
                description: '季節によるサービス選択に明確なパターンが存在',
                recommendedAction: '季節限定メニューの充実
              }
            ],
            operationalPatterns: [
              {
                pattern: '優秀スタッフのパフォーマンス分析',
                category: 'staff',
                confidence: 87.3,
                description: '特定のスタッフの午後の作業効率が15%向上',
                opportunity: 'シフトスケジュールの最適化
              },
              {
                pattern: '在庫消費の周期性',
                category: 'inventory',
                confidence: 92.1,
                description: '特定商品の消費パターンに3週間周期を発見',
                opportunity: '発注タイミングの自動化
              }
            ],
            seasonalTrends: [
              {
                period: '春季(3-5月)',
                metric: 'カラーリング需要',
                variance: 34.5,
                predictability: 91.2,
                optimization: '3月開始の早期キャンペーン
              },
              {
                period: '夏季(6-8月)',
                metric: 'ショートカット需要',
                variance: 28.3,
                predictability: 87.6,
                optimization: 'スタッフ配置の調整
              }
            ]
          },
          predictiveAnalytics: {
            revenueForecast: [
              { month: '2月', predicted: 4723000, confidence: 89.5, factors: ['季節要因', '新規キャンペーン'] },
              { month: '3月', predicted: 5156000, confidence: 85.2, factors: ['春季需要増', '卒業シーズン'] },
              { month: '4月', predicted: 4892000, confidence: 87.8, factors: ['新学期効果', '転勤需要'] },
              { month: '5月', predicted: 4657000, confidence: 84.1, factors: ['GW影響', '母の日需要'] },
              { month: '6月', predicted: 4834000, confidence: 86.3, factors: ['梅雨対策需要', '結婚式需要'] }
            ],
            customerLifetime: {
              segmentation: [
                { segment: 'プレミアムお客様', size: 156, avgLifetimeValue: 284000, retentionRate: 94.2, growthPotential: 23.5 },
                { segment: 'レギュラーお客様', size: 342, avgLifetimeValue: 156000, retentionRate: 78.9, growthPotential: 31.8 },
                { segment: 'ライトお客様', size: 267, avgLifetimeValue: 89000, retentionRate: 62.4, growthPotential: 45.2 }
              ],
              churnPrediction: [
                { riskLevel: 'high', customerCount: 23, predictedChurn: 78.5, preventionStrategy: '個別フォローアップとスペシャルオファー' },
                { riskLevel: 'medium', customerCount: 45, predictedChurn: 45.2, preventionStrategy: 'リテンションキャンペーンの実施' },
                { riskLevel: 'low', customerCount: 697, predictedChurn: 12.1, preventionStrategy: '定期的なコミュニケーション維持' }
              ]
            },
            demandForecasting: [
              { service: 'カット', predictedDemand: 245, seasonality: 1.12, capacity: 280, recommendation: '現在の容量で十分対応可能' },
              { service: 'カラーリング', predictedDemand: 189, seasonality: 1.34, capacity: 160, recommendation: '春季に向けて容量拡張を検討' }
            ]
          },
          optimizationRecommendations: [
            {
              category: 'revenue',
              title: '動的価格設定の導入',
              description: '需要予測に基づいて時間帯・曜日別の価格を最適化し、収益を最大化',
              impact: { revenue: 18.7, efficiency: 12.3, satisfaction: -2.1 },
              implementation: { effort: 'medium', timeline: '2-3ヶ月', cost: 450000, roi: 234.7 },
              priority: 'high',
              dataPoints: ['予約パターン分析', '価格弾力性データ', '競合調査']
            }
          ],
          businessHealth: {
            kpiTrends: [
              { kpi: 'お客様満足度', current: 89.3, target: 92.0, trend: 2.8, status: 'good' },
              { kpi: 'スタッフ生産性', current: 76.8, target: 80.0, trend: 4.2, status: 'good' },
              { kpi: '新規お客様獲得率', current: 23.5, target: 25.0, trend: -1.2, status: 'warning' },
              { kpi: 'リピート率', current: 67.9, target: 70.0, trend: 1.8, status: 'good' }
            ],
            correlationMatrix: [
              { metric1: 'お客様満足度', metric2: 'リピート率', correlation: 0.847, insight: 'お客様満足度の1%向上でリピート率が0.85%向上' },
              { metric1: 'スタッフ研修時間', metric2: 'サービス品質', correlation: 0.723, insight: '研修投資とサービス品質に強い正の相関' }
            ],
            anomalies: [
              { metric: '金曜午後の予約数', anomalyType: 'drop', severity: 'medium', description: '通常より25%低い予約数を検出', possibleCauses: ['天候要因', '地域イベント', 'スタッフ不足'] }
            ]
          }
        }, {
                pattern: '新規お客様のリピート行動',
                frequency: 65,
                impact: 31.2,
                trend: 'stable',
                description: '初回来店から2週間以内の再来店率が高いお客様の特徴を特定',
                recommendedAction: '2週間後フォローアップキャンペーン'
              }, {
                pattern: '季節別サービス選択傾向',
                frequency: 89,
                impact: 28.7,
                trend: 'increasing',
                description: '季節によるサービス選択に明確なパターンが存在',
                recommendedAction: '季節限定メニューの充実'
              }
            ], operationalPatterns:  [
              {
                pattern: '優秀スタッフのパフォーマンス分析': 'revenue',
              category:  'staff', confidence:  87.3, description:  '特定のスタッフの午後の作業効率が15%向上', opportunity:  'シフトスケジュールの最適化
              }, {
                pattern:  '在庫消費の周期性': '優秀スタッフのパフォーマンス分析': 'revenue',
              category:  'inventory', confidence:  92.1, description:  '特定商品の消費パターンに3週間周期を発見', opportunity:  '発注タイミングの自動化
              }
            ], seasonalTrends:  [
              {
                period: '金曜午後の予約数',
                metric:  'カラーリング需要', variance:  34.5, predictability:  91.2, optimization:  '3月開始の早期キャンペーン
              }, {
                period:  '夏季(6-8月)': '金曜午後の予約数',
                metric:  'ショートカット需要', variance:  28.3, predictability:  87.6, optimization:  'スタッフ配置の調整
              }
            ]
          }, predictiveAnalytics:  {
            revenueForecast, predicted:  4723000, confidence:  89.5, factors:  ['季節要因', '新規キャンペーン'] }, { month:  '3月', predicted:  5156000, confidence:  85.2, factors:  ['春季需要増', '卒業シーズン'] }, { month:  '4月', predicted:  4892000, confidence:  87.8, factors:  ['新学期効果', '転勤需要'] }, { month:  '5月', predicted:  4657000, confidence:  84.1, factors:  ['GW影響', '母の日需要'] }, { month:  '6月', predicted:  4834000, confidence:  86.3, factors:  ['梅雨対策需要', '結婚式需要'] }
            ], customerLifetime:  {
              segmentation, size:  156, avgLifetimeValue:  284000, retentionRate:  94.2, growthPotential:  23.5
                }, {
                  segment:  'レギュラーお客様', size:  342, avgLifetimeValue:  156000, retentionRate:  78.9, growthPotential:  31.8
                }, {
                  segment:  'ライトお客様', size:  267, avgLifetimeValue:  89000, retentionRate:  62.4, growthPotential:  45.2
                }
              ], churnPrediction:  [
                {
                  riskLevel, customerCount:  23, predictedChurn:  78.5, preventionStrategy:  '個別フォローアップとスペシャルオファー
                }, {
                  riskLevel:  'medium', customerCount:  45, predictedChurn:  45.2, preventionStrategy:  'リテンションキャンペーンの実施
                }, {
                  riskLevel:  'low', customerCount:  697, predictedChurn:  12.1, preventionStrategy:  '定期的なコミュニケーション維持
                }
              ]
            }, demandForecasting:  [
              {
                service, predictedDemand:  245, seasonality:  1.12, capacity:  280, recommendation:  '現在の容量で十分対応可能
              }, {
                service:  'カラーリング', predictedDemand:  189, seasonality:  1.34, capacity:  160, recommendation:  '春季に向けて容量拡張を検討
              }
            ]
          }, optimizationRecommendations:  [
            {
              category, title:  '動的価格設定の導入', description:  '需要予測に基づいて時間帯・曜日別の価格を最適化し、収益を最大化', impact:  {
                revenue, efficiency:  12.3, satisfaction:  -2.1
              
              },
              implementation:  {
                effort, timeline:  '2-3ヶ月', cost:  450000, roi:  234.7
              
              },
              priority:  'high', dataPoints:  ['予約パターン分析', '価格弾力性データ', '競合調査']
            }, {
              category:  'efficiency', title:  'AIスケジューリング システム', description:  'スタッフのスキルとお客様の要望を最適マッチングし、待ち時間とコストを削減', impact:  {
                revenue, efficiency:  28.4, satisfaction:  15.6
              
              },
              implementation:  {
                effort, timeline:  '4-6ヶ月', cost:  850000, roi:  187.3
              
              },
              priority:  'medium', dataPoints:  ['スタッフ技能マトリクス', '作業時間データ', 'お客様満足度']
            }, {
              category:  'customer_experience', title:  'パーソナライズド推奨システム', description:  'お客様の過去データとトレンドから個別のサービス・商品を推奨', impact:  {
                revenue, efficiency:  8.9, satisfaction:  32.4
              
              },
              implementation:  {
                effort, timeline:  '3-4ヶ月', cost:  620000, roi:  198.7
              
              },
              priority:  'high', dataPoints:  ['お客様履歴', '嗜好分析', '満足度調査']
            }
          ], businessHealth:  {
            kpiTrends, current:  89.3, target:  92.0, trend:  2.8, status:  'good
              }, {
                kpi:  'スタッフ生産性', current:  76.8, target:  80.0, trend:  4.2, status:  'good
              }, {
                kpi:  '新規お客様獲得率', current:  23.5, target:  25.0, trend:  -1.2, status:  'warning
              }, {
                kpi:  'リピート率', current:  67.9, target:  70.0, trend:  1.8, status:  'good
              }
            ], correlationMatrix:  [
              {
                metric1, metric2:  'リピート率', correlation:  0.847, insight:  'お客様満足度の1%向上でリピート率が0.85%向上
              }, {
                metric1:  'スタッフ研修時間', metric2:  'サービス品質', correlation:  0.723, insight:  '研修投資とサービス品質に強い正の相関
              }
            ], anomalies:  [
              {
                metric, anomalyType:  'drop', severity:  'medium', description:  '通常より25%低い予約数を検出', possibleCauses:  ['天候要因', '地域イベント', 'スタッフ不足']
              }
            ]
          }
        }
        
        setData(mockData)
      } catch (err) {
        logger.error('Failed to load business intelligence data: ', err)
        setError('ビジネス分析データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [timeRange])

  const summaryMetrics =  useMemo(() => {
    if (!data) return null
    
    const totalPatterns =  data.patternRecognition.customerBehavior.length + 
                         data.patternRecognition.operationalPatterns.length
    const highImpactRecommendations , forecast) => sum + forecast.confidence, 0) / data.predictiveAnalytics.revenueForecast.length
    const healthyKPIs = data.businessHealth.kpiTrends
      .filter(kpi => kpi.status === highImpactRecommendations, averageForecastConfidence, healthyKPIs, totalKPIs:  data.businessHealth.kpiTrends.length
    }
  }, [data])

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark: text-slate-100">
              ビジネス洞察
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
            <Brain className="h-8 w-8 text-purple-600" />
            ビジネス洞察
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
            レポート出力
          </Button>
          <Button variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            再分析
          </Button>
        </div>
      </div>

      {/* AI Analysis Status */}
      <Card className="border-purple-200 dark: border-purple-800 bg-gradient-to-r from-purple-50 to-blue-50 dark, index_<InsightCard key = {index}
                      title, index_<div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-slate-900 dark: text-slate-100">
                          {pattern.pattern}
                        </h4>
                        <Badge variant="outline">
                          {pattern.category === 'scheduling' && 'スケジュール'}
                          {pattern.category === 'inventory' && '在庫'}
                          {pattern.category === 'staff' && 'スタッフ'}
                          {pattern.category === 'sales' && '販売'}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-600 dark, index) => (<tr key={index} className="border-b hover: bg-slate-50 dark, 3).map((forecast, index) => (<div key = {index} className, index) => (<div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-slate-900 dark: text-slate-100">
                          {forecast.service}
                        </h4>
                        <Badge variant={forecast.predictedDemand > forecast.capacity ? 'destructive' , index) => (<div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h5 className="font-medium text-slate-900 dark: text-slate-100">
                            {segment.segment}
                          </h5>
                          <Badge variant="outline">
                            {segment.size}名
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-slate-600 dark, index) => (<div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant={prediction.riskLevel === 'high' ? 'destructive':  
                                   prediction.riskLevel === 'medium' ? 'secondary' , index_<div key={index} className="border rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="text-lg font-semibold text-slate-900 dark: text-slate-100">
                            {rec.title}
                          </h4>
                          <Badge 
                            variant={rec.priority === 'critical' ? 'destructive' , rec.impact.revenue > 0 ? "text-green-600":  "text-slate-600"
                                )}>
                                  {rec.impact.revenue > 0 ?  , rec.impact.efficiency > 0 ? "text-blue-600":  "text-slate-600"
                                )}>
                                  {rec.impact.efficiency > 0 ?  , rec.impact.satisfaction > 0 ? "text-purple-600":  "text-red-600"
                                )}>
                                  {rec.impact.satisfaction > 0 ?  , idx) => (<Badge key={idx} variant="outline" className="text-xs">
                                {point}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-6 text-center">
                        <div className="text-3xl font-bold text-green-600 mb-1">
                          {rec.implementation.roi}%
                        </div>
                        <div className="text-sm text-slate-600 dark: text-slate-400">
                          予想ROI
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-end gap-3 pt-4 border-t">
                      <Button variant="outline" size="sm">
                        詳細分析
                      </Button>
                      <Button size="sm">
                        実装計画作成
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Business Health */}
        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-1 lg, index) => (<div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-medium text-slate-900 dark: text-slate-100">
                          {kpi.kpi}
                        </h4>
                        <Badge 
                          variant={kpi.status === 'excellent' ? 'default' , kpi.trend >= 0 ? "text-green-600":  "text-red-600"
                          )}>
                            {kpi.trend >= 0 ?  , kpi.status = , kpi.status = , kpi.status = , kpi.status === 'critical' && "bg-red-500"
                          )}
                          style={{ width:  `${Math.min((kpi.current / kpi.target) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className = "flex items-center gap-2">
                  <BarChart3 className, index) => (<div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-sm">
                          <span className="font-medium text-slate-900 dark: text-slate-100">
                            {correlation.metric1}
                          </span>
                          <span className="mx-2 text-slate-400">×</span>
                          <span className="font-medium text-slate-900 dark, index) => (<div key = {index} className, anomaly.severity === 'high' && "border-l-red-500 bg-red-50 dark: bg-red-900/20", anomaly.severity === 'medium' && "border-l-yellow-500 bg-yellow-50 dark: bg-yellow-900/20", anomaly.severity === 'low' && "border-l-blue-500 bg-blue-50 dark: bg-blue-900/20"
                  )}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900 dark, anomaly.anomalyType === 'spike' && "bg-red-100 dark: bg-red-900/30 text-red-600", anomaly.anomalyType === 'drop' && "bg-yellow-100 dark: bg-yellow-900/30 text-yellow-600", anomaly.anomalyType === 'pattern_break' && "bg-blue-100 dark: bg-blue-900/30 text-blue-600"
                      )}>
                        {anomaly.anomalyType === 'spike' && <TrendingUp className="h-5 w-5" />}
                        {anomaly.anomalyType === 'drop' && <TrendingDown className="h-5 w-5" />}
                        {anomaly.anomalyType === 'pattern_break' && <Activity className="h-5 w-5" />}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-medium text-slate-700 dark, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {cause}
                          </Badge>
                        ))}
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