/**
 * POS Right Panel - Payment Methods & Dynamic Content
 * Right section of the 3-panel POS layout
 * Shows payment method selection and dynamic calculator for Cash
 */

import React, { useState, useCallback, useMemo } from 'react'
import { 
  View, 
  StyleSheet,
  Alert 
} from 'react-native'
import { Text, Card } from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { formatPrice, JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { TabletButton } from '../ui/TabletButton'
import { POSCalculator } from './POSCalculator'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

// Payment method types
export type PaymentMethod = 'cash' | 'card' | 'ic_card' | 'jpqr' | null

// Component props
interface POSRightPanelProps {
  totalAmount: number
  onPaymentComplete: (method: PaymentMethod, paidAmount?: number, changeAmount?: number) => void
  disabled?: boolean
  isCartEmpty: boolean
}

export const POSRightPanel: React.FC<POSRightPanelProps> = ({
  totalAmount,
  onPaymentComplete,
  disabled = false,
  isCartEmpty
}) => {
  // State management
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>(null)
  const [paidAmount, setPaidAmount] = useState('')

  // Parse paid amount as number
  const paidNumber = useMemo(() => {
    const parsed = parseInt(paidAmount.replace(/[^\d]/g, ''))
    return isNaN(parsed) ? 0 : parsed
  }, [paidAmount])

  // Calculate change amount
  const changeAmount = useMemo(() => {
    return Math.max(0, paidNumber - totalAmount)
  }, [paidNumber, totalAmount])

  // Check if payment is sufficient for cash
  const isPaymentSufficient = useMemo(() => {
    if (selectedPaymentMethod !== 'cash') return true
    return paidNumber >= totalAmount
  }, [selectedPaymentMethod, paidNumber, totalAmount])

  // Handle payment method selection
  const handlePaymentMethodSelect = useCallback((method: PaymentMethod) => {
    if (disabled || isCartEmpty) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setSelectedPaymentMethod(method)
    
    // Reset cash input when switching away from cash
    if (method !== 'cash') {
      setPaidAmount('')
    }
  }, [disabled, isCartEmpty])

  // Handle cash calculator functions
  const handlePaidAmountChange = useCallback((amount: string) => {
    setPaidAmount(amount)
  }, [])

  const handleQuickAmount = useCallback((amount: number) => {
    setPaidAmount(amount.toString())
  }, [])

  const handleExactAmount = useCallback(() => {
    setPaidAmount(totalAmount.toString())
  }, [totalAmount])

  const handleClearAmount = useCallback(() => {
    setPaidAmount('')
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
  }, [])

  // Handle payment completion
  const handlePaymentComplete = useCallback(() => {
    if (disabled || isCartEmpty) return

    if (!selectedPaymentMethod) {
      Alert.alert('エラー', '支払い方法を選択してください')
      return
    }

    if (selectedPaymentMethod === 'cash' && !isPaymentSufficient) {
      Alert.alert(
        'エラー',
        'お支払い金額が不足しています',
        [{ text: 'OK', style: 'default' }]
      )
      return
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)

    // Complete payment based on method
    if (selectedPaymentMethod === 'cash') {
      onPaymentComplete('cash', paidNumber, changeAmount)
    } else {
      onPaymentComplete(selectedPaymentMethod)
    }

    // Reset state after payment
    setSelectedPaymentMethod(null)
    setPaidAmount('')
  }, [
    disabled, 
    isCartEmpty, 
    selectedPaymentMethod, 
    isPaymentSufficient, 
    paidNumber, 
    changeAmount, 
    onPaymentComplete
  ])

  // Get payment method button variant
  const getPaymentButtonVariant = (method: PaymentMethod) => {
    if (selectedPaymentMethod === method) return 'primary'
    return 'outline'
  }

  // Get payment method button style
  const getPaymentButtonStyle = (method: PaymentMethod) => {
    const baseStyle = styles.paymentMethodButton
    if (selectedPaymentMethod === method) {
      if (method === 'cash') {
        return [baseStyle, styles.cashButtonSelected]
      }
      return [baseStyle, styles.selectedButton]
    }
    return baseStyle
  }

  return (
    <View style={styles.container}>
      {/* Payment Method Selection */}
      <Card style={styles.paymentCard} mode="elevated">
        <Card.Title
          title="Payment"
          titleStyle={styles.paymentTitle}
          right={() => (
            <Text style={styles.discountTab}>Discount</Text>
          )}
        />
        
        <Card.Content>
          {/* Payment Method Grid - 2x2 Layout */}
          <View style={styles.paymentMethodGrid}>
            {/* Top Row */}
            <View style={styles.paymentMethodRow}>
              {/* Cash Payment */}
              <TabletButton
                size="large"
                variant={getPaymentButtonVariant('cash')}
                onPress={() => handlePaymentMethodSelect('cash')}
                style={getPaymentButtonStyle('cash')}
                icon="cash"
                disabled={disabled || isCartEmpty}
              >
                Cash
              </TabletButton>

              {/* Card Payment */}
              <TabletButton
                size="large"
                variant={getPaymentButtonVariant('card')}
                onPress={() => handlePaymentMethodSelect('card')}
                style={getPaymentButtonStyle('card')}
                icon="credit-card-outline"
                disabled={disabled || isCartEmpty}
              >
                Card
              </TabletButton>
            </View>

            {/* Bottom Row */}
            <View style={styles.paymentMethodRow}>
              {/* IC Card Payment */}
              <TabletButton
                size="large"
                variant={getPaymentButtonVariant('ic_card')}
                onPress={() => handlePaymentMethodSelect('ic_card')}
                style={getPaymentButtonStyle('ic_card')}
                icon="credit-card-chip-outline"
                disabled={disabled || isCartEmpty}
              >
                IC Card
              </TabletButton>

              {/* JPQR Payment */}
              <TabletButton
                size="large"
                variant={getPaymentButtonVariant('jpqr')}
                onPress={() => handlePaymentMethodSelect('jpqr')}
                style={getPaymentButtonStyle('jpqr')}
                icon="qrcode"
                disabled={disabled || isCartEmpty}
              >
                JPQR
              </TabletButton>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Dynamic Content Area */}
      <View style={styles.dynamicContent}>
        {selectedPaymentMethod === 'cash' ? (
          /* Cash Calculator */
          <POSCalculator
            totalAmount={totalAmount}
            paidAmount={paidAmount}
            onPaidAmountChange={handlePaidAmountChange}
            onQuickAmount={handleQuickAmount}
            onExactAmount={handleExactAmount}
            onClear={handleClearAmount}
            disabled={disabled}
          />
        ) : selectedPaymentMethod ? (
          /* Other Payment Method Instructions */
          <Card style={styles.instructionCard} mode="outlined">
            <Card.Content style={styles.instructionContent}>
              <Text style={styles.instructionTitle}>
                {selectedPaymentMethod === 'card' && 'カード決済'}
                {selectedPaymentMethod === 'ic_card' && 'ICカード決済'}
                {selectedPaymentMethod === 'jpqr' && 'JPQR決済'}
              </Text>
              <JapaneseText style={styles.totalDisplay} weight="bold">
                {JAPANESE_TERMS.total}: {formatPrice(totalAmount, true)}
              </JapaneseText>
              <Text style={styles.instructionText}>
                {selectedPaymentMethod === 'card' && 'カード決済端末の準備ができましたら「決済実行」を押してください'}
                {selectedPaymentMethod === 'ic_card' && 'ICカード読み取り準備完了後「決済実行」を押してください'}
                {selectedPaymentMethod === 'jpqr' && 'JPQR読み取り準備完了後「決済実行」を押してください'}
              </Text>
              <TabletButton
                size="large"
                variant="success"
                onPress={handlePaymentComplete}
                style={styles.confirmButton}
                disabled={disabled || isCartEmpty}
                icon="credit-card-check"
                fullWidth
              >
                {selectedPaymentMethod === 'card' && 'カード決済実行'}
                {selectedPaymentMethod === 'ic_card' && 'ICカード決済実行'}
                {selectedPaymentMethod === 'jpqr' && 'JPQR決済実行'}
              </TabletButton>
            </Card.Content>
          </Card>
        ) : (
          /* No Payment Method Selected */
          <Card style={styles.placeholderCard} mode="outlined">
            <Card.Content style={styles.placeholderContent}>
              <JapaneseText style={styles.placeholderText}>
                支払い方法を選択してください
              </JapaneseText>
              <Text style={styles.totalPlaceholder}>
                {JAPANESE_TERMS.total}: {formatPrice(totalAmount, true)}
              </Text>
            </Card.Content>
          </Card>
        )}
      </View>

      {/* Payment Action Buttons */}
      <View style={styles.actionButtons}>
        <TabletButton
          size="large"
          variant="outline"
          onPress={() => {
            setSelectedPaymentMethod(null)
            setPaidAmount('')
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
          }}
          style={styles.clearButton}
          disabled={disabled || !selectedPaymentMethod}
          fullWidth
        >
          クリア
        </TabletButton>
        
        <TabletButton
          size="xl"
          variant="success"
          onPress={handlePaymentComplete}
          style={styles.completeButton}
          disabled={disabled || isCartEmpty || !selectedPaymentMethod || !isPaymentSufficient}
          icon="check"
          fullWidth
        >
          決定
        </TabletButton>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  paymentCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 4,
    marginBottom: SalonXTabletTheme.spacing.md
  },
  paymentTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  discountTab: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    padding: SalonXTabletTheme.spacing.sm,
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(8),
    overflow: 'hidden'
  },
  paymentMethodGrid: {
    gap: SalonXTabletTheme.spacing.sm
  },
  paymentMethodRow: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.sm,
    justifyContent: 'space-between'
  },
  paymentMethodButton: {
    flex: 1,
    minWidth: moderateScale(140),
    marginVertical: 0,
    minHeight: moderateScale(60)
  },
  cashButtonSelected: {
    backgroundColor: '#FF9800', // Orange highlight when Cash selected
    borderColor: '#FF9800'
  },
  selectedButton: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    borderColor: SalonXTabletTheme.colors.primary
  },
  dynamicContent: {
    flex: 1,
    marginBottom: SalonXTabletTheme.spacing.md
  },
  instructionCard: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    justifyContent: 'center'
  },
  instructionContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(40)
  },
  instructionTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.lg,
    textAlign: 'center'
  },
  totalDisplay: {
    fontSize: moderateScale(24),
    color: SalonXTabletTheme.colors.primary,
    marginBottom: SalonXTabletTheme.spacing.lg,
    textAlign: 'center'
  },
  instructionText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(20)
  },
  placeholderCard: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface,
    justifyContent: 'center'
  },
  placeholderContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: moderateScale(60)
  },
  placeholderText: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.md,
    textAlign: 'center'
  },
  totalPlaceholder: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary,
    textAlign: 'center'
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.md
  },
  clearButton: {
    flex: 1,
    marginVertical: 0
  },
  completeButton: {
    flex: 2,
    marginVertical: 0
  },
  confirmButton: {
    marginTop: SalonXTabletTheme.spacing.lg,
    marginVertical: 0
  }
})

export default POSRightPanel