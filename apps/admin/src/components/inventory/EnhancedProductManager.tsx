/**
 * Enhanced Product Manager - SalonX Admin Portal
 * 
 * Complete CRUD operations for inventory products with Japanese compliance
 * 
 * Features:
 * - Full product lifecycle management (_Create, _Read, _Update, _Delete)
 * - Advanced product search with barcode support
 * - Bulk operations for efficient management
 * - Product categorization with Japanese categories
 * - Supplier relationship management
 * - Stock level management with automated alerts
 * - Product performance analytics
 * - Professional naming conventions throughout
 * - Cultural compliance with Japanese product terminology
 */

'use client'
import React, { useState, _useCallback, _useMemo } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, _DialogContent, _DialogDescription, _DialogHeader, _DialogTitle, _DialogTrigger } from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { Package, _Plus, _Edit, _Trash2, _Search, _Filter, _Download, _Upload, _Scan, _Eye, _Copy, _Archive, _RefreshCw, _AlertTriangle, _CheckCircle, _Star, _BarChart3, _TrendingUp, _TrendingDown, _DollarSign, _Calendar, _User, _Building } from 'lucide-react'
import { useInventoryManagement } from '@/hooks/useInventoryManagement'
import { toast } from '@/lib/toast'
// Enhanced product types
export interface EnhancedProduct {
  id:  string
  salonId) => Promise<void>
  onProductUpdate?: (productId:  string, _updates:  Partial<EnhancedProduct>) => Promise<void>
  onProductDelete?: (productId:  string) => Promise<void>
  onBulkOperation?: (operation:  BulkOperation) => Promise<void>
}

