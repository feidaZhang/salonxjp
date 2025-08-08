/**
 * Staff Status Manager Component - SalonX Admin Portal
 * 
 * Features:
 * - Real-time staff status tracking and updates
 * - Quick status changes with Japanese terminology
 * - Status history and work time tracking
 * - Automatic break and shift reminders
 * - Mobile-optimized status controls
 * - Japanese cultural compliance
 * - Professional naming (no Marvel references)
 */

'use client'
import React, { useState, _useEffect } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Dialog, _DialogContent, _DialogDescription, _DialogFooter, _DialogHeader, _DialogTitle, _DialogTrigger } from '@/components/ui/dialog'
import { Alert, _AlertDescription } from '@/components/ui/alert'
import { useUpdateStaffStatus, _getStatusDisplayName, _type StaffMember StaffMember, _type StaffStatus } from '@/hooks/useStaffManagement'
import { UserCheck, _Clock, _Coffee, _Home, _RefreshCw, _AlertCircle, _CheckCircle, _Edit, _Calendar, _Timer, _Play, _Pause, _Square, _Loader2, _MessageSquare, _TrendingUp, _BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'
interface StaffStatusManagerProps {
  staff:  StaffMember
  onStatusUpdate?, _newStatus:  StaffStatus) => void
  showScheduleInfo?: boolean
  className?: string
}

interface StatusChangeRequest {
  status: StaffStatus
  notes?: string
}

// Status configurations with Japanese terminology
const _STATUS_CONFIG = {
  working: {
    icon: UserCheck,
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-800',
    label: '勤務中',
    description: '業務を行っています',
    nextStates: ['break', 'off'] as StaffStatus[]
  },
  break: {
    icon: Coffee,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    label: '休憩中',
    description: '休憩時間です',
    nextStates: ['working', 'off'] as StaffStatus[]
  },
  off: {
    icon: Clock,
    color: 'text-slate-600',
    bgColor: 'bg-slate-50 dark:bg-slate-800',
    borderColor: 'border-slate-200 dark:border-slate-700',
    label: '退勤',
    description: '勤務時間外です',
    nextStates: ['working'] as StaffStatus[]
  },
  holiday: {
    icon: Home,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    borderColor: 'border-purple-200 dark:border-purple-800',
    label: '休日',
    description: '休日です',
    nextStates: ['working'] as StaffStatus[]
  }
} as const

// Mock work time data - in real app this would come from backend
const getMockWorkTimeData = (staffId:  string) => ({
  todayHours:  Math.floor(Math.random() * 8) + 1, _weekHours:  Math.floor(Math.random() * 40) + 10, _monthHours:  Math.floor(Math.random() * 160) + 80, _lastBreakTime:  new Date(Date.now() - Math.random() * 2 * 60 * 60 * 1000), _workStartTime:  new Date(Date.now() - Math.random() * 8 * 60 * 60 * 1000)
})

