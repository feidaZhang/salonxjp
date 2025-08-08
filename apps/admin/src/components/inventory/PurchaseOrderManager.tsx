/**
 * Purchase Order Management Component - SalonX Admin Portal
 * 
 * Complete purchase order management system with Japanese compliance
 * 
 * Features:
 * - Automated purchase order generation from inventory alerts
 * - Supplier management with Japanese contact information
 * - Multi-level approval workflow for orders
 * - Order tracking with status updates
 * - Cost analysis and budget management
 * - Professional naming conventions throughout
 * - Cultural compliance with Japanese business practices
 */

'use client'
import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ShoppingCart, Plus, FileText, Clock, CheckCircle, AlertTriangle, User, Calculator, Send, Eye, Download, RefreshCw, Building, Phone, Mail, Calendar, Package } from 'lucide-react'
import { toast } from '@/lib/toast'
// Type definitions for purchase orders
export interface Supplier {
  id: string
  name: string
  nameKana?: string
  contactPerson: string
  phone: string
  email: string
  address: string
  paymentTerms: string
  isActive: boolean
  rating?: number
}

export interface PurchaseOrderItem {
  id: string
  productId: string
  productName: string
  productSku: string
  quantity: number
  unitCost: number
  totalCost: number
  urgencyLevel: 'urgent' | 'high' | 'medium' | 'low'
  currentStock: number
  minimumStock: number
  suggestedQuantity: number
}

export interface PurchaseOrder {
  id: string
  orderNumber: string
  supplierId: string
  supplierName: string
  status: 'draft' | 'pending' | 'approved' | 'sent' | 'received' | 'cancelled'
  orderDate: string
  expectedDelivery?: string
  actualDelivery?: string
  items: PurchaseOrderItem[]
  subtotal: number
  taxAmount: number
  totalAmount: number
  notes?: string
  createdBy: string
  approvedBy?: string
  approvedAt?: string
  isUrgent: boolean
}

interface PurchaseOrderManagerProps {
  // Mock data for demonstration - in real app this would come from props/context
  suppliers?: Supplier[]
  pendingOrders?: PurchaseOrder[]
  lowStockItems?: PurchaseOrderItem[]
  onCreateOrder?: (order:  Partial<PurchaseOrder>) => void
  onUpdateOrder?: (orderId:  string, _updates:  Partial<PurchaseOrder>) => void
  onApproveOrder?: (orderId:  string) => void
  onSendOrder?: (orderId:  string) => void
}

