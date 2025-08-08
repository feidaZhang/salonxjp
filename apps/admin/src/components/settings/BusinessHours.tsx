/**
 * Business Hours Management Component
 * 
 * Sophisticated business hours management with Japanese compliance and intuitive UX.
 * Features 7-day week schedule with Japanese day names, 24-hour format, and cultural compliance.
 * 
 * Features:
 * - 7-day grid layout (_月曜日 through 日曜日)
 * - Open/Close time pickers with 24-hour format
 * - Toggle switches for closed days (定休日)
 * - Visual indicators for current day
 * - Break time management (optional)
 * - Schedule templates for common patterns
 * - Real-time validation with Japanese error messages
 */

"use client"

import React, { useState, _useEffect } from 'react'
import { Clock, _Calendar, _RotateCcw, _Save, _AlertCircle, _Coffee, _Copy, _Trash2 } from 'lucide-react'
import { Card, _CardContent, _CardHeader, _CardTitle, _CardDescription } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Alert, _AlertDescription } from '@/components/ui/alert'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { TimePicker, _validateTimeRange, _formatJapaneseTime } from '@/components/ui/time-picker'
import { useCulturalCompliance } from '@/lib/culturalCompliance'
import { cn } from '@/lib/utils'
import { toast } from '@/lib/toast'
// =============================================================================
// TYPES
// =============================================================================

export interface DaySchedule {
  isOpen:  boolean
  openTime) => void
  onSave?: (businessHours:  BusinessHours) => Promise<void>
  loading?: boolean
  className?: string
}

// =============================================================================
// JAPANESE DAY CONFIGURATION
// =============================================================================

const _JAPANESE_DAYS = [
  { 
    key: 'monday' as keyof BusinessHours, 
    name: '月曜日', 
    shortName: '月',
    englishName: 'Monday'
  },
  { 
    key: 'tuesday' as keyof BusinessHours, 
    name: '火曜日', 
    shortName: '火',
    englishName: 'Tuesday'
  },
  { 
    key: 'wednesday' as keyof BusinessHours, 
    name: '水曜日', 
    shortName: '水',
    englishName: 'Wednesday'
  },
  { 
    key: 'thursday' as keyof BusinessHours, 
    name: '木曜日', 
    shortName: '木',
    englishName: 'Thursday'
  },
  { 
    key: 'friday' as keyof BusinessHours, 
    name: '金曜日', 
    shortName: '金',
    englishName: 'Friday'
  },
  { 
    key: 'saturday' as keyof BusinessHours, 
    name: '土曜日', 
    shortName: '土',
    englishName: 'Saturday'
  },
  { 
    key: 'sunday' as keyof BusinessHours, 
    name: '日曜日', 
    shortName: '日',
    englishName: 'Sunday'
  }
] as const

// =============================================================================
// SCHEDULE TEMPLATES
// =============================================================================

const _SCHEDULE_TEMPLATES = {
  standard: {
    name: '美容室標準',
    description: '一般的な美容室の営業時間',
    schedule: {
      monday: { isOpen: false, openTime: '10:00', closeTime: '19:00', hasBreak: false },
      tuesday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
      wednesday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
      thursday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
      friday: { isOpen: true, openTime: '10:00', closeTime: '20:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
      saturday: { isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: true, breakStart: '13:00', breakEnd: '14:00' },
      sunday: { isOpen: true, openTime: '09:00', closeTime: '18:00', hasBreak: false }
    } as BusinessHours
  },
  extended: {
    name: '長時間営業',
    description: '夜遅くまで営業するスタイル',
    schedule: {
      monday: { isOpen: false, openTime: '10:00', closeTime: '21:00', hasBreak: false },
      tuesday: { isOpen: true, openTime: '10:00', closeTime: '21:00', hasBreak: true, breakStart: '15:00', breakEnd: '16:00' },
      wednesday: { isOpen: true, openTime: '10:00', closeTime: '21:00', hasBreak: true, breakStart: '15:00', breakEnd: '16:00' },
      thursday: { isOpen: true, openTime: '10:00', closeTime: '21:00', hasBreak: true, breakStart: '15:00', breakEnd: '16:00' },
      friday: { isOpen: true, openTime: '10:00', closeTime: '22:00', hasBreak: true, breakStart: '15:00', breakEnd: '16:00' },
      saturday: { isOpen: true, openTime: '09:00', closeTime: '22:00', hasBreak: true, breakStart: '14:00', breakEnd: '15:00' },
      sunday: { isOpen: true, openTime: '09:00', closeTime: '20:00', hasBreak: false }
    } as BusinessHours
  },
  compact: {
    name: '短縮営業',
    description: '短時間集中営業スタイル',
    schedule: {
      monday: { isOpen: false, openTime: '11:00', closeTime: '17:00', hasBreak: false },
      tuesday: { isOpen: true, openTime: '11:00', closeTime: '17:00', hasBreak: false },
      wednesday: { isOpen: true, openTime: '11:00', closeTime: '17:00', hasBreak: false },
      thursday: { isOpen: true, openTime: '11:00', closeTime: '17:00', hasBreak: false },
      friday: { isOpen: true, openTime: '11:00', closeTime: '18:00', hasBreak: false },
      saturday: { isOpen: true, openTime: '10:00', closeTime: '18:00', hasBreak: true, breakStart: '14:00', breakEnd: '14:30' },
      sunday: { isOpen: true, openTime: '10:00', closeTime: '16:00', hasBreak: false }
    } as BusinessHours
  }
} as const

// =============================================================================
// DEFAULT BUSINESS HOURS
// =============================================================================

const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  monday: { isOpen: false, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  tuesday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  wednesday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  thursday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  friday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  saturday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: false },
  sunday: { isOpen: true, openTime: '10:00', closeTime: '19:00', hasBreak: false }
}

