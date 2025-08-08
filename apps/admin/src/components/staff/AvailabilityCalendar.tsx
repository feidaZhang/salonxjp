/**
 * Availability Calendar Component - SalonX Admin Portal
 * 
 * Visual calendar component with time slots for staff scheduling.
 * Features:
 * - 10-minute time slot display
 * - Break times appear as gray blocks
 * - Staff availability visualization
 * - Mobile-responsive design for tablet use
 * - Japanese cultural compliance
 * - Click-to-edit schedule functionality
 */

'use client'
import React, { useState, useMemo } from 'react'
import { Clock, User, Coffee, AlertCircle, Edit } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useUpsertStaffSchedule, type DailyScheduleView, type ScheduleFormData, type StaffScheduleData, type StaffBreakData } from '@/hooks/useStaffSchedule'
import { generateTimeSlots, isTimeSlotBlocked, getBreakDisplayName, formatBreakDuration, SCHEDULE_TERMS } from '@/lib/holidays/japaneseHolidays'
import { cn } from '@/lib/utils'
import { toast } from '@/lib/toast'
// =============================================================================
// TYPES
// =============================================================================

interface AvailabilityCalendarProps {
  date: Date
  dailyView: DailyScheduleView | undefined
  onStaffSelect?: (staffId:  string) => void
  selectedStaffId?: string | null
  className?: string
}

interface TimeSlotProps {
  time: string
  staffId: string
  staffName: string
  isWorking: boolean
  isBlocked: boolean
  blockInfo?: {
    type: 'break' | 'appointment' | 'blocked'
    title: string
    duration?: number
  }
  isSelected: boolean
  onClick: () => void
}

