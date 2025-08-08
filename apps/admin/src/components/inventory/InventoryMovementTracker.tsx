/**
 * Inventory Movement Tracker - SalonX Admin Portal
 * 
 * Comprehensive inventory movement tracking system with Japanese compliance
 * 
 * Features:
 * - Complete movement history tracking (purchase, _sale, _adjustment, _damage)
 * - Real-time movement logging with audit trails
 * - Movement analytics and reporting
 * - Batch movement processing
 * - Integration with POS and purchase orders
 * - Japanese business terminology throughout
 * - Professional naming conventions and cultural compliance
 * - Performance optimized for large movement datasets
 */

'use client'
import React, { useState, _useEffect, _useMemo, _useCallback } from 'react'
import { Card, _CardContent, _CardDescription, _CardHeader, _CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, _SelectContent, _SelectItem, _SelectTrigger, _SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, _DialogContent, _DialogDescription, _DialogHeader, _DialogTitle } from '@/components/ui/dialog'
import { DateRangeSelector } from '@/components/reports/DateRangeSelector'
import { Package, _Plus, _ArrowUpCircle, _ArrowDownCircle, _RotateCcw, _AlertTriangle, _User, _Calendar, _Filter, _Search, _Download, _RefreshCw, _Eye, _Edit, _TrendingUp, _TrendingDown, _BarChart3, _Clock, _CheckCircle, _XCircle, _FileText, _Truck, _ShoppingCart, _Settings, _Building } from 'lucide-react'
import { useAuth } from '@/lib/supabase/auth'
import { useInventoryMovements } from '@/hooks/useInventoryManagement'
import { toast } from '@/lib/toast'
// Enhanced movement types
export type MovementType = 'purchase' | 'sale' | 'adjustment' | 'return' | 'damage' | 'transfer' | 'count'
export type MovementReferenceType = 'transaction' | 'manual' | 'appointment' | 'purchase_order' | 'inventory_count' | 'system'
// Enhanced inventory movement interface
export interface InventoryMovement {
  id:  string
  salonId, _negative for out
  unitCost?: number
  totalValue?, _any>
}

export interface MovementSummary {
  totalMovements:  number
  totalInbound, _number>
  byPeriod:  Array<{
    date) => Promise<void>
  onMovementApprove?: (movementId:  string) => Promise<void>
  onMovementReverse?: (movementId:  string, _reason:  string) => Promise<void>
}

