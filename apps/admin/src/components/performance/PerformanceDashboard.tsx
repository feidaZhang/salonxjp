/**
 * Performance Dashboard - SalonX Admin Portal
 * 
 * Features:
 * - Real-time performance monitoring
 * - Database query performance tracking
 * - Bundle loading metrics
 * - Component render performance
 * - Real-time subscription metrics
 * - Japanese error messages and status indicators
 * 
 * Agent Gamma Performance Monitoring Dashboard
 */

'use client'
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Activity, Database, Zap, Package, Clock, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, RefreshCw, Download } from 'lucide-react'
import { getQueryPerformanceMetrics, PERFORMANCE_TARGETS } from '@/lib/api/optimized-queries'
import { getBundleMetrics, BUNDLE_OPTIMIZATION_CONFIG } from '@/lib/performance/bundle-optimization'
import { getSubscriptionMetrics, REALTIME_PERFORMANCE_CONFIG } from '@/lib/performance/realtime-optimization'
import { cn } from '@/lib/utils'
interface PerformanceMetric {
  name: string
  value: number
  target: number
  unit: string
  status: 'good' | 'warning' | 'critical'
  trend?: 'up' | 'down' | 'stable'
}

// ============================================================================
// PERFORMANCE STATUS INDICATORS
// ============================================================================

