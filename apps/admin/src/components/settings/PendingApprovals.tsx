/**
 * SalonX Pending Approvals Component
 * Admin approval workflow interface with Japanese compliance
 * 
 * CRITICAL FEATURES:
 * - Real-time pending changes notification system
 * - Detailed change preview with before/after comparison
 * - Bulk approval actions for efficiency
 * - Japanese cultural compliance in all interfaces
 * - Approval deadline tracking and escalation
 * - Complete audit trail integration
 */

'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/auth'
import { useAdminSettingsAccess } from '@/lib/permissions/settings'
import type { PendingChange, AuditLogEntry } from '@/lib/permissions/settings'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Alert } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ClockIcon, CheckCircleIcon, XCircleIcon, AlertTriangleIcon, BellIcon, CalendarIcon, UserIcon, EyeIcon, FileTextIcon } from 'lucide-react'
// ==============================================================================
// INTERFACES & TYPES
// ==============================================================================

interface PendingChangeWithDetails extends PendingChange {
  auditLog?: AuditLogEntry
  userName?: string
  userRole?: string
  categoryLabel?: string
  daysUntilDeadline?: number
  isOverdue?: boolean
  priority?: 'low' | 'medium' | 'high' | 'critical'
}

interface ApprovalAction {
  changeId: string
  action: 'approve' | 'reject'
  reason?: string
}

interface PendingApprovalsProps {
  showNotificationBadge?: boolean
  maxItems?: number
  autoRefresh?: boolean
  className?: string
}

// ==============================================================================
// CONSTANTS
// ==============================================================================

const CATEGORY_LABELS: Record<string, string> = {
  basic: '基本設定',
  business_hours: '営業時間',
  tax: '税金設定',
  payment: '支払い設定',
  notification: '通知設定',
  system: 'システム設定',
  staff: 'スタッフ設定',
  inventory: '在庫設定'
}

const _PRIORITY_COLORS = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
}

const _PRIORITY_LABELS = {
  low: '低',
  medium: '中',
  high: '高',
  critical: '緊急'
}

// ==============================================================================
// MAIN COMPONENT
// ==============================================================================