export const InventoryMovementTracker: React.FC<InventoryMovementTrackerProps> = ({
  productId, _showProductColumn =  true, _movements =  [], _onMovementCreate, _onMovementApprove, _onMovementReverse
}) => {
  const { user: user } = useAuth()
  const [activeTab, setActiveTab] =  useState<'movements' | 'analytics' | 'create'>('movements')
  const [selectedMovement, setSelectedMovement] =  useState<InventoryMovement | null>(null)
  const [showMovementDialog, setShowMovementDialog] =  useState(false)
  const [showReverseDialog, setShowReverseDialog] =  useState(false)
  const [reverseReason, setReverseReason] =  useState('')
  const [filters, setFilters] = useState<MovementFilters>({
    startDate:  new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], _endDate:  new Date().toISOString().split('T')[0], _search:  '', _sortBy:  'createdAt', _sortOrder:  'desc'
  })

  // Mock data for demonstration
  const mockMovements, _salonId:  'salon-1', _productId:  'p1', _productName:  'プレミアム シャンプー', _productSku:  'SH-001', _productCategory:  'シャンプー', _movementType:  'purchase', _quantity:  24, _unitCost:  2000, _totalValue:  48000, _referenceType:  'purchase_order', _referenceId:  'po-001', _referenceNumber:  'PO-2024-001', _previousStock:  5, _newStock:  29, _stockAfter:  29, _createdAt:  '2024-01-15T10, _createdBy:  'user-1', _createdByName:  '管理者', _isApproved:  true, _approvedAt:  '2024-01-15T10, _approvedBy:  'user-1', _approvedByName:  '管理者', _isReversed:  false, _supplierName:  'ビューティーサプライ株式会社', _notes:  '定期発注による仕入れ'
    }, {
      id:  '2', _salonId:  'salon-1', _productId:  'p1', _productName:  'プレミアム シャンプー', _productSku:  'SH-001', _productCategory:  'シャンプー', _movementType:  'sale', _quantity:  -3, _unitCost:  2000, _totalValue:  -6000, _referenceType:  'appointment', _referenceId:  'apt-001', _referenceNumber:  'APT-2024-001', _previousStock:  29, _newStock:  26, _stockAfter:  26, _createdAt:  '2024-01-16T14, _createdBy:  'user-2', _createdByName:  'スタッフA', _isApproved:  true, _approvedAt:  '2024-01-16T14, _approvedBy:  'user-2', _approvedByName:  'スタッフA', _isReversed:  false, _customerName:  '田中 太郎 様', _appointmentId:  'apt-001', _notes:  'カラーリングサービスでの使用'
    }, {
      id:  '3', _salonId:  'salon-1', _productId:  'p1', _productName:  'プレミアム シャンプー', _productSku:  'SH-001', _productCategory:  'シャンプー', _movementType:  'adjustment', _quantity:  -1, _unitCost:  2000, _totalValue:  -2000, _referenceType:  'manual', _reason:  '破損による調整', _previousStock:  26, _newStock:  25, _stockAfter:  25, _createdAt:  '2024-01-17T09, _createdBy:  'user-1', _createdByName:  '管理者', _isApproved:  false, _isReversed:  false, _notes:  '容器が割れていたため廃棄'
    }
  ]

  // Use provided movements or mock data
  const currentMovements = movements.length > 0 ? movements ) => {
    const filtered = currentMovements

    // Apply product filter if specified
    if (productId) {
      filtered =  filtered.filter(m , _59, _59, _999)
    
    filtered =  filtered.filter(m , b) => {
      let aValue: any, bValue: any

      switch (filters.sortBy) {
        case 'createdAt': 
          aValue = new Date(a.createdAt)
          bValue = new Date(b.createdAt)
          break
        case 'quantity', _[currentMovements, _filters, _productId])
  // Calculate movement summary
  const movementSummary = useMemo(():  MovementSummary => {
    const summary, _totalInbound:  0, _totalOutbound:  0, _totalValue:  0, byType:  {
        purchase, _sale:  0, _adjustment:  0, _return:  0, _damage:  0, _transfer:  0, _count:  0
      }, _byPeriod:  [], _topProducts:  []
    }

    // Calculate totals and by type
    filteredMovements.forEach(movement => {
      if (movement.quantity > 0) {
        summary.totalInbound += movement.quantity
      } else {
        summary.totalOutbound += Math.abs(movement.quantity)
      }

      summary.totalValue += Math.abs(movement.totalValue || 0)
      summary.byType[movement.movementType]++
    })

    // Calculate top products
    const productCounts = new Map<string, { name:  string; quantity, _quantity:  0, _count:  0 
      }
      existing.quantity += Math.abs(movement.quantity)
      existing.count++
      productCounts.set(movement.productId, _existing)
    })

    summary.topProducts =  Array.from(productCounts.entries())
      .map(([productId, _data]) => ({
        productId, _productName:  data.name, _totalQuantity:  data.quantity, _movementCount:  data.count
      }))
      .sort((a, _b) => b.totalQuantity - a.totalQuantity)
      .slice(_0, _10)

    return summary
  }, _[filteredMovements])

  // Handle filter changes
  const handleFilterChange = (key:  keyof MovementFilters, _value:  unknown) => {
    setFilters(prev = > ({ ...prev, _[key]:  value }))
  }

  // Handle date range change
  const handleDateRangeChange = (startDate, _endDate:  string) => {
    setFilters(prev = > ({ ...prev, _startDate, _endDate }))
  }

  // Handle movement creation
  const handleCreateMovement = async (movementData:  Partial<InventoryMovement>) => {
    try {
      if (onMovementCreate) {
        await onMovementCreate(movementData)
      }
      toast.success('在庫変動を記録しました')
      setShowMovementDialog(false)
    } catch (error) {
      toast.error('在庫変動の記録に失敗しました')
    }
  }

  // Handle movement approval
  const handleApproveMovement = async (movementId:  string) => {
    try {
      if (onMovementApprove) {
        await onMovementApprove(movementId)
      }
      toast.success('在庫変動を承認しました')
    } catch (error) {
      toast.error('在庫変動の承認に失敗しました')
    }
  }

  // Handle movement reversal
  const handleReverseMovement =  async () => {
    if (_!selectedMovement || !reverseReason.trim()) {
      toast.error('取消理由を入力してください')
      return
    }

    try {
      if (onMovementReverse) {
        await onMovementReverse(selectedMovement.id, _reverseReason)
      }
      toast.success('在庫変動を取り消しました')
      setShowReverseDialog(false)
      setSelectedMovement(null)
      setReverseReason('')
    } catch (error) {
      toast.error('在庫変動の取り消しに失敗しました')
    }
  }

  // Get movement type icon and color
  const getMovementTypeConfig = (type:  MovementType) => {
    const configs = {
      purchase: {
        icon: ArrowUpCircle,
        label: '仕入れ',
        color: 'text-green-600 dark:text-green-400',
        bg: 'bg-green-50 dark:bg-green-900/20'
      },
      sale: {
        icon: ArrowDownCircle,
        label: '販売',
        color: 'text-blue-600 dark:text-blue-400',
        bg: 'bg-blue-50 dark:bg-blue-900/20'
      },
      adjustment: {
        icon: RotateCcw,
        label: '調整',
        color: 'text-orange-600 dark:text-orange-400',
        bg: 'bg-orange-50 dark:bg-orange-900/20'
      },
      return: {
        icon: RotateCcw,
        label: '返品',
        color: 'text-purple-600 dark:text-purple-400',
        bg: 'bg-purple-50 dark:bg-purple-900/20'
      },
      damage: {
        icon: AlertTriangle,
        label: '破損',
        color: 'text-red-600 dark:text-red-400',
        bg: 'bg-red-50 dark:bg-red-900/20'
      },
      transfer: {
        icon: Truck,
        label: '移動',
        color: 'text-indigo-600 dark:text-indigo-400',
        bg: 'bg-indigo-50 dark:bg-indigo-900/20'
      },
      count: {
        icon: BarChart3,
        label: '棚卸',
        color: 'text-yellow-600 dark:text-yellow-400',
        bg: 'bg-yellow-50 dark:bg-yellow-900/20'
      }
    }
    return configs[type]
  }

  // Render movement form
  const renderMovementForm = () => {
    const [formData, setFormData] = useState<Partial<InventoryMovement>>({
      movementType:  'adjustment', _referenceType:  'manual', _quantity:  0, _notes:  ''
    })

    const handleSubmit = (e) => {
      e.preventDefault()
      handleCreateMovement({
        ...formData, _productId:  productId || formData.productId, _createdBy:  user?.id || '', _createdByName:  user?.name || '現在のユーザー'
      })
    }

    return (
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md) => setFormData(prev = > ({ ...prev, _movementType:  value as MovementType }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">仕入れ</SelectItem>
                <SelectItem value="sale">販売</SelectItem>
                <SelectItem value="adjustment">調整</SelectItem>
                <SelectItem value="return">返品</SelectItem>
                <SelectItem value="damage">破損</SelectItem>
                <SelectItem value="transfer">移動</SelectItem>
                <SelectItem value="count">棚卸</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _referenceType:  value as MovementReferenceType }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="manual">手動</SelectItem>
                <SelectItem value="transaction">取引</SelectItem>
                <SelectItem value="appointment">予約</SelectItem>
                <SelectItem value="purchase_order">発注書</SelectItem>
                <SelectItem value="inventory_count">棚卸</SelectItem>
                <SelectItem value="system">システム</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md) => setFormData(prev = > ({ ...prev, _quantity:  parseInt(e.target.value) || 0 }))}
              placeholder="正数は入庫、負数は出庫"
              required
            />
            <p className="text-xs text-slate-500 mt-1">
              正数) => setFormData(prev = > ({ ...prev, _unitCost:  parseInt(e.target.value) || 0 }))}
              placeholder="円"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _referenceNumber:  e.target.value }))}
            placeholder="関連する取引や発注書の番号"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark) => setFormData(prev = > ({ ...prev, _notes:  e.target.value }))}
            placeholder="在庫変動の詳細な理由や備考..."
            rows={3}
          />
        </div>

        <div className="flex gap-4 pt-4 border-t">
          <Button type="submit" className="flex-1">
            在庫変動を記録
          </Button>
          <Button 
            type="button" 
            variant="outline"
            onClick={() => setShowMovementDialog(false)}
          >
            キャンセル
          </Button>
        </div>
      </form>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark: text-slate-100">
            在庫変動管理
          </h2>
          <p className="text-slate-600 dark) => setShowMovementDialog(true)}>
            <Plus className="h-4 w-4 mr-2" />
            変動記録
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md: grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark) => handleFilterChange('movementType', _value === 'all' ? undefined:  value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="変動種別" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全ての種別</SelectItem>
                  <SelectItem value="purchase">仕入れ</SelectItem>
                  <SelectItem value="sale">販売</SelectItem>
                  <SelectItem value="adjustment">調整</SelectItem>
                  <SelectItem value="return">返品</SelectItem>
                  <SelectItem value="damage">破損</SelectItem>
                  <SelectItem value="transfer">移動</SelectItem>
                  <SelectItem value="count">棚卸</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Select 
                value={filters.approvalStatus || 'all'} 
                onValueChange={(value) => handleFilterChange('approvalStatus', _value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder = "承認状況" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value) => handleFilterChange('search', _e.target.value)}
                  className = "pl-10"
                />
              </div>
            </div>

            <Select 
              value) => handleFilterChange('sortBy', _value)}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">日時順</SelectItem>
                <SelectItem value="quantity">数量順</SelectItem>
                <SelectItem value="totalValue">金額順</SelectItem>
                <SelectItem value="productName">商品名順</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant={filters.sortOrder === 'asc' ? 'outline':  'default'}
              onClick={() => handleFilterChange('sortOrder', _filters.sortOrder === 'asc' ? 'desc':  'asc')}
            >
              {filters.sortOrder === 'asc' ? <TrendingUp className="h-4 w-4" /> ) => {
                const config = getMovementTypeConfig(movement.movementType)
                const Icon = config.icon
                
                return (
                  <div 
                    key={movement.id} 
                    className={`flex items-start gap-4 p-4 rounded-lg border ${config.bg} hover: shadow-md transition-shadow`}
                  >
                    <div className={`p-2 rounded-full ${config.bg} ${config.color} border`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-slate-900 dark) => setSelectedMovement(movement)}
                          >
                            <Eye className = "h-4 w-4 mr-2" />
                            詳細
                          </Button>
                          
                          {!movement.isApproved && (
                            <Button
                              size) => handleApproveMovement(movement.id)}
                            >
                              <CheckCircle className = "h-4 w-4 mr-2" />
                              承認
                            </Button>
                          )}
                          
                          {movement.isApproved && !movement.isReversed && (
                            <Button
                              size) => {
                                setSelectedMovement(movement)
                                setShowReverseDialog(true)
                              }}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              取消
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ):  (
            <div className="text-center py-12 text-slate-500">
              <Package className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">在庫変動履歴がありません</h3>
              <p>指定した期間に該当する在庫変動が見つかりませんでした。</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Movement Dialog */}
      <Dialog open={showMovementDialog} onOpenChange={setShowMovementDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>在庫変動記録</DialogTitle>
            <DialogDescription>
              在庫の入出庫を記録します。正数は入庫、負数は出庫として記録されます。
            </DialogDescription>
          </DialogHeader>
          {renderMovementForm()}
        </DialogContent>
      </Dialog>

      {/* Reverse Movement Dialog */}
      <Dialog open={showReverseDialog} onOpenChange={setShowReverseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>在庫変動の取り消し</DialogTitle>
            <DialogDescription>
              この在庫変動を取り消します。取り消し理由を入力してください。
            </DialogDescription>
          </DialogHeader>
          
          {selectedMovement && (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark) => setReverseReason(e.target.value)}
                  placeholder = "取り消す理由を詳しく入力してください..."
                  rows) => {
                    setShowReverseDialog(false)
                    setSelectedMovement(null)
                    setReverseReason('')
                  }}
                >
                  キャンセル
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Movement Detail Dialog */}
      {selectedMovement && !showReverseDialog && (
        <Dialog open = {!!selectedMovement} onOpenChange) => setSelectedMovement(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>在庫変動詳細</DialogTitle>
              <DialogDescription>
                {selectedMovement.productName} - {selectedMovement.productSku}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-1 md: grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold text-slate-900 dark) => {
                      handleApproveMovement(selectedMovement.id)
                      setSelectedMovement(null)
                    }}
                  >
                    <CheckCircle className = "h-4 w-4 mr-2" />
                    承認
                  </Button>
                )}
                
                {selectedMovement.isApproved && !selectedMovement.isReversed && (
                  <Button 
                    variant) => {
                      setShowReverseDialog(true)
                    }}
                  >
                    <XCircle className = "h-4 w-4 mr-2" />
                    取り消し
                  </Button>
                )}
                
                <Button variant) => setSelectedMovement(null)}>
                  閉じる
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}

export default InventoryMovementTracker