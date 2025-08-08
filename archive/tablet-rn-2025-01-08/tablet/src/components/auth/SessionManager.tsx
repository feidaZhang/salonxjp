/**
 * Session Manager Component for SalonX Tablet
 * Handles session timeouts, renewals, and device locking
 */

import React, { useEffect, useState } from 'react'
import { View, StyleSheet, Alert } from 'react-native'
import { Modal, Text, Card, Snackbar, ProgressBar } from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { useAuth } from '../../contexts/AuthContext'
import { DEFAULT_AUTH_CONFIG } from '../../types/auth'

interface SessionManagerProps {
  children: React.ReactNode
}

const SessionManager: React.FC<SessionManagerProps> = ({ children }) => {
  const { 
    state, 
    session, 
    refreshSession, 
    logout, 
    getSessionTimeRemaining 
  } = useAuth()

  // Session warning state
  const [showWarning, _setShowWarning] = useState(false)
  const [warningCountdown, _setWarningCountdown] = useState(0)
  const [autoRenewing, _setAutoRenewing] = useState(false)
  
  // Session expired notification
  const [showExpiredNotification, _setShowExpiredNotification] = useState(false)

  /**
   * Check session status every minute
   */
  useEffect(() => {
    if (state !== 'authenticated' || !session) return

    const checkSession = () => {
      const remainingMinutes = getSessionTimeRemaining()
      
      if (remainingMinutes <= 0) {
        // Session expired
        handleSessionExpired()
        return
      }
      
      if (remainingMinutes <= DEFAULT_AUTH_CONFIG.session.renewalThresholdMinutes) {
        // Show warning and attempt auto-renewal
        if (!showWarning) {
          setShowWarning(true)
          setWarningCountdown(remainingMinutes)
          attemptAutoRenewal()
        } else {
          setWarningCountdown(remainingMinutes)
        }
      }
    }

    // Check immediately and then every minute
    checkSession()
    const interval = setInterval(checkSession, 60000) // 1 minute

    return () => clearInterval(interval)
  }, [state, session, showWarning, getSessionTimeRemaining])

  /**
   * Attempt automatic session renewal
   */
  const attemptAutoRenewal = async () => {
    try {
      setAutoRenewing(true)
      await refreshSession()
      
      // If successful, hide warning
      setShowWarning(false)
      setWarningCountdown(0)
      
      // Show success notification
      Alert.alert(
        'セッション更新完了',
        'セッションが自動的に更新されました',
        [{ text: 'OK' }]
      )
      
    } catch (error) {
      console.error('Auto-renewal failed:', error)
      // Keep showing warning, user needs to manually renew or logout
    } finally {
      setAutoRenewing(false)
    }
  }

  /**
   * Handle session expiration
   */
  const handleSessionExpired = () => {
    setShowWarning(false)
    setShowExpiredNotification(true)
    
    Alert.alert(
      'セッション期限切れ',
      'セッションの有効期限が切れました。再度ログインしてください。',
      [
        {
          text: 'ログアウト',
          onPress: () => {
            logout()
            setShowExpiredNotification(false)
          }
        }
      ],
      { cancelable: false }
    )
  }

  /**
   * Manual session renewal
   */
  const handleManualRenewal = async () => {
    try {
      setAutoRenewing(true)
      await refreshSession()
      setShowWarning(false)
      setWarningCountdown(0)
    } catch (error) {
      console.error('Manual renewal failed:', error)
      Alert.alert(
        'セッション更新失敗',
        'セッションの更新に失敗しました。再度ログインしてください。',
        [
          {
            text: 'ログアウト',
            onPress: logout
          }
        ]
      )
    } finally {
      setAutoRenewing(false)
    }
  }

  /**
   * Logout due to session warning
   */
  const handleLogoutFromWarning = () => {
    Alert.alert(
      'ログアウト確認',
      'セッションを終了してログアウトしますか？',
      [
        {
          text: 'キャンセル',
          style: 'cancel'
        },
        {
          text: 'ログアウト',
          style: 'destructive',
          onPress: () => {
            logout()
            setShowWarning(false)
          }
        }
      ]
    )
  }

  /**
   * Calculate progress for countdown
   */
  const getCountdownProgress = (): number => {
    const maxWarningTime = DEFAULT_AUTH_CONFIG.session.renewalThresholdMinutes
    return Math.max(0, warningCountdown / maxWarningTime)
  }

  /**
   * Get countdown color based on remaining time
   */
  const getCountdownColor = (): string => {
    if (warningCountdown <= 5) return SalonXTabletTheme.colors.error
    if (warningCountdown <= 10) return SalonXTabletTheme.colors.warning || '#FFA726'
    return SalonXTabletTheme.colors.primary
  }

  return (
    <>
      {children}

      {/* Session Warning Modal */}
      <Modal
        visible={showWarning}
        dismissable={false}
        contentContainerStyle={styles.modalContainer}
      >
        <Card style={styles.warningCard} elevation={8}>
          <Card.Content style={styles.cardContent}>
            {/* Warning Header */}
            <View style={styles.warningHeader}>
              <Text style={styles.warningTitle}>
                セッション期限警告
              </Text>
              <JapaneseText style={styles.warningDescription}>
                セッションの有効期限が近づいています
              </JapaneseText>
            </View>

            {/* Countdown Display */}
            <View style={styles.countdownSection}>
              <Text style={[styles.countdownTime, { color: getCountdownColor() }]}>
                {warningCountdown}分
              </Text>
              <JapaneseText style={styles.countdownLabel}>
                残り時間
              </JapaneseText>
              
              <ProgressBar
                progress={getCountdownProgress()}
                color={getCountdownColor()}
                style={styles.progressBar}
              />
            </View>

            {/* Auto-renewal Status */}
            {autoRenewing && (
              <View style={styles.renewalStatus}>
                <ProgressBar indeterminate color={SalonXTabletTheme.colors.primary} />
                <JapaneseText style={styles.renewalText}>
                  セッションを自動更新中...
                </JapaneseText>
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.warningActions}>
              <TabletButton
                variant="primary"
                onPress={handleManualRenewal}
                loading={autoRenewing}
                disabled={autoRenewing}
                style={styles.renewButton}
              >
                セッション更新
              </TabletButton>
              
              <TabletButton
                variant="destructive"
                onPress={handleLogoutFromWarning}
                disabled={autoRenewing}
                style={styles.logoutButton}
              >
                ログアウト
              </TabletButton>
            </View>

            {/* Information Text */}
            <View style={styles.infoSection}>
              <JapaneseText style={styles.infoText}>
                • セッションは{DEFAULT_AUTH_CONFIG.session.durationHours}時間有効です{'\n'}
                • 自動更新が失敗した場合は手動で更新してください{'\n'}
                • 作業中のデータは自動保存されます
              </JapaneseText>
            </View>
          </Card.Content>
        </Card>
      </Modal>

      {/* Session Expired Notification */}
      <Snackbar
        visible={showExpiredNotification}
        onDismiss={() => setShowExpiredNotification(false)}
        duration={0} // Indefinite duration
        style={styles.expiredSnackbar}
        action={{
          label: 'ログアウト',
          onPress: logout,
        }}
      >
        <JapaneseText style={styles.expiredText}>
          セッションが期限切れになりました
        </JapaneseText>
      </Snackbar>
    </>
  )
}

/**
 * Session Status Indicator Component
 * Shows current session status in the UI
 */
export const SessionStatusIndicator: React.FC = () => {
  const { state, getSessionTimeRemaining } = useAuth()
  const [remainingTime, _setRemainingTime] = useState(0)

  useEffect(() => {
    if (state !== 'authenticated') return

    const updateRemainingTime = () => {
      setRemainingTime(getSessionTimeRemaining())
    }

    updateRemainingTime()
    const interval = setInterval(updateRemainingTime, 60000) // Update every minute

    return () => clearInterval(interval)
  }, [state, getSessionTimeRemaining])

  if (state !== 'authenticated') return null

  const getStatusColor = (): string => {
    if (remainingTime <= 10) return SalonXTabletTheme.colors.error
    if (remainingTime <= 30) return SalonXTabletTheme.colors.warning || '#FFA726'
    return SalonXTabletTheme.colors.success || '#4CAF50'
  }

  const formatTime = (minutes: number): string => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return `${hours}時間${mins}分`
    }
    return `${minutes}分`
  }

  return (
    <View style={styles.statusIndicator}>
      <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
      <JapaneseText style={styles.statusText}>
        セッション残り: {formatTime(remainingTime)}
      </JapaneseText>
    </View>
  )
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)'
  },
  warningCard: {
    width: moderateScale(500),
    maxWidth: '90%',
    borderRadius: moderateScale(16)
  },
  cardContent: {
    padding: moderateScale(32)
  },
  warningHeader: {
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  warningTitle: {
    fontSize: moderateScale(24),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.error,
    marginBottom: moderateScale(8)
  },
  warningDescription: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface,
    textAlign: 'center'
  },
  countdownSection: {
    alignItems: 'center',
    marginBottom: moderateScale(24)
  },
  countdownTime: {
    fontSize: moderateScale(48),
    fontWeight: '700',
    marginBottom: moderateScale(4)
  },
  countdownLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(16)
  },
  progressBar: {
    width: '100%',
    height: moderateScale(8),
    borderRadius: moderateScale(4)
  },
  renewalStatus: {
    marginBottom: moderateScale(24)
  },
  renewalText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.primary,
    textAlign: 'center',
    marginTop: moderateScale(8)
  },
  warningActions: {
    flexDirection: 'row',
    gap: moderateScale(16),
    marginBottom: moderateScale(24)
  },
  renewButton: {
    flex: 1
  },
  logoutButton: {
    flex: 1
  },
  infoSection: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    padding: moderateScale(16),
    borderRadius: moderateScale(8)
  },
  infoText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    lineHeight: moderateScale(18)
  },
  expiredSnackbar: {
    backgroundColor: SalonXTabletTheme.colors.error
  },
  expiredText: {
    color: SalonXTabletTheme.colors.onError
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(20)
  },
  statusDot: {
    width: moderateScale(8),
    height: moderateScale(8),
    borderRadius: moderateScale(4),
    marginRight: moderateScale(8)
  },
  statusText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  }
})

export default SessionManager