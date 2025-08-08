/**
 * Enhanced Authentication Screen for SalonX Tablet
 * Multi-tenant authentication with shared device support
 */

import React, { useState, useEffect } from 'react'
import { View, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native'
import { Text, TextInput, Card, Snackbar } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../theme/tabletTheme'
import { JapaneseText } from '../theme/japaneseFonts'
import { TabletButton } from '../components/ui/TabletButton'
import { useAuth } from '../contexts/AuthContext'
import StaffSwitchModal from '../components/auth/StaffSwitchModal'
import PinSetupModal from '../components/auth/PinSetupModal'
import OfflineIndicator from '../components/auth/OfflineIndicator'
import { AUTH_JAPANESE_TERMS } from '../types/auth'

interface AuthScreenProps {
  onAuthSuccess: () => void
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const { 
    login, 
    availableStaff, 
    deviceSession, 
    state,
    currentStaff 
  } = useAuth()
  
  // Login form state
  const [email, _setEmail] = useState('')
  const [password, _setPassword] = useState('')
  const [loading, _setLoading] = useState(false)
  const [error, _setError] = useState('')
  const [snackbarVisible, _setSnackbarVisible] = useState(false)

  // Modal states
  const [showStaffSwitch, _setShowStaffSwitch] = useState(false)
  const [showPinSetup, _setShowPinSetup] = useState(false)
  const [pinSetupMode] = useState<'setup' | 'change'>('setup')

  // Check if there are existing staff sessions on device
  const hasExistingStaffSessions = deviceSession && deviceSession.staff_sessions.length > 0

  useEffect(() => {
    // If auth state changes to authenticated, notify parent
    if (state === 'authenticated') {
      onAuthSuccess()
    }
  }, [state, onAuthSuccess])

  const handleLogin = async () => {
    if (!email || !password) {
      setError('メールアドレスとパスワードを入力してください')
      setSnackbarVisible(true)
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await login(email.trim(), password)

      if (result.success) {
        // Login successful - AuthContext will handle the state change
        setEmail('')
        setPassword('')
      } else {
        const errorMessage = result.error ? AUTH_JAPANESE_TERMS.errors[result.error] : 'ログインに失敗しました'
        setError(errorMessage)
        setSnackbarVisible(true)
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('申し訳ございません、システムエラーが発生しました')
      setSnackbarVisible(true)
    } finally {
      setLoading(false)
    }
  }

  const handleStaffSwitch = () => {
    setShowStaffSwitch(true)
  }

  const handleStaffSelected = () => {
    setShowStaffSwitch(false)
    // Staff switching successful - AuthContext handles the rest
  }


  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Network Status */}
          <OfflineIndicator style={styles.offlineIndicator} />
          
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>SalonX</Text>
            <JapaneseText style={styles.subtitle}>
              タブレット POS システム
            </JapaneseText>
            {hasExistingStaffSessions ? (
              <JapaneseText style={styles.welcomeText}>
                スタッフを選択するか、新しいアカウントでログインしてください
              </JapaneseText>
            ) : (
              <JapaneseText style={styles.welcomeText}>
                アカウントにログインしてください
              </JapaneseText>
            )}
          </View>

          {/* Existing Staff Sessions - Quick Switch */}
          {hasExistingStaffSessions && (
            <Card style={styles.existingStaffCard} elevation={4}>
              <Card.Content style={styles.cardContent}>
                <View style={styles.existingStaffHeader}>
                  <JapaneseText style={styles.existingStaffTitle}>
                    登録済みスタッフ
                  </JapaneseText>
                  <JapaneseText style={styles.existingStaffSubtitle}>
                    {availableStaff.length}名のスタッフがこのデバイスに登録されています
                  </JapaneseText>
                </View>
                
                <TabletButton
                  variant="primary"
                  onPress={handleStaffSwitch}
                  style={styles.staffSwitchButton}
                  icon="account-switch"
                >
                  スタッフ切替
                </TabletButton>
              </Card.Content>
            </Card>
          )}

          {/* Login Form */}
          <Card style={styles.loginCard} elevation={4}>
            <Card.Content style={styles.cardContent}>
              <View style={styles.loginHeader}>
                <JapaneseText style={styles.loginTitle}>
                  {hasExistingStaffSessions ? '新しいスタッフログイン' : 'スタッフログイン'}
                </JapaneseText>
              </View>
              
              <View style={styles.form}>
                <TextInput
                  label="メールアドレス"
                  value={email}
                  onChangeText={setEmail}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  style={styles.input}
                  disabled={loading}
                />

                <TextInput
                  label="パスワード"
                  value={password}
                  onChangeText={setPassword}
                  mode="outlined"
                  secureTextEntry
                  autoComplete="password"
                  textContentType="password"
                  style={styles.input}
                  disabled={loading}
                  onSubmitEditing={handleLogin}
                  returnKeyType="done"
                />

                <TabletButton
                  size="large"
                  variant="primary"
                  fullWidth
                  loading={loading}
                  onPress={handleLogin}
                  style={styles.loginButton}
                >
                  {loading ? 'ログイン中...' : 'ログイン'}
                </TabletButton>
              </View>
            </Card.Content>
          </Card>

          {/* Footer */}
          <View style={styles.footer}>
            <JapaneseText style={styles.footerText}>
              ログインに問題がある場合は、サロン管理者にお問い合わせください
            </JapaneseText>
          </View>
        </View>
      </ScrollView>

      {/* Staff Switch Modal */}
      <StaffSwitchModal
        visible={showStaffSwitch}
        onDismiss={() => setShowStaffSwitch(false)}
        onStaffSelected={handleStaffSelected}
      />

      {/* PIN Setup Modal */}
      <PinSetupModal
        visible={showPinSetup}
        onDismiss={() => setShowPinSetup(false)}
        mode={pinSetupMode}
        staffName={currentStaff?.name}
      />

      {/* Error Snackbar */}
      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={4000}
        style={styles.snackbar}
      >
        <JapaneseText style={styles.errorText}>
          {error}
        </JapaneseText>
      </Snackbar>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: moderateScale(32)
  },
  content: {
    maxWidth: moderateScale(500),
    alignSelf: 'center',
    width: '100%'
  },
  header: {
    alignItems: 'center',
    marginBottom: moderateScale(48)
  },
  title: {
    fontSize: moderateScale(42),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.primary,
    marginBottom: moderateScale(8)
  },
  subtitle: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(24)
  },
  welcomeText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'center'
  },
  existingStaffCard: {
    marginBottom: moderateScale(24),
    borderRadius: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  existingStaffHeader: {
    alignItems: 'center',
    marginBottom: moderateScale(16)
  },
  existingStaffTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onPrimaryContainer,
    marginBottom: moderateScale(4)
  },
  existingStaffSubtitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onPrimaryContainer,
    textAlign: 'center'
  },
  staffSwitchButton: {
    backgroundColor: SalonXTabletTheme.colors.primary
  },
  loginCard: {
    marginBottom: moderateScale(32),
    borderRadius: moderateScale(16)
  },
  cardContent: {
    padding: moderateScale(32)
  },
  loginHeader: {
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  loginTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  form: {
    gap: moderateScale(20)
  },
  input: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  loginButton: {
    marginTop: moderateScale(8)
  },
  footer: {
    alignItems: 'center'
  },
  footerText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    textAlign: 'center',
    lineHeight: moderateScale(18)
  },
  snackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  errorText: {
    color: SalonXTabletTheme.colors.onError
  },
  offlineIndicator: {
    alignSelf: 'center',
    marginBottom: moderateScale(16)
  }
})

export default AuthScreen