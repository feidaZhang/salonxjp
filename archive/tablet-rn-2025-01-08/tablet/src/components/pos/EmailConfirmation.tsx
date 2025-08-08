/**
 * Email Confirmation Component - Professional Japanese Email Capture
 * 
 * iPad-optimized email confirmation with auto-population from client profiles
 * Features: Japanese input validation, professional UI, cultural compliance
 * Performance targets: <200ms input validation, instant profile lookup
 */

import React, { useState, useEffect, useMemo, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity
} from 'react-native'
import {
  TextInput,
  Button,
  Switch,
  Portal,
  Modal,
  Divider,
  IconButton,
  Chip
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { BlurView } from '@react-native-community/blur'

import { TabletCard } from '../ui/TabletCard'
import { ReceiptService, EmailDeliveryResult } from '../../services/ReceiptService'
import {
  JAPANESE_TERMS,
  formatCustomerName,
  getErrorMessage,
  getSuccessMessage,
  getLoadingMessage,
} from '../../utils/culturalCompliance'

/**
 * Client profile data for email auto-population
 */
interface ClientProfile {
  id: string
  familyName: string
  givenName: string
  email?: string
  phone?: string
  emailOptIn: boolean
  lastEmailSent?: string
}

/**
 * Email confirmation configuration
 */
interface EmailConfirmationConfig {
  autoPopulateFromClient: boolean
  allowEmailEdit: boolean
  requireEmailConsent: boolean
  showReceiptPreview: boolean
  validateEmailFormat: boolean
  autoSend: boolean
}

/**
 * Props for email confirmation component
 */
interface EmailConfirmationProps {
  /**
   * Transaction ID for receipt generation
   */
  transactionId: string
  
  /**
   * Client profile for auto-population
   */
  clientProfile?: ClientProfile
  
  /**
   * Pre-filled email address
   */
  initialEmail?: string
  
  /**
   * Configuration options
   */
  config?: Partial<EmailConfirmationConfig>
  
  /**
   * Whether modal is visible
   */
  visible?: boolean
  
  /**
   * Callback when user closes modal
   */
  onClose?: () => void
  
  /**
   * Callback when email is successfully sent
   */
  onEmailSent?: (result: EmailDeliveryResult) => void
  
  /**
   * Callback when user cancels
   */
  onCancel?: () => void
  
  /**
   * Custom styles
   */
  style?: any
}

/**
 * Default configuration
 */
const defaultConfig: EmailConfirmationConfig = {
  autoPopulateFromClient: true,
  allowEmailEdit: true,
  requireEmailConsent: true,
  showReceiptPreview: false,
  validateEmailFormat: true,
  autoSend: false
}

/**
 * Email validation regex (Japanese-friendly)
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Popular Japanese email domains for suggestions
 */
const JAPANESE_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.co.jp',
  'docomo.ne.jp',
  'au.com',
  'softbank.ne.jp',
  'icloud.com',
  'outlook.jp',
  'hotmail.co.jp'
]

/**
 * Main email confirmation component
 */
