/**
 * PIN Setup Modal for SalonX Tablet
 * Allows staff to setup or change their PIN for quick switching
 */

import React, { useState, useRef, useEffect } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { Modal, Text, TextInput, Card, Snackbar } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { useAuth } from '../../contexts/AuthContext'
import { AUTH_JAPANESE_TERMS } from '../../types/auth'

interface PinSetupModalProps {
  visible: boolean
  onDismiss: () => void
  mode: 'setup' | 'change'
  staffName?: string
}

const PinSetupModal: React.FC<PinSetupModalProps> = ({ 
  visible, 
  onDismiss, 
  mode,
  staffName 
}) => {
  const { setupPin, changePin } = useAuth()
  
  // PIN input states
  const [currentPin, _setCurrentPin] = useState('')
  const [newPin, _setNewPin] = useState('')
  const [confirmPin, _setConfirmPin] = useState('')
  const [loading, _setLoading] = useState(false)
  const [error, _setError] = useState('')
  const [showError, _setShowError] = useState(false)

  // Input refs for auto-focus
  const currentPinRef = useRef<any>(null)
  const newPinRef = useRef<any>(null)
  const confirmPinRef = useRef<any>(null)

  // Reset form when modal opens/closes
  useEffect(() => {
    if (visible) {
      resetForm()
      // Focus first input after modal animation
      setTimeout(() => {
        if (mode === 'change') {
          currentPinRef.current?.focus()
        } else {
          newPinRef.current?.focus()
        }
      }, 300)
    }
  }, [visible, mode])

  const resetForm = () => {
    setCurrentPin('')
    setNewPin('')
    setConfirmPin('')
    setError('')
    setShowError(false)
    setLoading(false)
  }

  const validatePin = (pin: string): boolean => {
    if (pin.length < 4 || pin.length > 6) {
      setError('PIN番号は4桁から6桁で入力してください')
      setShowError(true)
      return false
    }
    
    if (!/^\d+$/.test(pin)) {
      setError('PIN番号は数字のみで入力してください')
      setShowError(true)
      return false
    }
    
    // Check for repeating digits (e.g., 1111, 2222)
    if (/(\d)\1{3,}/.test(pin)) {
      setError('同じ数字の繰り返しはセキュリティ上推奨されません')
      setShowError(true)
      return false
    }
    
    return true
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError('')
      
      // Validate new PIN
      if (!validatePin(newPin)) {
        setLoading(false)
        return
      }
      
      // Check PIN confirmation
      if (newPin !== confirmPin) {
        setError('PIN番号が一致しません。もう一度確認してください')
        setShowError(true)
        setLoading(false)
        return
      }
      
      let result
      
      if (mode === 'change') {
        // Validate current PIN first
        if (!currentPin) {
          setError('現在のPIN番号を入力してください')
          setShowError(true)
          setLoading(false)
          return
        }
        
        result = await changePin(currentPin, newPin)
      } else {
        result = await setupPin(newPin)
      }
      
      if (result.success) {
        Alert.alert(
          'PIN番号設定完了',
          mode === 'change' 
            ? 'PIN番号が正常に変更されました'
            : 'PIN番号が正常に設定されました。今後スタッフ切替時にこのPIN番号をご利用ください',
          [
            {
              text: 'OK',
              onPress: onDismiss
            }
          ]
        )
      } else {
        const errorMessage = result.error ? AUTH_JAPANESE_TERMS.errors[result.error] : 'PIN番号の設定に失敗しました'
        setError(errorMessage)
        setShowError(true)
      }
      
    } catch (error) {
      console.error('PIN setup error:', error)
      setError('申し訳ございません、システムエラーが発生しました')
      setShowError(true)
    } finally {
      setLoading(false)
    }
  }

  const handleCurrentPinComplete = () => {
    if (currentPin.length >= 4) {
      newPinRef.current?.focus()
    }
  }

  const handleNewPinComplete = () => {
    if (newPin.length >= 4) {
      confirmPinRef.current?.focus()
    }
  }

  const handleConfirmPinComplete = () => {
    if (confirmPin.length >= 4 && newPin === confirmPin) {
      handleSubmit()
    }
  }

  return (
    <Modal
      visible={visible}
      onDismiss={onDismiss}
      contentContainerStyle={styles.modalContainer}
      dismissable={!loading}
    >
      <Card style={styles.card} elevation={8}>
        <Card.Content style={styles.cardContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>
              {mode === 'change' ? 'PIN番号変更' : 'PIN番号設定'}
            </Text>
            {staffName && (
              <JapaneseText style={styles.staffName}>
                {staffName} 様
              </JapaneseText>
            )}
            <JapaneseText style={styles.description}>
              {mode === 'change' 
                ? '現在のPIN番号と新しいPIN番号を入力してください'
                : 'スタッフ切替用のPIN番号（4-6桁）を設定してください'
              }
            </JapaneseText>
          </View>

          {/* PIN Input Form */}
          <View style={styles.form}>
            {mode === 'change' && (
              <View style={styles.inputGroup}>
                <JapaneseText style={styles.label}>現在のPIN番号</JapaneseText>
                <TextInput
                  ref={currentPinRef}
                  value={currentPin}
                  onChangeText={setCurrentPin}
                  mode="outlined"
                  secureTextEntry
                  keyboardType="numeric"
                  maxLength={6}
                  placeholder="現在のPIN番号を入力"
                  style={styles.input}
                  disabled={loading}
                  onSubmitEditing={handleCurrentPinComplete}
                  returnKeyType="next"
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <JapaneseText style={styles.label}>
                {mode === 'change' ? '新しいPIN番号' : 'PIN番号'}
              </JapaneseText>
              <TextInput
                ref={newPinRef}
                value={newPin}
                onChangeText={setNewPin}
                mode="outlined"
                secureTextEntry
                keyboardType="numeric"
                maxLength={6}
                placeholder="4-6桁の数字を入力"
                style={styles.input}
                disabled={loading}
                onSubmitEditing={handleNewPinComplete}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              <JapaneseText style={styles.label}>PIN番号確認</JapaneseText>
              <TextInput
                ref={confirmPinRef}
                value={confirmPin}
                onChangeText={setConfirmPin}
                mode="outlined"
                secureTextEntry
                keyboardType="numeric"
                maxLength={6}
                placeholder="同じPIN番号を再入力"
                style={styles.input}
                disabled={loading}
                onSubmitEditing={handleConfirmPinComplete}
                returnKeyType="done"
              />
            </View>

            {/* PIN Strength Indicator */}
            {newPin.length > 0 && (
              <View style={styles.strengthIndicator}>
                <JapaneseText style={styles.strengthText}>
                  PIN強度: {getPinStrengthText(newPin)}
                </JapaneseText>
                <View style={styles.strengthBar}>
                  <View 
                    style={[
                      styles.strengthFill,
                      { width: `${getPinStrength(newPin)}%` },
                      { backgroundColor: getPinStrengthColor(newPin) }
                    ]} 
                  />
                </View>
              </View>
            )}
          </View>

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TabletButton
              variant="secondary"
              onPress={onDismiss}
              disabled={loading}
              style={styles.cancelButton}
            >
              キャンセル
            </TabletButton>
            
            <TabletButton
              variant="primary"
              onPress={handleSubmit}
              loading={loading}
              disabled={!newPin || !confirmPin || newPin !== confirmPin}
              style={styles.submitButton}
            >
              {mode === 'change' ? '変更' : '設定'}
            </TabletButton>
          </View>

          {/* Security Notice */}
          <View style={styles.securityNotice}>
            <JapaneseText style={styles.noticeText}>
              • PIN番号は他のスタッフと共有しないでください{'\n'}
              • 簡単に推測される番号（1234、1111など）は避けてください{'\n'}
              • 定期的に変更することを推奨します
            </JapaneseText>
          </View>
        </Card.Content>
      </Card>

      {/* Error Snackbar */}
      <Snackbar
        visible={showError}
        onDismiss={() => setShowError(false)}
        duration={4000}
        style={styles.snackbar}
      >
        <JapaneseText style={styles.errorText}>
          {error}
        </JapaneseText>
      </Snackbar>
    </Modal>
  )
}

// PIN strength calculation helpers
const getPinStrength = (pin: string): number => {
  if (pin.length < 4) return 0
  if (pin.length < 5) return 33
  if (pin.length < 6) return 66
  
  // Check for patterns
  if (/(\d)\1{2,}/.test(pin)) return 33 // Repeating digits
  if (/012|123|234|345|456|567|678|789/.test(pin)) return 50 // Sequential
  if (/987|876|765|654|543|432|321|210/.test(pin)) return 50 // Reverse sequential
  
  return 100
}

const getPinStrengthText = (pin: string): string => {
  const strength = getPinStrength(pin)
  if (strength < 40) return '弱い'
  if (strength < 70) return '普通'
  return '強い'
}

const getPinStrengthColor = (pin: string): string => {
  const strength = getPinStrength(pin)
  if (strength < 40) return SalonXTabletTheme.colors.error
  if (strength < 70) return SalonXTabletTheme.colors.warning || '#FFA726'
  return SalonXTabletTheme.colors.success || '#4CAF50'
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  card: {
    width: moderateScale(500),
    maxWidth: '90%',
    borderRadius: moderateScale(16)
  },
  cardContent: {
    padding: moderateScale(32)
  },
  header: {
    alignItems: 'center',
    marginBottom: moderateScale(32)
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(8)
  },
  staffName: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(16)
  },
  description: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(20)
  },
  form: {
    marginBottom: moderateScale(24)
  },
  inputGroup: {
    marginBottom: moderateScale(20)
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  input: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(16)
  },
  strengthIndicator: {
    marginTop: moderateScale(8)
  },
  strengthText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(4)
  },
  strengthBar: {
    height: moderateScale(4),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(2),
    overflow: 'hidden'
  },
  strengthFill: {
    height: '100%',
    borderRadius: moderateScale(2)
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(16),
    marginBottom: moderateScale(24)
  },
  cancelButton: {
    flex: 1
  },
  submitButton: {
    flex: 1
  },
  securityNotice: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    padding: moderateScale(16),
    borderRadius: moderateScale(8)
  },
  noticeText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    lineHeight: moderateScale(18)
  },
  snackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  errorText: {
    color: SalonXTabletTheme.colors.onError
  }
})

export default PinSetupModal