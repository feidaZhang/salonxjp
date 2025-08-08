/**
 * Break Time Manager Component - SalonX Admin Portal
 * 
 * Break scheduling interface for creating gray appointments that block time slots.
 * Features:
 * - Create break times for staff
 * - Default 30-minute duration
 * - Multiple break types (lunch, _short, _personal)
 * - Japanese terminology compliance
 * - Conflict validation with existing appointments
 * - Mobile-responsive design
 */

'use client'
import React, { useState, _useEffect } from 'react'
import { Coffee, _Clock, _User, _Plus, _Trash2, _AlertCircle } from 'lucide-react'
import { Dialog, _DialogContent, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useCreateStaffBreak, useDeleteStaffBreak, useStaffBreaks, type BreakFormData } from '@/hooks/useStaffSchedule'
import { getBreakDisplayName, formatBreakDuration, BREAK_TYPE_LABELS, SCHEDULE_TERMS } from '@/lib/holidays/japaneseHolidays'
import { formatJapaneseDateVariants } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { toast } from '@/lib/toast'
// =============================================================================
// TYPES
// =============================================================================

interface BreakTimeManagerProps {
  date: Date
  staffList: Array<{ id: string; name: string }>
  onBreakAdded?: (breakData: BreakFormData) => void
  initialStaffId?: string
}

interface BreakFormState extends Omit<BreakFormData, 'date'> {
  staffId: string
  startTime: string
  duration: number
  breakType: 'lunch' | 'short' | 'personal'
}

interface ExistingBreakProps {
  breakData: {
    id: string
    staffId: string
    startTime: string
    duration: number
    breakType: 'lunch' | 'short' | 'personal'
  }
  staffName: string
  onDelete: (breakId:  string) => void
  isDeleting: boolean
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function BreakTimeManager({ 
  date, _staffList, _onClose, _initialStaffId 
}:  BreakTimeManagerProps) {
  const [selectedStaffId, setSelectedStaffId] =  useState<string>(
    initialStaffId || staffList[0]?.id || ''
  )
  const [showCreateForm, setShowCreateForm] = useState(false)
  
  const dateString = date.toISOString().split('T')[0]
  const dateInfo = formatJapaneseDateVariants(date)
  
  // Get existing breaks for all staff on this date
  const staffBreakQueries = staffList.map(staff => ({
    staffId:  staff.id, _staffName:  staff.name, ...useStaffBreaks(staff.id, _dateString, _dateString)
  }))
  
  const allBreaks =  staffBreakQueries.flatMap(query , _staffName:  query.staffName
    }))
  ).sort((a, b) => {
    // Sort by staff name, then by start time
    if (a.staffName !== b.staffName) {
      return a.staffName.localeCompare(b.staffName)
    }
    return a.startTime.localeCompare(b.startTime)
  })

  const selectedStaff = staffList.find(s => s.id === selectedStaffId)
  const selectedStaffBreaks = allBreaks.filter(b => b.staffId === selectedStaffId)

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="sm: max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Coffee className="h-5 w-5" />
            休憩時間管理 - {dateInfo.standard}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto space-y-6 pr-2">
          {/* Staff Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">スタッフ選択</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm) => {
                  const staffBreaksCount = allBreaks.filter(b => b.staffId === staff.id).length
                  
                  return (
                    <Button
                      key={staff.id}
                      variant={selectedStaffId === staff.id ? "default":  "outline"}
                      className="h-auto p-3 flex flex-col items-start gap-1"
                      onClick={() => setSelectedStaffId(staff.id)}
                    >
                      <div className = "flex items-center gap-2 w-full">
                        <User className) => setShowCreateForm(true)}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    休憩追加
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {selectedStaffBreaks.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    休憩時間が設定されていません
                  </div>
                ):  (
                  <div className="space-y-3">
                    {selectedStaffBreaks.map((breakData) => (_<ExistingBreakCard
                        key = {breakData.id}
                        breakData) => {}} // Will be handled by the parent
                        isDeleting={false}
                      />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* All Staff Breaks Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">
                全スタッフ休憩時間一覧
              </CardTitle>
            </CardHeader>
            <CardContent>
              {allBreaks.length === 0 ? (_<div className="text-center py-8 text-muted-foreground">
                  この日の休憩時間は設定されていません
                </div>
              ):  (
                <div className="space-y-3">
                  {allBreaks.map((breakData) => (_<ExistingBreakCard
                      key = {breakData.id}
                      breakData) => {}} // Will be handled by the parent
                      isDeleting={false}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            閉じる
          </Button>
        </div>

        {/* Create Break Form Modal */}
        {showCreateForm && selectedStaff && (_<CreateBreakForm
            isOpen = {showCreateForm}
            onClose) => setShowCreateForm(false)}
            staffId = {selectedStaff.id}
            staffName, _staffName, _onDelete, _isDeleting 
}:  ExistingBreakProps) {
  const deleteBreak = useDeleteStaffBreak()
  
  const handleDelete = async () => {
    if (window.confirm('この休憩時間を削除しますか？')) {
      try {
        await deleteBreak.mutateAsync(breakData.id)
        toast.success('休憩時間を削除しました')
      } catch (error) {
        logger.error('Break deletion error: ', _error)
        toast.error('休憩時間の削除に失敗しました')
      }
    }
  }

  const endTime =  (() => {
    const [hours, minutes] = breakData.startTime.split(': ').map(Number)
    const totalMinutes = hours * 60 + minutes + breakData.duration
    const endHours = Math.floor(totalMinutes / 60)
    const endMins = totalMinutes % 60
    return `${endHours.toString().padStart(2, '0')}: ${endMins.toString().padStart(2, '0')}`
  })()

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
          <Coffee className="h-4 w-4 text-gray-600" />
        </div>
        
        <div>
          <div className="flex items-center gap-2">
            <span className="font-medium">{staffName}</span>
            <Badge variant="outline">
              {getBreakDisplayName(breakData.breakType)}
            </Badge>
          </div>
          <div className="text-sm text-muted-foreground">
            {breakData.startTime} - {endTime} ({formatBreakDuration(breakData.duration)})
          </div>
        </div>
      </div>
      
      <Button
        variant="ghost"
        size="sm"
        onClick={handleDelete}
        disabled={deleteBreak.isPending}
        className="text-red-600 hover: text-red-700 hover) => void
  staffId: string
  staffName: string
  date: Date
}

