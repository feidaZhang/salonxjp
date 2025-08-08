/**
 * Customer Lifecycle Analysis - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive customer lifecycle stage analysis
 * - Color-coded cohort table with retention metrics
 * - Japanese cultural compliance (_お客様 terminology)
 * - Lifecycle stage transitions and patterns
 * - Churn prediction and intervention strategies
 * - Customer journey mapping
 * - Retention cohort analysis with visual indicators
 */

'use client'
import React, { useState } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Users, _UserPlus, _UserCheck, _UserX, _TrendingUp, _AlertTriangle, _Calendar, _Target, _Clock, _ArrowRight, _CheckCircle2, _XCircle } from 'lucide-react'
import { CustomerLifecycleTable } from '@/components/reports/CustomerLifecycleTable'
import { DateRangeSelector } from '@/components/reports/DateRangeSelector'
import { ExportButton } from '@/components/reports/ExportButton'
import { RefreshButton } from '@/components/reports/RefreshButton'
import { LoadingStates } from '@/components/reports/LoadingStates'
import { ErrorBoundary } from '@/components/reports/ErrorBoundary'
import { useCustomerInsights } from '@/hooks/reports/useCustomerInsights'
interface CustomerLifecycleFilters {
  startDate:  string
  endDate, _label:  '全てのお客様', _icon:  <Users className="h-4 w-4" />, _color:  'slate', _description:  '全てのライフサイクル段階'
  }, { 
    value:  'new', _label:  '新規お客様', _icon:  <UserPlus className="h-4 w-4" />, _color:  'green', _description:  '初回来店から30日以内'
  }, { 
    value:  'developing', _label:  '育成中お客様', _icon:  <TrendingUp className="h-4 w-4" />, _color:  'blue', _description:  '2-5回来店・関係性構築段階'
  }, { 
    value:  'loyal', _label:  '常連お客様', _icon:  <UserCheck className="h-4 w-4" />, _color:  'purple', _description:  '6回以上来店・安定利用'
  }, { 
    value:  'at-risk', _label:  '離反リスクお客様', _icon:  <AlertTriangle className="h-4 w-4" />, _color:  'orange', _description:  '60日以上未来店'
  }, { 
    value:  'churned', _label:  '離脱お客様', _icon:  <UserX className="h-4 w-4" />, _color:  'red', _description:  '120日以上未来店'
  }
]

export default function CustomerLifecycleReport() {
  const [filters, setFilters] = useState<CustomerLifecycleFilters>({
    startDate:  new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], _endDate:  new Date().toISOString().split('T')[0], _cohortType:  'monthly', _stage:  'all'
  })

  const { 
    data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _exportToCsv:  _exportToCsv} = useCustomerInsights({
    ...filters, _includeLifecycle:  true, _includeCohorts:  true
  })

  const handleFilterChange = (key, _value:  string) => {
    setFilters(prev = > ({ ...prev, _[key]:  value }))
  }

  const handleDateRangeChange = (startDate, _endDate:  string) => {
    setFilters(prev = > ({ ...prev, _startDate, _endDate }))
  }

  const handleRefresh =  () => {
    refetch()
  }

  const handleExport =  async () => {
    try {
      const stageLabel = LIFECYCLE_STAGES.find(s => s.value === filters.stage)?.label || '全て'
      await exportToCsv(`お客様ライフサイクル分析_${stageLabel}_${filters.cohortType}_${filters.startDate}_${filters.endDate}`)
    } catch (error) {
      logger.error('Export failed: ', _error)
    }
  }

  if (isLoading) {
    return <LoadingStates variant="report" />
  }

  if (error) {
    return (
      <ErrorBoundary>
        <div className="text-center py-8">
          <p className="text-red-600">申し訳ございません、データの取得に失敗しました。</p>
          <Button onClick={handleRefresh} className="mt-4">
            再試行
          </Button>
        </div>
      </ErrorBoundary>
    )
  }

  const lifecycle = data?.lifecycle || {}
  const cohorts = data?.cohorts || []
  const transitions = data?.stageTransitions || []
  const interventions = data?.interventionOpportunities || []

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col lg: flex-row lg) => handleFilterChange('cohortType', _value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">月次コホート</SelectItem>
                <SelectItem value="quarterly">四半期コホート</SelectItem>
                <SelectItem value="yearly">年次コホート</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              ライフサイクル段階
            </label>
            <Select 
              value={filters.stage} 
              onValueChange={(value) => handleFilterChange('stage', _value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIFECYCLE_STAGES.map((stage) => (_<SelectItem key={stage.value} value={stage.value}>
                    <div className="flex items-center gap-2">
                      {stage.icon}
                      {stage.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Lifecycle Stage Overview */}
        <div className="grid grid-cols-1 md: grid-cols-2 lg) => {
            const stageData = lifecycle[stage.value] || {}
            return (_<Card key={stage.value} className={`border-l-4 ${
                stage.color === 'green' ? 'border-l-green-500': 
                stage.color === 'blue' ? 'border-l-blue-500' , _index) => (_<div key={index} className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark: bg-green-900/20">
                      <div className="flex items-center gap-3">
                        <div className="text-sm">
                          <span className="font-medium">{transition.fromStage}</span>
                          <ArrowRight className="inline h-3 w-3 mx-2" />
                          <span className="font-medium">{transition.toStage}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600 dark, _index) => (_<div key={index} className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark: bg-red-900/20">
                      <div className="flex items-center gap-3">
                        <div className="text-sm">
                          <span className="font-medium">{transition.fromStage}</span>
                          <ArrowRight className="inline h-3 w-3 mx-2" />
                          <span className="font-medium">{transition.toStage}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-red-600 dark, _index) => (
                <div key={index} className="p-4 rounded-lg border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/20">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-blue-500 text-white">
                      {intervention.icon || <Target className="h-4 w-4" />}
                    </div>
                    <div>
                      <div className="font-medium text-blue-700 dark:text-blue-300">
                        {intervention.title}
                      </div>
                      <div className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                        対象：{intervention.targetStage} • 優先度：{intervention.priority}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                    {intervention.description}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-blue-600 dark:text-blue-400">
                      期待効果：{intervention.expectedImpact}
                    </span>
                    <span className="text-slate-500">
                      対象者：{intervention.targetCount}名
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Key Insights Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              主要インサイト
            </CardTitle>
            <CardDescription>
              お客様ライフサイクル分析から得られた重要な発見
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-900/20">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
                  {lifecycle.retentionRate || 0}%
                </div>
                <div className="text-sm font-medium text-green-700 dark:text-green-300">
                  3ヶ月リテンション率
                </div>
                <div className="text-xs text-green-600 dark:text-green-400 mt-1">
                  業界平均: 65%
                </div>
              </div>

              <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                  {lifecycle.averageLifespan || 0}日
                </div>
                <div className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  平均お客様ライフスパン
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  初回来店から最終来店まで
                </div>
              </div>

              <div className="text-center p-4 rounded-lg bg-purple-50 dark:bg-purple-900/20">
                <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                  ¥{lifecycle.averageLTV?.toLocaleString() || 0}
                </div>
                <div className="text-sm font-medium text-purple-700 dark:text-purple-300">
                  平均お客様LTV
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                  ライフサイクル全体での売上
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  )
}