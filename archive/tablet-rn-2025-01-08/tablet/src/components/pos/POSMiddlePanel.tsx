/**
 * POS Middle Panel - Cart & Transaction Summary  
 * Middle section of the 3-panel POS layout
 * Shows cart items, totals, discounts, and tax calculation
 */

import React, { useCallback, useMemo, useState, memo } from 'react'
import { 
  View, 
  StyleSheet, 
  FlatList,
  Alert
} from 'react-native'
import { Text, Card, Divider } from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { formatPrice, JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { TabletButton } from '../ui/TabletButton'
import DiscountModal from './DiscountModal'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

// Shopping cart item with quantity and discount support
export interface CartItem {
  id: string
  name: string
  price: number
  type: 'service' | 'product'
  quantity: number
  totalPrice: number
  duration?: number
  category?: string
  discountPercentage?: number
  discountAmount?: number
  finalPrice?: number
}

// Component props
interface POSMiddlePanelProps {
  cart: CartItem[]
  onRemoveFromCart: (itemId: string) => void
  onUpdateQuantity?: (itemId: string, quantity: number) => void
  onApplyItemDiscount?: (itemId: string, discountPercentage: number) => void
  onClearCart: () => void
  disabled?: boolean
  discountAmount?: number
  discountPercentage?: number
}

export const POSMiddlePanel: React.FC<POSMiddlePanelProps> = memo(({
  cart,
  onRemoveFromCart,
  onUpdateQuantity,
  onApplyItemDiscount,
  onClearCart,
  disabled = false,
  discountAmount = 0,
  discountPercentage = 0
}) => {
  // Discount modal state
  const [discountModalVisible, setDiscountModalVisible] = useState(false)
  const [selectedItemForDiscount, setSelectedItemForDiscount] = useState<CartItem | null>(null)

  // Calculate cart totals with performance optimization
  const cartSubtotal = useMemo(() => 
    cart.reduce((sum, item) => sum + (item.finalPrice || item.totalPrice), 0), [cart])
  
  const cartDiscountAmount = useMemo(() => {
    if (discountAmount > 0) return discountAmount
    if (discountPercentage > 0) return Math.floor(cartSubtotal * (discountPercentage / 100))
    return 0
  }, [cartSubtotal, discountAmount, discountPercentage])
  
  const cartSubtotalAfterDiscount = useMemo(() => 
    Math.max(0, cartSubtotal - cartDiscountAmount), [cartSubtotal, cartDiscountAmount])
  
  const cartTax = useMemo(() => 
    Math.floor(cartSubtotalAfterDiscount * 0.1), [cartSubtotalAfterDiscount])
  
  const cartTotal = useMemo(() => 
    cartSubtotalAfterDiscount + cartTax, [cartSubtotalAfterDiscount, cartTax])

  // Handle quantity updates with haptic feedback
  const handleQuantityUpdate = useCallback((itemId: string, newQuantity: number) => {
    if (disabled || !onUpdateQuantity) return
    
    if (newQuantity <= 0) {
      handleRemoveItem(itemId)
      return
    }
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onUpdateQuantity(itemId, newQuantity)
  }, [disabled, onUpdateQuantity])

  // Handle item removal
  const handleRemoveItem = useCallback((itemId: string) => {
    if (disabled) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onRemoveFromCart(itemId)
  }, [disabled, onRemoveFromCart])

  // Handle clear cart with confirmation
  const handleClearCart = useCallback(() => {
    if (disabled || cart.length === 0) return
    
    Alert.alert(
      'カートをクリア',
      'すべての商品をカートから削除しますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        { 
          text: '削除', 
          style: 'destructive', 
          onPress: () => {
            onClearCart()
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
          }
        }
      ]
    )
  }, [disabled, cart.length, onClearCart])

  // Handle discount button press
  const handleDiscountPress = useCallback((item: CartItem) => {
    if (disabled) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setSelectedItemForDiscount(item)
    setDiscountModalVisible(true)
  }, [disabled])

  // Handle discount application
  const handleApplyDiscount = useCallback((discountPercentage: number) => {
    if (!selectedItemForDiscount || !onApplyItemDiscount) return
    
    onApplyItemDiscount(selectedItemForDiscount.id, discountPercentage)
    setDiscountModalVisible(false)
    setSelectedItemForDiscount(null)
  }, [selectedItemForDiscount, onApplyItemDiscount])

  // Close discount modal
  const handleCloseDiscountModal = useCallback(() => {
    setDiscountModalVisible(false)
    setSelectedItemForDiscount(null)
  }, [])

  // Memoized Cart Item Component for optimal performance
  const CartItemCard = memo(({ 
    item, 
    onQuantityUpdate, 
    onRemove, 
    onDiscount, 
    disabled 
  }: {
    item: CartItem;
    onQuantityUpdate?: (id: string, quantity: number) => void;
    onRemove: (id: string) => void;
    onDiscount: (item: CartItem) => void;
    disabled: boolean;
  }) => {
    const hasDiscount = useMemo(() => (item.discountPercentage || 0) > 0, [item.discountPercentage])
    const originalTotal = useMemo(() => item.price * item.quantity, [item.price, item.quantity])
    const finalPrice = useMemo(() => item.finalPrice || item.totalPrice, [item.finalPrice, item.totalPrice])
    
    const handleQuantityUpdate = useCallback((newQuantity: number) => {
      if (disabled || !onQuantityUpdate) return
      if (newQuantity <= 0) {
        onRemove(item.id)
        return
      }
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      onQuantityUpdate(item.id, newQuantity)
    }, [item.id, onQuantityUpdate, onRemove, disabled])
    
    const handleRemove = useCallback(() => {
      if (disabled) return
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
      onRemove(item.id)
    }, [item.id, onRemove, disabled])
    
    const handleDiscount = useCallback(() => {
      if (disabled) return
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
      onDiscount(item)
    }, [item, onDiscount, disabled])
    
    const formattedPrice = useMemo(() => formatPrice(item.price, true), [item.price])
    const formattedOriginalTotal = useMemo(() => formatPrice(originalTotal, true), [originalTotal])
    const formattedFinalPrice = useMemo(() => formatPrice(finalPrice, true), [finalPrice])

    return (
      <View style={styles.cartItem}>
        <View style={styles.cartItemInfo}>
          <JapaneseText style={styles.cartItemName} weight="medium">
            {item.name}
          </JapaneseText>
          <Text style={styles.cartItemPrice}>
            {formattedPrice} × {item.quantity}
          </Text>
          {item.duration && (
            <Text style={styles.cartItemDuration}>
              {item.duration}分
            </Text>
          )}
          {hasDiscount && (
            <Text style={styles.discountInfo}>
              {item.discountPercentage}% 割引
            </Text>
          )}
        </View>
        
        <View style={styles.cartItemActions}>
          <View style={styles.priceSection}>
            {hasDiscount ? (
              <>
                <Text style={styles.originalPrice}>
                  {formattedOriginalTotal}
                </Text>
                <Text style={styles.discountedPrice}>
                  {formattedFinalPrice}
                </Text>
              </>
            ) : (
              <Text style={styles.cartItemTotal}>
                {formattedFinalPrice}
              </Text>
            )}
          </View>

          {/* Action Buttons Row */}
          <View style={styles.actionButtons}>
            {/* Discount Button */}
            <TabletButton
              size="small"
              variant={hasDiscount ? "primary" : "outline"}
              onPress={handleDiscount}
              style={styles.discountButton}
              disabled={disabled}
            >
              🏷️
            </TabletButton>

            {/* Quantity Controls */}
            {onQuantityUpdate && (
              <View style={styles.quantityControls}>
                <TabletButton
                  size="small"
                  variant="outline"
                  onPress={() => handleQuantityUpdate(item.quantity - 1)}
                  disabled={disabled}
                  style={styles.quantityButton}
                >
                  -
                </TabletButton>
                <Text style={styles.quantityText}>{item.quantity}</Text>
                <TabletButton
                  size="small"
                  variant="outline"
                  onPress={() => handleQuantityUpdate(item.quantity + 1)}
                  disabled={disabled}
                  style={styles.quantityButton}
                >
                  +
                </TabletButton>
              </View>
            )}
            
            <TabletButton
              size="small"
              variant="error"
              onPress={handleRemove}
              icon="delete"
              style={styles.removeButton}
              disabled={disabled}
            >
              削除
            </TabletButton>
          </View>
        </View>
      </View>
    )
  })
  
  // Optimized render function with memoized component
  const renderCartItem = useCallback(({ item }: { item: CartItem }) => (
    <CartItemCard
      item={item}
      onQuantityUpdate={onUpdateQuantity}
      onRemove={handleRemoveItem}
      onDiscount={handleDiscountPress}
      disabled={disabled}
    />
  ), [onUpdateQuantity, handleRemoveItem, handleDiscountPress, disabled])

  return (
    <View style={styles.container}>
      <Card style={styles.cartCard} mode="elevated">
        {/* Header with title and clear button */}
        <Card.Title 
          title="取引明細・割引"
          titleStyle={styles.cartTitle}
          right={() => (
            cart.length > 0 && (
              <TabletButton
                size="small"
                variant="outline"
                onPress={handleClearCart}
                icon="delete-sweep"
                disabled={disabled}
              >
                クリア
              </TabletButton>
            )
          )}
        />
        
        <Card.Content>
          {cart.length === 0 ? (
            <View style={styles.emptyCart}>
              <JapaneseText style={styles.emptyCartText}>
                商品・サービスを選択してください
              </JapaneseText>
            </View>
          ) : (
            <>
              {/* Cart Items List - Ultra-Optimized for 60fps */}
              <FlatList
                data={cart}
                renderItem={renderCartItem}
                keyExtractor={(item) => item.id}
                showsVerticalScrollIndicator={false}
                style={styles.cartList}
                // Performance optimizations for smooth scrolling
                removeClippedSubviews={true}
                maxToRenderPerBatch={4} // Small batches for better frame timing
                initialNumToRender={6} // Optimal for cart viewport
                windowSize={6}
                updateCellsBatchingPeriod={50} // 60fps timing
                scrollEventThrottle={16} // Smooth scroll events
                keyboardShouldPersistTaps="handled"
                // Memory optimization
                disableVirtualization={cart.length < 20} // For small carts
                // Fixed item layout for consistent performance
                getItemLayout={(data, index) => ({
                  length: 100, // Estimated cart item height
                  offset: 100 * index,
                  index,
                })}
              />

              <Divider style={styles.divider} />

              {/* Transaction Summary */}
              <View style={styles.summarySection}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>決済計算</Text>
                </View>
                
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>小計:</Text>
                  <Text style={styles.summaryValue}>
                    {useMemo(() => formatPrice(cartSubtotal, false), [cartSubtotal])}
                  </Text>
                </View>

                {/* Individual Item Discounts - Memoized for performance */}
                {useMemo(() => {
                  const discountedItems = cart.filter(item => (item.discountPercentage || 0) > 0)
                  if (discountedItems.length === 0) return null
                  
                  return (
                    <View>
                      {discountedItems.map((item, index) => {
                        const originalTotal = item.price * item.quantity
                        const discountAmount = originalTotal - (item.finalPrice || item.totalPrice)
                        return (
                          <View key={`discount-${item.id}-${index}`} style={styles.summaryRow}>
                            <Text style={[styles.summaryLabel, styles.discountLabel]}>
                              {item.name} 割引({item.discountPercentage}%):
                            </Text>
                            <Text style={[styles.summaryValue, styles.discountValue]}>
                              -{formatPrice(discountAmount, false)}
                            </Text>
                          </View>
                        )
                      })}
                    </View>
                  )
                }, [cart])}

                {/* Cart-level Discount Row (if applicable) */}
                {cartDiscountAmount > 0 && (
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, styles.discountLabel]}>
                      追加割引:
                    </Text>
                    <Text style={[styles.summaryValue, styles.discountValue]}>
                      -{formatPrice(cartDiscountAmount, false)}
                    </Text>
                  </View>
                )}

                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>消費税 (10%):</Text>
                  <Text style={styles.summaryValue}>
                    {useMemo(() => formatPrice(cartTax, false), [cartTax])}
                  </Text>
                </View>

                {/* Total Row */}
                <Divider style={styles.totalDivider} />
                <View style={[styles.summaryRow, styles.totalRow]}>
                  <JapaneseText style={styles.totalLabel} weight="bold">
                    合計 ({JAPANESE_TERMS.taxIncluded}):
                  </JapaneseText>
                  <JapaneseText style={styles.totalValue} weight="bold">
                    {useMemo(() => formatPrice(cartTotal, true), [cartTotal])}
                  </JapaneseText>
                </View>
              </View>
            </>
          )}
        </Card.Content>
      </Card>

      {/* Discount Modal */}
      {selectedItemForDiscount && (
        <DiscountModal
          isVisible={discountModalVisible}
          itemName={selectedItemForDiscount.name}
          originalPrice={selectedItemForDiscount.price}
          quantity={selectedItemForDiscount.quantity}
          currentDiscountPercentage={selectedItemForDiscount.discountPercentage || 0}
          onApplyDiscount={handleApplyDiscount}
          onClose={handleCloseDiscountModal}
        />
      )}
    </View>
  )
})

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  cartCard: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8
  },
  cartTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: moderateScale(80),
    minHeight: moderateScale(200)
  },
  emptyCartText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  cartList: {
    maxHeight: moderateScale(400), // Constrain height for performance
    marginBottom: SalonXTabletTheme.spacing.md
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: SalonXTabletTheme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline
  },
  cartItemInfo: {
    flex: 1,
    marginRight: SalonXTabletTheme.spacing.md
  },
  cartItemName: {
    fontSize: moderateScale(15),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: 4
  },
  cartItemPrice: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: 2
  },
  cartItemDuration: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  cartItemActions: {
    alignItems: 'flex-end',
    minWidth: moderateScale(120)
  },
  priceSection: {
    alignItems: 'flex-end',
    marginBottom: 8
  },
  originalPrice: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textDecorationLine: 'line-through',
    marginBottom: 2
  },
  discountedPrice: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.success
  },
  discountInfo: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.success,
    fontWeight: '600',
    marginTop: 2
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap'
  },
  discountButton: {
    minWidth: moderateScale(40),
    height: moderateScale(32)
  },
  cartItemTotal: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: 8
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  quantityButton: {
    minWidth: moderateScale(32),
    height: moderateScale(32),
    marginHorizontal: 2
  },
  quantityText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginHorizontal: 8,
    minWidth: 20,
    textAlign: 'center'
  },
  removeButton: {
    marginVertical: 0,
    minWidth: moderateScale(80)
  },
  divider: {
    marginVertical: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.outline
  },
  summarySection: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    padding: SalonXTabletTheme.spacing.md,
    borderRadius: moderateScale(8)
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  summaryLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface
  },
  summaryValue: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  discountLabel: {
    color: SalonXTabletTheme.colors.success
  },
  discountValue: {
    color: SalonXTabletTheme.colors.success,
    fontWeight: '600'
  },
  totalDivider: {
    marginVertical: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.primary,
    height: 2
  },
  totalRow: {
    marginBottom: 0,
    paddingTop: SalonXTabletTheme.spacing.sm
  },
  totalLabel: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface
  },
  totalValue: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.primary
  }
})

export default POSMiddlePanel