export const EmailConfirmation: React.FC<EmailConfirmationProps> = ({
  transactionId,
  clientProfile,
  initialEmail,
  config: userConfig = {},
  visible = true,
  onClose,
  onEmailSent,
  onCancel,
  style
}) => {
  // Merge configuration
  const config = useMemo(() => ({
    ...defaultConfig,
    ...userConfig
  }), [userConfig])

  // State management
  const [email, _setEmail] = useState('')
  const [emailError, _setEmailError] = useState<string | null>(null)
  const [emailConsent, _setEmailConsent] = useState(false)
  const [saveToProfile, _setSaveToProfile] = useState(false)
  const [sending, _setSending] = useState(false)
  const [, _setSent] = useState(false)
  const [, _setDeliveryResult] = useState<EmailDeliveryResult | null>(null)
  const [suggestedDomains, _setSuggestedDomains] = useState<string[]>([])

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const slideAnim = useRef(new Animated.Value(30)).current
  const scaleAnim = useRef(new Animated.Value(0.95)).current

  /**
   * Initialize component state
   */
  useEffect(() => {
    if (visible) {
      // Auto-populate from client profile
      if (config.autoPopulateFromClient && clientProfile?.email) {
        setEmail(clientProfile.email)
        setEmailConsent(clientProfile.emailOptIn)
        setSaveToProfile(false) // Already in profile
      } else if (initialEmail) {
        setEmail(initialEmail)
      }

      // Animate appearance
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        })
      ]).start()
    } else {
      // Reset state when hidden
      setEmail('')
      setEmailError(null)
      setEmailConsent(false)
      setSaveToProfile(false)
      setSending(false)
      setSent(false)
      setDeliveryResult(null)
      setSuggestedDomains([])
    }
  }, [visible, clientProfile, initialEmail, config.autoPopulateFromClient])

  /**
   * Validate email format with Japanese-friendly approach
   */
  const validateEmail = (emailText: string): string | null => {
    if (!emailText.trim()) {
      return 'メールアドレスを入力してください'
    }

    if (!EMAIL_REGEX.test(emailText)) {
      return getErrorMessage('invalid-email')
    }

    return null
  }

  /**
   * Handle email input change with real-time validation
   */
  const handleEmailChange = (text: string) => {
    setEmail(text)
    
    // Real-time validation
    if (config.validateEmailFormat) {
      const error = validateEmail(text)
      setEmailError(error)
    }

    // Generate domain suggestions
    const atIndex = text.indexOf('@')
    if (atIndex > 0 && text.length > atIndex + 1) {
      const domainPart = text.substring(atIndex + 1).toLowerCase()
      const suggestions = JAPANESE_EMAIL_DOMAINS.filter(domain =>
        domain.startsWith(domainPart) && domain !== domainPart
      ).slice(0, 3)
      setSuggestedDomains(suggestions)
    } else {
      setSuggestedDomains([])
    }
  }

  /**
   * Apply domain suggestion
   */
  const applySuggestion = (domain: string) => {
    const atIndex = email.indexOf('@')
    const newEmail = email.substring(0, atIndex + 1) + domain
    setEmail(newEmail)
    setSuggestedDomains([])
    
    // Validate the completed email
    const error = validateEmail(newEmail)
    setEmailError(error)
  }

  /**
   * Send receipt email with professional error handling
   */
  const sendReceiptEmail = async () => {
    const startTime = Date.now()
    
    try {
      setSending(true)
      
      // Final validation
      const emailValidationError = validateEmail(email)
      if (emailValidationError) {
        setEmailError(emailValidationError)
        return
      }

      // Check consent if required
      if (config.requireEmailConsent && !emailConsent) {
        Alert.alert(
          'メール送信の確認',
          'メール送信には同意が必要です。',
          [{ text: 'OK', style: 'default' }]
        )
        return
      }

      // Get customer name for email
      const customerName = clientProfile 
        ? formatCustomerName(clientProfile.familyName, clientProfile.givenName)
        : undefined

      // Send email via service
      const result = await ReceiptService.sendReceiptEmail(
        transactionId,
        email,
        customerName
      )

      setDeliveryResult(result)

      if (result.success) {
        setSent(true)
        
        // Save email to profile if requested
        if (saveToProfile && clientProfile) {
          await saveEmailToClientProfile(clientProfile.id, email)
        }

        // Show success message
        Alert.alert(
          '送信完了',
          getSuccessMessage('receipt-email-sent'),
          [
            {
              text: 'OK',
              onPress: () => {
                if (onEmailSent) {
                  onEmailSent(result)
                }
                if (onClose) {
                  onClose()
                }
              }
            }
          ]
        )
      } else {
        throw new Error(result.error || getErrorMessage('email-delivery'))
      }

      const sendTime = Date.now() - startTime
      console.log(`Email sent in ${sendTime}ms`)

    } catch (error) {
      console.error('Email send failed:', error)
      Alert.alert(
        'エラー',
        error instanceof Error ? error.message : getErrorMessage('email-delivery'),
        [{ text: 'OK', style: 'default' }]
      )
    } finally {
      setSending(false)
    }
  }

  /**
   * Save email to client profile
   */
  const saveEmailToClientProfile = async (clientId: string, emailAddress: string) => {
    try {
      // This would typically call a service to update the client profile
      console.log(`Saving email ${emailAddress} to client ${clientId}`)
      // await ClientService.updateEmail(clientId, emailAddress, emailConsent)
    } catch (error) {
      console.error('Failed to save email to profile:', error)
    }
  }

  /**
   * Handle cancel action
   */
  const handleCancel = () => {
    if (onCancel) {
      onCancel()
    } else if (onClose) {
      onClose()
    }
  }

  /**
   * Check if form is valid for submission
   */
  const isFormValid = useMemo(() => {
    const emailValid = email.trim() && !emailError
    const consentValid = !config.requireEmailConsent || emailConsent
    return emailValid && consentValid && !sending
  }, [email, emailError, emailConsent, config.requireEmailConsent, sending])

  /**
   * Render email input section
   */
  const renderEmailInput = () => (
    <View style={styles.inputSection}>
      <Text style={styles.sectionTitle}>メールアドレス</Text>
      
      <TextInput
        mode="outlined"
        label="メールアドレス"
        value={email}
        onChangeText={handleEmailChange}
        error={!!emailError}
        disabled={!config.allowEmailEdit || sending}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
        style={styles.emailInput}
        contentStyle={styles.emailInputContent}
        left={<TextInput.Icon icon="email" />}
        right={
          email ? (
            <TextInput.Icon
              icon={emailError ? "alert-circle" : "check-circle"}
              iconColor={emailError ? "#D32F2F" : "#4CAF50"}
            />
          ) : undefined
        }
      />
      
      {emailError && (
        <Text style={styles.errorText}>{emailError}</Text>
      )}

      {/* Domain suggestions */}
      {suggestedDomains.length > 0 && (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsLabel}>候補:</Text>
          <View style={styles.suggestions}>
            {suggestedDomains.map((domain) => (
              <Chip
                key={domain}
                mode="outlined"
                onPress={() => applySuggestion(domain)}
                style={styles.suggestionChip}
                textStyle={styles.suggestionText}
              >
                @{domain}
              </Chip>
            ))}
          </View>
        </View>
      )}
    </View>
  )

  /**
   * Render consent and preferences section
   */
  const renderPreferences = () => (
    <View style={styles.preferencesSection}>
      {config.requireEmailConsent && (
        <View style={styles.consentRow}>
          <Switch
            value={emailConsent}
            onValueChange={setEmailConsent}
            disabled={sending}
            color="#2E7D32"
          />
          <TouchableOpacity
            style={styles.consentTextContainer}
            onPress={() => setEmailConsent(!emailConsent)}
            disabled={sending}
          >
            <Text style={styles.consentText}>
              メール送信に同意します
            </Text>
            <Text style={styles.consentSubtext}>
              領収書をメールで送信することに同意いただく必要があります
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {clientProfile && config.allowEmailEdit && (
        <View style={styles.consentRow}>
          <Switch
            value={saveToProfile}
            onValueChange={setSaveToProfile}
            disabled={sending || !!clientProfile.email}
            color="#2E7D32"
          />
          <TouchableOpacity
            style={styles.consentTextContainer}
            onPress={() => setSaveToProfile(!saveToProfile)}
            disabled={sending || !!clientProfile.email}
          >
            <Text style={styles.consentText}>
              {JAPANESE_TERMS.customer}プロフィールに保存
            </Text>
            <Text style={styles.consentSubtext}>
              次回以降の自動入力のため、メールアドレスを保存します
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )

  /**
   * Render action buttons
   */
  const renderActions = () => (
    <View style={styles.actionSection}>
      <Button
        mode="outlined"
        onPress={handleCancel}
        disabled={sending}
        style={[styles.actionButton, styles.cancelButton]}
        labelStyle={styles.actionButtonText}
      >
        キャンセル
      </Button>
      
      <Button
        mode="contained"
        onPress={sendReceiptEmail}
        disabled={!isFormValid}
        loading={sending}
        style={[styles.actionButton, styles.sendButton]}
        labelStyle={styles.actionButtonText}
      >
        {sending ? getLoadingMessage() : 'メール送信'}
      </Button>
    </View>
  )

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleCancel}
        contentContainerStyle={styles.modalContainer}
        dismissable={!sending}
      >
        <BlurView
          style={styles.blurBackground}
          blurType="light"
          blurAmount={10}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardContainer}
          >
            <Animated.View
              style={[
                styles.container,
                {
                  opacity: fadeAnim,
                  transform: [
                    { translateY: slideAnim },
                    { scale: scaleAnim }
                  ]
                },
                style
              ]}
            >
              <TabletCard size="full" elevationLevel="high" style={styles.card}>
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.headerLeft}>
                    <Text style={styles.headerTitle}>メール送信</Text>
                    <Text style={styles.headerSubtitle}>
                      領収書をメールでお送りします
                    </Text>
                  </View>
                  
                  <IconButton
                    icon="close"
                    size={moderateScale(24)}
                    onPress={handleCancel}
                    disabled={sending}
                  />
                </View>

                <Divider />

                {/* Client information */}
                {clientProfile && (
                  <View style={styles.clientSection}>
                    <Text style={styles.clientName}>
                      {formatCustomerName(clientProfile.familyName, clientProfile.givenName)}
                    </Text>
                    {clientProfile.phone && (
                      <Text style={styles.clientPhone}>
                        TEL: {clientProfile.phone}
                      </Text>
                    )}
                  </View>
                )}

                {/* Email input */}
                {renderEmailInput()}

                {/* Preferences */}
                {renderPreferences()}

                {/* Actions */}
                {renderActions()}
              </TabletCard>
            </Animated.View>
          </KeyboardAvoidingView>
        </BlurView>
      </Modal>
    </Portal>
  )
}

