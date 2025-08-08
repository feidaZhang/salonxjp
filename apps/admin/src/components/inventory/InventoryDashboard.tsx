/**
 * InventoryDashboard Component - SalonX Admin Portal
 * 
 * Dashboard overview for inventory management with Japanese compliance
 * 
 * Features:
 * - Key inventory metrics with visual indicators
 * - Stock level distribution charts
 * - Critical alerts summary
 * - Recent activity timeline
 * - Professional naming conventions
 * - Cultural compliance with Japanese inventory terminology
 */

'use client'
import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, AlertTriangle, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Clock, BarChart3, Activity, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { AlertSummary } from './LowStockAlert'
import { CircularStockIndicator } from './StockLevelIndicator'
/**
 * Dashboard metrics interface
 */
export interface InventoryDashboardProps {
  /**
   * Total number of products
   */
  totalProducts: number
  
  /**
   * Number of critical alerts
   */
  criticalAlerts: number
  
  /**
   * Number of low stock alerts
   */
  lowStockAlerts: number
  
  /**
   * Total inventory value in yen
   */
  totalValue: number
  
  /**
   * Recent movements data
   */
  recentMovements?: Array<{
    id: string
    productName: string
    type: 'purchase' | 'sale' | 'adjustment' | 'damage'
    quantity: number
    timestamp: string
    user: string
  }>
  
  /**
   * Stock distribution data
   */
  stockDistribution?: {
    critical: number
    low: number
    normal: number
    overstock: number
  }
  
  /**
   * Performance metrics
   */
  metrics?: {
    turnoverRate: number
    averageStockDays: number
    monthlyConsumption: number
    topMovingProducts: Array<{
      name: string
      quantity: number
    }>
  }
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Action handlers
   */
  onViewAlerts?: () => void
  onViewAllProducts?: () => void
  onAddProduct?: () => void
  onViewReports?: () => void
}

/**
 * Metric card component
 */
const MetricCard: React.FC<{
  title: string
  value: string | number
  icon: React.ComponentType<{ className?: string }>
  color: 'green' | 'red' | 'blue' | 'orange' | 'purple'
  trend?: number
  trendLabel?: string
  onClick?: () => void
}> = ({ title, _value, _icon:  Icon, _color, _trend, _trendLabel, _onClick }) => {
  const colorClasses = {
    green: {
      bg: 'bg-green-50 dark:bg-green-900/20',
      text: 'text-green-700 dark:text-green-400',
      border: 'border-green-200 dark:border-green-800'
    },
    red: {
      bg: 'bg-red-50 dark:bg-red-900/20',
      text: 'text-red-700 dark:text-red-400',
      border: 'border-red-200 dark:border-red-800'
    },
    blue: {
      bg: 'bg-blue-50 dark:bg-blue-900/20',
      text: 'text-blue-700 dark:text-blue-400',
      border: 'border-blue-200 dark:border-blue-800'
    },
    orange: {
      bg: 'bg-orange-50 dark:bg-orange-900/20',
      text: 'text-orange-700 dark:text-orange-400',
      border: 'border-orange-200 dark:border-orange-800'
    },
    purple: {
      bg: 'bg-purple-50 dark:bg-purple-900/20',
      text: 'text-purple-700 dark:text-purple-400',
      border: 'border-purple-200 dark:border-purple-800'
    }
  }
  
  const classes = colorClasses[color]
  
  return (_<Card 
      className={cn(
        "transition-all duration-200 hover: shadow-md", _onClick && "cursor-pointer hover: shadow-lg", _color === 'red' && "border-red-200 dark: border-red-800"
      )}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-slate-600 dark, _classes.bg
          )}>
            <Icon className = {cn("h-6 w-6", _classes.text)} />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Recent activity item component
 */
