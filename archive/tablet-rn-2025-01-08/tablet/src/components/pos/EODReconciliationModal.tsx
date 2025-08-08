/**
 * End of Day (EOD) Reconciliation Modal - POS System
 * 
 * Comprehensive EOD reconciliation with:
 * - Cash counting interface with expected vs actual comparison
 * - Daily transaction summary report  
 * - Variance tracking and analysis
 * - Manager authentication required
 * - Japanese cultural compliance throughout
 */

import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  View,
  StyleSheet,
  Alert,
  ScrollView,
  Animated,
  Vibration
} from 'react-native'
import {
  Modal,
  Portal,
  Card,
  Text,
  TextInput,
  Divider,
  DataTable,
  ProgressBar
} from 'react-native-paper'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JapaneseText } from '../../theme/japaneseFonts'
import { TabletButton } from '../ui/TabletButton'
import { JAPANESE_TERMS } from '../../utils/culturalCompliance'
import { moderateScale } from 'react-native-size-matters'
import * as Haptics from 'expo-haptics'
import TransactionService from '../../services/TransactionService'
import type { TransactionStats } from '../../services/TransactionService'

// ============================================
// TYPES & INTERFACES  
// ============================================

export interface EODData {
  expectedCash: number
  actualCash: number
  variance: number
  transactionSummary: TransactionStats
  staffBreakdown: StaffPerformance[]
  reportDetails: EODReportData
}

export interface StaffPerformance {
  staffId: string
  staffName: string
  totalTransactions: number
  totalRevenue: number
  serviceRevenue: number
  productRevenue: number
  averageTransaction: number
}

export interface EODReportData {
  dailyTotal: number
  transactionCount: number
  serviceRevenue: number
  productRevenue: number
  taxCollected: number
  discountsGiven: number
  cashTransactions: number
  cardTransactions: number
  digitalTransactions: number
  averageTransactionValue: number
  peakHour: string
  topServices: Array<{ name: string; count: number; revenue: number }>
  topProducts: Array<{ name: string; count: number; revenue: number }>
}

interface EODReconciliationModalProps {
  visible: boolean
  onDismiss: () => void
  onEODComplete: (eodData: EODData) => void
  onPOSLocked: () => void
  requiredManagerPin?: string
}

// ============================================
// CONSTANTS
// ============================================

const EOD_TERMS = {
  title: '営業終了処理',
  subtitle: '売上集計とキャッシュドロワーの確認',
  managerAuth: '管理者認証',
  managerAuthDesc: '営業終了処理には管理者権限が必要です',
  cashCounting: '現金精算',
  expectedCash: '予定現金額',
  actualCash: '実際現金額',
  variance: '差額',
  transactionSummary: '取引概要',
  staffBreakdown: 'スタッフ別実績',
  finalizePOS: 'POS終了',
  lockPOS: 'POS をロック',
  generateReport: 'レポート生成',
  businessClosed: '営業終了',
  variance_positive: '現金過剰',
  variance_negative: '現金不足',
  variance_match: '現金一致',
  processing: '処理中...',
  error: '申し訳ございません、エラーが発生しました',
  success: '営業終了処理が完了しました',
  confirmLock: 'POS をロックしてよろしいですか？',
  lockConfirm: 'はい、ロックします',
  cancel: 'キャンセル'
} as const

const DEFAULT_MANAGER_PIN = '1234'

// Number pad for PIN entry
const NUMBER_PAD = [
  ['1', '2', '3'],
  ['4', '5', '6'], 
  ['7', '8', '9'],
  ['', '0', '⌫']
]

// ============================================
// MAIN COMPONENT
// ============================================

