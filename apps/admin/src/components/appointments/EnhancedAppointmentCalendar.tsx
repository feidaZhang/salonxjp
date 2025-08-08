/**
 * Enhanced Appointment Calendar - SalonX Admin Portal
 * 
 * Advanced calendar component with drag-and-drop scheduling
 * Features:
 * - Week, day, and month views
 * - Drag-and-drop appointment rescheduling
 * - Real-time conflict detection
 * - Staff availability visualization
 * - Japanese cultural compliance
 * - Mobile-responsive design
 * - Performance optimized for 60fps interactions
 */

'use client'
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Plus, MoreHorizontal, CalendarCheck, CalendarX, CalendarClock, UserPlus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { formatCustomerName } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
// Type definitions
export interface AppointmentCalendarProps {
  viewMode: 'week' | 'day' | 'month'
  currentDate: Date
  appointments: AppointmentView[]
  staffMembers: StaffMember[]
  onDateChange: (date:  Date) => void
  onAppointmentClick: (appointment:  AppointmentView) => void
  onAppointmentDrop: (appointmentId:  string, _newStartTime:  Date, _newStaffId?: string) => void
  onNewAppointment: (date?: Date, _staffId?: string) => void
  onAppointmentStatusChange: (appointmentId:  string, _newStatus:  AppointmentView['status']) => void
  className?: string
}

export interface AppointmentView {
  id: string
  startTime: Date
  endTime: Date
  customerId: string
  customerName: string
  serviceName: string
  staffId: string
  staffName: string
  status: 'confirmed' | 'waiting' | 'new' | 'cancelled' | 'completed'
  notes?: string
  isWalkIn?: boolean
  bookingSource?: string
  duration: number
  priceWithTax?: number
}

export interface StaffMember {
  id: string
  name: string
  role: string
  isActive: boolean
  color?: string
}

interface TimeSlot {
  time: string
  hour: number
  minute: number
}

interface DragState {
  isDragging: boolean
  appointmentId: string | null
  startPosition: { x: number; y: number } | null
  currentPosition: { x: number; y: number } | null
  targetSlot: { date: Date; staffId: string; time: string } | null
}

// Time slots for day and week views (_9: 00 AM - 9, '0')}: ${minute.toString().padStart(2, '0')}`, _hour, _minute
      })
    }
  }
  return slots
}

const _TIME_SLOTS = generateTimeSlots()
const _SLOT_HEIGHT = 20 // Height of each 15-minute slot in pixels

// Status configuration
const getStatusConfig = (status:  AppointmentView['status']) => {
  switch (status) {
    case 'confirmed': 
      return {
        color, _icon:  CalendarCheck, _iconColor:  'text-green-600'
      }
    case 'waiting', _icon:  CalendarClock, _iconColor:  'text-yellow-600'
      }
    case 'new', _icon:  UserPlus, _iconColor:  'text-blue-600'
      }
    case 'cancelled', _icon:  CalendarX, _iconColor:  'text-red-600'
      }
    case 'completed', _icon:  CalendarCheck, _iconColor:  'text-gray-600'
      }
    default, _icon:  CalendarCheck, _iconColor:  'text-gray-600'
      }
  }
}

