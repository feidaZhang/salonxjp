/**
 * Receipt Preview Component - Professional Japanese Receipt Display
 * 
 * iPad-optimized real-time receipt preview with cultural compliance
 * Features: Live updates, professional layout, 60fps animations
 * Performance targets: <300ms UI updates, 60fps transitions
 */

import React, { useState, useEffect, useMemo } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Animated,
  Alert
} from 'react-native'
import {
  Button,
  IconButton,
  ActivityIndicator,
  Portal,
  Modal,
  Divider
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { BlurView } from '@react-native-community/blur'

import { TabletCard } from '../ui/TabletCard'
import { ProfessionalReceiptTemplate, CompactReceiptTemplate } from './ReceiptTemplates'
import { ReceiptService, ReceiptData } from '../../services/ReceiptService'
import {
  getErrorMessage,
  getLoadingMessage
} from '../../utils/culturalCompliance'

const { width: screenWidth, height: screenHeight } = Dimensions.get('window')
const PREVIEW_WIDTH = Math.min(screenWidth * 0.7, 500)

/**
 * Receipt preview modes for different contexts
 */
export type ReceiptPreviewMode = 'full' | 'compact' | 'print' | 'email'

/**
 * Receipt preview configuration
 */
interface ReceiptPreviewConfig {
  showActions: boolean
  allowPrint: boolean
  allowEmail: boolean
  allowEdit: boolean
  autoRefresh: boolean
  refreshInterval: number // milliseconds
}

/**
 * Props for receipt preview component
 */
interface ReceiptPreviewProps {
  /**
   * Transaction ID to generate receipt for
   */
  transactionId: string
  
  /**
   * Display mode for the receipt
   */
  mode?: ReceiptPreviewMode
  
  /**
   * Configuration options
   */
  config?: Partial<ReceiptPreviewConfig>
  
  /**
   * Whether preview is visible (for modal usage)
   */
  visible?: boolean
  
  /**
   * Callback when user closes preview
   */
  onClose?: () => void
  
  /**
   * Callback when user requests print
   */
  onPrint?: (receiptData: ReceiptData) => void
  
  /**
   * Callback when user requests email
   */
  onEmail?: (receiptData: ReceiptData) => void
  
  /**
   * Callback when receipt data loads
   */
  onReceiptLoaded?: (receiptData: ReceiptData) => void
  
  /**
   * Custom styles
   */
  style?: any
}

/**
 * Default configuration for receipt preview
 */
const defaultConfig: ReceiptPreviewConfig = {
  showActions: true,
  allowPrint: true,
  allowEmail: true,
  allowEdit: false,
  autoRefresh: false,
  refreshInterval: 30000 // 30 seconds
}

/**
 * Main receipt preview component with real-time updates
 */
export const ReceiptPreview: React.FC<ReceiptPreviewProps> = ({
  transactionId,
  mode = 'full',
  config: userConfig = {},
  visible = true,
  onClose,
  onPrint,
  onEmail,
  onReceiptLoaded,
  style
}) => {
  // Merge user config with defaults
  const config = useMemo(() => ({
    ...defaultConfig,
    ...userConfig
  }), [userConfig])

  // State management
  const [receiptData, _setReceiptData] = useState<ReceiptData | null>(null)
  const [loading, _setLoading] = useState(true)
  const [error, _setError] = useState<string | null>(null)
  const [refreshing, _setRefreshing] = useState(false)
  
  // Animation values
  const fadeAnim = useState(new Animated.Value(0))[0]
  const slideAnim = useState(new Animated.Value(50))[0]
  const scaleAnim = useState(new Animated.Value(0.95))[0]

  /**
   * Load receipt data from service
   * Target: <500ms load time
   */
  const loadReceiptData = async (showRefreshIndicator = false) => {
    const startTime = Date.now()
    
    try {
      if (showRefreshIndicator) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      
      const data = await ReceiptService.getReceiptForDisplay(transactionId)
      
      if (!data) {
        throw new Error(getErrorMessage('receipt-not-found'))
      }
      
      setReceiptData(data)
      setError(null)
      
      // Call callback if provided
      if (onReceiptLoaded) {
        onReceiptLoaded(data)
      }
      
      // Animate appearance
      if (!showRefreshIndicator) {
        Animated.parallel([
          Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(slideAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          })
        ]).start()
      }
      
      const loadTime = Date.now() - startTime
      if (loadTime > 500) {
        console.warn(`Receipt preview load took ${loadTime}ms - exceeds 500ms target`)
      }
      
    } catch (err) {
      console.error('Receipt preview load failed:', err)
      setError(err instanceof Error ? err.message : getErrorMessage('generic'))
      setReceiptData(null)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  /**
   * Handle print action with professional feedback
   */
  const handlePrint = async () => {
    if (!receiptData) return
    
    try {
      if (onPrint) {
        onPrint(receiptData)
      } else {
        // Default print behavior - show coming soon message
        Alert.alert(
          'プリンター機能',
          'プリンター機能は近日公開予定です。',
          [{ text: 'OK', style: 'default' }]
        )
      }
    } catch (err) {
      Alert.alert(
        'エラー',
        getErrorMessage('generic'),
        [{ text: 'OK', style: 'default' }]
      )
    }
  }

  /**
   * Handle email action
   */
  const handleEmail = async () => {
    if (!receiptData) return
    
    try {
      if (onEmail) {
        onEmail(receiptData)
      } else {
        // Navigate to email confirmation
        console.log('Email action - should open EmailConfirmation component')
      }
    } catch (err) {
      Alert.alert(
        'エラー',
        getErrorMessage('email-delivery'),
        [{ text: 'OK', style: 'default' }]
      )
    }
  }

  /**
   * Handle refresh action
   */
  const handleRefresh = () => {
    loadReceiptData(true)
  }

  // Load receipt data on mount and transaction ID change
  useEffect(() => {
    if (transactionId && visible) {
      loadReceiptData()
    }
  }, [transactionId, visible])

  // Auto-refresh functionality
  useEffect(() => {
    if (!config.autoRefresh || !visible || !receiptData) return

    const interval = setInterval(() => {
      loadReceiptData(true)
    }, config.refreshInterval)

    return () => clearInterval(interval)
  }, [config.autoRefresh, config.refreshInterval, visible, receiptData])

  /**
   * Render loading state
   */
  if (loading && !receiptData) {
    return (
      <TabletCard size="full" elevationLevel="medium" style={[styles.container, style]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E7D32" />
          <Text style={styles.loadingText}>
            {getLoadingMessage('receipts')}
          </Text>
        </View>
      </TabletCard>
    )
  }

  /**
   * Render error state
   */
  if (error && !receiptData) {
    return (
      <TabletCard size="full" elevationLevel="medium" style={[styles.container, style]}>
        <View style={styles.errorContainer}>
          <IconButton
            icon="alert-circle"
            size={moderateScale(48)}
            iconColor="#D32F2F"
          />
          <Text style={styles.errorText}>{error}</Text>
          <Button
            mode="outlined"
            onPress={() => loadReceiptData()}
            style={styles.retryButton}
          >
            再試行
          </Button>
        </View>
      </TabletCard>
    )
  }

  /**
   * Render compact mode
   */
  if (mode === 'compact' && receiptData) {
    return (
      <View style={[styles.compactContainer, style]}>
        <CompactReceiptTemplate receiptData={receiptData} />
        {config.showActions && (
          <View style={styles.compactActions}>
            <IconButton
              icon="printer"
              size={moderateScale(24)}
              onPress={handlePrint}
              disabled={!config.allowPrint}
            />
            <IconButton
              icon="email"
              size={moderateScale(24)}
              onPress={handleEmail}
              disabled={!config.allowEmail}
            />
          </View>
        )}
      </View>
    )
  }

  /**
   * Render full receipt preview
   */
  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [
            { translateY: slideAnim },
            { scale: scaleAnim }
          ]
        },
        style
      ]}
    >
      <TabletCard size="full" elevationLevel="high" style={styles.previewCard}>
        {/* Header with controls */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerTitle}>領収書プレビュー</Text>
            <Text style={styles.headerSubtitle}>
              {receiptData?.receiptNumber}
            </Text>
          </View>
          
          <View style={styles.headerRight}>
            {config.autoRefresh && (
              <IconButton
                icon={refreshing ? "loading" : "refresh"}
                size={moderateScale(24)}
                onPress={handleRefresh}
                disabled={refreshing}
                animated
              />
            )}
            {onClose && (
              <IconButton
                icon="close"
                size={moderateScale(24)}
                onPress={onClose}
              />
            )}
          </View>
        </View>

        <Divider />

        {/* Receipt content */}
        <View style={styles.receiptContainer}>
          {receiptData && (
            <ProfessionalReceiptTemplate
              receiptData={receiptData}
              showActions={false}
            />
          )}
        </View>

        {/* Action buttons */}
        {config.showActions && (
          <View style={styles.actionBar}>
            <Button
              mode="outlined"
              icon="printer"
              onPress={handlePrint}
              disabled={!config.allowPrint || !receiptData}
              style={[styles.actionButton, styles.printButton]}
              labelStyle={styles.actionButtonText}
            >
              印刷
            </Button>
            
            <Button
              mode="outlined"
              icon="email"
              onPress={handleEmail}
              disabled={!config.allowEmail || !receiptData}
              style={[styles.actionButton, styles.emailButton]}
              labelStyle={styles.actionButtonText}
            >
              メール送信
            </Button>
            
            {onClose && (
              <Button
                mode="contained"
                onPress={onClose}
                style={[styles.actionButton, styles.closeButton]}
                labelStyle={styles.actionButtonText}
              >
                閉じる
              </Button>
            )}
          </View>
        )}
      </TabletCard>
    </Animated.View>
  )
}