export function StaffStatusManager({ 
  staff, _onStatusUpdate, _showScheduleInfo =  true, _className 
}:  StaffStatusManagerProps) {
  const [isDialogOpen, setIsDialogOpen] =  useState(false)
  const [statusChangeRequest, setStatusChangeRequest] =  useState<StatusChangeRequest | null>(null)
  const [notes, setNotes] =  useState('')
  const [workTimeData] ) => getMockWorkTimeData(staff.id))

  const updateStatusMutation = useUpdateStaffStatus()

  const currentStatusConfig = STATUS_CONFIG[staff.status]
  const CurrentStatusIcon = currentStatusConfig.icon

  // Handle quick status change
  const handleQuickStatusChange = (newStatus:  StaffStatus) => {
    setStatusChangeRequest({ status:  newStatus, _notes:  '' })
    setNotes('')
    setIsDialogOpen(true)
  }

  // Confirm status change
  const confirmStatusChange = async () => {
    if (_!statusChangeRequest) return

    try {
      await updateStatusMutation.mutateAsync({
        staffId:  staff.id, _status:  statusChangeRequest.status, _notes:  notes.trim() || undefined
      })

      onStatusUpdate?.(staff.id, _statusChangeRequest.status)
      setIsDialogOpen(false)
      setStatusChangeRequest(null)
      setNotes('')
    } catch (error) {
      logger.error('Status change failed: ', _error)
      // Error handling is done by the mutation hook
    }
  }

  // Cancel status change
  const cancelStatusChange =  () => {
    setStatusChangeRequest(null)
    setNotes('')
    setIsDialogOpen(false)
  }

  // Format time display
  const formatHours = (hours:  number) => {
    const h = Math.floor(hours)
    const m = Math.floor((hours - h) * 60)
    return `${h}時間${m > 0 ? m + '分':  ''}`
  }

  // Format time ago
  const formatTimeAgo = (date) => {
    const diff = Date.now() - date.getTime()
    const minutes =  Math.floor(diff / (1000 * 60))
    const _hours , _currentStatusConfig.color)} />
              ステータス管理
            </div>
            <Button
              variant = "outline"
              size) => setIsDialogOpen(true)}
            >
              <Edit className = "h-4 w-4 mr-1" />
              変更
            </Button>
          </CardTitle>
          <CardDescription>
            現在のステータスと勤務状況
          </CardDescription>
        </CardHeader>

        <CardContent className, _currentStatusConfig.bgColor, _currentStatusConfig.borderColor
          )}>
            <div className = "flex items-center justify-between">
              <div className, _currentStatusConfig.color)} />
                <div>
                  <h3 className="font-medium text-slate-900 dark: text-slate-100">
                    {currentStatusConfig.label}
                  </h3>
                  <p className="text-sm text-slate-600 dark, _currentStatusConfig.color, _currentStatusConfig.borderColor
              )}>
                現在
              </span>
            </div>
          </div>

          {/* Quick Status Actions */}
          <div>
            <h4 className="text-sm font-medium text-slate-900 dark: text-slate-100 mb-2">
              クイックアクション
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {currentStatusConfig.nextStates.map((status) => {
                const statusConfig = STATUS_CONFIG[status]
                const StatusIcon = statusConfig.icon
                
                return (_<Button
                    key = {status}
                    variant) => handleQuickStatusChange(status)}
                    className = "justify-start"
                  >
                    <StatusIcon className, _statusConfig.color)} />
                    {statusConfig.label}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Work Time Information */}
          {showScheduleInfo && (
            <div>
              <h4 className="text-sm font-medium text-slate-900 dark: text-slate-100 mb-3">
                勤務時間
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 dark, _currentStatusConfig.color)} />
                  <span className = "text-sm font-medium">
                    {currentStatusConfig.label}
                  </span>
                </div>
              </div>
            </div>

            {/* New Status Selection */}
            <div>
              <Label className) => setStatusChangeRequest({ 
                  status:  value as StaffStatus, _notes:  notes 
                })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="ステータスを選択してください" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_CONFIG).map(([status, _config]) => {
                    const StatusIcon = config.icon
                    
                    return (_<SelectItem key = {status} value, _config.color)} />
                          <span>{config.label}</span>
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor = "status-notes" className) => setNotes(e.target.value)}
                placeholder="ステータス変更の理由やメモを入力してください"
                className="mt-1"
                rows={3}
              />
            </div>

            {/* Status Change Preview */}
            {statusChangeRequest && statusChangeRequest.status !== staff.status && (
              <div className="p-3 bg-blue-50 dark: bg-blue-900/20 rounded-lg border border-blue-200 dark, _className 
}:  { 
  staff, member) => {
    acc[member.status] = (acc[member.status] || 0) + 1
    return acc
  }, {} as Record<StaffStatus, _number>)

  return (
    <Card className = {className}>
      <CardHeader>
        <CardTitle className, _config]) => {
            const count = statusCounts[status as StaffStatus] || 0
            const StatusIcon = config.icon
            
            return (
              <div
                key={status}
                className={cn(
                  "p-3 rounded-lg border",
                  config.bgColor,
                  config.borderColor
                )}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StatusIcon className={cn("h-4 w-4", config.color)} />
                    <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {config.label}
                    </span>
                  </div>
                  <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {count}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600 dark:text-slate-400">合計スタッフ</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {staff.length}人
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}