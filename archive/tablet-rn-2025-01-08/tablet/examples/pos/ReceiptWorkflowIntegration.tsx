/**
 * Receipt Workflow Integration - Complete Japanese Receipt System
 * 
 * Demonstrates the full receipt workflow from transaction completion to email delivery
 * Integration of ReceiptPreview, EmailConfirmation, and ReceiptHistory components
 * Performance targets: <300ms component transitions, seamless user experience
 */

import React, { useState, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Alert,
  BackHandler
} from 'react-native'
import {
  Button,
  IconButton,
  Portal,
  Modal,
  Divider
} from 'react-native-paper'
import { moderateScale } from 'react-native-size-matters'
import { BlurView } from '@react-native-community/blur'

import { TabletCard } from '../ui/TabletCard'
import { ReceiptPreview } from './ReceiptPreview'
import EmailConfirmation from './EmailConfirmation'
import ReceiptHistory from './ReceiptHistory'
import { ReceiptData, EmailDeliveryResult } from '../../services/ReceiptService'
import {
  JAPANESE_TERMS,
  getErrorMessage
} from '../../utils/culturalCompliance'

/**
 * Workflow step types
 */
type WorkflowStep = 'preview' | 'email' | 'history' | 'complete'

/**
 * Integration component state
 */
interface WorkflowState {
  currentStep: WorkflowStep
  transactionId: string | null
  receiptData: ReceiptData | null
  clientProfile: any | null
  showModal: boolean
}

/**
 * Props for receipt workflow integration
 */
interface ReceiptWorkflowIntegrationProps {
  /**
   * Initial transaction ID to show receipt for
   */
  initialTransactionId?: string
  
  /**
   * Client profile for email auto-population
   */
  clientProfile?: any
  
  /**
   * Whether to show the workflow initially
   */
  visible?: boolean
  
  /**
   * Callback when workflow is completed
   */
  onComplete?: () => void
  
  /**
   * Callback when workflow is cancelled
   */
  onCancel?: () => void
  
  /**
   * Start workflow from specific step
   */
  startStep?: WorkflowStep
  
  /**
   * Custom styles
   */
  style?: any
}

/**
 * Main receipt workflow integration component
 */
