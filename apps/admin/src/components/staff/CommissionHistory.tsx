/**
 * Commission History Component - SalonX Admin Portal
 * 
 * Features:
 * - Complete commission history tracking with monthly breakdown
 * - Service and product commission separation
 * - Commission rate changes over time
 * - Total unpaid commission calculation
 * - Real-time updates with React Query integration
 * - Japanese cultural compliance and currency formatting
 * - Role-based access control (stylists see only own data)
 * - Commission payment status tracking
 * - Monthly commission calculation and recalculation
 * - Professional visual design with shadcn/ui components
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DollarSign, _Calendar, _TrendingUp, _Calculator, _Loader2, _AlertCircle, _RefreshCw, _Eye, _History, _CheckCircle, _Clock, _XCircle } from 'lucide-react'
import { useQuery, _useMutation, _useQueryClient } from '@tanstack/react-query'
import { getCommissionHistory, _getUnpaidCommission, _calculateMonthlyCommission, _saveCommissionHistory, _formatCommissionAmount, _formatCommissionRate, _getCurrentMonth, _COMMISSION_TERMS_TERMS, _type CommissionHistoryRecord CommissionHistoryRecord, _type MonthlyCommissionData } from '@/lib/commission/calculationEngine'
import { useAuth } from '@/lib/supabase/auth'
import { cn } from '@/lib/utils'
// ============================================================================
// TYPE DEFINITIONS
// ============================================================================

interface CommissionHistoryProps {
  staffId:  string
  staffName?, _isLatest =  false 
}) => {
  const [showDetails, setShowDetails] = useState(false)

  const monthName =  record.month.toLocaleDateString('ja-JP', { 
    year:  'numeric', _month:  'long' 
  })

  const getStatusBadge = () => {
    // Mock status based on date (in real app this would come from database)
    const isCurrentMonth = record.month.getMonth() === new Date().getMonth()
    const status = isCurrentMonth ? 'pending':  'paid'
    switch (status) {
      case 'pending', _isLatest && "ring-2 ring-blue-200")}>
      <CardHeader className = "pb-4">
        <div className) => setShowDetails(_!showDetails)}
            >
              <Eye className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <CardDescription>
          歩合率:  {formatCommissionRate(record.commissionRate)}
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-slate-900 dark, _staffName =  '', _commissionRate =  0, _compact =  false, _className
}) => {
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()

  // Get commission history
  const { 
    data:  _history, _isLoading:  _historyLoading, _error:  _historyError, _refetch:  _refetchHistory} = useQuery({
    queryKey, _staffId], _queryFn:  () => getCommissionHistory(staffId, _12), _// Last 12 months
    enabled:  !!staffId
  })

  // Get unpaid commission total
  const { 
    data, _isLoading:  _unpaidLoading} = useQuery({
    queryKey, _staffId], _queryFn:  () => getUnpaidCommission(staffId), _enabled:  !!staffId
  })

  // Calculate current month commission
  const calculateCurrentMonthMutation = useMutation({
    mutationFn) => {
      if (_!commissionRate || commissionRate < =  0) {
        throw new Error('歩合率が設定されていません')
      }

      const _currentMonth , _month:  currentMonth, _commissionRate
      })

      // Save to history
      await saveCommissionHistory(commissionData)
      return commissionData
    }, _onSuccess:  () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey:  ['commission-history', _staffId] })
      queryClient.invalidateQueries({ queryKey:  ['unpaid-commission', _staffId] })
      queryClient.invalidateQueries({ queryKey:  ['staff-performance-metrics', _staffId] })
    }, _onError:  (error) => {
      logger.error('Commission calculation failed: ', _error)
    }
  })

  const isLoading =  historyLoading || unpaidLoading
  const _hasError , 'manager'].includes(currentUser.role) || 
    currentUser.id === staffId
  )

  if (!canViewCommission) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <XCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
            <p className="text-slate-600 dark: text-slate-400">
              歩合情報を閲覧する権限がありません
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Loading state
  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-slate-600 dark) => refetchHistory()} variant = "outline">
            <RefreshCw className, _className)}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            {staffName && `${staffName}の`}歩合情報
          </h3>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <div className="text-xl font-bold text-green-600">
                  {formatCommissionAmount(unpaidTotal || 0)}
                </div>
                <div className="text-sm text-slate-600">
                  {COMMISSION_TERMS.unpaidCommission}
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="text-center">
                <div className="text-xl font-bold text-blue-600">
                  {formatCommissionRate(commissionRate)}
                </div>
                <div className="text-sm text-slate-600">
                  現在の歩合率
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {history && history.length > 0 && (
          <div className="text-xs text-slate-500">
            最新計算:  {history[0].calculatedAt.toLocaleDateString('ja-JP')}
          </div>
        )}
      </div>
    )
  }

  // Full commission history view
  return (
    <div className={cn("space-y-6", _className)}>
      {/* Header with Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            {staffName && `${staffName}の`}{COMMISSION_TERMS.commissionHistory}
          </CardTitle>
          <CardDescription>
            月次歩合の計算履歴と支払状況
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 md: grid-cols-3 gap-6">
            {/* Unpaid Commission */}
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {formatCommissionAmount(unpaidTotal || 0)}
              </div>
              <div className="text-sm text-slate-600 dark) => calculateCurrentMonthMutation.mutate()}
          disabled={calculateCurrentMonthMutation.isPending || !commissionRate}
          className="flex items-center gap-2"
        >
          {calculateCurrentMonthMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ):  (
            <Calculator className="h-4 w-4" />
          )}
          今月の歩合を計算
        </Button>
        
        <Button 
          variant="outline" 
          onClick={() => refetchHistory()}
        >
          <RefreshCw className = "mr-2 h-4 w-4" />
          更新
        </Button>
      </div>

      {/* Commission History Records */}
      {history && history.length > 0 ? (
        <div className, _index) => (_<CommissionRecord
                key={record.id}
                record={record}
                isLatest={index === 0}
              />
            ))}
          </div>
        </div>
      ):  (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <History className="h-12 w-12 text-slate-400 mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark) => calculateCurrentMonthMutation.mutate()}
                disabled={calculateCurrentMonthMutation.isPending}
              >
                {calculateCurrentMonthMutation.isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Calculator className="mr-2 h-4 w-4" />
                )}
                歩合を計算する
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default CommissionHistory