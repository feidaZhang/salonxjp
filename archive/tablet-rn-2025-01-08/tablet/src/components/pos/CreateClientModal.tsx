/**
 * CreateClientModal - Enhanced Client Creation for POS
 * 
 * Matches the epic3-crm-new-customer.png screenshot with:
 * - 名前(日本語) - required field with proper validation
 * - 名前(英語) - optional field for international customers
 * - 電話番号 - required field with XXX-XXXX-XXXX formatting
 * - メールアドレス - optional with proper validation
 * - LINE ID - optional with @ prefix validation
 * - Professional UI matching design mockup
 * - Cultural compliance with お客様 terminology
 * - Proper validation and Japanese error messages
 * 
 * Technical Implementation:
 * - Auto-clear form after successful submission
 * - Real-time validation with Japanese messages
 * - Proper phone number formatting as user types
 * - LINE ID auto-prefix with @ symbol
 * - Professional naming conventions throughout
 * - Zero tolerance for cultural violations
 */

import React, { useState, useRef, useCallback, useEffect } from 'react'
import { 
  View, 
  StyleSheet, 
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Dimensions
} from 'react-native'
import { 
  Modal, 
  Text, 
  TextInput, 
  Card,
  Button,
  Snackbar,
  ActivityIndicator,
  Divider,
  IconButton,
  Portal,
  HelperText
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'

// Theme and utilities
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { 
  JAPANESE_TERMS, 
  formatJapanesePhone, 
  getErrorMessage,
  getSuccessMessage,
  validateJapaneseCompliance
} from '../../utils/culturalCompliance'

// Hooks and services
import { useCreateClient } from '../../hooks/useClients'

// Types
import type {
  BusinessClient,
  ClientFormData
} from '@salonx/shared-types'

// Screen dimensions
const { width, height } = Dimensions.get('window')
const isLandscape = width > height

// ============================================
// INTERFACES & TYPES
// ============================================

export interface CreateClientModalProps {
  visible: boolean
  onDismiss: () => void
  onSuccess: (client: BusinessClient) => void
  prefillPhone?: string
  title?: string
}

interface FormData {
  japaneseName: string
  englishName: string
  phoneNumber: string
  emailAddress: string
  lineId: string
}

interface FormErrors {
  japaneseName?: string
  phoneNumber?: string
  emailAddress?: string
  lineId?: string
  general?: string
}

// ============================================
// MAIN COMPONENT
// ============================================

const CreateClientModal: React.FC<CreateClientModalProps> = ({
  visible,
  onDismiss,
  onSuccess,
  prefillPhone = '',
  title = `新規${JAPANESE_TERMS.customer}登録`
}) => {
  // ============================================
  // STATE MANAGEMENT
  // ============================================

  const [formData, setFormData] = useState<FormData>({
    japaneseName: '',
    englishName: '',
    phoneNumber: prefillPhone,
    emailAddress: '',
    lineId: ''
  })
  
  const [errors, setErrors] = useState<FormErrors>({})
  const [showError, setShowError] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showSuccess, setShowSuccess] = useState(false)

  // Refs for form focus management
  const englishNameRef = useRef<any>(null)
  const phoneNumberRef = useRef<any>(null)
  const emailAddressRef = useRef<any>(null)
  const lineIdRef = useRef<any>(null)

  // Create client mutation
  const createClientMutation = useCreateClient()

  // ============================================
  // FORM HANDLERS
  // ============================================

  const resetForm = useCallback(() => {
    setFormData({
      japaneseName: '',
      englishName: '',
      phoneNumber: prefillPhone,
      emailAddress: '',
      lineId: ''
    })
    setErrors({})
    setErrorMessage('')
    setShowError(false)
    setShowSuccess(false)
  }, [prefillPhone])

  const updateFormData = useCallback((field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    
    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
    
    // Clear general error when user makes changes
    if (errors.general) {
      setErrors(prev => ({ ...prev, general: undefined }))
    }
  }, [errors])

  const handlePhoneNumberChange = useCallback((text: string) => {
    // Remove all non-numeric characters first
    const cleaned = text.replace(/\D/g, '')
    
    // Format as user types (XXX-XXXX-XXXX)
    let formatted = cleaned
    if (cleaned.length >= 3) {
      formatted = cleaned.slice(0, 3)
      if (cleaned.length >= 7) {
        formatted += `-${cleaned.slice(3, 7)}`
        if (cleaned.length >= 11) {
          formatted += `-${cleaned.slice(7, 11)}`
        } else if (cleaned.length > 7) {
          formatted += `-${cleaned.slice(7)}`
        }
      } else if (cleaned.length > 3) {
        formatted += `-${cleaned.slice(3)}`
      }
    }
    
    updateFormData('phoneNumber', formatted)
  }, [updateFormData])

  const handleLineIdChange = useCallback((text: string) => {
    // Ensure LINE ID starts with @
    let lineId = text
    if (lineId && !lineId.startsWith('@')) {
      lineId = '@' + lineId.replace(/^@+/, '') // Remove existing @ symbols and add one
    }
    updateFormData('lineId', lineId)
  }, [updateFormData])

  // ============================================
  // VALIDATION
  // ============================================

  const validateForm = useCallback((): boolean => {
    const newErrors: FormErrors = {}

    // Japanese name is required (名前(日本語))
    if (!formData.japaneseName.trim()) {
      newErrors.japaneseName = 'お名前（日本語）を入力してください'
    } else {
      // Validate cultural compliance
      const violations = validateJapaneseCompliance(formData.japaneseName)
      if (violations.length > 0) {
        newErrors.japaneseName = '適切な日本語のお名前を入力してください'
      }
    }

    // Phone number is required (電話番号)
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = '電話番号を入力してください'
    } else {
      const phoneDigits = formData.phoneNumber.replace(/\D/g, '')
      if (phoneDigits.length !== 10 && phoneDigits.length !== 11) {
        newErrors.phoneNumber = '正しい電話番号の形式で入力してください（例: 090-1234-5678）'
      }
    }

    // Email validation (optional but must be valid if provided)
    if (formData.emailAddress.trim()) {
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailPattern.test(formData.emailAddress.trim())) {
        newErrors.emailAddress = '正しいメールアドレスの形式で入力してください'
      }
    }

    // LINE ID validation (optional but must be valid if provided)
    if (formData.lineId.trim()) {
      const lineIdPattern = /^@[a-zA-Z0-9._-]+$/
      if (!lineIdPattern.test(formData.lineId.trim())) {
        newErrors.lineId = '正しいLINE IDの形式で入力してください（@から始まる英数字）'
      }
      if (formData.lineId.length < 2) {
        newErrors.lineId = 'LINE IDは@の後に1文字以上入力してください'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }, [formData])

  // ============================================
  // FORM SUBMISSION
  // ============================================

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) {
      setErrorMessage('入力内容をご確認ください')
      setShowError(true)
      return
    }

    try {
      // Split Japanese name into family name and given name
      const nameParts = formData.japaneseName.trim().split(/\s+/)
      const familyName = nameParts[0] || ''
      const givenName = nameParts.slice(1).join(' ') || ''

      // Ensure we have both family and given names
      if (!familyName || !givenName) {
        setErrors({ japaneseName: 'お名前は姓と名の両方を入力してください（例: 田中 太郎）' })
        setErrorMessage('お名前は姓と名の両方を入力してください')
        setShowError(true)
        return
      }

      const clientData: ClientFormData = {
        familyName,
        givenName,
        nameRomaji: formData.englishName.trim() || undefined,
        phone: formData.phoneNumber.trim(),
        email: formData.emailAddress.trim() || undefined,
        lineId: formData.lineId.trim() || undefined,
        isWalkIn: false
      }

      const result = await createClientMutation.mutateAsync(clientData)
      
      if (result.success && result.data) {
        setShowSuccess(true)
        onSuccess(result.data)
        setTimeout(() => {
          resetForm()
          onDismiss()
        }, 1500)
      } else {
        throw new Error(result.error?.message || `${JAPANESE_TERMS.customer}の登録に失敗しました`)
      }
    } catch (error) {
      console.error('Client creation failed:', error)
      const message = error instanceof Error ? error.message : JAPANESE_TERMS.genericError
      setErrorMessage(message)
      setShowError(true)
    }
  }, [validateForm, formData, createClientMutation, onSuccess, onDismiss, resetForm])

  const handleCancel = useCallback(() => {
    resetForm()
    onDismiss()
  }, [resetForm, onDismiss])

  // ============================================
  // EFFECTS
  // ============================================

  useEffect(() => {
    if (visible && prefillPhone) {
      setFormData(prev => ({ ...prev, phoneNumber: prefillPhone }))
    }
  }, [visible, prefillPhone])

  // ============================================
  // RENDER
  // ============================================

  const isLoading = createClientMutation.isPending

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={isLoading ? undefined : onDismiss}
        contentContainerStyle={styles.modalContainer}
        dismissable={!isLoading}
      >
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoid}
        >
          <Card style={styles.card} elevation={SalonXTabletTheme.salon.elevation.modal}>
            {/* Header */}
            <View style={styles.header}>
              <JapaneseText style={styles.title} weight="bold">
                {title}
              </JapaneseText>
              <IconButton
                icon="close"
                size={moderateScale(24)}
                onPress={isLoading ? undefined : handleCancel}
                disabled={isLoading}
                style={styles.closeButton}
              />
            </View>

            <Divider />

            <ScrollView 
              style={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.formContainer}>
                {/* Japanese Name Field (Required) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.fieldLabel}>
                    名前（日本語）<Text style={styles.requiredMark}>*</Text>
                  </JapaneseText>
                  <TextInput
                    label={`${JAPANESE_TERMS.customer}のお名前を入力してください`}
                    value={formData.japaneseName}
                    onChangeText={(text) => updateFormData('japaneseName', text)}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.japaneseName}
                    disabled={isLoading}
                    placeholder="田中 太郎"
                    onSubmitEditing={() => englishNameRef.current?.focus()}
                    returnKeyType="next"
                  />
                  {errors.japaneseName && (
                    <HelperText type="error" visible={!!errors.japaneseName}>
                      {errors.japaneseName}
                    </HelperText>
                  )}
                </View>

                {/* English Name Field (Optional) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.fieldLabel}>
                    名前（英語）
                  </JapaneseText>
                  <TextInput
                    ref={englishNameRef}
                    label="Tanaka Taro（任意）"
                    value={formData.englishName}
                    onChangeText={(text) => updateFormData('englishName', text)}
                    mode="outlined"
                    style={styles.input}
                    disabled={isLoading}
                    placeholder="Tanaka Taro"
                    onSubmitEditing={() => phoneNumberRef.current?.focus()}
                    returnKeyType="next"
                  />
                  <HelperText type="info" visible={true}>
                    国際的な{JAPANESE_TERMS.customer}の場合に入力してください
                  </HelperText>
                </View>

                {/* Phone Number Field (Required) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.fieldLabel}>
                    電話番号<Text style={styles.requiredMark}>*</Text>
                  </JapaneseText>
                  <TextInput
                    ref={phoneNumberRef}
                    label="090-1234-5678"
                    value={formData.phoneNumber}
                    onChangeText={handlePhoneNumberChange}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.phoneNumber}
                    disabled={isLoading}
                    placeholder="090-1234-5678"
                    keyboardType="phone-pad"
                    maxLength={13} // 090-1234-5678 format
                    onSubmitEditing={() => emailAddressRef.current?.focus()}
                    returnKeyType="next"
                  />
                  {errors.phoneNumber && (
                    <HelperText type="error" visible={!!errors.phoneNumber}>
                      {errors.phoneNumber}
                    </HelperText>
                  )}
                </View>

                {/* Email Address Field (Optional) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.fieldLabel}>
                    メールアドレス
                  </JapaneseText>
                  <TextInput
                    ref={emailAddressRef}
                    label="example@mail.com（任意）"
                    value={formData.emailAddress}
                    onChangeText={(text) => updateFormData('emailAddress', text)}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.emailAddress}
                    disabled={isLoading}
                    placeholder="example@mail.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    onSubmitEditing={() => lineIdRef.current?.focus()}
                    returnKeyType="next"
                  />
                  {errors.emailAddress && (
                    <HelperText type="error" visible={!!errors.emailAddress}>
                      {errors.emailAddress}
                    </HelperText>
                  )}
                </View>

                {/* LINE ID Field (Optional) */}
                <View style={styles.formSection}>
                  <JapaneseText style={styles.fieldLabel}>
                    LINE ID
                  </JapaneseText>
                  <TextInput
                    ref={lineIdRef}
                    label="@lineid（任意）"
                    value={formData.lineId}
                    onChangeText={handleLineIdChange}
                    mode="outlined"
                    style={styles.input}
                    error={!!errors.lineId}
                    disabled={isLoading}
                    placeholder="@example_line_id"
                    autoCapitalize="none"
                    onSubmitEditing={handleSubmit}
                    returnKeyType="done"
                  />
                  {errors.lineId && (
                    <HelperText type="error" visible={!!errors.lineId}>
                      {errors.lineId}
                    </HelperText>
                  )}
                  {!errors.lineId && (
                    <HelperText type="info" visible={true}>
                      @から始まるLINE IDを入力してください
                    </HelperText>
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Action Buttons */}
            <View style={styles.actions}>
              <TabletButton
                variant="secondary"
                onPress={handleCancel}
                disabled={isLoading}
                style={styles.cancelButton}
              >
                キャンセル
              </TabletButton>
              
              <TabletButton
                variant="primary"
                onPress={handleSubmit}
                loading={isLoading}
                disabled={isLoading}
                style={styles.submitButton}
              >
                {isLoading ? (
                  <View style={styles.loadingContent}>
                    <ActivityIndicator animating={true} color="#FFFFFF" size="small" />
                    <Text style={styles.loadingText}>登録中...</Text>
                  </View>
                ) : (
                  '登録完了'
                )}
              </TabletButton>
            </View>
          </Card>
        </KeyboardAvoidingView>

        {/* Error Snackbar */}
        <Snackbar
          visible={showError}
          onDismiss={() => setShowError(false)}
          duration={4000}
          style={styles.errorSnackbar}
          action={{
            label: '閉じる',
            onPress: () => setShowError(false),
          }}
        >
          <JapaneseText style={styles.snackbarText}>
            {errorMessage}
          </JapaneseText>
        </Snackbar>

        {/* Success Snackbar */}
        <Snackbar
          visible={showSuccess}
          onDismiss={() => setShowSuccess(false)}
          duration={1500}
          style={styles.successSnackbar}
        >
          <JapaneseText style={styles.snackbarText}>
            {JAPANESE_TERMS.customer}を登録しました
          </JapaneseText>
        </Snackbar>
      </Modal>
    </Portal>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: moderateScale(16)
  },
  keyboardAvoid: {
    width: '100%',
    maxWidth: moderateScale(600)
  },
  card: {
    width: '100%',
    maxHeight: isLandscape ? '95%' : '90%',
    borderRadius: SalonXTabletTheme.salon.borderRadius.large,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(24),
    paddingBottom: moderateScale(16)
  },
  title: {
    fontSize: moderateScale(24),
    color: SalonXTabletTheme.colors.primary
  },
  closeButton: {
    margin: 0
  },
  scrollContent: {
    flex: 1
  },
  formContainer: {
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  formSection: {
    marginBottom: moderateScale(20)
  },
  fieldLabel: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  requiredMark: {
    color: SalonXTabletTheme.colors.error,
    fontSize: moderateScale(16)
  },
  input: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16)
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(16),
    padding: moderateScale(24),
    paddingTop: moderateScale(16)
  },
  cancelButton: {
    flex: 1
  },
  submitButton: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.secondary
  },
  loadingContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(8)
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: moderateScale(14),
    fontWeight: '600'
  },
  errorSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  successSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.success || SalonXTabletTheme.colors.primary
  },
  snackbarText: {
    color: '#FFFFFF',
    fontSize: moderateScale(14)
  }
})

export default CreateClientModal