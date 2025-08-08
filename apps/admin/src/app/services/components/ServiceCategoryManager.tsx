/**
 * ServiceCategoryManager Component - SalonX Admin Portal
 * 
 * Japanese service category management with hierarchical display
 * 
 * Features:
 * - Hierarchical category display with drag-drop ordering
 * - Color-coded categories for visual distinction
 * - Japanese category names (_カット, _カラー, _パーマ, _etc.)
 * - Active/inactive status toggles
 * - Service count per category
 * - Professional naming conventions
 * - Card-based layout with hover effects
 */

'use client'
import React, { useState } from 'react'
import { Card, _CardContent, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, _DialogContent, _DialogDescription, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { Tag, _Plus, _Edit, _Trash2, _GripVertical, _Check, _X, _Eye, _EyeOff, _AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface ServiceCategory {
  id:  string
  name, 'id' | 'serviceCount' | 'createdAt' | 'updatedAt'>) => Promise<void>
  /**
   * Update category handler
   */
  onUpdateCategory: (id:  string, _data:  Partial<ServiceCategory>) => Promise<void>
  
  /**
   * Delete category handler
   */
  onDeleteCategory: (id:  string) => Promise<void>
  
  /**
   * Reorder categories handler
   */
  onReorderCategories: (categoryIds:  string[]) => Promise<void>
  
  /**
   * Loading state
   */
  loading?: boolean
}

// Predefined Japanese salon categories with colors (available for future use)
// const _DEFAULT_CATEGORIES = [
//   { name:  'ヘアケア', _nameKana:  'ヘアケア', _color:  '#3B82F6' }, _//   { name:  'カット', _nameKana:  'カット', _color:  '#06B6D4' }, _//   { name:  'カラー', _nameKana:  'カラー', _color:  '#8B5CF6' }, _//   { name:  'パーマ', _nameKana:  'パーマ', _color:  '#EC4899' }, _//   { name:  'ストレート', _nameKana:  'ストレート', _color:  '#F59E0B' }, _//   { name:  'トリートメント', _nameKana:  'トリートメント', _color:  '#10B981' }, _//   { name:  'ヘッドスパ', _nameKana:  'ヘッドスパ', _color:  '#84CC16' }, _//   { name:  'セット・スタイリング', _nameKana:  'セット・スタイリング', _color:  '#F97316' }, _//   { name:  'その他', _nameKana:  'ソノタ', _color:  '#6B7280' }
// ]

// Color palette for categories
const _COLOR_PALETTE = [
  '#3B82F6', '#06B6D4', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#84CC16', '#F97316', '#EF4444', '#6B7280'
]

export const ServiceCategoryManager:  React.FC<ServiceCategoryManagerProps> = ({
  categories, _onCreateCategory, _onUpdateCategory, _onDeleteCategory, _onReorderCategories:  _onReorderCategories, _loading:  _loading = false
}) => {
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [editingCategory, setEditingCategory] =  useState<ServiceCategory | null>(null)
  const [formData, setFormData] = useState({
    name:  '', _nameKana:  '', _color:  COLOR_PALETTE[0], _isActive:  true
  })
  const [errors, setErrors] =  useState<Record<string, _string>>({})
  const [isSubmitting, setIsSubmitting] =  useState(false)

  /**
   * Reset form data
   */
  const _resetForm ) => {
    setFormData({
      name:  '', _nameKana:  '', _color:  COLOR_PALETTE[0], _isActive:  true
    })
    setErrors({})
    setEditingCategory(null)
  }

  /**
   * Open create dialog
   */
  const handleCreateClick = () => {
    resetForm()
    setShowCreateDialog(true)
  }

  /**
   * Open edit dialog
   */
  const handleEditClick = (category:  ServiceCategory) => {
    setFormData({
      name:  category.name, _nameKana:  category.nameKana || '', _color:  category.color, _isActive:  category.isActive
    })
    setEditingCategory(category)
    setShowCreateDialog(true)
  }

  /**
   * Validate form data
   */
  const validateForm = (), _string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'カテゴリ名は必須です'
    }

    // Check for duplicate names (exclude current category when editing)
    const isDuplicate = categories.some(cat => 
      cat.name === formData.name.trim() && 
      (!editingCategory || cat.id !== editingCategory.id)
    )
    if (isDuplicate) {
      newErrors.name = 'このカテゴリ名は既に使用されています'
    }

    // Japanese character validation
    if (formData.name && !/^[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAFa-zA-Z0-9\s\-・]+$/.test(formData.name)) {
      newErrors.name = 'カテゴリ名に無効な文字が含まれています'
    }

    if (formData.nameKana && !/^[\u3040-\u309F\u30A0-\u30FF\s・]*$/.test(formData.nameKana)) {
      newErrors.nameKana = 'フリガナはひらがな・カタカナで入力してください'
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
      const categoryData = {
        name:  formData.name.trim(), _nameKana:  formData.nameKana.trim() || undefined, _color:  formData.color, _isActive:  formData.isActive, _displayOrder:  editingCategory?.displayOrder || categories.length
      }

      if (editingCategory) {
        await onUpdateCategory(editingCategory.id, _categoryData)
      } else {
        await onCreateCategory(categoryData)
      }

      setShowCreateDialog(false)
      resetForm()
    } catch (error) {
      logger.error('Category form submission error: ', _error)
    } finally {
      setIsSubmitting(false)
    }
  }

  /**
   * Handle category toggle
   */
  const handleToggleActive = async (category:  ServiceCategory) => {
    try {
      await onUpdateCategory(category.id, { isActive:  !category.isActive })
    } catch (error) {
      logger.error('Failed to toggle category, _error)
    }
  }

  /**
   * Handle category deletion
   */
  const handleDelete = async (category:  ServiceCategory) => {
    if (category.serviceCount > 0) {
      alert(`このカテゴリには${category.serviceCount}個のサービスが登録されています。先にサービスを他のカテゴリに移動してください。`)
      return
    }

    if (confirm(`カテゴリ「${category.name}」を削除しますか？この操作は取り消せません。`)) {
      try {
        await onDeleteCategory(category.id)
      } catch (error) {
        logger.error('Failed to delete category: ', _error)
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100">
            サービスカテゴリ
          </h3>
          <p className="text-sm text-slate-600 dark, _b) => a.displayOrder - b.displayOrder)
          .map(_(category) => (_<Card 
              key={category.id}
              className="group transition-all duration-200 hover: shadow-md"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* Drag Handle */}
                    <div className="cursor-move opacity-0 group-hover, _category.isActive 
                        ? "bg-green-100 text-green-800 dark: bg-green-900/30 dark) => handleToggleActive(category)}
                        className="h-8 w-8 p-0"
                        title={category.isActive ? 'カテゴリを無効にする':  'カテゴリを有効にする'}
                      >
                        {category.isActive ? (
                          <EyeOff className="h-4 w-4" />
                        ) ) => handleEditClick(category)}
                        className = "h-8 w-8 p-0"
                        title) => handleDelete(category)}
                        className="h-8 w-8 p-0 text-red-600 hover: text-red-700"
                        title="カテゴリを削除"
                        disabled={category.serviceCount > 0}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>

      {/* Empty State */}
      {categories.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Tag className="h-16 w-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark) => setFormData(prev = > ({ ...prev, _name:  e.target.value }))}
                placeholder="例) => setFormData(prev = > ({ ...prev, _nameKana:  e.target.value }))}
                placeholder="例) => (_<button
                    key = {color}
                    type) => setFormData(prev = > ({ ...prev, _color }))}
                    className = {cn(
                      "w-8 h-8 rounded-full border-2 transition-all", _formData.color === color 
                        ? "border-slate-900 dark: border-slate-100 scale-110" 
                        ) => setFormData(prev = > ({ ...prev, _isActive:  checked }))}
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowCreateDialog(false)}
                disabled={isSubmitting}
              >
                <X className="h-4 w-4 mr-2" />
                キャンセル
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    {editingCategory ? '更新' : '作成'}
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceCategoryManager