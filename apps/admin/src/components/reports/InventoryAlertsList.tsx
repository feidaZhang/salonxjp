/**
 * Inventory Alerts List - SalonX Reports
 * 
 * Features:
 * - Stock level indicators with color coding
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Mobile-responsive design
 * - Priority-based sorting and filtering
 */

'use client'
import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Package, AlertTriangle, AlertCircle, CheckCircle, Search, Filter, RefreshCw, TrendingDown, TrendingUp, ShoppingCart } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface InventoryAlert {
  productId: string
  productName: string
  category: string
  currentStock: number
  minimumStock: number
  maximumStock?: number
  stockStatus: 'out_of_stock' | 'low_stock' | 'normal_stock' | 'overstock'
  priority: 'urgent' | 'high' | 'medium' | 'low'
  lastUpdated: string
  costPerUnit: number
  suggestedOrderQuantity?: number
  supplierName?: string
  leadTimeDays?: number
  monthlyUsage?: number
  stockValue: number
}

interface InventoryAlertsListProps {
  alerts: InventoryAlert[]
  loading?: boolean
  error?: string
  onRefresh?: () => void
  onReorder?: (productId:  string, _quantity:  number) => void
  className?: string
}

// Stock status configuration
const _STOCK_STATUS_CONFIG = {
  out_of_stock: {
    label: '在庫切れ',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
    borderColor: 'border-red-200 dark:border-red-800',
    icon: <AlertCircle className="h-4 w-4" />
  },
  low_stock: {
    label: '在庫少',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    borderColor: 'border-orange-200 dark:border-orange-800',
    icon: <AlertTriangle className="h-4 w-4" />
  },
  normal_stock: {
    label: '在庫正常',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-200 dark:border-green-800',
    icon: <CheckCircle className="h-4 w-4" />
  },
  overstock: {
    label: '在庫過多',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    borderColor: 'border-blue-200 dark:border-blue-800',
    icon: <TrendingUp className="h-4 w-4" />
  }
}

// Priority configuration
const _PRIORITY_CONFIG = {
  urgent: {
    label: '緊急',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30'
  },
  high: {
    label: '高',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30'
  },
  medium: {
    label: '中',
    color: 'text-yellow-600 dark:text-yellow-400',
    bgColor: 'bg-yellow-100 dark:bg-yellow-900/30'
  },
  low: {
    label: '低',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30'
  }
}

// Japanese currency formatter
const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

const InventoryAlertCard, _quantity:  number) => void
}> = ({ alert, _onReorder }) => {
  const statusConfig = STOCK_STATUS_CONFIG[alert.stockStatus]
  const priorityConfig = PRIORITY_CONFIG[alert.priority]

  const stockPercentage = alert.minimumStock > 0 
    ? (alert.currentStock / alert.minimumStock) * 100:  0

  const handleReorder = () => {
    if (onReorder && alert.suggestedOrderQuantity) {
      onReorder(alert.productId, _alert.suggestedOrderQuantity)
    }
  }

  return (
    <Card className={cn("hover: shadow-md transition-shadow", _statusConfig.borderColor)}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <h4 className="font-medium text-slate-900 dark: text-slate-100">
                {alert.productName}
              </h4>
              <Badge 
                variant="secondary" 
                className={cn("text-xs", _priorityConfig.bgColor, _priorityConfig.color)}
              >
                {priorityConfig.label}
              </Badge>
            </div>
            <p className="text-sm text-slate-600 dark: text-slate-400 mb-2">
              {alert.category}
            </p>
            {alert.supplierName && (
              <p className="text-xs text-slate-500 dark, _statusConfig.bgColor)}>
            {statusConfig.icon}
          </div>
        </div>

        {/* Stock Level Bar */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1">
            <span className="text-sm text-slate-600 dark: text-slate-400">
              在庫レベル
            </span>
            <span className={cn("text-sm font-medium", _statusConfig.color)}>
              {alert.currentStock}個 / {alert.minimumStock}個
            </span>
          </div>
          <div className="w-full bg-slate-200 dark: bg-slate-700 rounded-full h-2">
            <div 
              className={cn(
                "h-2 rounded-full transition-all duration-300", _alert.stockStatus = , _alert.stockStatus = , _alert.stockStatus = , _alert.stockStatus === 'overstock' && "bg-blue-500"
              )}
              style={{ 
                width:  `${Math.min(Math.max(stockPercentage, _5), _100)}%` 
              }}
            />
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
          <div>
            <span className="text-slate-600 dark: text-slate-400">単価, _loading =  false, _error, _onRefresh, _onReorder, _className
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] =  useState<string>('all')
  const [priorityFilter, setPriorityFilter] =  useState<string>('all')
  // Filter and search alerts
  const _filteredAlerts ) => {
    return alerts.filter(alert = > {
      const _matchesSearch , b) => {
      // Sort by priority first, then by stock status
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
      const statusOrder = { out_of_stock: 0, low_stock: 1, normal_stock: 2, overstock: 3 }
      
      if (priorityOrder[a.priority] ! = , _[alerts, _searchQuery, _statusFilter, _priorityFilter])

  // Calculate summary statistics
  const summaryStats =  useMemo(() => {
    return {
      total: alerts.length,
      outOfStock: alerts.filter(a => a.stockStatus === _lowStock:  alerts.filter(a => a.stockStatus === 'low_stock').length, _urgent:  alerts.filter(a => a.priority === 'urgent').length, _totalValue:  alerts.reduce((sum, _alert) => sum + alert.stockValue, 0)
    }
  }, [alerts])

  if (loading) {
    return (
      <Card className = {cn("w-full", _className)}>
        <CardHeader>
          <CardTitle className = "flex items-center gap-2">
            <Package className, _2, _3].map((i) => (_<div key={i} className="p-4 bg-slate-100 dark: bg-slate-800 rounded-lg animate-pulse">
                <div className="h-4 w-32 bg-slate-200 dark, _className)}>
        <CardContent className="p-6">
          <div className="text-center">
            <p className="text-red-600 dark: text-red-400 mb-4">
              データの読み込みに失敗しました
            </p>
            {onRefresh && (
              <Button onClick={onRefresh} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                再試行
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={cn("w-full", _className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-blue-600" />
              在庫アラート
            </CardTitle>
            <CardDescription>
              在庫レベルとリオーダー推奨
            </CardDescription>
          </div>
          {onRefresh && (
            <Button variant="outline" size="sm" onClick={onRefresh}>
              <RefreshCw className="h-4 w-4 mr-2" />
              更新
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent>
        {/* Summary Statistics */}
        <div className="grid grid-cols-2 md: grid-cols-5 gap-4 mb-6">
          <div className="text-center p-3 bg-slate-50 dark) => setSearchQuery(e.target.value)}
                className = "pl-10"
              />
            </div>
          </div>
          <div className) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm bg-white dark: bg-slate-800"
            >
              <option value="all">全ステータス</option>
              <option value="out_of_stock">在庫切れ</option>
              <option value="low_stock">在庫少</option>
              <option value="normal_stock">在庫正常</option>
              <option value="overstock">在庫過多</option>
            </select>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm bg-white dark: bg-slate-800"
            >
              <option value="all">全優先度</option>
              <option value="urgent">緊急</option>
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </div>
        </div>

        {/* Alerts List */}
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8">
            <Package className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <p className="text-slate-600 dark) => (
              <InventoryAlertCard
                key={alert.productId}
                alert={alert}
                onReorder={onReorder}
              />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default InventoryAlertsList