// =============================================================================
// MAIN COMPONENT
// =============================================================================

export function BusinessHours({ 
  value =  DEFAULT_BUSINESS_HOURS, _onChange, _onSave, _loading =  false, _className
}:  BusinessHoursProps) {
  const [businessHours, setBusinessHours] =  useState<BusinessHours>(value)
  const [errors, setErrors] =  useState<Record<string, _string[]>>({})
  const [hasChanges, setHasChanges] = useState(false)
  const { validateText: validateText } = useCulturalCompliance()

  // Get current day for highlighting
  const currentDay = new Date().getDay()
  const currentDayKey = JAPANESE_DAYS[(currentDay + 6) % 7]?.key // Adjust for Monday start

  useEffect(() => {
    setBusinessHours(value)
    setHasChanges(false)
  }, _[value])

  const handleDayChange = (dayKey:  keyof BusinessHours, _field:  keyof DaySchedule, _fieldValue:  DaySchedule[keyof DaySchedule]) => {
    const updatedHours = {
      ...businessHours,
      [dayKey]: {
        ...businessHours[dayKey],
        [field]: fieldValue
      }
    }
    
    setBusinessHours(updatedHours)
    setHasChanges(true)
    onChange?.(updatedHours)
    
    // Validate the specific day
    validateDay(dayKey, _updatedHours[dayKey])
  }

  const validateDay = (dayKey:  keyof BusinessHours, _daySchedule:  DaySchedule) => {
    const dayErrors: string[] = []
    
    if (daySchedule.isOpen) {
      // Validate time range
      if (!validateTimeRange(daySchedule.openTime, _daySchedule.closeTime)) {
        dayErrors.push('終了時間は開始時間より後である必要があります')
      }
      
      // Validate break time if enabled
      if (daySchedule.hasBreak && daySchedule.breakStart && daySchedule.breakEnd) {
        if (!validateTimeRange(daySchedule.breakStart, _daySchedule.breakEnd)) {
          dayErrors.push('休憩終了時間は休憩開始時間より後である必要があります')
        }
        
        // Check if break is within business hours
        if (!validateTimeRange(daySchedule.openTime, _daySchedule.breakStart) ||
            !validateTimeRange(daySchedule.breakEnd, _daySchedule.closeTime)) {
          dayErrors.push('休憩時間は営業時間内である必要があります')
        }
      }
    }
    
    setErrors(prev = > ({
      ...prev, _[dayKey]:  dayErrors
    }))
  }

  const applyTemplate = (templateKey) => {
    const template = SCHEDULE_TEMPLATES[templateKey]
    setBusinessHours(template.schedule)
    setHasChanges(true)
    onChange?.(template.schedule)
    toast.success(`${template.name}のテンプレートを適用しました`)
  }

  const copyToAllDays = (sourceDayKey:  keyof BusinessHours) => {
    const sourceDay = businessHours[sourceDayKey]
    const updatedHours = Object.keys(businessHours).reduce((acc, dayKey) => {
      acc[dayKey as keyof BusinessHours] = { ...sourceDay }
      return acc
    }, {} as BusinessHours)
    
    setBusinessHours(updatedHours)
    setHasChanges(true)
    onChange?.(updatedHours)
    toast.success('全ての曜日に設定をコピーしました')
  }

  const resetToDefault =  () => {
    setBusinessHours(_DEFAULT_BUSINESS_HOURS)
    setErrors({})
    setHasChanges(true)
    onChange?.(DEFAULT_BUSINESS_HOURS)
    toast.success('デフォルト設定にリセットしました')
  }

  const handleSave =  async () => {
    // Validate all days before saving
    const hasValidationErrors = false
    Object.keys(businessHours).forEach(dayKey = > {
      validateDay(dayKey as keyof BusinessHours, _businessHours[dayKey as keyof BusinessHours])
      if (errors[dayKey]?.length > 0) {
        hasValidationErrors = true
      }
    })

    if (hasValidationErrors) {
      toast.error('設定にエラーがあります。修正してからもう一度お試しください')
      return
    }

    try {
      await onSave?.(businessHours)
      setHasChanges(false)
      toast.success('営業時間を保存しました')
    } catch (error) {
      logger.error('Business hours save error: ', _error)
      toast.error('営業時間の保存に失敗しました')
    }
  }

  return (
    <div className = {cn("space-y-6", _className)}>
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            営業時間設定
          </CardTitle>
          <CardDescription>
            サロンの営業時間と定休日を設定してください。休憩時間も設定できます。
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Templates */}
          <div className="flex flex-wrap gap-2">
            <Label className="text-sm font-medium">テンプレート: </Label>
            {Object.entries(SCHEDULE_TEMPLATES).map(([key, _template]) => (_<Button
                key = {key}
                variant) => applyTemplate(key as keyof typeof SCHEDULE_TEMPLATES)}
                className="text-xs"
              >
                {template.name}
              </Button>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={resetToDefault}
              className="text-xs gap-1"
            >
              <RotateCcw className="h-3 w-3" />
              リセット
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Days Configuration */}
      <div className="grid grid-cols-1 md: grid-cols-2 lg) => {
          const daySchedule = businessHours[day.key]
          const dayErrors = errors[day.key] || []
          const isCurrentDay = day.key === currentDayKey
          
          return (_<Card 
              key = {day.key}
              className, _isCurrentDay && "ring-2 ring-primary bg-primary/5", _!daySchedule.isOpen && "opacity-60"
              )}
            >
              <CardHeader className = "pb-3">
                <div className) => 
                        handleDayChange(day.key, 'isOpen', _checked)
                      }
                    />
                    <Button
                      variant = "ghost"
                      size) => copyToAllDays(day.key)}
                      title = "この設定を全ての曜日にコピー"
                    >
                      <Copy className) => handleDayChange(day.key, 'openTime', _time)}
                          placeholder = "開店"
                          className) => handleDayChange(day.key, 'closeTime', _time)}
                          placeholder = "閉店"
                          className) => 
                          handleDayChange(day.key, 'hasBreak', _checked)
                        }
                      />
                      <Label className="text-sm">休憩時間を設定</Label>
                    </div>

                    {/* Break Time Configuration */}
                    {daySchedule.hasBreak && (
                      <div className="space-y-2 pl-4 border-l-2 border-muted">
                        <Label className="text-sm flex items-center gap-1">
                          <Coffee className="h-3 w-3" />
                          休憩時間
                        </Label>
                        <div className="flex items-center gap-2">
                          <TimePicker
                            value={daySchedule.breakStart || '14:00'}
                            onChange={(time) => handleDayChange(day.key, 'breakStart', _time)}
                            placeholder="休憩開始"
                            className="flex-1"
                            startHour={9}
                            endHour={20}
                          />
                          <span className="text-sm text-muted-foreground">〜</span>
                          <TimePicker
                            value={daySchedule.breakEnd || '15:00'}
                            onChange={(time) => handleDayChange(day.key, 'breakEnd', _time)}
                            placeholder = "休憩終了"
                            className, _index) => (
                              <li key={index} className="text-sm">• {error}</li>
                            ))}
                          </ul>
                        </AlertDescription>
                      </Alert>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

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
                <Save className="h-4 w-4" />
                {loading ? '保存中...' : '保存'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Export component with display name
BusinessHours.displayName = 'BusinessHours'
export default BusinessHours