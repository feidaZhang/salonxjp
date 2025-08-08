/**
 * POS Lock Screen - Business Closed State
 * 
 * Displays when POS is locked after EOD reconciliation.
 * Features:
 * - Clear "営業終了" (Business Closed) status
 * - Prevents all transaction activities
 * - Manager emergency unlock functionality
 * - Professional Japanese business format
 */

import React, { useState, useCallback, useRef, useEffect } from 'react'
import {
  View,
  StyleSheet,
  Alert,
  Animated,
  Dimensions,
  StatusBar
} from 'react-native'
import {
  Card,
  Text
} from 'react-native-paper'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'

// ============================================
// TYPES & INTERFACES
// ============================================

export interface EODSummaryData {
  date: string
  totalRevenue: number
  transactionCount: number
  cashVariance: number
  staffCount: number
  closedBy: string
  closedAt: string
}

interface POSLockScreenProps {
  /** Is POS currently locked */
  isLocked: boolean
  
  /** EOD summary data to display */
  eodSummary?: EODSummaryData
  
  /** Callback when manager requests emergency unlock */
  onEmergencyUnlock?: () => void
  
  /** Callback when new day start is requested */
  onNewDayStart?: () => void
  
  /** Show emergency unlock option */
  showEmergencyUnlock?: boolean
  
  /** Show new day start option (next business day) */
  showNewDayStart?: boolean
}

// ============================================
// CONSTANTS
// ============================================

const LOCK_TERMS = {
  businessClosed: '営業終了',
  businessClosedDesc: '本日の営業を終了いたしました',
  dailySummary: '本日の営業実績',
  totalRevenue: '売上合計',
  transactionCount: '取引件数',
  cashVariance: '現金差額',
  staffCount: 'スタッフ数',
  closedBy: '終了処理者',
  closedAt: '終了時刻',
  emergencyUnlock: '緊急ロック解除',
  newDayStart: '新しい営業日開始',
  managerRequired: '管理者権限が必要です',
  posSystemLocked: 'POSシステムがロックされています',
  normalOperationDisabled: '通常の取引機能は無効化されています',
  contactManager: '営業再開には管理者にお問い合わせください',
  noTransactions: '取引機能停止中',
  systemStatus: 'システム状態',
  locked: 'ロック済',
  emergencyMode: '緊急モード',
  thankYou: 'お疲れさまでした'
} as const

// ============================================
// MAIN COMPONENT  
// ============================================