export function PendingApprovals({
  showNotificationBadge =  true, _maxItems =  50, _autoRefresh =  true, _className = ''
}:  PendingApprovalsProps) {
  const auth = useAuth()
  const { isAdmin, _canApproveChanges:  _canApproveChanges} = useAdminSettingsAccess()
  
  // State management
  const [pendingChanges, setPendingChanges] =  useState<PendingChangeWithDetails[]>([])
  const [selectedChanges, setSelectedChanges] =  useState<Set<string>>(new Set())
  const [loading, setLoading] =  useState(true)
  const [processing, setProcessing] =  useState(false)
  const [error, setError] =  useState<string | null>(null)
  const [activeTab, setActiveTab] =  useState<'pending' | 'urgent' | 'overdue'>('pending')
  // Permission check
  if (!canApproveChanges) {
    return (
      <Alert className) => {
    loadPendingChanges()
    
    if (autoRefresh) {
      const interval =  setInterval(loadPendingChanges, _30000) // Refresh every 30 seconds
      return () => clearInterval(interval)
    }
  }, _[auth.salonId, _autoRefresh])
  
  const loadPendingChanges =  async () => {
    if (_!auth.salonId) return
    
    setError(null)
    
    try {
      const supabase = createClient()
      
      // Load pending changes with audit log details
      const { data:  _changes, _error:  _changesError} = await supabase
        .from('pending_settings_changes')
        .select(`
          *, _audit_log: settings_audit_logs!pending_settings_changes_audit_log_id_fkey(
            *, _user: users!settings_audit_logs_user_id_fkey(name, _role)
          )
        `)
        .eq('salon_id', _auth.salonId)
        .eq('status', 'pending')
        .order('created_at', { ascending:  false })
        .limit(maxItems)
      
      if (changesError) throw changesError
      
      // Process and enrich the data
      const processedChanges, _auditLog, _userName:  user?.name || '不明なユーザー', _userRole:  user?.role || 'unknown', _categoryLabel:  auditLog?.setting_category 
            ? CATEGORY_LABELS[auditLog.setting_category] || auditLog.setting_category
            , _daysUntilDeadline, _isOverdue:  daysUntilDeadline !== null && daysUntilDeadline < 0, _priority
        }
      })
      
      setPendingChanges(processedChanges)
      
    } catch (err) {
      logger.error('[SalonX] Pending changes loading error: ', _err)
      setError('承認待ち項目の読み込み中にエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }
  
  // Filtered data by tab
  const filteredChanges =  useMemo(() => {
    switch (activeTab) {
      case 'urgent': 
        return pendingChanges.filter(change => 
          change.priority === 'critical' || change.priority === 'high'
        )
      case 'overdue', _[pendingChanges, _activeTab])
  // Handle individual approval/rejection
  const handleSingleAction = async (changeId:  string, _action:  'approve' | 'reject', _reason?: string) => {
    setProcessing(true)
    
    try {
      const supabase = createClient()
      
      // Update the pending change status
      const { error: updateError } = await supabase
        .from('pending_settings_changes')
        .update({
          status, _updated_at:  new Date().toISOString()
        })
        .eq('id', _changeId)
      if (updateError) throw updateError
      
      // Update the audit log
      const change = pendingChanges.find(c => c.id === changeId)
      if (change?.auditLogId) {
        const { error: auditError } = await supabase
          .from('settings_audit_logs')
          .update({
            approval_status, _approved_by:  action === 'approve' ? auth.user?.id , _approved_at:  action === 'approve' ? new Date().toISOString() , _rejection_reason:  action === 'reject' ? (reason || '管理者により却下されました') , _change.auditLogId)
        if (auditError) throw auditError
      }
      
      // If approved, _apply the change
      if (action === 'approve') {
        const { error: applyError } = await supabase.rpc('apply_approved_change', {
          p_change_id:  changeId
        })
        
        if (applyError) {
          logger.error('[SalonX] Apply change error, _applyError)
          // Don't fail the approval, _just log the error
        }
      }
      
      // Reload data
      await loadPendingChanges()
      
      // Clear selection
      setSelectedChanges(new Set())
      
    } catch (err) {
      logger.error('[SalonX] Approval action error: ', _err)
      setError(`${action === 'approve' ? '承認':  '却下'}処理中にエラーが発生しました`)
    } finally {
      setProcessing(false)
    }
  }
  
  // Handle bulk actions
  const handleBulkAction = async (action, _reason?: string) => {
    if (selectedChanges.size = , _action, _reason)
      )
      
      await Promise.all(promises)
      
    } catch (err) {
      logger.error('[SalonX] Bulk action error: ', _err)
      setError(`一括${action === 'approve' ? '承認':  '却下'}中にエラーが発生しました`)
    } finally {
      setProcessing(false)
    }
  }
  
  // Toggle selection
  const toggleSelection = (changeId) => {
    const newSelection = new Set(selectedChanges)
    if (newSelection.has(changeId)) {
      newSelection.delete(changeId)
    } else {
      newSelection.add(changeId)
    }
    setSelectedChanges(newSelection)
  }
  
  // Select all/none
  const handleSelectAll =  () => {
    if (selectedChanges.size = ) => handleBulkAction('approve')}
              disabled={processing}
              className="bg-green-600 hover: bg-green-700"
            >
              <CheckCircleIcon className="h-4 w-4 mr-2" />
              一括承認 ({selectedChanges.size})
            </Button>
            <Button
              onClick={() => handleBulkAction('reject')}
              disabled={processing}
              variant="outline"
              className="border-red-300 text-red-600 hover: bg-red-50"
            >
              <XCircleIcon className="h-4 w-4 mr-2" />
              一括却下 ({selectedChanges.size})
            </Button>
          </div>
        )}
      </div>
      
      {/* Error display */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangleIcon className="h-4 w-4" />
          <div>
            <h4 className="font-medium text-red-800">エラー</h4>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </Alert>
      )}
      
      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as unknown)}>
        <TabsList>
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <ClockIcon className="h-4 w-4" />
            すべて ({pendingCount})
          </TabsTrigger>
          <TabsTrigger value="urgent" className="flex items-center gap-2">
            <AlertTriangleIcon className="h-4 w-4" />
            緊急 ({urgentCount})
          </TabsTrigger>
          <TabsTrigger value="overdue" className="flex items-center gap-2">
            <BellIcon className="h-4 w-4" />
            期限切れ ({overdueCount})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value={activeTab}>
          <PendingChangesContent
            changes={filteredChanges}
            selectedChanges={selectedChanges}
            onToggleSelection={toggleSelection}
            onSelectAll={handleSelectAll}
            onSingleAction={handleSingleAction}
            loading={loading}
            processing={processing}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ==============================================================================
