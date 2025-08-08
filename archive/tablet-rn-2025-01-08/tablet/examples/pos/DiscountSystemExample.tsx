/**
 * POS Discount System Example
 * Demonstrates item-level discount functionality with real-time price updates
 */

import React, { useState } from 'react'
import { View, StyleSheet } from 'react-native'
import { Card, Text } from 'react-native-paper'
import { JapaneseText } from '../../src/theme/japaneseFonts'
import { SalonXTabletTheme } from '../../src/theme/tabletTheme'
import { POSMiddlePanel, CartItem } from '../../src/components/pos/POSMiddlePanel'
import { TabletButton } from '../../src/components/ui/TabletButton'
import { moderateScale } from 'react-native-size-matters'

const DiscountSystemExample: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([
    {
      id: 'svc-1',
      name: 'カット',
      price: 4000,
      type: 'service',
      quantity: 1,
      totalPrice: 4000,
      finalPrice: 4000,
      duration: 60
    },
    {
      id: 'prd-1',
      name: 'シャンプー',
      price: 3000,
      type: 'product',
      quantity: 2,
      totalPrice: 6000,
      finalPrice: 6000
    }
  ])

  // Apply discount to item
  const handleApplyDiscount = (itemId: string, discountPercentage: number) => {
    setCart(prevCart => prevCart.map(item => {
      if (item.id === itemId) {
        const originalTotal = item.price * item.quantity
        const discountAmount = discountPercentage > 0 ? 
          Math.floor(originalTotal * (discountPercentage / 100)) : 0
        const finalPrice = originalTotal - discountAmount
        
        return {
          ...item,
          discountPercentage: discountPercentage > 0 ? discountPercentage : undefined,
          discountAmount: discountAmount > 0 ? discountAmount : undefined,
          finalPrice: finalPrice
        }
      }
      return item
    }))
  }

  // Update quantity
  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(prevCart => prevCart.filter(item => item.id !== itemId))
      return
    }

    setCart(prevCart => prevCart.map(item => {
      if (item.id === itemId) {
        const originalTotal = item.price * newQuantity
        const discountAmount = item.discountPercentage ? 
          Math.floor(originalTotal * (item.discountPercentage / 100)) : 0
        const finalPrice = originalTotal - discountAmount
        
        return {
          ...item,
          quantity: newQuantity,
          totalPrice: originalTotal,
          finalPrice: finalPrice
        }
      }
      return item
    }))
  }

  // Remove item
  const handleRemoveItem = (itemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId))
  }

  // Clear cart
  const handleClearCart = () => {
    setCart([])
  }

  // Add sample items for testing
  const addSampleItem = () => {
    const newItem: CartItem = {
      id: `item-${Date.now()}`,
      name: 'パーマ',
      price: 12000,
      type: 'service',
      quantity: 1,
      totalPrice: 12000,
      finalPrice: 12000,
      duration: 180
    }
    setCart(prevCart => [...prevCart, newItem])
  }

  return (
    <View style={styles.container}>
      <Card style={styles.exampleCard}>
        <Card.Title
          title="POS割引システム例"
          titleStyle={styles.cardTitle}
        />
        <Card.Content>
          <JapaneseText style={styles.description}>
            アイテムレベルの割引機能をテストできます。各商品の🏷️ボタンを押すと割引設定モーダルが開きます。
          </JapaneseText>
          
          <TabletButton
            variant="outline"
            onPress={addSampleItem}
            style={styles.addButton}
          >
            サンプル商品追加
          </TabletButton>
        </Card.Content>
      </Card>

      <View style={styles.posSection}>
        <POSMiddlePanel
          cart={cart}
          onRemoveFromCart={handleRemoveItem}
          onUpdateQuantity={handleUpdateQuantity}
          onApplyItemDiscount={handleApplyDiscount}
          onClearCart={handleClearCart}
        />
      </View>

      <Card style={styles.featuresCard}>
        <Card.Title title="実装機能" titleStyle={styles.cardTitle} />
        <Card.Content>
          <View style={styles.featuresList}>
            <Text style={styles.featureItem}>
              ✅ アイテムレベルの割引設定（5%, 10%, 15%, 20%のプリセット）
            </Text>
            <Text style={styles.featureItem}>
              ✅ カスタム割引率入力（0-100%）
            </Text>
            <Text style={styles.featureItem}>
              ✅ 元価格と割引後価格の表示（取り消し線付き）
            </Text>
            <Text style={styles.featureItem}>
              ✅ 取引明細での個別割引内訳表示
            </Text>
            <Text style={styles.featureItem}>
              ✅ 税計算への自動反映
            </Text>
            <Text style={styles.featureItem}>
              ✅ 日本語対応（「割引」「税込」などの文化的コンプライアンス）
            </Text>
          </View>
        </Card.Content>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SalonXTabletTheme.spacing.lg,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  exampleCard: {
    marginBottom: SalonXTabletTheme.spacing.lg,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  cardTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  description: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.md,
    lineHeight: moderateScale(20)
  },
  addButton: {
    alignSelf: 'flex-start'
  },
  posSection: {
    flex: 1,
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  featuresCard: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  featuresList: {
    gap: moderateScale(8)
  },
  featureItem: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.onSurface,
    lineHeight: moderateScale(18)
  }
})

export default DiscountSystemExample