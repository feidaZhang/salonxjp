/**
 * Biometric Authentication Prompt for SalonX Tablet
 * Face ID and Touch ID integration for quick staff authentication
 */

import React, { useState, useEffect } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { Modal, Text, Card } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import * as LocalAuthentication from 'expo-local-authentication'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'

interface BiometricPromptProps {
  visible: boolean
  onSuccess: () => void
  onFallback: () => void
  onCancel: () => void
  staffName?: string | undefined
  prompt?: string | undefined
}

type BiometricType = 'faceId' | 'touchId' | 'fingerprint' | 'none'

const BiometricPrompt: React.FC<BiometricPromptProps> = ({
  visible,
  onSuccess,
  onFallback,
  onCancel,
  staffName,
  prompt
}) => {
  const [biometricType, _setBiometricType] = useState<BiometricType>('none')
  const [isAuthenticating, _setIsAuthenticating] = useState(false)
  const [biometricSupported, _setBiometricSupported] = useState(false)

  useEffect(() => {
    checkBiometricSupport()
  }, [])

  useEffect(() => {
    if (visible && biometricSupported) {
      // Auto-prompt biometric authentication when modal becomes visible
      setTimeout(() => {
        handleBiometricAuth()
      }, 500)
    }
  }, [visible, biometricSupported])

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync()
      const enrolled = await LocalAuthentication.isEnrolledAsync()
      const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync()

      if (compatible && enrolled && supportedTypes.length > 0) {
        setBiometricSupported(true)
        
        // Determine biometric type for UI
        if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType('faceId')
        } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType('fingerprint')
        } else {
          setBiometricType('touchId')
        }
      } else {
        setBiometricSupported(false)
        setBiometricType('none')
      }
    } catch (error) {
      console.error('Biometric check error:', error)
      setBiometricSupported(false)
    }
  }

  const handleBiometricAuth = async () => {
    if (!biometricSupported) {
      onFallback()
      return
    }

    try {
      setIsAuthenticating(true)

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: prompt || `${staffName || 'スタッフ'}の認証`,
        fallbackLabel: 'PIN番号を使用',
        cancelLabel: 'キャンセル',
        disableDeviceFallback: false
      })

      if (result.success) {
        onSuccess()
      } else if (result.error === 'UserFallback') {
        onFallback()
      } else if (result.error === 'UserCancel') {
        onCancel()
      } else {
        // Other errors - show alert and fallback to PIN
        Alert.alert(
          '生体認証エラー',
          getBiometricErrorMessage(result.error),
          [
            {
              text: 'PIN番号を使用',
              onPress: onFallback
            },
            {
              text: 'キャンセル',
              onPress: onCancel,
              style: 'cancel'
            }
          ]
        )
      }
    } catch (error) {
      console.error('Biometric auth error:', error)
      Alert.alert(
        '認証エラー',
        '申し訳ございません、生体認証でエラーが発生しました。PIN番号をご利用ください。',
        [
          {
            text: 'PIN番号を使用',
            onPress: onFallback
          }
        ]
      )
    } finally {
      setIsAuthenticating(false)
    }
  }

  const getBiometricErrorMessage = (error?: string): string => {
    switch (error) {
      case 'SystemCancel':
        return 'システムによってキャンセルされました'
      case 'UserCancel':
        return 'ユーザーによってキャンセルされました'
      case 'UserFallback':
        return 'PIN番号での認証を選択されました'
      case 'BiometricUnavailable':
        return '生体認証が利用できません'
      case 'InvalidContext':
        return '認証コンテキストが無効です'
      case 'NotInteractive':
        return 'インタラクティブな認証が利用できません'
      default:
        return '生体認証に失敗しました。もう一度お試しください。'
    }
  }

  const getBiometricIcon = (): string => {
    switch (biometricType) {
      case 'faceId':
        return 'face-recognition'
      case 'touchId':
      case 'fingerprint':
        return 'fingerprint'
      default:
        return 'security'
    }
  }

  const getBiometricLabel = (): string => {
    switch (biometricType) {
      case 'faceId':
        return 'Face ID'
      case 'touchId':
        return 'Touch ID'
      case 'fingerprint':
        return '指紋認証'
      default:
        return '生体認証'
    }
  }

  const getBiometricInstructions = (): string => {
    switch (biometricType) {
      case 'faceId':
        return 'iPadのカメラを見つめて認証してください'
      case 'touchId':
        return 'ホームボタンに指を置いて認証してください'
      case 'fingerprint':
        return '指紋センサーに指を置いて認証してください'
      default:
        return '生体認証で本人確認を行ってください'
    }
  }

  if (!biometricSupported) {
    // If biometric not supported, immediately fallback to PIN
    useEffect(() => {
      if (visible) {
        onFallback()
      }
    }, [visible])
    return null
  }

  return (
    <Modal
      visible={visible}
      dismissable={false}
      contentContainerStyle={styles.modalContainer}
    >
      <Card style={styles.card} elevation={8}>
        <Card.Content style={styles.cardContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>生体認証</Text>
            {staffName && (
              <JapaneseText style={styles.staffName}>
                {staffName} 様
              </JapaneseText>
            )}
          </View>

          {/* Biometric Icon */}
          <View style={styles.biometricSection}>
            <View style={[styles.biometricIcon, isAuthenticating && styles.authenticating]}>
              <Text style={styles.iconText}>
                {getBiometricIcon() === 'face-recognition' ? '👤' : '👆'}
              </Text>
            </View>
            
            <Text style={styles.biometricLabel}>
              {getBiometricLabel()}
            </Text>
            
            <JapaneseText style={styles.instructions}>
              {getBiometricInstructions()}
            </JapaneseText>
          </View>

          {/* Status */}
          {isAuthenticating && (
            <View style={styles.statusSection}>
              <JapaneseText style={styles.statusText}>
                認証中...
              </JapaneseText>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actions}>
            <TabletButton
              variant="secondary"
              onPress={onFallback}
              disabled={isAuthenticating}
              style={styles.fallbackButton}
            >
              PIN番号を使用
            </TabletButton>
            
            <TabletButton
              variant="primary"
              onPress={handleBiometricAuth}
              loading={isAuthenticating}
              disabled={isAuthenticating}
              style={styles.retryButton}
            >
              再試行
            </TabletButton>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <JapaneseText style={styles.footerText}>
              生体認証が利用できない場合は、PIN番号をご利用ください
            </JapaneseText>
          </View>
        </Card.Content>
      </Card>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)'
  },
  card: {
    width: moderateScale(450),
    maxWidth: '90%',
    borderRadius: moderateScale(20)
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
    color: SalonXTabletTheme.colors.onSurface
  },
  biometricSection: {
    alignItems: 'center',
    marginBottom: moderateScale(32)
  },
  biometricIcon: {
    width: moderateScale(120),
    height: moderateScale(120),
    borderRadius: moderateScale(60),
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: moderateScale(16),
    borderWidth: 3,
    borderColor: SalonXTabletTheme.colors.primary
  },
  authenticating: {
    borderColor: SalonXTabletTheme.colors.secondary,
    backgroundColor: SalonXTabletTheme.colors.secondaryContainer
  },
  iconText: {
    fontSize: moderateScale(48),
    color: SalonXTabletTheme.colors.onPrimaryContainer
  },
  biometricLabel: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(8)
  },
  instructions: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(20)
  },
  statusSection: {
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  statusText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.primary,
    fontWeight: '500'
  },
  actions: {
    flexDirection: 'row',
    gap: moderateScale(16),
    marginBottom: moderateScale(24)
  },
  fallbackButton: {
    flex: 1
  },
  retryButton: {
    flex: 1
  },
  footer: {
    alignItems: 'center'
  },
  footerText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(18)
  }
})

export default BiometricPrompt