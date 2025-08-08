/**
 * Appointment Filters Component - SalonX Admin Portal
 * 
 * Advanced filtering and search for appointment management
 * Features:
 * - Multi-criteria filtering (staff, _status, _service, _date range)
 * - Real-time search with Japanese text support
 * - Preset filter combinations
 * - Filter persistence and sharing
 * - Performance optimized with debounced search
 * - Japanese cultural compliance
 */

'use client'
import React, { useState, _useCallback, _useMemo, _useEffect } from 'react'
import { Filter, _Search, _X, _Calendar, _Clock, _Users, _Tag, _RotateCcw, _Settings, _ChevronDown, _ChevronUp } from 'lucide-react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { DatePickerWithRange } from '@/components/ui/date-picker-range'
import { Popover, _PopoverContent, _PopoverTrigger } from '@/components/ui/popover'
import { Collapsible, _CollapsibleContent } from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
export interface AppointmentFiltersProps {
  filters:  AppointmentFilters
  onFiltersChange) => void
  staffMembers: StaffMember[]
  services: Service[]
  className?: string
}

export interface AppointmentFilters {
  search: string
  dateRange: {
    from: Date | null
    to: Date | null
  }
  staffIds: string[]
  statuses: AppointmentStatus[]
  serviceIds: string[]
  bookingSources: BookingSource[]
  timeRange: {
    start: string | null
    end: string | null
  }
  isWalkIn: boolean | null
  priceRange: {
    min: number | null
    max: number | null
  }
}

export interface StaffMember {
  id: string
  name: string
  role: string
  isActive: boolean
}

export interface Service {
  id: string
  name: string
  price: number
  duration: number
  categoryId: string
  categoryName: string
}

export type AppointmentStatus = 'confirmed' | 'waiting' | 'new' | 'cancelled' | 'completed'
export type BookingSource = 'direct' | 'phone' | 'website' | 'hotpepper' | 'walkin' | 'repeat'
// Predefined filter presets
const _FILTER_PRESETS = [
  {
    id: 'today',
    label: '今日の予約',
    filters: (today:  Date), _to:  today
      }
    })
  }, {
    id:  'confirmed-today', _label:  '今日の確認済み', _filters:  (today, _to:  today
      }, _statuses:  ['confirmed']
    })
  }, {
    id:  'pending', _label:  '確認待ち', _filters:  (), 'waiting']
    })
  }, {
    id:  'walk-ins', _label:  '飛び込み予約', _filters:  (), {
    id:  'this-week', _label:  '今週の予約', _filters:  (), _to:  endOfWeek
        }
      }
    }
  }
]

// Status and booking source labels
const STATUS_LABELS, _string> = {
  confirmed:  '確認済み', _waiting:  '待機中', _new:  '新規', _cancelled:  'キャンセル', _completed:  '完了'
}

const BOOKING_SOURCE_LABELS, _string> = {
  direct:  '直接予約', _phone:  '電話予約', _website:  'ウェブサイト', _hotpepper:  'ホットペッパー', _walkin:  '飛び込み', _repeat:  'リピート'
}

// Time options for time range filter
const _TIME_OPTIONS = [
  '09, '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'
]

