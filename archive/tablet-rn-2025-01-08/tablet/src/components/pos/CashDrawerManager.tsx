/**
 * Cash Drawer Manager - iPad POS Integration
 * Handles cash drawer open/close with PIN security
 */

import React, { useState, useCallback, useRef } from 'react'
import {
  View,
  StyleSheet,
  Alert,
  Vibration,
  Animated
} from 'react-native'
import {
  Modal,
  Portal,
  Card,
  Text,
  HelperText
} from 'react-native-paper'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { getErrorMessage } from '../../utils/culturalCompliance'
import { TabletButton } from '../ui/TabletButton'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

interface CashDrawerManagerProps {
  visible: boolean
  onDismiss: () => void
  onDrawerOpened: () => void
  operationType: 'open' | 'manual_open' | 'end_of_day'
  requiredPin?: string // In real app, would come from secure storage
}

// Default PIN for demo (in production, would be encrypted and stored securely)
const DEFAULT_MANAGER_PIN = '1234'

// Number pad layout for PIN entry
const NUMBER_PAD = [
  ['1', '2', '3'],
  ['4', '5', '6'], 
  ['7', '8', '9'],
  ['', '0', '⌫']
]

export const CashDrawerManager: React.FC<CashDrawerManagerProps> = ({
  visible,
  onDismiss,
  onDrawerOpened,
  operationType,
  requiredPin = DEFAULT_MANAGER_PIN
}) => {
  // State management
  const [pin, _setPin] = useState('')
  const [isProcessing, _setIsProcessing] = useState(false)
  const [attempts, _setAttempts] = useState(0)
  const [isLocked, _setIsLocked] = useState(false)

  // Animation refs
  const shakeAnim = useRef(new Animated.Value(0)).current
  const scaleAnim = useRef(new Animated.Value(1)).current

  // Maximum PIN attempts before lockout
  const MAX_ATTEMPTS = 3
  const LOCKOUT_DURATION = 30000 // 30 seconds

  // Get operation title and description
  const getOperationInfo = useCallback(() => {
    switch (operationType) {
      case 'open':
        return {
          title: 'キャッシュドロワーを開く',
          description: '決済処理のためキャッシュドロワーを開きます'
        }
      case 'manual_open':
        return {
          title: '手動でドロワーを開く',
          description: '釣り銭補充やメンテナンスのため手動で開きます'
        }
      case 'end_of_day':
        return {
          title: '営業終了処理',
          description: '売上集計とキャッシュドロワーの確認を行います'
        }
      default:
        return {
          title: 'キャッシュドロワー操作',
          description: 'ドロワー操作を実行します'
        }
    }
  }, [operationType])

  // Handle number pad input
  const handleNumberPress = useCallback((value: string) => {
    if (isLocked || isProcessing) return

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

    if (value === '⌫') {
      // Backspace
      setPin(prev => prev.slice(0, -1))
    } else if (value !== '' && pin.length < 6) {
      // Add digit (max 6 digits)
      setPin(prev => prev + value)
    }
  }, [pin, isLocked, isProcessing])

  // Animate shake for wrong PIN
  const animateWrongPin = useCallback(() => {
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shakeAnim, {
        toValue: -10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shakeAnim, {
        toValue: 10,
        duration: 50,
        useNativeDriver: true
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true
      })
    ]).start()
  }, [shakeAnim])

  // Handle PIN verification
  const handleVerifyPin = useCallback(async () => {
    if (pin.length < 4) {
      Alert.alert('エラー', 'PINは4桁以上で入力してください')
      return
    }

    try {
      setIsProcessing(true)

      // Simulate PIN verification delay
      await new Promise(resolve => setTimeout(resolve, 500))

      if (pin === requiredPin) {
        // Correct PIN
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy)
        
        // Simulate cash drawer opening
        onDrawerOpened()
        
        Alert.alert(
          '成功',
          'キャッシュドロワーが開きました',
          [
            {
              text: 'OK',
              onPress: () => {
                setPin('')
                setAttempts(0)
                onDismiss()
              }
            }
          ]
        )
      } else {
        // Wrong PIN
        const newAttempts = attempts + 1
        setAttempts(newAttempts)
        
        animateWrongPin()
        Vibration.vibrate([0, 100, 100, 100])
        
        if (newAttempts >= MAX_ATTEMPTS) {
          // Lock out after max attempts
          setIsLocked(true)
          setPin('')
          
          Alert.alert(
            'アクセス拒否',
            `PINの入力に${MAX_ATTEMPTS}回失敗しました。\n${LOCKOUT_DURATION / 1000}秒間ロックされます。`,
            [{ text: 'OK' }]
          )
          
          // Auto unlock after lockout duration
          setTimeout(() => {
            setIsLocked(false)
            setAttempts(0)
          }, LOCKOUT_DURATION)
        } else {
          setPin('')
          Alert.alert(
            'PINエラー',
            `PINが正しくありません。\n残り試行回数: ${MAX_ATTEMPTS - newAttempts}回`
          )
        }
      }
    } catch (error) {
      Alert.alert('エラー', getErrorMessage('generic'))
    } finally {
      setIsProcessing(false)
    }
  }, [pin, requiredPin, attempts, animateWrongPin, onDrawerOpened, onDismiss])

  // Handle cancel
  const handleCancel = useCallback(() => {
    setPin('')
    setAttempts(0)
    onDismiss()
  }, [onDismiss])

  // Reset state when modal opens
  React.useEffect(() => {
    if (visible) {
      setPin('')
      setIsProcessing(false)
    }
  }, [visible])

  const operationInfo = getOperationInfo()

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleCancel}
        contentContainerStyle={styles.modalContainer}
        dismissable={!isProcessing && !isLocked}
      >
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [
                { translateX: shakeAnim },
                { scale: scaleAnim }
              ]
            }
          ]}
        >
          <Card style={styles.pinCard} mode="elevated">
            {/* Header */}
            <Card.Title
              title={operationInfo.title}
              titleStyle={styles.modalTitle}
              subtitle={operationInfo.description}
              subtitleStyle={styles.modalSubtitle}
            />

            <Card.Content>
              {/* Status Messages */}
              {isLocked && (
                <Card style={styles.statusCard} mode="outlined">
                  <Card.Content>
                    <Text style={styles.lockoutText}>
                      🔒 アクセスがロックされています
                    </Text>
                    <Text style={styles.lockoutSubtext}>
                      しばらく待ってから再試行してください
                    </Text>
                  </Card.Content>
                </Card>
              )}

              {attempts > 0 && !isLocked && (
                <HelperText type="error" style={styles.errorText}>
                  PINが正しくありません (試行回数: {attempts}/{MAX_ATTEMPTS})
                </HelperText>
              )}

              {/* PIN Display */}
              <View style={styles.pinSection}>
                <Text style={styles.pinLabel}>管理者PIN</Text>
                <View style={styles.pinDisplay}>
                  {[...Array(6)].map((_, index) => (
                    <View
                      key={index}
                      style={[
                        styles.pinDot,
                        index < pin.length && styles.pinDotFilled,
                        isLocked && styles.pinDotLocked
                      ]}
                    />
                  ))}
                </View>
              </View>

              {/* Number Pad */}
              <View style={styles.numberPad}>
                {NUMBER_PAD.map((row, rowIndex) => (
                  <View key={rowIndex} style={styles.numberRow}>
                    {row.map((number, colIndex) => (
                      <TabletButton
                        key={`${rowIndex}-${colIndex}`}
                        size="large"
                        variant={number === '⌫' ? 'outline' : 'secondary'}
                        onPress={() => handleNumberPress(number)}
                        style={[
                          styles.numberButton,
                          number === '' && styles.emptyButton
                        ]}
                        disabled={isLocked || isProcessing || number === ''}
                      >
                        {number}
                      </TabletButton>
                    ))}
                  </View>
                ))}
              </View>

              {/* Action Buttons */}
              <View style={styles.actionButtons}>
                <TabletButton
                  size="large"
                  variant="outline"
                  onPress={handleCancel}
                  style={styles.cancelButton}
                  disabled={isProcessing}
                  fullWidth
                >
                  キャンセル
                </TabletButton>
                <TabletButton
                  size="large"
                  variant="success"
                  onPress={handleVerifyPin}
                  style={styles.verifyButton}
                  disabled={pin.length < 4 || isLocked || isProcessing}
                  loading={isProcessing}
                  icon="key"
                  fullWidth
                >
                  認証してドロワーを開く
                </TabletButton>
              </View>
            </Card.Content>
          </Card>
        </Animated.View>
      </Modal>
    </Portal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: SalonXTabletTheme.spacing.lg
  },
  modalContent: {
    width: '100%',
    maxWidth: moderateScale(500)
  },
  pinCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: SalonXTabletTheme.salon.elevation.modal
  },
  modalTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  modalSubtitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  statusCard: {
    marginBottom: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  lockoutText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onErrorContainer,
    textAlign: 'center'
  },
  lockoutSubtext: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onErrorContainer,
    textAlign: 'center',
    marginTop: 4
  },
  errorText: {
    textAlign: 'center',
    marginBottom: SalonXTabletTheme.spacing.md
  },
  pinSection: {
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  pinLabel: {
    fontSize: moderateScale(16),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.md
  },
  pinDisplay: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.md
  },
  pinDot: {
    width: moderateScale(16),
    height: moderateScale(16),
    borderRadius: moderateScale(8),
    borderWidth: 2,
    borderColor: SalonXTabletTheme.colors.outline,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  pinDotFilled: {
    backgroundColor: SalonXTabletTheme.colors.primary,
    borderColor: SalonXTabletTheme.colors.primary
  },
  pinDotLocked: {
    backgroundColor: SalonXTabletTheme.colors.error,
    borderColor: SalonXTabletTheme.colors.error
  },
  numberPad: {
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SalonXTabletTheme.spacing.sm,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  numberButton: {
    width: moderateScale(80),
    height: moderateScale(60),
    marginVertical: 0
  },
  emptyButton: {
    opacity: 0,
    pointerEvents: 'none'
  },
  actionButtons: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.md
  },
  cancelButton: {
    flex: 1,
    marginVertical: 0
  },
  verifyButton: {
    flex: 2,
    marginVertical: 0
  }
})

export default CashDrawerManager