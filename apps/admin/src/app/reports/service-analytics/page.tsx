/**
 * Service Analytics Report - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive service performance analysis
 * - Revenue per minute efficiency calculations
 * - Service popularity and profitability rankings
 * - Category-based analysis with Japanese formatting
 * - Staff performance by service type
 * - Seasonal trend analysis
 * - Price optimization recommendations
 */

'use client'
import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Scissors, TrendingUp, Star, Clock, DollarSign, Award, BarChart3, PieChart, Users, Target, Zap,  } from 'lucide-react'
import { ServiceAnalyticsChart } from '@/components/reports/ServiceAnalyticsChart'
import { DateRangeSelector } from '@/components/reports/DateRangeSelector'
import { ExportButton } from '@/components/reports/ExportButton'
import { RefreshButton } from '@/components/reports/RefreshButton'
import { LoadingStates } from '@/components/reports/LoadingStates'
import { ErrorBoundary } from '@/components/reports/ErrorBoundary'
import { ReportCard } from '@/components/reports/ReportCard'
import { useServiceAnalytics } from '@/hooks/reports/useServiceAnalytics'
interface ServiceAnalyticsFilters {
  startDate: string
  endDate: string
  category?: string
  staffId?: string
  sortBy: 'revenue' | 'popularity' | 'efficiency' | 'growth'
  period: 'daily' | 'weekly' | 'monthly'
}

const _SERVICE_CATEGORIES = [
  { value: 'all', label: '全てのサービス' },
  { value: 'cut', label: 'カット' },
  { value: 'color', label: 'カラー' },
  { value: 'perm', label: 'パーマ' },
  { value: 'treatment', label: 'トリートメント' },
  { value: 'styling', label: 'セット・スタイリング' },
  { value: 'products', label: '商品販売' }
]

const _SORT_OPTIONS = [
  { value: 'revenue', label: '売上順', icon: <DollarSign className="h-4 w-4" /> },
  { value: 'popularity', label: '人気順', icon: <Star className="h-4 w-4" /> },
  { value: 'efficiency', label: '効率順', icon: <Zap className="h-4 w-4" /> },
  { value: 'growth', label: '成長率順', icon: <TrendingUp className="h-4 w-4" /> }
]

export default function ServiceAnalyticsReport() {
  const [filters, setFilters] = useState<ServiceAnalyticsFilters>({
    startDate:  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], _endDate:  new Date().toISOString().split('T')[0], _sortBy:  'revenue', _period:  'weekly'
  })

  const { 
    data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _exportToCsv:  _exportToCsv} = useServiceAnalytics(filters)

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
      const categoryLabel = SERVICE_CATEGORIES.find(c => c.value === filters.category)?.label || '全て'
      await exportToCsv(`サービス分析レポート_${categoryLabel}_${filters.sortBy}_${filters.startDate}_${filters.endDate}`)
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

  const summary = data?.summary
  const services = data?.services || []
  const categories = data?.categories || []
  const trends = data?.trends || []
  const staffPerformance = data?.staffPerformance || []
  const recommendations = data?.recommendations || []

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col lg: flex-row lg) => handleFilterChange('category', _value === 'all' ? undefined:  value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SERVICE_CATEGORIES.map((category) => (_<SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              並び順
            </label>
            <Select 
              value={filters.sortBy} 
              onValueChange={(value) => handleFilterChange('sortBy', _value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (_<SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center gap-2">
                      {option.icon}
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              集計期間
            </label>
            <Select 
              value={filters.period} 
              onValueChange={(value) => handleFilterChange('period', _value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">日次</SelectItem>
                <SelectItem value="weekly">週次</SelectItem>
                <SelectItem value="monthly">月次</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md: grid-cols-2 lg, _10).map((service, _index) => (_<div key={index} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark: bg-slate-800">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        index === 0 ? 'bg-yellow-500 text-white' , _index) => (_<div key={index} className="p-4 rounded-lg bg-slate-50 dark: bg-slate-800">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-medium">{category.name}</div>
                      <div className="text-sm text-slate-600 dark, _index) => (_<tr key={index} className="border-b">
                      <td className="py-2">
                        <div className="font-medium">{staff.name}</div>
                        <div className="text-xs text-slate-600 dark: text-slate-400">
                          {staff.role}
                        </div>
                      </td>
                      <td className="text-right py-2">¥{staff.revenue?.toLocaleString()}</td>
                      <td className="text-right py-2">{staff.serviceCount}</td>
                      <td className="text-right py-2">¥{staff.averagePrice?.toLocaleString()}</td>
                      <td className="text-right py-2">¥{staff.efficiency}</td>
                      <td className="text-right py-2">
                        <div className="text-xs">{staff.specialtyService}</div>
                        <div className="text-xs text-slate-600 dark, _index) => (_<div key={index} className={`p-4 rounded-lg border-l-4 ${
                  rec.priority === 'high' ? 'border-l-red-500 bg-red-50 dark: bg-red-900/20' , ')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Service Efficiency Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className = "flex items-center gap-2">
              <Clock className, _index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">
                        <div className="font-medium">{service.name}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {service.category}
                        </div>
                      </td>
                      <td className="text-right py-2">{service.duration}分</td>
                      <td className="text-right py-2">¥{service.price?.toLocaleString()}</td>
                      <td className="text-right py-2">
                        <span className={`font-medium ${
                          service.efficiency >= 300 ? 'text-green-600 dark:text-green-400' :
                          service.efficiency >= 200 ? 'text-orange-600 dark:text-orange-400' :
                          'text-red-600 dark:text-red-400'
                        }`}>
                          ¥{service.efficiency}
                        </span>
                      </td>
                      <td className="text-right py-2">{service.popularity}%</td>
                      <td className="text-right py-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          service.optimizationLevel === 'optimal' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-300' :
                          service.optimizationLevel === 'good' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' :
                          service.optimizationLevel === 'attention' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300' :
                          'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-300'
                        }`}>
                          {service.optimizationLevel === 'optimal' ? '最適' :
                           service.optimizationLevel === 'good' ? '良好' :
                           service.optimizationLevel === 'attention' ? '要注意' : '要改善'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </ErrorBoundary>
  )
}