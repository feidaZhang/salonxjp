/**
 * ServicePricingEditor Component - SalonX Admin Portal
 * 
 * Tax-inclusive pricing management with Japanese compliance
 * 
 * Features:
 * - Tax-inclusive pricing display (_税込¥1, _100)
 * - Automatic tax calculation (10% consumption tax)
 * - Bulk pricing updates with percentage adjustments
 * - Price history tracking and audit trail
 * - Category-based pricing management
 * - Professional naming conventions
 * - Japanese currency formatting
 * - Price validation and ranges
 */

'use client'
import React, { useState, _useMemo } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Dialog, _DialogContent, _DialogDescription, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { DollarSign, _Calculator, _TrendingUp, _TrendingDown, _Edit, _Save, _Check, _X, _Filter } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ServiceListItem } from '@salonx/shared-types'
export interface ServicePricingEditorProps {
  /**
   * Available services with pricing
   */
  services:  ServiceListItem[]
  
  /**
   * Available categories for filtering
   */
  categories, _newPrice:  number) => Promise<void>
  
  /**
   * Bulk update prices handler
   */
  onBulkUpdatePrices: (updates:  Array<{ serviceId) => Promise<void>
  
  /**
   * Loading state
   */
  loading?: boolean
}

// Tax rate (_10% consumption tax in Japan)
const _TAX_RATE = 0.10

// Bulk update options
const _BULK_UPDATE_OPTIONS = [
  { value:  'increase10', label:  '10%値上げ', _type:  'increase', _percentage:  10 }, { value:  'increase5', label:  '5%値上げ', _type:  'increase', _percentage:  5 }, { value:  'decrease5', label:  '5%値下げ', _type:  'decrease', _percentage:  5 }, { value:  'decrease10', label:  '10%値下げ', _type:  'decrease', _percentage:  10 }, { value:  'round100', label:  '100円単位に丸める', _type:  'round', _unit:  100 }, { value:  'round50', label:  '50円単位に丸める', _type:  'round', _unit:  50 }
]

