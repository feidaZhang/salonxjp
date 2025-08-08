/**
 * Holiday Settings Component
 * 
 * Manages national holidays and custom holiday dates for the salon.
 * Integrates with existing Japanese holidays data and provides calendar view.
 * 
 * Features:
 * - National holidays integration (uses existing Japanese holidays data)
 * - Custom holiday dates management
 * - Special hours for holidays
 * - Holiday calendar view
 * - Professional Japanese terminology
 */

"use client"

import React, { useState, _useEffect } from 'react'
import { Calendar, _Plus, _Trash2, _Edit, _AlertCircle, _Clock, _Info } from 'lucide-react'
import { Card, _CardContent, _CardHeader, _CardTitle, _CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, _AlertDescription } from '@/components/ui/alert'
import { Calendar } from '@/components/ui/calendar'
import { Switch } from '@/components/ui/switch'
import { Dialog, _DialogContent, _DialogHeader, _DialogTitle, _DialogTrigger } from '@/components/ui/dialog'
import { TimePicker } from '@/components/ui/time-picker'
import { getHolidayInfo, _getHolidaysInRange, _getScheduleDisplayInfo, _type HolidayInfo } from '@/lib/holidays/japaneseHolidays'
import { formatJapaneseDateVariants } from '@salonx/japanese-compliance'
import { cn } from '@/lib/utils'
import { toast } from '@/lib/toast'
// =============================================================================
// TYPES
// =============================================================================