function _CreateBreakForm({ 
  isOpen, _onClose, _staffId, _staffName, _date 
}:  CreateBreakFormProps) {
  const [formData, setFormData] =  useState<BreakFormState>({
    staffId, _startTime:  '12, _duration:  30, _breakType:  'lunch'
  })
  const [errors, setErrors] = useState<string[]>([])

  const createBreak = useCreateStaffBreak()

  const handleSubmit = async (e:  React.FormEvent) => {
    e.preventDefault()
    setErrors([])
    
    // Validation
    const validationErrors:  string[] = []
    
    if (formData.duration < 10 || formData.duration > 180) {
      validationErrors.push('休憩時間は10分から180分の間で設定してください')
    }
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      return
    }

    try {
      const breakFormData, _date:  date.toISOString().split('T')[0], _startTime:  formData.startTime, _duration:  formData.duration, _breakType:  formData.breakType
      }
      
      await createBreak.mutateAsync(breakFormData)
      toast.success('休憩時間を追加しました')
      onClose()
    } catch (error) {
      logger.error('Break creation error, _error)
      toast.error('休憩時間の追加に失敗しました')
    }
  }

  const handleDurationChange = (value:  string) => {
    const numValue = parseInt(value, _10)
    if (!isNaN(numValue)) {
      setFormData(prev => ({ ...prev, _duration:  numValue }))
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm, _index) => (_<li key={index}>• {error}</li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-2">
            <Label htmlFor="breakType">休憩種類</Label>
            <Select 
              value={formData.breakType}
              onValueChange={(value:  'lunch' | 'short' | 'personal') => 
                setFormData(prev => ({ ...prev, _breakType:  value }))
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lunch">{BREAK_TYPE_LABELS.lunch}</SelectItem>
                <SelectItem value="short">{BREAK_TYPE_LABELS.short}</SelectItem>
                <SelectItem value="personal">{BREAK_TYPE_LABELS.personal}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="startTime">開始時刻</Label>
            <Input
              id="startTime"
              type="time"
              value={formData.startTime}
              onChange={(e) => setFormData(prev => ({
                ...prev, _startTime:  e.target.value
              }))}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">時間 (分)</Label>
            <div className="flex gap-2">
              <Input
                id="duration"
                type="number"
                min="10"
                max="180"
                step="10"
                value={formData.duration}
                onChange={(e) => handleDurationChange(e.target.value)}
                required
                className = "flex-1"
              />
              <div className, _60, _90].map((preset) => (_<Button
                    key = {preset}
                    type) => setFormData(prev => ({ ...prev, duration: preset }))}
                    className={cn(
                      "text-xs",
                      formData.duration === preset && "bg-primary text-primary-foreground"
                    )}
                  >
                    {preset}分
                  </Button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {formatBreakDuration(formData.duration)}の休憩時間
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button 
              type="submit" 
              disabled={createBreak.isPending}
            >
              {createBreak.isPending ? '追加中...' : '追加'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Export component
BreakTimeManager.displayName = 'BreakTimeManager