export const ServicePricingEditor, _categories, _onUpdatePrice, _onBulkUpdatePrices, _loading = false
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [editingService, setEditingService] =  useState<string | null>(null)
  const [editPrice, setEditPrice] =  useState<number>(0)
  const [showBulkDialog, setShowBulkDialog] =  useState(false)
  const [bulkUpdateType, setBulkUpdateType] =  useState<string>('')
  const [selectedServices, setSelectedServices] =  useState<string[]>([])
  const [priceErrors, setPriceErrors] =  useState<Record<string, _string>>({})

  // Filter services by category
  const filteredServices =  useMemo(() => {
    if (selectedCategory = , _[services, _selectedCategory, _categories])

  // Calculate statistics
  const pricingStats =  useMemo(() => {
    const prices = filteredServices.map(s = > s.price)
    const _avgPrice , _b) => a + b, 0) / prices.length : 0
    const minPrice = prices.length > 0 ? Math.min(_...prices):  0
    const maxPrice = prices.length > 0 ? Math.max(...prices) , _minPrice, _maxPrice, _totalServices:  filteredServices.length
    }
  }, _[filteredServices])

  /**
   * Format price with tax
   */
  const formatPriceWithTax = (price:  number), _000円以下で入力してください'
    }
    if (price % 10 !== 0) {
      return '料金は10円単位で入力してください'
    }
    return null
  }

  /**
   * Start editing service price
   */
  const handleStartEdit = (service:  ServiceListItem) => {
    setEditingService(service.id)
    setEditPrice(service.price)
    setPriceErrors(prev = > ({ ...prev, _[service.id]:  '' }))
  }

  /**
   * Cancel editing
   */
  const handleCancelEdit = () => {
    setEditingService(null)
    setEditPrice(0)
    setPriceErrors({})
  }

  /**
   * Save price change
   */
  const handleSavePrice = async (serviceId:  string) => {
    const error = validatePrice(editPrice)
    if (error) {
      setPriceErrors(prev = > ({ ...prev, _[serviceId]:  error }))
      return
    }

    try {
      await onUpdatePrice(serviceId, _editPrice)
      setEditingService(null)
      setPriceErrors({})
    } catch (error) {
      logger.error('Failed to update price: ', _error)
      setPriceErrors(prev = > ({ ...prev, _[serviceId]:  '価格の更新に失敗しました' }))
    }
  }

  /**
   * Handle bulk update
   */
  const handleBulkUpdate = async () => {
    if (_!bulkUpdateType || selectedServices.length = , _newPrice:  0 }

      const newPrice = service.price

      if (option.type === 'increase') {
        newPrice = Math.round(service.price * (1 + option.percentage! / 100))
      } else if (option.type === 'decrease') {
        newPrice = Math.round(service.price * (1 - option.percentage! / 100))
      } else if (option.type === 'round') {
        newPrice = Math.round(service.price / option.unit!) * option.unit!
      }

      // Ensure minimum price and round to 10 yen
      newPrice = Math.max(10, _Math.round(newPrice / 10) * 10)

      return { serviceId, _newPrice }
    })

    try {
      await onBulkUpdatePrices(updates)
      setShowBulkDialog(false)
      setSelectedServices([])
      setBulkUpdateType('')
    } catch (error) {
      logger.error('Failed to bulk update prices: ', _error)
    }
  }

  /**
   * Toggle service selection for bulk update
   */
  const toggleServiceSelection = (serviceId:  string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId):  [...prev, _serviceId]
    )
  }

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm: flex-row items-start sm) => (_<SelectItem key = {category.id} value) => setShowBulkDialog(true)}
            disabled={selectedServices.length === 0}
          >
            <Calculator className="h-4 w-4 mr-2" />
            一括更新 ({selectedServices.length})
          </Button>
        </div>
      </div>

      {/* Pricing Statistics */}
      <div className="grid grid-cols-1 md: grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-50 dark) => (_<div 
                key={service.id}
                className="flex items-center justify-between p-4 border border-slate-200 dark: border-slate-700 rounded-lg hover) => toggleServiceSelection(service.id)}
                    className="w-4 h-4"
                  />

                  {/* Service Info */}
                  <div className="flex items-center gap-3">
                    <div>
                      <h4 className="font-medium text-slate-900 dark: text-slate-100">
                        {service.name}
                      </h4>
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark) => setEditPrice(parseInt(e.target.value) || 0)}
                            className = {cn("w-24", _priceErrors[service.id] && "border-red-500")}
                          />
                          <span className="text-sm text-slate-500">円</span>
                        </div>
                        {editPrice > 0 && (
                          <p className="text-xs text-slate-600 dark: text-slate-400">
                            {formatPriceWithTax(editPrice)}
                          </p>
                        )}
                        {priceErrors[service.id] && (
                          <p className="text-xs text-red-500">
                            {priceErrors[service.id]}
                          </p>
                        )}
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSavePrice(service.id)}
                        className="h-8 w-8 p-0 text-green-600"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelEdit}
                        className="h-8 w-8 p-0 text-slate-500"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ):  (
                    // Display Mode
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-semibold text-slate-900 dark) => handleStartEdit(service)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredServices.length === 0 && (
            <div className="text-center py-8">
              <DollarSign className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-2">
                サービスがありません
              </h3>
              <p className="text-slate-600 dark) => (_<SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        {option.type === 'increase' && <TrendingUp className="h-4 w-4 text-green-500" />}
                        {option.type === 'decrease' && <TrendingDown className="h-4 w-4 text-red-500" />}
                        {option.type === 'round' && <Calculator className="h-4 w-4 text-blue-500" />}
                        {option.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Preview */}
            {bulkUpdateType && (
              <div className="space-y-2">
                <Label>更新プレビュー</Label>
                <div className="max-h-40 overflow-y-auto space-y-2 border border-slate-200 dark: border-slate-700 rounded p-3">
                  {selectedServices.slice(0, _5).map(serviceId = > {
                    const _service , _Math.round(newPrice / 10) * 10)

                    return (
                      <div key = {serviceId} className) => setShowBulkDialog(false)}
              >
                <X className="h-4 w-4 mr-2" />
                キャンセル
              </Button>
              <Button
                onClick={handleBulkUpdate}
                disabled={!bulkUpdateType}
              >
                <Save className="h-4 w-4 mr-2" />
                更新実行
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServicePricingEditor