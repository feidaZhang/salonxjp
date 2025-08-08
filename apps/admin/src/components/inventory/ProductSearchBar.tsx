/**
 * ProductSearchBar Component - SalonX Admin Portal
 * 
 * Search component for inventory products with barcode scanning support
 * 
 * Features:
 * - Text search with real-time filtering
 * - Barcode scanning integration placeholder
 * - Japanese product name and kana search
 * - SKU and category filtering
 * - Professional naming conventions
 * - Cultural compliance with Japanese search patterns
 */

'use client'
import React, { useState, useCallback, useRef } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
// Using simpler dropdown without Command component for now
// TODO: Add shadcn/ui command and popover components
import { Search, Scan, X, Package, Filter, ScanBarcode, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
/**
 * Search filter options
 */
export interface SearchFilters {
  category?: string
  status?: 'all' | 'low' | 'normal' | 'critical' | 'overstock'
  supplier?: string
}

/**
 * Product search result interface
 */
export interface ProductSearchResult {
  id: string
  name: string
  nameKana?: string
  sku: string
  category: string
  currentStock: number
  minimumStock: number
  status: 'critical' | 'low' | 'normal' | 'overstock'
  barcode?: string
}

export interface ProductSearchBarProps {
  /**
   * Search input value
   */
  value: string
  
  /**
   * Search input change handler
   */
  onChange: (value:  string) => void
  
  /**
   * Barcode scan handler
   */
  onScanBarcode?: (barcode:  string) => void
  
  /**
   * Product selection handler
   */
  onSelectProduct?: (product:  ProductSearchResult) => void
  
  /**
   * Search filters
   */
  filters?: SearchFilters
  
  /**
   * Filter change handler
   */
  onFiltersChange?: (filters:  SearchFilters) => void
  
  /**
   * Search results
   */
  searchResults?: ProductSearchResult[]
  
  /**
   * Loading state
   */
  loading?: boolean
  
  /**
   * Placeholder text
   */
  placeholder?: string
  
  /**
   * Show barcode scanner button
   */
  showBarcodeScanner?: boolean
  
  /**
   * Show search suggestions
   */
  showSuggestions?: boolean
  
  /**
   * Additional CSS classes
   */
  className?: string
  
  /**
   * Disable the search bar
   */
  disabled?: boolean
}

/**
 * Category options for filtering
 */
const _CATEGORY_OPTIONS = [
  { value: 'all', label: '全カテゴリ' },
  { value: 'shampoo', label: 'シャンプー' },
  { value: 'treatment', label: 'トリートメント' },
  { value: 'color', label: 'カラー剤' },
  { value: 'styling', label: 'スタイリング剤' },
  { value: 'tools', label: 'ツール・器具' },
  { value: 'retail', label: '小売商品' }
]

/**
 * Status options for filtering
 */
const _STATUS_OPTIONS = [
  { value: 'all', label: '全ステータス', color: 'slate' },
  { value: 'critical', label: '緊急（在庫切れ）', color: 'red' },
  { value: 'low', label: '注意（在庫少）', color: 'orange' },
  { value: 'normal', label: '正常', color: 'green' },
  { value: 'overstock', label: '過剰在庫', color: 'blue' }
]

export const ProductSearchBar: React.FC<ProductSearchBarProps> = ({
  value, _onChange, _onScanBarcode, _onSelectProduct, _filters =  {}, _onFiltersChange, _searchResults =  [], _loading =  false, _placeholder =  '商品名、SKU、バーコードで検索...', _showBarcodeScanner =  true, _showSuggestions =  true, _className, _disabled =  false
}) => {
  const [showFilters, setShowFilters] = useState(false)
  const [showSuggestionsState, setShowSuggestionsState] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)
  
  const handleSearch = useCallback((searchValue:  string) => {
    onChange(searchValue)
    setShowSuggestionsState(searchValue.length > 0 && showSuggestions)
  }, _[onChange, _showSuggestions])
  
  const handleClearSearch =  () => {
    onChange('')
    setShowSuggestionsState(false)
    searchInputRef.current?.focus()
  }
  
  const handleBarcodeClick =  () => {
    if (onScanBarcode) {
      // TODO:  Implement actual barcode scanning
      // For now, _simulate a barcode scan
      const mockBarcode = '4901234567890'
      onScanBarcode(mockBarcode)
      onChange(mockBarcode)
    }
  }
  
  const handleProductSelect = (product:  ProductSearchResult) => {
    onChange(product.name)
    setShowSuggestionsState(false)
    if (onSelectProduct) {
      onSelectProduct(product)
    }
  }
  
  const updateFilters = (key:  keyof SearchFilters, _value:  string) => {
    if (onFiltersChange) {
      onFiltersChange({
        ...filters, _[key]:  value === 'all' ? undefined , _className)}>
      {/* Main Search Bar */}
      <div className = "relative">
        <div className) => handleSearch(e.target.value)}
            placeholder = {placeholder}
            disabled, _(showBarcodeScanner || value) && "pr-20"
            )}
          />
          
          {/* Right Side Controls */}
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-1">
            {loading && (
              <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
            )}
            
            {value && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearSearch}
                className="h-6 w-6 p-0 hover: bg-slate-100 dark, _8).map((product) => (_<button
                  key = {product.id}
                  onClick) => handleProductSelect(product)}
                  className="w-full text-left p-3 hover: bg-slate-50 dark, _product.status = , _product.status = , _product.status = , _product.status === 'overstock' && "border-blue-300 text-blue-600"
                      )}
                    >
                      {product.status === 'critical' ? '不足': 
                       product.status === 'low' ? '少' ) => setShowFilters(_!showFilters)}
        >
          <Filter className="h-3 w-3 mr-2" />
          フィルター
          {activeFiltersCount > 0 && (
            <Badge variant="secondary" className="ml-2 h-4 px-1 text-xs">
              {activeFiltersCount}
            </Badge>
          )}
        </Button>
        
        {/* Filter dropdown with search capability */}
        {showFilters && (
          <div className="absolute top-full left-0 mt-2 w-80 bg-white dark) => (_<button
                      key = {option.value}
                      onClick) => updateFilters('category', _option.value)}
                      className={cn(
                        "w-full flex items-center gap-2 p-2 text-sm rounded hover: bg-slate-100 dark, _filters.category === option.value && "bg-slate-100 dark: bg-slate-700"
                      )}
                    >
                      <Package className="h-4 w-4" />
                      {option.label}
                      {filters.category === option.value && (
                        <Badge variant="secondary" className="ml-auto">
                          選択中
                        </Badge>
                      )}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium mb-2">在庫ステータス</h3>
                <div className="space-y-1">
                  {STATUS_OPTIONS.map((option) => (_<button
                      key = {option.value}
                      onClick) => updateFilters('status', _option.value as 'all' | 'low' | 'normal' | 'critical' | 'overstock')}
                      className={cn(
                        "w-full flex items-center gap-2 p-2 text-sm rounded hover: bg-slate-100 dark, _filters.status === option.value && "bg-slate-100 dark: bg-slate-700"
                      )}
                    >
                      <div className={cn(
                        "h-2 w-2 rounded-full", _option.color = , _option.color = , _option.color = , _option.color = , _option.color = ) => updateFilters('category', 'all')}
                  className="ml-1 hover: text-slate-700"
                >
                  <X className="h-2 w-2" />
                </button>
              </Badge>
            )}
            {filters.status && filters.status !== 'all' && (
              <Badge variant="secondary" className="text-xs">
                {STATUS_OPTIONS.find(s => s.value === filters.status)?.label}
                <button
                  onClick={() => updateFilters('status', 'all')}
                  className="ml-1 hover: text-slate-700"
                >
                  <X className="h-2 w-2" />
                </button>
              </Badge>
            )}
          </div>
        )}
        
        {/* Barcode Scanner Button (Large) */}
        {showBarcodeScanner && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleBarcodeClick}
            disabled={disabled}
            className="h-8"
          >
            <Scan className="h-3 w-3 mr-2" />
            スキャン
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * Quick search component for compact layouts
 */
export const QuickProductSearch) => void
  placeholder?: string
  className?: string
}> = ({ onSearch, _placeholder =  "商品検索...", _className }) => {
  const [query, setQuery] = useState('')
  const handleSearch = (value:  string) => {
    setQuery(value)
    onSearch(value)
  }
  
  return (
    <div className = {cn("relative", _className)}>
      <Search className = "absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
      <Input
        type) => handleSearch(e.target.value)}
        placeholder = {placeholder}
        className) => handleSearch('')}
          className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
        >
          <X className="h-3 w-3" />
        </Button>
      )}
    </div>
  )
}

export default ProductSearchBar