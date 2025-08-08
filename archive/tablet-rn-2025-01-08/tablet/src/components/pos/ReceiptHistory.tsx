/**
 * Receipt History Component - Professional Japanese Receipt Management
 * 
 * iPad-optimized receipt history with search, filter, and resend capabilities
 * Features: Real-time search, date filtering, professional list view
 * Performance targets: <200ms search results, 60fps scrolling
 */

import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Animated,
  RefreshControl,
  TouchableOpacity,
  Alert
} from 'react-native'
import {
  Searchbar,
  Button,
  IconButton,
  ActivityIndicator,
  Chip,
  FAB
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'

import { TabletCard } from '../ui/TabletCard'
import { ReceiptPreview } from './ReceiptPreview'
import { EmailConfirmation } from './EmailConfirmation'
import {
  formatJapaneseDate,
  formatPrice,
  getErrorMessage,
  getLoadingMessage
} from '../../utils/culturalCompliance'


/**
 * Receipt history item data
 */
interface ReceiptHistoryItem {
  id: string
  receiptNumber: string
  transactionId: string
  customerName?: string
  staffName: string
  totalAmount: number
  paymentMethod: string
  issueDate: string
  createdAt: string
  emailSent: boolean
  emailAddress?: string
  lastEmailSent?: string
  printCount: number
  lastPrinted?: string
}

/**
 * Filter options for receipt history
 */
interface ReceiptHistoryFilter {
  dateRange: 'today' | 'week' | 'month' | 'all'
  paymentMethod: 'all' | 'cash' | 'card' | 'digital'
  emailStatus: 'all' | 'sent' | 'not_sent'
  staff: 'all' | string
  minAmount?: number
  maxAmount?: number
}

/**
 * Sort options for receipt history
 */
type ReceiptHistorySort = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc' | 'customer_name'

/**
 * Props for receipt history component
 */
interface ReceiptHistoryProps {
  /**
   * Whether component is visible (for modal usage)
   */
  visible?: boolean
  
  /**
   * Callback when user closes history
   */
  onClose?: () => void
  
  /**
   * Initial filter settings
   */
  initialFilter?: Partial<ReceiptHistoryFilter>
  
  /**
   * Whether to show FAB for new receipt
   */
  showNewReceiptFAB?: boolean
  
  /**
   * Callback when user wants to create new receipt
   */
  onNewReceipt?: () => void
  
  /**
   * Custom styles
   */
  style?: any
}

/**
 * Default filter settings
 */
const defaultFilter: ReceiptHistoryFilter = {
  dateRange: 'today',
  paymentMethod: 'all',
  emailStatus: 'all',
  staff: 'all'
}

/**
 * Main receipt history component
 */
export const ReceiptHistory: React.FC<ReceiptHistoryProps> = ({
  visible = true,
  onClose,
  initialFilter = {},
  showNewReceiptFAB = false,
  onNewReceipt,
  style
}) => {
  // State management
  const [receipts, _setReceipts] = useState<ReceiptHistoryItem[]>([])
  const [filteredReceipts, _setFilteredReceipts] = useState<ReceiptHistoryItem[]>([])
  const [loading, _setLoading] = useState(true)
  const [refreshing, _setRefreshing] = useState(false)
  const [searchQuery, _setSearchQuery] = useState('')
  const [filter, _setFilter] = useState<ReceiptHistoryFilter>({
    ...defaultFilter,
    ...initialFilter
  })
  const [sortBy] = useState<ReceiptHistorySort>('date_desc')
  const [selectedReceipt, _setSelectedReceipt] = useState<ReceiptHistoryItem | null>(null)
  const [showReceiptPreview, _setShowReceiptPreview] = useState(false)
  const [showEmailConfirmation, _setShowEmailConfirmation] = useState(false)

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current
  const listRef = useRef<FlatList>(null)

  /**
   * Load receipt history data
   * Target: <1s initial load, <500ms refresh
   */
  const loadReceiptHistory = useCallback(async (isRefresh = false) => {
    const startTime = Date.now()
    
    try {
      if (isRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      // Mock data for demonstration - replace with actual service call
      const mockReceipts: ReceiptHistoryItem[] = [
        {
          id: '1',
          receiptNumber: 'R001234',
          transactionId: 'T001234',
          customerName: '田中 太郎',
          staffName: '佐藤 花子',
          totalAmount: 8800,
          paymentMethod: '現金',
          issueDate: formatJapaneseDate(new Date()),
          createdAt: new Date().toISOString(),
          emailSent: true,
          emailAddress: 'tanaka@example.com',
          lastEmailSent: new Date().toISOString(),
          printCount: 1,
          lastPrinted: new Date().toISOString()
        },
        {
          id: '2',
          receiptNumber: 'R001233',
          transactionId: 'T001233',
          customerName: '山田 美咲',
          staffName: '鈴木 一郎',
          totalAmount: 12000,
          paymentMethod: 'クレジットカード',
          issueDate: formatJapaneseDate(new Date(Date.now() - 86400000)),
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          emailSent: false,
          printCount: 0
        },
        {
          id: '3',
          receiptNumber: 'R001232',
          transactionId: 'T001232',
          staffName: '佐藤 花子',
          totalAmount: 5500,
          paymentMethod: 'デジタル決済',
          issueDate: formatJapaneseDate(new Date(Date.now() - 172800000)),
          createdAt: new Date(Date.now() - 172800000).toISOString(),
          emailSent: false,
          printCount: 2,
          lastPrinted: new Date(Date.now() - 86400000).toISOString()
        }
      ]

      setReceipts(mockReceipts)

      const loadTime = Date.now() - startTime
      if (loadTime > (isRefresh ? 500 : 1000)) {
        console.warn(`Receipt history load took ${loadTime}ms - exceeds target`)
      }

    } catch (error) {
      console.error('Receipt history load failed:', error)
      Alert.alert(
        'エラー',
        getErrorMessage('generic'),
        [{ text: 'OK', style: 'default' }]
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  /**
   * Filter and sort receipts based on current settings
   */
  const processReceipts = useCallback(() => {
    let filtered = [...receipts]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(receipt =>
        receipt.receiptNumber.toLowerCase().includes(query) ||
        receipt.customerName?.toLowerCase().includes(query) ||
        receipt.staffName.toLowerCase().includes(query) ||
        receipt.emailAddress?.toLowerCase().includes(query)
      )
    }

    // Date range filter
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

    if (filter.dateRange !== 'all') {
      filtered = filtered.filter(receipt => {
        const receiptDate = new Date(receipt.createdAt)
        switch (filter.dateRange) {
          case 'today':
            return receiptDate >= today
          case 'week':
            return receiptDate >= weekAgo
          case 'month':
            return receiptDate >= monthAgo
          default:
            return true
        }
      })
    }

    // Payment method filter
    if (filter.paymentMethod !== 'all') {
      const methodMap: Record<string, string> = {
        'cash': '現金',
        'card': 'クレジットカード',
        'digital': 'デジタル決済'
      }
      const targetMethod = methodMap[filter.paymentMethod]
      if (targetMethod) {
        filtered = filtered.filter(receipt => receipt.paymentMethod === targetMethod)
      }
    }

    // Email status filter
    if (filter.emailStatus !== 'all') {
      filtered = filtered.filter(receipt => 
        filter.emailStatus === 'sent' ? receipt.emailSent : !receipt.emailSent
      )
    }

    // Amount filters
    if (filter.minAmount !== undefined) {
      filtered = filtered.filter(receipt => receipt.totalAmount >= filter.minAmount!)
    }
    if (filter.maxAmount !== undefined) {
      filtered = filtered.filter(receipt => receipt.totalAmount <= filter.maxAmount!)
    }

    // Sort results
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date_desc':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'date_asc':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'amount_desc':
          return b.totalAmount - a.totalAmount
        case 'amount_asc':
          return a.totalAmount - b.totalAmount
        case 'customer_name':
          return (a.customerName || '').localeCompare(b.customerName || '')
        default:
          return 0
      }
    })

    setFilteredReceipts(filtered)
  }, [receipts, searchQuery, filter, sortBy])

  /**
   * Handle receipt selection
   */
  const handleReceiptSelect = (receipt: ReceiptHistoryItem) => {
    setSelectedReceipt(receipt)
    setShowReceiptPreview(true)
  }

  /**
   * Handle email resend
   */
  const handleEmailResend = (receipt: ReceiptHistoryItem) => {
    setSelectedReceipt(receipt)
    setShowEmailConfirmation(true)
  }

  /**
   * Handle print resend
   */
  const handlePrintResend = async () => {
    try {
      // Show coming soon message for print functionality
      Alert.alert(
        'プリンター機能',
        'プリンター機能は近日公開予定です。',
        [{ text: 'OK', style: 'default' }]
      )
    } catch (error) {
      Alert.alert(
        'エラー',
        getErrorMessage('generic'),
        [{ text: 'OK', style: 'default' }]
      )
    }
  }

  /**
   * Toggle date range filter
   */
  const cycleDateRange = () => {
    const ranges: ReceiptHistoryFilter['dateRange'][] = ['today', 'week', 'month', 'all']
    const currentIndex = ranges.indexOf(filter.dateRange)
    const nextIndex = (currentIndex + 1) % ranges.length
    setFilter(prev => ({ ...prev, dateRange: ranges[nextIndex] }))
  }

  /**
   * Get date range label
   */
  const getDateRangeLabel = (range: ReceiptHistoryFilter['dateRange']) => {
    switch (range) {
      case 'today': return '本日'
      case 'week': return '1週間'
      case 'month': return '1ヶ月'
      case 'all': return 'すべて'
      default: return range
    }
  }

  // Load data on mount
  useEffect(() => {
    if (visible) {
      loadReceiptHistory()
      
      // Animate appearance
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start()
    }
  }, [visible, loadReceiptHistory])

  // Process receipts when filters change
  useEffect(() => {
    processReceipts()
  }, [processReceipts])

  /**
   * Render individual receipt item
   */
  const renderReceiptItem = ({ item }: { item: ReceiptHistoryItem }) => (
    <TabletCard
      size="compact"
      elevationLevel="low"
      selectable
      style={styles.receiptItem}
      onPress={() => handleReceiptSelect(item)}
    >
      <View style={styles.receiptHeader}>
        <View style={styles.receiptInfo}>
          <Text style={styles.receiptNumber}>#{item.receiptNumber}</Text>
          <Text style={styles.receiptDate}>{item.issueDate}</Text>
        </View>
        <Text style={styles.receiptAmount}>
          {formatPrice(item.totalAmount)}
        </Text>
      </View>

      <View style={styles.receiptDetails}>
        <Text style={styles.customerName}>
          {item.customerName || 'ウォークイン'}
        </Text>
        <Text style={styles.staffName}>担当: {item.staffName}</Text>
        <Text style={styles.paymentMethod}>{item.paymentMethod}</Text>
      </View>

      <View style={styles.receiptActions}>
        <View style={styles.statusChips}>
          {item.emailSent && (
            <Chip
              mode="flat"
              compact
              icon="email-check"
              textStyle={styles.chipText}
              style={[styles.statusChip, styles.emailSentChip]}
            >
              メール送信済み
            </Chip>
          )}
          {item.printCount > 0 && (
            <Chip
              mode="flat"
              compact
              icon="printer"
              textStyle={styles.chipText}
              style={[styles.statusChip, styles.printedChip]}
            >
              印刷済み ({item.printCount})
            </Chip>
          )}
        </View>

        <View style={styles.actionButtons}>
          <IconButton
            icon="email"
            size={moderateScale(20)}
            onPress={() => handleEmailResend(item)}
            style={styles.actionIcon}
          />
          <IconButton
            icon="printer"
            size={moderateScale(20)}
            onPress={() => handlePrintResend(item)}
            style={styles.actionIcon}
          />
        </View>
      </View>
    </TabletCard>
  )

  /**
   * Render empty state
   */
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <IconButton
        icon="receipt"
        size={moderateScale(64)}
        iconColor="#ccc"
      />
      <Text style={styles.emptyText}>
        {searchQuery || filter.dateRange !== 'all' 
          ? '条件に一致する領収書がありません' 
          : '領収書の履歴がありません'}
      </Text>
      {searchQuery && (
        <Button
          mode="outlined"
          onPress={() => setSearchQuery('')}
          style={styles.clearSearchButton}
        >
          検索をクリア
        </Button>
      )}
    </View>
  )

  /**
   * Render loading state
   */
  if (loading && receipts.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E7D32" />
          <Text style={styles.loadingText}>
            {getLoadingMessage('receipts')}
          </Text>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.container, style]}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>領収書履歴</Text>
            <Text style={styles.headerSubtitle}>
              {filteredReceipts.length}件の領収書
            </Text>
          </View>
          
          {onClose && (
            <IconButton
              icon="close"
              size={moderateScale(24)}
              onPress={onClose}
            />
          )}
        </View>

        {/* Search and filters */}
        <View style={styles.searchContainer}>
          <Searchbar
            placeholder="領収書番号、お客様名で検索..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchbar}
            inputStyle={styles.searchInput}
            iconColor="#666"
          />
          
          <View style={styles.filterRow}>
            <TouchableOpacity
              style={styles.dateRangeButton}
              onPress={cycleDateRange}
            >
              <Text style={styles.dateRangeText}>
                {getDateRangeLabel(filter.dateRange)}
              </Text>
              <IconButton
                icon="chevron-down"
                size={moderateScale(16)}
                style={styles.dateRangeIcon}
              />
            </TouchableOpacity>

            <View style={styles.sortContainer}>
              <Text style={styles.resultCount}>
                {filteredReceipts.length}件
              </Text>
            </View>
          </View>
        </View>

        {/* Receipt list */}
        <FlatList
          ref={listRef}
          data={filteredReceipts}
          renderItem={renderReceiptItem}
          keyExtractor={(item) => item.id}
          style={styles.receiptList}
          contentContainerStyle={styles.receiptListContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadReceiptHistory(true)}
              colors={['#2E7D32']}
              tintColor="#2E7D32"
            />
          }
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, index) => ({
            length: moderateScale(120),
            offset: moderateScale(120) * index,
            index,
          })}
          initialNumToRender={10}
          maxToRenderPerBatch={5}
          windowSize={10}
        />
      </Animated.View>

      {/* Floating Action Button */}
      {showNewReceiptFAB && onNewReceipt && (
        <FAB
          icon="plus"
          style={styles.fab}
          onPress={onNewReceipt}
          label="新しい領収書"
        />
      )}

      {/* Receipt Preview Modal */}
      {selectedReceipt && (
        <ReceiptPreview
          transactionId={selectedReceipt.transactionId}
          visible={showReceiptPreview}
          onClose={() => {
            setShowReceiptPreview(false)
            setSelectedReceipt(null)
          }}
          onEmail={() => {
            setShowReceiptPreview(false)
            setShowEmailConfirmation(true)
          }}
          onPrint={() => handlePrintResend(selectedReceipt)}
        />
      )}

      {/* Email Confirmation Modal */}
      {selectedReceipt && (
        <EmailConfirmation
          transactionId={selectedReceipt.transactionId}
          initialEmail={selectedReceipt.emailAddress}
          visible={showEmailConfirmation}
          onClose={() => {
            setShowEmailConfirmation(false)
            setSelectedReceipt(null)
          }}
          onEmailSent={() => {
            setShowEmailConfirmation(false)
            setSelectedReceipt(null)
            // Refresh the list to show updated email status
            loadReceiptHistory(true)
          }}
        />
      )}
    </View>
  )
}

