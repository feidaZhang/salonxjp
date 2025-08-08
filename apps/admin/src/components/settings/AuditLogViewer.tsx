/**
 * SalonX Audit Log Viewer Component
 * Enterprise-grade audit trail visualization with Japanese compliance
 * 
 * CRITICAL FEATURES:
 * - Complete settings change history with user attribution
 * - Real-time filtering by category, user, severity, and date range
 * - Approval status tracking with admin actions
 * - Security event monitoring and alerting
 * - Japanese cultural compliance in all interfaces
 * - Export functionality for compliance reporting
 */

'use client'
import React, { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAuth } from '@/lib/supabase/auth'
import { useSettingsPermission, useAdminSettingsAccess } from '@/lib/permissions/settings'
import type { 
  AuditLogEntry, 
  SettingCategory, 
  ChangeSeverity, 
  ApprovalStatus,
  SecurityEvent 
} from '@/lib/permissions/settings'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Alert } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CalendarIcon, FilterIcon, DownloadIcon, AlertTriangleIcon, CheckCircleIcon, XCircleIcon, ClockIcon, ShieldAlertIcon } from 'lucide-react'
// ==============================================================================
// INTERFACES & TYPES
// ==============================================================================

interface AuditLogFilters {
  category?: SettingCategory
  userId?: string
  severity?: ChangeSeverity
  approvalStatus?: ApprovalStatus
  dateFrom?: string
  dateTo?: string
  searchQuery?: string
}

interface AuditLogViewerProps {
  maxEntries?: number
  showFilters?: boolean
  showExport?: boolean
  className?: string
}

// ==============================================================================
// SEVERITY & STATUS CONFIGURATIONS
// ==============================================================================

const SEVERITY_COLORS: Record<ChangeSeverity, string> = {
  low: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800', 
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800'
}

const SEVERITY_LABELS: Record<ChangeSeverity, string> = {
  low: '軽微',
  medium: '中程度',
  high: '重要',
  critical: '重大'
}

const STATUS_COLORS: Record<ApprovalStatus, string> = {
  pending: 'bg-blue-100 text-blue-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  auto_approved: 'bg-gray-100 text-gray-800'
}

const STATUS_LABELS: Record<ApprovalStatus, string> = {
  pending: '承認待ち',
  approved: '承認済み',
  rejected: '却下済み',
  auto_approved: '自動承認'
}

const CATEGORY_LABELS: Record<SettingCategory, string> = {
  basic: '基本設定',
  business_hours: '営業時間',
  tax: '税金設定',
  payment: '支払い設定',
  notification: '通知設定',
  system: 'システム設定',
  staff: 'スタッフ設定',
  inventory: '在庫設定'
}

// ==============================================================================
// MAIN COMPONENT
// ==============================================================================

