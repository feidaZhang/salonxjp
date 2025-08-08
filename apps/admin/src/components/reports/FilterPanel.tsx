/**
 * Filter Panel - SalonX Reports
 * 
 * Features:
 * - Collapsible filter options for all report types
 * - Japanese cultural compliance
 * - Professional naming conventions
 * - Mobile-responsive design
 * - Filter presets and saved filters
 */

'use client'
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Filter, X, ChevronDown, ChevronUp, Search, RotateCcw, Save, Bookmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import { DateRangeSelector, type DateRange } from './DateRangeSelector'
export type FilterValueType = string | number | boolean | string[] | { start: Date; end: Date } | null

export interface FilterValue {
  id: string
  label: string
  value: FilterValueType
  type: 'text' | 'select' | 'multiselect' | 'checkbox' | 'daterange' | 'number'
}

export interface FilterOption {
  id: string
  label: string
  type: 'text' | 'select' | 'multiselect' | 'checkbox' | 'daterange' | 'number'
  placeholder?: string
  options?: Array<{ value: string; label: string }>
  defaultValue?: FilterValueType
  required?: boolean
  group?: string
}

export interface FilterPanelProps {
  filters: FilterOption[]
  values: Record<string, FilterValueType>
  onChange: (filterId:  string, _value:  FilterValueType) => void
  onReset: () => void
  onSave?: (name:  string) => void
  savedFilters?: Array<{ id: string; name: string; filters: Record<string, FilterValueType> }>
  onLoadSavedFilter?: (filterId:  string) => void
  showSaveOption?: boolean
  isCollapsed?: boolean
  onToggleCollapse?: () => void
  className?: string
}

const FilterSection: React.FC<{
  title: string
  children: React.ReactNode
  collapsible?: boolean
  defaultExpanded?: boolean
}> = ({ title, _children, _collapsible =  false, _defaultExpanded =  true }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-slate-900 dark: text-slate-100">
          {title}
        </h4>
        {collapsible && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(_!isExpanded)}
          >
            {isExpanded ? (
              <ChevronUp className="h-3 w-3" />
            ):  (
              <ChevronDown className="h-3 w-3" />
            )}
          </Button>
        )}
      </div>
      {isExpanded && <div className="space-y-3">{children}</div>}
    </div>
  )
}

const FilterInput) => void
}> = ({ filter, _value, _onChange }) => {
  switch (filter.type) {
    case 'text': 
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark) => onChange(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      )

    case 'number': 
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark) => onChange(_Number(e.target.value))}
          />
        </div>
      )

    case 'select': 
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark) => (_<SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )

    case 'multiselect': 
      return (
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 dark) => (_<div key = {option.value} className) => {
                    const currentValues = value || []
                    if (checked) {
                      onChange([...currentValues, _option.value])
                    } else {
                      onChange((currentValues as string[]).filter((v:  string) => v !== option.value))
                    }
                  }}
                />
                <label
                  htmlFor={`${filter.id}-${option.value}`}
                  className="text-sm text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </div>
          {value && value.length > 0 && (_<div className="flex flex-wrap gap-1">
              {(value as string[]).map((selectedValue:  string) => {
                const option = filter.options?.find(opt = > opt.value ) => {
                        onChange(_(value as string[]).filter((v:  string) => v !== selectedValue))
                      }}
                      className="ml-1 hover:text-red-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ) : null
              })}
            </div>
          )}
        </div>
      )

    case 'checkbox':
      return (_<div className="flex items-center space-x-2">
          <Checkbox
            id={filter.id}
            checked={value || false}
            onCheckedChange={onChange}
          />
          <label
            htmlFor={filter.id}
            className="text-sm text-slate-700 dark: text-slate-300 cursor-pointer"
          >
            {filter.label}
            {filter.required && <span className="text-red-500 ml-1">*</span>}
          </label>
        </div>
      )

    case 'daterange', _values, _onChange, _onReset, _onSave, _savedFilters =  [], _onLoadSavedFilter, _showSaveOption =  false, _isCollapsed =  false, _onToggleCollapse, _className
}) => {
  const [saveFilterName, setSaveFilterName] = useState('')
  const [showSaveInput, setShowSaveInput] =  useState(false)

  // Group filters by their group property
  const _groupedFilters , filter) => {
    const group = filter.group || 'その他'
    if (_!groups[group]) {
      groups[group] =  []
    }
    groups[group].push(filter)
    return groups
  }, {} as Record<string, _FilterOption[]>)

  // Count active filters
  const activeFilterCount =  Object.entries(values).filter(([key, _value]) => {
    if (value = ) => {
    if (saveFilterName.trim() && onSave) {
      onSave(saveFilterName.trim())
      setSaveFilterName('')
      setShowSaveInput(false)
    }
  }

  const handleLoadSavedFilter = (filterId:  string) => {
    if (onLoadSavedFilter) {
      onLoadSavedFilter(filterId)
    }
  }

  return (
    <div className={cn("bg-white dark: bg-slate-800 border rounded-lg", _className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-600 dark: text-slate-400" />
          <h3 className="font-medium text-slate-900 dark) => (_<Button
                    key = {saved.id}
                    variant) => handleLoadSavedFilter(saved.id)}
                    className = "text-xs"
                  >
                    <Bookmark className, _groupFilters]) => (_<FilterSection 
              key={groupName} 
              title={groupName}
              collapsible={groupName !== 'その他'}
              defaultExpanded={groupName === 'その他' || groupName === '基本設定'}
            >
              <div className="grid grid-cols-1 md: grid-cols-2 gap-4">
                {groupFilters.map((filter) => (_<FilterInput
                    key = {filter.id}
                    filter) => onChange(filter.id, _value)}
                  />
                ))}
              </div>
            </FilterSection>
          ))}

          {/* Save Filter Option */}
          {showSaveOption && (
            <FilterSection title = "フィルターを保存">
              {!showSaveInput ? (
                <Button
                  variant) => setShowSaveInput(true)}
                  disabled={activeFilterCount === 0}
                >
                  <Save className="h-3 w-3 mr-1" />
                  現在のフィルターを保存
                </Button>
              ):  (
                <div className="flex gap-2">
                  <Input
                    placeholder="フィルター名を入力"
                    value={saveFilterName}
                    onChange={(e) => setSaveFilterName(e.target.value)}
                    className = "flex-1"
                  />
                  <Button
                    size) => {
                      setShowSaveInput(false)
                      setSaveFilterName('')
                    }}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </FilterSection>
          )}
        </div>
      )}
    </div>
  )
}