export const ReceiptWorkflowIntegration: React.FC<ReceiptWorkflowIntegrationProps> = ({
  initialTransactionId,
  clientProfile,
  visible = false,
  onComplete,
  onCancel,
  startStep = 'preview',
  style
}) => {
  // Workflow state
  const [state, _setState] = useState<WorkflowState>({
    currentStep: startStep,
    transactionId: initialTransactionId || null,
    receiptData: null,
    clientProfile: clientProfile || null,
    showModal: visible
  })

  /**
   * Navigate to specific workflow step
   */
  const navigateToStep = useCallback((step: WorkflowStep, data?: Partial<WorkflowState>) => {
    setState(prev => ({
      ...prev,
      currentStep: step,
      ...data
    }))
  }, [])

  /**
   * Handle receipt preview completion
   */
  const handleReceiptPreviewComplete = useCallback((receiptData: ReceiptData) => {
    setState(prev => ({
      ...prev,
      receiptData
    }))
  }, [])

  /**
   * Handle email action from preview
   */
  const handleEmailFromPreview = useCallback((receiptData: ReceiptData) => {
    navigateToStep('email', { receiptData })
  }, [navigateToStep])

  /**
   * Handle print action from preview
   */
  const handlePrintFromPreview = useCallback((_receiptData: ReceiptData) => {
    Alert.alert(
      'プリンター機能',
      'プリンター機能は近日公開予定です。\n\n領収書は正常に作成されました。',
      [
        {
          text: 'OK',
          onPress: () => navigateToStep('complete')
        }
      ]
    )
  }, [navigateToStep])

  /**
   * Handle email confirmation completion
   */
  const handleEmailSent = useCallback((result: EmailDeliveryResult) => {
    if (result.success) {
      Alert.alert(
        '送信完了',
        `${result.recipientEmail} にメールを送信しました。\n\n配信時間: ${result.deliveryTime}ms`,
        [
          {
            text: '履歴を見る',
            onPress: () => navigateToStep('history')
          },
          {
            text: '完了',
            onPress: () => navigateToStep('complete'),
            style: 'default'
          }
        ]
      )
    } else {
      Alert.alert(
        'エラー',
        result.error || getErrorMessage('email-delivery'),
        [{ text: 'OK', style: 'default' }]
      )
    }
  }, [navigateToStep])

  /**
   * Handle workflow completion
   */
  const handleComplete = useCallback(() => {
    setState(prev => ({
      ...prev,
      showModal: false,
      currentStep: 'complete'
    }))
    
    if (onComplete) {
      onComplete()
    }
  }, [onComplete])

  /**
   * Handle workflow cancellation
   */
  const handleCancel = useCallback(() => {
    setState(prev => ({
      ...prev,
      showModal: false
    }))
    
    if (onCancel) {
      onCancel()
    }
  }, [onCancel])

  /**
   * Handle Android back button
   */
  useEffect(() => {
    const backAction = () => {
      if (state.showModal) {
        handleCancel()
        return true
      }
      return false
    }

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction)
    return () => backHandler.remove()
  }, [state.showModal, handleCancel])

  /**
   * Update state when props change
   */
  useEffect(() => {
    setState(prev => ({
      ...prev,
      transactionId: initialTransactionId || prev.transactionId,
      clientProfile: clientProfile || prev.clientProfile,
      showModal: visible,
      currentStep: visible ? startStep : prev.currentStep
    }))
  }, [initialTransactionId, clientProfile, visible, startStep])

  /**
   * Render workflow step content
   */
  const renderStepContent = () => {
    if (!state.transactionId) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            取引IDが指定されていません
          </Text>
          <Button
            mode="outlined"
            onPress={handleCancel}
            style={styles.errorButton}
          >
            戻る
          </Button>
        </View>
      )
    }

    switch (state.currentStep) {
      case 'preview':
        return (
          <ReceiptPreview
            transactionId={state.transactionId}
            mode="full"
            visible={true}
            onClose={handleCancel}
            onPrint={handlePrintFromPreview}
            onEmail={handleEmailFromPreview}
            onReceiptLoaded={handleReceiptPreviewComplete}
            config={{
              showActions: true,
              allowPrint: true,
              allowEmail: true,
              autoRefresh: false
            }}
          />
        )

      case 'email':
        return (
          <EmailConfirmation
            transactionId={state.transactionId}
            clientProfile={state.clientProfile}
            visible={true}
            onClose={() => navigateToStep('preview')}
            onEmailSent={handleEmailSent}
            onCancel={() => navigateToStep('preview')}
            config={{
              autoPopulateFromClient: true,
              allowEmailEdit: true,
              requireEmailConsent: true,
              validateEmailFormat: true
            }}
          />
        )

      case 'history':
        return (
          <ReceiptHistory
            visible={true}
            onClose={handleComplete}
            initialFilter={{ dateRange: 'today' }}
            showNewReceiptFAB={false}
          />
        )

      case 'complete':
        return (
          <View style={styles.completeContainer}>
            <IconButton
              icon="check-circle"
              size={moderateScale(64)}
              iconColor="#4CAF50"
            />
            <Text style={styles.completeTitle}>
              領収書処理が完了しました
            </Text>
            <Text style={styles.completeSubtitle}>
              {JAPANESE_TERMS.customer}への対応をありがとうございました
            </Text>
            <Button
              mode="contained"
              onPress={handleComplete}
              style={styles.completeButton}
            >
              完了
            </Button>
          </View>
        )

      default:
        return null
    }
  }

  /**
   * Show workflow as modal
   */
  if (state.showModal) {
    return (
      <Portal>
        <Modal
          visible={state.showModal}
          onDismiss={handleCancel}
          contentContainerStyle={styles.modalContainer}
          dismissable={state.currentStep !== 'email'} // Prevent dismissal during email flow
        >
          <BlurView
            style={styles.blurBackground}
            blurType="light"
            blurAmount={10}
          >
            {renderStepContent()}
          </BlurView>
        </Modal>
      </Portal>
    )
  }

  /**
   * Show workflow inline
   */
  return (
    <View style={[styles.container, style]}>
      {renderStepContent()}
    </View>
  )
}

