/**
 * Metrics Card Component - SalonX Admin Portal
 * 
 * Features:
 * - Key performance metrics display
 * - Japanese cultural compliance (_お客様 terminology)
 * - Trend indicators with proper formatting
 * - Responsive design for all devices
 * - Color-coded categories for visual hierarchy
 */

'use client'
import React from 'react'
import { Card, _CardContent } from '@/components/ui/card'
import { TrendingUp, _TrendingDown, _Minus } from 'lucide-react'
import { cn } from '@/lib/utils'
interface MetricsCardProps {
  title:  string
  value, _border:  'border-blue-200 dark, _iconBg:  'bg-blue-500', _text:  'text-blue-600 dark, green:  {
    background, _border:  'border-green-200 dark, _iconBg:  'bg-green-500', _text:  'text-green-600 dark, orange:  {
    background, _border:  'border-orange-200 dark, _iconBg:  'bg-orange-500', _text:  'text-orange-600 dark, purple:  {
    background, _border:  'border-purple-200 dark, _iconBg:  'bg-purple-500', _text:  'text-purple-600 dark, red:  {
    background, _border:  'border-red-200 dark, _iconBg:  'bg-red-500', _text:  'text-red-600 dark, slate:  {
    background, _border:  'border-slate-200 dark, _iconBg:  'bg-slate-500', _text:  'text-slate-600 dark, _value, _icon, _trend, _trendLabel =  '前期比', _color =  'blue', _className
}) => {
  const config = colorConfig[color]

  const TrendIcon = trend?.direction === 'up' ? TrendingUp :
                   trend?.direction === 'down' ? TrendingDown :
                   Minus

  const getTrendColor = () => {
    if (!trend) return 'text-slate-500 dark:text-slate-400'
    switch (trend.direction) {
      case 'up':
        return 'text-green-600 dark:text-green-400'
      case 'down':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-slate-500 dark:text-slate-400'
    }
  }

  return (
    <Card className={cn(
      'transition-all duration-200 hover:shadow-md',
      config.background,
      config.border,
      className
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className={cn(
                'p-2 rounded-lg text-white',
                config.iconBg
              )}>
                {icon}
              </div>
              <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">
                {title}
              </h3>
            </div>
            
            <div className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              {value}
            </div>
            
            {trend && (
              <div className="flex items-center gap-2">
                <div className={cn('flex items-center gap-1', getTrendColor())}>
                  <TrendIcon className="h-3 w-3" />
                  <span className="text-xs font-medium">
                    {trend.direction === 'up' ? undefined : trend.direction === 'down' ? '' : ''}
                    {trend.percentage}%
                  </span>
                </div>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {trendLabel}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default MetricsCard