export interface CustomHoliday {
  id:  string
  date) => void
  onSave?: (holidays:  CustomHoliday[]) => Promise<void>
  loading?: boolean
  className?: string
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function HolidaySettings({
  customHolidays =  [], _onCustomHolidaysChange, _onSave, _loading =  false, _className
}:  HolidaySettingsProps) {
  const [holidays, setHolidays] =  useState<CustomHoliday[]>(customHolidays)
  const [selectedDate, setSelectedDate] =  useState<Date>()
  const [showAddDialog, setShowAddDialog] =  useState(false)
  const [editingHoliday, setEditingHoliday] =  useState<CustomHoliday | null>(null)
  const [hasChanges, setHasChanges] =  useState(false)
  const [selectedMonth, setSelectedMonth] =  useState<Date>(new Date())

  useEffect(() => {
    setHolidays(customHolidays)
    setHasChanges(false)
  }, _[customHolidays])

  // Get national holidays for the selected month
  const monthStart =  new Date(selectedMonth.getFullYear(), _selectedMonth.getMonth(), _1)
  const monthEnd =  new Date(selectedMonth.getFullYear(), _selectedMonth.getMonth() + 1, _0)
  const nationalHolidays =  getHolidaysInRange(monthStart, _monthEnd)

  // Get all holidays for calendar display
  const allHolidays =  [
    ...nationalHolidays.map(h , _type:  'national' as const })), _...holidays.map(h = > ({ ...h, _type:  'custom' as const }))
  ]

  const handleAddHoliday = (holidayData, 'id'>) => {
    const newHoliday: CustomHoliday = {
      ...holidayData,
      id: `custom-${Date.now()}`
    }
    
    const updatedHolidays =  [...holidays, _newHoliday]
    setHolidays(updatedHolidays)
    setHasChanges(true)
    onCustomHolidaysChange?.(updatedHolidays)
    setShowAddDialog(false)
    toast.success('カスタム休日を追加しました')
  }

  const handleEditHoliday = (holidayData:  CustomHoliday) => {
    const updatedHolidays = holidays.map(h => 
      h.id === holidayData.id ? holidayData:  h
    )
    setHolidays(updatedHolidays)
    setHasChanges(true)
    onCustomHolidaysChange?.(updatedHolidays)
    setEditingHoliday(null)
    toast.success('休日設定を更新しました')
  }

  const handleDeleteHoliday = (holidayId) => {
    if (window.confirm('このカスタム休日を削除しますか？')) {
      const updatedHolidays =  holidays.filter(h ) => {
    try {
      await onSave?.(holidays)
      setHasChanges(false)
      toast.success('休日設定を保存しました')
    } catch (error) {
      logger.error('Holiday settings save error: ', _error)
      toast.error('休日設定の保存に失敗しました')
    }
  }

  // Check if a date has holidays
  const getDateHolidays = (date:  Date) => {
    const dateString = date.toISOString().split('T')[0]
    return allHolidays.filter(h = === 'h').reduce((total, className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className = "flex items-center gap-2">
            <CalendarIcon className) => setShowAddDialog(true)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              カスタム休日追加
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Calendar View */}
      <div className="grid grid-cols-1 lg: grid-cols-2 gap-6">
        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">休日カレンダー</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              month={selectedMonth}
              onMonthChange={setSelectedMonth}
              modifiers={{
                holiday) => getDateHolidays(date).length > 0, _national:  (date) => getDateHolidays(date).some(h => h.type === _custom:  (date) => getDateHolidays(date).some(h => h.type === 'custom')
              }}
              modifiersStyles={{
                holiday:  { 
                  backgroundColor, _color:  'rgb(239 68 68)', _fontWeight:  'bold'
                }, national:  {
                  backgroundColor, _color:  'rgb(59 130 246)'
                }, custom:  {
                  backgroundColor, _color:  'rgb(168 85 247)'
                }
              }}
              className="rounded-md border"
            />
            
            {/* Legend */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-blue-100 border border-blue-500"></div>
                <span className="text-sm">国民の祝日</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded bg-purple-100 border border-purple-500"></div>
                <span className="text-sm">カスタム休日</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Holiday Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {selectedDate ? 
                formatJapaneseDateVariants(selectedDate).standard ) => {
                  const dateHolidays = getDateHolidays(selectedDate)
                  
                  if (dateHolidays.length = , _index) => (_<div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{holiday.name}</h4>
                          <Badge 
                            variant={holiday.type === 'national' ? 'default':  'secondary'}
                            className="text-xs"
                          >
                            {holiday.type === 'national' ? '国民の祝日' ) => setEditingHoliday(holiday as CustomHoliday)}
                            >
                              <Edit className = "h-4 w-4" />
                            </Button>
                            <Button
                              variant) => handleDeleteHoliday(holiday.id)}
                              className="text-red-600 hover: text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>

                      {holiday.type === 'custom' && (
                        <div className="pl-4 border-l-2 border-muted space-y-1">
                          {(holiday as CustomHoliday).isFullDayClosed ? (
                            <p className="text-sm text-muted-foreground">終日休業</p>
                          ) , _b) => a.date.localeCompare(b.date))
                .map((holiday) => {
                  const holidayDate = new Date(holiday.date + 'T00: 00) => setEditingHoliday(holiday)}
                        >
                          <Edit className = "h-4 w-4" />
                        </Button>
                        <Button
                          variant) => handleDeleteHoliday(holiday.id)}
                          className="text-red-600 hover: text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Actions */}
      {onSave && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {hasChanges && (
                  <Badge variant="outline" className="text-orange-600 border-orange-600">
                    未保存の変更があります
                  </Badge>
                )}
              </div>
              
              <Button
                onClick={handleSave}
                disabled={loading || !hasChanges}
                className="gap-2"
              >
                {loading ? '保存中...' ) => {
          setShowAddDialog(false)
          setEditingHoliday(null)
        }}
        onSubmit={editingHoliday ? handleEditHoliday:  handleAddHoliday}
        holiday={editingHoliday}
        mode={editingHoliday ? 'edit' ) => void
  onSubmit: (holiday:  CustomHoliday) => void
  holiday?: CustomHoliday | null
  mode: 'add' | 'edit'
}

function _HolidayFormDialog({
  isOpen, _onClose, _onSubmit, _holiday, _mode
}:  HolidayFormDialogProps) {
  const [formData, setFormData] = useState({
    name:  '', _date:  '', _isFullDayClosed:  true, specialHours:  {
      openTime, _closeTime:  '17, _recurring:  'none' as 'none' | 'yearly', _description:  ''
  })
  const [errors, setErrors] =  useState<string[]>([])

  useEffect(() => {
    if (holiday) {
      setFormData({
        name:  holiday.name, _date:  holiday.date, _isFullDayClosed:  holiday.isFullDayClosed, _specialHours:  holiday.specialHours || { openTime, _closeTime:  '17, _recurring:  holiday.recurring || 'none', _description:  holiday.description || ''
      })
    } else {
      setFormData({
        name, _date:  '', _isFullDayClosed:  true, specialHours:  { openTime, _closeTime:  '17, _recurring:  'none', _description:  ''
      })
    }
    setErrors([])
  }, _[holiday, _isOpen])

  const handleSubmit = (e:  React.FormEvent) => {
    e.preventDefault()
    
    const validationErrors:  string[] = []
    
    if (!formData.name.trim()) {
      validationErrors.push('休日名を入力してください')
    }
    
    if (!formData.date) {
      validationErrors.push('日付を選択してください')
    }

    if (validationErrors.length > 0) {
      setErrors(validationErrors)
      return
    }

    const holidayData = {
      ...(holiday && { id, _name:  formData.name.trim(), _date:  formData.date, _isFullDayClosed:  formData.isFullDayClosed, _...((!formData.isFullDayClosed) && { specialHours:  formData.specialHours }), _recurring:  formData.recurring, _...(formData.description && { description:  formData.description.trim() })
    }

    onSubmit(holidayData)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm, _index) => (_<li key = {index} className) => setFormData(prev = > ({ ...prev, _name:  e.target.value }))}
              placeholder="例) => setFormData(prev = > ({ ...prev, _date:  e.target.value }))}
              required
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              checked={formData.isFullDayClosed}
              onCheckedChange={(checked) => 
                setFormData(prev = > ({ ...prev, _isFullDayClosed:  checked }))
              }
            />
            <Label>終日休業</Label>
          </div>

          {!formData.isFullDayClosed && (
            <div className="space-y-2 pl-4 border-l-2 border-muted">
              <Label className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                特別営業時間
              </Label>
              <div className="flex items-center gap-2">
                <TimePicker
                  value={formData.specialHours.openTime}
                  onChange={(time) => setFormData(prev = > ({
                    ...prev, specialHours:  { ...prev.specialHours, _openTime:  time }
                  }))}
                  placeholder="開店"
                  className="flex-1"
                />
                <span className="text-sm text-muted-foreground">〜</span>
                <TimePicker
                  value={formData.specialHours.closeTime}
                  onChange={(time) => setFormData(prev = > ({
                    ...prev, specialHours:  { ...prev.specialHours, _closeTime:  time }
                  }))}
                  placeholder="閉店"
                  className="flex-1"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">説明 (任意)</Label>
            <Input
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="休日の詳細説明"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button type="submit">
              {mode === 'add' ? '追加' : '更新'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Export component with display name
HolidaySettings.displayName = 'HolidaySettings'
export default HolidaySettings