/**
 * Modal wrapper for receipt preview
 */
export const ReceiptPreviewModal: React.FC<ReceiptPreviewProps> = (props) => {
  const { visible = false, onClose, ...restProps } = props

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onClose}
        contentContainerStyle={styles.modalContainer}
        dismissable={true}
      >
        <BlurView
          style={styles.blurBackground}
          blurType="light"
          blurAmount={10}
        >
          <ReceiptPreview
            {...restProps}
            visible={visible}
            onClose={onClose}
            style={styles.modalContent}
          />
        </BlurView>
      </Modal>
    </Portal>
  )
}

/**
 * Styles for receipt preview components
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  
  // Error state
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(32),
  },
  errorText: {
    fontSize: moderateScale(16),
    color: '#D32F2F',
    textAlign: 'center',
    marginBottom: moderateScale(16),
    lineHeight: moderateScale(24),
  },
  retryButton: {
    marginTop: moderateScale(8),
  },

  // Compact mode
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  compactActions: {
    flexDirection: 'row',
    marginLeft: moderateScale(8),
  },

  // Full preview
  previewCard: {
    margin: 0,
    maxHeight: screenHeight * 0.9,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: moderateScale(16),
    backgroundColor: '#fff',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#000',
  },
  headerSubtitle: {
    fontSize: moderateScale(14),
    color: '#666',
    marginTop: moderateScale(2),
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Receipt container
  receiptContainer: {
    flex: 1,
    padding: moderateScale(8),
    backgroundColor: '#f5f5f5',
  },

  // Action bar
  actionBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: moderateScale(16),
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: moderateScale(4),
    minHeight: moderateScale(44), // iPad touch target
  },
  printButton: {
    borderColor: '#2196F3',
  },
  emailButton: {
    borderColor: '#4CAF50',
  },
  closeButton: {
    backgroundColor: '#FF5722',
  },
  actionButtonText: {
    fontSize: moderateScale(14),
    fontWeight: '600',
  },

  // Modal styles
  modalContainer: {
    flex: 1,
    margin: 0,
  },
  blurBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(16),
  },
  modalContent: {
    width: PREVIEW_WIDTH,
    maxHeight: screenHeight * 0.9,
    borderRadius: moderateScale(12),
    overflow: 'hidden',
  },
})

export default ReceiptPreview