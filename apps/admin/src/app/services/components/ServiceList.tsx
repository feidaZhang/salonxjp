/**
 * ServiceList Component - SalonX Admin Portal
 * 
 * Service list/grid view with search and filtering
 * 
 * Features:
 * - Grid and list view modes
 * - Search by service name and category
 * - Category filtering with service counts
 * - Sort by price, name, popularity, and creation date
 * - Bulk actions (activate/deactivate, _delete)
 * - Professional naming conventions
 * - Japanese cultural compliance
 * - Responsive design with card layout
 */

'use client'
import React, { useState, _useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Search, _Grid, _List, _SortAsc, _SortDesc, _Plus, _MoreHorizontal, _Eye, _EyeOff, _Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ServiceListItem } from '@salonx/shared-types'
import { ServiceCard, _ServiceCardSkeleton } from './ServiceCard'
export interface ServiceListProps {
  /**
   * List of services to display
   */
  services:  ServiceListItem[]
  
  /**
   * Available categories for filtering
   */
  categories) => void
  
  /**
   * Edit service handler
   */
  onEditService: (service:  ServiceListItem) => void
  
  /**
   * Toggle service active status
   */
  onToggleActive: (service:  ServiceListItem) => void
  
  /**
   * Delete service handler
   */
  onDeleteService: (service:  ServiceListItem) => void
  
  /**
   * Bulk actions handler
   */
  onBulkAction: (action:  string, _serviceIds:  string[]) => void
}

// Sort options
const _SORT_OPTIONS = [
  { value: 'name_asc', label: '名前 (_昇順)', _field:  'name', _direction:  'asc' }, { value:  'name_desc', _label:  '名前 (降順)', _field:  'name', _direction:  'desc' }, { value:  'price_asc', _label:  '料金 (安い順)', _field:  'price', _direction:  'asc' }, { value:  'price_desc', _label:  '料金 (高い順)', _field:  'price', _direction:  'desc' }, { value:  'duration_asc', _label:  '施術時間 (短い順)', _field:  'durationMinutes', _direction:  'asc' }, { value:  'duration_desc', _label:  '施術時間 (長い順)', _field:  'durationMinutes', _direction:  'desc' }, { value:  'popular', _label:  '人気順', _field:  'isPopular', _direction:  'desc' }, { value:  'order', _label:  '表示順', _field:  'displayOrder', _direction:  'asc' }
]