/**
 * Styles for email confirmation component
 */
const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    margin: 0,
  },
  blurBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(16),
  },
  keyboardContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  container: {
    width: '100%',
    maxWidth: moderateScale(480),
    maxHeight: '90%',
  },
  card: {
    margin: 0,
    backgroundColor: '#fff',
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(20),
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: moderateScale(24),
    fontWeight: '600',
    color: '#000',
  },
  headerSubtitle: {
    fontSize: moderateScale(16),
    color: '#666',
    marginTop: moderateScale(4),
  },

  // Client section
  clientSection: {
    padding: moderateScale(20),
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  clientName: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#000',
  },
  clientPhone: {
    fontSize: moderateScale(14),
    color: '#666',
    marginTop: moderateScale(4),
  },

  // Input section
  inputSection: {
    padding: moderateScale(20),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#000',
    marginBottom: moderateScale(12),
  },
  emailInput: {
    backgroundColor: '#fff',
  },
  emailInputContent: {
    fontSize: moderateScale(16),
  },
  errorText: {
    fontSize: moderateScale(12),
    color: '#D32F2F',
    marginTop: moderateScale(4),
    marginLeft: moderateScale(16),
  },

  // Suggestions
  suggestionsContainer: {
    marginTop: moderateScale(8),
  },
  suggestionsLabel: {
    fontSize: moderateScale(12),
    color: '#666',
    marginBottom: moderateScale(4),
  },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  suggestionChip: {
    marginRight: moderateScale(8),
    marginBottom: moderateScale(4),
  },
  suggestionText: {
    fontSize: moderateScale(12),
  },

  // Preferences section
  preferencesSection: {
    padding: moderateScale(20),
    paddingTop: moderateScale(8),
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: moderateScale(16),
  },
  consentTextContainer: {
    flex: 1,
    marginLeft: moderateScale(12),
  },
  consentText: {
    fontSize: moderateScale(16),
    fontWeight: '500',
    color: '#000',
  },
  consentSubtext: {
    fontSize: moderateScale(12),
    color: '#666',
    marginTop: moderateScale(2),
    lineHeight: moderateScale(16),
  },

  // Action section
  actionSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(20),
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: moderateScale(8),
    minHeight: moderateScale(44), // iPad touch target
  },
  cancelButton: {
    borderColor: '#666',
  },
  sendButton: {
    backgroundColor: '#2E7D32',
  },
  actionButtonText: {
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
})

export default EmailConfirmation