const ActivityItem:  React.FC<{
  movement) => {
  const typeConfig = {
    purchase: {
      label: '仕入れ',
      icon: ShoppingCart,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-900/20'
    },
    sale: {
      label: '販売',
      icon: Package,
      color: 'text-green-600 dark:text-green-400',
      bg: 'bg-green-50 dark:bg-green-900/20'
    },
    adjustment: {
      label: '調整',
      icon: BarChart3,
      color: 'text-orange-600 dark:text-orange-400',
      bg: 'bg-orange-50 dark:bg-orange-900/20'
    },
    damage: {
      label: '破損',
      icon: AlertTriangle,
      color: 'text-red-600 dark:text-red-400',
      bg: 'bg-red-50 dark:bg-red-900/20'
    }
  }
  
  const config = typeConfig[movement.type]
  const Icon = config.icon
  
  return (_<div className="flex items-center gap-3 p-3 hover: bg-slate-50 dark, _config.bg)}>
        <Icon className = {cn("h-4 w-4", _config.color)} />
      </div>
      
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-sm font-medium text-slate-900 dark: text-slate-100 truncate">
            {movement.productName}
          </p>
          <Badge variant="outline" className={config.color}>
            {config.label}
          </Badge>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500 dark, _criticalAlerts, _lowStockAlerts, _totalValue, _recentMovements =  [], _stockDistribution = { critical:  0, _low:  0, _normal:  0, _overstock:  0 }, _metrics, _loading =  false, _onViewAlerts, _onViewAllProducts, _onAddProduct, _onViewReports
}) => {
  const totalAlerts = criticalAlerts + lowStockAlerts
  
  // Calculate stock distribution percentages
  const totalStockItems = Object.values(stockDistribution).reduce((sum, _count) => sum + count, 0) || 1
  const distributionPercentages = {
    critical: (stockDistribution.critical / totalStockItems) * 100, _low:  (stockDistribution.low / totalStockItems) * 100, _normal:  (stockDistribution.normal / totalStockItems) * 100, _overstock:  (stockDistribution.overstock / totalStockItems) * 100
  }
  
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md, _i) => (_<Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-16 bg-slate-200 dark: bg-slate-700 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md, _count:  criticalAlerts }, { priority:  'high', _count:  lowStockAlerts }, { priority:  'medium', _count:  0 }, { priority:  'low', _count:  0 }
          ]}
          onViewAll={onViewAlerts || (() => {})}
        />
      </div>
      
      {/* Recent Activity and Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Movements */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              最近の在庫変動
            </CardTitle>
            <CardDescription>
              直近の入出庫履歴
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentMovements.length > 0 ? (_<div className = "space-y-1">
                {recentMovements.slice(0, _5).map((movement) => (_<ActivityItem key={movement.id} movement={movement} />
                ))}
                {recentMovements.length > 5 && (
                  <div className="text-center pt-2">
                    <Button variant="ghost" size="sm">
                      さらに表示
                    </Button>
                  </div>
                )}
              </div>
            ):  (
              <div className="text-center py-8 text-slate-500 dark, _5).map((product, _index) => (
                  <div key={product.name} className="flex items-center gap-3">
                    <div className="flex items-center justify-center h-6 w-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold">
                      {index + 1}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {product.name}
                      </p>
                    </div>
                    <Badge variant="outline">
                      {product.quantity}個
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <BarChart3 className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>データを収集中です</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>クイックアクション</CardTitle>
          <CardDescription>
            よく使用する機能への素早いアクセス
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button onClick={onAddProduct}>
              <Plus className="h-4 w-4 mr-2" />
              新商品追加
            </Button>
            <Button variant="outline" onClick={onViewAlerts}>
              <AlertTriangle className="h-4 w-4 mr-2" />
              アラート確認
            </Button>
            <Button variant="outline" onClick={onViewReports}>
              <BarChart3 className="h-4 w-4 mr-2" />
              在庫レポート
            </Button>
            <Button variant="outline">
              <ShoppingCart className="h-4 w-4 mr-2" />
              一括発注
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default InventoryDashboard