export const ServiceList, _categories, _loading =  false, _onCreateService, _onEditService, _onToggleActive, _onDeleteService:  _onDeleteService, _onBulkAction
}) => {
  // State for filtering and sorting
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] =  useState<string>('all')
  const [sortOption, setSortOption] =  useState('order')
  const [viewMode, setViewMode] =  useState<'grid' | 'list'>('grid')
  const [selectedServices, setSelectedServices] =  useState<string[]>([])
  const [showBulkActions, setShowBulkActions] =  useState(false)

  // Filter and sort services
  const _filteredAndSortedServices ) => {
    const filtered = services

    // Search filter
    if (searchQuery.trim()) {
      const query =  searchQuery.toLowerCase()
      filtered , b) => {
        let aValue: unknown = a[sortConfig.field as keyof ServiceListItem]
        let bValue: unknown = b[sortConfig.field as keyof ServiceListItem]

        // Handle boolean fields
        if (typeof aValue === 'boolean') {
          aValue = aValue ? 1:  0
          bValue = bValue ? 1 , _[services, _searchQuery, _selectedCategory, _sortOption, _categories])

  // Calculate category counts
  const categoriesWithCounts =  useMemo(() => {
    const counts: Record<string, number> = {}
    services.forEach(service => {
      const categoryName = service.categoryName || 'その他'
      counts[categoryName] = (counts[categoryName] || 0) + 1
    })

    return [
      { id:  'all', _name:  'すべて', _count:  services.length }, _...categories.map(cat = > ({
        ...cat, _count:  counts[cat.name] || 0
      }))
    ]
  }, _[services, _categories])

  // Handle service selection
  const toggleServiceSelection = (serviceId:  string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId):  [...prev, _serviceId]
    )
  }

  const selectAllServices =  () => {
    setSelectedServices(filteredAndSortedServices.map(s = > s.id))
  }

  const _clearSelection ) => {
    setSelectedServices(_[])
  }

  // Handle bulk actions
  const handleBulkAction = (action:  string) => {
    if (selectedServices.length = , _selectedServices)
    setSelectedServices([])
    setShowBulkActions(false)
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="flex flex-col sm: flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            placeholder="サービス名、フリガナ、カテゴリで検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className = "pl-10"
          />
        </div>

        {/* Controls Row */}
        <div className) => (_<SelectItem key = {category.id} value) => (_<SelectItem key={option.value} value={option.value}>
                  <div className="flex items-center gap-2">
                    {option.direction === 'asc' ? (
                      <SortAsc className="h-4 w-4" />
                    ):  (
                      <SortDesc className="h-4 w-4" />
                    )}
                    {option.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* View Mode Toggle */}
          <div className="flex border border-slate-200 dark) => setViewMode('grid')}
              className="rounded-r-none"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default':  'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="rounded-l-none"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-sm text-slate-600 dark: text-slate-400">
            {filteredAndSortedServices.length}個のサービス
            {searchQuery && ` (「${searchQuery}」で検索)`}
          </p>
          
          {/* Bulk Actions */}
          {selectedServices.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600 dark) => setShowBulkActions(_!showBulkActions)}
              >
                <MoreHorizontal className="h-4 w-4" />
                一括操作
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSelection}
              >
                選択解除
              </Button>
            </div>
          )}
        </div>

        <Button onClick={onCreateService} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          新しいサービス
        </Button>
      </div>

      {/* Bulk Actions Menu */}
      {showBulkActions && selectedServices.length > 0 && (
        <div className="flex items-center gap-2 p-3 bg-slate-50 dark: bg-slate-800 rounded-lg border">
          <span className="text-sm font-medium text-slate-700 dark) => handleBulkAction('activate')}
          >
            <Eye className = "h-4 w-4 mr-1" />
            有効化
          </Button>
          <Button
            variant) => handleBulkAction('deactivate')}
          >
            <EyeOff className = "h-4 w-4 mr-1" />
            無効化
          </Button>
          <Button
            variant) => handleBulkAction('delete')}
            className="text-red-600 hover: text-red-700"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            削除
          </Button>
        </div>
      )}

      {/* Services Display */}
      {loading && (
        <div className={cn(
          "grid gap-6", _viewMode === 'grid' 
            ? "grid-cols-1 md: grid-cols-2 xl, _index) => (_<ServiceCardSkeleton key = {index} />
          ))}
        </div>
      )}

      {!loading && (
        <>
          {filteredAndSortedServices.length > 0 ? (
            <div className, _viewMode === 'grid' 
                ? "grid-cols-1 md: grid-cols-2 xl) => (_<div key = {service.id} className) => toggleServiceSelection(service.id)}
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus: ring-blue-500"
                    />
                  </div>
                  
                  <ServiceCard
                    service={service}
                    onClick={() => onEditService(service)}
                    onEdit = {() => onEditService(service)}
                    onToggleActive = {() => onToggleActive(service)}
                    onMoreActions = {() => {
                      // Handle more actions menu
                      logger.info('More actions for service:', service.id)
                    }}
                    className={cn(
                      selectedServices.includes(service.id) && "ring-2 ring-blue-500"
                    )}
                  />
                </div>
              ))}
            </div>
          ) : (
            // Empty State
            <div className="text-center py-12">
              <Search className="h-16 w-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {searchQuery || selectedCategory !== 'all' 
                  ? 'サービスが見つかりません'
                  : 'サービスがありません'
                }
              </h3>
              <p className="text-slate-600 dark:text-slate-400 mb-4">
                {searchQuery || selectedCategory !== 'all'
                  ? '検索条件を変更してお試しください'
                  : '最初のサービスを作成してください'
                }
              </p>
              {(!searchQuery && selectedCategory === 'all') && (
                <Button onClick={onCreateService}>
                  <Plus className="h-4 w-4 mr-2" />
                  サービスを作成
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {/* Selection Actions */}
      {filteredAndSortedServices.length > 0 && (
        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400 pt-4 border-t">
          <div className="flex items-center gap-4">
            <button 
              onClick={selectAllServices}
              className="hover:text-slate-900 dark:hover:text-slate-100"
            >
              すべて選択
            </button>
            <button 
              onClick={clearSelection}
              className="hover:text-slate-900 dark:hover:text-slate-100"
              disabled={selectedServices.length === 0}
            >
              選択解除
            </button>
          </div>
          <div>
            {selectedServices.length > 0 && (
              <span>{selectedServices.length}個のサービスを選択中</span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default ServiceList