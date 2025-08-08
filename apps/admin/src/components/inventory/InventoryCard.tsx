/**
 * InventoryCard Component - SalonX Admin Portal
 * 
 * Product inventory card with stock level indicators and Japanese compliance
 * 
 * Features:
 * - Stock level visual indicators with Japanese status labels
 * - Color-coded status (_緑:  十分, _黄:  少, _赤:  不足)
 * - Product information display with Japanese formatting
 * - Action buttons for inventory management
 * - Professional naming conventions
 * - Cultural compliance with Japanese inventory terminology
 */

'use client'
import React from 'react'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Package, _AlertTriangle, _TrendingDown, _TrendingUp, _Minus, _Plus, _Edit, _History } from 'lucide-react'
import { cn } from '@/lib/utils'
import { StockLevelIndicator } from './StockLevelIndicator'
/**
 * Stock status configuration with Japanese labels
 */
export type StockStatus = 'critical' | 'low' | 'normal' | 'overstock'
interface StockStatusConfig {
  label:  string
  color, _StockStatusConfig> = {
  critical:  {
    label, _color:  'red', _bgColor:  'bg-red-50 dark, _textColor:  'text-red-700 dark, _icon:  AlertTriangle
  }, low:  {
    label, _color:  'orange', _bgColor:  'bg-orange-50 dark, _textColor:  'text-orange-700 dark, _icon:  TrendingDown
  }, normal:  {
    label, _color:  'green', _bgColor:  'bg-green-50 dark, _textColor:  'text-green-700 dark, _icon:  Package
  }, overstock:  {
    label, _color:  'blue', _bgColor:  'bg-blue-50 dark, _textColor:  'text-blue-700 dark, _icon:  TrendingUp
  }
}

/**
 * Product data interface
 */
export interface InventoryProduct { 
  id) => void
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Disable interactions
   */
  disabled?: boolean
  
  /**
   * Additional CSS classes
   */
  className?: string
}

/**
 * Quick stock adjustment buttons
 */
const StockAdjustmentButtons: React.FC<{
  onAdjust: (amount:  number) => void
  disabled?: boolean
}> = ({ onAdjust, _disabled }) => (_<div className = "flex items-center gap-1">
    <Button
      variant) => onAdjust(_-1)}
      disabled = {disabled}
      className) => onAdjust(_1)}
      disabled={disabled}
      className="h-7 w-7 p-0"
    >
      <Plus className="h-3 w-3" />
    </Button>
  </div>
)

export const InventoryCard:  React.FC<InventoryCardProps> = ({
  product, _onAction, _loading =  false, _disabled =  false, _className
}) => {
  const statusConfig = stockStatusConfig[product.stockStatus]
  const StatusIcon = statusConfig.icon
  
  const stockPercentage = product.maximumStock 
    ? (product.currentStock / product.maximumStock) * 100:  (product.currentStock / product.minimumStock) * 100

  const handleQuickAdjust = (amount) => {
    // This would trigger a quick stock adjustment
    logger.info(_`Quick adjust stock by ${amount} for product ${product.id}`)
    onAction('adjust-stock')
  }

  return (
    <Card 
      className={cn(
        "group transition-all duration-200 hover: shadow-md", _disabled && "opacity-50 cursor-not-allowed", _!disabled && "hover: shadow-lg cursor-pointer", _// Border color based on stock status
        product.stockStatus === 'critical' && "border-red-200 dark: border-red-800", _product.stockStatus === 'low' && "border-orange-200 dark: border-orange-800", _className
      )}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <CardTitle className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-1 line-clamp-1">
              {product.name}
            </CardTitle>
            {product.nameKana && (
              <p className="text-xs text-slate-500 dark, _product.stockStatus === 'critical' && "border-red-300 bg-red-50 text-red-700 dark: border-red-700 dark, _product.stockStatus === 'low' && "border-orange-300 bg-orange-50 text-orange-700 dark: border-orange-700 dark, _product.stockStatus === 'normal' && "border-green-300 bg-green-50 text-green-700 dark: border-green-700 dark, _product.stockStatus === 'overstock' && "border-blue-300 bg-blue-50 text-blue-700 dark: border-blue-700 dark) => onAction('record-movement')}
            disabled = {disabled}
            className) => onAction('view-history')}
            disabled = {disabled}
            className) => onAction('edit-product')}
            disabled={disabled}
            className="h-8 w-8 p-0"
          >
            <Edit className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

/**
 * Compact version of InventoryCard for list views
 */
export const CompactInventoryCard:  React.FC<InventoryCardProps> = ({
  product, _onAction, _loading =  false, _disabled =  false, _className
}) => {
  const statusConfig = stockStatusConfig[product.stockStatus]
  const StatusIcon = statusConfig.icon

  return (_<Card className = {cn("p-4", _className)}>
      <div className = "flex items-center justify-between">
        <div className, _statusConfig.bgColor
          )}>
            <StatusIcon className = {cn("h-5 w-5", _statusConfig.textColor)} />
          </div>
          
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-slate-900 dark: text-slate-100 truncate">
              {product.name}
            </h3>
            <p className="text-xs text-slate-500 dark) => onAction('record-movement')}
            disabled={disabled}
          >
            <Package className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default InventoryCard