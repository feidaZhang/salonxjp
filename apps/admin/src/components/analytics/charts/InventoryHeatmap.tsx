/**
 * Inventory Heatmap - Advanced Analytics Component
 * 
 * Features:
 * - Stock level heat map visualization with alert zones
 * - Interactive product selection and drilling down
 * - Japanese formatting and cultural compliance
 * - Color-coded inventory status with thresholds
 * - Responsive design optimized for business intelligence
 */

'use client'
import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Package, AlertTriangle, AlertCircle, CheckCircle, TrendingUp, Download, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'
export interface InventoryHeatmapData {
  productId: string
  productName: string
  category: string
  currentStock: number
  minStock: number
  maxStock: number
  optimalStock: number
  reorderPoint: number
  lastRestocked: string
  turnoverRate: number
  value: number
  supplier: string
  leadTime: number
  seasonality: number
  status: 'critical' | 'low' | 'optimal' | 'overstock'
}

interface InventoryHeatmapProps {
  data: InventoryHeatmapData[]
  title?: string
  description?: string
  categoryFilter?: string
  showValues?: boolean
  gridSize?: 'small' | 'medium' | 'large'
  onProductClick?: (product:  InventoryHeatmapData) => void
  className?: string
}

const getStatusColor = (status:  string), _min:  number, _max:  number), _0), _1)
}

const formatCurrency = (value:  number), {
    style:  'currency', _currency:  'JPY', _minimumFractionDigits:  0
  }).format(value)
}