export const EnhancedProductManager: React.FC<EnhancedProductManagerProps> = ({
  products =  [], _categories =  [], _suppliers =  [], _onProductCreate, _onProductUpdate, _onProductDelete, _onBulkOperation
}) => {
  const [activeView, setActiveView] = useState<'list' | 'create' | 'edit'>('list')
  const [selectedProduct, setSelectedProduct] =  useState<EnhancedProduct | null>(null)
  const [selectedProducts, setSelectedProducts] =  useState<string[]>([])
  const [filters, setFilters] = useState<ProductFilters>({
    search:  '', _category:  'all', _supplier:  'all', _stockStatus:  'all', _status:  'all', _sortBy:  'name', _sortOrder:  'asc'
  })
  const [showProductDialog, setShowProductDialog] =  useState(false)
  const [showBulkDialog, setShowBulkDialog] =  useState(false)
  const [bulkOperation, setBulkOperation] = useState<BulkOperation | null>(null)

  // Default categories for Japanese salons
  const defaultCategories = [
    { 
      value:  'shampoo', _label:  'シャンプー', _subcategories:  ['洗浄', '保湿', '修復', 'カラーケア'] 
    }, { 
      value:  'treatment', _label:  'トリートメント', _subcategories:  ['デイリー', 'プロフェッショナル', 'インテンシブ', '頭皮ケア'] 
    }, { 
      value:  'color', _label:  'カラー剤', _subcategories:  ['アルカリカラー', '酸性カラー', 'ブリーチ', 'トナー'] 
    }, { 
      value:  'styling', _label:  'スタイリング剤', _subcategories:  ['ワックス', 'ジェル', 'スプレー', 'オイル'] 
    }, { 
      value:  'tools', _label:  'ツール・器具', _subcategories:  ['ドライヤー', 'アイロン', 'ブラシ', 'はさみ'] 
    }, { 
      value:  'retail', _label:  '小売商品', _subcategories:  ['ホームケア', 'ギフトセット', 'アクセサリー'] 
    }
  ]

  // Mock data for demonstration
  const mockProducts:  EnhancedProduct[] = [
    {
      id, _salonId:  'salon-1', _name:  'プレミアム モイスチャー シャンプー', _nameKana:  'プレミアム モイスチャー シャンプー', _sku:  'SH-MOI-001', _barcode:  '4901234567890', _category:  'シャンプー', _subcategory:  '保湿', _description:  '乾燥した髪に深い潤いを与える高品質シャンプー', _costPrice:  2000, _retailPrice:  3500, _supplierPrice:  1800, _margin:  42.9, _unit:  'ml', _size:  '500ml', _brand:  'プロフェッショナルケア', _supplierId:  'sup-1', _supplierName:  'ビューティーサプライ株式会社', _currentStock:  15, _minimumStock:  10, _maximumStock:  50, _reorderPoint:  15, _averageConsumption:  5, _lastRestocked:  '2024-01-10', _lastSold:  '2024-01-14', _stockValue:  52500, _totalSold:  150, _totalRevenue:  525000, _stockStatus:  'normal', _isActive:  true, _isDiscontinued:  false, _location:  'A-1-3', _tags:  ['人気', '保湿', 'プロ仕様'], _notes:  '人気商品のため常時在庫確保', _createdAt:  '2024-01-01', _updatedAt:  '2024-01-14', _createdBy:  '管理者', _performanceRating:  4.8
    }, {
      id:  '2', _salonId:  'salon-1', _name:  'カラープロテクト シャンプー', _nameKana:  'カラープロテクト シャンプー', _sku:  'SH-COL-001', _barcode:  '4901234567891', _category:  'シャンプー', _subcategory:  'カラーケア', _description:  'カラーリングした髪の色持ちを向上させるシャンプー', _costPrice:  2200, _retailPrice:  3800, _supplierPrice:  2000, _margin:  42.1, _unit:  'ml', _size:  '500ml', _brand:  'カラーケアプロ', _supplierId:  'sup-1', _supplierName:  'ビューティーサプライ株式会社', _currentStock:  8, _minimumStock:  12, _maximumStock:  45, _reorderPoint:  15, _averageConsumption:  4, _lastRestocked:  '2024-01-05', _lastSold:  '2024-01-13', _stockValue:  30400, _totalSold:  95, _totalRevenue:  361000, _stockStatus:  'low', _isActive:  true, _isDiscontinued:  false, _location:  'A-2-1', _tags:  ['カラーケア', '色持ち'], _notes:  '発注が必要', _createdAt:  '2024-01-01', _updatedAt:  '2024-01-13', _createdBy:  '管理者', _performanceRating:  4.5
    }
  ]

  // Use mock data if no products provided
  const currentProducts = products.length > 0 ? products ) => {
    const filtered = currentProducts

    // Apply filters
    if (filters.search) {
      const searchLower =  filters.search.toLowerCase()
      filtered , b) => {
      let aValue: any, bValue: any

      switch (filters.sortBy) {
        case 'name': 
          aValue = a.name
          bValue = b.name
          break
        case 'stock', _[currentProducts, _filters])
  // Handle filter changes
  const handleFilterChange = (key:  keyof ProductFilters, _value:  string) => {
    setFilters(prev = > ({ ...prev, _[key]:  value }))
  }

  // Handle product selection
  const handleProductSelect = (productId, _selected:  boolean) => {
    if (selected) {
      setSelectedProducts(prev = > [...prev, _productId])
    } else {
      setSelectedProducts(prev => prev.filter(id => id !== productId))
    }
  }

  const handleSelectAll = (selected:  boolean) => {
    if (selected) {
      setSelectedProducts(filteredProducts.map(p => p.id))
    } else {
      setSelectedProducts([])
    }
  }

  // Handle product operations
  const handleCreateProduct = async (productData:  Partial<EnhancedProduct>) => {
    try {
      if (onProductCreate) {
        await onProductCreate(productData)
      }
      toast.success('商品を作成しました')
      setShowProductDialog(false)
      setSelectedProduct(null)
    } catch (error) {
      toast.error('商品の作成に失敗しました')
    }
  }

  const handleUpdateProduct = async (productId:  string, _updates:  Partial<EnhancedProduct>) => {
    try {
      if (onProductUpdate) {
        await onProductUpdate(productId, _updates)
      }
      toast.success('商品を更新しました')
      setShowProductDialog(false)
      setSelectedProduct(null)
    } catch (error) {
      toast.error('商品の更新に失敗しました')
    }
  }

  const handleDeleteProduct = async (productId:  string) => {
    try {
      if (onProductDelete) {
        await onProductDelete(productId)
      }
      toast.success('商品を削除しました')
    } catch (error) {
      toast.error('商品の削除に失敗しました')
    }
  }

  const handleBulkOperation =  async () => {
    if (_!bulkOperation) return

    try {
      if (onBulkOperation) {
        await onBulkOperation(bulkOperation)
      }
      toast.success(`${selectedProducts.length}件の商品を一括操作しました`)
      setSelectedProducts([])
      setShowBulkDialog(false)
      setBulkOperation(null)
    } catch (error) {
      toast.error('一括操作に失敗しました')
    }
  }

  // Get stock status badge props
  const getStockStatusBadgeProps = (status:  EnhancedProduct['stockStatus']) => {
    switch (status) {
      case 'critical': 
        return { variant, _children:  '緊急' }
      case 'low', _children:  '少' }
      case 'normal', _children:  '正常' }
      case 'overstock', _children:  '過剰' }
      default, _children:  status }
    }
  }

  const renderProductForm = (product?) => {
    const [formData, setFormData] = useState<Partial<EnhancedProduct>>(product || {
      name:  '', _sku:  '', _category:  '', _costPrice:  0, _retailPrice:  0, _unit:  'ml', _minimumStock:  0, _currentStock:  0, _isActive:  true
    })

    const handleSubmit = (e) => {
      e.preventDefault()
      if (product) {
        handleUpdateProduct(product.id, _formData)
      } else {
        handleCreateProduct(formData)
      }
    }

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md: grid-cols-2 gap-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _name:  e.target.value }))}
                placeholder="商品名を入力してください"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _sku:  e.target.value }))}
                placeholder="SKU-001"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _barcode:  e.target.value }))}
                  placeholder="4901234567890"
                />
                <Button type="button" variant="outline">
                  <Scan className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _category:  value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="カテゴリを選択" />
                </SelectTrigger>
                <SelectContent>
                  {currentCategories.map((category) => (_<SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
                商品説明
              </label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => setFormData(prev = > ({ ...prev, _description:  e.target.value }))}
                placeholder="商品の詳細説明..."
                rows={3}
              />
            </div>
          </div>

          {/* Pricing and Stock */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _costPrice:  parseInt(e.target.value) || 0 }))}
                    className="pl-8"
                    required
                  />
                  <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _retailPrice:  parseInt(e.target.value) || 0 }))}
                    className="pl-8"
                    required
                  />
                  <DollarSign className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _unit:  value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ml">ml</SelectItem>
                    <SelectItem value="g">g</SelectItem>
                    <SelectItem value="個">個</SelectItem>
                    <SelectItem value="本">本</SelectItem>
                    <SelectItem value="セット">セット</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _size:  e.target.value }))}
                  placeholder="500ml"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _currentStock:  parseInt(e.target.value) || 0 }))}
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _minimumStock:  parseInt(e.target.value) || 0 }))}
                  min="0"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _maximumStock:  parseInt(e.target.value) || 0 }))}
                  min="0"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _location:  e.target.value }))}
                placeholder="A-1-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _notes:  e.target.value }))}
                placeholder="商品に関する追加情報..."
                rows={2}
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 pt-4 border-t">
          <Button type="submit" className="flex-1">
            {product ? '商品を更新' ) => {
              setShowProductDialog(false)
              setSelectedProduct(null)
            }}
          >
            キャンセル
          </Button>
        </div>
      </form>
    )
  }

  const renderProductList =  () => (_<div className="space-y-6">
      {/* Filters and Search */}
      <div className="flex flex-col lg: flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="商品名、SKU、バーコードで検索..."
              value={filters.search}
              onChange={(e) => handleFilterChange('search', _e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 lg: grid-cols-5 gap-2">
          <Select value={filters.category} onValueChange={(value) => handleFilterChange('category', _value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value = "all">全カテゴリ</SelectItem>
              {currentCategories.map(category ) => handleFilterChange('stockStatus', _value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value = "all">全在庫状況</SelectItem>
              <SelectItem value) => handleFilterChange('status', _value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value = "all">全ステータス</SelectItem>
              <SelectItem value) => handleFilterChange('sortBy', _value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">商品名順</SelectItem>
              <SelectItem value="stock">在庫順</SelectItem>
              <SelectItem value="value">価値順</SelectItem>
              <SelectItem value="performance">評価順</SelectItem>
              <SelectItem value="created">作成日順</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant={filters.sortOrder === 'asc' ? 'outline':  'default'}
            onClick={() => handleFilterChange('sortOrder', _filters.sortOrder === 'asc' ? 'desc':  'asc')}
          >
            {filters.sortOrder === 'asc' ? <TrendingUp className="h-4 w-4" /> ) => setShowBulkDialog(true)}>
                  一括操作
                </Button>
                <Button size = "sm" variant) => setSelectedProducts(_[])}>
                  選択解除
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 md: grid-cols-2 lg) => (_<Card key={product.id} className={`transition-shadow hover: shadow-lg ${
            selectedProducts.includes(product.id) ? 'ring-2 ring-blue-500' ) => handleProductSelect(product.id, _checked as boolean)}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-900 dark: text-slate-100 mb-1">
                      {product.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark) => {
                      setSelectedProduct(product)
                      setShowProductDialog(true)
                    }}
                  >
                    <Edit className = "h-4 w-4" />
                  </Button>
                  <Button
                    size) => handleDeleteProduct(product.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark: text-slate-400">在庫状況</span>
                  <Badge {...getStockStatusBadgeProps(product.stockStatus)} />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600 dark, _3).map((tag, _index) => (_<Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                    {product.tags.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{product.tags.length - 3}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <Package className="h-16 w-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-2">
              商品が見つかりません
            </h3>
            <p className="text-slate-600 dark) => {
              // Bulk select all visible products
              if (selectedProducts.length === filteredProducts.length) {
                setSelectedProducts([])
              } else {
                setSelectedProducts(filteredProducts.map(p => p.id))
              }
            }}
          >
            {selectedProducts.length === filteredProducts.length ? (
              <EyeOff className="h-4 w-4 mr-2" />
            ):  (
              <Eye className="h-4 w-4 mr-2" />
            )}
            {selectedProducts.length === filteredProducts.length ? '選択解除' ) => setShowProductDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            新商品追加
          </Button>
        </div>
      </div>

      {/* Product List */}
      {renderProductList()}

      {/* Product Form Dialog */}
      <Dialog open={showProductDialog} onOpenChange={setShowProductDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {selectedProduct ? '商品編集':  '新商品追加'}
            </DialogTitle>
            <DialogDescription>
              商品情報を入力してください。必須項目にはアスタリスク（*）が付いています。
            </DialogDescription>
          </DialogHeader>
          {renderProductForm(selectedProduct || undefined)}
        </DialogContent>
      </Dialog>

      {/* Bulk Operations Dialog */}
      <Dialog open={showBulkDialog} onOpenChange={setShowBulkDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>一括操作</DialogTitle>
            <DialogDescription>
              選択した{selectedProducts.length}件の商品に対して一括操作を実行します。
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                onClick={() => setBulkOperation({ type:  'update_stock', _productIds:  selectedProducts })}
                className="flex items-center gap-2"
              >
                <Package className="h-4 w-4" />
                在庫一括更新
              </Button>
              <Button
                variant="outline"
                onClick={() => setBulkOperation({ type:  'update_prices', _productIds:  selectedProducts })}
                className="flex items-center gap-2"
              >
                <DollarSign className="h-4 w-4" />
                価格一括更新
              </Button>
              <Button
                variant="outline"
                onClick={() => setBulkOperation({ type:  'change_category', _productIds:  selectedProducts })}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                カテゴリ変更
              </Button>
              <Button
                variant="outline"
                onClick={() => setBulkOperation({ type:  'archive', _productIds:  selectedProducts })}
                className="flex items-center gap-2"
              >
                <Archive className="h-4 w-4" />
                アーカイブ
              </Button>
            </div>

            {bulkOperation && (
              <div className="p-4 bg-yellow-50 dark) => setBulkOperation(null)} variant="outline" size="sm">
                    キャンセル
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default EnhancedProductManager