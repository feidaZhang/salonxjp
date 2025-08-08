/**
 * Transaction Success Modal - Professional Transaction Completion
 * 
 * Shows transaction success with change amount and email receipt options
 * Features: Japanese cultural compliance, iPad optimization, smooth animations
 */

import React, { useState, useEffect, useRef } from 'react'
import {
  View,
  StyleSheet,
  Animated,
  Alert
} from 'react-native'
import {
  Modal,
  Portal,
  Card,
  Text,
  TextInput,
  IconButton,
  Switch,
  Divider
} from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { formatPrice, JAPANESE_TERMS, formatCustomerName } from '../../utils/culturalCompliance'
import { TabletButton } from '../ui/TabletButton'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

// Payment method display names
const PAYMENT_METHOD_NAMES = {
  cash: '現金',
  card: 'カード',
  ic_card: 'ICカード',
  jpqr: 'JPQR'
} as const

export type PaymentMethod = keyof typeof PAYMENT_METHOD_NAMES

// Client profile for email auto-population
interface ClientProfile {
  id: string
  familyName: string
  givenName: string
  email?: string
}

// Transaction details
interface TransactionDetails {
  id: string
  totalAmount: number
  paymentMethod: PaymentMethod
  paidAmount?: number
  changeAmount?: number
  items: Array<{
    name: string
    quantity: number
    price: number
  }>
}

interface TransactionSuccessModalProps {
  visible: boolean
  onDismiss: () => void
  transactionDetails: TransactionDetails
  clientProfile?: ClientProfile
  onEmailSent?: () => void
  onComplete: () => void
}