export const EODReconciliationModal: React.FC<EODReconciliationModalProps> = ({
  visible,
  onDismiss,
  onEODComplete,
  onPOSLocked,
  requiredManagerPin = DEFAULT_MANAGER_PIN
}) => {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [pin, setPin] = useState('')
  const [pinAttempts, setPinAttempts] = useState(0)
  const [isLocked, setIsLocked] = useState(false)
  
  // EOD process state
  const [step, setStep] = useState<'auth' | 'counting' | 'summary' | 'finalize'>('auth')
  const [loading, setLoading] = useState(false)
  const [actualCash, setActualCash] = useState('')
  
  // Data state
  const [transactionStats, setTransactionStats] = useState<TransactionStats | null>(null)
  const [staffPerformance, setStaffPerformance] = useState<StaffPerformance[]>([])
  const [reportData, setReportData] = useState<EODReportData | null>(null)
  
  // Animation refs
  const shakeAnim = useRef(new Animated.Value(0)).current
  const progressAnim = useRef(new Animated.Value(0)).current

  // ============================================
  // AUTHENTICATION LOGIC
  // ============================================

  const handleNumberPress = useCallback((value: string) => {
    if (isLocked || loading) return

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

    if (value === '⌫') {
      setPin(prev => prev.slice(0, -1))
    } else if (value !== '' && pin.length < 6) {
      setPin(prev => prev + value)
    }
  }, [pin, isLocked, loading])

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

  const handleAuthentication = useCallback(async () => {
    if (pin.length < 4) {
      Alert.alert('エラー', 'PINは4桁以上で入力してください')
      return
    }

    setLoading(true)
    
    // Simulate authentication delay
    await new Promise(resolve => setTimeout(resolve, 500))

    if (pin === requiredManagerPin) {
      setIsAuthenticated(true)
      setStep('counting')
      setPinAttempts(0)
      setPin('')
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
      
      // Start loading transaction data
      loadEODData()
    } else {
      const newAttempts = pinAttempts + 1
      setPinAttempts(newAttempts)
      
      animateWrongPin()
      Vibration.vibrate([0, 100, 100, 100])
      
      if (newAttempts >= 3) {
        setIsLocked(true)
        setPin('')
        
        Alert.alert(
          'アクセス拒否',
          'PINの入力に3回失敗しました。\n30秒間ロックされます。',
          [{ text: 'OK' }]
        )
        
        setTimeout(() => {
          setIsLocked(false)
          setPinAttempts(0)
        }, 30000)
      } else {
        setPin('')
        Alert.alert(
          'PINエラー',
          `PINが正しくありません。\n残り試行回数: ${3 - newAttempts}回`
        )
      }
    }
    
    setLoading(false)
  }, [pin, requiredManagerPin, pinAttempts, animateWrongPin])

  // ============================================
  // DATA LOADING LOGIC
  // ============================================

  const loadEODData = useCallback(async () => {
    try {
      setLoading(true)
      
      // Animate progress
      Animated.timing(progressAnim, {
        toValue: 0.3,
        duration: 500,
        useNativeDriver: false
      }).start()

      // Get transaction stats
      const stats = await TransactionService.getTodayStats()
      setTransactionStats(stats)
      
      Animated.timing(progressAnim, {
        toValue: 0.6,
        duration: 500,
        useNativeDriver: false
      }).start()

      // Get staff performance (mock data for now)
      const mockStaffPerformance: StaffPerformance[] = [
        {
          staffId: 'staff-1',
          staffName: '田中 美香',
          totalTransactions: 8,
          totalRevenue: 45000,
          serviceRevenue: 35000,
          productRevenue: 10000,
          averageTransaction: 5625
        },
        {
          staffId: 'staff-2',
          staffName: '佐藤 健太',
          totalTransactions: 6,
          totalRevenue: 32000,
          serviceRevenue: 25000,
          productRevenue: 7000,
          averageTransaction: 5333
        }
      ]
      setStaffPerformance(mockStaffPerformance)
      
      Animated.timing(progressAnim, {
        toValue: 0.9,
        duration: 500,
        useNativeDriver: false
      }).start()

      // Generate report data
      const reportData: EODReportData = {
        dailyTotal: stats.todayTotal,
        transactionCount: stats.todayCount,
        serviceRevenue: stats.serviceRevenue,
        productRevenue: stats.productRevenue,
        taxCollected: Math.floor(stats.todayTotal * 0.1),
        discountsGiven: 2500, // Mock data
        cashTransactions: stats.cashTransactions,
        cardTransactions: stats.cardTransactions,
        digitalTransactions: 0, // Not tracked yet
        averageTransactionValue: stats.averageTransaction,
        peakHour: `${stats.peakHour}:00`,
        topServices: [
          { name: 'カット', count: 12, revenue: 48000 },
          { name: 'カラー', count: 8, revenue: 64000 },
          { name: 'パーマ', count: 3, revenue: 36000 }
        ],
        topProducts: [
          { name: 'シャンプー', count: 5, revenue: 15000 },
          { name: 'トリートメント', count: 3, revenue: 13500 },
          { name: 'ヘアワックス', count: 2, revenue: 5600 }
        ]
      }
      setReportData(reportData)
      
      Animated.timing(progressAnim, {
        toValue: 1.0,
        duration: 500,
        useNativeDriver: false
      }).start()

    } catch (error) {
      Alert.alert('エラー', EOD_TERMS.error)
      console.error('EOD data loading failed:', error)
    } finally {
      setLoading(false)
    }
  }, [progressAnim])

  // ============================================
  // CASH COUNTING LOGIC  
  // ============================================

  const calculateExpectedCash = useCallback((): number => {
    if (!transactionStats) return 0
    
    // Expected cash = cash transactions total
    // This is simplified - in reality would include opening cash, deposits, withdrawals
    return transactionStats.todayTotal * (transactionStats.cashTransactions / transactionStats.todayCount || 0)
  }, [transactionStats])

  const calculateVariance = useCallback((): number => {
    const expected = calculateExpectedCash()
    const actual = parseFloat(actualCash) || 0
    return actual - expected
  }, [actualCash, calculateExpectedCash])

  const getVarianceStatus = useCallback(() => {
    const variance = calculateVariance()
    
    if (Math.abs(variance) < 100) {
      return { status: 'match', color: SalonXTabletTheme.colors.success, text: EOD_TERMS.variance_match }
    } else if (variance > 0) {
      return { status: 'positive', color: SalonXTabletTheme.colors.warning, text: EOD_TERMS.variance_positive }
    } else {
      return { status: 'negative', color: SalonXTabletTheme.colors.error, text: EOD_TERMS.variance_negative }
    }
  }, [calculateVariance])

  // ============================================
  // FINALIZATION LOGIC
  // ============================================

  const handleEODComplete = useCallback(async () => {
    try {
      setLoading(true)
      
      const expectedCash = calculateExpectedCash()
      const actualCashAmount = parseFloat(actualCash) || 0
      const variance = actualCashAmount - expectedCash

      const eodData: EODData = {
        expectedCash,
        actualCash: actualCashAmount,
        variance,
        transactionSummary: transactionStats!,
        staffBreakdown: staffPerformance,
        reportDetails: reportData!
      }

      // Simulate EOD processing
      await new Promise(resolve => setTimeout(resolve, 1500))

      Alert.alert(
        '営業終了処理完了',
        EOD_TERMS.success,
        [
          {
            text: 'OK',
            onPress: () => {
              onEODComplete(eodData)
              onPOSLocked()
              onDismiss()
            }
          }
        ]
      )

    } catch (error) {
      Alert.alert('エラー', EOD_TERMS.error)
      console.error('EOD completion failed:', error)
    } finally {
      setLoading(false)
    }
  }, [actualCash, calculateExpectedCash, transactionStats, staffPerformance, reportData, onEODComplete, onPOSLocked, onDismiss])

  const handlePOSLock = useCallback(() => {
    Alert.alert(
      EOD_TERMS.confirmLock,
      '営業終了処理を完了し、POSシステムをロックします。',
      [
        { text: EOD_TERMS.cancel, style: 'cancel' },
        {
          text: EOD_TERMS.lockConfirm,
          style: 'destructive',
          onPress: handleEODComplete
        }
      ]
    )
  }, [handleEODComplete])

  // ============================================
  // RENDER FUNCTIONS
  // ============================================

  const renderAuthStep = () => (
    <View style={styles.stepContainer}>
      <Card style={styles.authCard} mode="elevated">
        <Card.Title
          title={EOD_TERMS.managerAuth}
          titleStyle={styles.stepTitle}
          subtitle={EOD_TERMS.managerAuthDesc}
          subtitleStyle={styles.stepSubtitle}
        />
        
        <Card.Content>
          {isLocked && (
            <Card style={styles.lockoutCard} mode="outlined">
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

          {pinAttempts > 0 && !isLocked && (
            <Text style={styles.errorText}>
              PINが正しくありません (試行回数: {pinAttempts}/3)
            </Text>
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
                    size="medium"
                    variant={number === '⌫' ? 'outline' : 'secondary'}
                    onPress={() => handleNumberPress(number)}
                    style={[
                      styles.numberButton,
                      number === '' && styles.emptyButton
                    ]}
                    disabled={isLocked || loading || number === ''}
                  >
                    {number}
                  </TabletButton>
                ))}
              </View>
            ))}
          </View>

          <TabletButton
            size="large"
            variant="success"
            onPress={handleAuthentication}
            disabled={pin.length < 4 || isLocked || loading}
            loading={loading}
            icon="key"
            fullWidth
            style={styles.authButton}
          >
            認証して営業終了処理を開始
          </TabletButton>
        </Card.Content>
      </Card>
    </View>
  )

  const renderCountingStep = () => (
    <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.stepContainer}>
        {/* Progress */}
        <Card style={styles.progressCard} mode="outlined">
          <Card.Content>
            <Text style={styles.progressText}>データ読み込み中...</Text>
            <ProgressBar 
              progress={progressAnim}
              color={SalonXTabletTheme.colors.primary}
              style={styles.progressBar}
            />
          </Card.Content>
        </Card>

        {transactionStats && (
          <>
            {/* Cash Counting */}
            <Card style={styles.countingCard} mode="elevated">
              <Card.Title
                title={EOD_TERMS.cashCounting}
                titleStyle={styles.stepTitle}
                subtitle="キャッシュドロワー内の現金を数えて入力してください"
                subtitleStyle={styles.stepSubtitle}
              />
              
              <Card.Content>
                <View style={styles.cashRow}>
                  <View style={styles.cashField}>
                    <Text style={styles.cashLabel}>{EOD_TERMS.expectedCash}</Text>
                    <Text style={styles.expectedAmount}>
                      ¥{calculateExpectedCash().toLocaleString()}
                    </Text>
                  </View>
                  
                  <View style={styles.cashField}>
                    <Text style={styles.cashLabel}>{EOD_TERMS.actualCash}</Text>
                    <TextInput
                      mode="outlined"
                      value={actualCash}
                      onChangeText={setActualCash}
                      keyboardType="numeric"
                      placeholder="0"
                      style={styles.cashInput}
                      left={<TextInput.Icon icon="currency-jpy" />}
                    />
                  </View>
                </View>

                {actualCash && (
                  <View style={styles.varianceSection}>
                    <Divider style={styles.divider} />
                    <View style={styles.varianceRow}>
                      <Text style={styles.varianceLabel}>{EOD_TERMS.variance}</Text>
                      <Text style={[
                        styles.varianceAmount,
                        { color: getVarianceStatus().color }
                      ]}>
                        {calculateVariance() >= 0 ? '+' : ''}¥{Math.abs(calculateVariance()).toLocaleString()}
                      </Text>
                    </View>
                    <Text style={[
                      styles.varianceStatus,
                      { color: getVarianceStatus().color }
                    ]}>
                      {getVarianceStatus().text}
                    </Text>
                  </View>
                )}
              </Card.Content>
            </Card>

            {/* Transaction Summary */}
            <Card style={styles.summaryCard} mode="elevated">
              <Card.Title
                title={EOD_TERMS.transactionSummary}
                titleStyle={styles.stepTitle}
              />
              
              <Card.Content>
                <DataTable>
                  <DataTable.Row>
                    <DataTable.Cell>本日売上合計</DataTable.Cell>
                    <DataTable.Cell numeric>
                      <JapaneseText weight="bold">
                        ¥{transactionStats.todayTotal.toLocaleString()}
                      </JapaneseText>
                    </DataTable.Cell>
                  </DataTable.Row>
                  
                  <DataTable.Row>
                    <DataTable.Cell>取引件数</DataTable.Cell>
                    <DataTable.Cell numeric>
                      {transactionStats.todayCount} 件
                    </DataTable.Cell>
                  </DataTable.Row>
                  
                  <DataTable.Row>
                    <DataTable.Cell>平均取引額</DataTable.Cell>
                    <DataTable.Cell numeric>
                      ¥{Math.round(transactionStats.averageTransaction).toLocaleString()}
                    </DataTable.Cell>
                  </DataTable.Row>
                  
                  <DataTable.Row>
                    <DataTable.Cell>現金取引</DataTable.Cell>
                    <DataTable.Cell numeric>
                      {transactionStats.cashTransactions} 件
                    </DataTable.Cell>
                  </DataTable.Row>
                  
                  <DataTable.Row>
                    <DataTable.Cell>カード取引</DataTable.Cell>
                    <DataTable.Cell numeric>
                      {transactionStats.cardTransactions} 件
                    </DataTable.Cell>
                  </DataTable.Row>
                </DataTable>
              </Card.Content>
            </Card>

            {/* Staff Performance */}
            <Card style={styles.staffCard} mode="elevated">
              <Card.Title
                title={EOD_TERMS.staffBreakdown}
                titleStyle={styles.stepTitle}
              />
              
              <Card.Content>
                {staffPerformance.map((staff, index) => (
                  <View key={staff.staffId} style={styles.staffRow}>
                    <View style={styles.staffInfo}>
                      <Text style={styles.staffName}>{staff.staffName}</Text>
                      <Text style={styles.staffStats}>
                        {staff.totalTransactions}件 / ¥{staff.totalRevenue.toLocaleString()}
                      </Text>
                    </View>
                    <View style={styles.staffRevenue}>
                      <Text style={styles.revenueAmount}>
                        ¥{staff.totalRevenue.toLocaleString()}
                      </Text>
                      <Text style={styles.averageAmount}>
                        平均: ¥{Math.round(staff.averageTransaction).toLocaleString()}
                      </Text>
                    </View>
                  </View>
                ))}
              </Card.Content>
            </Card>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TabletButton
                size="large"
                variant="outline"
                onPress={onDismiss}
                style={styles.cancelButton}
                disabled={loading}
                fullWidth
              >
                {EOD_TERMS.cancel}
              </TabletButton>
              
              <TabletButton
                size="large"
                variant="error"
                onPress={handlePOSLock}
                disabled={!actualCash || loading}
                loading={loading}
                icon="lock"
                fullWidth
                style={styles.lockButton}
              >
                {EOD_TERMS.lockPOS}
              </TabletButton>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  )

  // Reset state when modal opens/closes
  useEffect(() => {
    if (visible) {
      setIsAuthenticated(false)
      setStep('auth')
      setPin('')
      setPinAttempts(0)
      setIsLocked(false)
      setActualCash('')
      setTransactionStats(null)
      setStaffPerformance([])
      setReportData(null)
      progressAnim.setValue(0)
    }
  }, [visible, progressAnim])

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={styles.modalContainer}
        dismissable={!loading && !isLocked}
      >
        <Animated.View
          style={[
            styles.modalContent,
            {
              transform: [{ translateX: shakeAnim }]
            }
          ]}
        >
          <Card style={styles.mainCard} mode="elevated">
            <Card.Title
              title={EOD_TERMS.title}
              titleStyle={styles.modalTitle}
              subtitle={EOD_TERMS.subtitle}
              subtitleStyle={styles.modalSubtitle}
            />

            {step === 'auth' && renderAuthStep()}
            {(step === 'counting' || step === 'summary' || step === 'finalize') && renderCountingStep()}
          </Card>
        </Animated.View>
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
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: SalonXTabletTheme.spacing.lg
  },
  modalContent: {
    width: '100%',
    maxWidth: moderateScale(900),
    maxHeight: '90%'
  },
  mainCard: {
    backgroundColor: SalonXTabletTheme.colors.surface,
    elevation: SalonXTabletTheme.salon.elevation.modal
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  modalSubtitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  scrollContainer: {
    maxHeight: moderateScale(600)
  },
  stepContainer: {
    padding: SalonXTabletTheme.spacing.md,
    gap: SalonXTabletTheme.spacing.md
  },
  
  // Authentication styles
  authCard: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  stepTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  stepSubtitle: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  lockoutCard: {
    marginBottom: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  lockoutText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onErrorContainer,
    textAlign: 'center'
  },
  lockoutSubtext: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onErrorContainer,
    textAlign: 'center',
    marginTop: 4
  },
  errorText: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.error,
    textAlign: 'center',
    marginBottom: SalonXTabletTheme.spacing.md
  },
  pinSection: {
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.lg
  },
  pinLabel: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  pinDisplay: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.sm
  },
  pinDot: {
    width: moderateScale(12),
    height: moderateScale(12),
    borderRadius: moderateScale(6),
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
    width: moderateScale(60),
    height: moderateScale(50),
    marginVertical: 0
  },
  emptyButton: {
    opacity: 0,
    pointerEvents: 'none'
  },
  authButton: {
    marginVertical: 0
  },
  
  // Progress styles
  progressCard: {
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  progressText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  progressBar: {
    height: moderateScale(6),
    borderRadius: moderateScale(3)
  },
  
  // Cash counting styles
  countingCard: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  cashRow: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.lg,
    marginBottom: SalonXTabletTheme.spacing.md
  },
  cashField: {
    flex: 1
  },
  cashLabel: {
    fontSize: moderateScale(12),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  expectedAmount: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary,
    textAlign: 'center',
    padding: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.primaryContainer,
    borderRadius: moderateScale(8)
  },
  cashInput: {
    fontSize: moderateScale(16),
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  varianceSection: {
    marginTop: SalonXTabletTheme.spacing.md
  },
  divider: {
    marginVertical: SalonXTabletTheme.spacing.md
  },
  varianceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  varianceLabel: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  varianceAmount: {
    fontSize: moderateScale(18),
    fontWeight: '600'
  },
  varianceStatus: {
    fontSize: moderateScale(12),
    fontWeight: '500',
    textAlign: 'center'
  },
  
  // Summary styles
  summaryCard: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  
  // Staff styles
  staffCard: {
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  staffRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SalonXTabletTheme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: SalonXTabletTheme.colors.outline
  },
  staffInfo: {
    flex: 1
  },
  staffName: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  staffStats: {
    fontSize: moderateScale(12),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  staffRevenue: {
    alignItems: 'flex-end'
  },
  revenueAmount: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.primary
  },
  averageAmount: {
    fontSize: moderateScale(11),
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  
  // Action buttons
  actionButtons: {
    flexDirection: 'row',
    gap: SalonXTabletTheme.spacing.md,
    marginTop: SalonXTabletTheme.spacing.lg
  },
  cancelButton: {
    flex: 1,
    marginVertical: 0
  },
  lockButton: {
    flex: 2,
    marginVertical: 0
  }
})

export default EODReconciliationModal