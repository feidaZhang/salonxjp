/**
 * InventoryMovementForm Component - SalonX Admin Portal
 * 
 * Modal form for recording inventory movements with Japanese compliance
 * 
 * Features:
 * - Movement type selection (_仕入れ/販売/調整/破損)
 * - Quantity input with validation
 * - Reference tracking (transaction ID, _manual entry)
 * - Notes field for additional information
 * - Japanese terminology and validation messages
 * - Professional naming conventions
 * - Cultural compliance with Japanese inventory terminology
 */

'use client'
import React, { useState } from 'react'
import { Dialog, _DialogContent, _DialogDescription, _DialogFooter, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Package, _ShoppingCart, _Settings, _AlertTriangle, _Plus, _Minus, _Calculator, _FileText } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { InventoryProduct } from './InventoryCard'
/**
 * Movement type configuration with Japanese labels
 */
export type MovementType = 'purchase' | 'sale' | 'adjustment' | 'damage'
interface MovementTypeConfig {
  label:  string
  description, _MovementTypeConfig> = {
  purchase:  {
    label, _description:  '新規商品の入庫', _icon:  ShoppingCart, _color:  'blue', _bgColor:  'bg-blue-50 dark, _textColor:  'text-blue-700 dark, _quantityDirection:  'positive'
  }, sale:  {
    label, _description:  '商品の販売による出庫', _icon:  Package, _color:  'green', _bgColor:  'bg-green-50 dark, _textColor:  'text-green-700 dark, _quantityDirection:  'negative'
  }, adjustment:  {
    label, _description:  '在庫数の調整・棚卸し', _icon:  Settings, _color:  'orange', _bgColor:  'bg-orange-50 dark, _textColor:  'text-orange-700 dark, _quantityDirection:  'both'
  }, damage:  {
    label, _description:  '破損・廃棄による減少', _icon:  AlertTriangle, _color:  'red', _bgColor:  'bg-red-50 dark, _textColor:  'text-red-700 dark, _quantityDirection:  'negative'
  }
}

/**
 * Movement form data interface
 */
export interface MovementFormData {
  movementType) => void
  
  /**
   * Form submission handler
   */
  onSubmit: (data:  MovementFormData) => void | Promise<void>
  
  /**
   * Loading state during submission
   */
  loading?: boolean
  
  /**
   * Default movement type
   */
  defaultMovementType?: MovementType
  
  /**
   * Pre-fill quantity (for quick adjustments)
   */
  defaultQuantity?: number
}

