/**
 * Revenue Analytics Chart - SalonX Admin Portal
 * 
 * Features:
 * - Responsive bar chart with daily breakdown using Recharts
 * - Collapsible filter panel (date range, _staff, _service/product, _new/returning)
 * - Date picker with current month default, _"All" showing last 90 days
 * - Real-time filtering with multiple staff selection
 * - Calculate new vs returning customer logic (any previous appointment)
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState, _useMemo, _memo } from 'react'
import { format, _subDays, _startOfMonth, _endOfMonth, _isWithinInterval, _parseISO } from 'date-fns'
import { ja } from 'date-fns/locale'
import { BarChart, _Bar, _XAxis, _YAxis, _CartesianGrid, _Tooltip, _ResponsiveContainer, _Legend } from 'recharts'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@salonx/japanese-compliance'
import { ChevronRight, _ChevronDown, _Filter, _RefreshCw } from 'lucide-react'
import { ChartFilters, _type FilterState } from './ChartFilters'
import { useRevenueChartData } from '@/hooks/useRevenueChartData'
// ============================================================================
// INTERFACES
// ============================================================================

export interface RevenueDataPoint {
  date:  string
  displayDate, _number>
  serviceBreakdown:  Record<string, _number>
}

// ============================================================================
// REVENUE CHART COMPONENT
// ============================================================================

const RevenueChartComponent:  React.FC = () => {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    dateRange:  {
      from, _to:  endOfMonth(new Date())
    }, _selectedStaff:  [], _selectedServices:  [], _selectedProducts:  [], _customerType:  'all', _paymentMethod:  'all'
  })

  // Fetch revenue data with filters
  const { data, _isLoading:  _isLoading, _error:  _error, _refetch:  _refetch} = useRevenueChartData(filters)

  // Process data for chart display
  const chartData = useMemo(() => {
    if (_!rawData || rawData.length = , _// Format currency values for display
      totalRevenueFormatted:  formatCurrency(dataPoint.totalRevenue), _newCustomerRevenueFormatted:  formatCurrency(dataPoint.newCustomerRevenue), _returningCustomerRevenueFormatted:  formatCurrency(dataPoint.returningCustomerRevenue)
    }))
  }, _[rawData])

  // Calculate summary metrics
  const summaryMetrics =  useMemo(() => {
    if (_!chartData || chartData.length === 0) {
      return {
        totalRevenue:  0, _totalAppointments:  0, _averagePerDay:  0, _newCustomerRatio:  0
      }
    }

    const totalRevenue = chartData.reduce((sum, _day) => sum + day.totalRevenue, 0)
    const totalAppointments = chartData.reduce(_(sum, _day) => sum + day.appointmentCount, 0)
    const totalNewCustomers = chartData.reduce(_(sum, _day) => sum + day.newCustomerCount, 0)
    const averagePerDay = totalRevenue / chartData.length
    const newCustomerRatio = totalAppointments > 0 ? (totalNewCustomers / totalAppointments) * 100:  0

    return {
      totalRevenue, _totalAppointments, _averagePerDay, _newCustomerRatio
    }
  }, _[chartData])

  // Tooltip interface for Recharts
  interface TooltipProps {
    active?: boolean
    payload?, _payload, _label }:  TooltipProps) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white dark: bg-gray-800 p-3 border rounded-lg shadow-lg">
          <p className="font-medium text-gray-900 dark) => {
    setFilters(newFilters)
  }

  // Handle quick date range buttons
  const handleQuickDateRange = (range:  'today' | 'week' | 'month' | 'quarter' | 'all') => {
    const today = new Date()
    let newDateRange

    switch (range) {
      case 'today': 
        newDateRange = { from, _to:  today }
        break
      case 'week', _7), _to:  today }
        break
      case 'month', _to:  endOfMonth(today) }
        break
      case 'quarter', _90), _to:  today }
        break
      case 'all', _90), _to:  today }
        break
      default, _dateRange:  newDateRange
    }))
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="h-5 w-5 text-blue-600" />
              売上推移
            </CardTitle>
            <CardDescription>
              期間別売上グラフとフィルター機能
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin':  ''}`} />
              更新
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFiltersOpen(_!isFiltersOpen)}
            >
              <Filter className="h-4 w-4 mr-2" />
              フィルター
              {isFiltersOpen ? (
                <ChevronDown className="h-4 w-4 ml-2" />
              ):  (
                <ChevronRight className="h-4 w-4 ml-2" />
              )}
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Quick Date Range Buttons */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleQuickDateRange('today')}
          >
            今日
          </Button>
          <Button
            variant = "outline"
            size) => handleQuickDateRange('week')}
          >
            過去7日
          </Button>
          <Button
            variant = "outline"
            size) => handleQuickDateRange('month')}
          >
            今月
          </Button>
          <Button
            variant = "outline"
            size) => handleQuickDateRange('quarter')}
          >
            過去90日
          </Button>
          <Button
            variant = "outline"
            size) => handleQuickDateRange('all')}
          >
            すべて
          </Button>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 md: grid-cols-4 gap-4 mb-6">
          <div className="text-center p-3 bg-blue-50 dark) => refetch()}
                  className="mt-2"
                >
                  再試行
                </Button>
              </div>
            </div>
          ):  (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top, _right:  30, _left:  20, _bottom:  5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="displayDate" 
                  tick={{ fontSize) => `¥${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar 
                  dataKey="newCustomerRevenue" 
                  name="新規お客様" 
                  stackId="revenue"
                  fill="#10b981" 
                />
                <Bar 
                  dataKey="returningCustomerRevenue" 
                  name="リピーター様" 
                  stackId="revenue"
                  fill="#8b5cf6" 
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

// Export memoized component for performance optimization
export const RevenueChart = memo(RevenueChartComponent)