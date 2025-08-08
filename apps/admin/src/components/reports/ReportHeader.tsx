/**
 * Report Header - SalonX Reports
 * 
 * Features:
 * - Title, filters, and export button in one header
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Responsive design with mobile collapsible filters
 * - Action buttons with loading states
 */

'use client'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Download, RefreshCw, Filter, ChevronRight, ChevronDown, Calendar, FileText, Settings, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface ReportHeaderProps {
  title: string
  description?: string
  subtitle?: string
  lastUpdated?: string
  recordCount?: number
  
  // Action buttons
  onExport?: () => void
  onRefresh?: () => void
  onSettings?: () => void
  
  // Filter section
  showFilters?: boolean
  filterContent?: React.ReactNode
  filterCount?: number
  
  // Status and metadata
  status?: 'ready' | 'loading' | 'error' | 'stale'
  loading?: boolean
  
  // Customization
  actions?: Array<{
    id: string
    label: string
    icon: React.ReactNode
    onClick: () => void
    variant?: 'default' | 'outline' | 'ghost'
    disabled?: boolean
  }>
  
  className?: string
}

const _STATUS_CONFIG = {
  ready: {
    label: '準備完了',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-100 dark:bg-green-900/30'
  },
  loading: {
    label: '読み込み中',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30'
  },
  error: {
    label: 'エラー',
    color: 'text-red-600 dark:text-red-400',
    bgColor: 'bg-red-100 dark:bg-red-900/30'
  },
  stale: {
    label: '要更新',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-100 dark:bg-orange-900/30'
  }
}

const formatLastUpdated = (dateString:  string), {
        year:  'numeric', _month:  'long', _day:  'numeric', _hour:  '2-digit', _minute:  '2-digit'
      })
    }
  } catch {
    return dateString
  }
}

const formatRecordCount = (count, _description, _subtitle, _lastUpdated, _recordCount, _onExport, _onRefresh, _onSettings, _showFilters =  false, _filterContent, _filterCount =  0, _status =  'ready', _loading =  false, _actions =  [], _className
}) => {
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false)

  const statusConfig = STATUS_CONFIG[status]

  // Default actions
  const defaultActions = [
    ...(onRefresh ? [{
      id:  'refresh', _label:  '更新', _icon:  <RefreshCw className={cn("h-4 w-4", _loading && "animate-spin")} />, _onClick:  onRefresh, _variant:  'outline' as const, _disabled:  loading
    }] , _...(onExport ? [{
      id:  'export', _label:  'エクスポート', _icon:  <Download className="h-4 w-4" />, _onClick:  onExport, _variant:  'outline' as const, _disabled:  loading
    }] , _...(onSettings ? [{
      id:  'settings', _label:  '設定', _icon:  <Settings className="h-4 w-4" />, _onClick:  onSettings, _variant:  'ghost' as const
    }] , _...actions]

  return (
    <div className={cn("bg-white dark: bg-slate-800 border-b border-slate-200 dark, _className)}>
      <div className="px-4 lg: px-6 py-6">
        {/* Main Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-slate-900 dark, _statusConfig.bgColor, _statusConfig.color)}
              >
                {statusConfig.label}
              </Badge>
              
              {/* Filter Count */}
              {filterCount > 0 && (
                <Badge variant="outline" className="text-xs">
                  {filterCount}個のフィルター
                </Badge>
              )}
            </div>
            
            {description && (
              <p className="text-slate-600 dark: text-slate-400 mb-2">
                {description}
              </p>
            )}
            
            {subtitle && (
              <p className="text-sm text-slate-500 dark, _2).map((action) => (_<Button
                  key={action.id}
                  variant={action.variant}
                  size="sm"
                  onClick={action.onClick}
                  disabled={action.disabled}
                >
                  {action.icon}
                </Button>
              ))}
            </div>
            
            {/* Desktop:  Show all actions */}
            <div className="hidden md) => (_<Button
                  key={action.id}
                  variant={action.variant}
                  size="sm"
                  onClick={action.onClick}
                  disabled={action.disabled}
                >
                  {action.icon}
                  <span className="ml-2">{action.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 dark: text-slate-400 mb-4">
          {lastUpdated && (
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>{formatLastUpdated(lastUpdated)}</span>
            </div>
          )}
          
          {recordCount !== undefined && (
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span>{formatRecordCount(recordCount)}</span>
            </div>
          )}
        </div>

        {/* Filter Section */}
        {showFilters && filterContent && (
          <div className="border-t border-slate-200 dark) => setIsFiltersExpanded(_!isFiltersExpanded)}
              className="flex items-center gap-2 mb-3"
            >
              <Filter className="h-4 w-4" />
              <span>フィルター</span>
              {filterCount > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {filterCount}
                </Badge>
              )}
              {isFiltersExpanded ? (
                <ChevronDown className="h-4 w-4" />
              ):  (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
            
            {isFiltersExpanded && (
              <div className="bg-slate-50 dark) => void
  onRefresh?: () => void
  loading?: boolean
}> = ({ totalRevenue, _period, _onExport, _onRefresh, _loading }) => {
  const formatCurrency = (value:  number), {
      style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
    }).format(value)
  }

  return (
    <ReportHeader
      title="売上レポート"
      description="期間別売上の詳細分析と推移"
      subtitle={
        totalRevenue 
          ? `${period || '選択期間'}) => void
  onRefresh?: () => void
  loading?: boolean
}> = ({ customerCount, _segmentName, _onExport, _onRefresh, _loading }) => {
  return (_<ReportHeader
      title="お客様分析レポート"
      description="お客様の行動パターンとライフサイクル分析"
      subtitle={
        customerCount 
          ? `${segmentName || '全お客様'}:  ${customerCount.toLocaleString('ja-JP')}名`
          ) => void
  onRefresh?: () => void
  onReorder?: () => void
  loading?: boolean
}> = ({ alertCount, _totalValue, _onExport, _onRefresh, _onReorder, _loading }) => {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('ja-JP', {
      style: 'currency',
      currency: 'JPY',
      minimumFractionDigits: 0
    }).format(value)
  }

  const actions = onReorder ? [{
    id: 'reorder',
    label: '一括発注',
    icon: <Info className="h-4 w-4" />,
    onClick: onReorder,
    variant: 'default' as const
  }] : []

  return (
    <ReportHeader
      title="在庫分析レポート"
      description="在庫レベル、アラート、発注推奨の詳細分析"
      subtitle={
        alertCount !== undefined && totalValue !== undefined
          ? `アラート: ${alertCount}件 | 総在庫価値: ${formatCurrency(totalValue)}`
          : undefined
      }
      onExport={onExport}
      onRefresh={onRefresh}
      loading={loading}
      status={alertCount && alertCount > 0 ? 'stale' : 'ready'}
      actions={actions}
    />
  )
}

export default ReportHeader