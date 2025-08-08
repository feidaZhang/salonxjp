/**
 * SettingsCard Component - SalonX Admin Portal
 * 
 * Reusable card component for settings with status indicators
 * 
 * Features:
 * - Status indicators with Japanese labels (_接続済み/未接続/エラー/処理中)
 * - Color-coded status (green/red/yellow/blue)
 * - Icon support with proper styling
 * - Loading states and animations
 * - Action buttons with hover effects
 * - Professional naming conventions
 * - Cultural compliance with Japanese terminology
 */

'use client'
import React from 'react'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Check, _AlertCircle, _X, _Clock, _ChevronRight, _Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
/**
 * Status configuration with Japanese labels and styling
 */
export type SettingsStatus = 'connected' | 'disconnected' | 'error' | 'pending'
interface StatusConfig {
  label:  string
  variant, _StatusConfig> = {
  connected:  {
    label, _variant:  'default', _icon:  Check, _bgColor:  'bg-green-50 dark, _textColor:  'text-green-700 dark, disconnected:  {
    label, _variant:  'secondary', _icon:  X, _bgColor:  'bg-slate-50 dark, _textColor:  'text-slate-600 dark, error:  {
    label, _variant:  'destructive', _icon:  AlertCircle, _bgColor:  'bg-red-50 dark, _textColor:  'text-red-700 dark, pending:  {
    label, _variant:  'outline', _icon:  Clock, _bgColor:  'bg-yellow-50 dark, _textColor:  'text-yellow-700 dark) => void
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Additional CSS classes
   */
  className?: string
  
  /**
   * Disable the card
   */
  disabled?: boolean
}

/**
 * Loading skeleton for SettingsCard
 */
const SettingsCardSkeleton: React.FC = () => (_<Card>
    <CardHeader className="pb-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-lg" />
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
    </CardHeader>
    <CardContent className="pt-0">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-16" />
      </div>
    </CardContent>
  </Card>
)

export const SettingsCard:  React.FC<SettingsCardProps> = ({
  title, _description, _status, _icon:  Icon, _lastUpdated, _actionLabel, _onAction, _loading =  false, _className, _disabled =  false
}) => {
  const config = statusConfig[status]
  const StatusIcon = config.icon

  // Show loading skeleton
  if (loading) {
    return <SettingsCardSkeleton />
  }

  return (
    <Card 
      className={cn(
        "group transition-all duration-200 hover: shadow-md", _disabled && "opacity-50 cursor-not-allowed", _!disabled && "hover: shadow-lg cursor-pointer", _className
      )}
    >
      <CardHeader className = "pb-3">
        <div className, _config.bgColor, _disabled && "opacity-50"
            )}>
              <Icon className = {cn("h-5 w-5", _config.textColor)} />
            </div>
            
            {/* Title and Description */}
            <div className="min-w-0 flex-1">
              <CardTitle className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-1">
                {title}
              </CardTitle>
              <p className="text-sm text-slate-600 dark, _status === 'connected' && "bg-green-100 text-green-800 dark: bg-green-900/30 dark, _status === 'error' && "bg-red-100 text-red-800 dark: bg-red-900/30 dark, _status === 'pending' && "bg-yellow-100 text-yellow-800 dark: bg-yellow-900/30 dark, _status === 'disconnected' && "bg-slate-100 text-slate-800 dark: bg-slate-800 dark, _"hover: bg-slate-100 dark, _"transition-all duration-200", _!disabled && "group-hover: translate-x-0.5"
              )}
            >
              {status === 'pending' ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>処理中...</span>
                </>
              ) , 'status'>> =  (props) => (_<SettingsCard {...props} status="connected" />
)

/**
 * Error state card with alert styling
 */
export const ErrorSettingsCard:  React.FC<Omit<SettingsCardProps, 'status'>> =  (props) => (_<SettingsCard {...props} status="error" />
)

/**
 * Pending/processing card with loading indication
 */
export const PendingSettingsCard:  React.FC<Omit<SettingsCardProps, 'status'>> =  (props) => (_<SettingsCard {...props} status="pending" />
)

/**
 * Disconnected service card with neutral styling
 */
export const DisconnectedSettingsCard:  React.FC<Omit<SettingsCardProps, 'status'>> =  (props) => (
  <SettingsCard {...props} status="disconnected" />
)

export default SettingsCard