// Predefined filter panels for specific report types
export const SalesFilterPanel:  React.FC<{
  values, _FilterValueType>
  onChange:  (filterId, _value:  FilterValueType) => void
  onReset: () => void
  staffOptions?: Array<{ value: string; label: string }>
  serviceOptions?: Array<{ value: string; label: string }>
}> = ({ values, _onChange, _onReset, _staffOptions =  [], _serviceOptions =  [] }) => {
  const filters: FilterOption[] = [
    {
      id: 'dateRange',
      label: '期間',
      type: 'daterange',
      placeholder: '売上期間を選択',
      required: true,
      group: '基本設定'
    },
    {
      id: 'staffIds',
      label: 'スタッフ',
      type: 'multiselect',
      options: staffOptions,
      group: '基本設定'
    },
    {
      id: 'serviceIds',
      label: 'サービス',
      type: 'multiselect',
      options: serviceOptions,
      group: '詳細設定'
    },
    {
      id: 'customerType',
      label: 'お客様タイプ',
      type: 'select',
      options: [
        { value: 'all', label: '全お客様' },
        { value: 'new', label: '新規お客様' },
        { value: 'returning', label: 'リピーター様' }
      ],
      defaultValue: 'all',
      group: '詳細設定'
    },
    {
      id: 'paymentMethod',
      label: '支払方法',
      type: 'select',
      options: [
        { value: 'all', label: '全支払方法' },
        { value: 'cash', label: '現金' },
        { value: 'card', label: 'カード' },
        { value: 'other', label: 'その他' }
      ],
      defaultValue: 'all',
      group: '詳細設定'
    },
    {
      id: 'minAmount',
      label: '最小金額',
      type: 'number',
      placeholder: '例: 1000',
      group: '詳細設定'
    }
  ]

  return (_<FilterPanel
      filters={filters}
      values={values}
      onChange={onChange}
      onReset={onReset}
      showSaveOption={true}
    />
  )
}

export const CustomerFilterPanel:  React.FC<{
  values, _FilterValueType>
  onChange:  (filterId, _value:  FilterValueType) => void
  onReset: () => void
}> = ({ values, _onChange, _onReset }) => {
  const filters: FilterOption[] = [
    {
      id: 'dateRange',
      label: '分析期間',
      type: 'daterange',
      placeholder: 'お客様分析期間を選択',
      required: true,
      group: '基本設定'
    },
    {
      id: 'segment',
      label: 'お客様セグメント',
      type: 'select',
      options: [
        { value: 'all', label: '全お客様' },
        { value: 'vip', label: 'VIPお客様' },
        { value: 'premium', label: 'プレミアムお客様' },
        { value: 'regular', label: '一般お客様' },
        { value: 'at_risk', label: 'リスクありお客様' },
        { value: 'churned', label: '離脱お客様' }
      ],
      defaultValue: 'all',
      group: '基本設定'
    },
    {
      id: 'ageRange',
      label: '年齢層',
      type: 'select',
      options: [
        { value: 'all', label: '全年齢' },
        { value: '20s', label: '20代' },
        { value: '30s', label: '30代' },
        { value: '40s', label: '40代' },
        { value: '50s', label: '50代' },
        { value: '60plus', label: '60代以上' }
      ],
      defaultValue: 'all',
      group: '詳細設定'
    },
    {
      id: 'visitFrequency',
      label: '来店頻度',
      type: 'select',
      options: [
        { value: 'all', label: '全頻度' },
        { value: 'high', label: '高頻度（月2回以上）' },
        { value: 'medium', label: '中頻度（月1回）' },
        { value: 'low', label: '低頻度（月1回未満）' }
      ],
      defaultValue: 'all',
      group: '詳細設定'
    },
    {
      id: 'includeChurnPrediction',
      label: '離脱予測を含む',
      type: 'checkbox',
      group: '詳細設定'
    }
  ]

  return (
    <FilterPanel
      filters={filters}
      values={values}
      onChange={onChange}
      onReset={onReset}
      showSaveOption={true}
    />
  )
}

export default FilterPanel