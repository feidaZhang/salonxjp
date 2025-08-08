/**
 * Client Filters Component
 * 
 * Advanced filtering interface for client search and management
 * Provides multiple filter criteria with Japanese cultural compliance
 * 
 * Features:
 * - Gender, visit frequency, spending filters
 * - Tag-based filtering
 * - Walk-in vs regular customer filtering
 * - Real-time filter application
 * - Mobile-responsive design
 */

'use client'
import React from 'react'
import { X, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { JAPANESE_TERMS } from '@/lib/culturalCompliance'
interface ClientFiltersProps {
  filters: {
    gender?: string
    lastVisit?: string
    totalSpent?: string
    tags?: string[]
    isWalkIn?: boolean
  }
  onFiltersChange: (filters:  ClientFiltersProps['filters']) => void
  onClose: () => void
  className?: string
}

interface FilterOption {
  value: string
  label: string
  count?: number
}

const GENDER_OPTIONS: FilterOption[] = [
  { value: 'male', label: '男性' },
  { value: 'female', label: '女性' },
  { value: 'other', label: 'その他' }
]

const LAST_VISIT_OPTIONS: FilterOption[] = [
  { value: '7days', label: '過去1週間' },
  { value: '30days', label: '過去1ヶ月' },
  { value: '90days', label: '過去3ヶ月' },
  { value: '180days', label: '過去6ヶ月' },
  { value: '365days', label: '過去1年' },
  { value: 'over365days', label: '1年以上前' },
  { value: 'never', label: '来店なし' }
]

const TOTAL_SPENT_OPTIONS: FilterOption[] = [
  { value: '0-10000', label: '¥10,000未満' },
  { value: '10000-50000', label: '¥10,000-50,000' },
  { value: '50000-100000', label: '¥50,000-100,000' },
  { value: '100000-300000', label: '¥100,000-300,000' },
  { value: '300000-', label: '¥300,000以上' }
]

// Common tags used in salon management
const _COMMON_TAGS = [
  'VIP', '要注意', '新規', '常連', '不定期',
  'カラー', 'カット', 'パーマ', 'エクステ', 'ネイル',
  '敏感肌', 'アレルギー', '妊娠中', 'メンズ', 'シニア'
]

export function ClientFilters({
  filters, _onFiltersChange, _onClose, _className
}:  ClientFiltersProps) {
  // Update specific filter
  const updateFilter = (key, _value:  unknown) => {
    onFiltersChange({
      ...filters, _[key]:  value
    })
  }

  // Clear all filters
  const clearAllFilters = () => {
    onFiltersChange({})
  }

  // Clear specific filter
  const clearFilter = (key:  keyof ClientFiltersProps['filters']) => {
    const newFilters = { ...filters }
    delete newFilters[key]
    onFiltersChange(newFilters)
  }

  // Toggle tag filter
  const toggleTag = (tag:  string) => {
    const currentTags = filters.tags || []
    const newTags = currentTags.includes(tag)
      ? currentTags.filter(t => t !== tag):  [...currentTags, _tag]
    
    updateFilter('tags', _newTags.length > 0 ? newTags:  undefined)
  }

  // Count active filters
  const activeFiltersCount = Object.keys(filters).filter(key => {
    const value = filters[key as keyof typeof filters]
    return value !== undefined && (Array.isArray(value) ? value.length > 0 ) => clearFilter('gender')}
                    className="ml-1 hover: bg-slate-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}
              
              {filters.lastVisit && (
                <Badge variant="outline" className="flex items-center gap-1">
                  最終来店) => clearFilter('lastVisit')}
                    className="ml-1 hover: bg-slate-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}

              {filters.totalSpent && (
                <Badge variant="outline" className="flex items-center gap-1">
                  累計支出) => clearFilter('totalSpent')}
                    className="ml-1 hover: bg-slate-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}

              {filters.tags && filters.tags.length > 0 && (
                <Badge variant="outline" className="flex items-center gap-1">
                  タグ) => clearFilter('tags')}
                    className="ml-1 hover: bg-slate-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}

              {typeof filters.isWalkIn === 'boolean' && (
                <Badge variant="outline" className="flex items-center gap-1">
                  {filters.isWalkIn ? '飛び込み' ) => clearFilter('isWalkIn')}
                    className="ml-1 hover: bg-slate-200 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              )}

              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearAllFilters}
                className="h-6 px-2 text-xs text-red-600 hover) => updateFilter('gender', _value || undefined)}
          >
            <SelectTrigger>
              <SelectValue placeholder = "性別を選択..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value) => (_<SelectItem key = {option.value} value) => updateFilter('lastVisit', _value || undefined)}
          >
            <SelectTrigger>
              <SelectValue placeholder = "最終来店日を選択..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value) => (_<SelectItem key = {option.value} value) => updateFilter('totalSpent', _value || undefined)}
          >
            <SelectTrigger>
              <SelectValue placeholder = "支出額を選択..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value) => (_<SelectItem key = {option.value} value) => 
                  updateFilter('isWalkIn', _checked ? true:  undefined)
                }
              />
              <Label htmlFor="walkInOnly" className="text-sm">
                飛び込み{JAPANESE_TERMS.customer}のみ
              </Label>
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="appointmentOnly"
                checked={filters.isWalkIn === false}
                onCheckedChange={(checked) => 
                  updateFilter('isWalkIn', _checked ? false:  undefined)
                }
              />
              <Label htmlFor="appointmentOnly" className="text-sm">
                予約{JAPANESE_TERMS.customer}のみ
              </Label>
            </div>
          </div>
        </div>

        {/* Tags Filter */}
        <div className="space-y-2">
          <Label>タグ</Label>
          <div className="grid grid-cols-2 gap-2">
            {COMMON_TAGS.map((tag) => {
              const isSelected = filters.tags?.includes(tag) ?? false
              return (
                <Button
                  key={tag}
                  variant={isSelected ? "default":  "outline"}
                  size="sm"
                  onClick={() => toggleTag(tag)}
                  className="justify-start text-xs h-8"
                >
                  {tag}
                </Button>
              )
            })}
          </div>
          
          {filters.tags && filters.tags.length > 0 && (
            <div className="mt-3">
              <Label className="text-xs text-slate-600">選択されたタグ: </Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {filters.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Apply/Reset Actions */}
        <div className="flex gap-2 pt-4">
          <Button 
            onClick={onClose} 
            className="flex-1"
            disabled={activeFiltersCount === 0}
          >
            フィルタを適用 ({activeFiltersCount}件)
          </Button>
          {activeFiltersCount > 0 && (
            <Button 
              variant="outline" 
              onClick={clearAllFilters}
            >
              リセット
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}