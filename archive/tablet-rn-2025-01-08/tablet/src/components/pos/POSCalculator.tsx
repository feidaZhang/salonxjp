/**
 * POS Calculator - Dynamic calculator for Cash payment
 * Integrated into right panel when Cash payment method is selected
 * Optimized for Japanese currency input with 60fps performance
 */

import React, { useCallback, useMemo } from 'react'
import { 
  View, 
  StyleSheet,
  Text
} from 'react-native'
import { Card, TextInput } from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { formatPrice } from '../../utils/culturalCompliance'
import { TabletButton } from '../ui/TabletButton'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

// Quick amount buttons for common cash denominations
const QUICK_AMOUNTS = [1000, 2000, 5000, 10000]

// Component props
interface POSCalculatorProps {
  totalAmount: number
  paidAmount: string
  onPaidAmountChange: (amount: string) => void
  onQuickAmount: (amount: number) => void
  onExactAmount: () => void
  onClear: () => void
  disabled?: boolean
}

export const POSCalculator: React.FC<POSCalculatorProps> = ({
  totalAmount,
  paidAmount,
  onPaidAmountChange,
  onQuickAmount,
  onExactAmount,
  onClear,
  disabled = false
}) => {
  // Parse paid amount as number with performance monitoring
  const paidNumber = useMemo(() => {
    const parsed = parseInt(paidAmount.replace(/[^\d]/g, ''))
    return isNaN(parsed) ? 0 : parsed
  }, [paidAmount])

  // Calculate change amount
  const changeAmount = useMemo(() => {
    return Math.max(0, paidNumber - totalAmount)
  }, [paidNumber, totalAmount])

  // Check if payment is sufficient
  const isPaymentSufficient = useMemo(() => {
    return paidNumber >= totalAmount
  }, [paidNumber, totalAmount])

  // Format input as Japanese currency
  const formatInputAmount = useCallback((value: string) => {
    const numbers = value.replace(/[^\d]/g, '')
    if (numbers === '') return ''
    
    const num = parseInt(numbers)
    return new Intl.NumberFormat('ja-JP').format(num)
  }, [])

  // Handle amount input change
  const handleAmountChange = useCallback((text: string) => {
    if (disabled) return
    
    const formatted = formatInputAmount(text)
    onPaidAmountChange(formatted)
  }, [formatInputAmount, onPaidAmountChange, disabled])

  // Handle number pad input
  const handleNumberInput = useCallback((digit: string) => {
    if (disabled) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    
    if (digit === '00') {
      const newAmount = paidAmount + '00'
      handleAmountChange(newAmount)
    } else if (digit === 'C') {
      onClear()
    } else {
      const newAmount = paidAmount + digit
      handleAmountChange(newAmount)
    }
  }, [paidAmount, handleAmountChange, onClear, disabled])

  // Handle quick amount selection
  const handleQuickAmount = useCallback((amount: number) => {
    if (disabled) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onQuickAmount(amount)
  }, [onQuickAmount, disabled])

  // Handle exact amount
  const handleExactAmount = useCallback(() => {
    if (disabled) return
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onExactAmount()
  }, [onExactAmount, disabled])

  return (
    <View style={styles.container}>
      {/* Amount Input Display */}
      <Card style={styles.displayCard} mode="outlined">
        <Card.Content style={styles.displayContent}>
          <Text style={styles.displayLabel}>お預かり金額</Text>
          <TextInput
            mode="outlined"
            value={paidAmount ? `¥${paidAmount}` : '¥0'}
            onChangeText={handleAmountChange}
            placeholder="¥0"
            keyboardType="numeric"
            style={styles.amountDisplay}
            contentStyle={styles.amountDisplayContent}
            disabled={disabled}
            left={<TextInput.Icon icon="currency-jpy" />}
            editable={false} // Only allow input via number pad
          />
        </Card.Content>
      </Card>

      {/* Quick Amount Buttons */}
      <View style={styles.quickAmountSection}>
        <View style={styles.quickAmountGrid}>
          {QUICK_AMOUNTS.map((amount) => (
            <TabletButton
              key={amount}
              size="medium"
              variant="outline"
              onPress={() => handleQuickAmount(amount)}
              style={styles.quickAmountButton}
              disabled={disabled}
            >
              ¥{new Intl.NumberFormat('ja-JP').format(amount)}
            </TabletButton>
          ))}
          <TabletButton
            size="medium"
            variant="secondary"
            onPress={handleExactAmount}
            style={styles.quickAmountButton}
            disabled={disabled}
          >
            ちょうど
          </TabletButton>
        </View>
      </View>

      {/* Number Pad */}
      <View style={styles.numberPadSection}>
        <View style={styles.numberPadGrid}>
          {/* Row 1 */}
          <View style={styles.numberPadRow}>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('1')}
              style={styles.numberButton}
              disabled={disabled}
            >
              1
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('2')}
              style={styles.numberButton}
              disabled={disabled}
            >
              2
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('3')}
              style={styles.numberButton}
              disabled={disabled}
            >
              3
            </TabletButton>
          </View>

          {/* Row 2 */}
          <View style={styles.numberPadRow}>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('4')}
              style={styles.numberButton}
              disabled={disabled}
            >
              4
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('5')}
              style={styles.numberButton}
              disabled={disabled}
            >
              5
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('6')}
              style={styles.numberButton}
              disabled={disabled}
            >
              6
            </TabletButton>
          </View>

          {/* Row 3 */}
          <View style={styles.numberPadRow}>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('7')}
              style={styles.numberButton}
              disabled={disabled}
            >
              7
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('8')}
              style={styles.numberButton}
              disabled={disabled}
            >
              8
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('9')}
              style={styles.numberButton}
              disabled={disabled}
            >
              9
            </TabletButton>
          </View>

          {/* Row 4 */}
          <View style={styles.numberPadRow}>
            <TabletButton
              size="large"
              variant="warning"
              onPress={() => handleNumberInput('C')}
              style={styles.numberButton}
              disabled={disabled}
            >
              C
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('0')}
              style={styles.numberButton}
              disabled={disabled}
            >
              0
            </TabletButton>
            <TabletButton
              size="large"
              variant="outline"
              onPress={() => handleNumberInput('00')}
              style={styles.numberButton}
              disabled={disabled}
            >
              00
            </TabletButton>
          </View>
        </View>
      </View>

      {/* Change Calculation Display */}
      <Card style={styles.changeCard} mode="outlined">
        <Card.Content style={styles.changeContent}>
          <View style={styles.changeRow}>
            <Text style={styles.changeLabel}>お釣り:</Text>
            <JapaneseText style={[
              styles.changeAmount,
              isPaymentSufficient ? styles.validChange : styles.invalidChange
            ]} weight="bold">
              {formatPrice(changeAmount, true)}
            </JapaneseText>
          </View>
          {!isPaymentSufficient && paidNumber > 0 && (
            <Text style={styles.insufficientText}>
              金額が不足しています (不足: {formatPrice(totalAmount - paidNumber, true)})
            </Text>
          )}
        </Card.Content>
      </Card>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background
  },
  displayCard: {
    marginBottom: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 2
  },
  displayContent: {
    padding: SalonXTabletTheme.spacing.md
  },
  displayLabel: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  amountDisplay: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  amountDisplayContent: {
    fontSize: moderateScale(24),
    fontWeight: '600',
    textAlign: 'right',
    color: SalonXTabletTheme.colors.primary
  },
  quickAmountSection: {
    marginBottom: SalonXTabletTheme.spacing.md
  },
  quickAmountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SalonXTabletTheme.spacing.sm
  },
  quickAmountButton: {
    flex: 1,
    minWidth: moderateScale(100),
    marginVertical: 0
  },
  numberPadSection: {
    flex: 1,
    marginBottom: SalonXTabletTheme.spacing.md
  },
  numberPadGrid: {
    flex: 1,
    justifyContent: 'space-evenly'
  },
  numberPadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  numberButton: {
    flex: 1,
    marginHorizontal: SalonXTabletTheme.spacing.xs,
    minHeight: moderateScale(60),
    justifyContent: 'center'
  },
  changeCard: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    elevation: 2
  },
  changeContent: {
    padding: SalonXTabletTheme.spacing.md
  },
  changeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  changeLabel: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    fontWeight: '500'
  },
  changeAmount: {
    fontSize: moderateScale(20)
  },
  validChange: {
    color: '#4CAF50', // Bright GREEN for change amount
    fontSize: moderateScale(24)
  },
  invalidChange: {
    color: SalonXTabletTheme.colors.error,
    fontSize: moderateScale(20)
  },
  insufficientText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.error,
    marginTop: SalonXTabletTheme.spacing.sm,
    textAlign: 'center',
    fontStyle: 'italic'
  }
})

export default POSCalculator