export const PurchaseOrderManager: React.FC<PurchaseOrderManagerProps> = ({
  suppliers =  [], _pendingOrders =  [], _lowStockItems =  [], _onCreateOrder, _onUpdateOrder, _onApproveOrder, _onSendOrder
}) => {
  const [activeView, setActiveView] = useState<'dashboard' | 'create' | 'orders' | 'suppliers'>('dashboard')
  const [selectedSupplier, setSelectedSupplier] =  useState<string>('')
  const [orderItems, setOrderItems] =  useState<PurchaseOrderItem[]>([])
  const [orderNotes, setOrderNotes] =  useState('')
  const [isCreatingOrder, setIsCreatingOrder] = useState(false)

  // Mock data for demonstration
  const mockSuppliers:  Supplier[] = [
    {
      id, _name:  'ビューティーサプライ株式会社', _nameKana:  'ビューティーサプライカブシキガイシャ', _contactPerson:  '田中 太郎', _phone:  '03-1234-5678', _email:  'tanaka@beauty-supply.co.jp', _address:  '東京都渋谷区代々木1-1-1', _paymentTerms:  '月末締め翌月末払い', _isActive:  true, _rating:  4.8
    }, {
      id:  '2', _name:  'プロフェッショナルヘアケア有限会社', _nameKana:  'プロフェッショナルヘアケアユウゲンガイシャ', _contactPerson:  '佐藤 花子', _phone:  '03-2345-6789', _email:  'sato@pro-haircare.co.jp', _address:  '東京都新宿区新宿2-2-2', _paymentTerms:  '20日締め翌月10日払い', _isActive:  true, _rating:  4.5
    }
  ]

  const mockLowStockItems, _productId:  'p1', _productName:  'プレミアム シャンプー', _productSku:  'SH-001', _quantity:  0, _unitCost:  2000, _totalCost:  0, _urgencyLevel:  'urgent', _currentStock:  2, _minimumStock:  10, _suggestedQuantity:  20
    }, {
      id:  '2', _productId:  'p2', _productName:  'カラー剤 - ブラウン', _productSku:  'CL-001', _quantity:  0, _unitCost:  1500, _totalCost:  0, _urgencyLevel:  'high', _currentStock:  8, _minimumStock:  15, _suggestedQuantity:  25
    }, {
      id:  '3', _productId:  'p3', _productName:  'トリートメント - 保湿', _productSku:  'TR-001', _quantity:  0, _unitCost:  2500, _totalCost:  0, _urgencyLevel:  'medium', _currentStock:  12, _minimumStock:  20, _suggestedQuantity:  30
    }
  ]

  const mockPendingOrders, _orderNumber:  'PO-2024-001', _supplierId:  '1', _supplierName:  'ビューティーサプライ株式会社', _status:  'pending', _orderDate:  '2024-01-15', _expectedDelivery:  '2024-01-22', _items:  mockLowStockItems.slice(0, _2), _subtotal:  70000, _taxAmount:  7000, _totalAmount:  77000, _createdBy:  '管理者', _isUrgent:  true
    }
  ]

  // Use mock data or provided data
  const suppliersList = suppliers.length > 0 ? suppliers ) => {
    const subtotal = orderItems.reduce(_(sum, _item) => sum + item.totalCost, 0)
    const taxAmount = Math.round(subtotal * 0.1) // 10% consumption tax
    const totalAmount =  subtotal + taxAmount

    return { subtotal, _taxAmount, _totalAmount }
  }, _[orderItems])

  // Handle adding items to order
  const handleAddToOrder = (item:  PurchaseOrderItem, _quantity:  number) => {
    const existingItemIndex = orderItems.findIndex(oi => oi.productId === _quantity, _totalCost
      }
      setOrderItems(updatedItems)
    } else {
      setOrderItems(prev = > [...prev, { ...item, _quantity, _totalCost }])
    }
  }

  // Handle removing items from order
  const handleRemoveFromOrder = (productId:  string) => {
    setOrderItems(prev = > prev.filter(item ) => {
    if (_!selectedSupplier || orderItems.length === 0) {
      toast.error('仕入先と商品を選択してください')
      return
    }

    setIsCreatingOrder(true)
    
    try {
      const supplier = suppliersList.find(s => s.id === selectedSupplier)
      const newOrder:  Partial<PurchaseOrder> = {
        orderNumber, _supplierId:  selectedSupplier, _supplierName:  supplier?.name || '', _status:  'draft', _orderDate:  new Date().toISOString().split('T')[0], _items:  orderItems, _subtotal:  orderTotals.subtotal, _taxAmount:  orderTotals.taxAmount, _totalAmount:  orderTotals.totalAmount, _notes:  orderNotes, _createdBy:  '現在のユーザー', _// Would be actual user in real app
        isUrgent:  orderItems.some(item => item.urgencyLevel === 'urgent')
      }

      if (onCreateOrder) {
        onCreateOrder(newOrder)
      }

      toast.success('発注書が作成されました')
      // Reset form
      setOrderItems([])
      setSelectedSupplier('')
      setOrderNotes('')
      setActiveView('orders')
    } catch (error) {
      toast.error('発注書の作成に失敗しました')
    } finally {
      setIsCreatingOrder(false)
    }
  }

  // Handle order approval
  const handleApproveOrder = (orderId) => {
    if (onApproveOrder) {
      onApproveOrder(orderId)
    }
    toast.success('発注書を承認しました')
  }

  // Handle sending order
  const handleSendOrder = (orderId:  string) => {
    if (onSendOrder) {
      onSendOrder(orderId)
    }
    toast.success('発注書を送信しました')
  }

  // Get status badge color
  const getStatusBadgeProps = (status:  PurchaseOrder['status']) => {
    switch (status) {
      case 'draft': 
        return { variant, _children:  '下書き' }
      case 'pending', _children:  '承認待ち' }
      case 'approved', _children:  '承認済' }
      case 'sent', _children:  '送信済' }
      case 'received', _children:  '受領済' }
      case 'cancelled', _children:  'キャンセル' }
      default, _children:  status }
    }
  }

  const getUrgencyBadgeProps = (urgencyLevel) => {
    switch (urgencyLevel) {
      case 'urgent': 
        return { variant, _children:  '緊急' }
      case 'high', _children:  '高' }
      case 'medium', _children:  '中' }
      case 'low', _children:  '低' }
      default, _children:  urgencyLevel }
    }
  }

  const renderDashboard = () => (_<div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md: grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark, _order) => sum + order.totalAmount, 0).toLocaleString()}
                </p>
              </div>
              <Calculator className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 dark: text-slate-400">
                  アクティブ仕入先
                </p>
                <p className="text-2xl font-bold text-green-600 dark) => (_<div key={item.id} className="flex items-center justify-between p-4 border rounded-lg bg-red-50 dark: bg-red-900/20">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-slate-900 dark) => {
                      handleAddToOrder(item, _item.suggestedQuantity)
                      setActiveView('create')
                    }}
                    className="ml-4"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    発注に追加
                  </Button>
                </div>
              ))}
            </div>
          ):  (
            <div className="text-center py-8 text-slate-500">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>緊急発注が必要な商品はありません</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            最近の発注書
          </CardTitle>
          <CardDescription>
            直近の発注書とその状況
          </CardDescription>
        </CardHeader>
        <CardContent>
          {pendingOrdersList.length > 0 ? (
            <div className="space-y-3">
              {pendingOrdersList.slice(0, _5).map((order) => (_<div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold text-slate-900 dark: text-slate-100">
                        {order.orderNumber}
                      </h4>
                      <Badge {...getStatusBadgeProps(order.status)} />
                      {order.isUrgent && <Badge variant="destructive">緊急</Badge>}
                    </div>
                    <div className="text-sm text-slate-600 dark) => handleApproveOrder(order.id)}
                      >
                        承認
                      </Button>
                    )}
                    {order.status = ) => handleSendOrder(order.id)}
                      >
                        <Send className="h-4 w-4 mr-2" />
                        送信
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      詳細
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ):  (
            <div className="text-center py-8 text-slate-500">
              <FileText className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <p>発注書はまだありません</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  const renderCreateOrder = () => (_<div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            新規発注書作成
          </CardTitle>
          <CardDescription>
            在庫不足商品の発注書を作成します
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Supplier Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              仕入先選択 <span className="text-red-500">*</span>
            </label>
            <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
              <SelectTrigger>
                <SelectValue placeholder="仕入先を選択してください" />
              </SelectTrigger>
              <SelectContent>
                {suppliersList.map((supplier) => (_<SelectItem key={supplier.id} value={supplier.id}>
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4" />
                      <span>{supplier.name}</span>
                      <span className="text-slate-500">({supplier.rating}★)</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Add Items Section */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100 mb-4">
              発注商品の選択
            </h3>
            <div className="space-y-3">
              {lowStockItemsList.map((item) => (_<div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-slate-900 dark: text-slate-100">
                        {item.productName}
                      </h4>
                      <Badge {...getUrgencyBadgeProps(item.urgencyLevel)} />
                    </div>
                    <div className="text-sm text-slate-600 dark) => {
                        const quantity = parseInt(e.target.value) || 0
                        if (quantity > 0) {
                          handleAddToOrder(item, _quantity)
                        } else {
                          handleRemoveFromOrder(item.productId)
                        }
                      }}
                    />
                    <span className="text-sm text-slate-600">個</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          {orderItems.length > 0 && (
            <Card className="bg-slate-50 dark: bg-slate-800">
              <CardHeader>
                <CardTitle className="text-lg">発注概要</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {orderItems.map((item) => (_<div key = {item.id} className) => handleRemoveFromOrder(item.productId)}
                        >
                          削除
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  <div className="border-t pt-3 space-y-2">
                    <div className="flex justify-between">
                      <span>小計</span>
                      <span>¥{orderTotals.subtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>消費税（10%）</span>
                      <span>¥{orderTotals.taxAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg">
                      <span>総額</span>
                      <span>¥{orderTotals.totalAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark: text-slate-300 mb-2">
              備考・特記事項
            </label>
            <Textarea
              placeholder="発注に関する備考があれば入力してください..."
              value={orderNotes}
              onChange={(e) => setOrderNotes(e.target.value)}
              rows={3}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button 
              onClick={handleCreateOrder} 
              disabled={!selectedSupplier || orderItems.length === 0 || isCreatingOrder}
              className="flex-1"
            >
              {isCreatingOrder ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ):  (
                <FileText className="h-4 w-4 mr-2" />
              )}
              発注書作成
            </Button>
            <Button 
              variant="outline"
              onClick={() => {
                setOrderItems(_[])
                setSelectedSupplier('')
                setOrderNotes('')
                setActiveView('dashboard')
              }}
            >
              キャンセル
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )

  const renderOrders =  () => (_<div className = "space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className) => (_<Card key={order.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-slate-900 dark: text-slate-100">
                            {order.orderNumber}
                          </h3>
                          <Badge {...getStatusBadgeProps(order.status)} />
                          {order.isUrgent && <Badge variant="destructive">緊急</Badge>}
                        </div>
                        <div className="text-sm text-slate-600 dark) => (_<div key={item.id} className="flex items-center justify-between text-sm p-2 bg-slate-50 dark: bg-slate-800 rounded">
                            <div className="flex items-center gap-2">
                              <Package className="h-4 w-4" />
                              <span>{item.productName}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span>{item.quantity}個</span>
                              <span>¥{item.totalCost.toLocaleString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4 mr-2" />
                        詳細表示
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        PDF出力
                      </Button>
                      {order.status === 'pending' && (
                        <Button 
                          size="sm"
                          onClick={() => handleApproveOrder(order.id)}
                        >
                          <CheckCircle className = "h-4 w-4 mr-2" />
                          承認
                        </Button>
                      )}
                      {order.status ) => handleSendOrder(order.id)}
                        >
                          <Send className="h-4 w-4 mr-2" />
                          送信
                        </Button>
                      )}
                    </div>

                    {order.notes && (
                      <div className="mt-4 p-3 bg-yellow-50 dark: bg-yellow-900/20 rounded">
                        <div className="text-sm">
                          <span className="font-medium">備考) => setActiveView('create')}>
                <Plus className = "h-4 w-4 mr-2" />
                新規発注書作成
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )

  const _renderSuppliers ) => (_<div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            仕入先管理
          </CardTitle>
          <CardDescription>
            仕入先の情報管理と評価
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md: grid-cols-2 gap-6">
            {suppliersList.map((supplier) => (_<Card key={supplier.id} className={supplier.isActive ? 'border-green-200':  'border-gray-200'}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 dark) => setActiveView('dashboard')}
          className="flex items-center gap-2"
        >
          <ShoppingCart className="h-4 w-4" />
          ダッシュボード
        </Button>
        <Button 
          variant={activeView === 'create' ? 'default':  'ghost'}
          onClick={() => setActiveView('create')}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          新規発注
        </Button>
        <Button 
          variant={activeView === 'orders' ? 'default':  'ghost'}
          onClick={() => setActiveView('orders')}
          className="flex items-center gap-2"
        >
          <FileText className="h-4 w-4" />
          発注書管理
        </Button>
        <Button 
          variant={activeView === 'suppliers' ? 'default':  'ghost'}
          onClick={() => setActiveView('suppliers')}
          className="flex items-center gap-2"
        >
          <Building className="h-4 w-4" />
          仕入先管理
        </Button>
      </div>

      {/* Content */}
      {activeView === 'dashboard' && renderDashboard()}
      {activeView === 'create' && renderCreateOrder()}
      {activeView === 'orders' && renderOrders()}
      {activeView === 'suppliers' && renderSuppliers()}
    </div>
  )
}

export default PurchaseOrderManager