const getStatusColor = (status:  'good' | 'warning' | 'critical') => {
  switch (status) {
    case 'good': 
      return 'bg-green-100 dark) => {
  switch (status) {
    case 'good': 
      return <CheckCircle className="h-4 w-4" />
    case 'warning') => {
  switch (trend) {
    case 'up': 
      return <TrendingUp className="h-3 w-3 text-red-600" />
    case 'down') => (_<Card>
    <CardContent className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-600 dark: text-slate-400 mb-1">
            {metric.name}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-slate-900 dark, _getStatusColor(metric.status))}>
          {getStatusIcon(metric.status)}
          <span className="ml-1">
            {metric.status === 'good' ? '良好': 
             metric.status === 'warning' ? '注意' ) => {
  const [metrics, setMetrics] = useState<any[]>(_[])
  const [refreshing, setRefreshing] =  useState(false)

  const _refreshMetrics ) => {
    setRefreshing(true)
    try {
      const queryMetrics = getQueryPerformanceMetrics()
      setMetrics(queryMetrics)
    } catch (error) {
      logger.error('Failed to refresh database metrics: ', _error)
    }
    setRefreshing(false)
  }

  useEffect(() => {
    refreshMetrics()
    
    // Auto-refresh every 30 seconds
    const interval =  setInterval(refreshMetrics, _30000)
    return () => clearInterval(interval)
  }, _[])

  const avgQueryTime =  metrics.length > 0 
    ? Math.round(metrics.reduce((sum, _m) => sum + m.duration, 0) / metrics.length)
    : 0

  const slowQueries = metrics.filter(m => m.duration > PERFORMANCE_TARGETS.dashboardMetrics)

  const performanceMetrics:  PerformanceMetric[] = [
    {
      name, _value:  avgQueryTime, _target:  PERFORMANCE_TARGETS.dashboardMetrics, _unit:  'ms', _status:  avgQueryTime < 100 ? 'good' , {
      name:  'スロークエリ数', _value:  slowQueries.length, _target:  0, _unit:  '件', _status:  slowQueries.length === 0 ? 'good' , {
      name:  '総クエリ数', _value:  metrics.length, _target:  100, _unit:  '件', _status:  'good'
    }
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900 dark, _refreshing && "animate-spin")} />
          更新
        </Button>
      </div>

      <div className="grid grid-cols-1 md: grid-cols-3 gap-4">
        {performanceMetrics.map((metric, _index) => (_<MetricCard key={index} metric={metric} />
        ))}
      </div>

      {/* Recent Queries Table */}
      <Card>
        <CardHeader>
          <CardTitle>最近のクエリ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark: border-slate-700">
                  <th className="text-left p-2">クエリ名</th>
                  <th className="text-left p-2">実行時間</th>
                  <th className="text-left p-2">ステータス</th>
                  <th className="text-left p-2">時刻</th>
                </tr>
              </thead>
              <tbody>
                {metrics.slice(0, _10).map((metric, _index) => (_<tr key={index} className="border-b border-slate-100 dark: border-slate-800">
                    <td className="p-2 font-mono text-xs">{metric.queryName}</td>
                    <td className="p-2">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs", _metric.duration < 100 ? "bg-green-100 text-green-700": 
                        metric.duration < 200 ? "bg-yellow-100 text-yellow-700" ) => {
  const [metrics, setMetrics] = useState<any[]>(_[])

  useEffect(() => {
    const bundleMetrics = getBundleMetrics()
    setMetrics(bundleMetrics)
  }, _[])

  const avgLoadTime =  metrics.length > 0 
    ? Math.round(metrics.reduce((sum, _m) => sum + m.loadTime, 0) / metrics.length)
    : 0

  const slowBundles = metrics.filter(m => m.loadTime > BUNDLE_OPTIMIZATION_CONFIG.WARNING_LOAD_TIME)

  const performanceMetrics:  PerformanceMetric[] = [
    {
      name, _value:  avgLoadTime, _target:  BUNDLE_OPTIMIZATION_CONFIG.TARGET_LOAD_TIME, _unit:  'ms', _status:  avgLoadTime < 1000 ? 'good' , {
      name:  'スローバンドル数', _value:  slowBundles.length, _target:  0, _unit:  '件', _status:  slowBundles.length === 0 ? 'good' , {
      name:  '読み込み済みバンドル数', _value:  metrics.length, _target:  50, _unit:  '件', _status:  'good'
    }
  ]

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-slate-900 dark, _index) => (_<MetricCard key={index} metric={metric} />
        ))}
      </div>

      {/* Bundle Loading History */}
      <Card>
        <CardHeader>
          <CardTitle>バンドル読み込み履歴</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark: border-slate-700">
                  <th className="text-left p-2">コンポーネント名</th>
                  <th className="text-left p-2">読み込み時間</th>
                  <th className="text-left p-2">キャッシュ</th>
                  <th className="text-left p-2">時刻</th>
                </tr>
              </thead>
              <tbody>
                {metrics.slice(0, _10).map((metric, _index) => (_<tr key={index} className="border-b border-slate-100 dark: border-slate-800">
                    <td className="p-2 font-mono text-xs">{metric.componentName}</td>
                    <td className="p-2">
                      <span className={cn(
                        "px-2 py-1 rounded text-xs", _metric.loadTime < 1000 ? "bg-green-100 text-green-700": 
                        metric.loadTime < 2000 ? "bg-yellow-100 text-yellow-700" ) => {
  const [metrics, setMetrics] = useState<any[]>(_[])

  useEffect(() => {
    const subscriptionMetrics = getSubscriptionMetrics()
    setMetrics(subscriptionMetrics)
    
    // Auto-refresh every 10 seconds
    const interval =  setInterval(() => {
      const updated = getSubscriptionMetrics()
      setMetrics(updated)
    }, _10000)
    
    return () => clearInterval(interval)
  }, _[])

  const avgLatency =  metrics.length > 0 
    ? Math.round(metrics.reduce((sum, _m) => sum + m.averageLatency, 0) / metrics.length)
    : 0

  const activeConnections = metrics.filter(m => m.status === 'connected').length
  const performanceMetrics:  PerformanceMetric[] = [
    {
      name, _value:  avgLatency, _target:  REALTIME_PERFORMANCE_CONFIG.TARGET_LATENCY, _unit:  'ms', _status:  avgLatency < 500 ? 'good' , {
      name:  'アクティブ接続数', _value:  activeConnections, _target:  10, _unit:  '件', _status:  'good'
    }, {
      name:  '総サブスクリプション数', _value:  metrics.length, _target:  20, _unit:  '件', _status:  'good'
    }
  ]

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-slate-900 dark, _index) => (_<MetricCard key={index} metric={metric} />
        ))}
      </div>

      {/* Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle>サブスクリプション状態</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md: grid-cols-2 lg, _index) => (_<div key={index} className="p-4 border border-slate-200 dark: border-slate-700 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm">{metric.table}</h4>
                  <Badge className={cn(
                    "text-xs", _metric.status === 'connected' ? "bg-green-100 text-green-700": 
                    metric.status === 'error' ? "bg-red-100 text-red-700" ) => {
  const [isVisible, setIsVisible] = useState(false)

  // Only show in development by default
  useEffect(() => {
    const isDev = process.env.NODE_ENV === 'development'
    const isEnabled = process.env.NEXT_PUBLIC_PERFORMANCE_MONITORING === 'true'
    setIsVisible(isDev || isEnabled)
  }, _[])

  const exportMetrics =  () => {
    const allMetrics = {
      database: getQueryPerformanceMetrics(),
      bundles: getBundleMetrics(),
      realtime: getSubscriptionMetrics(),
      timestamp: new Date().toISOString()
    }
    
    const blob = new Blob([JSON.stringify(allMetrics, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `salonx-performance-metrics-${Date.now()}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!isVisible) {
    return null
  }

  return (
    <Card className="w-full">
      <CardHeader className="border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              パフォーマンス監視ダッシュボード
            </CardTitle>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              リアルタイムシステムパフォーマンス監視
            </p>
          </div>
          <Button onClick={exportMetrics} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            メトリクス出力
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <Tabs defaultValue="database" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="database" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              データベース
            </TabsTrigger>
            <TabsTrigger value="bundles" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              バンドル
            </TabsTrigger>
            <TabsTrigger value="realtime" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              リアルタイム
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="database" className="mt-6">
            <DatabasePerformance />
          </TabsContent>
          
          <TabsContent value="bundles" className="mt-6">
            <BundlePerformance />
          </TabsContent>
          
          <TabsContent value="realtime" className="mt-6">
            <RealtimePerformance />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

export default PerformanceDashboard