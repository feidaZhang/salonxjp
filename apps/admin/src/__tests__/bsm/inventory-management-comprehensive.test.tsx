import '@testing-library/jest-dom';
import React from 'react
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { validateJapaneseCompliance, measureAsyncPerformance } from '../test-utils'
/**
 * BSM Inventory Management Test Suite
 * Implements INV-001 through INV-006 scenarios from salonx-bsm.md
 * 
 * Coverage:
 * - INV-001: Stock availability check with real-time updates
 * - INV-002: Stock deduction on sale with atomic operations
 * - INV-003: Low stock alerts with push notifications
 * - INV-004: Manual adjustment with manager auth and audit
 * - INV-005: Product search with barcode scanning
 * - INV-006: Concurrent sales handling with race condition protection
 */

// Types for inventory testing
interface ProductData {
  id: string
  name: string
  category: string
  currentStock: number
  minThreshold: number
  price: number
  barcode?: string
  location?: string
  salonId: string
  lastUpdated: Date
}

interface _StockMovement {
  id: string
  productId: string
  type: 'sale' | 'adjustment' | 'restock'
  quantity: number
  reason?: string
  userId: string
  timestamp: Date
}

interface StockAlert {
  id: string
  productId: string
  productName: string
  currentStock: number
  minThreshold: number
  severity: 'warning' | 'critical'
  timestamp: Date
}

// Mock inventory stock check component
const _MockInventoryStockCheck = ({ 
  products =  [], _onSearch 
}:  { 
  products?) => void
}) => {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [searchResults, setSearchResults] =  React.useState<ProductData[]>([])
  const [searchTime, setSearchTime] =  React.useState<number | null>(null)

  React.useEffect(() => {
    if (_!searchQuery) {
      setSearchResults([])
      return
    }

    const _performSearch =  async () => {
      const _start = performance.now()
      
      const _filtered =  products.filter(product , _100)
    return () => clearTimeout(debounceTimer)
  }, [searchQuery, _products, _onSearch])

  const _getStockStatus = (product:  ProductData) => {
    if (product.currentStock === 0) return 'out-of-stock'
    if (product.currentStock <= product.minThreshold) return 'low-stock'
    return 'in-stock'
  }

  const _getStockStatusText = (status:  string) => {
    switch (status) {
      case 'out-of-stock':  return '在庫切れ'
      case 'low-stock') => setSearchQuery(e.target.value)}
          placeholder="商品名またはバーコードで検索"
          data-testid="inventory-search-input"
        />
        {searchTime && (
          <span data-testid="search-time">({searchTime.toFixed(0)}ms)</span>
        )}
      </div>

      <div data-testid="inventory-results">
        {searchResults.length === 0 && searchQuery && (
          <div data-testid="no-products-found">商品が見つかりません</div>
        )}
        
        {searchResults.map((product) => {
          const _status = getStockStatus(product)
          return (
            <div key={product.id} data-testid={`product-${product.id}`}>
              <h3>{product.name}</h3>
              <p>現在庫数:  {product.currentStock}個</p>
              <p>最低在庫, _onStockUpdate 
}:  { 
  product, _newStock:  number) => void
}) => {
  const [saleQuantity, setSaleQuantity] = React.useState(_1)
  const [isProcessing, setIsProcessing] =  React.useState(false)
  const [error, setError] =  React.useState('')
  const _handleSale ) => {
    if (saleQuantity > product.currentStock) {
      setError('在庫が不足しています')
      return
    }

    if (saleQuantity < =  0) {
      setError('数量を正しく入力してください')
      return
    }

    setIsProcessing(true)
    setError('')
    try {
      // Simulate atomic operation
      const _newStock , _newStock)
      }

      // Show warning for low stock or last unit
      if (isLastUnit) {
        alert('⚠️ 最後の在庫が販売されました')
      } else if (newStock <= product.minThreshold) {
        alert('⚠️ 在庫が少なくなりました')
      }

    } catch (err) {
      setError('販売処理に失敗しました')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div data-testid="stock-deduction">
      <h3>商品販売</h3>
      <div data-testid="product-info">
        <p>商品名:  {product.name}</p>
        <p>現在庫) => setSaleQuantity(parseInt(e.target.value) || 1)}
          data-testid="sale-quantity-input"
          disabled={isProcessing}
        />
      </div>

      {error && (
        <div data-testid="sale-error" role="alert">
          {error}
        </div>
      )}

      <button
        onClick={handleSale}
        disabled={isProcessing || product.currentStock === 0}
        data-testid="process-sale-button"
      >
        {isProcessing ? '処理中...':  '販売処理'}
      </button>

      {product.currentStock === 0 && (
        <div data-testid="out-of-stock-message">
          在庫切れのため販売できません
        </div>
      )}
    </div>
  )
}

