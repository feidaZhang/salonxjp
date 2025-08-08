/**
 * Inventory Analytics Report - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive inventory analysis with Japanese status messages
 * - Real-time stock alerts with priority classification
 * - Turnover analysis and velocity tracking
 * - Reorder recommendations with smart suggestions
 * - Financial impact assessment
 * - Seasonal trend analysis
 * - Dead stock identification
 */

'use client'
import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Package, AlertTriangle, TrendingUp, TrendingDown, Clock, DollarSign, ShoppingCart, Zap, XCircle, CheckCircle2, Target } from 'lucide-react'
import { InventoryAlertsList } from '@/components/reports/InventoryAlertsList'
import { DateRangeSelector } from '@/components/reports/DateRangeSelector'
import { ExportButton } from '@/components/reports/ExportButton'
import { RefreshButton } from '@/components/reports/RefreshButton'
import { LoadingStates } from '@/components/reports/LoadingStates'
import { ErrorBoundary } from '@/components/reports/ErrorBoundary'
import { ReportCard } from '@/components/reports/ReportCard'
import { useInventoryReport } from '@/hooks/reports/useInventoryReport'
interface InventoryFilters {
  startDate: string
  endDate: string
  category?: string
  status?: 'all' | 'critical' | 'low' | 'normal' | 'overstock'
  sortBy: 'name' | 'status' | 'turnover' | 'value' | 'alert'
  showAlertsOnly: boolean
}

const _INVENTORY_CATEGORIES = [
  { value: 'all', label: '全ての商品' },
  { value: 'shampoo', label: 'シャンプー' },
  { value: 'treatment', label: 'トリートメント' },
  { value: 'color', label: 'カラー剤' },
  { value: 'styling', label: 'スタイリング剤' },
  { value: 'tools', label: 'ツール・器具' },
  { value: 'retail', label: '小売商品' }
]

const _STOCK_STATUS = [
  { value: 'all', label: '全てのステータス', color: 'slate' },
  { value: 'critical', label: '緊急（在庫切れ）', color: 'red' },
  { value: 'low', label: '注意（在庫少）', color: 'orange' },
  { value: 'normal', label: '正常', color: 'green' },
  { value: 'overstock', label: '過剰在庫', color: 'blue' }
]

const _SORT_OPTIONS = [
  { value: 'name', label: '商品名順' },
  { value: 'status', label: 'ステータス順' },
  { value: 'turnover', label: '回転率順' },
  { value: 'value', label: '在庫金額順' },
  { value: 'alert', label: 'アラート順' }
]

export default function InventoryReport() {
  const [filters, setFilters] = useState<InventoryFilters>({
    startDate:  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], _endDate:  new Date().toISOString().split('T')[0], _sortBy:  'alert', _showAlertsOnly:  false
  })

  const { 
    data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _exportToCsv:  _exportToCsv} = useInventoryReport(filters)

  const handleFilterChange = (key, _value:  unknown) => {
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
      const categoryLabel = INVENTORY_CATEGORIES.find(c => c.value === filters.category)?.label || '全て'
      const statusLabel = STOCK_STATUS.find(s => s.value === filters.status)?.label || '全て'
      await exportToCsv(`在庫分析レポート_${categoryLabel}_${statusLabel}_${filters.startDate}_${filters.endDate}`)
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
  const inventory = data?.inventory || []
  const alerts = data?.alerts || []
  const turnoverAnalysis = data?.turnoverAnalysis || {}
  const recommendations = data?.recommendations || []
  const trends = data?.trends || []

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col lg: flex-row lg) => handleFilterChange('showAlertsOnly', _!filters.showAlertsOnly)}
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              アラートのみ表示
            </Button>
            <RefreshButton onRefresh={handleRefresh} loading={isLoading} />
            <ExportButton onExport={handleExport} loading={isLoading} />
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md: grid-cols-5 gap-4">
          <div className="md) => handleFilterChange('category', _value === 'all' ? undefined:  value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {INVENTORY_CATEGORIES.map((category) => (_<SelectItem key={category.value} value={category.value}>
                    {category.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              ステータス
            </label>
            <Select 
              value={filters.status || 'all'} 
              onValueChange={(value) => handleFilterChange('status', _value === 'all' ? undefined:  value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STOCK_STATUS.map((status) => (_<SelectItem key={status.value} value={status.value}>
                    {status.label}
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
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md: grid-cols-2 lg, _10)} />
              {alerts.length > 10 && (
                <div className = "mt-4 text-center">
                  <Button 
                    variant) => handleFilterChange('showAlertsOnly', _true)}
                  >
                    全{alerts.length}件のアラートを表示
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Inventory Turnover Analysis */}
        <div className="grid grid-cols-1 lg: grid-cols-2 gap-6">
          {/* Turnover Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                回転率別分析
              </CardTitle>
              <CardDescription>
                商品の動きの良さによる分類
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-green-50 dark, _index) => (_<div key={index} className={`p-4 rounded-lg border-l-4 ${
                    rec.priority === 'high' ? 'border-l-red-500 bg-red-50 dark: bg-red-900/20' , _index) => (_<tr key={index} className="border-b">
                      <td className="py-2">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-slate-600 dark: text-slate-400">
                          {item.category} • {item.sku}
                        </div>
                      </td>
                      <td className="text-right py-2">
                        <div className="font-medium">{item.currentStock}</div>
                        <div className="text-xs text-slate-600 dark, _index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">{trend.period}</td>
                      <td className="text-right py-2">¥{trend.totalValue?.toLocaleString()}</td>
                      <td className="text-right py-2">¥{trend.consumption?.toLocaleString()}</td>
                      <td className="text-right py-2">¥{trend.purchased?.toLocaleString()}</td>
                      <td className="text-right py-2">{trend.turnoverRate}回/月</td>
                      <td className="text-right py-2">
                        <span className={`${
                          trend.alertCount > 5 ? 'text-red-600 dark:text-red-400' :
                          trend.alertCount > 0 ? 'text-orange-600 dark:text-orange-400' :
                          'text-green-600 dark:text-green-400'
                        }`}>
                          {trend.alertCount}件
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