/**
 * Appointment Details Modal - SalonX Admin Portal
 * 
 * Comprehensive appointment viewing and editing interface
 * Features:
 * - Complete appointment information display
 * - Status management with history
 * - Inline editing capabilities
 * - Customer information integration
 * - Service and pricing details
 * - Japanese cultural compliance
 * - Action history tracking
 */

'use client'
import React, { useState, useEffect } from 'react'
import { Calendar, Clock, User, Edit, Trash2, Phone, Mail, FileText, History, CheckCircle, XCircle, AlertTriangle, MoreHorizontal, Save, X, Scissors, Palette, Users } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { formatCurrency } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { toast } from '@/lib/toast'
// Use centralized types from component.types.ts and business.types.ts
import type {
  AppointmentDetailsModalProps
} from '@/types/component.types'
import type {
  BusinessAppointment,
  AppointmentStatus
} from '@/types/business.types'
// Enhanced interfaces for appointment modal specifics
interface AppointmentEditableField<K extends keyof BusinessAppointment = keyof BusinessAppointment> {
  field: K
  isEditing: boolean
  tempValue: BusinessAppointment[K]
}

interface AppointmentHistoryEntry {
  id: string
  action: 'created' | 'updated' | 'status_changed' | 'rescheduled' | 'cancelled' | 'completed'
  timestamp: Date
  userId: string
  userName: string
  details: string
  previousValue?: string
  newValue?: string
  culturallyLogged: boolean  // Ensures proper Japanese logging
}

type EditableAppointmentFields = 'notes' | 'status' | 'startTime' | 'endTime'
// Japanese culturally compliant status configurations
const STATUS_CONFIG: Record<AppointmentStatus, {
  label: string
  color: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  culturalTone: 'polite' | 'formal' | 'business'  // Japanese appropriateness level
}> = {
  scheduled: {
    label: '予約済み',
    color: 'bg-blue-100 text-blue-800 border-blue-300',
    icon: Calendar,
    description: '予約が確定しています',
    culturalTone: 'business'
  },
  confirmed: {
    label: '確認済み',
    color: 'bg-green-100 text-green-800 border-green-300',
    icon: CheckCircle,
    description: 'ご予約の確認をいただきました',
    culturalTone: 'polite'
  },
  in_progress: {
    label: '施術中',
    color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    icon: Clock,
    description: '現在施術を行っています',
    culturalTone: 'business'
  },
  completed: {
    label: '完了',
    color: 'bg-gray-100 text-gray-800 border-gray-300',
    icon: CheckCircle,
    description: '施術が完了いたしました',
    culturalTone: 'polite'
  },
  cancelled: {
    label: 'キャンセル',
    color: 'bg-red-100 text-red-800 border-red-300',
    icon: XCircle,
    description: 'キャンセルされました',
    culturalTone: 'formal'
  },
  no_show: {
    label: '無断キャンセル',
    color: 'bg-red-100 text-red-800 border-red-300',
    icon: AlertTriangle,
    description: 'ご来店いただけませんでした',
    culturalTone: 'formal'
  }
} as const

// Service category icons
const _SERVICE_ICONS = {
  'カット': Scissors,
  'カラー': Palette,
  'パーマ': Users,
  'ケア': FileText
} as const

// Type-safe appointment history with cultural compliance
const getMockHistory = (appointmentId:  string), _action:  'created', _timestamp:  new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), _userId:  'staff1', _userName:  '受付 太郎', _details:  'ご予約を承りました', _// More polite phrasing
      culturallyLogged:  true
    }, {
      id:  `hist_${appointmentId}_2`, _action:  'status_changed', _timestamp:  new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), _userId:  'staff1', _userName:  '受付 太郎', _details:  'ご予約の確認をいただきました', _// More polite phrasing
      previousValue:  'scheduled', _newValue:  'confirmed', _culturallyLogged:  true
    }
  ]
}