export const TransactionSuccessModal: React.FC<TransactionSuccessModalProps> = ({
  visible,
  onDismiss,
  transactionDetails,
  clientProfile,
  onEmailSent,
  onComplete
}) => {
  // State management
  const [showEmailForm, setShowEmailForm] = useState(false)
  const [email, setEmail] = useState('')
  const [emailValid, setEmailValid] = useState(false)
  const [sendingEmail, setSendingEmail] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  // Animation refs
  const scaleAnim = useRef(new Animated.Value(0.9)).current
  const opacityAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(20)).current

  // Initialize modal when visible
  useEffect(() => {
    if (visible) {
      // Auto-populate email from client profile
      if (clientProfile?.email) {
        setEmail(clientProfile.email)
        setEmailValid(true)
      } else {
        setEmail('')
        setEmailValid(false)
      }
      
      setShowEmailForm(false)
      setEmailSent(false)
      
      // Animate entrance
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start()

      // Success haptic feedback
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } else {
      // Reset animations
      opacityAnim.setValue(0)
      scaleAnim.setValue(0.9)
      slideAnim.setValue(20)
    }
  }, [visible, clientProfile])

  // Email validation
  const validateEmail = (emailText: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    const isValid = emailRegex.test(emailText.trim())
    setEmailValid(isValid)
    return isValid
  }

  // Handle email input change
  const handleEmailChange = (text: string) => {
    setEmail(text)
    validateEmail(text)
  }

  // Send email receipt
  const handleSendEmail = async () => {
    if (!email.trim() || !emailValid) {
      Alert.alert('エラー', 'メールアドレスを正しく入力してください')
      return
    }

    setSendingEmail(true)

    try {
      // Simulate email sending (in real app, would call ReceiptService)
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setEmailSent(true)
      setSendingEmail(false)
      
      // Show success message
      Alert.alert(
        '送信完了',
        'レシートをメールで送信しました',
        [{ 
          text: 'OK', 
          onPress: () => {
            if (onEmailSent) onEmailSent()
          }
        }]
      )
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    } catch (error) {
      setSendingEmail(false)
      Alert.alert('エラー', 'メール送信に失敗しました。後でお試しください。')
    }
  }

  // Handle modal completion
  const handleComplete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    onComplete()
  }

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
        dismissable={false}
      >
        <Animated.View
          style={[
            styles.container,
            {
              opacity: opacityAnim,
              transform: [
                { scale: scaleAnim },
                { translateY: slideAnim }
              ]
            }
          ]}
        >
          <Card style={styles.card} mode="elevated">
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <IconButton 
                  icon="check-circle" 
                  size={moderateScale(40)} 
                  iconColor={SalonXTabletTheme.colors.success}
                />
                <JapaneseText style={styles.successTitle} weight="bold">
                  決済完了
                </JapaneseText>
                <Text style={styles.successSubtitle}>
                  お会計が正常に処理されました
                </Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            {/* Transaction Summary */}
            <View style={styles.summarySection}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>決済方法:</Text>
                <JapaneseText style={styles.summaryValue} weight="medium">
                  {PAYMENT_METHOD_NAMES[transactionDetails.paymentMethod]}
                </JapaneseText>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>合計金額:</Text>
                <JapaneseText style={styles.summaryValue} weight="bold">
                  {formatPrice(transactionDetails.totalAmount, true)}
                </JapaneseText>
              </View>

              {transactionDetails.paidAmount && (
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>お預かり:</Text>
                  <JapaneseText style={styles.summaryValue} weight="medium">
                    {formatPrice(transactionDetails.paidAmount, true)}
                  </JapaneseText>
                </View>
              )}

              {transactionDetails.changeAmount && transactionDetails.changeAmount > 0 && (
                <View style={[styles.summaryRow, styles.changeRow]}>
                  <Text style={[styles.summaryLabel, styles.changeLabel]}>お釣り:</Text>
                  <JapaneseText style={[styles.summaryValue, styles.changeAmount]} weight="bold">
                    {formatPrice(transactionDetails.changeAmount, true)}
                  </JapaneseText>
                </View>
              )}
            </View>

            {/* Client Information */}
            {clientProfile && (
              <>
                <Divider style={styles.divider} />
                <View style={styles.clientSection}>
                  <Text style={styles.sectionTitle}>お客様情報</Text>
                  <JapaneseText style={styles.clientName} weight="medium">
                    {formatCustomerName(clientProfile.familyName, clientProfile.givenName)}
                  </JapaneseText>
                </View>
              </>
            )}

            {/* Email Receipt Section */}
            <Divider style={styles.divider} />
            <View style={styles.emailSection}>
              <View style={styles.emailHeader}>
                <Text style={styles.sectionTitle}>メール送信</Text>
                <Switch
                  value={showEmailForm}
                  onValueChange={setShowEmailForm}
                  disabled={emailSent}
                  color={SalonXTabletTheme.colors.primary}
                />
              </View>

              {showEmailForm && !emailSent && (
                <View style={styles.emailForm}>
                  <TextInput
                    mode="outlined"
                    label="メールアドレス"
                    value={email}
                    onChangeText={handleEmailChange}
                    placeholder="example@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.emailInput}
                    left={<TextInput.Icon icon="email" />}
                    right={
                      <TextInput.Icon
                        icon={emailValid ? "check-circle" : "alert-circle"}
                        iconColor={emailValid ? SalonXTabletTheme.colors.success : SalonXTabletTheme.colors.error}
                      />
                    }
                    error={email.length > 0 && !emailValid}
                  />

                  <TabletButton
                    size="large"
                    variant="primary"
                    onPress={handleSendEmail}
                    disabled={!emailValid || sendingEmail}
                    loading={sendingEmail}
                    icon="email-send"
                    style={styles.sendButton}
                    fullWidth
                  >
                    レシートを送信
                  </TabletButton>
                </View>
              )}

              {emailSent && (
                <View style={styles.emailSentSection}>
                  <IconButton 
                    icon="check-circle" 
                    size={moderateScale(24)} 
                    iconColor={SalonXTabletTheme.colors.success}
                  />
                  <Text style={styles.emailSentText}>
                    レシートを送信しました
                  </Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionSection}>
              <TabletButton
                size="xl"
                variant="success"
                onPress={handleComplete}
                icon="check"
                style={styles.completeButton}
                fullWidth
              >
                完了
              </TabletButton>
            </View>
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
    padding: moderateScale(20),
  },
  container: {
    width: '100%',
    maxWidth: moderateScale(520),
    maxHeight: '90%',
  },
  card: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 8,
  },

  // Header
  header: {
    padding: moderateScale(24),
    alignItems: 'center',
  },
  headerContent: {
    alignItems: 'center',
  },
  successTitle: {
    fontSize: moderateScale(28),
    color: SalonXTabletTheme.colors.onSurface,
    marginTop: moderateScale(8),
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginTop: moderateScale(4),
    textAlign: 'center',
  },

  // Divider
  divider: {
    backgroundColor: SalonXTabletTheme.colors.outline,
  },

  // Summary Section
  summarySection: {
    padding: moderateScale(24),
    gap: moderateScale(12),
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
  },
  summaryValue: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
  },
  changeRow: {
    backgroundColor: SalonXTabletTheme.colors.successContainer,
    padding: moderateScale(12),
    borderRadius: moderateScale(8),
    marginTop: moderateScale(8),
  },
  changeLabel: {
    color: SalonXTabletTheme.colors.onSuccessContainer,
    fontWeight: '600',
  },
  changeAmount: {
    fontSize: moderateScale(20),
    color: SalonXTabletTheme.colors.onSuccessContainer,
  },

  // Client Section
  clientSection: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8),
  },
  clientName: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.primary,
  },

  // Email Section
  emailSection: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16),
  },
  emailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(16),
  },
  emailForm: {
    gap: moderateScale(16),
  },
  emailInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
  },
  sendButton: {
    marginVertical: 0,
  },
  emailSentSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.successContainer,
    borderRadius: moderateScale(8),
  },
  emailSentText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSuccessContainer,
    fontWeight: '500',
    marginLeft: moderateScale(8),
  },

  // Action Section
  actionSection: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16),
  },
  completeButton: {
    marginVertical: 0,
    minHeight: moderateScale(56),
  },
})

export default TransactionSuccessModal