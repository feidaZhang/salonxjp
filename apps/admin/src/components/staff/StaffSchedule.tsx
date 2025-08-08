/**
 * Staff Schedule Component - SalonX Admin Portal
 * 
 * Main schedule management interface with daily view.
 * Features:
 * - Daily schedule management for all staff
 * - Break time scheduling (gray appointments)
 * - Japanese holiday integration (optional work days)
 * - 10-minute time slot display
 * - Admin-only schedule control
 * - Mobile-responsive design for tablet use
 * - Japanese cultural compliance
 */

'use client'
import React, { useState, _useMemo } from 'react'
import { Calendar, _Clock, _Users, _Plus, _Settings, _AlertCircle } from 'lucide-react'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, _TabsContent, _TabsList, _TabsTrigger } from '@/components/ui/tabs'
import { Calendar } from '@/components/ui/calendar'
import { Alert, _AlertDescription } from '@/components/ui/alert'
import { AvailabilityCalendar } from './AvailabilityCalendar'
import { BreakTimeManager } from './BreakTimeManager'
import { useDailyScheduleView, _useCanManageSchedules, _type DailyScheduleView } from '@/hooks/useStaffSchedule'
import { getScheduleDisplayInfo, _formatBreakDuration, _getBreakDisplayName, _SCHEDULE_TERMS } from '@/lib/holidays/japaneseHolidays'
import { formatJapaneseDateVariants } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
// =============================================================================
// TYPES
// =============================================================================

interface StaffScheduleProps {
  className?: string
  initialDate?, _initialDate = new Date() }:  StaffScheduleProps) {
  const [viewMode, setViewMode] = useState<ScheduleViewMode>({
    mode:  'daily', _date:  initialDate
  })
  const [selectedStaffId, setSelectedStaffId] =  useState<string | null>(null)
  const [showBreakManager, setShowBreakManager] = useState(false)

  const canManageSchedules = useCanManageSchedules()
  
  // Format date for API call
  const dateString = viewMode.date.toISOString().split('T')[0]
  const { 
    dailyView:  _dailyView, _isLoading:  _isDailyViewLoading, _error:  _dailyViewError} = useDailyScheduleView(dateString)

  // Date display information
  const dateInfo = useMemo(() => {
    const formatted = formatJapaneseDateVariants(viewMode.date)
    const displayInfo =  getScheduleDisplayInfo(viewMode.date)
    
    return {
      ...formatted, _...displayInfo
    }
  }, _[viewMode.date])

  // Staff schedule statistics
  const scheduleStats =  useMemo(() => {
    if (_!dailyView) return { working:  0, _total:  0, _breaks:  0 }
    
    const working = dailyView.staffSchedules.filter(s => s.schedule?.isWorking).length
    const total = dailyView.staffSchedules.length
    const breaks = dailyView.staffSchedules.reduce((sum, _s) => sum + s.breaks.length, 0)
    
    return { working, total, breaks }
  }, [dailyView])

  // Handle date navigation
  const handleDateChange = (newDate:  Date) => {
    setViewMode(prev = > ({ ...prev, _date:  newDate }))
  }

  const handlePreviousDay = () => {
    const prevDate = new Date(viewMode.date)
    prevDate.setDate(prevDate.getDate() - 1)
    handleDateChange(prevDate)
  }

  const handleNextDay =  () => {
    const nextDate = new Date(viewMode.date)
    nextDate.setDate(nextDate.getDate() + 1)
    handleDateChange(nextDate)
  }

  const handleToday =  () => {
    handleDateChange(new Date())
  }

  // Handle staff selection for detailed view
  const handleStaffSelect = (staffId:  string) => {
    setSelectedStaffId(staffId === selectedStaffId ? null:  staffId)
  }

  // Permission check
  if (!canManageSchedules) {
    return (
      <Card className={cn("w-full", _className)}>
        <CardContent className = "p-6">
          <Alert>
            <AlertCircle className, _className)}>
        <CardContent className = "p-6">
          <div className, _className)}>
        <CardContent className = "p-6">
          <Alert variant, _className)}>
      {/* Header Section */}
      <Card>
        <CardHeader className = "pb-4">
          <div className) => setShowBreakManager(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              休憩追加
            </Button>
          </div>

          {/* Main Schedule Content */}
          <Tabs defaultValue="timeline" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="timeline">タイムライン表示</TabsTrigger>
              <TabsTrigger value="calendar">カレンダー表示</TabsTrigger>
              <TabsTrigger value="list">リスト表示</TabsTrigger>
            </TabsList>
            
            <TabsContent value="timeline" className="mt-6">
              <AvailabilityCalendar
                date={viewMode.date}
                dailyView={dailyView}
                onStaffSelect={handleStaffSelect}
                selectedStaffId={selectedStaffId}
              />
            </TabsContent>
            
            <TabsContent value="calendar" className="mt-6">
              <div className="grid grid-cols-1 lg: grid-cols-3 gap-6">
                <div className="lg) => date && handleDateChange(date)}
                        className="rounded-md border"
                      />
                    </CardContent>
                  </Card>
                </div>
                
                <div className="lg: col-span-2">
                  <AvailabilityCalendar
                    date={viewMode.date}
                    dailyView={dailyView}
                    onStaffSelect={handleStaffSelect}
                    selectedStaffId={selectedStaffId}
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="list" className="mt-6">
              <StaffScheduleList
                dailyView={dailyView}
                onStaffSelect={handleStaffSelect} 
                selectedStaffId={selectedStaffId}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Break Time Manager Modal */}
      {showBreakManager && (
        <BreakTimeManager
          date={viewMode.date}
          staffList={dailyView?.staffSchedules.map(s => s.staff) || []}
          onClose={() => setShowBreakManager(false)}
        />
      )}
    </div>
  )
}

// =============================================================================
// STAFF SCHEDULE LIST COMPONENT
// =============================================================================

interface StaffScheduleListProps {
  dailyView:  DailyScheduleView | undefined
  onStaffSelect) => void
  selectedStaffId: string | null
}

function _StaffScheduleList({ 
  dailyView, _onStaffSelect, _selectedStaffId 
}:  StaffScheduleListProps) {
  if (!dailyView) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        データがありません
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {dailyView.staffSchedules.map((staffSchedule) => {
        const { staff: _staff, schedule: _schedule, breaks: _breaks} = staffSchedule
        const isSelected = selectedStaffId === staff.id
        
        return (_<Card 
            key={staff.id}
            className={cn(
              "cursor-pointer transition-all hover: shadow-md", _isSelected && "ring-2 ring-primary"
            )}
            onClick = {() => onStaffSelect(staff.id)}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {staff.name.charAt(0)}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="font-medium">{staff.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {staff.role === 'owner' ? 'オーナー':  
                       staff.role === 'manager' ? 'マネージャー' ) => (
                      <Badge 
                        key={breakTime.id}
                        variant="outline"
                        className="bg-gray-50"
                      >
                        {breakTime.startTime} 
                        ({getBreakDisplayName(breakTime.breakType)} - {formatBreakDuration(breakTime.duration)})
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

// Export component
StaffSchedule.displayName = 'StaffSchedule