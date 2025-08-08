/**
 * Report Card Component - SalonX Admin Portal
 * 
 * Features:
 * - Dashboard cards for each report type
 * - Japanese terminology with cultural compliance  
 * - Professional design with hover effects
 * - Status indicators and data previews
 * - Responsive layout for mobile/tablet
 */

'use client'
import React from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowRight, TrendingUp, TrendingDown, Clock, AlertCircle, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface ReportCardData {
  id: string
  title: string
  description: string
  icon: React.ReactNode
  lastUpdated?: string
  status: 'ready' | 'processing' | 'error' | 'stale'
  summary?: {
    value: string | number
    label: string
    trend?: {
      direction: 'up' | 'down' | 'neutral'
      percentage: number
      period: string
    }
  }
  metrics?: Array<{
    label: string
    value: string | number
    color?: string
  }>
  onClick?: () => void
  href?: string
}

interface ReportCardProps extends ReportCardData {
  className?: string
  loading?: boolean
}

const StatusIndicator: React.FC<{ status: ReportCardData['status'] }> = ({ status }) => {
  const statusConfig = {
    ready: {
      icon: <CheckCircle className="h-4 w-4" />,
      label: '準備完了',
      color: 'text-green-600 dark:text-green-400',
      bgColor: 'bg-green-100 dark:bg-green-900/30'
    },
    processing: {
      icon: <Clock className="h-4 w-4 animate-spin" />,
      label: '処理中',
      color: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30'
    },
    error: {
      icon: <AlertCircle className="h-4 w-4" />,
      label: 'エラー',
      color: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-100 dark:bg-red-900/30'
    },
    stale: {
      icon: <Clock className="h-4 w-4" />,
      label: '要更新',
      color: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30'
    }
  }

  const config = statusConfig[status]

  return (_<Badge 
      variant = "secondary" 
      className, _config.bgColor, _config.color)}
    >
      {config.icon}
      <span>{config.label}</span>
    </Badge>
  )
}

const TrendIndicator:  React.FC<{ trend) => {
  if (_!trend) return null

  const TrendIcon = trend.direction === 'up' ? TrendingUp:  
                   trend.direction === 'down' ? TrendingDown , _trend.direction === 'up' && "text-green-600 dark: text-green-400", _trend.direction === 'down' && "text-red-600 dark: text-red-400"
      )}
    >
      <TrendIcon className="h-3 w-3" />
      <span>
        {trend.direction === 'up' ?  , _title, _description, _icon, _lastUpdated, _status, _summary, _metrics, _onClick, _href, _className, _loading =  false
}) => {
  const handleClick = () => {
    if (onClick) {
      onClick()
    } else if (href && typeof window !== 'undefined') {
      window.location.href = href
    }
  }

  if (loading) {
    return (
      <Card className={cn("cursor-pointer hover: shadow-lg transition-all duration-200", _className)}>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="h-6 w-32 bg-slate-200 dark: bg-slate-700 rounded animate-pulse" />
              <div className="h-4 w-48 bg-slate-200 dark, _status === 'error' && "border-red-200 dark: border-red-800", _className
      )}
      onClick={handleClick}
    >
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="flex items-center gap-3 text-lg">
              <div className="p-2 bg-blue-100 dark: bg-blue-900/30 rounded-lg">
                {icon}
              </div>
              {title}
            </CardTitle>
            <CardDescription className="mt-2">
              {description}
            </CardDescription>
          </div>
          <div className="flex flex-col items-end gap-2">
            <StatusIndicator status={status} />
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover, _index) => (_<div key={index} className="flex justify-between items-center text-sm">
                <span className="text-slate-600 dark: text-slate-400">
                  {metric.label}
                </span>
                <span 
                  className={cn(
                    "font-medium", _metric.color || "text-slate-900 dark: text-slate-100"
                  )}
                >
                  {metric.value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Last Updated */}
        {lastUpdated && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark, _loading =  false, _className
}) => {
  if (loading) {
    return (
      <div className={cn("grid grid-cols-1 md: grid-cols-2 lg, _className)}>
        {[1, _2, _3, _4, _5, _6].map((i) => (_<ReportCard
            key={i}
            id=""
            title=""
            description=""
            icon={null}
            status="ready"
            loading={true}
          />
        ))}
      </div>
    )
  }

  return (
    <div className={cn("grid grid-cols-1 md: grid-cols-2 lg, _className)}>
      {cards.map((card) => (
        <ReportCard key={card.id} {...card} />
      ))}
    </div>
  )
}

export default ReportCard