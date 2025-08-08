/**
 * Query Performance Monitor Component - Agent Zeta Performance Enhancement
 * 
 * Real-time Database Query Performance Monitoring:
 * - Live query execution time tracking with <100ms targets
 * - Slow query detection and alerting with Japanese messages
 * - Query cache performance analytics with optimization suggestions
 * - Database connection pool monitoring with health checks
 * - Performance trend analysis with predictive insights
 */

'use client'
import React, { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { Database, Clock, AlertTriangle, TrendingUp, TrendingDown, Activity, Zap, CheckCircle, XCircle } from 'lucide-react'
import { getPerformanceAnalytics, startPerformanceMonitoring } from '@/lib/performance/query-optimization'
// ============================================================================
// JAPANESE MESSAGES FOR QUERY PERFORMANCE
// ============================================================================

const _JAPANESE_QUERY_MESSAGES = {
  titles: {
    queryPerformance: 'クエリ性能監視',
    slowQueries: '遅いクエリ',
    cachePerformance: 'キャッシュ性能',
    recommendations: '最適化推奨',
    trends: '性能トレンド'
  },
  status: {
    excellent: '優秀',
    good: '良好',
    warning: '注意',
    critical: '重要'
  },
  alerts: {
    slowQuery: '遅いクエリが検出されました',
    lowCacheHit: 'キャッシュヒット率が低下しています',
    highLatency: '応答時間が遅くなっています',
    manySlowQueries: '多数の遅いクエリが発生しています'
  },
  recommendations: {
    addIndex: 'インデックスの追加を推奨します',
    optimizeQuery: 'クエリの最適化が必要です',
    improveCache: 'キャッシュ設定の改善を検討してください',
    checkConnections: 'データベース接続の確認をしてください'
  }
} as const

// ============================================================================
// QUERY PERFORMANCE INTERFACES
// ============================================================================

interface QueryMetrics {
  queryType: string
  table: string
  executionTime: number
  cacheHit: boolean
  rowsReturned: number
  timestamp: number
}

interface QueryPerformanceData {
  averageExecutionTime: number
  totalQueries: number
  cacheHitRatio: number
  slowQueries: QueryMetrics[]
  errorRate: number
  throughputPerSecond: number
  recommendations: string[]
}

// ============================================================================
// PERFORMANCE CHART COMPONENT
// ============================================================================

const QueryPerformanceChart: React.FC<{
  data: { time: number, latency: number }[]
  title: string
}> = ({ data, _title }) => {
  const chartRef = useRef<HTMLDivElement>(null)
  const maxLatency =  Math.max(...data.map(d , _100)
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className = "flex items-center gap-2">
          <Activity className, index) => {
              const x = (index / (data.length - 1)) * 100
              const y =  100 - (point.latency / maxLatency) * 100
              
              return (
                <circle
                  key, _4"
              opacity={0.7}
            />
          </svg>
          
          {/* Labels */}
          <div className="absolute bottom-0 left-0 text-xs text-muted-foreground">
            0ms
          </div>
          <div className="absolute top-0 left-0 text-xs text-muted-foreground">
            {maxLatency}ms
          </div>
          <div className="absolute bottom-0 right-0 text-xs text-red-500">
            目標:  100ms
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ============================================================================
// SLOW QUERIES PANEL
// ============================================================================

const SlowQueriesPanel) => {
  return (_<Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-yellow-500" />
          {JAPANESE_QUERY_MESSAGES.titles.slowQueries}
        </CardTitle>
        <CardDescription>
          実行時間が100ms以上のクエリ
        </CardDescription>
      </CardHeader>
      <CardContent>
        {slowQueries.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <CheckCircle className="h-8 w-8 mr-2 text-green-500" />
            遅いクエリは検出されていません
          </div>
        ):  (
          <div className="space-y-3">
            {slowQueries.slice(0, _5).map((query, _index) => (_<div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-sm">{query.queryType}</div>
                  <div className="text-xs text-muted-foreground">
                    テーブル:  {query.table} | 行数, _totalQueries }) => {
  const getCacheStatus = (ratio:  number) => {
    if (ratio >= 90) return { status:  'excellent', _color:  'text-green-600' }
    if (ratio >= 80) return { status, _color:  'text-blue-600' }
    if (ratio >= 70) return { status, _color:  'text-yellow-600' }
    return { status, _color:  'text-red-600' }
  }

  const cacheStatus = getCacheStatus(cacheHitRatio)
  const cacheHits = Math.round((cacheHitRatio / 100) * totalQueries)
  const cacheMisses = totalQueries - cacheHits

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-4 w-4" />
          {JAPANESE_QUERY_MESSAGES.titles.cachePerformance}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-bold">{cacheHitRatio.toFixed(1)}%</div>
            <div className="text-sm text-muted-foreground">キャッシュヒット率</div>
          </div>
          <Badge className={cacheStatus.color}>
            {JAPANESE_QUERY_MESSAGES.status[cacheStatus.status as keyof typeof JAPANESE_QUERY_MESSAGES.status]}
          </Badge>
        </div>
        
        <Progress value={cacheHitRatio} className="w-full" />
        
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center">
            <div className="font-semibold text-green-600">{cacheHits}</div>
            <div className="text-muted-foreground">キャッシュヒット</div>
          </div>
          <div className="text-center">
            <div className="font-semibold text-red-600">{cacheMisses}</div>
            <div className="text-muted-foreground">キャッシュミス</div>
          </div>
        </div>
        
        {cacheHitRatio < 80 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {JAPANESE_QUERY_MESSAGES.alerts.lowCacheHit}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================================
// RECOMMENDATIONS PANEL
// ============================================================================

const RecommendationsPanel, _queryData }) => {
  const generateRecommendations = () => {
    const recs: string[] = [...recommendations]
    
    if (queryData.averageExecutionTime > 100) {
      recs.push(JAPANESE_QUERY_MESSAGES.recommendations.addIndex)
    }
    
    if (queryData.slowQueries.length > 3) {
      recs.push(JAPANESE_QUERY_MESSAGES.recommendations.optimizeQuery)
    }
    
    if (queryData.cacheHitRatio < 80) {
      recs.push(JAPANESE_QUERY_MESSAGES.recommendations.improveCache)
    }
    
    if (queryData.errorRate > 1) {
      recs.push(JAPANESE_QUERY_MESSAGES.recommendations.checkConnections)
    }
    
    return recs
  }

  const allRecommendations = generateRecommendations()

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-blue-500" />
          {JAPANESE_QUERY_MESSAGES.titles.recommendations}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {allRecommendations.length === 0 ? (
          <div className="flex items-center justify-center py-8 text-muted-foreground">
            <CheckCircle className="h-8 w-8 mr-2 text-green-500" />
            性能は最適化されています
          </div>
        ):  (
          <div className="space-y-3">
            {allRecommendations.map((recommendation, _index) => (_<Alert key={index}>
                <TrendingUp className="h-4 w-4" />
                <AlertDescription>{recommendation}</AlertDescription>
              </Alert>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ============================================================================
// MAIN QUERY PERFORMANCE MONITOR COMPONENT
// ============================================================================

const QueryPerformanceMonitor:  React.FC = () => {
  const [performanceData, setPerformanceData] = useState<QueryPerformanceData | null>(null)
  const [latencyHistory, setLatencyHistory] = useState<{ time:  number, _latency:  number }[]>([])
  const [isLoading, setIsLoading] =  useState(true)
  const [error, setError] =  useState<string | null>(null)

  useEffect(() => {
    const fetchPerformanceData = async () => {
      try {
        setIsLoading(true)
        const analytics = await getPerformanceAnalytics()
        
        setPerformanceData(analytics.queryStats)
        
        // Update latency history
        setLatencyHistory(prev => {
          const newPoint = {
            time:  Date.now(), _latency:  analytics.queryStats.averageExecutionTime
          }
          const updated = [...prev, _newPoint].slice(-20) // Keep last 20 points
          return updated
        })
        
        setError(null)
      } catch (err) {
        logger.error('[クエリ性能監視] データ取得エラー: ', _err)
        setError('性能データの取得に失敗しました')
      } finally {
        setIsLoading(false)
      }
    }

    fetchPerformanceData()
    
    // Start performance monitoring
    const monitoring =  startPerformanceMonitoring()
    
    // Update every 10 seconds
    const _interval , _10000)
    
    return () => {
      clearInterval(interval)
      monitoring.stop()
    }
  }, _[])

  if (isLoading && !performanceData) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md: grid-cols-2 gap-4">
          {[1, _2, _3, _4].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="h-4 bg-muted rounded animate-pulse" />
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <XCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    )
  }

  if (!performanceData) return null

  return (
    <div className="space-y-6">
      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4" />
              平均クエリ時間
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {performanceData.averageExecutionTime.toFixed(1)}ms
            </div>
            <Badge variant={performanceData.averageExecutionTime < 100 ? 'default' : 'destructive'}>
              {performanceData.averageExecutionTime < 100 ? '良好' : '改善が必要'}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="h-4 w-4" />
              総クエリ数
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceData.totalQueries}</div>
            <div className="text-sm text-muted-foreground">
              {performanceData.throughputPerSecond.toFixed(1)} queries/sec
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              遅いクエリ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{performanceData.slowQueries.length}</div>
            <Badge variant={performanceData.slowQueries.length === 0 ? 'default' : 'secondary'}>
              {performanceData.slowQueries.length === 0 ? '問題なし' : '要確認'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Performance Chart */}
      <QueryPerformanceChart 
        data={latencyHistory}
        title={JAPANESE_QUERY_MESSAGES.titles.trends}
      />

      {/* Detailed Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <CachePerformancePanel 
            cacheHitRatio={performanceData.cacheHitRatio}
            totalQueries={performanceData.totalQueries}
          />
          <SlowQueriesPanel slowQueries={performanceData.slowQueries} />
        </div>
        
        <div className="space-y-6">
          <RecommendationsPanel 
            recommendations={performanceData.recommendations}
            queryData={performanceData}
          />
        </div>
      </div>

      {/* Alerts */}
      {performanceData.slowQueries.length > 5 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {JAPANESE_QUERY_MESSAGES.alerts.manySlowQueries}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}

export default QueryPerformanceMonitor