/**
 * Quick Receipt Actions - Compact component for POS integration
 */
export const QuickReceiptActions: React.FC<{
  transactionId: string
  clientProfile?: any
  onComplete?: () => void
  style?: any
}> = ({ transactionId, clientProfile, onComplete, style }) => {
  const [showWorkflow, _setShowWorkflow] = useState(false)

  return (
    <View style={[styles.quickActionsContainer, style]}>
      <TabletCard size="compact" elevationLevel="medium" style={styles.quickActionsCard}>
        <View style={styles.quickActionsHeader}>
          <Text style={styles.quickActionsTitle}>領収書</Text>
          <Text style={styles.quickActionsSubtitle}>
            取引: {transactionId.slice(-8)}
          </Text>
        </View>

        <Divider style={styles.quickActionsDivider} />

        <View style={styles.quickActionsButtons}>
          <Button
            mode="outlined"
            icon="eye"
            onPress={() => setShowWorkflow(true)}
            style={styles.quickActionButton}
            labelStyle={styles.quickActionButtonText}
          >
            プレビュー
          </Button>

          <Button
            mode="outlined"
            icon="email"
            onPress={() => setShowWorkflow(true)}
            style={styles.quickActionButton}
            labelStyle={styles.quickActionButtonText}
          >
            メール送信
          </Button>

          <Button
            mode="outlined"
            icon="printer"
            onPress={() => {
              Alert.alert(
                'プリンター機能',
                'プリンター機能は近日公開予定です。',
                [{ text: 'OK', style: 'default' }]
              )
            }}
            style={styles.quickActionButton}
            labelStyle={styles.quickActionButtonText}
          >
            印刷
          </Button>
        </View>
      </TabletCard>

      {/* Workflow integration */}
      <ReceiptWorkflowIntegration
        initialTransactionId={transactionId}
        clientProfile={clientProfile}
        visible={showWorkflow}
        onComplete={() => {
          setShowWorkflow(false)
          if (onComplete) onComplete()
        }}
        onCancel={() => setShowWorkflow(false)}
        startStep="preview"
      />
    </View>
  )
}

/**
 * Styles for receipt workflow integration
 */
const styles = StyleSheet.create({
  container: {
    flex: 1,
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

  // Error state
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(32),
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    margin: moderateScale(16),
  },
  errorText: {
    fontSize: moderateScale(16),
    color: '#D32F2F',
    textAlign: 'center',
    marginBottom: moderateScale(16),
  },
  errorButton: {
    marginTop: moderateScale(8),
  },

  // Complete state
  completeContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(32),
    backgroundColor: '#fff',
    borderRadius: moderateScale(12),
    margin: moderateScale(16),
  },
  completeTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    marginTop: moderateScale(16),
  },
  completeSubtitle: {
    fontSize: moderateScale(14),
    color: '#666',
    textAlign: 'center',
    marginTop: moderateScale(8),
    marginBottom: moderateScale(24),
  },
  completeButton: {
    backgroundColor: '#2E7D32',
    paddingHorizontal: moderateScale(32),
  },

  // Quick actions
  quickActionsContainer: {
    // Container styles
  },
  quickActionsCard: {
    margin: moderateScale(8),
  },
  quickActionsHeader: {
    marginBottom: moderateScale(8),
  },
  quickActionsTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#000',
  },
  quickActionsSubtitle: {
    fontSize: moderateScale(12),
    color: '#666',
    marginTop: moderateScale(2),
  },
  quickActionsDivider: {
    marginVertical: moderateScale(8),
  },
  quickActionsButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    flex: 1,
    marginHorizontal: moderateScale(2),
  },
  quickActionButtonText: {
    fontSize: moderateScale(12),
  },
})

export default ReceiptWorkflowIntegration