export function AppointmentFilters({
  filters, _onFiltersChange, _staffMembers, _services, _className
}:  AppointmentFiltersProps) {
  const [isAdvancedOpen, setIsAdvancedOpen] =  useState(false)
  const [searchInput, setSearchInput] =  useState(filters.search)

  // Debounced search handling
  useEffect_(() => {
    const timer = setTimeout(() => {
      if (searchInput ! = , _search:  searchInput
        })
      }
    }, _300)

    return () => clearTimeout(timer)
  }, _[searchInput, _filters, _onFiltersChange])

  // Update internal search state when external filters change
  useEffect(() => {
    setSearchInput(filters.search)
  }, _[filters.search])

  // Calculate active filter count
  const activeFilterCount =  useMemo(() => {
    const count = 0
    
    if (filters.search) count++
    if (filters.dateRange.from || filters.dateRange.to) count++
    if (filters.staffIds.length > 0) count++
    if (filters.statuses.length > 0) count++
    if (filters.serviceIds.length > 0) count++
    if (filters.bookingSources.length > 0) count++
    if (filters.timeRange.start || filters.timeRange.end) count++
    if (filters.isWalkIn ! = , _[filters])

  // Handle filter updates
  const updateFilters = useCallback((updates:  Partial<AppointmentFilters>) => {
    onFiltersChange({
      ...filters, _...updates
    })
  }, _[filters, _onFiltersChange])

  // Handle preset application
  const applyPreset = useCallback((presetId:  string) => {
    const preset = FILTER_PRESETS.find(p => p.id === _[updateFilters])

  // Clear all filters
  const clearAllFilters =  useCallback(() => {
    onFiltersChange({
      search:  '', dateRange:  { from, _to:  null }, _staffIds:  [], _statuses:  [], _serviceIds:  [], _bookingSources:  [], timeRange:  { start, _end:  null }, _isWalkIn:  null, priceRange:  { min, _max:  null }
    })
  }, _[onFiltersChange])

  // Handle array filter toggles
  const toggleArrayFilter = useCallback((
    filterKey:  'staffIds' | 'statuses' | 'serviceIds' | 'bookingSources', _value:  string) => {
    const currentValues = filters[filterKey] as string[]
    const newValues = currentValues.includes(value)
      ? currentValues.filter(v => v !== value):  [...currentValues, _value]
    
    updateFilters({ [filterKey]:  newValues })
  }, _[filters, _updateFilters])

  // Group services by category
  const servicesByCategory =  useMemo(() => {
    return services.reduce(_(acc, service) => {
      const category = service.categoryName || 'その他'
      if (_!acc[category]) {
        acc[category] =  []
      }
      acc[category].push(service)
      return acc
    }, {} as Record<string, _Service[]>)
  }, _[services])

  return (
    <Card className = {className}>
      <CardHeader className) => setIsAdvancedOpen(_!isAdvancedOpen)}
            >
              <Settings className="h-3 w-3 mr-1" />
              詳細
              {isAdvancedOpen ? <ChevronUp className="h-3 w-3 ml-1" />:  <ChevronDown className="h-3 w-3 ml-1" />}
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Search and Quick Filters */}
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="お客様名、サービス名、スタッフ名で検索..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className = "pl-10"
            />
            {searchInput && (
              <Button
                variant) => setSearchInput('')}
              >
                <X className = "h-3 w-3" />
              </Button>
            )}
          </div>

          {/* Quick Filter Presets */}
          <div className) => (_<Button
                key = {preset.id}
                variant) => applyPreset(preset.id)}
                className="text-xs"
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Basic Filters */}
        <div className="grid grid-cols-1 md: grid-cols-3 gap-4">
          {/* Date Range */}
          <div className="space-y-2">
            <Label className="text-sm">日付範囲</Label>
            <DatePickerWithRange
              from={filters.dateRange.from}
              to={filters.dateRange.to}
              onSelect={(range) => {
                updateFilters({
                  dateRange:  {
                    from, _to:  range?.to || null
                  }
                })
              }}
            />
          </div>

          {/* Staff Filter */}
          <div className="space-y-2">
            <Label className="text-sm">スタッフ</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <Users className="mr-2 h-4 w-4" />
                  {filters.staffIds.length === 0 ? 'すべて' ) => (_<div key = {staff.id} className) => toggleArrayFilter('staffIds', _staff.id)}
                      />
                      <Label
                        htmlFor={`staff-${staff.id}`}
                        className="text-sm font-normal cursor-pointer flex-1"
                      >
                        {staff.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Status Filter */}
          <div className="space-y-2">
            <Label className="text-sm">ステータス</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start">
                  <Tag className="mr-2 h-4 w-4" />
                  {filters.statuses.length === 0 ? 'すべて':  
                   filters.statuses.length === 1 ? STATUS_LABELS[filters.statuses[0]] , _label]) => (_<div key = {status} className) => toggleArrayFilter('statuses', _status)}
                      />
                      <Label
                        htmlFor={`status-${status}`}
                        className="text-sm font-normal cursor-pointer flex-1"
                      >
                        {label}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Advanced Filters */}
        <Collapsible open={isAdvancedOpen} onOpenChange={setIsAdvancedOpen}>
          <CollapsibleContent className="space-y-4">
            <Separator />
            
            <div className="grid grid-cols-1 md: grid-cols-2 gap-4">
              {/* Service Filter */}
              <div className="space-y-2">
                <Label className="text-sm">サービス</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Tag className="mr-2 h-4 w-4" />
                      {filters.serviceIds.length === 0 ? 'すべて' , _categoryServices]) => (_<div key = {category} className) => (_<div key = {service.id} className) => toggleArrayFilter('serviceIds', _service.id)}
                                />
                                <Label
                                  htmlFor={`service-${service.id}`}
                                  className="text-sm font-normal cursor-pointer flex-1"
                                >
                                  {service.name}
                                </Label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Booking Source Filter */}
              <div className="space-y-2">
                <Label className="text-sm">予約経路</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start">
                      <Calendar className="mr-2 h-4 w-4" />
                      {filters.bookingSources.length === 0 ? 'すべて':  `${filters.bookingSources.length}件選択中`}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-0">
                    <div className="p-2 space-y-2">
                      {Object.entries(BOOKING_SOURCE_LABELS).map(([source, _label]) => (_<div key = {source} className) => toggleArrayFilter('bookingSources', _source)}
                          />
                          <Label
                            htmlFor = {`source-${source}`}
                            className) => updateFilters({
                      timeRange:  { ...filters.timeRange, _start:  value || null }
                    })}
                  >
                    <SelectTrigger className="flex-1">
                      <Clock className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="開始時刻" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">指定なし</SelectItem>
                      {TIME_OPTIONS.map(time => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select 
                    value={filters.timeRange.end || ''} 
                    onValueChange={(value) => updateFilters({
                      timeRange:  { ...filters.timeRange, _end:  value || null }
                    })}
                  >
                    <SelectTrigger className="flex-1">
                      <Clock className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="終了時刻" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">指定なし</SelectItem>
                      {TIME_OPTIONS.map(time => (
                        <SelectItem key={time} value={time}>{time}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Walk-in Filter */}
              <div className="space-y-2">
                <Label className="text-sm">予約タイプ</Label>
                <Select 
                  value={filters.isWalkIn === null ? '' ) => updateFilters({
                    isWalkIn:  value === '' ? null ) => updateFilters({
                    priceRange:  { 
                      ...filters.priceRange, _min:  e.target.value ? parseInt(e.target.value) ) => updateFilters({
                    priceRange:  { 
                      ...filters.priceRange, _max:  e.target.value ? parseInt(e.target.value) ) => updateFilters({ search:  '' })}
                />
              </Badge>
            )}
            
            {(filters.dateRange.from || filters.dateRange.to) && (
              <Badge variant="secondary" className="flex items-center gap-1">
                日付) => updateFilters({ dateRange:  { from, _to:  null } })}
                />
              </Badge>
            )}
            
            {filters.staffIds.map(staffId => {
              const staff = staffMembers.find(s => s.id === staffId)
              return staff ? (
                <Badge key={staffId} variant="secondary" className="flex items-center gap-1">
                  {staff.name}
                  <X 
                    className="h-3 w-3 cursor-pointer" 
                    onClick={() => toggleArrayFilter('staffIds', _staffId)}
                  />
                </Badge>
              ):  null
            })}
            
            {filters.statuses.map(status => (
              <Badge key={status} variant="secondary" className="flex items-center gap-1">
                {STATUS_LABELS[status]}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => toggleArrayFilter('statuses', status)}
                />
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default AppointmentFilters