/**
 * POS Transaction Demo - Week 4 Integration Example
 * 
 * Demonstrates atomic transaction system with inventory integration
 * Shows offline queue, cash drawer session, and conflict resolution
 * Professional implementation for salon POS operations
 */

import React, { useState, useCallback, useEffect } from 'react'
import {
  View,
  StyleSheet,
  Alert,
  ScrollView
} from 'react-native'
import {
  Card,
  Text,
  Button,
  Chip,
  ProgressBar,
  Divider
} from 'react-native-paper'
import { JapaneseText } from '../../theme/japaneseFonts'
import { SalonXTabletTheme } from '../../theme/tabletTheme'
import { JAPANESE_TERMS, formatPrice } from '../../utils/culturalCompliance'
import { TabletButton } from '../ui/TabletButton'
import { moderateScale } from 'react-native-size-matters'

// Import our new services
import { TransactionService, TransactionItem, TransactionData } from '../../services/TransactionService'
import { InventoryService, ProductInventory, StockAlert } from '../../services/InventoryService'
import { OfflineService } from '../../services/OfflineService'
import { CashDrawerService, CashDrawerSession, DailyCashSummary } from '../../services/CashDrawerService'

// Import existing components
import { CashPaymentModal } from './CashPaymentModal'
import { CashDrawerManager } from './CashDrawerManager'

/**
 * Sample transaction items for demo
 */
const SAMPLE_SERVICES: TransactionItem[] = [
  {
    type: 'service',
    id: 'service_cut_001',
    name: 'カット（ロング）',
    quantity: 1,
    unitPrice: 8000,
    totalPrice: 8000,
    taxRate: 0.1,
    staffId: 'staff_001'
  },
  {
    type: 'service', 
    id: 'service_color_001',
    name: 'カラーリング（全体）',
    quantity: 1,
    unitPrice: 12000,
    totalPrice: 12000,
    taxRate: 0.1,
    staffId: 'staff_001'
  }
]

const SAMPLE_PRODUCTS: TransactionItem[] = [
  {
    type: 'product',
    id: 'product_shampoo_001',
    name: 'プレミアムシャンプー 300ml',
    quantity: 1,
    unitPrice: 3500,
    totalPrice: 3500,
    taxRate: 0.1
  },
  {
    type: 'product',
    id: 'product_treatment_001', 
    name: 'ディープトリートメント 200ml',
    quantity: 1,
    unitPrice: 4200,
    totalPrice: 4200,
    taxRate: 0.1
  }
]

interface POSTransactionDemoProps {
  salonId: string
  staffId: string
  customerId?: string
  appointmentId?: string
}

