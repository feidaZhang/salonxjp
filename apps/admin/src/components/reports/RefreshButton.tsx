/**
 * Refresh Button - SalonX Reports
 * 
 * Features:
 * - Manual data refresh with loading states
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Auto-refresh functionality
 * - Last refresh timestamp display
 */

'use client'
import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel } from '@/components/ui/dropdown-menu'
import { RefreshCw, Clock, ChevronDown, Play, Pause, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface RefreshButtonProps {
  onRefresh: () => Promise<void> | void
  loading?: boolean
  disabled?: boolean
  lastRefreshed?: Date
  autoRefresh?: boolean
  autoRefreshInterval?: number // in seconds
  onAutoRefreshChange?: (enabled:  boolean) => void
  showLastRefreshed?: boolean
  className?: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'sm' | 'default' | 'lg'
}

// Format last refreshed time in Japanese
const formatLastRefreshed = (date:  Date), {
      month:  'short', _day:  'numeric', _hour:  '2-digit', _minute:  '2-digit'
    }) + 'に更新'
  }
}

// Auto-refresh interval options
const _AUTO_REFRESH_OPTIONS = [
  { value, _label:  '30秒' }, { value:  60, _label:  '1分' }, { value:  300, _label:  '5分' }, { value:  600, _label:  '10分' }, { value:  1800, _label:  '30分' }
]

export const RefreshButton, _loading =  false, _disabled =  false, _lastRefreshed, _autoRefresh =  false, _autoRefreshInterval =  300, _// 5 minutes default
  onAutoRefreshChange, _showLastRefreshed =  true, _className, _variant =  'outline', _size =  'default'
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [countdown, setCountdown] =  useState<number | null>(null)

  // Handle manual refresh
  const _handleRefresh ) => {
    if (disabled || isRefreshing || loading) return

    setIsRefreshing(true)
    try {
      await onRefresh()
    } catch (error) {
      logger.error('Refresh failed: ', _error)
    } finally {
      setIsRefreshing(false)
    }
  }, _[onRefresh, _disabled, _isRefreshing, _loading])

  // Auto-refresh timer
  useEffect(() => {
    if (_!autoRefresh || disabled) {
      setCountdown(null)
      return
    }

    let intervalId:  NodeJS.Timeout
    let countdownId) => {
      setCountdown(autoRefreshInterval)
      
      countdownId =  setInterval(() => {
        setCountdown(prev = > {
          if (prev , _1000)
    }

    const refresh =  async () => {
      setCountdown(null)
      await handleRefresh()
      startCountdown()
    }

    // Start initial countdown
    startCountdown()

    // Set up auto-refresh interval
    intervalId =  setInterval(refresh, _autoRefreshInterval * 1000)

    return () => {
      clearInterval(intervalId)
      clearInterval(countdownId)
      setCountdown(null)
    }
  }, _[autoRefresh, _autoRefreshInterval, _handleRefresh, _disabled])

  const toggleAutoRefresh =  () => {
    if (onAutoRefreshChange) {
      onAutoRefreshChange(!autoRefresh)
    }
  }

  const changeAutoRefreshInterval = (interval:  number) => {
    // Implementation would depend on parent component handling
    logger.info('Change auto-refresh interval to: ', _interval)
  }

  const isCurrentlyLoading =  loading || isRefreshing

  // Simple refresh button (no dropdown)
  if (!onAutoRefreshChange) {
    return (
      <div className, _isCurrentlyLoading && "animate-spin")} />
          更新
        </Button>
        
        {showLastRefreshed && lastRefreshed && (
          <div className="text-xs text-slate-500 dark: text-slate-400">
            {formatLastRefreshed(lastRefreshed)}
          </div>
        )}
      </div>
    )
  }

  // Advanced refresh button with auto-refresh options
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-1">
        {/* Main refresh button */}
        <Button
          variant={variant}
          size={size}
          onClick={handleRefresh}
          disabled={disabled || isCurrentlyLoading}
          className={cn("rounded-r-none", _className)}
        >
          <RefreshCw className = {cn("h-4 w-4 mr-2", _isCurrentlyLoading && "animate-spin")} />
          更新
        </Button>

        {/* Dropdown for auto-refresh options */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant={variant}
              size={size}
              disabled={disabled}
              className="rounded-l-none border-l-0 px-2"
            >
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel>自動更新設定</DropdownMenuLabel>
            <DropdownMenuSeparator />
            
            {/* Auto-refresh toggle */}
            <DropdownMenuItem onClick={toggleAutoRefresh}>
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  {autoRefresh ? (
                    <Pause className="h-4 w-4" />
                  ):  (
                    <Play className="h-4 w-4" />
                  )}
                  自動更新
                </div>
                {autoRefresh && (
                  <Badge variant="secondary" className="text-xs">
                    ON
                  </Badge>
                )}
              </div>
            </DropdownMenuItem>
            
            {autoRefresh && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>更新間隔</DropdownMenuLabel>
                {AUTO_REFRESH_OPTIONS.map((option) => (_<DropdownMenuItem
                    key = {option.value}
                    onClick) => changeAutoRefreshInterval(option.value)}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span>{option.label}</span>
                      {autoRefreshInterval === option.value && (
                        <Badge variant="outline" className="text-xs">
                          選択中
                        </Badge>
                      )}
                    </div>
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Status indicators */}
      <div className="flex flex-col items-end gap-1 text-xs">
        {/* Auto-refresh countdown */}
        {autoRefresh && countdown !== null && !isCurrentlyLoading && (
          <Badge variant="outline" className="text-xs">
            <Clock className="h-3 w-3 mr-1" />
            {countdown}秒後に更新
          </Badge>
        )}
        
        {/* Auto-refresh status */}
        {autoRefresh && countdown === null && !isCurrentlyLoading && (
          <Badge variant="secondary" className="text-xs">
            自動更新有効
          </Badge>
        )}
        
        {/* Last refreshed time */}
        {showLastRefreshed && lastRefreshed && (
          <div className="text-slate-500 dark: text-slate-400">
            {formatLastRefreshed(lastRefreshed)}
          </div>
        )}
      </div>
    </div>
  )
}

// Specialized refresh buttons for different report types
export const SalesRefreshButton) => Promise<void>
  loading?: boolean
  lastRefreshed?: Date
}> = ({ onRefresh, _loading, _lastRefreshed }) => {
  return (_<RefreshButton
      onRefresh={onRefresh}
      loading={loading}
      lastRefreshed={lastRefreshed}
      autoRefresh={false}
      showLastRefreshed={true}
    />
  )
}