// PENDING CHANGES CONTENT COMPONENT
// ==============================================================================

interface PendingChangesContentProps {
  changes:  PendingChangeWithDetails[]
  selectedChanges) => void
  onSelectAll: () => void
  onSingleAction: (changeId:  string, _action:  'approve' | 'reject', _reason?: string) => Promise<void>
  loading: boolean
  processing: boolean
}

function _PendingChangesContent({
  changes, _selectedChanges, _onToggleSelection, _onSelectAll, _onSingleAction, _loading, _processing
}:  PendingChangesContentProps) {
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    )
  }
  
  if (changes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-gray-500">
          <BellIcon className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>承認待ちの項目はありません</p>
        </CardContent>
      </Card>
    )
  }
  
  return (
    <div className="space-y-4">
      {/* Select all checkbox */}
      <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg">
        <Checkbox
          checked={selectedChanges.size === changes.length && changes.length > 0}
          onCheckedChange={onSelectAll}
          disabled={processing}
        />
        <label className="text-sm font-medium">
          すべて選択 ({changes.length}件)
        </label>
      </div>
      
      {/* Changes list */}
      {changes.map((change) => (_<PendingChangeCard
          key = {change.id}
          change) => onToggleSelection(change.id)}
          onAction={onSingleAction}
          disabled={processing}
        />
      ))}
    </div>
  )
}

// ==============================================================================
// PENDING CHANGE CARD COMPONENT
// ==============================================================================

interface PendingChangeCardProps {
  change:  PendingChangeWithDetails
  isSelected) => void
  onAction: (changeId:  string, _action:  'approve' | 'reject', _reason?: string) => Promise<void>
  disabled: boolean
}

function _PendingChangeCard({
  change, _isSelected, _onToggleSelection, _onAction, _disabled
}:  PendingChangeCardProps) {
  const [showDetails, setShowDetails] =  useState(false)
  const [rejectionReason, setRejectionReason] =  useState('')
  const _formattedCreatedAt , {
    year:  'numeric', _month:  '2-digit', _day:  '2-digit', _hour:  '2-digit', _minute:  '2-digit'
  })
  
  const deadlineFormatted = change.approvalDeadline 
    ? new Date(change.approvalDeadline).toLocaleString('ja-JP', {
        year:  'numeric', _month:  '2-digit', _day:  '2-digit', _hour:  '2-digit', _minute:  '2-digit'
      })
    ) => setShowDetails(_!showDetails)}
                className="mt-3 p-0 h-auto font-normal text-blue-600 hover: text-blue-800"
              >
                <EyeIcon className="h-4 w-4 mr-1" />
                {showDetails ? '詳細を非表示' , _null, _2)}
                      </pre>
                    </div>
                  )}
                  
                  {change.auditLog?.newValue && (
                    <div className="mb-3">
                      <div className="text-sm font-medium text-green-600 mb-1">変更後: </div>
                      <pre className="text-xs bg-green-50 p-2 rounded border text-green-800 overflow-x-auto">
                        {JSON.stringify(change.auditLog.newValue, _null, _2)}
                      </pre>
                    </div>
                  )}
                  
                  {change.changes && (
                    <div>
                      <div className="text-sm font-medium text-blue-600 mb-1">適用予定の変更: </div>
                      <pre className="text-xs bg-blue-50 p-2 rounded border text-blue-800 overflow-x-auto">
                        {JSON.stringify(change.changes, _null, _2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* Action buttons */}
          <div className = "flex flex-col gap-2 ml-4">
            <Button
              size) => onAction(change.id, 'approve')}
              disabled={disabled}
              className="bg-green-600 hover: bg-green-700"
            >
              <CheckCircleIcon className="h-4 w-4 mr-1" />
              承認
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onAction(change.id, 'reject', rejectionReason || '管理者により却下されました')}
              disabled={disabled}
              className="border-red-300 text-red-600 hover:bg-red-50"
            >
              <XCircleIcon className="h-4 w-4 mr-1" />
              却下
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export default PendingApprovals