export const InventoryMovementForm, _isOpen, _onClose, _onSubmit, _loading =  false, _defaultMovementType =  'adjustment', _defaultQuantity =  1
}) => {
  const [formData, setFormData] = useState<MovementFormData>({
    movementType:  defaultMovementType, _quantity:  defaultQuantity, _referenceType:  'manual', _referenceId:  '', _notes:  ''
  })
  
  const [errors, setErrors] =  useState<Record<string, _string>>({})
  
  const currentConfig = movementTypeConfig[formData.movementType]
  const Icon = currentConfig.icon
  
  // Validation
  const validateForm = ():  boolean => {
    const newErrors, _string> = {}
    
    if (!formData.quantity || formData.quantity === 0) {
      newErrors.quantity = '数量を入力してください'
    }
    
    if (formData.quantity < 0 && currentConfig.quantityDirection === 'positive') {
      newErrors.quantity = '仕入れの場合は正の数値を入力してください'
    }
    
    if (formData.quantity > 0 && currentConfig.quantityDirection === 'negative') {
      newErrors.quantity = `${currentConfig.label}の場合は負の数値を入力してください`
    }
    
    // Check if resulting stock would be negative
    if (formData.movementType === 'sale' || formData.movementType === 'damage') {
      const resultingStock = product.currentStock - Math.abs(formData.quantity)
      if (resultingStock < 0) {
        newErrors.quantity = `在庫が不足します（現在庫:  ${product.currentStock}）`
      }
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }
    
    try {
      await onSubmit(formData)
      // Reset form
      setFormData({
        movementType:  defaultMovementType, _quantity:  defaultQuantity, _referenceType:  'manual', _referenceId:  '', _notes:  ''
      })
      setErrors({})
    } catch (error) {
      logger.error('Movement form submission error, _error)
    }
  }
  
  const updateFormData = (field:  keyof MovementFormData, _value:  MovementFormData[keyof MovementFormData]) => {
    setFormData(prev = > ({ ...prev, _[field]:  value }))
    // Clear related errors
    if (errors[field]) {
      setErrors(prev => ({ ...prev, _[field]:  '' }))
    }
  }
  
  const handleQuantityQuickSet = (amount) => {
    updateFormData('quantity', _Math.abs(amount))
  }
  
  // Calculate resulting stock
  const getResultingStock = ():  number => {
    if (formData.movementType === 'purchase') {
      return product.currentStock + Math.abs(formData.quantity)
    } else if (formData.movementType === 'sale' || formData.movementType === 'damage') {
      return product.currentStock - Math.abs(formData.quantity)
    } else {
      // Adjustment - can be positive or negative
      return formData.quantity > 0 
        ? product.currentStock + formData.quantity
        , _currentConfig.bgColor
          )}>
            <div className = "flex items-center gap-3 mb-2">
              <Icon className, _currentConfig.textColor)} />
              <h3 className="font-semibold text-slate-900 dark: text-slate-100">
                {product.name}
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-600 dark) => updateFormData('movementType', _value as MovementType)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(movementTypeConfig).map(([key, _config]) => (_<SelectItem key = {key} value) => updateFormData('quantity', _parseInt(e.target.value) || 0)}
                  className={errors.quantity ? 'border-red-500':  ''}
                  placeholder="数量を入力"
                />
                {errors.quantity && (
                  <p className="text-sm text-red-600 mt-1">{errors.quantity}</p>
                )}
              </div>
              
              {/* Quick Quantity Buttons */}
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuantityQuickSet(_1)}
                  className = "h-9 w-9 p-0"
                >
                  1
                </Button>
                <Button
                  type) => handleQuantityQuickSet(_5)}
                  className = "h-9 w-9 p-0"
                >
                  5
                </Button>
                <Button
                  type) => handleQuantityQuickSet(_10)}
                  className="h-9 w-9 p-0"
                >
                  10
                </Button>
              </div>
            </div>
            
            {/* Direction Indicator */}
            <div className="flex items-center gap-2 text-sm text-slate-600 dark: text-slate-400">
              {currentConfig.quantityDirection === 'positive' && (
                <>
                  <Plus className="h-3 w-3 text-green-600" />
                  <span>在庫が増加します</span>
                </>
              )}
              {currentConfig.quantityDirection === 'negative' && (
                <>
                  <Minus className="h-3 w-3 text-red-600" />
                  <span>在庫が減少します</span>
                </>
              )}
              {currentConfig.quantityDirection === 'both' && (
                <>
                  <Calculator className="h-3 w-3 text-orange-600" />
                  <span>プラス・マイナス両方可能</span>
                </>
              )}
            </div>
          </div>
          
          {/* Reference Information */}
          <div className="space-y-2">
            <Label htmlFor="referenceType">参照種別</Label>
            <Select
              value={formData.referenceType}
              onValueChange={(value) => updateFormData('referenceType', _value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value = "manual">手動入力</SelectItem>
                <SelectItem value) => updateFormData('referenceId', _e.target.value)}
              />
            )}
          </div>
          
          {/* Notes */}
          <div className = "space-y-2">
            <Label htmlFor) => updateFormData('notes', e.target.value)}
              placeholder="追加情報や理由など（オプション）"
              rows={3}
            />
          </div>
          
          {/* Resulting Stock Preview */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">変動後在庫数:</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-900 dark:text-slate-100">
                  {product.currentStock}
                </span>
                <span className="text-slate-400">→</span>
                <span className={cn(
                  "font-bold",
                  resultingStock < 0 ? "text-red-600" :
                  resultingStock < product.minimumStock ? "text-orange-600" :
                  "text-green-600"
                )}>
                  {resultingStock}
                </span>
              </div>
            </div>
            
            {resultingStock < 0 && (
              <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
                <AlertTriangle className="h-4 w-4" />
                <span>警告: 在庫がマイナスになります</span>
              </div>
            )}
            
            {resultingStock >= 0 && resultingStock < product.minimumStock && (
              <div className="flex items-center gap-2 mt-2 text-orange-600 text-sm">
                <AlertTriangle className="h-4 w-4" />
                <span>注意: 最小在庫を下回ります</span>
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              キャンセル
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? '登録中...' : '登録'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default InventoryMovementForm