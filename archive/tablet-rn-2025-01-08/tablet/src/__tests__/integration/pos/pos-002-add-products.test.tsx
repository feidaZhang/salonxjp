/**
 * BSM POS-002 Add Products Integration Tests
 * 
 * Tests comprehensive product addition workflow in the POS system.
 * Covers BSM scenario POS-002: "Add Products to Cart with Stock Validation"
 * 
 * Key Requirements:
 * - Product added to cart with quantity
 * - Stock validation prevents overselling
 * - Total updated with 10% consumption tax
 * - Low stock warnings displayed
 * - Japanese cultural compliance throughout
 * 
 * Test Scenarios: 12 comprehensive test cases
 */

import React from 'react'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react-native'
import { QueryClient, QueryProvider } from '@tanstack/react-query'
import { Alert } from 'react-native'
import { supabase } from '../../../services/supabase'
import TransactionService from '../../../services/TransactionService'
import POSScreen from '../../../screens/POSScreen'
import { AuthProvider } from '../../../contexts/AuthContext'
import { JAPANESE_TERMS, formatPrice } from '../../../utils/culturalCompliance'

// Mock services
jest.mock('../../../services/supabase')
jest.mock('../../../services/TransactionService')
jest.mock('react-native/Libraries/Alert/Alert')

const mockAlert = Alert as jest.MockedFunction<typeof Alert>

// Mock data for BSM POS-002 scenario
const mockProducts = [
  {
    id: 'product-001',
    name: 'シャンプー (プレミアム)',
    retail_price: 3300, // ¥3,000 + tax
    cost_price: 1800,
    stock_quantity: 15,
    min_stock_level: 5,
    category: 'ヘアケア',
    barcode: '1234567890123',
    expiration_date: new Date('2025-12-31').toISOString(),
    is_active: true,
    salon_id: 'salon-001',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'product-002', 
    name: 'トリートメント (リペア)',
    retail_price: 4400, // ¥4,000 + tax
    cost_price: 2400,
    stock_quantity: 3, // Low stock
    min_stock_level: 5,
    category: 'ヘアケア',
    barcode: '2345678901234',
    expiration_date: new Date('2025-06-30').toISOString(),
    is_active: true,
    salon_id: 'salon-001',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'product-003',
    name: 'スタイリング剤 (ワックス)',
    retail_price: 2200, // ¥2,000 + tax
    cost_price: 1200,
    stock_quantity: 0, // Out of stock
    min_stock_level: 3,
    category: 'スタイリング',
    barcode: '3456789012345',
    expiration_date: new Date('2026-03-31').toISOString(),
    is_active: true,
    salon_id: 'salon-001',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'product-004',
    name: 'カラー剤 (ナチュラルブラウン)',
    retail_price: 5500, // ¥5,000 + tax
    cost_price: 3000,
    stock_quantity: 20,
    min_stock_level: 8,
    category: 'カラー',
    barcode: '4567890123456',
    expiration_date: new Date('2024-12-31').toISOString(), // Near expiry
    is_active: true,
    salon_id: 'salon-001',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

const mockServices = [
  {
    id: 'service-001',
    name: 'カット',
    price: 4400, // ¥4,000 + tax
    duration_minutes: 60,
    category: 'ヘアサービス',
    is_active: true,
    salon_id: 'salon-001'
  }
]

const mockAuthUser = {
  id: 'user-001',
  email: 'staff@salon.com',
  app_metadata: {},
  user_metadata: {},
  aud: '',
  created_at: '',
  salon_id: 'salon-001'
}

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  })

  return (
    <QueryProvider client={queryClient}>
      <AuthProvider>
        {children}
      </AuthProvider>
    </QueryProvider>
  )
}