export function EnhancedAppointmentCalendar({
  viewMode, _currentDate, _appointments, _staffMembers, _onDateChange, _onAppointmentClick, _onAppointmentDrop, _onNewAppointment, _onAppointmentStatusChange, _className
}:  AppointmentCalendarProps) {
  const [dragState, setDragState] = useState<DragState>({
    isDragging:  false, _appointmentId:  null, _startPosition:  null, _currentPosition:  null, _targetSlot:  null
  })

  const calendarRef = useRef<HTMLDivElement>(null)

  // Generate dates based on view mode
  const dates = useMemo(() => {
    const dates: Date[] = []
    
    if (viewMode = , _currentDate.getMonth(), _1)
      const endOfMonth =  new Date(currentDate.getFullYear(), _currentDate.getMonth() + 1, _0)
      
      // Start from the beginning of the week containing the first day
      const startDate =  new Date(startOfMonth)
      startDate.setDate(startDate.getDate() - startDate.getDay())
      
      // End at the end of the week containing the last day
      const _endDate , _[currentDate, _viewMode])

  // Filter appointments for visible dates
  const visibleAppointments =  useMemo(() => {
    return appointments.filter(appointment = > {
      const _appointmentDate , _[appointments, _dates])

  // Group appointments by date and staff
  const appointmentsByDateAndStaff =  useMemo(() => {
    const groups: { [key: string]: AppointmentView[] } = {}
    
    visibleAppointments.forEach(appointment = > {
      const _dateKey , _b) => 
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      )
    })
    
    return groups
  }, _[visibleAppointments])

  // Navigation handlers
  const navigateDate = useCallback((direction:  'prev' | 'next') => {
    const newDate = new Date(currentDate)
    
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1:  -1))
    } else if (viewMode === 'week') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 , _[currentDate, _viewMode, _onDateChange])
  const goToToday =  useCallback(() => {
    onDateChange(new Date())
  }, _[onDateChange])

  // Drag and drop handlers
  const handleMouseDown = useCallback((e:  React.MouseEvent, _appointment:  AppointmentView) => {
    e.preventDefault()
    e.stopPropagation()
    
    setDragState({
      isDragging:  true, _appointmentId:  appointment.id, startPosition:  { x, _y:  e.clientY }, currentPosition:  { x, _y:  e.clientY }, _targetSlot:  null
    })
  }, _[])

  const handleMouseMove = useCallback((e:  MouseEvent) => {
    if (_!dragState.isDragging || !dragState.appointmentId) return
    
    setDragState(prev = > ({
      ...prev, currentPosition:  { x, _y:  e.clientY }
    }))
  }, _[dragState.isDragging, _dragState.appointmentId])

  const handleMouseUp = useCallback((e:  MouseEvent) => {
    if (_!dragState.isDragging || !dragState.appointmentId || !dragState.targetSlot) {
      setDragState({
        isDragging:  false, _appointmentId:  null, _startPosition:  null, _currentPosition:  null, _targetSlot:  null
      })
      return
    }

    const { date, _staffId:  _staffId, _time:  _time} = dragState.targetSlot
    const newStartTime = new Date(date)
    const [hours, minutes] = time.split(': ').map(Number)
    newStartTime.setHours(hours, _minutes, _0, _0)

    onAppointmentDrop(dragState.appointmentId, _newStartTime, _staffId)
    
    setDragState({
      isDragging:  false, _appointmentId:  null, _startPosition:  null, _currentPosition:  null, _targetSlot:  null
    })
  }, _[dragState, _onAppointmentDrop])

  // Set up global mouse events for drag and drop
  useEffect(() => {
    if (dragState.isDragging) {
      document.addEventListener('mousemove', _handleMouseMove)
      document.addEventListener('mouseup', _handleMouseUp)
      return () => {
        document.removeEventListener('mousemove', _handleMouseMove)
        document.removeEventListener('mouseup', _handleMouseUp)
      }
    }
  }, _[dragState.isDragging, _handleMouseMove, _handleMouseUp])

  // Calculate appointment position and height
  const getAppointmentStyle = (appointment:  AppointmentView) => {
    const startTime = new Date(appointment.startTime)
    const endTime = new Date(appointment.endTime)
    
    const startMinutes = startTime.getHours() * 60 + startTime.getMinutes()
    const endMinutes = endTime.getHours() * 60 + endTime.getMinutes()
    const durationMinutes = endMinutes - startMinutes
    
    // Calculate position based on 9: 00 AM start
    const startOffset = startMinutes - (9 * 60) // 9, _height:  `${height}px`, _minHeight:  `${SLOT_HEIGHT}px`
    }
  }

  // Format date for display
  const formatDate = (date) => {
    return date.toLocaleDateString('ja-JP', {
      year:  'numeric', _month:  'long', _day:  'numeric', _weekday:  'long'
    })
  }

  // Format month/year for navigation
  const formatPeriod = () => {
    if (viewMode = , _className)} ref = {calendarRef}>
      {/* Header with navigation */}
      <div className) => navigateDate('prev')}
          >
            <ChevronLeft className = "h-4 w-4" />
          </Button>
          
          <h2 className) => navigateDate('next')}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        
        <Button
          variant="outline"
          size="sm"
          onClick={goToToday}
        >
          今日
        </Button>
      </div>

      {/* Calendar content based on view mode */}
      {viewMode === 'month' ? (
        <MonthView
          dates={dates}
          appointments={visibleAppointments}
          currentDate={currentDate}
          onDateClick={onDateChange}
          onAppointmentClick={onAppointmentClick}
        />
      ):  (
        <WeekDayView
          viewMode={viewMode}
          dates={dates}
          appointments={visibleAppointments}
          appointmentsByDateAndStaff={appointmentsByDateAndStaff}
          staffMembers={staffMembers}
          timeSlots={TIME_SLOTS}
          onAppointmentClick={onAppointmentClick}
          onAppointmentMouseDown={handleMouseDown}
          onNewAppointment={onNewAppointment}
          onAppointmentStatusChange={onAppointmentStatusChange}
          getAppointmentStyle={getAppointmentStyle}
          dragState={dragState}
          setDragState={setDragState}
        />
      )}

      {/* Drag overlay */}
      {dragState.isDragging && dragState.currentPosition && dragState.startPosition && (
        <div
          className="fixed pointer-events-none z-50 bg-primary/20 border-2 border-primary rounded-lg p-2"
          style={{
            left, _top:  dragState.currentPosition.y - dragState.startPosition.y, _width:  '200px', _height:  '40px'
          }}
        >
          <div className="text-xs font-medium text-primary">
            予約を移動中...
          </div>
        </div>
      )}
    </div>
  )
}

