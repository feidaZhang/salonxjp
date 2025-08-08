/**
 * Analytics Overview Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive business intelligence overview
 * - Japanese cultural compliance with proper terminology
 * - Real-time metrics and performance indicators
 * - Professional naming conventions
 * - Responsive design for tablet and desktop
 */

'use client'
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BarChart3, TrendingUp, TrendingDown, Package, Scissors, DollarSign, Users, Clock, AlertCircle, Activity, Target, PieChart, LineChart, RefreshCw, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
interface AnalyticsOverviewData {
  serviceMetrics: {
    totalServices: number
    popularServices: number
    revenueGrowth: number
    utilizationRate: number
  }
  inventoryMetrics: {
    totalProducts: number
    lowStock: number
    turnoverRate: number
    costSavings: number
  }
  financialMetrics: {
    totalRevenue: number
    profitMargin: number
    roi: number
    costReduction: number
  }
  businessInsights: {
    optimizationOpportunities: number
    patterns: number
    forecasting: number
    healthScore: number
  }
}

const MetricCard: React.FC<{
  title: string
  value: string | number
  change?: { value: number; period: string }
  icon: React.ReactNode
  color: string
  description: string
  href?: string
}> = ({ title, _value, _change, _icon, _color, _description, _href }) => {
  const content = (_<Card className="hover: shadow-md transition-shadow cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className={cn("p-3 rounded-xl", _color)}>
            {icon}
          </div>
          {change && (
            <div className = {cn(
              "flex items-center gap-1 text-sm", _change.value >= 0 ? "text-green-600 dark: text-green-400" , _description, _icon, _color, _href, _badge }) => {
  return (_<Link href={href}>
      <Card className="hover: shadow-md transition-shadow cursor-pointer h-full">
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className={cn("p-3 rounded-xl", _color)}>
              {icon}
            </div>
            {badge && (
              <Badge variant="secondary" className="text-xs">
                {badge}
              </Badge>
            )}
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark: text-slate-100 mb-2">
              {title}
            </h3>
            <p className="text-sm text-slate-600 dark, _setData] =  useState<AnalyticsOverviewData | null>(null)
  const [loading, setLoading] =  useState(true)
  const [error, setError] =  useState<string | null>(null)
  const [lastRefresh, setLastRefresh] =  useState<Date>(new Date())

  // Mock data for demonstration - in production this would come from API
  useEffect(() => {
    const loadAnalyticsData = async () => {
      setLoading(true)
      try {
        // Simulate API call
        await new Promise(resolve = > setTimeout(resolve, _1000))
        
        const mockData:  AnalyticsOverviewData = {
          serviceMetrics, _popularServices:  12, _revenueGrowth:  15.3, _utilizationRate:  78.5
          }, inventoryMetrics:  {
            totalProducts, _lowStock:  8, _turnoverRate:  12.4, _costSavings:  8.7
          }, financialMetrics:  {
            totalRevenue, _profitMargin:  32.1, _roi:  145.8, _costReduction:  12.3
          }, businessInsights:  {
            optimizationOpportunities, _patterns:  23, _forecasting:  94, _healthScore:  87
          }
        }
        
        setData(mockData)
        setLastRefresh(new Date())
      } catch (err) {
        logger.error('Failed to load analytics data, _err)
        setError('分析データの読み込みに失敗しました')
      } finally {
        setLoading(false)
      }
    }

    loadAnalyticsData()
  }, _[])

  const handleRefresh =  () => {
    setData(null)
    setError(null)
    setLastRefresh(new Date())
    // Trigger refresh
    window.location.reload()
  }

  const formatCurrency = (value:  number), {
      style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
    }).format(value)
  }

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark, _index) => (
            <Card key={index} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
                  <div className="w-16 h-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
                </div>
                <div className="space-y-2">
                  <div className="w-20 h-8 bg-slate-200 dark:bg-slate-700 rounded"></div>
                  <div className="w-32 h-4 bg-slate-200 dark:bg-slate-700 rounded"></div>
                  <div className="w-24 h-3 bg-slate-200 dark:bg-slate-700 rounded"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-6">
        <Card className="border-red-200 dark:border-red-800">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">
              データ読み込みエラー
            </h2>
            <p className="text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
            <Button onClick={handleRefresh} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              再試行
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!data) return null

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            分析・レポート
          </h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            サロンの総合的なビジネス分析とインサイト
          </p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-slate-600 dark:text-slate-400">
            最終更新: {lastRefresh.toLocaleString('ja-JP')}
          </div>
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            更新
          </Button>
        </div>
      </div>

      {/* Service Analytics Metrics */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Scissors className="h-5 w-5 text-blue-600" />
          サービス分析
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="総サービス数"
            value={`${data.serviceMetrics.totalServices}件`}
            icon={<Scissors className="h-6 w-6 text-white" />}
            color="bg-blue-500 text-white"
            description="登録済みサービス・メニュー"
            href="/analytics/services"
          />
          <MetricCard
            title="人気サービス"
            value={`${data.serviceMetrics.popularServices}件`}
            change={{ value: data.serviceMetrics.revenueGrowth, period: "先月" }}
            icon={<TrendingUp className="h-6 w-6 text-white" />}
            color="bg-green-500 text-white"
            description="高い予約率のサービス"
            href="/analytics/services"
          />
          <MetricCard
            title="サービス稼働率"
            value={`${data.serviceMetrics.utilizationRate.toFixed(1)}%`}
            change={{ value: 4.2, period: "先月" }}
            icon={<Activity className="h-6 w-6 text-white" />}
            color="bg-purple-500 text-white"
            description="全サービスの平均稼働率"
            href="/analytics/services"
          />
          <MetricCard
            title="売上成長率"
            value={`+${data.serviceMetrics.revenueGrowth}%`}
            change={{ value: data.serviceMetrics.revenueGrowth, period: "先月" }}
            icon={<BarChart3 className="h-6 w-6 text-white" />}
            color="bg-orange-500 text-white"
            description="サービス売上の成長"
            href="/analytics/services"
          />
        </div>
      </div>

      {/* Inventory Analytics Metrics */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Package className="h-5 w-5 text-purple-600" />
          在庫分析
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="総商品数"
            value={`${data.inventoryMetrics.totalProducts}点`}
            icon={<Package className="h-6 w-6 text-white" />}
            color="bg-purple-500 text-white"
            description="管理対象の全商品"
            href="/analytics/inventory"
          />
          <MetricCard
            title="低在庫アラート"
            value={`${data.inventoryMetrics.lowStock}点`}
            icon={<AlertCircle className="h-6 w-6 text-white" />}
            color="bg-red-500 text-white"
            description="発注が必要な商品"
            href="/analytics/inventory"
          />
          <MetricCard
            title="在庫回転率"
            value={`${data.inventoryMetrics.turnoverRate}回/年`}
            change={{ value: 8.3, period: "昨年" }}
            icon={<RefreshCw className="h-6 w-6 text-white" />}
            color="bg-teal-500 text-white"
            description="年間在庫回転数"
            href="/analytics/inventory"
          />
          <MetricCard
            title="コスト削減"
            value={`${data.inventoryMetrics.costSavings}%`}
            change={{ value: data.inventoryMetrics.costSavings, period: "昨年" }}
            icon={<DollarSign className="h-6 w-6 text-white" />}
            color="bg-green-600 text-white"
            description="仕入れコスト最適化"
            href="/analytics/inventory"
          />
        </div>
      </div>

      {/* Financial Analytics Metrics */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-green-600" />
          財務分析
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="総売上"
            value={formatCurrency(data.financialMetrics.totalRevenue)}
            change={{ value: 18.7, period: "先月" }}
            icon={<DollarSign className="h-6 w-6 text-white" />}
            color="bg-green-500 text-white"
            description="月間総売上高"
            href="/analytics/financial"
          />
          <MetricCard
            title="利益率"
            value={`${data.financialMetrics.profitMargin}%`}
            change={{ value: 2.1, period: "先月" }}
            icon={<TrendingUp className="h-6 w-6 text-white" />}
            color="bg-blue-500 text-white"
            description="総利益率"
            href="/analytics/financial"
          />
          <MetricCard
            title="投資収益率"
            value={`${data.financialMetrics.roi}%`}
            change={{ value: 12.4, period: "昨年" }}
            icon={<Target className="h-6 w-6 text-white" />}
            color="bg-indigo-500 text-white"
            description="ROI (Return on Investment)"
            href="/analytics/financial"
          />
          <MetricCard
            title="コスト削減率"
            value={`${data.financialMetrics.costReduction}%`}
            change={{ value: data.financialMetrics.costReduction, period: "昨年" }}
            icon={<Zap className="h-6 w-6 text-white" />}
            color="bg-yellow-500 text-white"
            description="運営コスト最適化"
            href="/analytics/financial"
          />
        </div>
      </div>

      {/* Business Intelligence Metrics */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <PieChart className="h-5 w-5 text-pink-600" />
          ビジネス洞察
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="最適化機会"
            value={`${data.businessInsights.optimizationOpportunities}件`}
            icon={<Target className="h-6 w-6 text-white" />}
            color="bg-pink-500 text-white"
            description="改善提案とチャンス"
            href="/analytics/insights"
          />
          <MetricCard
            title="パターン認識"
            value={`${data.businessInsights.patterns}パターン`}
            icon={<Activity className="h-6 w-6 text-white" />}
            color="bg-cyan-500 text-white"
            description="識別された行動パターン"
            href="/analytics/insights"
          />
          <MetricCard
            title="予測精度"
            value={`${data.businessInsights.forecasting}%`}
            change={{ value: 3.2, period: "先月" }}
            icon={<LineChart className="h-6 w-6 text-white" />}
            color="bg-violet-500 text-white"
            description="売上予測の精度"
            href="/analytics/insights"
          />
          <MetricCard
            title="ビジネス健全性"
            value={`${data.businessInsights.healthScore}点`}
            change={{ value: 5.8, period: "先月" }}
            icon={<Activity className="h-6 w-6 text-white" />}
            color="bg-emerald-500 text-white"
            description="総合ビジネススコア"
            href="/analytics/insights"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mb-4 flex items-center gap-2">
          <Zap className="h-5 w-5 text-yellow-600" />
          クイックアクション
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <QuickActionCard
            title="サービス詳細分析"
            description="人気サービスの詳細パフォーマンス分析と最適化提案"
            icon={<Scissors className="h-6 w-6" />}
            color="bg-blue-100 dark:bg-blue-900/30 text-blue-600"
            href="/analytics/services"
            badge="人気"
          />
          <QuickActionCard
            title="在庫最適化"
            description="在庫回転率の改善と発注タイミングの最適化"
            icon={<Package className="h-6 w-6" />}
            color="bg-purple-100 dark:bg-purple-900/30 text-purple-600"
            href="/analytics/inventory"
            badge="重要"
          />
          <QuickActionCard
            title="財務健全性"
            description="利益率分析とコスト構造の最適化"
            icon={<DollarSign className="h-6 w-6" />}
            color="bg-green-100 dark:bg-green-900/30 text-green-600"
            href="/analytics/financial"
          />
          <QuickActionCard
            title="予測分析"
            description="AIによる売上予測と最適化提案"
            icon={<TrendingUp className="h-6 w-6" />}
            color="bg-pink-100 dark:bg-pink-900/30 text-pink-600"
            href="/analytics/insights"
            badge="AI"
          />
        </div>
      </div>

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Activity className="h-5 w-5 text-green-600" />
            システム状態
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">
                  データ同期
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  リアルタイム更新中
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">
                  分析エンジン
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  正常稼働中
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
              <div>
                <div className="font-medium text-slate-900 dark:text-slate-100">
                  レポート生成
                </div>
                <div className="text-sm text-slate-600 dark:text-slate-400">
                  処理中 (2分後完了予定)
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}