describe('BSM POS-002: Add Products Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock Supabase auth
    ;(supabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: mockAuthUser },
      error: null
    })

    // Mock product and service queries
    ;(supabase.from as jest.Mock).mockImplementation((table: string) => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      gte: jest.fn().mockReturnThis(),
      order: jest.fn().mockReturnThis(),
      then: jest.fn().mockResolvedValue({
        data: table === 'products' ? mockProducts : 
              table === 'services' ? mockServices : [],
        error: null
      })
    }))
  })

  /**
   * TEST 1: Add single product to cart
   * BSM Requirement: "Product added to cart"
   */
  test('1. should add single product to cart with correct pricing', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Switch to products tab
    await waitFor(() => {
      const productsTab = screen.getByText('商品')
      fireEvent.press(productsTab)
    })

    // Wait for products to load
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
    })

    // Add product to cart
    const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
    const addButton = within(productCard).getByText('追加')
    fireEvent.press(addButton)

    // Verify product added to cart
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.getByText('¥3,300')).toBeTruthy() // With 10% tax
      expect(screen.getByText('数量: 1')).toBeTruthy()
    })

    // Verify total calculation
    const cartTotal = screen.getByTestId('cart-total')
    expect(within(cartTotal).getByText('¥3,300')).toBeTruthy()
  })

  /**
   * TEST 2: Add multiple quantities of same product  
   * BSM Requirement: "Quantity management"
   */
  test('2. should add multiple quantities of same product', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Switch to products tab
    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add product multiple times
    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      
      // Add first quantity
      fireEvent.press(addButton)
    })

    // Add second quantity
    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Add third quantity
    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Verify quantity and total
    await waitFor(() => {
      expect(screen.getByText('数量: 3')).toBeTruthy()
      expect(screen.getByText('¥9,900')).toBeTruthy() // ¥3,300 × 3
    })
  })

  /**
   * TEST 3: Real-time stock validation during addition
   * BSM Requirement: "Stock validation"
   */
  test('3. should perform real-time stock validation', async () => {
    // Mock stock check RPC
    ;(supabase.rpc as jest.Mock).mockImplementation((functionName: string, params?: any) => {
      if (functionName === 'check_product_stock') {
        return Promise.resolve({
          data: { 
            available_stock: mockProducts.find(p => p.id === params.product_id)?.stock_quantity || 0,
            is_sufficient: true
          },
          error: null
        })
      }
      return Promise.resolve({ data: null, error: null })
    })

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add product and check stock validation
    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Verify stock check was called
    expect(supabase.rpc).toHaveBeenCalledWith('check_product_stock', {
      product_id: 'product-001',
      requested_quantity: 1
    })

    // Verify product added successfully
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.getByText('在庫: 15個')).toBeTruthy()
    })
  })

  /**
   * TEST 4: Prevent sale when stock insufficient
   * BSM Requirement: "Prevent overselling"
   */
  test('4. should prevent sale when stock insufficient', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Try to add out-of-stock product
    await waitFor(() => {
      const productCard = screen.getByTestId('product-スタイリング剤 (ワックス)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Verify error message
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        'エラー',
        '在庫が不足しています。現在の在庫: 0個',
        [{ text: 'OK', style: 'default' }]
      )
    })

    // Verify product NOT added to cart
    expect(screen.queryByText('スタイリング剤 (ワックス)')).toBeFalsy()
  })

  /**
   * TEST 5: Show low stock warning
   * BSM Requirement: "Low stock warnings"
   */
  test('5. should show low stock warning for products below minimum', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add low stock product
    await waitFor(() => {
      const productCard = screen.getByTestId('product-トリートメント (リペア)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Verify low stock warning
    await waitFor(() => {
      expect(screen.getByText('⚠️ 在庫少')).toBeTruthy()
      expect(screen.getByText('残り: 2個')).toBeTruthy() // 3 - 1 = 2
      expect(screen.getByText('発注推奨')).toBeTruthy()
    })

    // Verify product still added to cart
    expect(screen.getByText('トリートメント (リペア)')).toBeTruthy()
    expect(screen.getByText('¥4,400')).toBeTruthy()
  })

  /**
   * TEST 6: Add product via barcode scan
   * BSM Extension: Barcode integration
   */
  test('6. should add product via barcode scan', async () => {
    // Mock barcode scanner
    const mockBarcodeScanner = {
      scanBarcode: jest.fn().mockResolvedValue('1234567890123')
    }
    jest.doMock('../../../utils/barcodeScanner', () => mockBarcodeScanner)

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Activate barcode scanner
    const scanButton = screen.getByText('バーコード')
    fireEvent.press(scanButton)

    // Wait for scan completion
    await waitFor(() => {
      expect(mockBarcodeScanner.scanBarcode).toHaveBeenCalled()
    })

    // Verify product found and added
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.getByText('バーコードスキャン')).toBeTruthy()
    })
  })

  /**
   * TEST 7: Handle product variants (size/color)
   * BSM Extension: Product variants
   */
  test('7. should handle product variants correctly', async () => {
    const variantProduct = {
      ...mockProducts[0],
      id: 'product-001-large',
      name: 'シャンプー (プレミアム) - 大',
      retail_price: 4400,
      variants: [
        { size: '小', price: 2200 },
        { size: '中', price: 3300 },
        { size: '大', price: 4400 }
      ]
    }

    // Mock variant products
    ;(supabase.from as jest.Mock).mockImplementation(() => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      then: jest.fn().mockResolvedValue({
        data: [variantProduct],
        error: null
      })
    }))

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Select product with variants
    const productCard = await screen.findByTestId('product-シャンプー (プレミアム) - 大')
    const addButton = within(productCard).getByText('追加')
    fireEvent.press(addButton)

    // Verify variant selection modal
    await waitFor(() => {
      expect(screen.getByText('サイズ選択')).toBeTruthy()
      expect(screen.getByText('小 - ¥2,200')).toBeTruthy()
      expect(screen.getByText('中 - ¥3,300')).toBeTruthy()
      expect(screen.getByText('大 - ¥4,400')).toBeTruthy()
    })

    // Select large size
    const largeOption = screen.getByText('大 - ¥4,400')
    fireEvent.press(largeOption)

    // Confirm selection
    const confirmButton = screen.getByText('確定')
    fireEvent.press(confirmButton)

    // Verify correct variant added
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム) - 大')).toBeTruthy()
      expect(screen.getByText('¥4,400')).toBeTruthy()
    })
  })

  /**
   * TEST 8: Search products by name/category
   * BSM Extension: Product search
   */
  test('8. should search products by name and category', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Use search input
    const searchInput = screen.getByPlaceholderText('商品検索...')
    fireEvent.changeText(searchInput, 'シャンプー')

    // Wait for search results
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.queryByText('トリートメント (リペア)')).toBeFalsy()
    })

    // Search by category
    fireEvent.changeText(searchInput, 'ヘアケア')

    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.getByText('トリートメント (リペア)')).toBeTruthy()
      expect(screen.queryByText('スタイリング剤 (ワックス)')).toBeFalsy()
    })
  })

  /**
   * TEST 9: Calculate product subtotal with tax
   * BSM Requirement: "Total updated with tax"
   */
  test('9. should calculate product subtotal with 10% consumption tax', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add multiple different products
    await waitFor(() => {
      // Add shampoo: ¥3,000 base → ¥3,300 with tax
      const shampooCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const shampooAdd = within(shampooCard).getByText('追加')
      fireEvent.press(shampooAdd)
    })

    await waitFor(() => {
      // Add treatment: ¥4,000 base → ¥4,400 with tax
      const treatmentCard = screen.getByTestId('product-トリートメント (リペア)')
      const treatmentAdd = within(treatmentCard).getByText('追加')
      fireEvent.press(treatmentAdd)
    })

    // Verify individual prices with tax
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.getByText('¥3,300')).toBeTruthy() // ¥3,000 + 10%

      expect(screen.getByText('トリートメント (リペア)')).toBeTruthy()
      expect(screen.getByText('¥4,400')).toBeTruthy() // ¥4,000 + 10%
    })

    // Verify subtotal and tax breakdown
    const paymentPanel = screen.getByTestId('payment-summary')
    within(paymentPanel).getByText('小計: ¥7,000') // ¥3,000 + ¥4,000
    within(paymentPanel).getByText('消費税(10%): ¥700')
    within(paymentPanel).getByText('合計: ¥7,700') // ¥7,000 + ¥700 tax
  })

  /**
   * TEST 10: Mix services and products in cart
   * BSM Extension: Mixed cart items
   */
  test('10. should handle mixed services and products in cart', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    // Add service first
    await waitFor(() => {
      const servicesTab = screen.getByText('サービス')
      fireEvent.press(servicesTab)
    })

    await waitFor(() => {
      const cutCard = screen.getByTestId('service-カット')
      const cutAdd = within(cutCard).getByText('追加')
      fireEvent.press(cutAdd)
    })

    // Switch to products and add product
    const productsTab = screen.getByText('商品')
    fireEvent.press(productsTab)

    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const productAdd = within(productCard).getByText('追加')
      fireEvent.press(productAdd)
    })

    // Verify mixed cart
    await waitFor(() => {
      expect(screen.getByText('カット')).toBeTruthy()
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      
      // Verify total: ¥4,400 (cut) + ¥3,300 (shampoo) = ¥7,700
      expect(screen.getByText('¥7,700')).toBeTruthy()
      expect(screen.getByText('2点')).toBeTruthy() // 2 items
    })
  })

  /**
   * TEST 11: Handle bulk quantity discounts
   * BSM Extension: Bulk pricing
   */
  test('11. should apply bulk quantity discounts correctly', async () => {
    const bulkProduct = {
      ...mockProducts[0],
      bulk_pricing: [
        { min_quantity: 3, discount_percent: 5 },
        { min_quantity: 5, discount_percent: 10 }
      ]
    }

    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add 5 quantities to trigger bulk discount
    for (let i = 0; i < 5; i++) {
      const productCard = await screen.findByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
      
      // Small delay between additions
      await new Promise(resolve => setTimeout(resolve, 100))
    }

    // Verify bulk discount applied
    await waitFor(() => {
      expect(screen.getByText('数量: 5')).toBeTruthy()
      expect(screen.getByText('一括割引 10%')).toBeTruthy()
      
      // Original: ¥3,300 × 5 = ¥16,500
      // With 10% bulk discount: ¥16,500 - ¥1,650 = ¥14,850
      expect(screen.getByText('¥14,850')).toBeTruthy()
      expect(screen.getByText('(¥1,650割引)')).toBeTruthy()
    })
  })

  /**
   * TEST 12: Validate product expiration dates
   * BSM Extension: Expiration management
   */
  test('12. should validate product expiration dates', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Try to add near-expiry product
    await waitFor(() => {
      const colorCard = screen.getByTestId('product-カラー剤 (ナチュラルブラウン)')
      const addButton = within(colorCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Verify expiration warning
    await waitFor(() => {
      expect(screen.getByText('⚠️ 期限注意')).toBeTruthy()
      expect(screen.getByText('2024年12月31日まで')).toBeTruthy()
      expect(screen.getByText('使用期限が近づいています')).toBeTruthy()
    })

    // Confirm addition despite warning
    const confirmButton = screen.getByText('それでも追加')
    fireEvent.press(confirmButton)

    // Verify product added with warning indicator
    await waitFor(() => {
      expect(screen.getByText('カラー剤 (ナチュラルブラウン)')).toBeTruthy()
      expect(screen.getByText('🕐 期限注意')).toBeTruthy()
      expect(screen.getByText('¥5,500')).toBeTruthy()
    })
  })

  /**
   * TEST 13: Remove product from cart
   * BSM Extension: Cart management
   */
  test('13. should remove product from cart and update totals', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add product
    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Verify product in cart
    await waitFor(() => {
      expect(screen.getByText('シャンプー (プレミアム)')).toBeTruthy()
      expect(screen.getByText('¥3,300')).toBeTruthy()
    })

    // Remove product from cart
    const cartItem = screen.getByTestId('cart-item-シャンプー (プレミアム)')
    const removeButton = within(cartItem).getByText('削除')
    fireEvent.press(removeButton)

    // Confirm removal
    await waitFor(() => {
      const confirmModal = screen.getByText('商品削除')
      expect(confirmModal).toBeTruthy()
    })

    const confirmRemove = screen.getByText('削除する')
    fireEvent.press(confirmRemove)

    // Verify product removed and totals updated
    await waitFor(() => {
      expect(screen.queryByText('シャンプー (プレミアム)')).toBeFalsy()
      expect(screen.getByText('¥0')).toBeTruthy() // Total reset to 0
      expect(screen.getByText('カートが空です')).toBeTruthy()
    })
  })

  /**
   * TEST 14: Update product quantity in cart
   * BSM Extension: Quantity modification
   */
  test('14. should update product quantity in cart', async () => {
    render(
      <TestWrapper>
        <POSScreen />
      </TestWrapper>
    )

    const productsTab = await screen.findByText('商品')
    fireEvent.press(productsTab)

    // Add product
    await waitFor(() => {
      const productCard = screen.getByTestId('product-シャンプー (プレミアム)')
      const addButton = within(productCard).getByText('追加')
      fireEvent.press(addButton)
    })

    // Change quantity in cart
    const cartItem = await screen.findByTestId('cart-item-シャンプー (プレミアム)')
    const quantityInput = within(cartItem).getByDisplayValue('1')
    fireEvent.changeText(quantityInput, '4')

    // Verify stock validation
    await waitFor(() => {
      expect(screen.getByText('数量: 4')).toBeTruthy()
      expect(screen.getByText('¥13,200')).toBeTruthy() // ¥3,300 × 4
    })

    // Try to exceed stock limit
    fireEvent.changeText(quantityInput, '20') // More than stock of 15

    // Verify stock limit warning
    await waitFor(() => {
      expect(mockAlert.alert).toHaveBeenCalledWith(
        'エラー',
        '在庫不足です。最大数量: 15個',
        [{ text: 'OK', style: 'default' }]
      )
    })

    // Verify quantity reverted to maximum available
    expect(within(cartItem).getByDisplayValue('15')).toBeTruthy()
  })
})

