/**
 * Staff Switch Modal for SalonX Tablet
 * Allows quick switching between staff members on shared iPad device
 */

import React, { useState, useRef, useEffect } from 'react'
import { View, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native'
import { Modal, Text, TextInput, Card, Snackbar, Avatar, Divider } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { useAuth } from '../../contexts/AuthContext'
import { StaffMember, AUTH_JAPANESE_TERMS } from '../../types/auth'
import BiometricPrompt from './BiometricPrompt'

interface StaffSwitchModalProps {
  visible: boolean
  onDismiss: () => void
  onStaffSelected: (staff: StaffMember) => void
}

const StaffSwitchModal: React.FC<StaffSwitchModalProps> = ({ 
  visible, 
  onDismiss,
  onStaffSelected 
}) => {
  const { availableStaff, currentStaff, switchToStaff, logout } = useAuth()
  
  // Component state
  const [selectedStaff, _setSelectedStaff] = useState<StaffMember | null>(null)
  const [pin, _setPin] = useState('')
  const [loading, _setLoading] = useState(false)
  const [error, _setError] = useState('')
  const [showError, _setShowError] = useState(false)
  const [remainingAttempts, _setRemainingAttempts] = useState<number | null>(null)
  const [showBiometric, _setShowBiometric] = useState(false)

  // Input ref for auto-focus
  const pinInputRef = useRef<any>(null)

  // Reset form when modal opens/closes
  useEffect(() => {
    if (visible) {
      resetForm()
    }
  }, [visible])

  // Auto-focus PIN input when staff is selected
  useEffect(() => {
    if (selectedStaff && visible) {
      setTimeout(() => {
        pinInputRef.current?.focus()
      }, 300)
    }
  }, [selectedStaff, visible])

  const resetForm = () => {
    setSelectedStaff(null)
    setPin('')
    setError('')
    setShowError(false)
    setLoading(false)
    setRemainingAttempts(null)
    setShowBiometric(false)
  }

  const handleStaffSelect = (staff: StaffMember) => {
    if (staff.id === currentStaff?.id) {
      // Already selected staff, just close modal
      onDismiss()
      return
    }

    if (!staff.has_pin) {
      Alert.alert(
        'PIN未設定',
        `${staff.name}様のPIN番号が設定されていません。設定画面でPIN番号を設定してください。`,
        [{ text: 'OK' }]
      )
      return
    }

    setSelectedStaff(staff)
    setPin('')
    setError('')
    setShowError(false)
    
    // Try biometric authentication first
    setShowBiometric(true)
  }

  const handlePinSubmit = async () => {
    if (!selectedStaff || !pin) return

    try {
      setLoading(true)
      setError('')

      const result = await switchToStaff(selectedStaff.id, pin)

      if (result.success) {
        onStaffSelected(selectedStaff)
        onDismiss()
      } else {
        const errorMessage = result.error ? AUTH_JAPANESE_TERMS.errors[result.error] : 'スタッフ切替に失敗しました'
        setError(errorMessage)
        setShowError(true)
        
        // Handle PIN lockout
        if (result.error === 'pin_locked') {
          setPin('')
          setSelectedStaff(null)
        } else {
          setPin('')
        }
      }
    } catch (error) {
      console.error('Staff switch error:', error)
      setError('申し訳ございません、システムエラーが発生しました')
      setShowError(true)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    Alert.alert(
      'ログアウト確認',
      'すべてのスタッフをログアウトしますか？',
      [
        {
          text: 'キャンセル',
          style: 'cancel'
        },
        {
          text: 'ログアウト',
          style: 'destructive',
          onPress: async () => {
            await logout()
            onDismiss()
          }
        }
      ]
    )
  }

  const handleBack = () => {
    setSelectedStaff(null)
    setPin('')
    setError('')
    setShowError(false)
    setShowBiometric(false)
  }

  const handleBiometricSuccess = async () => {
    if (!selectedStaff) return
    
    try {
      setLoading(true)
      setShowBiometric(false)
      
      // Use biometric authentication result to switch staff
      // For now, we'll simulate a successful PIN verification
      const result = await switchToStaff(selectedStaff.id, 'biometric_auth')
      
      if (result.success) {
        onStaffSelected(selectedStaff)
        onDismiss()
      } else {
        // Biometric succeeded but switch failed, show error and fallback to PIN
        setError('スタッフ切替に失敗しました。PIN番号をお試しください。')
        setShowError(true)
      }
    } catch (error) {
      console.error('Biometric staff switch error:', error)
      setError('申し訳ございません、システムエラーが発生しました')
      setShowError(true)
    } finally {
      setLoading(false)
    }
  }

  const handleBiometricFallback = () => {
    setShowBiometric(false)
    // Focus PIN input after biometric fallback
    setTimeout(() => {
      pinInputRef.current?.focus()
    }, 300)
  }

  const handleBiometricCancel = () => {
    setShowBiometric(false)
    setSelectedStaff(null)
  }

  const renderStaffItem = ({ item: staff }: { item: StaffMember }) => {
    const isCurrentStaff = staff.id === currentStaff?.id
    const isSelected = staff.id === selectedStaff?.id

    return (
      <TouchableOpacity
        style={[
          styles.staffItem,
          isCurrentStaff && styles.currentStaffItem,
          isSelected && styles.selectedStaffItem
        ]}
        onPress={() => handleStaffSelect(staff)}
        disabled={loading}
      >
        <View style={styles.staffItemContent}>
          <Avatar.Text 
            size={moderateScale(48)} 
            label={staff.name.charAt(0)} 
            style={[
              styles.avatar,
              isCurrentStaff && styles.currentAvatar
            ]}
          />
          
          <View style={styles.staffInfo}>
            <Text style={[
              styles.staffName,
              isCurrentStaff && styles.currentStaffText
            ]}>
              {staff.name}
            </Text>
            <JapaneseText style={[
              styles.staffRole,
              isCurrentStaff && styles.currentStaffText
            ]}>
              {AUTH_JAPANESE_TERMS.roles[staff.role]}
            </JapaneseText>
            {staff.is_online && (
              <View style={styles.onlineIndicator}>
                <View style={styles.onlineDot} />
                <JapaneseText style={styles.onlineText}>オンライン</JapaneseText>
              </View>
            )}
          </View>

          <View style={styles.staffStatus}>
            {isCurrentStaff && (
              <Text style={styles.currentLabel}>現在のスタッフ</Text>
            )}
            {!staff.has_pin && (
              <Text style={styles.noPinLabel}>PIN未設定</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    )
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
          {!selectedStaff ? (
            // Staff Selection View
            <>
              <View style={styles.header}>
                <Text style={styles.title}>スタッフ切替</Text>
                <JapaneseText style={styles.description}>
                  切り替えるスタッフを選択してください
                </JapaneseText>
              </View>

              <View style={styles.staffList}>
                <FlatList
                  data={availableStaff}
                  renderItem={renderStaffItem}
                  keyExtractor={(item: StaffMember) => item.id}
                  showsVerticalScrollIndicator={false}
                  ItemSeparatorComponent={() => <View style={styles.separator} />}
                />
              </View>

              <Divider style={styles.divider} />

              <View style={styles.actions}>
                <TabletButton
                  variant="secondary"
                  onPress={onDismiss}
                  style={styles.cancelButton}
                >
                  キャンセル
                </TabletButton>
                
                <TabletButton
                  variant="destructive"
                  onPress={handleLogout}
                  style={styles.logoutButton}
                >
                  全員ログアウト
                </TabletButton>
              </View>
            </>
          ) : (
            // PIN Entry View
            <>
              <View style={styles.header}>
                <Text style={styles.title}>PIN番号入力</Text>
                <View style={styles.selectedStaffInfo}>
                  <Avatar.Text 
                    size={moderateScale(64)} 
                    label={selectedStaff.name.charAt(0)} 
                    style={styles.selectedAvatar}
                  />
                  <Text style={styles.selectedStaffName}>
                    {selectedStaff.name} 様
                  </Text>
                  <JapaneseText style={styles.selectedStaffRole}>
                    {AUTH_JAPANESE_TERMS.roles[selectedStaff.role]}
                  </JapaneseText>
                </View>
                <JapaneseText style={styles.pinDescription}>
                  PIN番号を入力してスタッフを切り替えます
                </JapaneseText>
              </View>

              <View style={styles.pinForm}>
                <TextInput
                  ref={pinInputRef}
                  value={pin}
                  onChangeText={setPin}
                  mode="outlined"
                  secureTextEntry
                  keyboardType="numeric"
                  maxLength={6}
                  placeholder="PIN番号を入力"
                  style={styles.pinInput}
                  disabled={loading}
                  onSubmitEditing={handlePinSubmit}
                  returnKeyType="done"
                />

                {remainingAttempts !== null && remainingAttempts > 0 && (
                  <JapaneseText style={styles.attemptsWarning}>
                    残り試行回数: {remainingAttempts}回
                  </JapaneseText>
                )}
              </View>

              <View style={styles.actions}>
                <TabletButton
                  variant="secondary"
                  onPress={handleBack}
                  disabled={loading}
                  style={styles.backButton}
                >
                  戻る
                </TabletButton>
                
                <TabletButton
                  variant="primary"
                  onPress={handlePinSubmit}
                  loading={loading}
                  disabled={!pin || pin.length < 4}
                  style={styles.switchButton}
                >
                  切替
                </TabletButton>
              </View>
            </>
          )}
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

      {/* Biometric Authentication */}
      <BiometricPrompt
        visible={showBiometric}
        onSuccess={handleBiometricSuccess}
        onFallback={handleBiometricFallback}
        onCancel={handleBiometricCancel}
        staffName={selectedStaff?.name}
        prompt={`${selectedStaff?.name}様のスタッフ切替認証`}
      />
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)'
  },
  card: {
    width: moderateScale(600),
    maxWidth: '90%',
    maxHeight: '80%',
    borderRadius: moderateScale(16)
  },
  cardContent: {
    padding: moderateScale(32)
  },
  header: {
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(8)
  },
  description: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  staffList: {
    maxHeight: moderateScale(300),
    marginBottom: moderateScale(16)
  },
  staffItem: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(12),
    borderWidth: 2,
    borderColor: 'transparent'
  },
  currentStaffItem: {
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    borderColor: SalonXTabletTheme.colors.primary
  },
  selectedStaffItem: {
    borderColor: SalonXTabletTheme.colors.outline
  },
  staffItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: moderateScale(16)
  },
  avatar: {
    marginRight: moderateScale(16)
  },
  currentAvatar: {
    backgroundColor: SalonXTabletTheme.colors.primary
  },
  staffInfo: {
    flex: 1
  },
  staffName: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  staffRole: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(4)
  },
  currentStaffText: {
    color: SalonXTabletTheme.colors.onPrimaryContainer
  },
  onlineIndicator: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  onlineDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    backgroundColor: SalonXTabletTheme.colors.success || '#4CAF50',
    marginRight: moderateScale(6)
  },
  onlineText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.success || '#4CAF50'
  },
  staffStatus: {
    alignItems: 'flex-end'
  },
  currentLabel: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary,
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(4)
  },
  noPinLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.error,
    backgroundColor: SalonXTabletTheme.colors.errorContainer,
    paddingHorizontal: moderateScale(8),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(4)
  },
  separator: {
    height: moderateScale(8)
  },
  divider: {
    marginVertical: moderateScale(16)
  },
  selectedStaffInfo: {
    alignItems: 'center',
    marginVertical: moderateScale(16)
  },
  selectedAvatar: {
    marginBottom: moderateScale(12)
  },
  selectedStaffName: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  selectedStaffRole: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  pinDescription: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center'
  },
  pinForm: {
    marginBottom: moderateScale(24)
  },
  pinInput: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    fontSize: moderateScale(18),
    textAlign: 'center'
  },
  attemptsWarning: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.error,
    textAlign: 'center',
    marginTop: moderateScale(8)
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: moderateScale(16)
  },
  cancelButton: {
    flex: 1
  },
  logoutButton: {
    flex: 1
  },
  backButton: {
    flex: 1
  },
  switchButton: {
    flex: 1
  },
  snackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  errorText: {
    color: SalonXTabletTheme.colors.onError
  }
})

export default StaffSwitchModal