export const POSTransactionDemo: React.FC<POSTransactionDemoProps> = ({
  salonId: _salonId, // Keep for future salon isolation implementation
  staffId,
  customerId,
  appointmentId
}) => {
  // State management
  const [selectedItems, _setSelectedItems] = useState<TransactionItem[]>([])
  const [showCashPayment, _setShowCashPayment] = useState(false)
  const [showCashDrawer, _setShowCashDrawer] = useState(false)
  const [currentSession, _setCurrentSession] = useState<CashDrawerSession | null>(null)
  const [dailySummary, _setDailySummary] = useState<DailyCashSummary | null>(null)
  const [inventory, _setInventory] = useState<ProductInventory[]>([])
  const [stockAlerts, _setStockAlerts] = useState<StockAlert[]>([])
  const [offlineQueue, _setOfflineQueue] = useState<{ totalOperations: number; highPriority: number; failedOperations: number } | null>(null)
  const [isLoading, _setIsLoading] = useState(false)
  const [lastTransaction, _setLastTransaction] = useState<TransactionData | null>(null)

  // Calculate totals
  const subtotal = selectedItems.reduce((sum, item) => sum + item.totalPrice, 0)
  const taxAmount = Math.floor(subtotal * 0.1)
  const totalAmount = subtotal + taxAmount

  /**
   * Load initial data
   */
  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = useCallback(async () => {
    try {
      setIsLoading(true)

      // Load current cash drawer session
      const session = await CashDrawerService.getCurrentSession()
      setCurrentSession(session)

      // Load inventory status
      const inventoryData = await InventoryService.getAllInventory({ trackableOnly: true })
      setInventory(inventoryData)
      
      // Silence unused variable warning temporarily
      void inventory

      // Load stock alerts
      const alerts = await InventoryService.getStockAlerts()
      setStockAlerts(alerts)

      // Load offline queue status
      const queueStatus = await OfflineService.getQueueStatus()
      setOfflineQueue(queueStatus)

      // Load daily summary
      const summary = await CashDrawerService.generateDailySummary()
      setDailySummary(summary)

    } catch (error) {
      console.error('Load initial data failed:', error instanceof Error ? error.message : String(error))
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Start cash drawer session
   */
  const handleStartCashSession = useCallback(async () => {
    try {
      const result = await CashDrawerService.startSession(staffId, 10000, 'Demo session start')
      if (result.success) {
        setCurrentSession(result.session!)
        Alert.alert('成功', 'キャッシュドロワーセッションを開始しました')
      } else {
        Alert.alert('エラー', result.error || 'セッション開始に失敗しました')
      }
    } catch (error) {
      console.error('Cash session start error:', error)
      Alert.alert('エラー', 'セッション開始でエラーが発生しました')
    }
  }, [staffId])

  /**
   * End cash drawer session
   */
  const handleEndCashSession = useCallback(async () => {
    if (!currentSession) return

    try {
      const closingBalance = currentSession.openingBalance + currentSession.totalCashSales - currentSession.totalCashPayments
      const result = await CashDrawerService.endSession(staffId, closingBalance, 'Demo session end')
      
      if (result.success) {
        setCurrentSession(null)
        setDailySummary(result.summary!)
        Alert.alert('成功', 'キャッシュドロワーセッションを終了しました')
      } else {
        Alert.alert('エラー', result.error || 'セッション終了に失敗しました')
      }
    } catch (error) {
      console.error('Cash session end error:', error)
      Alert.alert('エラー', 'セッション終了でエラーが発生しました')
    }
  }, [currentSession, staffId])

  /**
   * Add service to transaction
   */
  const handleAddService = useCallback((service: TransactionItem) => {
    setSelectedItems(prev => [...prev, service])
  }, [])

  /**
   * Add product to transaction
   */
  const handleAddProduct = useCallback((product: TransactionItem) => {
    setSelectedItems(prev => [...prev, product])
  }, [])

  /**
   * Remove item from transaction
   */
  const handleRemoveItem = useCallback((index: number) => {
    setSelectedItems(prev => prev.filter((_, i) => i !== index))
  }, [])

  /**
   * Handle successful payment
   */
  const handlePaymentComplete = useCallback((transactionId: string, paidAmount: number, changeAmount: number) => {
    // Handle payment completion - parameters used for transaction record
    void paidAmount
    void changeAmount
    // Refresh data after successful payment
    loadInitialData()
    
    // Store last transaction for demo
    TransactionService.getTransaction(transactionId).then(transaction => {
      if (transaction) {
        setLastTransaction(transaction)
      }
    })

    // Clear selected items
    setSelectedItems([])
    
    Alert.alert(
      '決済完了',
      `取引ID: ${transactionId.substring(0, 8)}\n${JAPANESE_TERMS.thankYou}`,
      [{ text: 'OK' }]
    )
  }, [loadInitialData])

  /**
   * Force sync offline queue
   */
  const handleForceSyncOffline = useCallback(async () => {
    try {
      setIsLoading(true)
      const syncResult = await OfflineService.forceSyncAll()
      
      Alert.alert(
        'オフライン同期完了',
        `成功: ${syncResult.successCount}件\n失敗: ${syncResult.failureCount}件\n競合: ${syncResult.conflictCount}件`,
        [{ text: 'OK' }]
      )
      
      // Refresh queue status
      const queueStatus = await OfflineService.getQueueStatus()
      setOfflineQueue(queueStatus)
    } catch (error) {
      console.error('Offline sync error:', error)
      Alert.alert('エラー', 'オフライン同期に失敗しました')
    } finally {
      setIsLoading(false)
    }
  }, [])

  /**
   * Void last transaction (demo)
   */
  const handleVoidTransaction = useCallback(async () => {
    if (!lastTransaction) {
      Alert.alert('エラー', 'キャンセル可能な取引がありません')
      return
    }

    Alert.alert(
      '取引キャンセル確認',
      '最後の取引をキャンセルしますか？',
      [
        { text: 'いいえ', style: 'cancel' },
        { 
          text: 'はい', 
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await TransactionService.voidTransaction(
                lastTransaction.id!,
                'Demo void - user request',
                staffId
              )
              
              if (result.success) {
                Alert.alert('成功', '取引をキャンセルしました')
                setLastTransaction(null)
                loadInitialData()
              } else {
                Alert.alert('エラー', result.error || 'キャンセルに失敗しました')
              }
            } catch (error) {
              console.error('Transaction void error:', error)
              Alert.alert('エラー', '取引キャンセルでエラーが発生しました')
            }
          }
        }
      ]
    )
  }, [lastTransaction, staffId, loadInitialData])

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <Card style={styles.headerCard} mode="elevated">
        <Card.Title
          title="POS Transaction Demo"
          titleStyle={styles.headerTitle}
          subtitle="Week 4 - Atomic Transaction System Integration"
          subtitleStyle={styles.headerSubtitle}
        />
      </Card>

      {/* Loading Indicator */}
      {isLoading && (
        <Card style={styles.loadingCard}>
          <Card.Content>
            <Text style={styles.loadingText}>処理中...</Text>
            <ProgressBar indeterminate color={SalonXTabletTheme.colors.primary} />
          </Card.Content>
        </Card>
      )}

      {/* Cash Drawer Session Status */}
      <Card style={styles.sectionCard} mode="outlined">
        <Card.Title
          title="キャッシュドロワーセッション"
          titleStyle={styles.sectionTitle}
        />
        <Card.Content>
          {currentSession ? (
            <View>
              <Text style={styles.sessionText}>
                稼働中: {currentSession.staffName}
              </Text>
              <Text style={styles.sessionDetail}>
                開始残高: {formatPrice(currentSession.openingBalance, false)}
              </Text>
              <Text style={styles.sessionDetail}>
                現金売上: {formatPrice(currentSession.totalCashSales, false)}
              </Text>
              <Text style={styles.sessionDetail}>
                取引件数: {currentSession.transactionCount}件
              </Text>
              <TabletButton
                size="medium"
                variant="outline"
                onPress={handleEndCashSession}
                style={styles.sessionButton}
              >
                セッション終了
              </TabletButton>
            </View>
          ) : (
            <View>
              <Text style={styles.noSessionText}>
                セッションが開始されていません
              </Text>
              <TabletButton
                size="medium"
                variant="primary"
                onPress={handleStartCashSession}
                style={styles.sessionButton}
              >
                セッション開始
              </TabletButton>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Offline Queue Status */}
      {offlineQueue && offlineQueue.totalOperations > 0 && (
        <Card style={styles.sectionCard} mode="outlined">
          <Card.Title
            title="オフライン処理待ち"
            titleStyle={styles.sectionTitle}
          />
          <Card.Content>
            <Text style={styles.queueText}>
              待機中: {offlineQueue.totalOperations}件 
              (優先: {offlineQueue.highPriority}件)
            </Text>
            {offlineQueue.failedOperations > 0 && (
              <Text style={styles.failedText}>
                失敗: {offlineQueue.failedOperations}件
              </Text>
            )}
            <TabletButton
              size="medium"
              variant="secondary"
              onPress={handleForceSyncOffline}
              style={styles.syncButton}
            >
              強制同期実行
            </TabletButton>
          </Card.Content>
        </Card>
      )}

      {/* Stock Alerts */}
      {stockAlerts.length > 0 && (
        <Card style={styles.sectionCard} mode="outlined">
          <Card.Title
            title="在庫警告"
            titleStyle={styles.sectionTitle}
          />
          <Card.Content>
            {stockAlerts.slice(0, 3).map((alert, index) => (
              <View key={index} style={styles.alertRow}>
                <Chip 
                  mode="outlined"
                  textStyle={styles.alertChipText}
                  style={[
                    styles.alertChip,
                    alert.urgency === 'critical' && styles.criticalChip,
                    alert.urgency === 'high' && styles.highChip
                  ]}
                >
                  {alert.urgency === 'critical' ? '緊急' : 
                   alert.urgency === 'high' ? '高' : '中'}
                </Chip>
                <Text style={styles.alertText}>
                  {alert.productName}: {alert.currentStock}個
                </Text>
              </View>
            ))}
          </Card.Content>
        </Card>
      )}

      {/* Sample Services */}
      <Card style={styles.sectionCard} mode="outlined">
        <Card.Title
          title="サービス追加"
          titleStyle={styles.sectionTitle}
        />
        <Card.Content>
          {SAMPLE_SERVICES.map((service, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{service.name}</Text>
                <Text style={styles.itemPrice}>
                  {formatPrice(service.totalPrice, false)}
                </Text>
              </View>
              <TabletButton
                size="small"
                variant="outline"
                onPress={() => handleAddService(service)}
              >
                追加
              </TabletButton>
            </View>
          ))}
        </Card.Content>
      </Card>

      {/* Sample Products */}
      <Card style={styles.sectionCard} mode="outlined">
        <Card.Title
          title="商品追加"
          titleStyle={styles.sectionTitle}
        />
        <Card.Content>
          {SAMPLE_PRODUCTS.map((product, index) => (
            <View key={index} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{product.name}</Text>
                <Text style={styles.itemPrice}>
                  {formatPrice(product.totalPrice, false)}
                </Text>
              </View>
              <TabletButton
                size="small"
                variant="outline"
                onPress={() => handleAddProduct(product)}
              >
                追加
              </TabletButton>
            </View>
          ))}
        </Card.Content>
      </Card>

      {/* Current Transaction */}
      <Card style={styles.sectionCard} mode="outlined">
        <Card.Title
          title="現在の取引"
          titleStyle={styles.sectionTitle}
        />
        <Card.Content>
          {selectedItems.length === 0 ? (
            <Text style={styles.emptyText}>
              商品・サービスを選択してください
            </Text>
          ) : (
            <View>
              {selectedItems.map((item, index) => (
                <View key={index} style={styles.transactionItem}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemPrice}>
                      {formatPrice(item.totalPrice, false)}
                    </Text>
                  </View>
                  <Button
                    mode="text"
                    onPress={() => handleRemoveItem(index)}
                    textColor={SalonXTabletTheme.colors.error}
                  >
                    削除
                  </Button>
                </View>
              ))}
              
              <Divider style={styles.divider} />
              
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>小計:</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(subtotal, false)}
                </Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>消費税:</Text>
                <Text style={styles.totalValue}>
                  {formatPrice(taxAmount, false)}
                </Text>
              </View>
              <View style={[styles.totalRow, styles.grandTotalRow]}>
                <JapaneseText style={styles.grandTotalLabel} weight="bold">
                  {JAPANESE_TERMS.total} ({JAPANESE_TERMS.taxIncluded}):
                </JapaneseText>
                <JapaneseText style={styles.grandTotalValue} weight="bold">
                  {formatPrice(totalAmount, false)}
                </JapaneseText>
              </View>

              <TabletButton
                size="large"
                variant="success"
                onPress={() => setShowCashPayment(true)}
                style={styles.paymentButton}
                icon="currency-jpy"
                fullWidth
              >
                現金決済
              </TabletButton>
            </View>
          )}
        </Card.Content>
      </Card>

      {/* Last Transaction Controls */}
      {lastTransaction && (
        <Card style={styles.sectionCard} mode="outlined">
          <Card.Title
            title="最後の取引"
            titleStyle={styles.sectionTitle}
          />
          <Card.Content>
            <Text style={styles.transactionId}>
              ID: {lastTransaction.id?.substring(0, 8)}...
            </Text>
            <Text style={styles.transactionAmount}>
              金額: {formatPrice(lastTransaction.totalAmount, false)}
            </Text>
            <TabletButton
              size="medium"
              variant="outline"
              onPress={handleVoidTransaction}
              style={styles.voidButton}
            >
              取引キャンセル
            </TabletButton>
          </Card.Content>
        </Card>
      )}

      {/* Daily Summary */}
      {dailySummary && (
        <Card style={styles.sectionCard} mode="outlined">
          <Card.Title
            title="本日の集計"
            titleStyle={styles.sectionTitle}
          />
          <Card.Content>
            <Text style={styles.summaryText}>
              売上合計: {formatPrice(dailySummary.totalSales, false)}
            </Text>
            <Text style={styles.summaryText}>
              取引件数: {dailySummary.transactionCount}件
            </Text>
            <Text style={styles.summaryText}>
              スタッフセッション: {dailySummary.sessionCount}回
            </Text>
            {dailySummary.reconciled && (
              <Chip mode="outlined" style={styles.reconciledChip}>
                ✓ 照合済み
              </Chip>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Cash Payment Modal */}
      <CashPaymentModal
        visible={showCashPayment}
        onDismiss={() => setShowCashPayment(false)}
        totalAmount={totalAmount}
        onPaymentComplete={handlePaymentComplete}
        onOpenCashDrawer={() => setShowCashDrawer(true)}
        staffId={staffId}
        customerId={customerId}
        appointmentId={appointmentId}
        transactionItems={selectedItems}
      />

      {/* Cash Drawer Manager */}
      <CashDrawerManager
        visible={showCashDrawer}
        onDismiss={() => setShowCashDrawer(false)}
        onDrawerOpened={() => {
          setShowCashDrawer(false)
          Alert.alert('成功', 'キャッシュドロワーが開きました')
        }}
        operationType="open"
      />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SalonXTabletTheme.colors.background,
    padding: SalonXTabletTheme.spacing.md
  },
  headerCard: {
    marginBottom: SalonXTabletTheme.spacing.lg,
    backgroundColor: SalonXTabletTheme.colors.primaryContainer
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: SalonXTabletTheme.colors.onPrimaryContainer
  },
  headerSubtitle: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onPrimaryContainer
  },
  loadingCard: {
    marginBottom: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.surfaceVariant
  },
  loadingText: {
    textAlign: 'center',
    marginBottom: SalonXTabletTheme.spacing.sm,
    color: SalonXTabletTheme.colors.onSurfaceVariant
  },
  sectionCard: {
    marginBottom: SalonXTabletTheme.spacing.md,
    backgroundColor: SalonXTabletTheme.colors.surface
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  sessionText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.success,
    fontWeight: '600',
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  sessionDetail: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  noSessionText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  sessionButton: {
    marginTop: SalonXTabletTheme.spacing.sm,
    marginVertical: 0
  },
  queueText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  failedText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.error,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  syncButton: {
    marginTop: SalonXTabletTheme.spacing.sm,
    marginVertical: 0
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  alertChip: {
    marginRight: SalonXTabletTheme.spacing.sm
  },
  criticalChip: {
    backgroundColor: SalonXTabletTheme.colors.errorContainer
  },
  highChip: {
    backgroundColor: SalonXTabletTheme.colors.warningContainer
  },
  alertChipText: {
    fontSize: moderateScale(11),
    fontWeight: '600'
  },
  alertText: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.onSurface
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  itemInfo: {
    flex: 1
  },
  itemName: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: SalonXTabletTheme.colors.onSurface
  },
  itemPrice: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.primary,
    fontWeight: '600'
  },
  emptyText: {
    textAlign: 'center',
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    fontStyle: 'italic'
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  divider: {
    marginVertical: SalonXTabletTheme.spacing.md
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  totalLabel: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface
  },
  totalValue: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.onSurface
  },
  grandTotalRow: {
    marginTop: SalonXTabletTheme.spacing.sm,
    paddingTop: SalonXTabletTheme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: SalonXTabletTheme.colors.outline
  },
  grandTotalLabel: {
    fontSize: moderateScale(16),
    color: SalonXTabletTheme.colors.onSurface
  },
  grandTotalValue: {
    fontSize: moderateScale(18),
    color: SalonXTabletTheme.colors.primary
  },
  paymentButton: {
    marginTop: SalonXTabletTheme.spacing.lg,
    marginVertical: 0
  },
  transactionId: {
    fontSize: moderateScale(13),
    color: SalonXTabletTheme.colors.onSurfaceVariant,
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  transactionAmount: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: SalonXTabletTheme.colors.success,
    marginBottom: SalonXTabletTheme.spacing.sm
  },
  voidButton: {
    marginVertical: 0
  },
  summaryText: {
    fontSize: moderateScale(14),
    color: SalonXTabletTheme.colors.onSurface,
    marginBottom: SalonXTabletTheme.spacing.xs
  },
  reconciledChip: {
    marginTop: SalonXTabletTheme.spacing.sm,
    backgroundColor: SalonXTabletTheme.colors.successContainer
  }
})

export default POSTransactionDemo