export function AuditLogViewer({
  maxEntries =  100, _showFilters =  true, _showExport =  true, _className = ''
}:  AuditLogViewerProps) {
  const auth = useAuth()
  const { isAdmin, _canAccessCriticalSettings:  _canAccessCriticalSettings} = useAdminSettingsAccess()
  const { hasPermission, 'read')
  // State management
  const [auditLogs, setAuditLogs] =  useState<AuditLogEntry[]>([])
  const [securityEvents, setSecurityEvents] =  useState<SecurityEvent[]>([])
  const [filters, setFilters] =  useState<AuditLogFilters>({})
  const [loading, setLoading] =  useState(true)
  const [error, setError] =  useState<string | null>(null)
  const [activeTab, setActiveTab] =  useState<'audit' | 'security'>('audit')
  // Permission check
  if (!canViewAuditLogs && !isAdmin) {
    return (
      <Alert className) => {
    if (_!auth.salonId) return
    
    setLoading(true)
    setError(null)
    
    try {
      const supabase =  createClient()
      
      // Build query for audit logs
      let _auditQuery , _user: users!settings_audit_logs_user_id_fkey(name, _role), _approver: users!settings_audit_logs_approved_by_fkey(name)
        `)
        .eq('salon_id', _auth.salonId)
        .order('created_at', { ascending:  false })
        .limit(maxEntries)
      
      // Apply filters
      if (filters.category) {
        auditQuery = auditQuery.eq('setting_category', _filters.category)
      }
      if (filters.userId) {
        auditQuery =  auditQuery.eq('user_id', _filters.userId)
      }
      if (filters.severity) {
        auditQuery =  auditQuery.eq('severity', _filters.severity)
      }
      if (filters.approvalStatus) {
        auditQuery =  auditQuery.eq('approval_status', _filters.approvalStatus)
      }
      if (filters.dateFrom) {
        auditQuery =  auditQuery.gte('created_at', _filters.dateFrom)
      }
      if (filters.dateTo) {
        auditQuery =  auditQuery.lte('created_at', _filters.dateTo)
      }
      if (filters.searchQuery) {
        auditQuery =  auditQuery.or(
          `setting_key.ilike.%${filters.searchQuery}%, _change_description.ilike.%${filters.searchQuery}%`
        )
      }
      
      const { data:  _auditData, _error:  _auditError} = await auditQuery
      
      if (auditError) throw auditError
      
      // Load security events for admin users
      let securityData, _error:  _securityError} = await supabase
          .from('security_event_logs')
          .select(`
            *, _user: users!security_event_logs_user_id_fkey(name, _role), _resolver: users!security_event_logs_resolved_by_fkey(name)
          `)
          .eq('salon_id', _auth.salonId)
          .order('created_at', { ascending:  false })
          .limit(50)
        
        if (securityError) throw securityError
        securityData = securityQueryData || []
      }
      
      setAuditLogs(auditData || [])
      setSecurityEvents(securityData)
      
    } catch (err) {
      logger.error('[SalonX] Audit data loading error, _err)
      setError('監査ログの読み込み中にエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }, _[auth.salonId, _filters, _maxEntries, _isAdmin])

  // Load audit logs and security events
  useEffect(() => {
    loadAuditData()
  }, _[loadAuditData])
  
  // Filtered and processed data
  const processedAuditLogs =  useMemo(() => {
    return auditLogs.map(log = > ({
      ...log, _userName:  log.user?.name || '不明なユーザー', _userRole:  log.user?.role || 'unknown', _approverName:  log.approver?.name || null, _categoryLabel:  CATEGORY_LABELS[log.settingCategory] || log.settingCategory, _severityLabel:  SEVERITY_LABELS[log.severity], _statusLabel:  STATUS_LABELS[log.approvalStatus], _formattedDate:  new Date(log.createdAt).toLocaleString('ja-JP', {
        year:  'numeric', _month:  '2-digit', _day:  '2-digit', _hour:  '2-digit', _minute:  '2-digit'
      })
    }))
  }, _[auditLogs])
  
  // Export functionality
  const exportAuditLogs =  async () => {
    try {
      const csvContent = generateCSVContent(processedAuditLogs)
      const blob =  new Blob([csvContent], { type:  'text/csv;charset=utf-8;' })
      const link = document.createElement('a')
      const url = URL.createObjectURL(blob)
      link.setAttribute('href', _url)
      link.setAttribute('download', _`audit-logs-${new Date().toISOString().split('T')[0]}.csv`)
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (err) {
      logger.error('[SalonX] Export error: ', _err)
      setError('エクスポート中にエラーが発生しました')
    }
  }
  
  return (
    <div className = {`space-y-6 ${className}`}>
      {/* Header */}
      <div className) => setActiveTab(value as 'audit' | 'security')}>
        <TabsList>
          <TabsTrigger value="audit">設定変更ログ</TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="security">セキュリティイベント</TabsTrigger>
          )}
        </TabsList>
        
        <TabsContent value="audit">
          <AuditLogsTab
            logs={processedAuditLogs}
            filters={filters}
            onFiltersChange={setFilters}
            loading={loading}
            error={error}
            showFilters={showFilters}
            canApprove={isAdmin}
            onApprovalAction={loadAuditData}
          />
        </TabsContent>
        
        {isAdmin && (
          <TabsContent value="security">
            <SecurityEventsTab
              events={securityEvents}
              loading={loading}
              error={error}
              onResolveEvent={loadAuditData}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

AuditLogViewer.displayName = 'AuditLogViewer'
// ==============================================================================
// AUDIT LOGS TAB COMPONENT
// ==============================================================================

interface AuditLogsTabProps {
  logs:  AuditLogEntry[]
  filters) => void
  loading: boolean
  error: string | null
  showFilters: boolean
  canApprove: boolean
  onApprovalAction: () => void
}

function AuditLogsTab({
  logs, _filters, _onFiltersChange, _loading, _error, _showFilters, _canApprove, _onApprovalAction
}:  AuditLogsTabProps) {
  
  // Filters section
  const FiltersSection = showFilters ? (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FilterIcon className="h-4 w-4" />
          フィルター
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md) => onFiltersChange({
                ...filters, _category:  e.target.value as SettingCategory || undefined
              })}
            >
              <option value="">すべて</option>
              {Object.entries(CATEGORY_LABELS).map(([key, _label]) => (_<option key = {key} value) => onFiltersChange({
                ...filters, _severity:  e.target.value as ChangeSeverity || undefined
              })}
            >
              <option value="">すべて</option>
              {Object.entries(SEVERITY_LABELS).map(([key, _label]) => (_<option key = {key} value) => onFiltersChange({
                ...filters, _approvalStatus:  e.target.value as ApprovalStatus || undefined
              })}
            >
              <option value="">すべて</option>
              {Object.entries(STATUS_LABELS).map(([key, _label]) => (_<option key = {key} value) => onFiltersChange({
                ...filters, _searchQuery:  e.target.value || undefined
              })}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  ) ) => (_<AuditLogCard 
              key={log.id} 
              log={log} 
              canApprove={canApprove}
              onApprovalAction={onApprovalAction}
            />
          ))
        )}
      </div>
    </div>
  )
}

AuditLogsTab.displayName = 'AuditLogsTab'
// ==============================================================================
// AUDIT LOG CARD COMPONENT
// ==============================================================================

interface AuditLogCardProps {
  log:  AuditLogEntry
  canApprove) => void
}

function AuditLogCard({ log, _canApprove, _onApprovalAction }:  AuditLogCardProps) {
  const [processing, setProcessing] = useState(false)
  
  const handleApproval = async (approved:  boolean) => {
    if (_!canApprove || processing) return
    
    setProcessing(true)
    try {
      const supabase = createClient()
      
      // Update approval status
      const { error: error } = await supabase
        .from('settings_audit_logs')
        .update({
          approval_status, _approved_by:  approved ? (await supabase.auth.getUser()).data.user?.id , _approved_at:  approved ? new Date().toISOString() , _rejection_reason:  approved ? null , _log.id)
      
      if (error) throw error
      
      // If approved, _apply the change
      if (approved && log.requiresApproval) {
        await supabase.rpc('apply_approved_change', {
          p_change_id:  log.id
        })
      }
      
      onApprovalAction()
      
    } catch (err) {
      logger.error('[SalonX] Approval action error, _err)
    } finally {
      setProcessing(false)
    }
  }
  
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
              <Badge className={SEVERITY_COLORS[log.severity]}>
                {log.severityLabel}
              </Badge>
              <Badge className={STATUS_COLORS[log.approvalStatus]}>
                {log.statusLabel}
              </Badge>
              <span className="text-sm text-gray-500">{log.formattedDate}</span>
            </div>
            
            {/* Description */}
            <h4 className="font-medium mb-2">{log.changeDescription}</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <div>カテゴリ:  {log.categoryLabel}</div>
              <div>設定項目) => handleApproval(true)}
                disabled={processing}
                className="bg-green-600 hover: bg-green-700"
              >
                <CheckCircleIcon className="h-4 w-4 mr-1" />
                承認
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleApproval(false)}
                disabled={processing}
                className="border-red-300 text-red-600 hover: bg-red-50"
              >
                <XCircleIcon className="h-4 w-4 mr-1" />
                却下
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

AuditLogCard.displayName = 'AuditLogCard'
// ==============================================================================
// SECURITY EVENTS TAB COMPONENT
// ==============================================================================

interface SecurityEventsTabProps {
  events) => void
}

function SecurityEventsTab({ events, _loading, _error, _onResolveEvent }:  SecurityEventsTabProps) {
  const [resolving, setResolving] = useState<string | null>(null)
  
  const handleResolveEvent = async (eventId:  string) => {
    setResolving(eventId)
    try {
      const supabase = createClient()
      
      const { error: error } = await supabase
        .from('security_event_logs')
        .update({
          resolved, _resolved_by:  (await supabase.auth.getUser()).data.user?.id, _resolved_at:  new Date().toISOString(), _resolution_notes:  '管理者により解決済みとしてマークされました'
        })
        .eq('id', _eventId)
      if (error) throw error
      
      onResolveEvent()
      
    } catch (err) {
      logger.error('[SalonX] Resolve event error: ', _err)
    } finally {
      setResolving(null)
    }
  }
  
  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    )
  }
  
  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertTriangleIcon className="h-4 w-4" />
        <div>
          <h4 className="font-medium text-red-800">エラー</h4>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      </Alert>
    )
  }
  
  return (
    <div className="space-y-4">
      {events.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-gray-500">
            セキュリティイベントが見つかりませんでした
          </CardContent>
        </Card>
      ):  (
        events.map((event) => (_<Card key={event.id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <Badge className={
                      event.severity === 'critical' ? 'bg-red-100 text-red-800': 
                      event.severity === 'error' ? 'bg-orange-100 text-orange-800' , _null, _2)}
                      </pre>
                    </div>
                  )}
                </div>
                
                {!event.resolved && (
                  <Button
                    size = "sm"
                    onClick) => handleResolveEvent(event.id)}
                    disabled={resolving === event.id}
                    className="ml-4"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-1" />
                    解決済みにする
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )
}

SecurityEventsTab.displayName = 'SecurityEventsTab'
// ==============================================================================
// UTILITY FUNCTIONS
// ==============================================================================

function _generateCSVContent(logs: AuditLogEntry[]): string {
  const headers = [
    '日時',
    'カテゴリ',
    '設定項目',
    '変更内容',
    '実行者',
    '重要度',
    '承認状態',
    '承認者'
  ]
  
  const rows = logs.map(log => [
    log.formattedDate,
    log.categoryLabel,
    log.settingKey,
    log.changeDescription,
    log.userName,
    log.severityLabel,
    log.statusLabel,
    log.approverName || ''
  ])
  
  const csvContent = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n')
  return '\uFEFF' + csvContent // Add BOM for proper UTF-8 encoding
}

export default AuditLogViewer