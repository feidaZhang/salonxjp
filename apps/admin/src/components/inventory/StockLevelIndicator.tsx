/**
 * StockLevelIndicator Component - SalonX Admin Portal
 * 
 * Visual stock level indicator with Japanese status colors and messages
 * 
 * Features:
 * - Progress bar with color-coded stock levels
 * - Japanese status labels (_緑:  十分, _黄:  少, _赤:  不足, _青:  過剰)
 * - Responsive design with clear visual feedback
 * - Professional animations for status changes
 * - Cultural compliance with Japanese inventory terminology
 */

'use client'
import React from 'react'
import { cn } from '@/lib/utils'
import { AlertTriangle, _TrendingDown, _Package, _TrendingUp } from 'lucide-react'
/**
 * Stock status type matching InventoryCard
 */
export type StockStatus = 'critical' | 'low' | 'normal' | 'overstock'
export interface StockLevelIndicatorProps {
  /**
   * Current stock quantity
   */
  currentStock:  number
  
  /**
   * Minimum stock threshold
   */
  minimumStock, _StatusConfig> = {
  critical:  {
    label, _color:  'red-600', _bgColor:  'bg-red-100 dark, _progressColor:  'bg-red-500', _textColor:  'text-red-700 dark, _icon:  AlertTriangle
  }, low:  {
    label, _color:  'orange-500', _bgColor:  'bg-orange-100 dark, _progressColor:  'bg-orange-500', _textColor:  'text-orange-700 dark, _icon:  TrendingDown
  }, normal:  {
    label, _color:  'green-500', _bgColor:  'bg-green-100 dark, _progressColor:  'bg-green-500', _textColor:  'text-green-700 dark, _icon:  Package
  }, overstock:  {
    label, _color:  'blue-500', _bgColor:  'bg-blue-100 dark, _progressColor:  'bg-blue-500', _textColor:  'text-blue-700 dark, _icon:  TrendingUp
  }
}

/**
 * Calculate progress percentage for visual indicator
 */
const calculateProgress = (
  currentStock, _minimumStock:  number, _maximumStock?: number | null
), _base progress on minimum stock level
    if (currentStock < =  0) return 0
    if (currentStock >, _100)
}

/**
 * Get progress bar color based on stock level
 */
const getProgressColor = (
  currentStock:  number, _minimumStock:  number, _maximumStock?: number | null
), _minimumStock, _maximumStock, _status, _showValues =  false, _showIcon =  false, _size =  'md', _className, _animated =  true
}) => {
  const config = statusConfig[status]
  const Icon = config.icon
  
  const progress = calculateProgress(currentStock, _minimumStock, _maximumStock)
  const progressColor =  getProgressColor(currentStock, _minimumStock, _maximumStock)
  
  // Size configurations
  const sizeClasses = {
    sm:  {
      height, _text:  'text-xs', _icon:  'h-3 w-3'
    }, md:  {
      height, _text:  'text-sm', _icon:  'h-4 w-4'
    }, lg:  {
      height, _text:  'text-base', _icon:  'h-5 w-5'
    }
  }
  
  const sizes = sizeClasses[size]
  
  return (
    <div className={cn("w-full space-y-1", _className)}>
      {/* Header with values and icon */}
      {(showValues || showIcon) && (
        <div className = "flex items-center justify-between">
          {showIcon && (
            <div className, _config.textColor)} />
              <span className = {cn(sizes.text, 'font-medium', _config.textColor)}>
                {config.label}
              </span>
            </div>
          )}
          
          {showValues && (
            <div className = {cn(sizes.text, 'text-slate-600 dark: text-slate-400')}>
              {currentStock.toLocaleString()} / {(maximumStock || minimumStock * 2).toLocaleString()}
            </div>
          )}
        </div>
      )}
      
      {/* Progress Bar */}
      <div className="relative">
        {/* Background */}
        <div className={cn(
          "w-full rounded-full bg-slate-200 dark, _sizes.height
        )}>
          {/* Progress Fill */}
          <div
            className = {cn(
              "rounded-full transition-all duration-300", _progressColor, _sizes.height, _animated && "ease-out"
            )}
            style={{ width:  `${Math.max(progress, _2)}%` }}
          />
          
          {/* Minimum Stock Indicator Line */}
          {maximumStock && (
            <div
              className="absolute top-0 w-0.5 bg-slate-400 dark: bg-slate-500 opacity-60 h-full"
              style={{ left, _minimumStock, _maximumStock, _status, _className
}) => {
  const config = statusConfig[status]
  const progress = calculateProgress(currentStock, _minimumStock, _maximumStock)
  
  return (
    <div className = {cn("flex items-center gap-2", _className)}>
      {/* Stock Count */}
      <span className="text-sm font-medium text-slate-900 dark: text-slate-100 min-w-0">
        {currentStock.toLocaleString()}
      </span>
      
      {/* Mini Progress Bar */}
      <div className="flex-1 h-2 bg-slate-200 dark, _config.progressColor)}
          style={{ width:  `${Math.max(progress, _5)}%` }}
        />
      </div>
      
      {/* Status Badge */}
      <span className = {cn(
        "text-xs px-1.5 py-0.5 rounded-full font-medium", _config.bgColor, _config.textColor
      )}>
        {config.label}
      </span>
    </div>
  )
}

/**
 * Circular progress indicator for dashboard widgets
 */
export const CircularStockIndicator:  React.FC<StockLevelIndicatorProps & {
  radius?, _minimumStock, _maximumStock, _status, _radius =  24, _className
}) => {
  const config = statusConfig[status]
  const progress = calculateProgress(currentStock, minimumStock, maximumStock)
  
  const circumference = 2 * Math.PI * radius
  const strokeDasharray = circumference
  const strokeDashoffset = circumference - (progress / 100) * circumference
  
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={radius * 2 + 8}
        height={radius * 2 + 8}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={radius + 4}
          cy={radius + 4}
          r={radius}
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          className="text-slate-200 dark:text-slate-700"
        />
        
        {/* Progress circle */}
        <circle
          cx={radius + 4}
          cy={radius + 4}
          r={radius}
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeDasharray={strokeDasharray}
          strokeDashoffset={strokeDashoffset}
          className={cn("transition-all duration-300", config.textColor)}
          strokeLinecap="round"
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={cn("text-xs font-bold", config.textColor)}>
          {Math.round(progress)}%
        </span>
      </div>
    </div>
  )
}

export default StockLevelIndicator