// Month view component
interface MonthViewProps {
  dates) => void
  onAppointmentClick: (appointment:  AppointmentView) => void
}

function _MonthView({ 
  dates, _appointments, _currentDate, _onDateClick, _onAppointmentClick 
}:  MonthViewProps) {
  const appointmentsByDate = useMemo(() => {
    const groups: { [key: string]: AppointmentView[] } = {}
    
    appointments.forEach(appointment = > {
      const _dateKey , _[appointments])

  return (
    <div className = "grid grid-cols-7 border-l border-t">
      {/* Week day headers */}
      {['日', '月', '火', '水', '木', '金', '土'].map(day => (
        <div key={day} className="p-3 text-center font-medium text-sm bg-muted/50 border-b border-r">
          {day}
        </div>
      ))}
      
      {/* Calendar days */}
      {dates.map(date => {
        const dateKey = date.toDateString()
        const dayAppointments = appointmentsByDate[dateKey] || []
        const isCurrentMonth = date.getMonth() === currentDate.getMonth()
        const isToday = date.toDateString() === new Date().toDateString()
        
        return (
          <div
            key={dateKey}
            className={cn(
              "min-h-[120px] p-2 border-b border-r cursor-pointer hover: bg-muted/50 transition-colors", _!isCurrentMonth && "bg-muted/20 text-muted-foreground", _isToday && "bg-primary/5 border-primary/30"
            )}
            onClick = {() => onDateClick(date)}
          >
            <div className = {cn(
              "text-sm font-medium mb-1", _isToday && "text-primary font-bold"
            )}>
              {date.getDate()}
            </div>
            
            <div className = "space-y-1">
              {dayAppointments.slice(0, _3).map(appointment => {
                const statusConfig = getStatusConfig(appointment.status)
                
                return (
                  <div
                    key={appointment.id}
                    className={cn(
                      "text-xs p-1 rounded border cursor-pointer hover: opacity-80 transition-opacity truncate", _statusConfig.color
                    )}
                    onClick = {(e) => {
                      e.stopPropagation()
                      onAppointmentClick(appointment)
                    }}
                    title = {`${appointment.customerName} - ${appointment.serviceName}`}
                  >
                    {new Date(appointment.startTime).toLocaleTimeString('ja-JP', {
                      hour:  '2-digit', _minute:  '2-digit'
                    })} {appointment.customerName}
                  </div>
                )
              })}
              
              {dayAppointments.length > 3 && (
                <div className="text-xs text-muted-foreground">
                  +{dayAppointments.length - 3}件
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// Week/Day view component
interface WeekDayViewProps {
  viewMode) => void
  onAppointmentMouseDown: (e:  React.MouseEvent, _appointment:  AppointmentView) => void
  onNewAppointment: (date?: Date, _staffId?: string) => void
  onAppointmentStatusChange: (appointmentId:  string, _newStatus:  AppointmentView['status']) => void
  getAppointmentStyle: (appointment:  AppointmentView) => { top: string; height: string; minHeight: string }
  dragState: DragState
  setDragState: React.Dispatch<React.SetStateAction<DragState>>
}

function _WeekDayView({
  viewMode, _dates, _appointments, _appointmentsByDateAndStaff, _staffMembers, _timeSlots, _onAppointmentClick, _onAppointmentMouseDown, _onNewAppointment, _onAppointmentStatusChange, _getAppointmentStyle, _dragState, _setDragState
}:  WeekDayViewProps) {
  return (
    <div className="flex flex-col">
      {/* Date headers */}
      <div className="flex border-b sticky top-0 bg-white z-10">
        <div className="w-16 p-2 border-r bg-muted/50" />
        {dates.map(date => {
          const isToday = date.toDateString() === new Date().toDateString()
          
          return (
            <div
              key={date.toDateString()}
              className={cn(
                "flex-1 p-2 text-center border-r", _isToday && "bg-primary/5 text-primary font-semibold"
              )}
            >
              <div className = "text-sm">
                {date.toLocaleDateString('ja-JP', { weekday:  'short' })}
              </div>
              <div className={cn(
                "text-lg font-medium", _isToday && "bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mx-auto"
              )}>
                {date.getDate()}
              </div>
            </div>
          )
        })}
      </div>

      {/* Time slots and appointments */}
      <div className="flex-1 overflow-auto">
        {timeSlots.map(timeSlot => (
          <div key={timeSlot.time} className="flex border-b border-muted/30">
            {/* Time label */}
            <div className="w-16 p-2 border-r bg-muted/30 text-xs text-muted-foreground text-center">
              {timeSlot.minute === 0 && timeSlot.time}
            </div>
            
            {/* Date columns */}
            {dates.map(date => {
              const dateKey = date.toDateString()
              
              return (
                <div
                  key={`${dateKey}-${timeSlot.time}`}
                  className="flex-1 border-r relative"
                  style={{ height:  `${SLOT_HEIGHT}px` }}
                >
                  {/* Staff slots for this time */}
                  {staffMembers.map(staff => {
                    const appointmentKey = `${dateKey}-${staff.id}`
                    const staffAppointments = appointmentsByDateAndStaff[appointmentKey] || []
                    
                    return (
                      <div
                        key={`${dateKey}-${timeSlot.time}-${staff.id}`}
                        className="absolute inset-0 hover) => onNewAppointment(date, _staff.id)}
                        onMouseOver = {(e) => {
                          if (dragState.isDragging) {
                            const newTargetSlot =  {
                              date, _staffId:  staff.id, _time:  timeSlot.time
                            }
                            setDragState(prev => ({
                              ...prev, _targetSlot:  newTargetSlot
                            }))
                          }
                        }}
                      >
                        {/* New appointment button (shows on hover) */}
                        <div className="absolute inset-0 opacity-0 group-hover, _timeSlot.minute, _0, _0)
                          
                          // Only render appointment at its start time
                          if (appointmentStartTime.getTime() !== slotTime.getTime()) {
                            return null
                          }

                          const statusConfig = getStatusConfig(appointment.status)
                          const StatusIcon = statusConfig.icon

                          return (
                            <div
                              key={appointment.id}
                              className={cn(
                                "absolute left-0 right-0 mx-1 rounded border-l-4 cursor-move shadow-sm hover: shadow-md transition-shadow", _statusConfig.color, _dragState.appointmentId = ) => onAppointmentMouseDown(e, _appointment)}
                              onClick = {(e) => {
                                e.stopPropagation()
                                if (!dragState.isDragging) {
                                  onAppointmentClick(appointment)
                                }
                              }}
                            >
                              <div className = "p-1 min-h-full flex flex-col justify-between">
                                <div className, _statusConfig.iconColor)} />
                                  <div className = "flex-1 min-w-0">
                                    <div className, _appointment.customerName.split(' ')[1] || ''
                                      )}
                                    </div>
                                    <div className="text-xs text-muted-foreground truncate">
                                      {appointment.serviceName}
                                    </div>
                                  </div>
                                  
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        className="h-4 w-4 p-0 opacity-0 group-hover: opacity-100"
                                        onClick={(e) => e.stopPropagation()}
                                      >
                                        <MoreHorizontal className = "h-3 w-3" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                      <DropdownMenuItem onClick) => onAppointmentStatusChange(appointment.id, 'confirmed')}>
                                        確認済みにする
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick = {() => onAppointmentStatusChange(appointment.id, 'completed')}>
                                        完了にする
                                      </DropdownMenuItem>
                                      <DropdownMenuItem onClick = {() => onAppointmentStatusChange(appointment.id, 'cancelled')}>
                                        キャンセルする
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                                
                                <div className="text-xs text-muted-foreground">
                                  {new Date(appointment.startTime).toLocaleTimeString('ja-JP', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })} - {new Date(appointment.endTime).toLocaleTimeString('ja-JP', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

export default EnhancedAppointmentCalendar