export function AppointmentDetailsModal({
  isOpen, _onClose, _appointment, _onUpdate, _onDelete, _className
}:  AppointmentDetailsModalProps) {
  // Type-safe state management
  const [activeTab, setActiveTab] =  useState<'details' | 'customer' | 'history'>('details')
  const [editableFields, setEditableFields] =  useState<Map<EditableAppointmentFields, _AppointmentEditableField>>(new Map())
  const [isDeleting, setIsDeleting] =  useState<boolean>(false)
  const [showDeleteConfirm, setShowDeleteConfirm] =  useState<boolean>(false)
  const [appointmentHistory, setAppointmentHistory] =  useState<AppointmentHistoryEntry[]>([])

  // Load appointment history when modal opens
  useEffect(() => {
    if (isOpen) {
      const history =  getMockHistory(appointment.id)
      setAppointmentHistory(history)
    }
  }, _[isOpen, _appointment.id])

  // Get status configuration
  const statusConfig = STATUS_CONFIG[appointment.status]
  const StatusIcon = statusConfig.icon
  const ServiceIcon = SERVICE_ICONS[appointment.serviceCategory as keyof typeof SERVICE_ICONS] || FileText

  // Type-safe field editing handlers
  const startEditing = <K extends EditableAppointmentFields>(field:  K), {
        field, _isEditing:  true, _tempValue:  appointment[field]
      })
      return newMap
    })
  }

  const cancelEditing = (field, _error)
      // Japanese cultural compliance - polite error message
      toast.error('申し訳ございません、保存に失敗いたしました')
    }
  }

  const updateTempValue = <K extends EditableAppointmentFields>(
    field:  K, _value:  BusinessAppointment[K]
  ), { ...current, _tempValue:  value })
      }
      return newMap
    })
  }

  // Type-safe status change with cultural compliance
  const handleStatusChange = async (newStatus, _error)
      // Japanese cultural compliance - polite error message
      toast.error('申し訳ございません、ステータス変更に失敗いたしました')
    }
  }

  // Type-safe appointment deletion with cultural compliance
  const handleDelete = async ():  Promise<void> => {
    if (!showDeleteConfirm) {
      setShowDeleteConfirm(true)
      return
    }

    setIsDeleting(true)
    try {
      await onDelete(appointment.id)
      
      // Japanese cultural compliance - respectful deletion message
      toast.success('ご予約を削除いたしました')
      onClose()
    } catch (error, _error)
      
      // Japanese cultural compliance - apologetic error message
      toast.error('申し訳ございません、削除処理に失敗いたしました')
    } finally {
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  // Type-safe editable field renderer
  const renderEditableField = (
    field:  EditableAppointmentFields, _label:  string, _value:  string | null | undefined, _type:  'text' | 'textarea' | 'datetime-local' = 'text'
  )) => updateTempValue(field, _e.target.value)}
                className="flex-1 min-h-[60px] p-3 rounded-md border border-input bg-background text-sm"
              />
            ):  type === 'datetime-local' ? (
              <Input
                type="datetime-local"
                value={editData?.tempValue || ''}
                onChange={(e) => updateTempValue(field, _e.target.value)}
                className="flex-1"
              />
            ):  (
              <Input
                value={editData?.tempValue || ''}
                onChange={(e) => updateTempValue(field, _e.target.value)}
                className = "flex-1"
              />
            )}
            <Button size) => saveField(field)}>
              <Save className = "h-3 w-3" />
            </Button>
            <Button size) => cancelEditing(field)}>
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        <div className="flex items-center justify-between group">
          <span className="text-sm">{value || '未設定'}</span>
          <Button
            size="sm"
            variant="ghost"
            className="opacity-0 group-hover: opacity-100 transition-opacity"
            onClick={() => startEditing(field)}
          >
            <Edit className="h-3 w-3" />
          </Button>
        </div>
      </div>
    )
  }

  // Type-safe Japanese date/time formatting functions

  const formatTime = (date:  Date), {
      hour:  '2-digit', _minute:  '2-digit'
    })
  }

  const formatDuration = (minutes, _className)}>
        <DialogHeader>
          <DialogTitle className = "flex items-center justify-between">
            <div className, _statusConfig.color)}>
                <StatusIcon className = "h-3 w-3 mr-1" />
                {statusConfig.label}
              </Badge>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant) => handleStatusChange('confirmed')}>
                    <CheckCircle className = "h-4 w-4 mr-2" />
                    確認済みにする
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick) => handleStatusChange('completed')}>
                    <CheckCircle className = "h-4 w-4 mr-2" />
                    完了にする
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick) => handleStatusChange('cancelled')}>
                    <XCircle className="h-4 w-4 mr-2" />
                    キャンセルする
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={handleDelete}
                    className="text-red-600 focus: text-red-600"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    削除
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="details">詳細情報</TabsTrigger>
            <TabsTrigger value="customer">お客様情報</TabsTrigger>
            <TabsTrigger value="history">履歴</TabsTrigger>
          </TabsList>

          {/* Appointment Details Tab */}
          <TabsContent value="details" className="space-y-6">
            <div className="grid grid-cols-1 lg, {
                          year:  'numeric', _month:  'long', _day:  'numeric', _weekday:  'long'
                        })}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">時間</Label>
                      <div className="font-medium">
                        {formatTime(appointment.startTime)} - {formatTime(appointment.endTime)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground">所要時間</Label>
                      <div className="font-medium">
                        {formatDuration(appointment.duration)}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">予約方法</Label>
                      <div className="font-medium">
                        {appointment.isWalkIn ? '飛び込み' , _statusConfig.color)}>
                        <StatusIcon className = "h-3 w-3 mr-1" />
                        {statusConfig.label}
                      </Badge>
                      <p className, '備考', _appointment.notes || '備考なし', 'textarea')}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customer Information Tab */}
          <TabsContent value = "customer" className, _index) => (_<div key={entry.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                          <History className="h-4 w-4" />
                        </div>
                        {index < appointmentHistory.length - 1 && (
                          <div className="w-px h-8 bg-border" />
                        )}
                      </div>
                      
                      <div className="flex-1 pb-4">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm">{entry.details}</p>
                          <time className="text-xs text-muted-foreground">
                            {entry.timestamp.toLocaleString('ja-JP')}
                          </time>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          操作者:  {entry.userName}
                        </p>
                        {entry.previousValue && entry.newValue && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {entry.previousValue} → {entry.newValue}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Delete Confirmation */}
        {showDeleteConfirm && (
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              この予約を完全に削除しますか？この操作は取り消すことができません。
              <div className="flex gap-2 mt-2">
                <Button 
                  size="sm" 
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? '削除中...' ) => setShowDeleteConfirm(false)}
                  disabled={isDeleting}
                >
                  キャンセル
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            閉じる
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default AppointmentDetailsModal