/**
 * Integration Test Helper Functions
 */

// Helper to add product to cart
const addProductToCart = async (screen: any, productName: string) => {
  const productCard = await screen.findByTestId(`product-${productName}`)
  const addButton = within(productCard).getByText('追加')
  fireEvent.press(addButton)
  
  await waitFor(() => {
    expect(screen.getByText(productName)).toBeTruthy()
  })
}

// Helper to verify Japanese formatting
const verifyJapaneseProductFormatting = (screen: any) => {
  // Check for proper currency formatting
  expect(screen.queryByText(/¥[\d,]+/)).toBeTruthy()
  
  // Check for proper quantity terminology
  expect(screen.queryByText(/数量/)).toBeTruthy()
  
  // Check for proper stock terminology
  expect(screen.queryByText(/在庫/)).toBeTruthy()
  
  // Check for consumption tax terminology
  expect(screen.queryByText(/消費税/)).toBeTruthy()
}

// Helper to calculate expected total with tax
const calculateTotalWithTax = (baseAmount: number): number => {
  return Math.floor(baseAmount * 1.1) // 10% consumption tax
}

// Helper to verify cart state
const verifyCartState = async (screen: any, expectedItems: number, expectedTotal: number) => {
  await waitFor(() => {
    expect(screen.getByText(`${expectedItems}点`)).toBeTruthy()
    expect(screen.getByText(formatPrice(expectedTotal, true))).toBeTruthy()
  })
}

/**
 * Mock Data Generators
 */

// Generate mock product with custom properties
const createMockProduct = (overrides: Partial<typeof mockProducts[0]> = {}) => ({
  ...mockProducts[0],
  ...overrides,
  id: `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
})

// Generate low stock product
const createLowStockProduct = (stockLevel: number = 2) => createMockProduct({
  name: '在庫少商品',
  stock_quantity: stockLevel,
  min_stock_level: 5
})

// Generate out of stock product
const createOutOfStockProduct = () => createMockProduct({
  name: '在庫切れ商品',
  stock_quantity: 0,
  min_stock_level: 3
})