interface ScheduleEditModalProps {
  isOpen: boolean
  onClose: () => void
  staffId: string
  staffName: string
  date: Date
  currentSchedule?: {
    startTime: string | null
    endTime: string | null
    isWorking: boolean
    notes?: string
  }
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function AvailabilityCalendar({
  date,
  dailyView,
  onStaffSelect,
  selectedStaffId,
  className
}: AvailabilityCalendarProps) {
  const [editingStaff, setEditingStaff] = useState<{
    staffId: string
    staffName: string
  } | null>(null)
  
  const timeSlots = useMemo(() => generateTimeSlots(9, 21), [])

  // Handle staff header click for selection
  const handleStaffHeaderClick = (staffId:  string) => {
    onStaffSelect?.(staffId)
  }

  // Handle schedule edit
  const handleScheduleEdit = (staffId:  string, _staffName:  string, _schedule?: StaffScheduleData) => {
    setEditingStaff({ staffId, _staffName, _schedule })
  }

  if (!dailyView) {
    return (
      <Card className = {cn("w-full", _className)}>
        <CardContent className = "p-6">
          <div className, _className)}>
        <CardHeader className = "pb-4">
          <CardTitle className, _`grid-cols-${Math.min(dailyView.staffSchedules.length, _6)}`
                )}>
                  {dailyView.staffSchedules.map((staffSchedule) => (_<StaffHeader
                      key = {staffSchedule.staff.id}
                      staff) => handleStaffHeaderClick(staffSchedule.staff.id)}
                      onEdit = {() => handleScheduleEdit(staffSchedule.staff.id, _staffSchedule.staff.name, _staffSchedule.schedule
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Time Slots Grid */}
              <div className = "max-h-[600px] overflow-y-auto">
                {timeSlots.map((timeSlot) => (_<div key={timeSlot} className="grid grid-cols-[80px_1fr] border-b border-muted/20 hover: bg-muted/5">
                    {/* Time Label */}
                    <div className="p-2 border-r border-muted/20 text-xs text-muted-foreground bg-muted/30">
                      {timeSlot}
                    </div>
                    
                    {/* Staff Time Slots */}
                    <div className={cn(
                      "grid gap-px", _`grid-cols-${Math.min(dailyView.staffSchedules.length, _6)}`
                    )}>
                      {dailyView.staffSchedules.map((staffSchedule) => {
                        const blocked = isTimeSlotBlocked(timeSlot, _staffSchedule.breaks.map(b => ({
                          id:  b.id, _startTime:  b.startTime, _duration:  b.duration, _type:  b.breakType, _displayName:  getBreakDisplayName(b.breakType)
                        })))
                        
                        return (
                          <TimeSlot
                            key={`${staffSchedule.staff.id}-${timeSlot}`}
                            time={timeSlot}
                            staffId={staffSchedule.staff.id}
                            staffName={staffSchedule.staff.name}
                            isWorking={staffSchedule.schedule?.isWorking || false}
                            isBlocked={blocked.blocked}
                            blockInfo={blocked.breakInfo}
                            isSelected={selectedStaffId === staffSchedule.staff.id}
                            onClick={() => handleStaffHeaderClick(staffSchedule.staff.id)}
                          />
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Edit Modal */}
      {editingStaff && (
        <ScheduleEditModal
          isOpen = {true}
          onClose) => setEditingStaff(null)}
          staffId={editingStaff.staffId}
          staffName={editingStaff.staffName}
          date={date}
          currentSchedule={editingStaff.schedule}
        />
      )}
    </>
  )
}

// =============================================================================
// STAFF HEADER COMPONENT
// =============================================================================

interface StaffHeaderProps {
  staff:  { id) => void
  onEdit: () => void
}

function _StaffHeader({ 
  staff, _schedule, _breaks, _isSelected, _onClick, _onEdit 
}:  StaffHeaderProps) {
  return (
    <div 
      className={cn(
        "p-3 bg-white border-r border-muted/20 cursor-pointer transition-all hover, _isSelected && "bg-primary/10 border-primary/30"
      )}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            <User className="h-4 w-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{staff.name}</p>
            <p className="text-xs text-muted-foreground">
              {staff.role === 'owner' ? 'オーナー':  
               staff.role === 'manager' ? 'マネージャー' ) => {
            e.stopPropagation()
            onEdit()
          }}
          className="h-6 w-6 p-0"
        >
          <Edit className="h-3 w-3" />
        </Button>
      </div>
      
      <div className="mt-2 space-y-1">
        {schedule?.isWorking ? (
          <Badge variant="outline" className="text-xs bg-green-50 text-green-700">
            {schedule.startTime} - {schedule.endTime}
          </Badge>
        ):  (
          <Badge variant="secondary" className="text-xs">
            休み
          </Badge>
        )}
        
        {breaks.length > 0 && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Coffee className="h-3 w-3" />
            <span>{breaks.length}件</span>
          </div>
        )}
      </div>
    </div>
  )
}

// =============================================================================
// TIME SLOT COMPONENT
// =============================================================================

function _TimeSlot({
  time, _staffId, _staffName, _isWorking, _isBlocked, _blockInfo, _isSelected, _onClick
}:  TimeSlotProps) {
  const getSlotClassName = () => {
    if (isBlocked) {
      return "bg-gray-200 text-gray-600 border-gray-300"
    }
    if (!isWorking) {
      return "bg-red-50 text-red-400 border-red-200"
    }
    if (isSelected) {
      return "bg-primary/20 text-primary border-primary/40"
    }
    return "bg-green-50 text-green-600 border-green-200 hover: bg-green-100"
  }

  const getSlotContent = () => {
    if (isBlocked && blockInfo) {
      return (
        <div className = "text-center">
          <Coffee className, _getSlotClassName()
      )}
      onClick={onClick}
      title={`${staffName} - ${time} ${isBlocked ? `(${blockInfo?.displayName})`:  ''}`}
    >
      {getSlotContent()}
    </div>
  )
}

// =============================================================================
// SCHEDULE EDIT MODAL
// =============================================================================

function _ScheduleEditModal({
  isOpen, _onClose, _staffId, _staffName, _date, _currentSchedule
}:  ScheduleEditModalProps) {
  const [formData, setFormData] =  useState<ScheduleFormData>({
    staffId, _date:  date.toISOString().split('T')[0], _startTime:  currentSchedule?.startTime || '09, _endTime:  currentSchedule?.endTime || '18, _isWorking:  currentSchedule?.isWorking ?? true, _notes:  currentSchedule?.notes || ''
  })

  const upsertSchedule = useUpsertStaffSchedule()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      await upsertSchedule.mutateAsync(formData)
      toast.success('スケジュールを保存しました')
      onClose()
    } catch (error) {
      logger.error('Schedule save error: ', _error)
      toast.error('スケジュールの保存に失敗しました')
    }
  }

  const handleWorkingToggle = (isWorking:  boolean) => {
    setFormData(prev => ({
      ...prev, _isWorking, _startTime:  isWorking ? (prev.startTime || '09, _endTime:  isWorking ? (prev.endTime || '18) => handleWorkingToggle(value = ) => setFormData(prev => ({
                      ...prev, _startTime:  e.target.value
                    }))}
                    required={formData.isWorking}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="endTime">終了時刻</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.endTime || ''}
                    onChange={(e) => setFormData(prev => ({
                      ...prev, _endTime:  e.target.value
                    }))}
                    required={formData.isWorking}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="notes">備考</Label>
                <Input
                  id="notes"
                  placeholder="備考を入力..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    notes: e.target.value
                  }))}
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button 
              type="submit" 
              disabled={upsertSchedule.isPending}
            >
              {upsertSchedule.isPending ? '保存中...' : '保存'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Export component
AvailabilityCalendar.displayName = 'AvailabilityCalendar