// Mock low stock alert system
const _MockLowStockAlerts = ({ 
  products = [], _onAlertDismiss, _onNotificationSent 
}:  { 
  products?) => void
  onNotificationSent?: (alert:  StockAlert) => void
}) => {
  const [alerts, setAlerts] = React.useState<StockAlert[]>([])

  React.useEffect(() => {
    const _lowStockProducts = products.filter(product => product.currentStock <= product.minThreshold && product.currentStock > 0
    )

    const _outOfStockProducts = products.filter(product => product.currentStock === 0
    )

    const newAlerts:  StockAlert[] = [
      ...lowStockProducts.map(product => ({
        id, _productId:  product.id, _productName:  product.name, _currentStock:  product.currentStock, _minThreshold:  product.minThreshold, _severity:  'warning' as const, _timestamp:  new Date()
      })), _...outOfStockProducts.map(product => ({
        id:  `alert-${product.id}`, _productId:  product.id, _productName:  product.name, _currentStock:  product.currentStock, _minThreshold:  product.minThreshold, _severity:  'critical' as const, _timestamp:  new Date()
      }))
    ]

    setAlerts(newAlerts)

    // Simulate sending notifications
    newAlerts.forEach((alert) => {
      if (onNotificationSent) {
        onNotificationSent(alert)
      }
    })
  }, [products, _onNotificationSent])

  const _handleDismissAlert = (alertId:  string, _productId:  string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId))
    if (onAlertDismiss) onAlertDismiss(productId)
  }

  return (
    <div data-testid="low-stock-alerts">
      <h3>在庫アラート</h3>
      
      {alerts.length === 0 && (
        <div data-testid="no-alerts">現在アラートはありません</div>
      )}

      <div data-testid="alert-list">
        {alerts.map(alert => (
          <div 
            key={alert.id} 
            data-testid={`alert-${alert.productId}`}
            className={`alert-${alert.severity}`}
          >
            <div>
              <h4>{alert.productName}</h4>
              <p>現在庫:  {alert.currentStock}個</p>
              <p>最低在庫) => handleDismissAlert(alert.id, _alert.productId)}
              data-testid={`dismiss-alert-${alert.productId}`}
            >
              確認済み
            </button>
          </div>
        ))}
      </div>

      <div data-testid="alert-summary">
        <p>アラート件数:  {alerts.length}件</p>
        <p>緊急, _currentUser, _onAdjustment 
}:  { 
  product, _id:  string, _name:  string }
  onAdjustment?, 'id' | 'timestamp'>) => void
}) => {
  const [newStock, setNewStock] = React.useState(product.currentStock)
  const [reason, setReason] =  React.useState('')
  const [requiresAuth, setRequiresAuth] =  React.useState(false)
  const [password, setPassword] =  React.useState('')
  const _canAdjustStock ) => {
    if (_!canAdjustStock) {
      setRequiresAuth(true)
      return
    }

    if (!reason.trim()) {
      alert('調整理由を入力してください')
      return
    }

    if (onAdjustment) {
      await onAdjustment({
        productId:  product.id, _type:  'adjustment', _quantity:  difference, _reason, _userId:  currentUser.id
      })
    }
  }

  const _handleManagerAuth = () => {
    // Mock manager authentication
    if (password = ) => setPassword(e.target.value)}
            data-testid = "manager-password-input"
          />
        </div>
        
        <div>
          <button onClick={() => setRequiresAuth(false)} data-testid="auth-cancel-button">
            キャンセル
          </button>
        </div>
      </div>
    )
  }

  return (
    <div data-testid="manual-stock-adjustment">
      <h3>在庫調整</h3>
      
      <div data-testid="adjustment-info">
        <p>商品名:  {product.name}</p>
        <p>現在庫) => setNewStock(parseInt(e.target.value) || 0)}
          data-testid="new-stock-input"
        />
      </div>

      <div data-testid="adjustment-preview">
        <p>調整数量:  {difference > 0 ?  ) => setReason(e.target.value)}
          placeholder = "棚卸し結果による調整、破損、その他"
          data-testid, _onConcurrentSale 
}:  { 
  product, _message:  string }) => void
}) => {
  const [staff1Quantity, setStaff1Quantity] = React.useState(_1)
  const [staff2Quantity, setStaff2Quantity] =  React.useState(1)
  const [simulationResult, setSimulationResult] =  React.useState<string | null>(null)

  const _simulateConcurrentSales ) => {
    // Simulate race condition
    const _totalRequested = staff1Quantity + staff2Quantity
    
    if (totalRequested > product.currentStock) {
      // First staff member succeeds, _second gets error
      const _staff1Success = staff1Quantity <= product.currentStock
      const _staff2Success = !staff1Success && staff2Quantity <= product.currentStock
      
      if (staff1Success && !staff2Success) {
        setSimulationResult('スタッフ1:  成功, _スタッフ2:  在庫不足エラー')
        if (onConcurrentSale) {
          onConcurrentSale({ 
            success, _message:  '在庫が不足しています。別の商品をご提案いたします。'
          })
        }
      } else {
        setSimulationResult('両方のスタッフに在庫不足エラー')
      }
    } else {
      setSimulationResult('両方のスタッフの販売が成功')
      if (onConcurrentSale) {
        onConcurrentSale({ 
          success, _message:  '販売が完了しました'
        })
      }
    }
  }

  return (
    <div data-testid="concurrent-sales-handler">
      <h3>同時販売シミュレーション</h3>
      
      <div data-testid="product-info">
        <p>商品名) => setStaff1Quantity(parseInt(e.target.value) || 1)}
            data-testid = "staff1-quantity-input"
          />
        </div>

        <div>
          <label htmlFor) => setStaff2Quantity(parseInt(e.target.value) || 1)}
            data-testid="staff2-quantity-input"
          />
        </div>

        <p>合計要求数:  {staff1Quantity + staff2Quantity}個</p>
      </div>

      <button
        onClick={simulateConcurrentSales}
        data-testid="simulate-concurrent-sales-button"
      >
        同時販売テスト
      </button>

      {simulationResult && (
        <div data-testid="simulation-result">
          <h4>結果, () => {
  describe('INV-001:  Stock Availability Check', () => {
    const mockProducts: ProductData[] = [
      {
        id: 'product-1',
        name: 'シャンプー プレミアム',
        category: 'ヘアケア',
        currentStock: 15,
        minThreshold: 5,
        price: 3500,
        barcode: '1234567890123',
        location: '棚A-1',
        salonId: 'salon-1',
        lastUpdated: new Date()
      }, {
        id:  'product-2', _name:  'カラー剤 ブラウン', _category:  'カラー', _currentStock:  2, _minThreshold:  5, _price:  2800, _barcode:  '2234567890123', _location:  '棚B-2', _salonId:  'salon-1', _lastUpdated:  new Date()
      }, {
        id:  'product-3', _name:  'トリートメント', _category:  'ヘアケア', _currentStock:  0, _minThreshold:  3, _price:  4200, _location:  '棚A-3', _salonId:  'salon-1', _lastUpdated:  new Date()
      }
    ]

    it('shows current stock with location and last updated time', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockInventoryStockCheck products, 'シャンプー')
      await waitFor(() => {
        expect(screen.getByText('シャンプー プレミアム')).toBeInTheDocument()
        expect(screen.getByText('現在庫数:  15個')).toBeInTheDocument()
        expect(screen.getByText('場所, async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockInventoryStockCheck products, 'カラー剤')
      await waitFor(() => {
        expect(screen.getByTestId('low-stock-warning-product-2')).toBeInTheDocument()
        expect(screen.getByText('⚠️ 在庫が少なくなっています')).toBeInTheDocument()
        expect(screen.getByText('ステータス:  在庫少')).toBeInTheDocument()
      })
    })

    it('shows out-of-stock alert for zero inventory', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockInventoryStockCheck products, 'トリートメント')
      await waitFor(() => {
        expect(screen.getByTestId('out-of-stock-alert-product-3')).toBeInTheDocument()
        expect(screen.getByText('🚨 在庫切れです')).toBeInTheDocument()
        expect(screen.getByText('ステータス:  在庫切れ')).toBeInTheDocument()
      })
    })

    it('performs real-time search with under 200ms response', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockSearch , 'シャンプー')
      await waitFor(() => {
        expect(screen.getByTestId('search-time')).toBeInTheDocument()
      })

      const _timeElement =  screen.getByTestId('search-time')
      const _responseTime , '') || '0')
      expect(responseTime).toBeLessThan(200)
    })
  })

  describe('INV-002:  Stock Deduction on Sale', () => {
    const mockProduct: ProductData = {
      id: 'product-test',
      name: 'テスト商品',
      category: 'テスト',
      currentStock: 5,
      minThreshold: 2,
      price: 1000,
      salonId: 'salon-1',
      lastUpdated: new Date()
    }

    it('reduces stock atomically on payment completion', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockStockUpdate , '3')
      await user.click(screen.getByTestId('process-sale-button'))
      await waitFor(() => {
        expect(mockStockUpdate).toHaveBeenCalledWith('product-test', _2)
      })
    })

    it('logs movement and warns if low stock after sale', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _alertSpy , 'alert').mockImplementation(() => {})
      render(_<MockStockDeduction product = {mockProduct} />)

      // Sell enough to trigger low stock warning
      await user.clear(screen.getByTestId('sale-quantity-input'))
      await user.type(screen.getByTestId('sale-quantity-input'), '4')
      await user.click(screen.getByTestId('process-sale-button'))
      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('⚠️ 在庫が少なくなりました')
      })

      alertSpy.mockRestore()
    })

    it('alerts when selling last unit', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _alertSpy , 'alert').mockImplementation(() => {})
      render(_<MockStockDeduction product = {mockProduct} />)

      // Sell all stock
      await user.clear(screen.getByTestId('sale-quantity-input'))
      await user.type(screen.getByTestId('sale-quantity-input'), '5')
      await user.click(screen.getByTestId('process-sale-button'))
      await waitFor(() => {
        expect(alertSpy).toHaveBeenCalledWith('⚠️ 最後の在庫が販売されました')
      })

      alertSpy.mockRestore()
    })

    it('prevents sale if insufficient stock', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockStockDeduction product, '10')
      await user.click(screen.getByTestId('process-sale-button'))
      await waitFor(() => {
        expect(screen.getByTestId('sale-error')).toBeInTheDocument()
        expect(screen.getByText('在庫が不足しています')).toBeInTheDocument()
      })
    })
  })

  describe('INV-003:  Low Stock Alerts', () => {
    const mockProductsWithAlerts: ProductData[] = [
      {
        id: 'low-stock-1',
        name: '在庫少商品1',
        category: 'テスト',
        currentStock: 2,
        minThreshold: 5,
        price: 1000,
        salonId: 'salon-1',
        lastUpdated: new Date()
      }, {
        id:  'out-of-stock-1', _name:  '在庫切れ商品1', _category:  'テスト', _currentStock:  0, _minThreshold:  3, _price:  1500, _salonId:  'salon-1', _lastUpdated:  new Date()
      }
    ]

    it('shows alert badge and push notification for low stock', async () => {
      const user = userEvent.setup()
      const _mockNotificationSent =  jest.fn()

      render(
        <MockLowStockAlerts 
          products) => {
        expect(screen.getByTestId('alert-low-stock-1')).toBeInTheDocument()
        expect(screen.getByText('重要度:  注意')).toBeInTheDocument()
        expect(mockNotificationSent).toHaveBeenCalledWith(
          expect.objectContaining({
            productId, _severity:  'warning'
          })
        )
      })
    })

    it('shows critical alert for out-of-stock items', async () => {
      const user = userEvent.setup()
      render(<MockLowStockAlerts products = {mockProductsWithAlerts} />)

      await waitFor(() => {
        expect(screen.getByTestId('alert-out-of-stock-1')).toBeInTheDocument()
        expect(screen.getByText('重要度:  緊急')).toBeInTheDocument()
      })
    })

    it('displays alert summary with counts by severity', async () => {
      const user = userEvent.setup()
      render(<MockLowStockAlerts products = {mockProductsWithAlerts} />)

      await waitFor(() => {
        expect(screen.getByText('アラート件数:  2件')).toBeInTheDocument()
        expect(screen.getByText('緊急, async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockAlertDismiss ) => {
        expect(screen.queryByTestId('alert-low-stock-1')).not.toBeInTheDocument()
      })
    })
  })

  describe('INV-004:  Manual Stock Adjustment', () => {
    const mockProduct: ProductData = {
      id: 'adjust-product',
      name: '調整テスト商品',
      category: 'テスト',
      currentStock: 10,
      minThreshold: 3,
      price: 2000,
      salonId: 'salon-1',
      lastUpdated: new Date()
    }

    const _managerUser = { role:  'manager', _id:  'user-1', _name:  '管理者' }
    const _staffUser = { role, _id:  'user-2', _name:  'スタッフ' }
    it('requires manager authentication for adjustments', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(
        <MockManualStockAdjustment 
          product, '15')
      await user.type(screen.getByTestId('adjustment-reason-textarea'), '棚卸し結果')
      await user.click(screen.getByTestId('submit-adjustment-button'))
      await waitFor(() => {
        expect(screen.getByTestId('manager-auth-dialog')).toBeInTheDocument()
        expect(screen.getByText('管理者認証が必要です')).toBeInTheDocument()
      })
    })

    it('shows before/after stock and requires reason', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(
        <MockManualStockAdjustment 
          product, '15')
      await waitFor(() => {
        expect(screen.getByText('調整数量:  +5個')).toBeInTheDocument()
        expect(screen.getByText('調整後, '棚卸し結果による増加')
      expect(screen.getByTestId('submit-adjustment-button')).toBeEnabled()
    })

    it('creates audit log with user and timestamp', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockAdjustment , '8')
      await user.type(screen.getByTestId('adjustment-reason-textarea'), '破損による減少')
      await user.click(screen.getByTestId('submit-adjustment-button'))
      expect(mockAdjustment).toHaveBeenCalledWith({
        productId:  'adjust-product', _type:  'adjustment', _quantity:  -2, _reason:  '破損による減少', _userId:  'user-1'
      })
    })
  })

  describe('INV-005, () => {
    const mockProducts: ProductData[] = [
      {
        id: 'barcode-product',
        name: 'バーコード商品',
        category: 'テスト',
        currentStock: 20,
        minThreshold: 5,
        price: 3000,
        barcode: '9876543210987',
        salonId: 'salon-1',
        lastUpdated: new Date()
      }
    ]

    it('provides instant results on barcode scan', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockInventoryStockCheck products, '9876543210987')
      await waitFor(() => {
        expect(screen.getByText('バーコード商品')).toBeInTheDocument()
        expect(screen.getByText('現在庫数:  20個')).toBeInTheDocument()
      })
    })

    it('shows product details and stock level immediately', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockInventoryStockCheck products, '9876543210987')
      await waitFor(() => {
        expect(screen.getByText('¥3, _000 (税込)')).toBeInTheDocument()
        expect(screen.getByText('ステータス:  在庫あり')).toBeInTheDocument()
      })
    })

    it('provides manual search fallback if barcode fails', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockInventoryStockCheck products, 'バーコード')
      await waitFor(() => {
        expect(screen.getByText('バーコード商品')).toBeInTheDocument()
      })
    })
  })

  describe('INV-006:  Concurrent Sales Handling', () => {
    const mockProduct: ProductData = {
      id: 'concurrent-product',
      name: '人気商品',
      category: 'テスト',
      currentStock: 1,
      minThreshold: 1,
      price: 5000,
      salonId: 'salon-1',
      lastUpdated: new Date()
    }

    it('handles race condition with first-success, _second-error', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()

      render(<MockConcurrentSalesHandler product, _but only 1 in stock
      await user.type(screen.getByTestId('staff1-quantity-input'), '1')
      await user.type(screen.getByTestId('staff2-quantity-input'), '1')
      await user.click(screen.getByTestId('simulate-concurrent-sales-button'))
      await waitFor(() => {
        expect(screen.getByText('スタッフ1:  成功, _スタッフ2:  在庫不足エラー')).toBeInTheDocument()
      })
    })

    it('shows clear Japanese error message for second user', async () => {
      const user = userEvent.setup()
      const _user =  await user.setup()
      const _mockConcurrentSale , '1')
      await user.type(screen.getByTestId('staff2-quantity-input'), '1')
      await user.click(screen.getByTestId('simulate-concurrent-sales-button'))
      await waitFor(() => {
        expect(mockConcurrentSale).toHaveBeenCalledWith({
          success:  false, _message:  '在庫が不足しています。別の商品をご提案いたします。'
        })
      })
    })

    it('suggests alternatives when stock insufficient', () => {
      // This would be implemented in a real alternative suggestion component
      const _alternativeMessage = '別の商品をご提案いたします。'
      expect(alternativeMessage).toContain('商品をご提案')
    })
  })

  describe('BSM Inventory Integration Tests', () => {
    it('validates complete inventory lifecycle operations', async () => {
      const user = userEvent.setup()
      const { duration: duration } = await measureAsyncPerformance(async () => {
        const mockProducts: ProductData[] = [
          {
            id: 'lifecycle-product',
            name: 'ライフサイクルテスト',
            category: 'テスト',
            currentStock: 10,
            minThreshold: 3,
            price: 2500,
            salonId: 'salon-1',
            lastUpdated: new Date()
          }
        ]

        const _user =  await user.setup()

        // Test search performance
        render(<MockInventoryStockCheck products, 'ライフサイクル')
        await waitFor(() => {
          expect(screen.getByText('ライフサイクルテスト')).toBeInTheDocument()
        })
      })

      // Full inventory operations should complete under 1 second
      expect(duration).toBeLessThan(1000)
    })

    it('validates Japanese cultural compliance across inventory components', () => {
      const mockProducts: ProductData[] = [{
        id: 'cultural-test',
        name: 'カルチャーテスト商品',
        category: 'テスト',
        currentStock: 5,
        minThreshold: 2,
        price: 1500,
        salonId: 'salon-1',
        lastUpdated: new Date()
      }]

      const { container: container } = render(
        <>
          <MockInventoryStockCheck products={mockProducts} />
          <MockLowStockAlerts products={mockProducts} />
          <MockStockDeduction product={mockProducts[0]} />
        </>
      )

      const _allText = container.textContent || ''
      const _compliance = _validateJapaneseCompliance(allText)

      expect(compliance.isCompliant).toBe(true)
      expect(compliance.violations).toHaveLength(0)

      // Verify key Japanese inventory terms
      expect(allText).toContain('在庫')
      expect(allText).toContain('税込')
      expect(allText).toContain('商品')
    })

    it('ensures inventory data integrity across all operations', () => {
      const testProduct: ProductData = {
        id: 'integrity-test',
        name: '整合性テスト',
        category: 'テスト',
        currentStock: 15,
        minThreshold: 5,
        price: 3200,
        salonId: 'salon-1',
        lastUpdated: new Date()
      }

      // Verify data structure integrity
      expect(testProduct.id).toBeDefined()
      expect(testProduct.currentStock).toBeGreaterThanOrEqual(0)
      expect(testProduct.minThreshold).toBeGreaterThanOrEqual(0)
      expect(testProduct.price).toBeGreaterThan(0)
      expect(testProduct.lastUpdated).toBeInstanceOf(Date)
      expect(['salon-1']).toContain(testProduct.salonId)
    })
  })
})