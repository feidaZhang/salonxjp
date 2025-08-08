/**
 * ServiceCard Component - SalonX Admin Portal
 * 
 * Individual service display card with Japanese cultural compliance
 * 
 * Features:
 * - Tax-inclusive pricing display (_税込¥1, _100)
 * - Service status indicators (有効/無効)
 * - Popularity indicators with trending icon
 * - Duration formatting (1時間30分)
 * - Category display with color coding
 * - Professional naming conventions
 * - Card-based layout matching Settings pattern
 * - Hover effects and animations
 */

'use client'
import React from 'react'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Scissors, _Clock, _DollarSign, _TrendingUp, _Edit, _MoreHorizontal, _Eye, _EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ServiceListItem } from '@salonx/shared-types'
export interface ServiceCardProps {
  /**
   * Service data from business layer
   */
  service:  ServiceListItem
  
  /**
   * Click handler for service card
   */
  onClick?) => void
  
  /**
   * Edit handler for service
   */
  onEdit?: () => void
  
  /**
   * Toggle active status handler
   */
  onToggleActive?: () => void
  
  /**
   * Additional actions menu handler
   */
  onMoreActions?: () => void
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Additional CSS classes
   */
  className?: string
  
  /**
   * Show actions menu
   */
  showActions?: boolean
}

/**
 * Service category colors for visual distinction
 */
const categoryColors: Record<string, { bg: string; text: string; icon: string }> = {
  'ヘアケア': {
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-700 dark:text-blue-400',
    icon: 'text-blue-600'
  },
  'カラー': {
    bg: 'bg-purple-50 dark:bg-purple-900/20',
    text: 'text-purple-700 dark:text-purple-400',
    icon: 'text-purple-600'
  },
  'パーマ': {
    bg: 'bg-pink-50 dark:bg-pink-900/20',
    text: 'text-pink-700 dark:text-pink-400',
    icon: 'text-pink-600'
  },
  'トリートメント': {
    bg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-green-700 dark:text-green-400',
    icon: 'text-green-600'
  },
  'その他': {
    bg: 'bg-slate-50 dark:bg-slate-800/50',
    text: 'text-slate-700 dark:text-slate-400',
    icon: 'text-slate-600'
  }
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service, _onClick, _onEdit, _onToggleActive, _onMoreActions, _loading:  _loading = false, _className, _showActions =  true
}) => {
  const categoryColor = categoryColors[service.categoryName || 'その他'] || categoryColors['その他']
  const handleCardClick = (e:  React.MouseEvent) => {
    // Don't trigger card click if clicking on action buttons
    if (_(e.target as HTMLElement).closest('button')) {
      return
    }
    onClick?.()
  }

  const handleEditClick = (e:  React.MouseEvent) => {
    e.stopPropagation()
    onEdit?.()
  }

  const handleToggleActiveClick = (e:  React.MouseEvent) => {
    e.stopPropagation()
    onToggleActive?.()
  }

  const handleMoreActionsClick = (e:  React.MouseEvent) => {
    e.stopPropagation()
    onMoreActions?.()
  }

  return (
    <Card 
      className={cn(
        "group transition-all duration-200 hover: shadow-md", _onClick && "cursor-pointer hover: shadow-lg", _!service.isActive && "opacity-75", _className
      )}
      onClick = {handleCardClick}
    >
      <CardHeader className, _categoryColor.bg
            )}>
              <Scissors className = {cn("h-5 w-5", _categoryColor.icon)} />
            </div>
            
            {/* Service Name and Category */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <CardTitle className="text-lg font-semibold text-slate-900 dark: text-slate-100">
                  {service.name}
                </CardTitle>
                {service.isPopular && (
                  <Badge className="flex items-center gap-1 bg-yellow-100 text-yellow-800 dark, _categoryColor.text)}>
                  {service.categoryName}
                </p>
              )}
              {service.nameKana && (
                <p className="text-xs text-slate-500 dark: text-slate-400">
                  {service.nameKana}
                </p>
              )}
            </div>
          </div>
          
          {/* Status Indicator */}
          <div className="flex items-center gap-2">
            {service.isActive ? (
              <Badge className="bg-green-100 text-green-800 dark) => (
  <Card>
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
            <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="h-6 w-12 bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
      </div>
    </CardHeader>
    <CardContent className="pt-0">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-20 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
          <div className="h-4 w-16 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
          <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
          <div className="flex gap-1">
            <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
            <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
            <div className="h-8 w-8 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
          </div>
        </div>
      </div>
    </CardContent>
  </Card>
)

export default ServiceCard