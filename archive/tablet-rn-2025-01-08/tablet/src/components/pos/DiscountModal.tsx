/**
 * Discount Modal Component
 * Item-level discount selection with percentage grid and custom input
 */

import React, { useState, useCallback } from 'react'
import {
  View,
  StyleSheet,
  Modal,
  TouchableWithoutFeedback,
  Keyboard,
  TextInput,
  Alert
} from 'react-native'
import { Text, Card } from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { TabletButton } from '../ui/TabletButton'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'
import { formatPrice } from '../../utils/culturalCompliance'

interface DiscountModalProps {
  isVisible: boolean
  itemName: string
  originalPrice: number
  quantity: number
  currentDiscountPercentage?: number
  onApplyDiscount: (discountPercentage: number) => void
  onClose: () => void
}

const PRESET_DISCOUNTS = [5, 10, 15, 20, 25, 30] as const

export const DiscountModal: React.FC<DiscountModalProps> = ({
  isVisible,
  itemName,
  originalPrice,
  quantity,
  currentDiscountPercentage = 0,
  onApplyDiscount,
  onClose
}) => {
  const [customDiscount, setCustomDiscount] = useState('')
  const [selectedPercentage, setSelectedPercentage] = useState<number>(currentDiscountPercentage)

  // Calculate discount amounts
  const itemTotal = originalPrice * quantity
  const discountAmount = Math.floor(itemTotal * (selectedPercentage / 100))
  const finalPrice = itemTotal - discountAmount

  // Handle preset percentage selection
  const handlePresetSelect = useCallback((percentage: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setSelectedPercentage(percentage)
    setCustomDiscount('')
  }, [])

  // Handle custom percentage input
  const handleCustomInput = useCallback((text: string) => {
    // Only allow numbers and decimal point
    const cleanedText = text.replace(/[^0-9.]/g, '')
    setCustomDiscount(cleanedText)
    
    const percentage = parseFloat(cleanedText)
    if (!isNaN(percentage) && percentage >= 0 && percentage <= 100) {
      setSelectedPercentage(percentage)
    }
  }, [])

  // Apply discount and close modal
  const handleApply = useCallback(() => {
    if (selectedPercentage < 0 || selectedPercentage > 100) {
      Alert.alert(
        '無効な割引率',
        '割引率は0%から100%の間で入力してください',
        [{ text: 'OK', style: 'default' }]
      )
      return
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onApplyDiscount(selectedPercentage)
    onClose()
  }, [selectedPercentage, onApplyDiscount, onClose])

  // Remove discount
  const handleRemoveDiscount = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    setSelectedPercentage(0)
    setCustomDiscount('0')
    onApplyDiscount(0)
    onClose()
  }, [onApplyDiscount, onClose])

  // Close modal and reset
  const handleClose = useCallback(() => {
    setCustomDiscount('')
    setSelectedPercentage(currentDiscountPercentage)
    onClose()
  }, [currentDiscountPercentage, onClose])

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={handleClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalContainer}>
              <Card style={styles.modalCard} mode="elevated">
                <Card.Content>
                  {/* Header */}
                  <View style={styles.header}>
                    <JapaneseText style={styles.title} weight="bold">
                      割引設定
                    </JapaneseText>
                    <TabletButton
                      size="small"
                      variant="ghost"
                      onPress={handleClose}
                      icon="close"
                      style={styles.closeButton}
                    />
                  </View>

                  {/* Item Info */}
                  <View style={styles.itemInfo}>
                    <JapaneseText style={styles.itemName}>
                      {itemName}
                    </JapaneseText>
                    <Text style={styles.itemDetails}>
                      単価: {formatPrice(originalPrice, true)} × {quantity}個
                    </Text>
                    <Text style={styles.originalTotal}>
                      小計: {formatPrice(itemTotal, true)}
                    </Text>
                  </View>

                  {/* Preset Discount Buttons */}
                  <View style={styles.section}>
                    <JapaneseText style={styles.sectionTitle} weight="medium">
                      クイック選択
                    </JapaneseText>
                    <View style={styles.discountGrid}>
                      {PRESET_DISCOUNTS.map((percentage) => (
                        <TabletButton
                          key={percentage}
                          size="medium"
                          variant={selectedPercentage === percentage ? "primary" : "outline"}
                          onPress={() => handlePresetSelect(percentage)}
                          style={styles.presetButton}
                        >
                          {percentage}%
                        </TabletButton>
                      ))}
                    </View>
                  </View>

                  {/* Custom Discount Input */}
                  <View style={styles.section}>
                    <JapaneseText style={styles.sectionTitle} weight="medium">
                      カスタム割引率
                    </JapaneseText>
                    <View style={styles.customInputContainer}>
                      <TextInput
                        style={styles.customInput}
                        value={customDiscount}
                        onChangeText={handleCustomInput}
                        placeholder="0-100"
                        placeholderTextColor={SalonXTabletTheme.colors.onSurfaceVariant}
                        keyboardType="numeric"
                        maxLength={5}
                      />
                      <Text style={styles.percentSign}>%</Text>
                    </View>
                  </View>

                  {/* Price Summary */}
                  <View style={styles.summary}>
                    <View style={styles.summaryRow}>
                      <Text style={styles.summaryLabel}>元の価格:</Text>
                      <Text style={styles.summaryValue}>
                        {formatPrice(itemTotal, false)}
                      </Text>
                    </View>
                    <View style={styles.summaryRow}>
                      <Text style={[styles.summaryLabel, styles.discountLabel]}>
                        割引({selectedPercentage}%):
                      </Text>
                      <Text style={[styles.summaryValue, styles.discountValue]}>
                        -{formatPrice(discountAmount, false)}
                      </Text>
                    </View>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                      <JapaneseText style={styles.totalLabel} weight="bold">
                        割引後価格:
                      </JapaneseText>
                      <JapaneseText style={styles.totalValue} weight="bold">
                        {formatPrice(finalPrice, true)}
                      </JapaneseText>
                    </View>
                  </View>

                  {/* Action Buttons */}
                  <View style={styles.actions}>
                    {currentDiscountPercentage > 0 && (
                      <TabletButton
                        size="large"
                        variant="outline"
                        onPress={handleRemoveDiscount}
                        style={[styles.actionButton, styles.removeButton]}
                      >
                        割引削除
                      </TabletButton>
                    )}
                    <TabletButton
                      size="large"
                      variant="secondary"
                      onPress={handleClose}
                      style={styles.actionButton}
                    >
                      キャンセル
                    </TabletButton>
                    <TabletButton
                      size="large"
                      variant="primary"
                      onPress={handleApply}
                      style={[styles.actionButton, styles.applyButton]}
                      disabled={selectedPercentage === currentDiscountPercentage}
                    >
                      適用
                    </TabletButton>
                  </View>
                </Card.Content>
              </Card>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SalonXTabletTheme.spacing.lg
  },
  modalContainer: {
    width: '100%',
    maxWidth: moderateScale(500),
    maxHeight: '90%'
  },
  modalCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(12),
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  title: {
    fontSize: moderateScale(20),
    color: SalonXTabletTheme.colors.onSurface
  },
  closeButton: {
    minWidth: moderateScale(40),
    height: moderateScale(40)
  },
  itemInfo: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    padding: SalonXTabletTheme.spacing.md,
    borderRadius: moderateScale(8),
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  itemName: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: 4
  },
  itemDetails: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: 4
  },
  originalTotal: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  section: {
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  discountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8)
  },
  presetButton: {
    minWidth: moderateScale(80),
    marginBottom: moderateScale(8)
  },
  customInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderWidth: 1,
    borderColor: SalonXTabletTheme.colors.outline,
    borderRadius: moderateScale(8),
    paddingHorizontal: SalonXTabletTheme.spacing.md,
    height: moderateScale(48)
  },
  customInput: {
    flex: 1,
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'right'
  },
  percentSign: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    marginLeft: 4
  },
  summary: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    padding: SalonXTabletTheme.spacing.md,
    borderRadius: moderateScale(8),
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(8)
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
  totalRow: {
    marginBottom: 0,
    paddingTop: moderateScale(8),
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline
  },
  totalLabel: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface
  },
  totalValue: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.primary
  },
  actions: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.sm,
    justifyContent: 'flex-end'
  },
  actionButton: {
    minWidth: moderateScale(100)
  },
  removeButton: {
    marginRight: 'auto'
  },
  applyButton: {
    minWidth: moderateScale(120)
  }
})

export default DiscountModal