/**
 * Styles for receipt history component
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },

  // Loading state
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(32),
  },
  loadingText: {
    fontSize: moderateScale(16),
    color: '#666',
    marginTop: moderateScale(16),
    textAlign: 'center',
  },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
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
    fontSize: moderateScale(14),
    color: '#666',
    marginTop: moderateScale(2),
  },

  // Search and filters
  searchContainer: {
    padding: moderateScale(16),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchbar: {
    backgroundColor: '#f8f9fa',
    elevation: 0,
    shadowOpacity: 0,
  },
  searchInput: {
    fontSize: moderateScale(16),
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: moderateScale(12),
  },
  dateRangeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    backgroundColor: '#e8f5e8',
    borderRadius: moderateScale(20),
  },
  dateRangeText: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#2e7d32',
  },
  dateRangeIcon: {
    margin: 0,
  },
  sortContainer: {
    alignItems: 'flex-end',
  },
  resultCount: {
    fontSize: moderateScale(12),
    color: '#666',
  },

  // Receipt list
  receiptList: {
    flex: 1,
  },
  receiptListContent: {
    padding: moderateScale(8),
  },
  receiptItem: {
    marginHorizontal: moderateScale(8),
    marginVertical: moderateScale(4),
  },

  // Receipt item layout
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: moderateScale(8),
  },
  receiptInfo: {
    flex: 1,
  },
  receiptNumber: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#000',
  },
  receiptDate: {
    fontSize: moderateScale(12),
    color: '#666',
    marginTop: moderateScale(2),
  },
  receiptAmount: {
    fontSize: moderateScale(18),
    fontWeight: '700',
    color: '#2e7d32',
  },

  receiptDetails: {
    marginBottom: moderateScale(8),
  },
  customerName: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#000',
  },
  staffName: {
    fontSize: moderateScale(12),
    color: '#666',
    marginTop: moderateScale(2),
  },
  paymentMethod: {
    fontSize: moderateScale(12),
    color: '#666',
    marginTop: moderateScale(2),
  },

  receiptActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusChips: {
    flexDirection: 'row',
    flex: 1,
  },
  statusChip: {
    marginRight: moderateScale(4),
    height: moderateScale(24),
  },
  emailSentChip: {
    backgroundColor: '#e8f5e8',
  },
  printedChip: {
    backgroundColor: '#e3f2fd',
  },
  chipText: {
    fontSize: moderateScale(10),
  },

  actionButtons: {
    flexDirection: 'row',
  },
  actionIcon: {
    margin: 0,
    padding: moderateScale(8),
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(32),
  },
  emptyText: {
    fontSize: moderateScale(16),
    color: '#666',
    textAlign: 'center',
    marginTop: moderateScale(16),
  },
  clearSearchButton: {
    marginTop: moderateScale(16),
  },

  // FAB
  fab: {
    position: 'absolute',
    margin: moderateScale(16),
    right: 0,
    bottom: 0,
    backgroundColor: '#2E7D32',
  },
})

export default ReceiptHistory