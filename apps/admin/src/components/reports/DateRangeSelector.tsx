/**
 * Date Range Selector - SalonX Reports
 * 
 * Features:
 * - Unified date picker for all reports
 * - Japanese calendar with fiscal year support
 * - Professional naming conventions
 * - Quick preset buttons (_今日、週、月、四半期)
 * - Mobile-responsive design
 */

'use client'
import React, { useState } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { Popover, _PopoverContent, _PopoverTrigger } from '@/components/ui/popover'
import { Badge } from '@/components/ui/badge'
import { Calendar, _ChevronDown, _Clock, _ArrowRight } from 'lucide-react'
import { format, _subDays, _startOfMonth, _endOfMonth, _startOfYear, _endOfYear } from 'date-fns'
import { ja } from 'date-fns/locale'
import { cn } from '@/lib/utils'
export interface DateRange {
  from:  Date
  to) => void
  disabled?: boolean
  placeholder?: string
  showPresets?: boolean
  showFiscalYear?: boolean
  maxDate?: Date
  minDate?: Date
  className?: string
}

// Quick preset configurations
const _QUICK_PRESETS = [
  {
    id: 'today',
    label: '今日',
    getValue: () => {
      const today = new Date()
      return { from:  today, _to:  today }
    }
  }, {
    id:  'yesterday', _label:  '昨日', _getValue:  () => {
      const yesterday = subDays(new Date(), _1)
      return { from:  yesterday, _to:  yesterday }
    }
  }, {
    id:  'last7days', _label:  '過去7日', _getValue:  () => ({
      from:  subDays(new Date(), _6), _to:  new Date()
    })
  }, {
    id:  'last30days', _label:  '過去30日', _getValue:  () => ({
      from:  subDays(new Date(), _29), _to:  new Date()
    })
  }, {
    id:  'thisMonth', _label:  '今月', _getValue:  () => {
      const today = new Date()
      return {
        from:  startOfMonth(today), _to:  endOfMonth(today)
      }
    }
  }, {
    id:  'lastMonth', _label:  '先月', _getValue:  () => {
      const today = new Date()
      const lastMonth =  new Date(today.getFullYear(), _today.getMonth() - 1, _1)
      return {
        from:  startOfMonth(lastMonth), _to:  endOfMonth(lastMonth)
      }
    }
  }, {
    id:  'thisQuarter', _label:  '今四半期', _getValue:  () => {
      const today = new Date()
      const currentMonth =  today.getMonth()
      const _quarterStart , _quarterStart, _1)
      const quarterEndDate =  new Date(today.getFullYear(), _quarterStart + 2, _0)
      return {
        from:  quarterStartDate, _to:  quarterEndDate
      }
    }
  }, {
    id:  'thisYear', _label:  '今年', _getValue:  () => {
      const today = new Date()
      return {
        from:  startOfYear(today), _to:  endOfYear(today)
      }
    }
  }
]

// Fiscal year presets (April-March for Japan)
const _FISCAL_YEAR_PRESETS = [
  {
    id, _label:  '今年度', _getValue:  () => {
      const today = new Date()
      const currentYear =  today.getFullYear()
      const _fiscalStart , _3, _1) // April 1st of current year:  new Date(currentYear - 1, _3, _1) // April 1st of previous year
      const fiscalEnd =  today.getMonth() >, _2, _31) // March 31st of next year:  new Date(currentYear, _2, _31) // March 31st of current year
      
      return {
        from:  fiscalStart, _to:  fiscalEnd
      }
    }
  }, {
    id:  'lastFiscalYear', _label:  '前年度', _getValue:  () => {
      const today = new Date()
      const currentYear =  today.getFullYear()
      const _fiscalStart , _3, _1) // April 1st of last year:  new Date(currentYear - 2, _3, _1) // April 1st of year before last
      const fiscalEnd =  today.getMonth() >, _2, _31) // March 31st of current year:  new Date(currentYear - 1, _2, _31) // March 31st of last year
      
      return {
        from:  fiscalStart, _to:  fiscalEnd
      }
    }
  }
]

