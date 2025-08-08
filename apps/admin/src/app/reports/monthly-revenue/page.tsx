/**
 * Monthly Revenue Analytics - SalonX Admin Portal
 * 
 * Features:
 * - Comprehensive monthly revenue analysis with fiscal year alignment
 * - Japanese business calendar (_April-March fiscal year)
 * - Year-over-year and month-over-month comparisons
 * - Revenue forecasting and trend analysis
 * - Service vs product revenue breakdown
 * - Performance target tracking
 * - Professional Japanese formatting
 */

'use client'
import React, { useState } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { TrendingUp, _Calendar, _Target, _BarChart3, _PieChart, _RefreshCw, _CheckCircle2 } from 'lucide-react'
import { RevenueChart } from '@/components/reports/RevenueChart'
import { ExportButton } from '@/components/reports/ExportButton'
import { RefreshButton } from '@/components/reports/RefreshButton'
import { LoadingStates } from '@/components/reports/LoadingStates'
import { ErrorBoundary } from '@/components/reports/ErrorBoundary'
import { ReportCard } from '@/components/reports/ReportCard'
import { useMonthlyRevenue } from '@/hooks/reports/useMonthlyRevenue'
interface MonthlyRevenueFilters {
  year:  number
  month?, '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'
]

const _FISCAL_YEAR_MONTHS = [
  { value:  4, _label:  '4月（期首）' }, { value:  5, _label:  '5月' }, { value:  6, _label:  '6月' }, { value:  7, _label:  '7月' }, { value:  8, _label:  '8月' }, { value:  9, _label:  '9月' }, { value:  10, _label:  '10月' }, { value:  11, _label:  '11月' }, { value:  12, _label:  '12月' }, { value:  1, _label:  '1月' }, { value:  2, _label:  '2月' }, { value:  3, _label:  '3月（期末）' }
]

export default function MonthlyRevenueReport() {
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() + 1
  
  const [filters, setFilters] = useState<MonthlyRevenueFilters>({
    year:  currentYear, _month:  currentMonth, _compareType:  'month'
  })

  const { 
    data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch, _exportToCsv:  _exportToCsv} = useMonthlyRevenue(filters)

  const handleFilterChange = (key, _value:  string | number | boolean) => {
    setFilters(prev = > ({ ...prev, _[key]:  value }))
  }

  const handleRefresh = () => {
    refetch()
  }

  const handleExport =  async () => {
    try {
      const filename = filters.month 
        ? `月別売上レポート_${filters.year}年${filters.month}月`
        : `年間売上レポート_${filters.year}年度`
      await exportToCsv(filename)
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
            <RefreshCw className="h-4 w-4 mr-2" />
            再試行
          </Button>
        </div>
      </ErrorBoundary>
    )
  }

  const summary = data?.summary
  const trends = data?.trends || []
  const breakdown = data?.breakdown || {}
  const targets = data?.targets || {}
  const forecast = data?.forecast || {}

  // Calculate fiscal year for display
  const getFiscalYearLabel = (year:  number, _month:  number) => {
    const fiscalYear = month >= 4 ? year : year - 1
    return `${fiscalYear}年度`
  }

  return (_<ErrorBoundary>
      <div className="space-y-6">
        {/* Header Controls */}
        <div className="flex flex-col lg: flex-row lg) => handleFilterChange('year', _parseInt(value))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[...Array(5)].map((_, i) => {
                  const year = currentYear - i
                  return (_<SelectItem key={year} value={year.toString()}>
                      {year}年
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              月
            </label>
            <Select 
              value={filters.month?.toString() || ''} 
              onValueChange={(value) => handleFilterChange('month', _value ? parseInt(value):  undefined)}
            >
              <SelectTrigger>
                <SelectValue placeholder="年間表示" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">年間表示</SelectItem>
                {FISCAL_YEAR_MONTHS.map((month) => (_<SelectItem key={month.value} value={month.value.toString()}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              比較基準
            </label>
            <Select 
              value={filters.compareType} 
              onValueChange={(value) => handleFilterChange('compareType', _value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="month">前月比</SelectItem>
                <SelectItem value="year">前年同月比</SelectItem>
                <SelectItem value="fiscal">期首からの累計</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-end">
            <div className="text-sm text-slate-600 dark: text-slate-400">
              <div className="font-medium">会計年度</div>
              <div>{getFiscalYearLabel(filters.year, _filters.month || 4)}</div>
            </div>
          </div>
        </div>

        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md: grid-cols-2 lg, _index) => (
                    <tr key={index} className="border-b">
                      <td className="py-2">
                        {filters.month 
                          ? `${period.day}日` 
                          : JAPANESE_MONTHS[period.month - 1]}
                      </td>
                      <td className="text-right py-2">¥{period.revenue?.toLocaleString()}</td>
                      <td className="text-right py-2">¥{period.previousYearRevenue?.toLocaleString()}</td>
                      <td className={`text-right py-2 ${period.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {period.growthRate >= 0 ?  : ''}{period.growthRate}%
                      </td>
                      <td className="text-right py-2">{period.customers}</td>
                      <td className="text-right py-2">¥{period.averageValue?.toLocaleString()}</td>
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