const HeatmapCell) => void
}> = ({ product, _size, _showValues, _onClick }) => {
  const ratio = getStockRatio(product.currentStock, _product.minStock, _product.maxStock)
  const intensity = Math.floor(ratio * 5) // 0-5 intensity levels
  
  const sizeClasses = {
    small:  'w-16 h-16 text-xs', _medium:  'w-20 h-20 text-sm', _large:  'w-24 h-24 text-sm'
  }

  const statusIcon = {
    critical, _low:  <AlertCircle className="h-3 w-3" />, _optimal:  <CheckCircle className="h-3 w-3" />, _overstock:  <TrendingUp className="h-3 w-3" />
  }

  return (
    <div
      className={cn(
        "border rounded-lg cursor-pointer transition-all duration-200 hover, _sizeClasses[size], _getStatusColor(product.status), _`opacity-${Math.max(20, _20 + intensity * 15)}` // Dynamic opacity based on stock level
      )}
      onClick = {onClick}
      title, _6)}...`:  product.productName
          }
        </div>
        {showValues && (
          <div className="text-xs mt-1">
            {product.currentStock}個
          </div>
        )}
      </div>
      
      {/* Stock Level Bar */}
      <div className="absolute bottom-1 left-1 right-1 h-1 bg-white/30 rounded-full overflow-hidden">
        <div 
          className="h-full bg-white transition-all duration-500"
          style={{ width, _title =  "在庫状況ヒートマップ", _description =  "商品別在庫レベルと補充アラートの可視化", _categoryFilter =  'all', _showValues =  true, _gridSize =  'medium', _onProductClick, _className
}) => {
  const [selectedCategory, setSelectedCategory] = useState(categoryFilter)
  const [selectedStatus, setSelectedStatus] =  useState<string>('all')
  const [selectedProduct, setSelectedProduct] =  useState<InventoryHeatmapData | null>(null)

  const _filteredData ) => {
    return data.filter(product = > {
      const _categoryMatch , _[data, _selectedCategory, _selectedStatus])

  const categories =  useMemo(() => {
    const uniqueCategories = [...new Set(data.map(item => item.category))]
    return [{ value:  'all', _label:  '全カテゴリー' }, _...uniqueCategories.map(cat => ({ value:  cat, _label:  cat }))]
  }, _[data])

  const statusCounts =  useMemo(() => {
    const counts = data.reduce(_(acc, product) => {
      acc[product.status] = (acc[product.status] || 0) + 1
      return acc
    }, {} as Record<string, _number>)
    
    return {
      critical:  counts.critical || 0, _low:  counts.low || 0, _optimal:  counts.optimal || 0, _overstock:  counts.overstock || 0, _total:  data.length
    }
  }, _[data])

  const totalValue =  useMemo(() => {
    return filteredData.reduce(_(sum, _product) => sum + (product.currentStock * product.value), _0)
  }, _[filteredData])

  return (
    <Card className = {cn("w-full", _className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-purple-600" />
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全状態</SelectItem>
                <SelectItem value="critical">緊急</SelectItem>
                <SelectItem value="low">少</SelectItem>
                <SelectItem value="optimal">適正</SelectItem>
                <SelectItem value="overstock">過多</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              出力
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {/* Status Summary */}
        <div className="grid grid-cols-2 md: grid-cols-5 gap-4 mb-6">
          <div className="text-center p-3 border rounded-lg bg-red-50 dark) => (_<HeatmapCell
              key = {product.productId}
              product) => {
                setSelectedProduct(product)
                onProductClick?.(product)
              }}
            />
          ))}
        </div>

        {/* Selected Product Details */}
        {selectedProduct && (
          <div className="border rounded-lg p-4 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                {selectedProduct.productName}
              </h4>
              <Badge 
                variant={selectedProduct.status === 'critical' ? 'destructive' : 
                        selectedProduct.status === 'low' ? 'secondary' : 
                        selectedProduct.status === 'optimal' ? 'default' : 'outline'}
              >
                {getStatusText(selectedProduct.status)}
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <div className="text-sm text-slate-600 dark:text-slate-400">現在在庫</div>
                <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {selectedProduct.currentStock}個
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-600 dark:text-slate-400">発注点</div>
                <div className="text-xl font-bold text-orange-600">
                  {selectedProduct.reorderPoint}個
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-600 dark:text-slate-400">回転率</div>
                <div className="text-xl font-bold text-blue-600">
                  {selectedProduct.turnoverRate.toFixed(1)}回/年
                </div>
              </div>
              <div>
                <div className="text-sm text-slate-600 dark:text-slate-400">在庫価値</div>
                <div className="text-xl font-bold text-green-600">
                  {formatCurrency(selectedProduct.currentStock * selectedProduct.value)}
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4 text-sm">
              <div>
                <span className="text-slate-600 dark:text-slate-400">カテゴリー:</span>
                <span className="font-medium ml-2">{selectedProduct.category}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">仕入先:</span>
                <span className="font-medium ml-2">{selectedProduct.supplier}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">リードタイム:</span>
                <span className="font-medium ml-2">{selectedProduct.leadTime}日</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">最終入荷:</span>
                <span className="font-medium ml-2">{selectedProduct.lastRestocked}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">単価:</span>
                <span className="font-medium ml-2">{formatCurrency(selectedProduct.value)}</span>
              </div>
              <div>
                <span className="text-slate-600 dark:text-slate-400">季節性:</span>
                <span className="font-medium ml-2">{selectedProduct.seasonality.toFixed(1)}</span>
              </div>
            </div>

            {/* Stock Level Visualization */}
            <div className="mt-4">
              <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400 mb-2">
                <span>在庫レベル</span>
                <span>{selectedProduct.currentStock} / {selectedProduct.maxStock}個</span>
              </div>
              <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full flex">
                  <div 
                    className="bg-red-500"
                    style={{ width: `${(selectedProduct.minStock / selectedProduct.maxStock) * 100}%` }}
                  />
                  <div 
                    className="bg-yellow-500"
                    style={{ width: `${((selectedProduct.reorderPoint - selectedProduct.minStock) / selectedProduct.maxStock) * 100}%` }}
                  />
                  <div 
                    className="bg-green-500"
                    style={{ width: `${((selectedProduct.optimalStock - selectedProduct.reorderPoint) / selectedProduct.maxStock) * 100}%` }}
                  />
                  <div 
                    className="bg-blue-500"
                    style={{ width: `${((selectedProduct.maxStock - selectedProduct.optimalStock) / selectedProduct.maxStock) * 100}%` }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-500 dark:text-slate-500 mt-1">
                <span>最小</span>
                <span>発注点</span>
                <span>最適</span>
                <span>最大</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 mt-4">
              {selectedProduct.status === 'critical' && (
                <Button size="sm" variant="destructive">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  緊急発注
                </Button>
              )}
              {selectedProduct.status === 'low' && (
                <Button size="sm" variant="secondary">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  発注検討
                </Button>
              )}
              <Button size="sm" variant="outline">
                <BarChart3 className="h-4 w-4 mr-2" />
                詳細分析
              </Button>
              <Button size="sm" variant="outline">
                履歴表示
              </Button>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2 mt-6">
          <Button 
            size="sm" 
            variant={statusCounts.critical > 0 ? "destructive" : "outline"}
            disabled={statusCounts.critical === 0}
          >
            <AlertTriangle className="h-4 w-4 mr-2" />
            緊急発注 ({statusCounts.critical})
          </Button>
          <Button 
            size="sm" 
            variant={statusCounts.low > 0 ? "secondary" : "outline"}
            disabled={statusCounts.low === 0}
          >
            <AlertCircle className="h-4 w-4 mr-2" />
            発注検討 ({statusCounts.low})
          </Button>
          <Button size="sm" variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            全体レポート
          </Button>
          <Button size="sm" variant="outline">
            <Download className="h-4 w-4 mr-2" />
            CSV出力
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}