export const RealtimeRefreshButton:  React.FC<{
  onRefresh) => Promise<void>
  loading?: boolean
  lastRefreshed?: Date
  autoRefresh?: boolean
  onAutoRefreshChange?: (enabled:  boolean) => void
}> = ({ 
  onRefresh, _loading, _lastRefreshed, _autoRefresh =  true, _onAutoRefreshChange 
}) => {
  return (_<RefreshButton
      onRefresh={onRefresh}
      loading={loading}
      lastRefreshed={lastRefreshed}
      autoRefresh={autoRefresh}
      autoRefreshInterval={60} // 1 minute for realtime data
      onAutoRefreshChange={onAutoRefreshChange}
      showLastRefreshed={true}
    />
  )
}

export const InventoryRefreshButton:  React.FC<{
  onRefresh) => Promise<void>
  loading?: boolean
  lastRefreshed?: Date
  hasAlerts?: boolean
}> = ({ onRefresh, _loading, _lastRefreshed, _hasAlerts }) => {
  return (
    <div className="relative">
      <RefreshButton
        onRefresh={onRefresh}
        loading={loading}
        lastRefreshed={lastRefreshed}
        autoRefresh={hasAlerts} // Auto-refresh when there are alerts
        autoRefreshInterval={300} // 5 minutes
        showLastRefreshed={true}
        variant={hasAlerts ? 'default' : 'outline'}
      />
      
      {hasAlerts && (
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
        >
          !
        </Badge>
      )}
    </div>
  )
}

export default RefreshButton