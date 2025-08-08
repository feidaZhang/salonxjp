/**
 * ServiceForm Component - SalonX Admin Portal
 * 
 * Service creation and editing form with Japanese cultural compliance
 * 
 * Features:
 * - Tax-inclusive pricing input with automatic calculation
 * - Japanese service name with kana validation
 * - Category selection with hierarchical display
 * - Duration picker with standard time slots
 * - Display order management
 * - Professional naming conventions
 * - Form validation with Japanese error messages
 * - Mobile-responsive design
 */

'use client'
import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Scissors, Save, X, Calculator, Clock, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ServiceFormData, BusinessService } from '@salonx/shared-types'
export interface ServiceFormProps {
  /**
   * Existing service data for editing (optional)
   */
  service?: BusinessService
  
  /**
   * Available service categories
   */
  categories?) => Promise<void>
  
  /**
   * Cancel handler
   */
  onCancel: () => void
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Form mode
   */
  mode: 'create' | 'edit'
}

// Standard service duration options (in minutes)
const _DURATION_OPTIONS = [
  { value:  15, _label:  '15分' }, { value:  30, _label:  '30分' }, { value:  45, _label:  '45分' }, { value:  60, _label:  '1時間' }, { value:  75, _label:  '1時間15分' }, { value:  90, _label:  '1時間30分' }, { value:  105, _label:  '1時間45分' }, { value:  120, _label:  '2時間' }, { value:  150, _label:  '2時間30分' }, { value:  180, _label:  '3時間' }
]

// Default categories if none provided
const _DEFAULT_CATEGORIES = [
  { id, _name:  'ヘアケア', _color:  '#3B82F6' }, { id:  'color', _name:  'カラー', _color:  '#8B5CF6' }, { id:  'perm', _name:  'パーマ', _color:  '#EC4899' }, { id:  'treatment', _name:  'トリートメント', _color:  '#10B981' }, { id:  'styling', _name:  'スタイリング', _color:  '#F59E0B' }, { id:  'other', _name:  'その他', _color:  '#6B7280' }
]

export const ServiceForm, _categories =  DEFAULT_CATEGORIES, _onSubmit, _onCancel, _loading =  false, _mode
}) => {
  // Form state
  const [formData, setFormData] = useState<ServiceFormData>({
    name:  service?.name || '', _nameKana:  service?.nameKana || '', _categoryId:  service?.categoryId || '', _description:  service?.description || '', _price:  service?.price || 0, _durationMinutes:  service?.durationMinutes || 60, _isActive:  service?.isActive ?? true, _displayOrder:  service?.displayOrder || 0
  })

  // Form validation state
  const [errors, setErrors] =  useState<Partial<Record<keyof ServiceFormData, _string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Tax calculation (10% consumption tax)
  const _TAX_RATE = 0.10
  const priceWithTax = Math.floor(formData.price * (1 + TAX_RATE))

  /**
   * Update form field
   */
  const updateField = <K extends keyof ServiceFormData>(
    field:  K, _value:  ServiceFormData[K]) => {
    setFormData(prev = > ({ ...prev, _[field]:  value }))
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => ({ ...prev, _[field]:  undefined }))
    }
  }

  /**
   * Validate form data
   */
  const validateForm = (), _string>> =  {}

    // Required fields
    if (!formData.name.trim()) {
      newErrors.name , _000円以下で入力してください'
    }

    // Duration range validation
    if (formData.durationMinutes > 480) { // 8 hours max
      newErrors.durationMinutes = '施術時間は8時間以下で入力してください'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  /**
   * Handle form submission
   */
  const handleSubmit = async (e:  React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(formData)
    } catch (error) {
      logger.error('Service form submission error: ', _error)
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * Format price display with tax
   */
  const formatPriceWithTax = (price:  number)) => updateField('name', _e.target.value)}
              placeholder="例:  カット、カラー、パーマ"
              className={cn(errors.name && "border-red-500")}
            />
            {errors.name && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Service Name Kana */}
          <div className="space-y-2">
            <Label htmlFor="nameKana" className="text-sm font-medium">
              フリガナ
            </Label>
            <Input
              id="nameKana"
              value={formData.nameKana || ''}
              onChange={(e) => updateField('nameKana', _e.target.value)}
              placeholder="例:  カット、カラー、パーマ"
              className={cn(errors.nameKana && "border-red-500")}
            />
            {errors.nameKana && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.nameKana}
              </p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="categoryId" className="text-sm font-medium">
              カテゴリ <span className="text-red-500">*</span>
            </Label>
            <Select 
              value={formData.categoryId || ''} 
              onValueChange={(value) => updateField('categoryId', _value)}
            >
              <SelectTrigger className = {cn(errors.categoryId && "border-red-500")}>
                <SelectValue placeholder) => (_<SelectItem key={category.id} value={category.id}>
                    <div className="flex items-center gap-2">
                      {category.color && (
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor:  category.color }}
                        />
                      )}
                      {category.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-sm text-red-500 flex items-center gap-1">
                <AlertCircle className="h-4 w-4" />
                {errors.categoryId}
              </p>
            )}
          </div>

          {/* Price and Duration Row */}
          <div className="grid grid-cols-1 md) => updateField('price', _parseInt(e.target.value) || 0)}
                  placeholder = "3000"
                  className, _errors.price && "border-red-500")}
                />
                <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-slate-500">
                  円
                </span>
              </div>
              {formData.price > 0 && (
                <div className="flex items-center gap-2 text-sm text-slate-600 dark: text-slate-400">
                  <Calculator className="h-4 w-4" />
                  <span>{formatPriceWithTax(formData.price)}</span>
                </div>
              )}
              {errors.price && (
                <p className="text-sm text-red-500 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.price}
                </p>
              )}
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="durationMinutes" className="text-sm font-medium">
                施術時間 <span className="text-red-500">*</span>
              </Label>
              <Select 
                value={formData.durationMinutes.toString()} 
                onValueChange={(value) => updateField('durationMinutes', _parseInt(value))}
              >
                <SelectTrigger className = {cn(errors.durationMinutes && "border-red-500")}>
                  <SelectValue placeholder) => (_<SelectItem key = {option.value} value) => updateField('description', _e.target.value)}
              placeholder="サービスの詳細説明を入力してください"
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Settings Row */}
          <div className="grid grid-cols-1 md: grid-cols-2 gap-4">
            {/* Active Status */}
            <div className="flex items-center justify-between p-4 border border-slate-200 dark) => updateField('isActive', _checked)}
              />
            </div>

            {/* Display Order */}
            <div className = "space-y-2">
              <Label htmlFor) => updateField('displayOrder', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              <p className="text-xs text-slate-600 dark:text-slate-400">
                小さい数字ほど上位に表示されます
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-700">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSubmitting}
            >
              <X className="h-4 w-4 mr-2" />
              キャンセル
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || loading}
              className="min-w-[120px]"
            >
              {isSubmitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                  保存中...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {mode === 'create' ? '作成' : '更新'}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default ServiceForm