export const POSLockScreen: React.FC<POSLockScreenProps> = ({
  isLocked,
  eodSummary,
  onEmergencyUnlock,
  onNewDayStart,
  showEmergencyUnlock = true,
  showNewDayStart = false
}) => {
  // Animation states
  const [currentTime, setCurrentTime] = useState(new Date())
  const fadeAnim = useRef(new Animated.Value(0)).current
  const pulseAnim = useRef(new Animated.Value(0)).current
  const rotateAnim = useRef(new Animated.Value(0)).current

  // Screen dimensions
  const screenDimensions = Dimensions.get('window')
  const isLandscape = screenDimensions.width > screenDimensions.height

  // ============================================
  // ANIMATION EFFECTS
  // ============================================

  // Fade in animation
  useEffect(() => {
    if (isLocked) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true
      }).start()
    } else {
      fadeAnim.setValue(0)
    }
  }, [isLocked, fadeAnim])

  // Pulse animation for status indicator
  useEffect(() => {
    if (isLocked) {
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true
          }),
          Animated.timing(pulseAnim, {
            toValue: 0,
            duration: 1500,
            useNativeDriver: true
          })
        ])
      )
      pulseAnimation.start()
      
      return () => pulseAnimation.stop()
    }
  }, [isLocked, pulseAnim])

  // Rotate animation for lock icon
  useEffect(() => {
    if (isLocked) {
      const rotateAnimation = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true
        })
      )
      rotateAnimation.start()
      
      return () => rotateAnimation.stop()
    }
  }, [isLocked, rotateAnim])

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    
    return () => clearInterval(timer)
  }, [])

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const handleEmergencyUnlock = useCallback(() => {
    Alert.alert(
      LOCK_TERMS.emergencyUnlock,
      LOCK_TERMS.managerRequired + '\n\n' + 
      '緊急ロック解除により、限定的な取引機能が利用可能になります。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '緊急解除',
          style: 'destructive',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)
            onEmergencyUnlock?.()
          }
        }
      ]
    )
  }, [onEmergencyUnlock])

  const handleNewDayStart = useCallback(() => {
    Alert.alert(
      LOCK_TERMS.newDayStart,
      '新しい営業日を開始しますか？\n\n' +
      'この操作により、POSシステムが新しい営業日用に初期化されます。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '営業日開始',
          style: 'default',
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
            onNewDayStart?.()
          }
        }
      ]
    )
  }, [onNewDayStart])

  // ============================================
  // RENDER HELPERS
  // ============================================

  const formatJapaneseDate = (date: Date) => {
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`
  }

  const formatJapaneseTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  }

  const formatCurrency = (amount: number) => {
    return `¥${amount.toLocaleString()}`
  }

  const getVarianceColor = (variance: number) => {
    if (Math.abs(variance) < 100) {
      return SalonXTabletTheme.colors.success
    } else if (variance > 0) {
      return SalonXTabletTheme.colors.warning
    } else {
      return SalonXTabletTheme.colors.error
    }
  }

  // ============================================
  // RENDER COMPONENTS
  // ============================================

  const renderStatusHeader = () => (
    <View style={styles.statusHeader}>
      <Animated.View
        style={[
          styles.statusIcon,
          {
            transform: [
              {
                rotate: rotateAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg']
                })
              }
            ]
          }
        ]}
      >
        <JapaneseText style={styles.lockIcon}>🔒</JapaneseText>
      </Animated.View>
      
      <View style={styles.statusText}>
        <JapaneseText style={styles.businessClosedText} weight="bold">
          {LOCK_TERMS.businessClosed}
        </JapaneseText>
        <Text style={styles.businessClosedDesc}>
          {LOCK_TERMS.businessClosedDesc}
        </Text>
        
        <Animated.View
          style={[
            styles.statusIndicator,
            {
              opacity: pulseAnim
            }
          ]}
        >
          <View style={[styles.statusDot, { backgroundColor: SalonXTabletTheme.colors.error }]} />
          <Text style={styles.statusLabel}>{LOCK_TERMS.locked}</Text>
        </Animated.View>
      </View>
    </View>
  )

  const renderTimeDisplay = () => (
    <Card style={styles.timeCard} mode="outlined">
      <Card.Content style={styles.timeContent}>
        <Text style={styles.currentDate}>{formatJapaneseDate(currentTime)}</Text>
        <JapaneseText style={styles.currentTime} weight="bold">
          {formatJapaneseTime(currentTime)}
        </JapaneseText>
      </Card.Content>
    </Card>
  )

  const renderEODSummary = () => {
    if (!eodSummary) return null

    return (
      <Card style={styles.summaryCard} mode="elevated">
        <Card.Title
          title={LOCK_TERMS.dailySummary}
          titleStyle={styles.summaryTitle}
        />
        
        <Card.Content>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{LOCK_TERMS.totalRevenue}</Text>
              <JapaneseText style={styles.summaryValue} weight="bold">
                {formatCurrency(eodSummary.totalRevenue)}
              </JapaneseText>
            </View>
            
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{LOCK_TERMS.transactionCount}</Text>
              <JapaneseText style={styles.summaryValue} weight="bold">
                {eodSummary.transactionCount} 件
              </JapaneseText>
            </View>
            
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{LOCK_TERMS.cashVariance}</Text>
              <JapaneseText 
                style={[
                  styles.summaryValue,
                  { color: getVarianceColor(eodSummary.cashVariance) }
                ]} 
                weight="bold"
              >
                {eodSummary.cashVariance >= 0 ? '+' : ''}{formatCurrency(Math.abs(eodSummary.cashVariance))}
              </JapaneseText>
            </View>
            
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>{LOCK_TERMS.staffCount}</Text>
              <JapaneseText style={styles.summaryValue} weight="bold">
                {eodSummary.staffCount} 名
              </JapaneseText>
            </View>
          </View>
          
          <View style={styles.summaryFooter}>
            <Text style={styles.summaryFooterText}>
              {LOCK_TERMS.closedBy}: {eodSummary.closedBy}
            </Text>
            <Text style={styles.summaryFooterText}>
              {LOCK_TERMS.closedAt}: {eodSummary.closedAt}
            </Text>
          </View>
        </Card.Content>
      </Card>
    )
  }

  const renderSystemStatus = () => (
    <Card style={styles.statusCard} mode="outlined">
      <Card.Content>
        <View style={styles.systemStatusRow}>
          <Text style={styles.systemStatusLabel}>{LOCK_TERMS.systemStatus}</Text>
          <View style={styles.systemStatusValue}>
            <View style={[styles.statusDot, { backgroundColor: SalonXTabletTheme.colors.error }]} />
            <Text style={styles.systemStatusText}>{LOCK_TERMS.posSystemLocked}</Text>
          </View>
        </View>
        
        <Text style={styles.systemStatusDesc}>
          {LOCK_TERMS.normalOperationDisabled}
        </Text>
        <Text style={styles.systemStatusDesc}>
          {LOCK_TERMS.contactManager}
        </Text>
      </Card.Content>
    </Card>
  )

  const renderActionButtons = () => (
    <View style={styles.actionContainer}>
      {showEmergencyUnlock && (
        <TabletButton
          size="large"
          variant="warning"
          onPress={handleEmergencyUnlock}
          icon="alert"
          style={styles.actionButton}
          fullWidth={!isLandscape}
        >
          {LOCK_TERMS.emergencyUnlock}
        </TabletButton>
      )}
      
      {showNewDayStart && (
        <TabletButton
          size="large"
          variant="success"
          onPress={handleNewDayStart}
          icon="calendar-plus"
          style={styles.actionButton}
          fullWidth={!isLandscape}
        >
          {LOCK_TERMS.newDayStart}
        </TabletButton>
      )}
    </View>
  )

  const renderThankYouMessage = () => (
    <View style={styles.thankYouContainer}>
      <JapaneseText style={styles.thankYouText} weight="medium">
        {LOCK_TERMS.thankYou}
      </JapaneseText>
    </View>
  )

  // ============================================
  // MAIN RENDER
  // ============================================

  if (!isLocked) {
    return null
  }

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim
        }
      ]}
    >
      <StatusBar 
        barStyle="light-content" 
        backgroundColor={SalonXTabletTheme.colors.error}
      />
      
      <View style={styles.content(isLandscape)}>
        <View style={styles.headerSection}>
          {renderStatusHeader()}
          {renderTimeDisplay()}
        </View>
        
        <View style={styles.mainSection}>
          {renderEODSummary()}
          {renderSystemStatus()}
        </View>
        
        <View style={styles.footerSection}>
          {renderActionButtons()}
          {renderThankYouMessage()}
        </View>
      </View>
    </Animated.View>
  )
}

// ============================================
// STYLES
// ============================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  content: (isLandscape: boolean) => ({
    flex: 1,
    padding: SalonXTabletTheme.spacing.lg,
    gap: SalonXTabletTheme.spacing.lg,
    flexDirection: isLandscape ? 'row' : 'column'
  }),
  headerSection: {
    flex: isLandscape ? 1 : undefined,
    gap: SalonXTabletTheme.spacing.md
  },
  mainSection: {
    flex: isLandscape ? 2 : 1,
    gap: SalonXTabletTheme.spacing.md
  },
  footerSection: {
    flex: isLandscape ? 1 : undefined,
    justifyContent: 'flex-end',
    gap: SalonXTabletTheme.spacing.md
  },
  
  // Status header
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SalonXTabletTheme.spacing.lg,
    padding: SalonXTabletTheme.spacing.lg,
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderRadius: moderateScale(16),
    elevation: 4,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4
  },
  statusIcon: {
    width: moderateScale(80),
    height: moderateScale(80),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: SalonXTabletTheme.colors.errorContainer,
    borderRadius: moderateScale(40),
    borderWidth: 3,
    borderColor: SalonXTabletTheme.colors.error
  },
  lockIcon: {
    fontSize: moderateScale(40)
  },
  statusText: {
    flex: 1
  },
  businessClosedText: {
    fontSize: moderateScale(28),
    color: SalonXTabletTheme.colors.error,
    marginBottom: moderateScale(4)
  },
  businessClosedDesc: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.md
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SalonXTabletTheme.spacing.sm
  },
  statusDot: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(6)
  },
  statusLabel: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.error
  },
  
  // Time display
  timeCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderColor: SalonXTabletTheme.colors.outline
  },
  timeContent: {
    alignItems: 'center'
  },
  currentDate: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: moderateScale(4)
  },
  currentTime: {
    fontSize: moderateScale(32),
    color: SalonXTabletTheme.colors.primary
  },
  
  // EOD Summary
  summaryCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: 2
  },
  summaryTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SalonXTabletTheme.spacing.md,
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  summaryItem: {
    flex: 1,
    minWidth: moderateScale(150),
    alignItems: 'center',
    padding: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant,
    borderRadius: moderateScale(8)
  },
  summaryLabel: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: moderateScale(4)
  },
  summaryValue: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.onSurface
  },
  summaryFooter: {
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline,
    paddingTop: SalonXTabletTheme.spacing.md,
    gap: moderateScale(4)
  },
  summaryFooterText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  // System status
  statusCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    borderColor: SalonXTabletTheme.colors.error
  },
  systemStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.md
  },
  systemStatusLabel: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  systemStatusValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SalonXTabletTheme.spacing.sm
  },
  systemStatusText: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.error
  },
  systemStatusDesc: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    lineHeight: moderateScale(16)
  },
  
  // Actions
  actionContainer: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.md,
    flexWrap: 'wrap'
  },
  actionButton: {
    flex: 1,
    minWidth: moderateScale(200),
    marginVertical: 0
  },
  
  // Thank you
  thankYouContainer: {
    alignItems: 'center',
    padding: SalonXTabletTheme.spacing.md
  },
  thankYouText: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  }
})

export default POSLockScreen