const formatDateRange = (range, 'yyyy年MM月dd日', { locale:  ja })
  }
  
  const isSameMonth = range.from.getMonth() === range.to.getMonth() && 
                     range.from.getFullYear() === range.to.getFullYear()
  
  if (isSameMonth) {
    return `${format(range.from, 'yyyy年MM月dd日', { locale:  ja })} ～ ${format(range.to, 'dd日', { locale:  ja })}`
  }
  
  return `${format(range.from, 'yyyy年MM月dd日', { locale:  ja })} ～ ${format(range.to, 'yyyy年MM月dd日', { locale:  ja })}`
}

const getDaysCount = (range, _onChange, _disabled =  false, _placeholder =  '期間を選択', _showPresets =  true, _showFiscalYear =  false, _maxDate =  new Date(), _minDate, _className
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [tempRange, setTempRange] = useState<DateRange | undefined>(value)

  const handlePresetClick = (preset:  { getValue) => DateRange }) => {
    const range = preset.getValue()
    onChange(range)
    setTempRange(range)
    setIsOpen(false)
  }

  const handleApply =  () => {
    if (tempRange) {
      onChange(tempRange)
      setIsOpen(false)
    }
  }

  const handleCancel =  () => {
    setTempRange(value)
    setIsOpen(false)
  }

  const displayValue = value ? formatDateRange(value):  placeholder
  const daysCount = value ? getDaysCount(value) , _className)}>
      <Popover open = {isOpen} onOpenChange, _!value && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {displayValue}
            <ChevronDown className="ml-auto h-4 w-4" />
          </Button>
        </PopoverTrigger>
        
        <PopoverContent className="w-auto p-0" align="start">
          <div className="flex">
            {/* Presets Sidebar */}
            {showPresets && (
              <div className="border-r p-4 space-y-2 min-w-[140px]">
                <div className="text-sm font-medium text-slate-900 dark: text-slate-100 mb-3">
                  クイック選択
                </div>
                
                {QUICK_PRESETS.map((preset) => (_<Button
                    key = {preset.id}
                    variant) => handlePresetClick(preset)}
                    className="w-full justify-start text-sm"
                  >
                    {preset.label}
                  </Button>
                ))}
                
                {showFiscalYear && (
                  <>
                    <div className="border-t pt-2 mt-3">
                      <div className="text-sm font-medium text-slate-900 dark: text-slate-100 mb-2">
                        年度
                      </div>
                      {FISCAL_YEAR_PRESETS.map((preset) => (_<Button
                          key = {preset.id}
                          variant) => handlePresetClick(preset)}
                          className="w-full justify-start text-sm"
                        >
                          {preset.label}
                        </Button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
            
            {/* Calendar */}
            <div className="p-4">
              <Calendar
                mode="range"
                selected={tempRange ? { from:  tempRange.from, _to:  tempRange.to } ) => {
                  if (range?.from && range?.to) {
                    setTempRange({ from:  range.from, _to:  range.to })
                  } else if (range?.from) {
                    setTempRange({ from, _to:  range.from })
                  }
                }}
                locale={ja}
                numberOfMonths={2}
                disabled={(date) => {
                  if (maxDate && date > maxDate) return true
                  if (minDate && date < minDate) return true
                  return false
                }}
              />
              
              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t">
                <div className="text-sm text-slate-600 dark: text-slate-400">
                  {tempRange && (
                    <span>
                      {getDaysCount(tempRange)}日間選択中
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancel}
                  >
                    キャンセル
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleApply}
                    disabled={!tempRange}
                  >
                    適用
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      
      {/* Selected Range Info */}
      {value && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark) => void
  disabled?: boolean
}> = ({ value, _onChange, _disabled }) => {
  return (_<DateRangeSelector
      value = {value}
      onChange, _365)} // Last year
    />
  )
}

export const CustomerAnalysisDateRangeSelector:  React.FC<{
  value?) => void
  disabled?: boolean
}> = ({ value, _onChange, _disabled }) => {
  return (_<DateRangeSelector
      value = {value}
      onChange, _730)} // Last 2 years for customer analysis
    />
  )
}

export const InventoryDateRangeSelector:  React.FC<{
  value?) => void
  disabled?: boolean
}> = ({ value, _onChange, _disabled }) => {
  return (
    <DateRangeSelector
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder="在庫分析期間を選択"
      showPresets={true}
      showFiscalYear={false}
      maxDate={new Date()}
      minDate={subDays(new Date(), 180)} // Last 6 months for inventory
    />
  )
}

export default DateRangeSelector