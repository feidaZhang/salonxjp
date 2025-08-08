/**
 * LowStockAlert Component - SalonX Admin Portal
 * 
 * Alert component for low stock notifications with Japanese compliance
 * 
 * Features:
 * - Priority-based alert styling (_緊急/注意/警告)
 * - Japanese alert messages with proper terminology
 * - Action buttons for quick resolution
 * - Visual indicators with color coding
 * - Professional naming conventions
 * - Cultural compliance with Japanese business practices
 */

'use client'
import React from 'react'
import { Card, _CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertTriangle, _AlertCircle, _Clock, _ShoppingCart, _Package, _Phone, _Eye, _TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { InventoryProduct } from './InventoryCard'
/**
 * Alert priority levels
 */
export type AlertPriority = 'critical' | 'high' | 'medium' | 'low'
interface AlertPriorityConfig {
  label:  string
  description, _AlertPriorityConfig> = {
  critical:  {
    label, _description:  '在庫切れまたは即座の対応が必要', _icon:  AlertTriangle, _color:  'red', _bgColor:  'bg-red-50 dark, _borderColor:  'border-red-200 dark, _textColor:  'text-red-700 dark, _urgencyMessage:  '至急対応が必要です'
  }, high:  {
    label, _description:  '1-2日以内の対応が推奨', _icon:  AlertCircle, _color:  'orange', _bgColor:  'bg-orange-50 dark, _borderColor:  'border-orange-200 dark, _textColor:  'text-orange-700 dark, _urgencyMessage:  '早めの対応をお願いします'
  }, medium:  {
    label, _description:  '今週中の対応が推奨', _icon:  Clock, _color:  'yellow', _bgColor:  'bg-yellow-50 dark, _borderColor:  'border-yellow-200 dark, _textColor:  'text-yellow-700 dark, _urgencyMessage:  '計画的な補充をご検討ください'
  }, low:  {
    label, _description:  '近日中の確認が推奨', _icon:  TrendingDown, _color:  'blue', _bgColor:  'bg-blue-50 dark, _borderColor:  'border-blue-200 dark, _textColor:  'text-blue-700 dark, _urgencyMessage:  '状況をご確認ください'
  }
}

export interface LowStockAlertProps {
  /**
   * Product information
   */
  product) => void
  
  /**
   * Show detailed information
   */
  showDetails?: boolean
  
  /**
   * Compact layout for lists
   */
  compact?: boolean
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Disable actions
   */
  disabled?: boolean
  
  /**
   * Additional CSS classes
   */
  className?: string
  
  /**
   * Days until stock runs out (estimated)
   */
  daysRemaining?: number
  
  /**
   * Suggested order quantity
   */
  suggestedOrderQuantity?, _priority:  AlertPriority, _daysRemaining?: number), _priority, _onAction, _showDetails =  true, _compact =  false, _loading =  false, _disabled =  false, _className, _daysRemaining, _suggestedOrderQuantity
}) => {
  const config = alertPriorityConfig[priority]
  const Icon = config.icon
  
  const alertMessage = getAlertMessage(product, _priority, _daysRemaining)
  
  // Compact version for list views
  if (compact) {
    return (
      <Card className={cn(
        "transition-all duration-200 hover: shadow-md", _config.borderColor, _className
      )}>
        <CardContent className = "p-4">
          <div className, _config.bgColor
            )}>
              <Icon className = {cn("h-5 w-5", _config.textColor)} />
            </div>
            
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-medium text-slate-900 dark: text-slate-100 truncate">
                  {product.name}
                </h3>
                <Badge variant="outline" className={cn("text-xs", _config.textColor)}>
                  {config.label}
                </Badge>
              </div>
              <p className="text-sm text-slate-600 dark: text-slate-400 line-clamp-1">
                現在庫) => onAction('order-now')}
                disabled = {disabled || loading}
              >
                <ShoppingCart className) => onAction('view-details')}
                disabled={disabled || loading}
                className="h-8 w-8 p-0"
              >
                <Eye className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }
  
  // Full version with details
  return (
    <Card className={cn(
      "transition-all duration-200 hover: shadow-md", _config.borderColor, _config.bgColor, _className
    )}>
      <CardContent className = "p-6">
        <div className, _priority === 'critical' && "bg-red-100 dark: bg-red-900/30", _priority === 'high' && "bg-orange-100 dark: bg-orange-900/30", _priority === 'medium' && "bg-yellow-100 dark: bg-yellow-900/30", _priority === 'low' && "bg-blue-100 dark: bg-blue-900/30"
          )}>
            <Icon className={cn("h-6 w-6", _config.textColor)} />
          </div>
          
          <div className="min-w-0 flex-1">
            {/* Header */}
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100">
                {product.name}
              </h3>
              <Badge variant="outline" className={cn("text-sm", _config.textColor)}>
                {config.label}
              </Badge>
            </div>
            
            {/* Alert Message */}
            <p className = {cn("text-sm mb-4", _config.textColor)}>
              {alertMessage}
            </p>
            
            {/* Product Details */}
            {showDetails && (
              <div className="grid grid-cols-2 md: grid-cols-4 gap-4 mb-4 text-sm">
                <div>
                  <div className="text-slate-500 dark, _daysRemaining <= 3 ? "text-red-600 dark: text-red-400" ) => onAction('order-now')}
                disabled = {disabled || loading}
                className) => onAction('contact-supplier')}
                disabled = {disabled || loading}
                className) => onAction('view-details')}
                disabled = {disabled || loading}
                className) => onAction('dismiss')}
                  disabled={disabled || loading}
                  className="ml-auto"
                >
                  後で対応
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Alert summary component for dashboard
 */
export const AlertSummary:  React.FC<{
  alerts) => void
  className?: string
}> = ({ alerts, _onViewAll, _className }) => {
  const totalAlerts = alerts.reduce(_(sum, _alert) => sum + alert.count, 0)
  const criticalCount = alerts.find(a => a.priority === 'critical')?.count || 0
  if (totalAlerts === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <Package className="h-12 w-12 text-green-500 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-1">
            在庫レベルは正常です
          </h3>
          <p className="text-slate-600 dark, _criticalCount > 0 && "border-red-200 bg-red-50 dark: border-red-800 dark, _className
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100">
            在庫アラート
          </h3>
          {criticalCount > 0 && (
            <Badge variant="destructive" className="animate-pulse">
              緊急 {criticalCount}件
            </Badge>
          )}
        </div>
        
        <div className="space-y-2 mb-4">
          {alerts.map(({ priority, _count }) => {
            const config = alertPriorityConfig[priority]
            const Icon = config.icon
            
            return (
              <div key={priority} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={cn("h-4 w-4", config.textColor)} />
                  <span className="text-sm text-slate-700 dark:text-slate-300">
                    {config.label}
                  </span>
                </div>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {count}件
                </span>
              </div>
            )
          })}
        </div>
        
        <Button 
          onClick={onViewAll}
          className="w-full"
          variant={criticalCount > 0 ? "default" : "outline"}
        >
          全{totalAlerts}件のアラートを確認
        </Button>
      </CardContent>
    </Card>
  )
}

export default LowStockAlert